/**
 * Cutting words from the transcript (docs/design/1.2-edit-by-transcript.md › Tests › Unit): where a cut's edges go,
 * one rule for what reads as cut (the merged cuts), Put back restoring every cut that covers a selection, the refusals,
 * undo across every kind of cut, smooth cuts keeping the person's changes, project version 4, and wordStates' speed.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { openProject, saveProject } from "../electron/project-file.ts";
import { isEdit } from "../electron/project-check.ts";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { emptyEdit } from "../src/edit/timeline.ts";
import { secondsSaved, type Stretch } from "../src/shared/cuts.ts";
import { DEFAULT_CHOICES, migrate, PROJECT_FORMAT, PROJECT_VERSION, tracksFromSegments, type Edit, type Project, type Removed } from "../src/shared/project.ts";
import { flicksOf, secondsOf, type Flicks } from "../src/shared/time.ts";
import type { Word } from "../src/shared/transcript.ts";
import { editorOf, smoothCutsEditor, soundOf, word, wordIn } from "./editor-fixtures.ts";

const stretch = (start: number, end: number): Stretch => ({ start: flicksOf(start), end: flicksOf(end) });
const seconds = (each: Stretch) => [secondsOf(each.start), secondsOf(each.end)];

/** The one word cut in the edit. */
const wordCut = (made: ClipEditor): Removed => {
  const cuts = made.edit.removed.filter((each) => each.reason === "words");
  expect(cuts).toHaveLength(1);
  return cuts[0]!;
};

/** Four words with 0.3 s gaps, the quietest point in the first gap at 1.07 s and in the last at 2.73 s. */
const FOUR = [word("one", 0.5, 1), word("two", 1.3, 1.8), word("three", 2.1, 2.6), word("four", 2.9, 3.4)];

