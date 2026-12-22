/**
 * One clip's editing, in one place: the edit with its undo history, the words, the sound map and the clean-up's
 * spacing. The transcript, the captions, the preview's playing and the timeline all read what they show from here, and
 * every change goes through here, so each is one step of undo and every view hears of it.
 */
import { produce } from "immer";
import { isCoveredBy, mergedStretches, secondsSaved, type Cut, type Stretch } from "../shared/cuts.ts";
import type { ClipFaces } from "../shared/faces.ts";
import { program, type Program } from "../shared/program.ts";
import { DEFAULT_CHOICES, tracksFromSegments, type Choices, type Edit, type FramePlacement, type Removed, type Segment, type TrackClip, type WordFix } from "../shared/project.ts";
import type { CaptionStyle } from "../preview/captions.ts";
import { flicksOf, secondsOf, type Flicks } from "../shared/time.ts";
import type { SoundMap, Word } from "../shared/transcript.ts";
import { fillerCuts, isEnglish, isFiller, quietWithoutVoice, silenceProposalsIn, wordCutEdges, type FillerCut, type Spacing } from "./cleanup.ts";
import { onPieces, placementAt, withPlacement, withoutStretch } from "../shorts/placements.ts";
import { punchIns, type PunchIn } from "../shorts/smooth-cuts.ts";
import { speakerTrack, type SpeakerPoint } from "../shorts/track.ts";
import { History } from "./history.ts";
import { canRestoreMark, deleteSegment, emptyEdit, joinedSegments, overlapping, remove, restorableMarkPlaces, restore, segments, split } from "./timeline.ts";
import type { WordCutRefusal, WordEditing, WordFixRefusal, WordState } from "./word-editing.ts";

/** The shortest piece a drag places: under it, a frame placed would snap back before anyone saw it held. */
const SHORTEST_PLACED = flicksOf(0.5);

/** The least of the clip a word cut may leave (docs/design/1.2-edit-by-transcript.md, item 6): under it there's nothing
 * left worth exporting, and the preview and the timeline have nothing to show. */
const SHORTEST_LEFT_SECONDS = 1;

export class ClipEditor implements WordEditing {
  private readonly history: History<Edit>;
  private readonly listeners: (() => void)[] = [];
  private readonly clipId: string;
  private readonly duration: Flicks;
  private heardWords: Word[] = [];
  sound: SoundMap | null = null;
  spacing: Spacing;
  captionStyle: CaptionStyle;
  /** Worked out once per change of words, sound or spacing, not at every read: an hour's sound map is 180,000 levels. */
  silences: Cut[] = [];
  /** Hides "um" and "uh" from the captions (English only), on by default: most creators don't want them on screen even
   * when they keep them in the sound (gate on day 4, 2026-11-21). */
  hideFillersInCaptions: boolean;
  /** Whether the preview and export use the clean voice (DPDFNet), once it's made. */
  cleanVoice: boolean;
  /** The preview and the export as a 9:16 short following the speaker. */
  shorts: boolean;
  /** Smooth jump cuts: a punch-in at every second cut where the speaker's face is in frame, once it's been found. */
  smoothCuts: boolean;
  /** The punch-ins as the cuts, the speaker and the person's changes make them now; worked out once per change. */
  zooms: PunchIn[] = [];
  /** The speaker through the clip, a point a sample (shorts/track.ts), once its faces are found; null until then. */
  speaker: (SpeakerPoint | null)[] | null = null;

  /** `saved`: the clip's project as last saved, opened again; otherwise a fresh edit with the defaults. */
  constructor(clipId: string, duration: Flicks, saved: { edit: Edit; choices: Choices } | null) {
    this.clipId = clipId;
    this.duration = duration;
    this.history = new History<Edit>(produce(saved?.edit ?? emptyEdit(), (edit) => this.keepPrimaryInStep(edit)));
    const choices = saved?.choices ?? DEFAULT_CHOICES;
    this.spacing = choices.spacing;
    this.captionStyle = choices.captionStyle;
    this.hideFillersInCaptions = choices.hideFillersInCaptions;
    this.cleanVoice = choices.cleanVoice;
    this.shorts = choices.shorts;
    this.smoothCuts = choices.smoothCuts;
  }

  get choices(): Choices {
    return { spacing: this.spacing, captionStyle: this.captionStyle, hideFillersInCaptions: this.hideFillersInCaptions, cleanVoice: this.cleanVoice,
      shorts: this.shorts, smoothCuts: this.smoothCuts };
  }

