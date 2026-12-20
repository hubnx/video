/**
 * Stable punch-in alternation (docs/plan.md › Debt): whether a stretch punches in depends solely on its own start in
 * the clip's time (never on silence indices, spacing, the sound map, or other cuts), and a saved change in
 * `zoomChanges` wins over the rule.
 */
import { describe, expect, it } from "vitest";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { emptyEdit } from "../src/edit/timeline.ts";
import { FACE_STEP_SECONDS } from "../src/shared/faces.ts";
import { DEFAULT_CHOICES, migrate, PROJECT_FORMAT, type Segment } from "../src/shared/project.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";
import { PUNCH_IN, punchIns, shouldPunchIn } from "../src/shorts/smooth-cuts.ts";
import type { SpeakerPoint } from "../src/shorts/track.ts";
import { PAUSED_TALK_FACES, PAUSED_TALK_SECONDS, pausedTalkWords, smoothCutsEditor, soundOf, wordIn } from "./editor-fixtures.ts";

describe("stable punch-in alternation in the editor", () => {
  it("putting back an earlier silence cut leaves later punch-ins identical", () => {
    const made = smoothCutsEditor();
    expect(made.silences).toHaveLength(3);
    expect(made.zooms).toHaveLength(2);
    const thirdSilenceZoom = made.zooms[1]!;
    expect(thirdSilenceZoom.at).toBe(made.silences[2]!.end);

    made.toggle(made.silences[0]!); // put back the first silence cut

    expect(made.zooms).toEqual([thirdSilenceZoom]);
  });

  it("putting back an earlier silence cut keeps a shortened or deleted punch-in change active on a later cut", () => {
    const shortened = smoothCutsEditor();
    const target = shortened.zooms[1]!;
    const newEnd = (target.end - flicksOf(2.5)) as Flicks;
    shortened.shortenZoom(target.at, target.start, newEnd);
    const beforePutBack = shortened.zooms[1]!;
    expect(beforePutBack).toMatchObject({ at: target.at, start: target.start, end: newEnd, scale: PUNCH_IN, centre: target.centre });

    shortened.toggle(shortened.silences[0]!);
    expect(shortened.zooms).toEqual([beforePutBack]);

    const deleted = smoothCutsEditor();
    deleted.deleteZoom(deleted.zooms[1]!.at);
    expect(deleted.zooms.map((zoom) => zoom.at)).toEqual([deleted.silences[0]!.end]);

    deleted.toggle(deleted.silences[0]!);
    expect(deleted.zooms).toEqual([]);
  });

  it("putting back a middle non-punched silence cut keeps the later punched-in stretch on and identical", () => {
    const made = smoothCutsEditor();
    const [firstZoom, thirdZoom] = made.zooms;

    made.toggle(made.silences[1]!); // put back the middle, non-punched silence cut

    expect(made.zooms).toHaveLength(2);
    expect(made.zooms[0]).toMatchObject({ at: firstZoom!.at, start: firstZoom!.start, end: made.silences[2]!.start, scale: firstZoom!.scale });
    expect(made.zooms[1]).toEqual(thirdZoom);
  });

  it("adding a word cut before the first silence does not flip any silence's punch-in on or off", () => {
    const made = smoothCutsEditor();
    const silenceZoomsBefore = [...made.zooms];
    const middleSilenceEnd = made.silences[1]!.end;
    const earlyWord = wordIn(made, 2, 3);
    expect(earlyWord).toBeGreaterThanOrEqual(0);

    expect(made.cutWords(earlyWord, earlyWord + 1)).toBeNull();

    const silenceEnds = new Set(made.silences.map((each) => each.end));
    const silenceZoomsAfter = made.zooms.filter((zoom) => silenceEnds.has(zoom.at));
    expect(silenceZoomsAfter).toEqual(silenceZoomsBefore);
    expect(made.zooms.map((zoom) => zoom.at)).not.toContain(middleSilenceEnd);
  });

  it("undo after changing spacing restores the original punch-ins", () => {
    const made = smoothCutsEditor();
    const naturalZooms = [...made.zooms];
    expect(naturalZooms).toHaveLength(2);

    made.setSpacing("relaxed");
    expect(made.zooms).toHaveLength(2);
    expect(made.zooms[0]!.start).toBeLessThan(naturalZooms[0]!.start);

    made.undo();
    expect(made.silences[0]!.end).not.toBe(naturalZooms[0]!.at); // proposals stay at relaxed, yet restored cuts keep their punch-ins
    expect(made.zooms).toEqual(naturalZooms);
  });

  it("reopening a saved project gives the same punch-ins before and after the sound map arrives", () => {
    const original = smoothCutsEditor();
    const saved = { edit: original.edit, choices: original.choices };

    const reopened = new ClipEditor("c", flicksOf(PAUSED_TALK_SECONDS), saved);
    reopened.setFaces(PAUSED_TALK_FACES); // cached faces arrive before the sound map
    const beforeSound = [...reopened.zooms];
    expect(beforeSound).toHaveLength(2);

    const words = pausedTalkWords();
    reopened.setHeard(words, null); // partial transcript without a sound map yet
    expect(reopened.zooms).toEqual(beforeSound);

    reopened.setHeard(words, soundOf(words, PAUSED_TALK_SECONDS)); // full transcript and sound map arrive
    expect(reopened.zooms).toEqual(beforeSound);
    expect(reopened.zooms).toEqual(original.zooms);
  });

  it("reopening a 1.2.1 project with a shortened punch-in on the first word cut at 3 s keeps that punch-in", () => {
    expect(shouldPunchIn(flicksOf(3))).toBe(false); // the clip-time rule would skip 3 s on its own
    const savedFrom121 = migrate({
      format: PROJECT_FORMAT,
      version: 4,
      clips: [],
      edit: {
        ...emptyEdit(),
        removed: [{ start: flicksOf(1.5), end: flicksOf(3), reason: "words" }],
        zoomChanges: [{ at: flicksOf(3), kind: "shortened", start: flicksOf(3), end: flicksOf(5) }],
      },
      choices: { ...DEFAULT_CHOICES, smoothCuts: true },
    });

    const reopened = new ClipEditor("c", flicksOf(PAUSED_TALK_SECONDS), { edit: savedFrom121.edit, choices: savedFrom121.choices });
    reopened.setFaces(PAUSED_TALK_FACES);

    expect(reopened.zooms).toHaveLength(1);
    expect(reopened.zooms[0]).toMatchObject({ at: flicksOf(3), start: flicksOf(3), end: flicksOf(5), scale: PUNCH_IN });
  });
});

