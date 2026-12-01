/**
 * Smooth jump cuts through the editor (src/edit/clip-editor.ts): the punch-ins follow the cuts as they are (Clean up,
 * a new spacing, a cut put back), the switch and the faces, whenever each arrives; the person's own changes (taken away,
 * shortened) are kept by the cut each follows and undone like any edit (the 1.1 review, 2026-11-26). And frames placed
 * by hand, which hold a whole piece however the cuts move its edges (1.1.1).
 */
import { describe, expect, it } from "vitest";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { SPEAKER_FINDERS, FACE_STEP_SECONDS, type ClipFaces, type Box } from "../src/shared/faces.ts";
import { flicksOf, secondsOf, type Flicks } from "../src/shared/time.ts";
import type { SoundMap } from "../src/shared/transcript.ts";

const SECONDS = 40;
/** Talk with three long pauses, so Clean up makes three cuts and four stretches. */
const QUIET: [number, number][] = [[8, 11], [18, 21], [28, 31]];

function sound(): SoundMap {
  const levels = Float32Array.from({ length: SECONDS * 50 }, (_, index) => (QUIET.some(([from, to]) => index / 50 >= from && index / 50 < to) ? -60 : -20));
  const voice = [];
  let at = 0;
  for (const [from, to] of QUIET) {
    voice.push({ start: flicksOf(at), end: flicksOf(from) });
    at = to;
  }
  voice.push({ start: flicksOf(at), end: flicksOf(SECONDS) });
  return { levels, voice };
}

const FACES: ClipFaces = { detector: SPEAKER_FINDERS,
  samples: Array.from({ length: SECONDS / FACE_STEP_SECONDS + 1 }, (): Box[] => [{ x: 0.55, y: 0.25, width: 0.1, height: 0.15 }]),
  people: Array.from({ length: SECONDS / FACE_STEP_SECONDS + 1 }, (): Box[] => []) };

function editor({ faces = true } = {}): ClipEditor {
  const made = new ClipEditor("c", flicksOf(SECONDS), null);
  made.setHeard([], sound());
  if (faces) made.setFaces(FACES);
  return made;
}

describe("smooth jump cuts in the editor", () => {
  it("makes no punch-in while the switch is off", () => {
    const made = editor();
    made.cutSilences();
    expect(made.zooms).toEqual([]);
  });

  it("punches in on every second stretch after a cut, about the face, whether switched on before Clean up or after", () => {
    const before = editor();
    before.setSmoothCuts(true);
    before.cutSilences();
    expect(before.zooms).toHaveLength(2);
    expect(before.zooms[0]!.centre.x).toBeCloseTo(0.6);
    expect(before.zooms[0]!.centre.y).toBeCloseTo(0.325);
    const after = editor();
    after.cutSilences();
    after.setSmoothCuts(true);
    expect(after.zooms).toEqual(before.zooms);
  });

  it("makes them once the faces arrive, though Clean up came first", () => {
    const made = editor({ faces: false });
    made.setSmoothCuts(true);
    made.cutSilences();
    expect(made.zooms).toEqual([]);
    made.setFaces(FACES);
    expect(made.zooms).toHaveLength(2);
  });

  it("starts and ends every punch-in at a cut: putting one cut back joins two stretches, and the alternation follows", () => {
    const made = editor();
    made.setSmoothCuts(true);
    made.cutSilences();
    made.toggle(made.silences[1]!); // the cut that ended the first punch-in, put back
    const parts = made.segments;
    for (const zoom of made.zooms) {
      expect(parts.some((part) => part.from === zoom.start)).toBe(true);
      expect(parts.some((part) => part.to === zoom.end)).toBe(true);
    }
  });

  it("follows the switch whatever is undone", () => {
    const made = editor();
    made.setSmoothCuts(true);
    made.cutSilences();
    made.setSmoothCuts(false);
    expect(made.zooms).toEqual([]);
    made.undo(); // undoes Clean up, not the switch
    expect(made.smoothCuts).toBe(false);
    expect(made.zooms).toEqual([]);
  });

  it("makes them again at a new spacing, as the cuts move", () => {
    const made = editor();
    made.setSmoothCuts(true);
    made.cutSilences();
    const natural = made.zooms[0]!.start;
    made.setSpacing("relaxed");
    expect(made.zooms).toHaveLength(2);
    expect(made.zooms[0]!.start).toBeLessThan(natural); // a relaxed cut leaves more pause, so the stretch starts sooner
  });

  it("shortens a punch-in only inside itself, takes one away, keeps both through a cut put back elsewhere, and undoes each", () => {
    const made = editor();
    made.setSmoothCuts(true);
    made.cutSilences();
    const [first, second] = made.zooms;
    made.shortenZoom(first!.at, (first!.start - flicksOf(5)) as Flicks, (first!.end - flicksOf(2)) as Flicks);
    expect(made.zooms[0]).toMatchObject({ start: first!.start, end: first!.end - flicksOf(2) });
    made.deleteZoom(second!.at);
    expect(made.zooms.map((zoom) => zoom.at)).toEqual([first!.at]);
    made.undo();
    expect(made.zooms).toHaveLength(2);
    made.undo();
    expect(made.zooms[0]).toEqual(first);
  });

  it("takes a punch-in away when it's shortened to nothing", () => {
    const made = editor();
    made.setSmoothCuts(true);
    made.cutSilences();
    const first = made.zooms[0]!;
    made.shortenZoom(first.at, first.end, first.end);
    expect(made.zooms.map((zoom) => zoom.at)).not.toContain(first.at);
  });
});

describe("frames placed by hand as the cuts change (gate 3's review, 2026-12-01)", () => {
  const seconds = (pieces: { from: Flicks; to: Flicks }[]) => pieces.map((each) => [secondsOf(each.from), secondsOf(each.to)]);

  it("keeps a placed piece placed end to end when the silences are cut again at another spacing, and undoes it", () => {
    const made = editor();
    made.cutSilences();
    made.placeFrame(flicksOf(14), 0.7);
    for (const spacing of ["relaxed", "tight"] as const) {
      made.setSpacing(spacing);
      const piece = made.pieceAt(flicksOf(14))!;
      expect(made.placements).toEqual([{ from: piece.from, to: piece.to, centre: 0.7 }]);
    }
    made.undo();
    made.undo();
    const piece = made.pieceAt(flicksOf(14))!;
    expect(made.placements).toEqual([{ from: piece.from, to: piece.to, centre: 0.7 }]);
  });

  it("resets a piece placed before a spacing change, leaving nothing of it in the cuts beside it", () => {
    const made = editor();
    made.cutSilences();
    made.placeFrame(flicksOf(14), 0.7);
    made.setSpacing("tight");
    made.resetFrameAt(flicksOf(14));
    expect(made.edit.framePlacements).toEqual([]);
    made.setSpacing("relaxed");
    expect(made.placements).toEqual([]);
  });

  it("places a piece long enough to see held: past a sliver at the start, after a cut stretch, before the clip's end", () => {
    const made = editor();
    made.splitAt(flicksOf(0.2));
    expect(seconds([made.pieceToPlace(flicksOf(0))!])).toEqual([[0.2, 40]]);
    made.cutSilences();
    const cut = made.edit.removed[0]!;
    expect(made.pieceToPlace(cut.start)!.from).toBe(cut.end);
    expect(made.pieceToPlace(flicksOf(40))!.to).toBe(flicksOf(40));
    expect(new ClipEditor("c", flicksOf(0.3), null).pieceToPlace(flicksOf(0))).toBeNull();
  });
});