  setCaptionStyle(style: CaptionStyle): void {
    this.captionStyle = style;
    this.changed();
  }

  onChange(listener: () => void): void {
    this.listeners.push(listener);
  }

  get edit(): Edit {
    return this.history.state;
  }

  /** What plays on every track. */
  get program(): Program {
    return this.programOf(this.edit.tracks, this.cuts, this.clipId);
  }

  /** What plays on the primary track, in order. */
  get segments(): Segment[] {
    const pieces = this.program.primary?.pieces ?? [];
    return pieces.flatMap(({ clip: { clipId }, sourceIn, sourceOut }) => (clipId === undefined ? [] : [{ clipId, from: sourceIn, to: sourceOut }]));
  }

  // Worked out again only when what they're made from is replaced: Immer gives the edit's `removed` a new list only when
  // it changes, and only the displayed words depend on fixes, so a change of caption style, faces or the
  // short switch costs nothing here, and a view can tell by the same list that nothing moved.
  private readonly ownStarts = remembered(withOwnStarts);
  private readonly correctedWords = remembered((words: readonly Word[], fixes: readonly WordFix[]) => {
    if (!fixes.length) return words;
    const byStart = Map.groupBy(fixes, (fix) => fix.start);
    return words.map((word) => {
      const fix = byStart.get(word.start)?.find((each) => each.heard === word.text);
      return fix ? { ...word, text: fix.text } : word;
    });
  });
  private readonly englishOf = remembered(isEnglish);
  private readonly fillersOf = remembered((words: readonly Word[], sound: SoundMap | null) =>
    sound && this.englishOf(words) ? fillerCuts(words, sound) : []);
  private readonly stillFillers = remembered((heard: FillerCut[], named: readonly Word[], fixes: readonly WordFix[]) => {
    const others = fixes.filter((fix) => !isFiller(fix.text));
    return others.length ? heard.filter(({ index, word }) => !others.some((fix) => fix.start === named[index]!.start && fix.heard === word.text)) : heard;
  });
  private readonly mergedCuts = remembered(mergedStretches);
  /** The cut each "um" reads as cut by: the one offered for it or, once it's corrected to another word, only the one made
   * for it before that, which stays until it's put back. */
  private readonly ownCuts = remembered((heard: readonly FillerCut[], offered: readonly FillerCut[], removed: readonly Removed[]) => {
    const still = new Set(offered);
    const made = ({ cut }: FillerCut) => removed.some(({ reason, start, end }) => reason === "filler" && start === cut.start && end === cut.end);
    return new Map(heard.filter((each) => still.has(each) || made(each)).map(({ word, cut }) => [word, cut]));
  });
  private readonly programOf = remembered(program);
  private readonly states = remembered(wordStatesOf);
  private readonly quietOf = remembered(quietWithoutVoice);

  get cuts(): readonly Stretch[] {
    return this.mergedCuts(this.edit.removed);
  }

  /** The sound map comes with the finished transcript (clip-view.ts gives setHeard none while words arrive), and the
   * cut's edges are placed by its loudness: no sound map, no cutting. */
  get canCutWords(): boolean {
    return this.sound !== null;
  }

  wordStates(): readonly WordState[] {
    return this.states(this.heardWords, this.cuts, this.fillerCutsByWord);
  }

  isCovered(stretch: Stretch): boolean {
    return isCoveredBy(this.cuts, stretch);
  }

  /** The words as shown: corrected, and each with a start of its own, by which a correction and the views know it. Cuts go
   * by the words as heard, whose times are the sound's. */
  get words(): readonly Word[] {
    return this.correctedWords(this.namedWords, this.edit.wordFixes);
  }

  private get namedWords(): readonly Word[] {
    return this.ownStarts(this.heardWords);
  }

  get english(): boolean {
    return this.englishOf(this.heardWords);
  }

  private get heardFillers(): FillerCut[] {
    return this.fillersOf(this.heardWords, this.sound);
  }

  private get fillerCutsByWord(): ReadonlyMap<Word, Cut> {
    return this.ownCuts(this.heardFillers, this.fillers, this.edit.removed);
  }

  /** The words marked as a possible "um": heard as one, and not corrected to another word. */
  get fillers(): FillerCut[] {
    return this.stillFillers(this.heardFillers, this.namedWords, this.edit.wordFixes);
  }

