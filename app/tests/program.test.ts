/**
 * The program (src/shared/program.ts): what plays, from the stored tracks and the cuts. A primary track stored as today,
 * without the cut footage, plays exactly as the edit's segments do, and so does one that holds the whole clip; a moved
 * piece, a gap, a second file and every other track keep their place.
 */
import { describe, expect, it } from "vitest";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { segments, timelineLength } from "../src/edit/timeline.ts";
import { mergedStretches, type Stretch } from "../src/shared/cuts.ts";
import { layersAt, program, programTimeOf, sourceTimeOf, uncutTimeOf, type ProgramPiece, type ProgramTrack } from "../src/shared/program.ts";
import { DEFAULT_CHOICES, migrate, PROJECT_FORMAT, tracksFromSegments, type Segment, type Track, type TrackClip, type TrackKind } from "../src/shared/project.ts";
import { flicksOf as s, secondsOf } from "../src/shared/time.ts";
import { editorOf } from "./editor-fixtures.ts";
import { word } from "./helpers/sound.ts";

const stretches = (...pairs: [number, number][]): Stretch[] => pairs.map(([start, end]) => ({ start: s(start), end: s(end) }));

/** A stored piece of the file `clipId` (null for a title), placed at `at`. */
const piece = (clipId: string | null, sourceIn: number, sourceOut: number, at: number): TrackClip =>
  ({ id: `${clipId} at ${at}`, ...(clipId === null ? {} : { clipId }), sourceIn: s(sourceIn), sourceOut: s(sourceOut), timelineStart: s(at) });
const track = (kind: TrackKind, ...clips: TrackClip[]): Track => ({ id: `${kind} with ${clips[0]?.id}`, kind, name: "", muted: false, locked: false, clips });

/** Each piece as its file, its source in and out and its start, in seconds. */
const plain = (pieces: readonly ProgramPiece[]) => pieces.map(({ clip, sourceIn, sourceOut, start, end }) => {
  expect(end - start).toBe(sourceOut - sourceIn);
  return [clip.clipId, secondsOf(sourceIn), secondsOf(sourceOut), secondsOf(start)];
});

const CUTS = stretches([2, 4], [8, 12]);
/** The talk's first ten seconds, a gap of two, three seconds of another file, then the talk's last ten. */
const MOVED = track("video", piece("talk", 0, 10, 0), piece("other", 3, 6, 12), piece("talk", 10, 20, 15));

describe("the cuts, a filter over the primary track", () => {
  const endToEnd = (parts: readonly Segment[]) => parts.map(({ from, to }, index) => [from, to, timelineLength(parts.slice(0, index))]);

  it.each<{ name: string; removed: Stretch[]; splits: number[] }>([
    { name: "nothing cut", removed: [], splits: [] },
    { name: "splits only", removed: [], splits: [5, 12.5] },
    { name: "cuts that overlap and touch, out of order", removed: stretches([9, 11], [2, 4], [3, 6], [11, 12]), splits: [] },
    { name: "the clip's start and end", removed: stretches([0, 1], [18, 20]), splits: [] },
    { name: "splits inside a cut, at its edges and beside it", removed: stretches([5, 8]), splits: [5, 6, 8, 9] },
    { name: "everything cut", removed: stretches([0, 12], [10, 20]), splits: [4] },
  ])("plays the edit's segments, from a track without the cut footage and from one with all of it: $name", ({ removed, splits }) => {
    const today = segments({ removed, splits: splits.map(s) }, "talk", s(20));
    const uncut = segments({ removed: [], splits: splits.map(s) }, "talk", s(20));
    for (const stored of [today, uncut]) {
      const made = program(tracksFromSegments(stored), mergedStretches(removed), "talk");
      expect(made.primary!.pieces.map(({ sourceIn, sourceOut, start }) => [sourceIn, sourceOut, start])).toEqual(endToEnd(today));
      expect(made.length).toBe(timelineLength(today));
    }
  });

  it("closes up over the cuts, keeps the gap and never cuts another file", () => {
    const made = program([MOVED], CUTS, "talk");
    expect(plain(made.primary!.pieces)).toEqual([["talk", 0, 2, 0], ["talk", 4, 8, 2], ["other", 3, 6, 8], ["talk", 12, 20, 11]]);
    expect(made.length).toBe(s(19));
  });

  it("takes nothing out when the transcript's clip is only on another track", () => {
    const made = program([track("video", piece("other", 0, 10, 0)), track("video", piece("talk", 0, 10, 0))], CUTS, "talk");
    expect(made.tracks.map(({ pieces }) => plain(pieces))).toEqual([[["other", 0, 10, 0]], [["talk", 0, 10, 0]]]);
    expect(sourceTimeOf(made, s(1))).toBeNull();
  });

  it("is empty with no track, and with everything cut", () => {
    for (const tracks of [[], [track("video", piece("talk", 8, 12, 0))]]) {
      const made = program(tracks, CUTS, "talk");
      expect(made.length).toBe(0);
      expect(layersAt(made, s(0))).toEqual([]);
      expect(sourceTimeOf(made, s(0))).toBeNull();
    }
  });
});

