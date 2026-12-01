/**
 * One clip's editing, in one place: the edit with its undo history, the words, the sound map and the clean-up's
 * spacing. The transcript, the captions, the preview's playing and the timeline all read what they show from here, and
 * every change goes through here, so each is one step of undo and every view hears of it.
 */
import type { Cut, Stretch } from "../shared/cuts.ts";
import type { ClipFaces } from "../shared/faces.ts";
import { DEFAULT_CHOICES, type Choices, type Edit, type FramePlacement, type Segment } from "../shared/project.ts";
import type { CaptionStyle } from "../preview/captions.ts";
import { flicksOf, type Flicks } from "../shared/time.ts";
import type { SoundMap, Word } from "../shared/transcript.ts";
import { fillerCuts, isEnglish, isFiller, silenceProposals, type FillerCut, type Spacing } from "./cleanup.ts";
import { onPieces, placementAt, withPlacement, withoutStretch } from "../shorts/placements.ts";
import { punchIns, type PunchIn } from "../shorts/smooth-cuts.ts";
import { speakerTrack, type SpeakerPoint } from "../shorts/track.ts";
import { History } from "./history.ts";
import { deleteSegment, emptyEdit, joinedSegments, remove, restore, segments, split } from "./timeline.ts";

/** The shortest piece a drag places: under it, a frame placed would snap back before anyone saw it held. */
const SHORTEST_PLACED = flicksOf(0.5);

export class ClipEditor {
  private readonly history: History<Edit>;
  private readonly listeners: (() => void)[] = [];
  private readonly clipId: string;
  private readonly duration: Flicks;
  words: Word[] = [];
  sound: SoundMap | null = null;
  spacing: Spacing;
  captionStyle: CaptionStyle;
  /** Worked out once per change of words, sound or spacing, not at every read: an hour's sound map is 180,000 levels. */
  english = false;
  silences: Cut[] = [];
  fillers: FillerCut[] = [];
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
    this.history = new History<Edit>(saved?.edit ?? emptyEdit());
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

  /** What plays, in order. */
  get segments(): Segment[] {
    return segments(this.edit, this.clipId, this.duration);
  }

  /** The silences proposed at the chosen spacing, whether cut yet or not; the possible "um"s, in English only (none when
   * the language can't be told). */
  private propose(): void {
    this.english = isEnglish(this.words);
    this.silences = this.sound ? silenceProposals(this.sound, this.words, this.spacing) : [];
    this.fillers = this.sound && this.english ? fillerCuts(this.words, this.sound) : [];
  }

  isRemoved(stretch: Stretch): boolean {
    return this.edit.removed.some((each) => each.start === stretch.start && each.end === stretch.end);
  }

  /** Whether a moment of the clip has been taken out. */
  removedAt(time: Flicks): Stretch | null {
    return this.edit.removed.find((each) => time >= each.start && time < each.end) ?? null;
  }

  /** Whether a word is taken out: its middle falls in a removed stretch, or it's a possible "um" whose own cut was made
   * (that cut starts a little after the word, at the quiet point: cleanup.ts › fillerCuts). */
  isWordRemoved(word: Word): boolean {
    if (this.removedAt(((word.start + word.end) / 2) as Flicks)) return true;
    const filler = this.fillers.find((each) => each.word === word);
    return filler !== undefined && this.isRemoved(filler.cut);
  }

  /** The words the captions show: none taken out, and no "um" when hidden. */
  get captionWords(): Word[] {
    const hideFillers = this.hideFillersInCaptions && this.english;
    return this.words.filter((word) => !(hideFillers && isFiller(word.text)) && !this.isWordRemoved(word));
  }

  setHeard(words: Word[], sound: SoundMap | null): void {
    this.words = words;
    this.sound = sound;
    this.propose();
    this.changed();
  }

  /** "Clean up": every proposed silence cut, as one step. */
  cutSilences(): void {
    const proposals = this.silences;
    this.history.change((edit) => {
      for (const cut of proposals) remove(edit, { start: cut.start, end: cut.end, reason: "silence" });
    });
    this.changed();
  }

  /** Puts back every silence cut, as one step. */
  restoreSilences(): void {
    this.history.change((edit) => {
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

  /** Cuts or restores one proposal: a silence, or one possible "um" (one press, one cut). */
  toggle(cut: Cut): void {
    const removed = this.isRemoved(cut);
    this.history.change((edit) => (removed ? restore(edit, cut) : remove(edit, { start: cut.start, end: cut.end, reason: cut.kind })));
    this.changed();
  }

  /** A new spacing: silences already cut are cut again at it, in the same step, so the choice applies to what's done. */
  setSpacing(spacing: Spacing): void {
    const hadCut = this.edit.removed.some((each) => each.reason === "silence");
    this.spacing = spacing;
    this.propose();
    if (hadCut) {
      const proposals = this.silences;
      this.history.change((edit) => {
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
    this.history.change((edit) => split(edit, clipTime));
    this.changed();
  }

  deleteSegmentAt(index: number): void {
    const playing = this.segments;
    this.history.change((edit) => deleteSegment(edit, playing, index));
    this.changed();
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
