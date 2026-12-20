/**
 * Stable punch-in alternation (docs/plan.md › Debt): whether a cut punches in depends only on the cut itself (its place
 * in the clip's proposed silences, or its clip-time bucket for other cuts), never on its index among the kept stretches,
 * so putting back or adding another cut leaves every other punch-in — and the person's changes on it — untouched.
 */
import { describe, expect, it } from "vitest";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import type { Stretch } from "../src/shared/cuts.ts";
import { FACE_STEP_SECONDS, SPEAKER_FINDERS, type Box, type ClipFaces } from "../src/shared/faces.ts";
import type { Segment } from "../src/shared/project.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";
import type { SoundMap, Word } from "../src/shared/transcript.ts";
import { PUNCH_IN, punchIns, shouldPunchIn } from "../src/shorts/smooth-cuts.ts";
import type { SpeakerPoint } from "../src/shorts/track.ts";

const SECONDS = 40;
/** Talk with three long pauses, so Clean up proposes three silences and four stretches. */
const QUIET: [number, number][] = [[8, 11], [18, 21], [28, 31]];

function words(): Word[] {
  const made: Word[] = [];
  for (let at = 0.5; at + 0.3 <= SECONDS; at += 0.4) {
    if (!QUIET.some(([from, to]) => at + 0.3 > from && at < to)) made.push({ text: "so", start: flicksOf(at), end: flicksOf(at + 0.3) });
  }
  return made;
}

function sound(transcript: readonly Word[]): SoundMap {
  const levels = Float32Array.from({ length: SECONDS * 50 }, (_, index) => {
    const middle = flicksOf((index + 0.5) / 50);
    return transcript.some((each) => each.start <= middle && middle < each.end) ? -20 : -60;
  });
  return { levels, voice: transcript.map(({ start, end }) => ({ start, end })) };
}

const FACES: ClipFaces = {
  detector: SPEAKER_FINDERS,
  samples: Array.from({ length: SECONDS / FACE_STEP_SECONDS + 1 }, (): Box[] => [{ x: 0.55, y: 0.25, width: 0.1, height: 0.15 }]),
  people: Array.from({ length: SECONDS / FACE_STEP_SECONDS + 1 }, (): Box[] => []),
};

function editor(): ClipEditor {
  const transcript = words();
  const made = new ClipEditor("c", flicksOf(SECONDS), null);
  made.setHeard(transcript, sound(transcript));
  made.setFaces(FACES);
  made.setSmoothCuts(true);
  made.cutSilences();
  return made;
}

describe("stable punch-in alternation in the editor", () => {
  it("putting back an earlier silence cut leaves later punch-ins identical", () => {
    const made = editor();
    expect(made.silences).toHaveLength(3);
    expect(made.zooms).toHaveLength(2);
    const thirdSilenceZoom = made.zooms[1]!;
    expect(thirdSilenceZoom.at).toBe(made.silences[2]!.end);

    made.toggle(made.silences[0]!); // put back the first silence cut

    expect(made.zooms).toEqual([thirdSilenceZoom]);
  });

  it("putting back an earlier silence cut keeps a shortened or deleted punch-in change active on a later cut", () => {
    const shortened = editor();
    const target = shortened.zooms[1]!;
    const newEnd = (target.end - flicksOf(2.5)) as Flicks;
    shortened.shortenZoom(target.at, target.start, newEnd);
    const beforePutBack = shortened.zooms[1]!;
    expect(beforePutBack).toMatchObject({ at: target.at, start: target.start, end: newEnd, scale: PUNCH_IN, centre: target.centre });

    shortened.toggle(shortened.silences[0]!);
    expect(shortened.zooms).toEqual([beforePutBack]);

    const deleted = editor();
    deleted.deleteZoom(deleted.zooms[1]!.at);
    expect(deleted.zooms.map((zoom) => zoom.at)).toEqual([deleted.silences[0]!.end]);

    deleted.toggle(deleted.silences[0]!);
    expect(deleted.zooms).toEqual([]);
  });

  it("putting back a middle non-punched silence cut keeps the later punched-in stretch on and identical", () => {
    const made = editor();
    const [firstZoom, thirdZoom] = made.zooms;

    made.toggle(made.silences[1]!); // put back the middle, non-punched silence cut

    expect(made.zooms).toHaveLength(2);
    expect(made.zooms[0]).toMatchObject({ at: firstZoom!.at, start: firstZoom!.start, end: made.silences[2]!.start, scale: firstZoom!.scale });
    expect(made.zooms[1]).toEqual(thirdZoom);
  });

  it("adding a word cut before the first silence does not flip any silence's punch-in on or off", () => {
    const made = editor();
    const silenceZoomsBefore = [...made.zooms];
    const middleSilenceEnd = made.silences[1]!.end;
    const earlyWord = made.words.findIndex((each) => each.start >= flicksOf(2) && each.end <= flicksOf(3));
    expect(earlyWord).toBeGreaterThanOrEqual(0);

    expect(made.cutWords(earlyWord, earlyWord + 1)).toBeNull();

    const silenceEnds = new Set(made.silences.map((each) => each.end));
    const silenceZoomsAfter = made.zooms.filter((zoom) => silenceEnds.has(zoom.at));
    expect(silenceZoomsAfter).toEqual(silenceZoomsBefore);
    expect(made.zooms.map((zoom) => zoom.at)).not.toContain(middleSilenceEnd);
  });
});