describe("every other track, anchored to the primary", () => {
  const audio = (...clips: TrackClip[]): ProgramTrack => program([track("video", piece("talk", 0, 20, 0)), track("audio", ...clips)], CUTS, "talk").tracks[1]!;

  it("starts a piece beside the same moment, or at the join when that's cut, and plays all of it", () => {
    expect(plain(audio(piece("song", 0, 15, 1)).pieces)).toEqual([["song", 0, 15, 1]]);
    expect(plain(audio(piece("song", 5, 7, 9)).pieces)).toEqual([["song", 5, 7, 6]]);
    expect(plain(audio(piece("song", 5, 7, 12)).pieces)).toEqual([["song", 5, 7, 6]]);
    expect(plain(audio(piece("song", 5, 7, 14)).pieces)).toEqual([["song", 5, 7, 8]]);
  });

  it("covers the end of a piece that the next one is pulled over, or all of it", () => {
    const partly = audio(piece("one", 0, 5, 5), piece("two", 0, 1, 13));
    expect(plain(partly.pieces)).toEqual([["one", 0, 4, 3], ["two", 0, 1, 7]]);
    expect(plain(partly.covered)).toEqual([["one", 4, 5, 7]]);
    const wholly = audio(piece("one", 0, 3, 9), piece("two", 0, 1, 12));
    expect(plain(wholly.pieces)).toEqual([["two", 0, 1, 6]]);
    expect(plain(wholly.covered)).toEqual([["one", 0, 3, 6]]);
  });

  it("plays what's put at the uncut time of a moment at that moment", () => {
    const made = program([MOVED], CUTS, "talk");
    const uncut = [0, 1, 2, 5, 6, 8, 11, 12, 19].map((time) => secondsOf(uncutTimeOf(made, s(time))));
    expect(uncut).toEqual([0, 1, 4, 7, 10, 12, 17, 18, 25]); // at a join, the moment after the cut
    for (let time = 0; time <= 19; time += 0.25) {
      const title = track("text", piece(null, 0, 1, secondsOf(uncutTimeOf(made, s(time)))));
      expect(program([MOVED, title], CUTS, "talk").tracks[1]!.pieces[0]!.start).toBe(s(time));
    }
  });
});

describe("a moment of the program", () => {
  const made = program([MOVED, track("audio", piece("song", 0, 30, 0)), track("video", piece("b-roll", 0, 4, 5)), track("text", piece(null, 0, 2, 12))], CUTS, "talk");
  const showing = (time: number) => layersAt(made, s(time)).map(({ piece: { clip }, sourceTime }) => [clip.clipId, secondsOf(sourceTime)]);

  it("shows the piece there on each video and text track, bottom to top, and nothing in a gap", () => {
    expect(showing(0)).toEqual([["talk", 0]]);
    expect(showing(3)).toEqual([["talk", 5], ["b-roll", 0]]);
    expect(showing(6.5)).toEqual([["b-roll", 3.5]]);
    expect(showing(7)).toEqual([]);
    expect(showing(9)).toEqual([["other", 4], [undefined, 1]]);
    expect(showing(19)).toEqual([]);
    expect(made.length).toBe(s(30)); // the song plays on
  });

  it("is the transcript's clip's own time and back, or null where that doesn't play", () => {
    for (const time of [0, 1.5, 2, 5.5, 11, 18.5]) expect(programTimeOf(made, sourceTimeOf(made, s(time))!)).toBe(s(time));
    expect([6, 7, 8, 10, 19].map((time) => sourceTimeOf(made, s(time)))).toEqual(Array(5).fill(null));
    expect([2, 3, 8, 11, 20].map((time) => programTimeOf(made, s(time)))).toEqual(Array(5).fill(null));
  });
});

