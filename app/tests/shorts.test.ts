/**
 * 1.1's shorts and smooth jump cuts, without a window (docs/design/1.1-shorts.md): the speaker followed through the
 * faces found, the 9:16 window's path, the views the compositor draws, the punch-ins made at the cuts, and frames placed
 * by hand (1.1.1).
 */
import { describe, expect, it } from "vitest";
import { isEdit } from "../electron/project-check.ts";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { emptyEdit } from "../src/edit/timeline.ts";
import { FACE_STEP_SECONDS, facesFrom, SPEAKER_FINDERS, type Box } from "../src/shared/faces.ts";
import { migrate, PROJECT_FORMAT, PROJECT_VERSION, type FramePlacement, type Segment } from "../src/shared/project.ts";
import { flicksOf, secondsOf } from "../src/shared/time.ts";
import { cameraAt, cameraPath, CAMERA_STEP_SECONDS } from "../src/shorts/camera.ts";
import { framing, windowCentre } from "../src/shorts/framing.ts";
import { placementAt, withoutStretch, withPlacement } from "../src/shorts/placements.ts";
import { PUNCH_IN, punchIns } from "../src/shorts/smooth-cuts.ts";
import { HOLD_SECONDS, speakerTrack, type SpeakerPoint } from "../src/shorts/track.ts";
import { WHOLE } from "../src/preview/compositor.ts";
import { shortsView, shortsWidth, zoomedView } from "../src/shorts/view.ts";

const face = (centreX: number, centreY = 0.4, size = 0.2): Box => ({ x: centreX - size / 2, y: centreY - size / 2, width: size, height: size });
const samplesFor = (seconds: number) => Math.round(seconds / FACE_STEP_SECONDS);
/** The track from faces alone, no person found anywhere. */
const faceTrack = (samples: readonly (readonly Box[])[]) => speakerTrack(samples, samples.map(() => []));

describe("the speaker's track", () => {
  it("follows the largest face, and keeps following it when another grows larger", () => {
    const track = faceTrack([[face(0.3, 0.4, 0.2), face(0.7, 0.4, 0.1)], [face(0.3, 0.4, 0.2), face(0.7, 0.4, 0.3)]]);
    expect(track.map((point) => point?.x)).toEqual([0.3, 0.3]);
  });

  it("holds a lost face where it was for two seconds, then lets it go", () => {
    const lost = samplesFor(HOLD_SECONDS) + 2;
    const track = faceTrack([[face(0.6)], ...Array.from({ length: lost }, () => [])]);
    expect(track[1]).toMatchObject({ x: 0.6, found: "held" });
    expect(track[samplesFor(HOLD_SECONDS)]).toBeNull();
  });

  it("never takes up a stranger while the speaker is held, and takes them up once the speaker's gone", () => {
    const stranger = face(0.15, 0.4, 0.3);
    const samples = [[face(0.7)], ...Array.from({ length: samplesFor(HOLD_SECONDS) + 2 }, () => [stranger])];
    const track = faceTrack(samples);
    expect(track[1]).toMatchObject({ x: 0.7, found: "held" });
    expect(track.at(-1)).toMatchObject({ x: 0.15, found: "face" });
  });

  /** A person's box, `height` of the picture tall, centred at `centreX`, standing on the bottom edge. */
  const person = (centreX: number, height = 0.7): Box => ({ x: centreX - height / 6, y: 1 - height, width: height / 3, height });
  const nobody = (count: number): Box[][] => Array.from({ length: count }, () => []);

  it("lets a person found within half a second stand in where no face is, the head at the top of their box", () => {
    const people = nobody(8);
    people[0] = [person(0.3)];
    people[4] = [person(0.35)];
    const track = speakerTrack(nobody(8), people);
    expect(track.slice(0, 3).map((point) => point?.x)).toEqual([0.3, 0.3, 0.3].map((x) => expect.closeTo(x)));
    expect(track[3]).toMatchObject({ x: expect.closeTo(0.35), found: "person" });
    expect(track[0]!.y).toBeCloseTo(0.3 + 0.7 / 14);
    expect(track.slice(7)).toEqual([null]); // three samples from anyone found: no speaker
  });

  it("never lets the audience's heads take the frame, and keeps to whoever is nearest where the speaker was", () => {
    const audience = [person(0.2, 0.12), person(0.8, 0.1)];
    expect(speakerTrack(nobody(1), [[...audience, person(0.6)]])[0]!.x).toBeCloseTo(0.6);
    const faces = [[face(0.25)], ...nobody(samplesFor(HOLD_SECONDS) + 1)];
    const people = nobody(faces.length);
    people[faces.length - 1] = [person(0.75), person(0.28), person(0.22, 0.1)];
    expect(speakerTrack(faces, people).at(-1)).toMatchObject({ x: expect.closeTo(0.28), found: "person" });
  });

  it("takes a face over a person found at the same moment", () => {
    expect(speakerTrack([[face(0.4)]], [[person(0.7)]])[0]).toMatchObject({ x: 0.4, found: "face" });
  });

  it("follows a face walking across, a sample at a time", () => {
    const samples = Array.from({ length: 40 }, (_, index) => [face(0.2 + index * 0.015)]);
    const track = faceTrack(samples);
    expect(track.every((point) => point?.found === "face")).toBe(true);
    expect(track.at(-1)!.x).toBeCloseTo(0.2 + 39 * 0.015);
  });
});