  fixWord(index: number, nextText: string): WordFixRefusal | null {
    if (!this.isWordRange(index, index)) return "not-a-word";
    const text = nextText.trim();
    if (!text) return "empty";
    const { start, text: heard } = this.namedWords[index]!;
    const before = this.edit;
    const place = before.wordFixes.findIndex((fix) => fix.start === start && fix.heard === heard);
    this.history.change(({ wordFixes }) => {
      if (text === heard) {
        if (place >= 0) wordFixes.splice(place, 1);
      } else if (place >= 0) wordFixes[place]!.text = text;
      else wordFixes.push({ start, heard, text });
    });
    if (this.edit !== before) this.changed();
    return null;
  }

  /** Only the silences depend on the spacing, and their quiet stretches don't, so a spacing change re-pads those. */
  private proposeSilences(): void {
    this.silences = this.sound ? silenceProposalsIn(this.quietOf(this.sound), this.heardWords, this.spacing) : [];
  }

  /** The words the captions show, as corrected: none taken out, and no "um" when hidden. */
  get captionWords(): Word[] {
    const hideFillers = this.hideFillersInCaptions && this.english;
    const states = this.wordStates();
    return this.words.filter((word, index) => states[index] === "kept" && !(hideFillers && isFiller(word.text)));
  }

  cutWords(firstIndex: number, lastIndex: number): WordCutRefusal | null {
    if (!this.isWordRange(firstIndex, lastIndex)) return "nothing-selected";
    if (!this.sound) return "transcript-not-done";
    const before = this.wordStates();
    const stretch = wordCutEdges({ words: this.heardWords, states: before, levels: this.sound.levels, quiet: this.quietOf(this.sound), spacing: this.spacing,
      duration: this.duration }, firstIndex, lastIndex);
    // Zero-length words between words that touch them: no time to cut.
    if (stretch.end <= stretch.start) return "no-time-to-cut";
    const after = mergedStretches([...this.cuts, stretch]);
    // Token times can overlap, so a word inside another leaves only a sliver beside it: a cut no selected word would read
    // as, which would hide a jump in the video (gate 3's fresh review, 2026-12-03). Those cut before don't count, unless
    // there's no other: then it's what lies between them that goes.
    const states = wordStatesOf(this.heardWords, after, this.fillerCutsByWord);
    const selected = before.map((_, index) => index).slice(firstIndex, lastIndex + 1);
    const toCut = selected.filter((index) => before[index] === "kept");
    if (!(toCut.length ? toCut : selected).some((index) => states[index] === "cut")) return "no-time-to-cut";
    if (this.isCovered(stretch)) return null; // cut already: not a step to undo
    if (secondsOf(this.duration) - secondsSaved(after) < SHORTEST_LEFT_SECONDS) return "too-little-left";
    // One word cut where cuts of words meet, so Put back and undo treat what reads as one cut as one.
    const joined = new Set<number>();
    let [start, end] = [stretch.start, stretch.end];
    this.edit.removed.forEach((each, place) => {
      if (each.reason !== "words" || each.start > stretch.end || each.end < stretch.start) return;
      joined.add(place);
      [start, end] = [Math.min(start, each.start) as Flicks, Math.max(end, each.end) as Flicks];
    });
    this.changeSegments((edit) => {
      restore(edit, joined);
      edit.removed.push({ start, end, reason: "words" });
    });
    this.changed();
    return null;
  }

  cutsCovering(firstIndex: number, lastIndex: number): readonly Removed[] {
    const removed = this.edit.removed;
    return [...this.placesCovering(firstIndex, lastIndex)].map((place) => removed[place]!);
  }

  putBack(firstIndex: number, lastIndex: number): void {
    const places = this.placesCovering(firstIndex, lastIndex);
    this.changeSegments((edit) => restore(edit, places));
    this.changed();
  }

  canPutBackStretch(stretch: Stretch): boolean {
    return canRestoreMark(this.edit.removed, stretch);
  }

  putBackStretch(stretch: Stretch): void {
    const places = restorableMarkPlaces(this.edit.removed, stretch);
    if (!places.size) return; // nothing put back: no empty undo step
    this.changeSegments((edit) => restore(edit, places));
    this.changed();
  }