describe("where a word cut's edges go", () => {
  it("puts each edge at the quietest 20 ms of a short gap beside the kept words", () => {
    const made = editorOf(FOUR, 5, [1.07, 2.73]);
    expect(made.cutWords(1, 2)).toBeNull();
    const [start, end] = seconds(wordCut(made));
    expect(start).toBeCloseTo(1.07, 6);
    expect(end).toBeCloseTo(2.73, 6);
    expect(made.wordStates()).toEqual(["kept", "cut", "cut", "kept"]);
  });

  it("puts an edge on the boundary when the gap is under 20 ms: its middle, or the point where two words touch", () => {
    const words = [word("a", 0.5, 1), word("b", 1.01, 1.5), word("c", 1.5, 2), word("d", 2.3, 2.8)];
    const made = editorOf(words, 4);
    made.cutWords(1, 1);
    expect(wordCut(made)).toMatchObject({ start: flicksOf(1.005), end: flicksOf(1.5) });
    expect(made.wordStates()).toEqual(["kept", "cut", "kept", "kept"]);
  });

  it("leaves only the spacing's pause beside the kept word in a long gap, so the long pause goes with the cut", () => {
    const words = [word("a", 0.5, 1), word("b", 3, 3.5), word("c", 3.6, 4), word("d", 6, 6.5)];
    const natural = editorOf(words, 8);
    natural.cutWords(1, 2);
    expect(wordCut(natural)).toMatchObject({ start: flicksOf(1.25), end: flicksOf(5.75) });
    const tight = editorOf(words, 8);
    tight.setSpacing("tight");
    tight.cutWords(1, 2);
    expect(wordCut(tight)).toMatchObject({ start: flicksOf(1.15), end: flicksOf(5.85) });
  });

  /** Words with music (loud, but no voice heard) in `music`, quiet elsewhere between words. */
  function editorWithMusic(words: Word[], length: number, music: [number, number][]): ClipEditor {
    const sound = soundOf(words, length);
    for (const [from, to] of music) for (let index = Math.round(from * 50); index < Math.round(to * 50); index++) sound.levels[index] = -20;
    const made = new ClipEditor("c", flicksOf(length), null);
    made.setHeard(words, sound);
    return made;
  }

  it("keeps sound that isn't speech in a long gap: one word cut beside 38 s of music takes only the quiet next to it (gate 3, 2026-12-03)", () => {
    const made = editorWithMusic([word("so", 0.5, 1), word("okay", 41, 41.4)], 45, [[1.5, 40.6]]);
    expect(made.cutWords(1, 1)).toBeNull();
    const [start] = seconds(wordCut(made));
    expect(start).toBeCloseTo(40.85, 6); // the quiet from 40.6, less the spacing's 0.25 s pause beside the music
    expect(made.cuts.every((cut) => secondsOf(cut.end) <= 40.6 || secondsOf(cut.start) >= 40.6)).toBe(true);
  });

  it("keeps a loud intro before the first word: a cut from it reaches back only through the quiet", () => {
    const made = editorWithMusic([word("hi", 30, 30.4), word("there", 30.6, 31)], 33, [[0, 29.5]]);
    expect(made.cutWords(0, 0)).toBeNull();
    const [start] = seconds(wordCut(made));
    expect(start).toBeCloseTo(29.75, 6);
  });

  it("stops within the spacing's pause of the word when sound runs right up to it, never into the sound beyond", () => {
    const made = editorWithMusic([word("so", 0.5, 1), word("okay", 41, 41.4), word("then", 41.6, 42)], 45, [[1.2, 41]]);
    expect(made.cutWords(1, 1)).toBeNull();
    const [start] = seconds(wordCut(made));
    expect(start).toBeGreaterThanOrEqual(40.75);
    expect(start).toBeLessThanOrEqual(41);
  });

  it("starts a cut from the clip's first word at 0, and ends one to its last word at the clip's end", () => {
    const made = editorOf(FOUR, 5);
    made.cutWords(0, 0);
    expect(wordCut(made).start).toBe(0);
    made.undo();
    made.cutWords(3, 3);
    expect(wordCut(made).end).toBe(flicksOf(5));
  });

  it("never puts an edge inside a kept word: not where the quietest window reaches into it, nor where words overlap", () => {
    const words = [word("a", 0.5, 1.015), word("b", 1.3, 1.8), word("c", 2.1, 2.6), word("d", 2.905, 3.4)];
    const made = editorOf(words, 5, [1.01, 2.91]); // the quietest windows are inside the kept words' edges
    made.cutWords(1, 2);
    expect(wordCut(made)).toMatchObject({ start: words[0]!.end, end: words[3]!.start });
    const overlapping = [word("a", 0.5, 1.05), word("b", 1, 1.5), word("c", 1.45, 2)];
    const tangled = editorOf(overlapping, 3);
    tangled.cutWords(1, 1);
    expect(wordCut(tangled)).toMatchObject({ start: overlapping[0]!.end, end: overlapping[2]!.start });
  });

  it("reaches back past words already cut to the last kept word, so no sliver plays between two cuts", () => {
    const made = new ClipEditor("c", flicksOf(5), { edit: { ...emptyEdit(), removed: [{ ...stretch(1.2, 1.9), reason: "deleted" }] },
      choices: DEFAULT_CHOICES }); // a piece deleted on the timeline, over "two" and into the gap after it
    made.setHeard(FOUR, soundOf(FOUR, 5, [1.07, 2.73]));
    made.cutWords(2, 2);
    expect(made.cuts.map(seconds)).toEqual([[expect.closeTo(1.07, 6), expect.closeTo(2.73, 6)]]);
  });

  it("joins a cut made beside an earlier one into one word cut, leaving no pause between them", () => {
    const words = [word("a", 0.5, 1), word("b", 1.2, 1.6), word("c", 1.7, 2), word("d", 4, 4.4), word("e", 4.5, 5), word("f", 5.2, 5.6)];
    const made = editorOf(words, 7);
    made.cutWords(1, 2);
    made.cutWords(3, 4); // the long pause between c and d sits between the two selections
    const [start, end] = seconds(wordCut(made));
    expect(start).toBeLessThan(1.2);
    expect(end).toBeGreaterThan(5);
    expect(made.cuts).toHaveLength(1);
  });
});