describe("the camera path", () => {
  const width = shortsWidth(1920, 1080); // 0.316
  const still = (x: number, seconds: number): SpeakerPoint[] => Array.from({ length: samplesFor(seconds) }, () => ({ x, y: 0.4, height: 0.2, found: "face" }));

  it("starts on the speaker and never moves while they sit still", () => {
    const path = cameraPath(still(0.62, 10), [{ from: 0, to: 10 }], width);
    const centres = [...path.stretches[0]!.centres];
    expect(Math.max(...centres) - Math.min(...centres)).toBeLessThan(1e-6);
    expect(centres[0]).toBeCloseTo(0.62);
  });

  it("doesn't move for a lean inside the window's middle third", () => {
    const track = [...still(0.5, 2), ...still(0.5 + width / 7, 3)];
    const path = cameraPath(track, [{ from: 0, to: 5 }], width);
    expect(cameraAt(path, 4.9)).toBeCloseTo(0.5);
  });

  it("re-centres a speaker who moves out of the middle third, settling in under a second without passing them", () => {
    const track = [...still(0.4, 2), ...still(0.7, 3)];
    const path = cameraPath(track, [{ from: 0, to: 5 }], width);
    const after = [...path.stretches[0]!.centres].slice(Math.round(2 / CAMERA_STEP_SECONDS));
    expect(Math.max(...after)).toBeLessThanOrEqual(0.7 + 1e-6); // critically damped: no overshoot
    expect(cameraAt(path, 3)).toBeGreaterThan(0.7 - 0.02); // within 2% a second after the move
  });

  it("starts each stretch on the speaker, as a new shot", () => {
    const track = [...still(0.3, 4), ...still(0.8, 4)];
    const path = cameraPath(track, [{ from: 0, to: 3 }, { from: 5, to: 8 }], width);
    expect(cameraAt(path, 5)).toBeCloseTo(0.8, 5);
  });

  const gone = (seconds: number) => Array.from({ length: samplesFor(seconds) }, () => null);

  it("holds where the speaker was while no face is seen (turned to a slide), and keeps the window inside the picture", () => {
    const path = cameraPath([...still(0.99, 1), ...gone(4)], [{ from: 0, to: 5 }], width);
    expect(cameraAt(path, 0)).toBeCloseTo(1 - width / 2);
    expect(cameraAt(path, 4.9)).toBeCloseTo(1 - width / 2);
  });

  it("starts a stretch whose first moment has no face where the speaker was last seen, else first seen after", () => {
    const track = [...still(0.25, 2), ...gone(3), ...still(0.75, 3)];
    const path = cameraPath(track, [{ from: 3, to: 4 }], width);
    expect(cameraAt(path, 3)).toBeCloseTo(0.25, 5);
    const later = cameraPath([...gone(2), ...still(0.7, 2)], [{ from: 0, to: 1 }], width);
    expect(cameraAt(later, 0)).toBeCloseTo(0.7, 5);
  });

  it("stays in the middle when no face is ever seen", () => {
    const path = cameraPath(gone(5), [{ from: 0, to: 5 }], width);
    expect(cameraAt(path, 0)).toBeCloseTo(0.5);
    expect(cameraAt(path, 4.9)).toBeCloseTo(0.5);
  });
});