  private isWordRange(firstIndex: number, lastIndex: number): boolean {
    return Number.isInteger(firstIndex) && Number.isInteger(lastIndex) && firstIndex >= 0 && firstIndex <= lastIndex && lastIndex < this.words.length;
  }

  /** Where in the edit every removed stretch covering the words `firstIndex`–`lastIndex` is: one that covers any of the
   * words, one lying between the first and the last (a pause inside the selection is part of it), and every one under
   * the own cut of an "um" among them that reads as cut by it. */
  private placesCovering(firstIndex: number, lastIndex: number): Set<number> {
    if (!this.isWordRange(firstIndex, lastIndex)) return new Set();
    const fillerCuts = this.fillerCutsByWord;
    let start = this.heardWords[firstIndex]!.start;
    let end = this.heardWords[lastIndex]!.end;
    for (let index = firstIndex; index <= lastIndex; index++) {
      const fillerCut = fillerCuts.get(this.heardWords[index]!);
      if (fillerCut && this.isCovered(fillerCut)) [start, end] = [Math.min(start, fillerCut.start) as Flicks, Math.max(end, fillerCut.end) as Flicks];
    }
    return overlapping(this.edit.removed, { start, end });
  }

  setHeard(words: Word[], sound: SoundMap | null): void {
    this.heardWords = words;
    this.sound = sound;
    this.proposeSilences();
    this.changed();
  }

  /** "Clean up": every proposed silence cut, as one step. */
  cutSilences(): void {
    const proposals = this.silences;
    this.changeSegments((edit) => {
      for (const cut of proposals) remove(edit, { start: cut.start, end: cut.end, reason: "silence" });
    });
    this.changed();
  }

  /** Puts back every silence cut, as one step. */
  restoreSilences(): void {
    if (!this.edit.removed.some((each) => each.reason === "silence")) return; // nothing to put back: no empty undo step
    this.changeSegments((edit) => {
      edit.removed = edit.removed.filter((each) => each.reason !== "silence");
    });
    this.changed();
  }

  /** The faces and people found in the clip: the speaker's track, which shorts follow and smooth cuts punch in on. */
  setFaces(faces: ClipFaces): void {
    this.speaker = speakerTrack(faces.samples, faces.people);
    this.changed();
  }

  setShorts(on: boolean): void {
    this.shorts = on;
    this.changed();
  }

  /** Whether what's shown follows the speaker's face, so an export waits until it's been looked for: a short's frame, and
   * the punch-ins of smooth jump cuts. */
  get followsSpeaker(): boolean {
    return this.shorts || this.smoothCuts;
  }

  /** Smooth jump cuts on or off: a choice, like the caption style, so its punch-ins follow it whatever is undone. */
  setSmoothCuts(on: boolean): void {
    this.smoothCuts = on;
    this.changed();
  }

  /** Takes away the punch-in after the cut at `at`, as one step. */
  deleteZoom(at: Flicks): void {
    this.history.change((edit) => {
      edit.zoomChanges = edit.zoomChanges.filter((change) => change.at !== at);
      edit.zoomChanges.push({ at, kind: "removed" });
    });
    this.changed();
  }

  /** The punch-in after the cut at `at` shortened to `start`–`end`, as one step: shorter only, so a zoom never reaches
   * past its own stretch; shortened to nothing, it's taken away. */
  shortenZoom(at: Flicks, start: Flicks, end: Flicks): void {
    const zoom = this.zooms.find((each) => each.at === at);
    if (!zoom) return;
    const [from, to] = [Math.max(zoom.start, start), Math.min(zoom.end, end)];
    if (to <= from) {
      this.deleteZoom(at);
      return;
    }
    this.history.change((edit) => {
      edit.zoomChanges = edit.zoomChanges.filter((change) => change.at !== at);
      edit.zoomChanges.push({ at, kind: "shortened", start: from as Flicks, end: to as Flicks });
    });
    this.changed();
  }

  /** The piece playing at a moment of the clip (what Split and the cuts make), or null where it's been taken out. */
  pieceAt(clipTime: Flicks): Segment | null {
    return this.segments.find((piece) => clipTime >= piece.from && clipTime < piece.to) ?? null;
  }

  /** The short's frames placed by hand, matched to the pieces playing now: what the preview, the export and the timeline
   * show. */
  get placements(): FramePlacement[] {
    return onPieces(this.edit.framePlacements, this.segments);
  }