describe("zero-length and touching words", () => {
  const words = [word("a", 0.5, 1), word("", 1, 1), word("b", 1, 1.5), word("c", 1.5, 2), word("d", 2.5, 3)];

  it("keeps a zero-length word at a cut's very edge, and cuts one strictly inside a cut", () => {
    const made = editorOf(words, 4);
    made.cutWords(2, 2); // b: from where it touches the zero-length word to where it touches c
    expect(wordCut(made)).toMatchObject({ start: flicksOf(1), end: flicksOf(1.5) });
    expect(made.wordStates()).toEqual(["kept", "kept", "cut", "kept", "kept"]);
    made.cutWords(0, 0); // a, up to the zero-length word: now inside one cut from 0 to 1.5
    expect(made.cuts).toEqual([stretch(0, 1.5)]);
    expect(made.wordStates()).toEqual(["cut", "cut", "cut", "kept", "kept"]);
  });

  it("refuses to cut a zero-length word whose neighbours touch it: there's no time to cut", () => {
    const made = editorOf(words, 4);
    expect(made.cutWords(1, 1)).toBe("no-time-to-cut");
    expect(made.canUndo).toBe(false);
    made.cutWords(2, 2); // b, which it touches: its stretch is now inside a cut, and it still can't go
    expect(made.cutWords(1, 1)).toBe("no-time-to-cut");
    expect(made.cutWords(1, 2)).toBe("no-time-to-cut"); // nor with b, which has gone already
    expect(made.wordStates()[1]).toBe("kept");
  });

  it("cuts the pause between two words that went with pieces deleted on the timeline", () => {
    const made = new ClipEditor("c", flicksOf(PAUSED_SECONDS), { edit: { ...emptyEdit(), removed: [
      { ...stretch(1.1, 1.7), reason: "deleted" }, { ...stretch(3.5, 4.1), reason: "deleted" }] }, choices: DEFAULT_CHOICES });
    made.setHeard(PAUSED, soundOf(PAUSED, PAUSED_SECONDS));
    expect(made.wordStates()).toEqual(["kept", "cut", "cut", "kept"]);
    expect(made.cutWords(1, 2)).toBeNull();
    expect(made.isCovered(stretch(1.7, 3.5))).toBe(true);
  });

  it("puts back a zero-length word's cut where two cuts meet at it", () => {
    const made = new ClipEditor("c", flicksOf(4), { edit: { ...emptyEdit(), removed: [
      { ...stretch(0.5, 1), reason: "deleted" }, { ...stretch(1, 1.5), reason: "deleted" }] }, choices: DEFAULT_CHOICES });
    made.setHeard(words, soundOf(words, 4));
    expect(made.wordStates()[1]).toBe("cut");
    made.putBack(1, 1);
    expect(made.wordStates()[1]).toBe("kept");
  });
});

/** Two words, a two-second pause, two words: Clean up proposes one silence, in the pause. */
const PAUSED = [word("a", 0.5, 1), word("b", 1.2, 1.6), word("c", 3.6, 4), word("d", 4.2, 4.6)];
const PAUSED_SECONDS = 5;

