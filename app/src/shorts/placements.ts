/**
 * Frames placed by hand (1.1.1, docs/design/1.1-shorts.md › Next): where the face finder misses (a small face on a
 * stage, a face turned side-on) or follows the wrong person, the person drags the short's picture, and the 9:16 window
 * stays where they left it for that piece of the edit. Each is kept as a stretch of the clip's own time, not of the
 * timeline, so it stays on the same picture whatever is cut or put back later. They never overlap: placing a piece takes
 * its time from any placement already there, so a piece split off a placed one can be placed on its own. Pure.
 */
import type { FramePlacement } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";

/** The placements with `from`–`to` taken out of them: what's left of one cut through the middle is two. */
export function withoutStretch(placements: readonly FramePlacement[], from: Flicks, to: Flicks): FramePlacement[] {
  return placements.flatMap((each) => {
    if (each.to <= from || each.from >= to) return [each];
    return [...(each.from < from ? [{ ...each, to: from }] : []), ...(each.to > to ? [{ ...each, from: to }] : [])];
  });
}

/** The placements with `from`–`to` placed at `centre` (across the picture, a fraction of its width), in clip order. */
export function withPlacement(placements: readonly FramePlacement[], from: Flicks, to: Flicks, centre: number): FramePlacement[] {
  return [...withoutStretch(placements, from, to), { from, to, centre }].sort((one, other) => one.from - other.from);
}

/** The placement over a moment of the clip, if any. */
export function placementAt(placements: readonly FramePlacement[], time: Flicks): FramePlacement | null {
  return placements.find((each) => time >= each.from && time < each.to) ?? null;
}