  /** Whether the short's frame was placed by hand at a moment of the clip. */
  placedAt(clipTime: Flicks): boolean {
    return placementAt(this.placements, clipTime) !== null;
  }

  /** The piece a drag on the picture places at a moment: the one playing, unless it's under half a second (the quarter
   * second Clean up keeps before a talk's first word, where the preview opens) or there's none (the clip's end, a cut
   * stretch); then the next piece long enough, else the last one before (gate 3's review, 2026-12-01). */
  pieceToPlace(clipTime: Flicks): Segment | null {
    const long = this.segments.filter((piece) => piece.to - piece.from >= SHORTEST_PLACED);
    return long.find((piece) => clipTime >= piece.from && clipTime < piece.to) ?? long.find((piece) => piece.from >= clipTime)
      ?? long.findLast((piece) => piece.to <= clipTime) ?? null;
  }

  /** The short's frame placed by hand at `centre` (across the picture, a fraction of its width) for the piece playing at
   * `clipTime`, as one step. */
  placeFrame(clipTime: Flicks, centre: number): void {
    const piece = this.pieceAt(clipTime);
    if (!piece) return;
    this.history.change((edit) => {
      edit.framePlacements = withPlacement(edit.framePlacements, piece.from, piece.to, centre);
    });
    this.changed();
  }

  /** The piece playing at `clipTime` framed by the face finder again, as one step. */
  resetFrameAt(clipTime: Flicks): void {
    const piece = this.pieceAt(clipTime);
    if (!piece || !this.placedAt(clipTime)) return;
    // The stored placement can reach past the piece into the cut stretches beside it (made before a spacing change):
    // that goes too, but never into the next piece, which may be placed on its own.
    const pieces = this.segments; // a new list each time it's read, so the piece is found in it by its edges
    const index = pieces.findIndex((each) => each.from === piece.from && each.to === piece.to);
    const stored = placementAt(this.edit.framePlacements, ((piece.from + piece.to) / 2) as Flicks);
    const from = Math.max(pieces[index - 1]?.to ?? 0, Math.min(piece.from, stored?.from ?? piece.from)) as Flicks;
    const to = Math.min(pieces[index + 1]?.from ?? Infinity, Math.max(piece.to, stored?.to ?? piece.to)) as Flicks;
    this.history.change((edit) => {
      edit.framePlacements = withoutStretch(edit.framePlacements, from, to);
    });
    this.changed();
  }

  /** Cuts or puts back one proposal: a silence, or one possible "um" (one press, one cut). One that reads as cut, by its
   * own cut or under a word cut, is put back with every cut covering it. */
  toggle(cut: Cut): void {
    if (this.isCovered(cut)) {
      this.putBackStretch(cut);
      return;
    }
    this.changeSegments((edit) => remove(edit, { start: cut.start, end: cut.end, reason: cut.kind }));
    this.changed();
  }

  /** A new spacing: silences already cut are cut again at it, in the same step, so the choice applies to what's done. */
  setSpacing(spacing: Spacing): void {
    const hadCut = this.edit.removed.some((each) => each.reason === "silence");
    this.spacing = spacing;
    this.proposeSilences();
    if (hadCut) {
      const proposals = this.silences;
      this.changeSegments((edit) => {
        edit.removed = edit.removed.filter((each) => each.reason !== "silence");
        for (const cut of proposals) remove(edit, { start: cut.start, end: cut.end, reason: "silence" });
      });
    }
    this.changed();
  }

  setCleanVoice(on: boolean): void {
    this.cleanVoice = on;
    this.changed();
  }

  setHideFillers(hide: boolean): void {
    this.hideFillersInCaptions = hide;
    this.changed();
  }

  splitAt(clipTime: Flicks): void {
    this.changeSegments((edit) => split(edit, clipTime));
    this.changed();
  }

  deleteSegmentAt(index: number): void {
    const playing = this.segments;
    this.changeSegments((edit) => deleteSegment(edit, playing, index));
    this.changed();
  }

  /** Runs a change to `removed` or `splits` as one undo step, keeping the primary video track in step with them while
   * leaving every other track untouched. A no-op leaves `tracks` untouched so it never makes an empty undo step. */
  private changeSegments(recipe: (edit: Edit) => void): void {
    const beforeRemoved = this.edit.removed;
    const beforeSplits = this.edit.splits;
    this.history.change((edit) => {
      recipe(edit);
      if (!sameRemoved(beforeRemoved, edit.removed) || !sameSplits(beforeSplits, edit.splits)) this.keepPrimaryInStep(edit);
    });
  }