describe("a selection over a pause and over other cuts", () => {
  it("cuts the pause inside the selection with its words, and the pause's pill reads as cut", () => {
    const made = editorOf(PAUSED, PAUSED_SECONDS);
    const [pause] = made.silences;
    made.cutWords(1, 2);
    expect(made.isCovered(pause!)).toBe(true);
    expect(made.wordStates()).toEqual(["kept", "cut", "cut", "kept"]);
  });

  it("over a silence already cut: one stretch plays, it's counted once, and Put back restores both in one step", () => {
    const made = editorOf(PAUSED, PAUSED_SECONDS);
    made.cutSilences();
    made.cutWords(1, 2);
    const [whole] = made.cuts;
    expect(made.cuts).toHaveLength(1);
    expect(made.segments.map((piece) => [piece.from, piece.to])).toEqual([[0, whole!.start], [whole!.end, flicksOf(PAUSED_SECONDS)]]);
    expect(secondsSaved(made.cuts)).toBeCloseTo(secondsOf((whole!.end - whole!.start) as Flicks));
    expect(secondsSaved(made.edit.removed)).toBeGreaterThan(secondsSaved(made.cuts) + 1); // the silence twice, unmerged
    expect(made.cutsCovering(1, 2).map((each) => each.reason).sort()).toEqual(["silence", "words"]);
    made.putBack(1, 2);
    expect(made.edit.removed).toEqual([]);
    made.undo();
    expect(made.edit.removed.map((each) => each.reason).sort()).toEqual(["silence", "words"]);
  });

  it("puts back a word cut through the pill of a pause under it", () => {
    const made = editorOf(PAUSED, PAUSED_SECONDS);
    made.cutWords(1, 2);
    made.toggle(made.silences[0]!); // the pill's press, as the transcript sends it
    expect(made.edit.removed).toEqual([]);
    expect(made.wordStates()).toEqual(["kept", "kept", "kept", "kept"]);
  });

  it("puts back a piece deleted on the timeline that covers the selected words", () => {
    const made = editorOf(PAUSED, PAUSED_SECONDS);
    made.splitAt(flicksOf(3.5));
    made.deleteSegmentAt(1); // 3.5 s to the end: c and d
    expect(made.wordStates()).toEqual(["kept", "kept", "cut", "cut"]);
    expect(made.cutsCovering(3, 3).map((each) => each.reason)).toEqual(["deleted"]);
    made.putBack(3, 3);
    expect(made.cuts).toEqual([]);
  });

  it("joins cuts that overlap or touch, whatever made them, into one stretch: one jump in what plays", () => {
    const made = editorOf(PAUSED, PAUSED_SECONDS);
    made.cutSilences();
    const silence = made.edit.removed[0]!;
    made.splitAt(flicksOf(3.5));
    made.deleteSegmentAt(1); // from the silence's end to the split: touching it
    expect(made.edit.removed).toHaveLength(2);
    expect(made.cuts).toEqual([{ start: silence.start, end: flicksOf(3.5) }]);
    expect(made.segments).toHaveLength(2);
  });
});

/** An English talk, so its possible "um"s are found: 40 words, 0.3 s each with 0.1 s between; an "um" one frame long
 * (as Parakeet makes it) right against word 19, a half-second pause after it, and a two-second pause after word 30. */
function talk(): Word[] {
  const texts = "so today we are going to look at the way that this works and what you can do with it in the app".split(" ");
  const words: Word[] = [];
  let at = 0.5;
  for (let index = 0; index < 40; index++) {
    words.push(word(texts[index % texts.length]!, at, at + 0.3));
    at += 0.4;
    if (index === 19) {
      words.push(word("um", at - 0.1, at - 0.02));
      at += 0.5;
    }
    if (index === 30) at += 2;
  }
  return words;
}
const UM = 20;
const TALK_SECONDS = 22;