describe("stable punch-in alternation without proposed silences", () => {
  const segment = (from: number, to: number): Segment => ({ clipId: "c", from: flicksOf(from), to: flicksOf(to) });
  const faceTrack = (seconds: number): SpeakerPoint[] =>
    Array.from({ length: Math.round(seconds / FACE_STEP_SECONDS) }, () => ({ x: 0.6, y: 0.35, height: 0.2, found: "face" }));

  it("keeps every remaining cut's punch-in decision unchanged when an earlier cut is removed from parts", () => {
    const track = faceTrack(25);
    const full = [segment(0, 4), segment(5, 9), segment(10, 14), segment(15, 19), segment(20, 24)];
    const fullZooms = punchIns(full, track, []);
    expect(fullZooms.map((zoom) => zoom.at)).toEqual([flicksOf(5), flicksOf(15)]);

    // Put back the cut between 4 s and 5 s: the remaining stretches shift down by one index, yet 10 s stays off and 15 s stays on.
    const withoutFirstCut = [segment(0, 9), segment(10, 14), segment(15, 19), segment(20, 24)];
    const afterZooms = punchIns(withoutFirstCut, track, []);
    expect(afterZooms).toEqual([fullZooms[1]!]);
  });

  it("never punches in on the first stretch, even when the clip starts after a cut", () => {
    const track = faceTrack(20);
    const trimmedStart = [segment(5, 9), segment(10, 14), segment(15, 19)];
    expect(punchIns(trimmedStart, track, []).map((zoom) => zoom.at)).toEqual([flicksOf(15)]);
  });

  it("alternates by silence index when matched and by 5-second clip-time bucket otherwise", () => {
    const silences: Stretch[] = [
      { start: flicksOf(8), end: flicksOf(10) }, // 10 s would be even in 5 s buckets, yet silence 0 punches in
      { start: flicksOf(13), end: flicksOf(15) }, // 15 s would be odd in 5 s buckets, yet silence 1 stays normal
      { start: flicksOf(18), end: flicksOf(20) },
    ];
    expect(shouldPunchIn(flicksOf(10), silences)).toBe(true);
    expect(shouldPunchIn(flicksOf(15), silences)).toBe(false);
    expect(shouldPunchIn(flicksOf(20), silences)).toBe(true);
    // A cut not in silences falls back to 5-second clip-time buckets.
    expect(shouldPunchIn(flicksOf(2), silences)).toBe(false);
    expect(shouldPunchIn(flicksOf(6), silences)).toBe(true);
    expect(shouldPunchIn(flicksOf(11), silences)).toBe(false);
    expect(shouldPunchIn(flicksOf(16), silences)).toBe(true);
  });
});