describe("a saved project, opened", () => {
  const clips = [{ id: "talk", path: "/videos/talk.mp4", name: "talk.mp4", facts: { durationSeconds: 20 } }];
  /** Two cuts that overlap and one alone; a split inside a cut, one at its edge and one in what's kept. */
  const edit = {
    removed: [{ start: s(2), end: s(5), reason: "silence" }, { start: s(4), end: s(7), reason: "words" }, { start: s(13), end: s(16), reason: "deleted" }],
    splits: [s(10), s(3), s(7)],
    zoomChanges: [],
    framePlacements: [],
  };
  const plays = [["talk", 0, 2, 0], ["talk", 7, 10, 2], ["talk", 10, 13, 5], ["talk", 16, 20, 8]];
  const inStep = track("video", piece("talk", 0, 2, 0), piece("talk", 7, 10, 2), piece("talk", 10, 13, 5), piece("talk", 16, 20, 8));
  const others = [track("audio", piece("song", 0, 10, 1)), track("text", piece(null, 0, 2, 4))];

  it.each<{ name: string; version: number; clips: unknown[]; edit: object; others: Track[] }>([
    { name: "format 4", version: 4, clips, edit, others: [] },
    { name: "format 4, without its clip's length", version: 4, clips: [], edit, others: [] },
    { name: "format 5", version: 5, clips, edit: { ...edit, tracks: [inStep, ...others] }, others },
    { name: "format 6", version: 6, clips, edit: { ...edit, wordFixes: [], tracks: [inStep, ...others] }, others },
    { name: "format 6, with a primary track that says something else", version: 6, clips,
      edit: { ...edit, wordFixes: [], tracks: [others[0], track("video", piece("talk", 0, 5, 0), piece("talk", 8, 14, 7)), others[1]] }, others },
    { name: "format 6, with no video track", version: 6, clips, edit: { ...edit, wordFixes: [], tracks: others }, others },
  ])("plays what its cuts and splits leave of the clip, before and after a change, and keeps its other tracks: $name", ({ name, others, ...saved }) => {
    const editor = new ClipEditor("talk", s(20), migrate({ format: PROJECT_FORMAT, choices: DEFAULT_CHOICES, ...saved }));
    const asOpened = () => {
      expect(plain(editor.program.primary!.pieces)).toEqual(plays);
      expect(editor.segments).toEqual(segments(edit, "talk", s(20)));
      expect(editor.program.length).toBe(s(12));
      expect(editor.edit.tracks.filter(({ kind }) => kind !== "video")).toEqual(others);
    };
    asOpened();
    expect(editor.canUndo).toBe(false);
    editor.splitAt(s(18));
    expect(plain(editor.program.primary!.pieces)).toEqual([...plays.slice(0, 3), ["talk", 16, 18, 8], ["talk", 18, 20, 10]]);
    editor.undo();
    asOpened();
  });
});

it("is worked out once per change of the clip editor's cuts, and gives it the segments", () => {
  const editor = editorOf([word("one", 1, 2), word("two", 3, 4), word("three", 5, 6)], 8);
  const uncut = editor.program;
  editor.setHideFillers(false);
  expect(editor.program).toBe(uncut);
  editor.cutWords(1, 1);
  expect(editor.segments).toHaveLength(2);
  expect(timelineLength(editor.segments)).toBe(editor.program.length);
  editor.undo();
  expect(editor.segments).toEqual([{ clipId: "c", from: 0, to: s(8) }]);
});
