/**
 * What the compositor shows at each moment of the clip: the whole picture, or a short's 9:16 window following the
 * speaker or where the person placed it, either one punched in where the edit has a zoom. Made again from the editor's
 * state whenever it changes (the camera path costs a few milliseconds for an hour); the preview and the export ask it for every frame, so both
 * frame alike.
 */
import { WHOLE, type View } from "../preview/compositor.ts";
import type { FramePlacement, Segment, Zoom } from "../shared/project.ts";
import { secondsOf, type Flicks } from "../shared/time.ts";
import { cameraAt, cameraPath } from "./camera.ts";
import type { SpeakerPoint } from "./track.ts";
import { shortsView, shortsWidth, zoomedView } from "./view.ts";

/** The view at a moment, in seconds of the clip. */
export type Framing = (seconds: number) => View;

export interface FramingFacts {
  /** The picture's size as shown upright, in square pixels. */
  picture: { width: number; height: number };
  shorts: boolean;
  /** The speaker through the clip (track.ts), or null while their face is still being found: a short then sits in the
   * middle. */
  speaker: readonly (SpeakerPoint | null)[] | null;
  /** The kept stretches, joined where they touch (edit/timeline.ts › joinedSegments): each starts a new shot. */
  parts: readonly Segment[];
  zooms: readonly Zoom[];
  /** Where the person placed a short's frame by hand (shorts/placements.ts). */
  placements: readonly FramePlacement[];
}

/** Where a short's window is centred at each moment of the clip, across the picture (a fraction of its width), or null
 * when there's no window to move: no short, or a picture already 9:16 or narrower. Built while the speaker is still
 * being found too (no face yet: the middle), so a frame placed by hand shows at once. */
export function windowCentre(facts: FramingFacts): ((seconds: number) => number) | null {
  const width = shortsWidth(facts.picture.width, facts.picture.height);
  if (!facts.shorts || width >= 1) return null;
  const path = cameraPath(facts.speaker ?? [], stretchesOf(facts.parts, facts.placements), width);
  return (seconds) => cameraAt(path, seconds);
}

/** The framing, or null for the whole picture throughout, as release 1 drew it. */
export function framing(facts: FramingFacts): Framing | null {
  const { picture, shorts } = facts;
  if (!shorts && !facts.zooms.length) return null;
  const centreAt = windowCentre(facts);
  const zooms = facts.zooms.map((zoom) => ({ ...zoom, from: secondsOf(zoom.start), to: secondsOf(zoom.end) }));
  const placed = shorts ? facts.placements.map((each) => ({ from: secondsOf(each.from), to: secondsOf(each.to) })) : [];
  return (seconds) => {
    const base = shorts ? shortsView(picture.width, picture.height, centreAt ? centreAt(seconds) : 0.5) : WHOLE;
    const zoom = zooms.find((each) => seconds >= each.from && seconds < each.to);
    if (!zoom) return base;
    // In a frame placed by hand, a punch-in zooms about the window's middle, keeping whom the person framed where they
    // put them, rather than about the finder's face, which may be someone else (gate 3's review, 2026-12-01).
    const inPlaced = placed.some((each) => seconds >= each.from && seconds < each.to);
    return zoomedView(base, inPlaced ? { x: base.left + base.width / 2, y: zoom.centre.y } : zoom.centre, zoom.scale);
  };
}

/** The parts in seconds, cut where a placement starts or ends, each placed stretch carrying its centre. The window jumps
 * to a placed stretch and back, as at a cut: it's where the person split the edit. */
function stretchesOf(parts: readonly Segment[], placements: readonly FramePlacement[]): { from: number; to: number; placed?: number }[] {
  // Sorted again, as a project file is only checked for well-formed placements, not their order.
  const inOrder = [...placements].sort((one, other) => one.from - other.from);
  const seconds = (time: number) => secondsOf(time as Flicks);
  return parts.flatMap((part) => {
    const stretches: { from: number; to: number; placed?: number }[] = [];
    let at: number = part.from;
    for (const placed of inOrder) {
      const [from, to] = [Math.max(placed.from, at), Math.min(placed.to, part.to)];
      if (to <= from) continue;
      if (from > at) stretches.push({ from: seconds(at), to: seconds(from) });
      stretches.push({ from: seconds(from), to: seconds(to), placed: placed.centre });
      at = to;
    }
    if (at < part.to) stretches.push({ from: seconds(at), to: seconds(part.to) });
    return stretches;
  });
}