describe("possible ums and word cuts", () => {
  it("reads an um as cut once its own cut is made, though the word's middle lies before that cut", () => {
    const made = editorOf(talk(), TALK_SECONDS);
    const [filler] = made.fillers;
    expect(filler!.word).toBe(made.words[UM]);
    expect(filler!.cut.start).toBeGreaterThan((filler!.word.start + filler!.word.end) / 2);
    made.toggle(filler!.cut);
    expect(made.wordStates()[UM]).toBe("cut");
    made.setHideFillers(false);
    expect(made.captionWords).not.toContain(made.words[UM]);
    expect(made.captionWords).toHaveLength(made.words.length - 1);
  });

  it("reads an um under a word cut as cut, and Put back on it restores every cut covering it", () => {
    const made = editorOf(talk(), TALK_SECONDS);
    const [filler] = made.fillers;
    made.toggle(filler!.cut);
    made.cutWords(UM - 1, UM - 1); // the word before the um, which the um's cut touches
    expect(made.isCovered(filler!.cut)).toBe(true);
    expect(made.cuts.filter((each) => each.end > filler!.word.start && each.start < filler!.cut.end)).toHaveLength(1);
    expect(made.cutsCovering(UM, UM).map((each) => each.reason).sort()).toEqual(["filler", "words"]);
    made.putBack(UM, UM);
    expect(made.edit.removed).toEqual([]);
    expect(made.wordStates().every((state) => state === "kept")).toBe(true);
  });

  it("puts back an um's own cut through its mark when a word cut lies over it", () => {
    const made = editorOf(talk(), TALK_SECONDS);
    const [filler] = made.fillers;
    made.cutWords(UM - 1, UM + 1);
    expect(made.isCovered(filler!.cut)).toBe(true);
    made.toggle(filler!.cut); // the um's press: it reads as cut, so it's put back
    expect(made.edit.removed).toEqual([]);
  });

  it("reads an um corrected to another word as any other word, cut only by a cut made for the um before that", () => {
    const made = editorOf(talk(), TALK_SECONDS);
    const { cut } = made.fillers[0]!;
    made.fixWord(UM, "hum");
    made.toggle({ ...cut, kind: "silence" }); // the same stretch, which lies after the word's middle, cut for its quiet
    expect(made.wordStates()[UM]).toBe("kept");
    expect(made.cutsCovering(UM, UM)).toEqual([]);
    made.undo();
    made.undo();
    made.toggle(cut);
    made.fixWord(UM, "hum");
    expect(made.wordStates()[UM]).toBe("cut");
    expect(made.cutsCovering(UM, UM)).toHaveLength(1);
  });

  it("reads an um corrected to another word as kept when the cut made for an um is another one's", () => {
    const made = editorOf([...talk(), word("um", 18.9, 18.98), word("then", 19.7, 20)], TALK_SECONDS); // right against the last word, as the first is
    const [first, second] = made.fillers;
    made.toggle(first!.cut);
    made.fixWord(second!.index, "hum");
    made.toggle({ ...second!.cut, kind: "silence" });
    expect([first!, second!].map(({ index }) => made.wordStates()[index])).toEqual(["cut", "kept"]);
  });
});

describe("refusals", () => {
  const short = [word("a", 0.2, 0.6), word("b", 0.7, 1.1), word("c", 1.2, 1.6), word("d", 1.7, 2.1), word("e", 2.2, 2.6)];

  it("refuses a cut that would leave under a second of the clip, and changes nothing", () => {
    const made = editorOf(short, 3);
    expect(made.cutWords(0, 3)).toBe("too-little-left");
    expect(made.edit.removed).toEqual([]);
    expect(made.canUndo).toBe(false);
    expect(made.cutWords(0, 2)).toBeNull();
  });

  it("refuses a cut no selected word would read as: a word inside another word's token time leaves only a sliver (gate 3, 2026-12-03)", () => {
    const words = [word("long", 1, 1.6), word("tiny", 1.2, 1.4), word("next", 2, 2.4)];
    const made = editorOf(words, 4);
    expect(made.cutWords(1, 1)).toBe("no-time-to-cut");
    expect(made.edit.removed).toEqual([]);
    expect(made.canUndo).toBe(false);
  });

  it("puts all the silences back only when Clean up's own cuts are there: none, and nothing changes, with no empty undo step", () => {
    const made = editorOf(FOUR, 5);
    made.restoreSilences();
    expect(made.canUndo).toBe(false);
  });

  it("refuses to cut while the words arrive, before the sound map comes with the finished transcript", () => {
    const made = new ClipEditor("c", flicksOf(3), null);
    made.setHeard(short, null);
    expect(made.canCutWords).toBe(false);
    expect(made.cutWords(1, 2)).toBe("transcript-not-done");
    expect(made.canUndo).toBe(false);
    made.setHeard(short, soundOf(short, 3));
    expect(made.canCutWords).toBe(true);
    expect(made.cutWords(1, 2)).toBeNull();
  });

  it("refuses a selection that isn't a run of words", () => {
    const made = editorOf(short, 3);
    for (const [first, last] of [[2, 1], [-1, 0], [0, 5], [0.5, 1]] as const) expect(made.cutWords(first, last)).toBe("nothing-selected");
    expect(made.cutsCovering(2, 1)).toEqual([]);
  });

  it("makes no step to undo for words already cut", () => {
    const made = editorOf(FOUR, 5);
    made.cutWords(1, 2);
    const edit = made.edit;
    expect(made.cutWords(1, 1)).toBeNull();
    expect(made.edit).toBe(edit);
  });
});