describe("views", () => {
  it("frames 9:16 across a landscape picture, kept inside it", () => {
    expect(shortsView(1920, 1080, 0.5)).toEqual({ left: 0.5 - 0.31640625 / 2, top: 0, width: 0.31640625, height: 1 });
    expect(shortsView(1920, 1080, 0.99).left).toBeCloseTo(1 - 0.31640625);
  });

  it("shows a picture already as narrow as 9:16 whole across, the middle of its height", () => {
    expect(shortsView(1080, 1920, 0.2)).toEqual(WHOLE);
    const tall = shortsView(1000, 2000, 0.5);
    expect(tall.width).toBe(1);
    expect(tall.top).toBeCloseTo((1 - 1000 / (9 / 16) / 2000) / 2);
  });

  it("punches in about the face, which keeps its place, and stays inside the view", () => {
    const zoomed = zoomedView(WHOLE, { x: 0.25, y: 0.4 }, 1.25);
    expect((0.25 - zoomed.left) / zoomed.width).toBeCloseTo(0.25); // the face is still a quarter of the way across
    const edge = zoomedView(WHOLE, { x: 2, y: -1 }, 2);
    expect(edge).toEqual({ left: 0.5, top: 0, width: 0.5, height: 0.5 });
  });
});

describe("smooth jump cuts", () => {
  const seconds = (from: number, to: number): Segment => ({ clipId: "c", from: flicksOf(from), to: flicksOf(to) });
  const seen = (x: number, length: number): SpeakerPoint[] => Array.from({ length }, () => ({ x, y: 0.35, height: 0.2, found: "face" }));

  it("punches in on every second stretch after a cut, about the face", () => {
    const parts = [seconds(0, 7), seconds(8, 15), seconds(16, 23), seconds(24, 31)];
    const zooms = punchIns(parts, seen(0.6, samplesFor(32)), []);
    expect(zooms.map((zoom) => [zoom.start, zoom.end])).toEqual([[parts[1]!.from, parts[1]!.to], [parts[3]!.from, parts[3]!.to]]);
    expect(zooms[0]).toMatchObject({ scale: PUNCH_IN, centre: { x: 0.6, y: 0.35 } });
  });

  it("never punches in on a person found where no face is: the head is only a guess", () => {
    const parts = [seconds(0, 7), seconds(8, 15)];
    const people: SpeakerPoint[] = Array.from({ length: samplesFor(16) }, () => ({ x: 0.6, y: 0.35, height: 0.1, found: "person" }));
    expect(punchIns(parts, people, [])).toEqual([]);
  });

  it("leaves a stretch without a face as it is, and keeps the rhythm after it", () => {
    const track = [...seen(0.6, samplesFor(8)), ...Array.from({ length: samplesFor(8) }, () => null), ...seen(0.6, samplesFor(16))];
    const parts = [seconds(0, 7), seconds(8, 15), seconds(16, 23), seconds(24, 31)];
    expect(punchIns(parts, track, []).map((zoom) => zoom.start)).toEqual([parts[3]!.from]);
  });

  it("makes none without a cut", () => {
    expect(punchIns([seconds(0, 30)], seen(0.5, samplesFor(30)), [])).toEqual([]);
  });

  it("lays the person's changes over them by the cut each follows, and forgets one whose cut has gone", () => {
    const parts = [seconds(0, 7), seconds(8, 15), seconds(16, 23), seconds(24, 31)];
    const track = seen(0.6, samplesFor(32));
    const shortened = punchIns(parts, track, [{ at: parts[1]!.from, kind: "shortened", start: parts[1]!.from, end: flicksOf(11) }]);
    expect(shortened[0]).toMatchObject({ at: parts[1]!.from, start: parts[1]!.from, end: flicksOf(11) });
    expect(punchIns(parts, track, [{ at: parts[3]!.from, kind: "removed" }]).map((zoom) => zoom.at)).toEqual([parts[1]!.from]);
    expect(punchIns(parts, track, [{ at: flicksOf(8.5), kind: "removed" }])).toHaveLength(2); // its cut moved: no longer applies
  });
});