  /** Makes the primary video track what the cuts and splits leave of the clip. They decide what plays, when a project opens
   * too: a saved track can be empty (its clip's length wasn't known when its older format was opened) or say something
   * else, and nothing lets a person change the track itself yet. */
  private keepPrimaryInStep(edit: Edit): void {
    const primary = tracksFromSegments(this.duration > 0 ? segments(edit, this.clipId, this.duration) : [])[0]!;
    const existing = edit.tracks.find((track) => track.kind === "video");
    if (!existing) edit.tracks.unshift(primary);
    else if (!sameTrackClips(existing.clips, primary.clips)) existing.clips = primary.clips;
  }

  get canUndo(): boolean {
    return this.history.canUndo;
  }

  get canRedo(): boolean {
    return this.history.canRedo;
  }

  undo(): void {
    this.history.undo();
    this.changed();
  }

  redo(): void {
    this.history.redo();
    this.changed();
  }

  private changed(): void {
    this.zooms = this.smoothCuts && this.speaker ? punchIns(joinedSegments(this.segments), this.speaker, this.edit.zoomChanges) : [];
    for (const listener of this.listeners) listener();
  }
}

/** Each word's state, in one pass over the words (in time order, as the transcript gives them) and the merged cuts
 * (sorted, never overlapping). A word is cut when its middle is inside a cut, start included and end not; a zero-length
 * word only when strictly inside one, so one at a cut's very edge stays with the words it touches. A possible "um" is
 * also cut when its own cut is covered: that cut starts a little after the word, at the quiet point (cleanup.ts ›
 * fillerCuts), so the word's middle can sit just outside it. */
function wordStatesOf(words: readonly Word[], cuts: readonly Stretch[], fillerCuts: ReadonlyMap<Word, Stretch>): WordState[] {
  const states: WordState[] = [];
  let next = 0; // the first cut ending after this word's start: the words' starts only grow, so it only moves on
  for (const word of words) {
    while (next < cuts.length && cuts[next]!.end <= word.start) next++;
    const middle = (word.start + word.end) / 2;
    let holder = next;
    while (holder < cuts.length && cuts[holder]!.end <= middle) holder++;
    const cut = cuts[holder];
    const inside = cut !== undefined && (word.start === word.end ? cut.start < middle : cut.start <= middle) && middle < cut.end;
    const fillerCut = fillerCuts.get(word);
    states.push(inside || (fillerCut !== undefined && isCoveredBy(cuts, fillerCut)) ? "cut" : "kept");
  }
  return states;
}

/** The words, each with a start of its own, later than the one before. Token times are coarse, so words said close together
 * can come with one start: each then starts a flick after the last. */
function withOwnStarts(words: readonly Word[]): Word[] {
  let last = -Infinity;
  return words.map((word) => {
    const start = Math.max(word.start, last + 1) as Flicks;
    last = start;
    return start === word.start ? word : { ...word, start, end: Math.max(start, word.end) as Flicks };
  });
}

/** `work`, worked out again only when one of its inputs is a different object from last time. */
function remembered<Inputs extends unknown[], Result>(work: (...inputs: Inputs) => Result): (...inputs: Inputs) => Result {
  let last: { inputs: Inputs; result: Result } | null = null;
  return (...inputs) => {
    if (!last || inputs.some((input, index) => input !== last!.inputs[index])) last = { inputs, result: work(...inputs) };
    return last.result;
  };
}

function sameRemoved(one: readonly Removed[], other: readonly Removed[]): boolean {
  return one.length === other.length && one.every((stretch, index) => {
    const match = other[index]!;
    return stretch.start === match.start && stretch.end === match.end && stretch.reason === match.reason;
  });
}

function sameSplits(one: readonly Flicks[], other: readonly Flicks[]): boolean {
  return one.length === other.length && one.every((at, index) => at === other[index]);
}

function sameTrackClips(one: readonly TrackClip[], other: readonly TrackClip[]): boolean {
  return one.length === other.length && one.every((clip, index) => {
    const match = other[index]!;
    return clip.id === match.id && clip.clipId === match.clipId && clip.sourceIn === match.sourceIn
      && clip.sourceOut === match.sourceOut && clip.timelineStart === match.timelineStart;
  });
}