describe("undo and redo across every kind of cut", () => {
  it("steps back through silences, words, an um, a deleted piece and a put-back exactly, then forward again", () => {
    const made = editorOf(talk(), TALK_SECONDS);
    const snapshot = () => ({ edit: made.edit, states: [...made.wordStates()], cuts: made.cuts });
    const steps = [snapshot()];
    const changes = [
      () => made.cutSilences(),
      () => made.cutWords(5, 7),
      () => made.toggle(made.fillers[0]!.cut),
      () => made.deleteSegmentAt(0),
      () => made.putBack(5, 7),
      () => made.cutWords(28, 33), // over the silence already cut
    ];
    for (const change of changes) {
      change();
      steps.push(snapshot());
    }
    expect(new Set(steps.map((step) => step.edit)).size).toBe(steps.length); // each change was a step
    for (let index = steps.length - 2; index >= 0; index--) {
      made.undo();
      expect(snapshot()).toEqual(steps[index]);
    }
    for (let index = 1; index < steps.length; index++) {
      made.redo();
      expect(snapshot()).toEqual(steps[index]);
    }
  });
});

describe("smooth cuts keep the person's changes on the cuts they made them at", () => {
  it("keeps a shortened punch-in on its own cut when a word cut adds a piece before it, though the alternation flips", () => {
    const made = smoothCutsEditor();
    const last = made.zooms[1]!;
    made.shortenZoom(last.at, last.start, (last.end - flicksOf(3)) as Flicks);
    const changes = made.edit.zoomChanges;
    const early = wordIn(made, 2, 7);
    made.cutWords(early, early + 1); // a new piece in the first stretch: every later piece moves one place on
    expect(made.edit.zoomChanges).toEqual(changes);
    expect(made.zooms.map((zoom) => zoom.at)).not.toContain(last.at);
    for (const zoom of made.zooms) expect(made.segments.some((piece) => piece.from === zoom.start && piece.to === zoom.end)).toBe(true);
    const later = wordIn(made, 12, 17);
    made.cutWords(later, later + 1); // one more piece: the alternation is back, and the change with it
    expect(made.zooms.find((zoom) => zoom.at === last.at)).toMatchObject({ start: last.start, end: last.end - flicksOf(3) });
    made.undo();
    made.undo();
    expect(made.zooms[1]).toMatchObject({ at: last.at, start: last.start, end: last.end - flicksOf(3) });
  });

  it("keeps a punch-in taken away off the stretch that takes its place in the alternation", () => {
    const made = smoothCutsEditor();
    const first = made.zooms[0]!;
    made.deleteZoom(first.at);
    const early = wordIn(made, 2, 7);
    made.cutWords(early, early + 1);
    expect(made.edit.zoomChanges).toEqual([{ at: first.at, kind: "removed" }]);
    expect(made.zooms.length).toBeGreaterThan(0);
    expect(made.zooms.every((zoom) => zoom.at !== first.at)).toBe(true);
  });
});