describe("stored faces and older projects", () => {
  it("trusts only faces from this detector, every box made of numbers", () => {
    expect(facesFrom({ detector: SPEAKER_FINDERS, samples: [[face(0.5)], []], people: [[], [face(0.3)]] })).not.toBeNull();
    expect(facesFrom({ detector: "blaze-face-short-range-1", samples: [[face(0.5)]], people: [[]] })).toBeNull(); // 1.1's: found again
    expect(facesFrom({ detector: SPEAKER_FINDERS, samples: [[{ x: "0" }]], people: [[]] })).toBeNull();
    expect(facesFrom({ detector: SPEAKER_FINDERS, samples: [[], []], people: [[]] })).toBeNull(); // people for every sample
  });

  it("opens release 1's project with no punch-ins and shorts and smooth cuts off", () => {
    const old = { format: PROJECT_FORMAT, version: 1, clips: [], edit: { removed: [], splits: [] },
      choices: { spacing: "tight", captionStyle: "subtitles", hideFillersInCaptions: false, cleanVoice: true } };
    const opened = migrate(old);
    expect(opened.version).toBe(PROJECT_VERSION);
    expect(opened.edit.zoomChanges).toEqual([]);
    expect(opened.edit.framePlacements).toEqual([]);
    expect(opened.choices).toMatchObject({ spacing: "tight", cleanVoice: true, shorts: false, smoothCuts: false });
  });

  it("opens 1.1's project with no frames placed by hand, and keeps its punch-in changes", () => {
    const change = { at: flicksOf(5), kind: "removed" };
    const old = { format: PROJECT_FORMAT, version: 2, clips: [], edit: { removed: [], splits: [], zoomChanges: [change] },
      choices: { spacing: "natural", captionStyle: "subtitles", hideFillersInCaptions: true, cleanVoice: false, shorts: true, smoothCuts: true } };
    const opened = migrate(old);
    expect(opened.version).toBe(PROJECT_VERSION);
    expect(opened.edit).toMatchObject({ zoomChanges: [change], framePlacements: [] });
  });

  it("saves only frames placed inside the picture over a real stretch of the clip", () => {
    const placed = (placement: object) => ({ ...emptyEdit(), framePlacements: [placement] });
    expect(isEdit(placed({ from: 0, to: flicksOf(5), centre: 0.3 }))).toBe(true);
    expect(isEdit(placed({ from: 0, to: flicksOf(5), centre: 1.5 }))).toBe(false);
    expect(isEdit(placed({ from: flicksOf(5), to: flicksOf(5), centre: 0.3 }))).toBe(false);
    expect(isEdit({ removed: [], splits: [], zoomChanges: [] })).toBe(false);
  });
});

