import type { Stretch } from "../shared/cuts.ts";
import type { Flicks } from "../shared/time.ts";

export interface WipeSettings {
  readonly width: number;
  readonly height: number;
  /** Direction the edge travels across the upright output. */
  readonly direction: "right" | "left" | "down" | "up";
  readonly softEdgePixels?: number;
}

type PixelShare = (x: number, y: number) => number;

/** Prepare once per wipe, then once per frame. Sample the incoming share at integer pixels from the top left.
 * The outgoing picture gets the remaining share. */
export function directionalWipe(
  { start, end }: Stretch,
  { width, height, direction, softEdgePixels = 0 }: WipeSettings,
): (time: Flicks) => PixelShare {
  const duration = end - start;
  if (duration <= 0) throw new Error("WIPE_NONPOSITIVE_DURATION");
  if (width <= 0 || height <= 0) throw new Error("WIPE_NONPOSITIVE_SIZE");
  if (softEdgePixels < 0) throw new Error("WIPE_NEGATIVE_SOFT_EDGE");

  const length = direction === "right" || direction === "left" ? width : height;
  const distance = {
    right: (x: number) => x + 0.5,
    left: (x: number) => width - (x + 0.5),
    down: (_x: number, y: number) => y + 0.5,
    up: (_x: number, y: number) => height - (y + 0.5),
  }[direction];

  // Travel half a soft edge beyond each end so even a wide feather clears the whole picture.
  const travel = length + softEdgePixels;
  return (time) => {
    if (time <= start) return () => 0;
    if (time >= end) return () => 1;
    const edge = ((time - start) * travel) / duration - softEdgePixels / 2;
    if (softEdgePixels === 0) return (x, y) => distance(x, y) < edge ? 1 : 0;
    return (x, y) => Math.min(1, Math.max(0, 0.5 + (edge - distance(x, y)) / softEdgePixels));
  };
}