describe("project version 4", () => {
  const withWordCut = (): Edit => ({ ...emptyEdit(), removed: [{ ...stretch(1, 2), reason: "silence" }, { ...stretch(3, 4.5), reason: "words" }] });

  it("opens a version-3 project as the current version, its edit and choices as they were", () => {
    const edit = { removed: [{ ...stretch(1, 2), reason: "deleted" as const }], splits: [flicksOf(5)], zoomChanges: [], framePlacements: [] };
    const old = { format: PROJECT_FORMAT, version: 3, clips: [], edit, choices: DEFAULT_CHOICES };
    const opened = migrate(old);
    expect(opened.version).toBe(PROJECT_VERSION);
    expect(opened.format).toBe(PROJECT_FORMAT);
    expect(opened.clips).toEqual(old.clips);
    expect(opened.choices).toEqual(old.choices);
    expect(opened.edit).toEqual({ ...edit, tracks: tracksFromSegments([]), wordFixes: [], markers: [], inOut: null });
  });

  it("saves a project with words cut and opens it again the same, and the save check accepts the new reason", async () => {
    const folder = await mkdtemp(path.join(tmpdir(), "word-cuts-"));
    try {
      const file = path.join(folder, "talk.hubnxvideo");
      const project: Project = { format: PROJECT_FORMAT, version: PROJECT_VERSION, clips: [], edit: withWordCut(), choices: DEFAULT_CHOICES };
      expect(isEdit(project.edit)).toBe(true);
      await saveProject(file, project);
      expect(await openProject(file)).toEqual(project);
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  });

  it("saves a word cut the editor made: its edges are whole flicks", () => {
    const made = editorOf(FOUR, 5, [1.07, 2.73]);
    made.cutWords(1, 2);
    expect(isEdit(made.edit)).toBe(true);
  });
});

/** The same "is it cut" worked out word by word, the slow way: a check on the one-pass rule. */
function slowStates(words: readonly Word[], cuts: readonly Stretch[]): string[] {
  return words.map((each) => {
    const middle = (each.start + each.end) / 2;
    const inside = cuts.some((cut) => (each.start === each.end ? cut.start < middle : cut.start <= middle) && middle < cut.end);
    return inside ? "cut" : "kept";
  });
}

/** A repeatable stream of numbers from 0 to 1. */
function numbers(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648;
}

describe("every word's state in one pass", () => {
  it("matches the word-by-word rule on random words and overlapping cuts of every kind", () => {
    const next = numbers(7);
    for (let round = 0; round < 20; round++) {
      const words: Word[] = [];
      let at = 0;
      for (let index = 0; index < 300; index++) {
        at += next() < 0.1 ? 0 : next() * 0.3; // some touching
        const length = next() < 0.05 ? 0 : 0.05 + next() * 0.4; // some zero-length
        words.push(word("so", at, at + length));
        at += length;
      }
      const length = at + 1;
      const removed: Removed[] = Array.from({ length: 40 }, () => {
        const start = next() * (length - 1);
        return { ...stretch(start, start + 0.01 + next() * 2), reason: (["silence", "deleted", "words"] as const)[Math.floor(next() * 3)]! };
      });
      const made = new ClipEditor("c", flicksOf(length), { edit: { ...emptyEdit(), removed }, choices: DEFAULT_CHOICES });
      made.setHeard(words, null);
      expect(made.wordStates()).toEqual(slowStates(words, made.cuts));
    }
  });

  it("finds 9,000 words' states among 500 cuts well under 5 ms", () => {
    const texts = "so today we are going to look at the way that this works um".split(" ");
    const words = Array.from({ length: 9000 }, (_, index) => word(texts[index % texts.length]!, 0.4 * index, 0.4 * index + 0.3));
    const removed: Removed[] = Array.from({ length: 500 }, (_, index) => ({ ...stretch(7.2 * index + 0.05, 7.2 * index + 1.05),
      reason: (["silence", "deleted", "words"] as const)[index % 3]! }));
    const made = new ClipEditor("c", flicksOf(3600), { edit: { ...emptyEdit(), removed }, choices: DEFAULT_CHOICES });
    made.setHeard(words, { levels: new Float32Array(3600 * 50).fill(-50), voice: [] });
    expect(made.fillers.length).toBeGreaterThan(500); // the "um"s go through their own lookup
    made.cutWords(100, 102);
    const times: number[] = [];
    for (let round = 0; round < 6; round++) {
      if (round % 2 === 0) made.undo(); // a new edit each round, so the states are worked out afresh
      else made.redo();
      // CPU time, not the clock: at background priority on a busy Mac the clock also counts time spent waiting to run.
      const started = process.cpuUsage();
      const states = made.wordStates();
      const used = process.cpuUsage(started);
      times.push((used.user + used.system) / 1000);
      expect(states).toHaveLength(9000);
    }
    // The fastest round: a loaded machine slows some rounds, never all of them.
    expect(Math.min(...times)).toBeLessThan(5);
  });
});