describe("frames placed by hand", () => {
  const at = (seconds: number) => flicksOf(seconds);
  const placement = (from: number, to: number, centre: number): FramePlacement => ({ from: at(from), to: at(to), centre });

  it("takes a newly placed piece's time from a placement already there, in clip order", () => {
    const placed = withPlacement([placement(0, 30, 0.3)], at(10), at(20), 0.7);
    expect(placed).toEqual([placement(0, 10, 0.3), placement(10, 20, 0.7), placement(20, 30, 0.3)]);
    expect(withoutStretch(placed, at(10), at(20))).toEqual([placement(0, 10, 0.3), placement(20, 30, 0.3)]);
    expect(placementAt(placed, at(15))?.centre).toBe(0.7);
    expect(placementAt(placed, at(30))).toBeNull();
  });

  it("holds a placed stretch still where it was put, kept inside the picture", () => {
    const width = shortsWidth(1920, 1080);
    const walking = Array.from({ length: samplesFor(4) }, (_, index): SpeakerPoint => ({ x: 0.2 + index * 0.04, y: 0.4, height: 0.2, found: "face" }));
    const path = cameraPath(walking, [{ from: 0, to: 4, placed: 0.6 }, { from: 4, to: 5, placed: 0.99 }], width);
    expect(cameraAt(path, 0)).toBeCloseTo(0.6);
    expect(cameraAt(path, 3.9)).toBeCloseTo(0.6);
    expect(cameraAt(path, 4.5)).toBeCloseTo(1 - width / 2);
  });

  it("frames a placed piece where it was put, and follows the speaker again on either side", () => {
    const picture = { width: 1920, height: 1080 };
    const speaker = Array.from({ length: samplesFor(20) }, (): SpeakerPoint => ({ x: 0.3, y: 0.4, height: 0.2, found: "face" }));
    const facts = { picture, shorts: true, speaker, parts: [{ clipId: "clip", from: at(0), to: at(20) }], zooms: [],
      placements: [placement(5, 10, 0.8)] };
    const centre = windowCentre(facts)!;
    expect([centre(2), centre(7), centre(12)].map((each) => Math.round(each * 100) / 100)).toEqual([0.3, 0.8, 0.3]);
    expect(framing(facts)!(7).left).toBeCloseTo(0.8 - shortsWidth(1920, 1080) / 2);
    // Placed before the speaker is found: shown at once, the rest in the middle.
    const waiting = windowCentre({ ...facts, speaker: null })!;
    expect([waiting(2), waiting(7)]).toEqual([0.5, expect.closeTo(0.8)]);
    expect(windowCentre({ ...facts, shorts: false })).toBeNull();
  });

  it("places and resets the piece playing, as steps to undo, and only that piece once it's split off", () => {
    const editor = new ClipEditor("clip", at(40), null);
    editor.placeFrame(at(12), 0.3);
    expect(editor.edit.framePlacements).toEqual([placement(0, 40, 0.3)]);
    editor.splitAt(at(20));
    editor.placeFrame(at(25), 0.7);
    expect(editor.edit.framePlacements).toEqual([placement(0, 20, 0.3), placement(20, 40, 0.7)]);
    editor.resetFrameAt(at(5));
    expect(editor.edit.framePlacements).toEqual([placement(20, 40, 0.7)]);
    expect(editor.placedAt(at(5))).toBe(false);
    editor.undo();
    expect(editor.placedAt(at(5))).toBe(true);
    editor.deleteSegmentAt(0);
    editor.placeFrame(at(10), 0.9); // taken out: nothing to place
    expect(editor.edit.framePlacements.map((each) => [secondsOf(each.from), secondsOf(each.to), each.centre])).toEqual([[0, 20, 0.3], [20, 40, 0.7]]);
  });
});

describe("a punch-in inside a frame placed by hand (gate 3's review, 2026-12-01)", () => {
  it("zooms about the placed window's middle, not the finder's face elsewhere", () => {
    const at = (seconds: number) => flicksOf(seconds);
    const picture = { width: 1920, height: 1080 };
    const speaker = Array.from({ length: samplesFor(20) }, (): SpeakerPoint => ({ x: 0.3, y: 0.4, height: 0.2, found: "face" }));
    const zoom = { at: at(5), start: at(5), end: at(10), centre: { x: 0.3, y: 0.4 }, scale: 1.08 };
    const facts = { picture, shorts: true, speaker, parts: [{ clipId: "clip", from: at(0), to: at(20) }], zooms: [zoom],
      placements: [{ from: at(5), to: at(10), centre: 0.8 }] };
    const view = framing(facts)!(7);
    expect(view.left + view.width / 2).toBeCloseTo(0.8);
    expect(view.width).toBeCloseTo(shortsWidth(1920, 1080) / 1.08);
  });
});