describe("stable punch-in rule on segments", () => {
  const segment = (from: number, to: number): Segment => ({ clipId: "c", from: flicksOf(from), to: flicksOf(to) });
  const faceTrack = (seconds: number): SpeakerPoint[] =>
    Array.from({ length: Math.round(seconds / FACE_STEP_SECONDS) }, () => ({ x: 0.6, y: 0.35, height: 0.2, found: "face" }));

  it("keeps every remaining cut's punch-in decision unchanged when an earlier cut is removed from parts", () => {
    const track = faceTrack(40);
    const full = [segment(0, 7), segment(8, 15), segment(16, 23), segment(24, 31), segment(32, 39)];
    const fullZooms = punchIns(full, track, []);
    expect(fullZooms.map((zoom) => zoom.at)).toEqual([flicksOf(8), flicksOf(24)]);

    // Put back the cut between 7 s and 8 s: the remaining stretches shift down by one index, yet 16 s stays off and 24 s stays on.
    const withoutFirstCut = [segment(0, 15), segment(16, 23), segment(24, 31), segment(32, 39)];
    const afterZooms = punchIns(withoutFirstCut, track, []);
    expect(afterZooms).toEqual([fullZooms[1]!]);
  });

  it("never punches in on the first stretch, even when it starts in an odd bucket or has a saved shortening", () => {
    const track = faceTrack(32);
    const trimmedStart = [segment(8, 15), segment(16, 23), segment(24, 31)];
    expect(punchIns(trimmedStart, track, []).map((zoom) => zoom.at)).toEqual([flicksOf(24)]);
    expect(punchIns(trimmedStart, track, [{ at: flicksOf(8), kind: "shortened", start: flicksOf(8), end: flicksOf(12) }]).map((zoom) => zoom.at))
      .toEqual([flicksOf(24)]);
  });

  it("alternates solely by 8-second clip-time bucket, while saved changes win over the rule", () => {
    expect(shouldPunchIn(flicksOf(3))).toBe(false);
    expect(shouldPunchIn(flicksOf(8))).toBe(true);
    expect(shouldPunchIn(flicksOf(15.9))).toBe(true);
    expect(shouldPunchIn(flicksOf(16))).toBe(false);
    expect(shouldPunchIn(flicksOf(24))).toBe(true);
    expect(shouldPunchIn(flicksOf(32))).toBe(false);

    const track = faceTrack(32);
    const parts = [segment(0, 2), segment(3, 7), segment(8, 15), segment(16, 23)];
    const zooms = punchIns(parts, track, [
      { at: flicksOf(3), kind: "shortened", start: flicksOf(3), end: flicksOf(5) },
      { at: flicksOf(8), kind: "removed" },
    ]);
    expect(zooms.map((zoom) => [zoom.at, zoom.start, zoom.end])).toEqual([[flicksOf(3), flicksOf(3), flicksOf(5)]]);
  });
});
