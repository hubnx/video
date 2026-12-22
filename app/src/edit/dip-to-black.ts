import type { Segment } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";
import { timelineLength } from "./timeline.ts";

interface DipToBlack {
  readonly start: Flicks;
  readonly cut: Flicks;
  readonly end: Flicks;
  /** The fraction of the picture visible at this output time, with black filling the rest. */
  pictureShareAt(time: Flicks): number;
}

/** Index the incoming piece after joinedSegments so a split that plays straight through cannot get a dip. */
export function planDipToBlack(parts: readonly Segment[], incomingIndex: number, requestedHalf: Flicks): DipToBlack | null {
  const outgoing = parts[incomingIndex - 1];
  const incoming = parts[incomingIndex];
  if (!outgoing || !incoming) return null;

  const half = Math.min(requestedHalf, outgoing.to - outgoing.from, incoming.to - incoming.from);
  if (half <= 0) return null;

  const cut = timelineLength(parts.slice(0, incomingIndex));
  return {
    start: (cut - half) as Flicks,
    cut,
    end: (cut + half) as Flicks,
    pictureShareAt(time) {
      return Math.min(1, Math.abs(time - cut) / half);
    },
  };
}
