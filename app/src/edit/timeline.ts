/**
 * The edit of release 1's one clip: the stretches of it taken out (a silence cut, a possible "um" cut, a piece deleted
 * on the timeline, words cut from the transcript), and where the person split it. What plays is the clip minus what's
 * taken out, in segments split at the splits and the cuts; restoring cuts is taking them off the list, and undo is the
 * list put back (history.ts).
 * Time inside a segment is the clip's own; time on the timeline is the sum of the segments before. Pure: the tests
 * check every edit without a window. Several clips and tracks come with release 1.3.
 */
import { isCoveredBy, mergedStretches, type Stretch } from "../shared/cuts.ts";
import { segmentsOf, type Edit, type Removed, type Segment } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";

export function emptyEdit(): Edit {
  return { removed: [], splits: [], zoomChanges: [], framePlacements: [], tracks: [], wordFixes: [], markers: [], inOut: null };
}

/** What plays, in order: the clip minus every removed stretch, split at the splits. `removed` may overlap; ClipEditor
 * passes its merged cuts, worked out once per change. */
export function segments(edit: { removed: readonly Stretch[]; splits: readonly Flicks[] }, clipId: string, duration: Flicks): Segment[] {
  return segmentsOf(edit, clipId, duration);
}

/** The segments with each pair that touches joined into one: a split that took nothing out plays straight through, so
 * an export reads it as one stretch, with no fade at a join nobody made (the export's fresh review, 2026-11-24). */
export function joinedSegments(parts: readonly Segment[]): Segment[] {
  const joined: Segment[] = [];
  for (const part of parts) {
    const last = joined.at(-1);
    if (last && last.clipId === part.clipId && last.to === part.from) joined[joined.length - 1] = { ...last, to: part.to };
    else joined.push({ ...part });
  }
  return joined;
}

export function timelineLength(parts: readonly Segment[]): Flicks {
  return parts.reduce((sum, segment) => sum + segment.to - segment.from, 0) as Flicks;
}

/** Where a moment of the timeline falls: the segment's index and the clip's own time there. Null past the end. */
export function sourceAt(parts: readonly Segment[], time: Flicks): { index: number; time: Flicks } | null {
  let start = 0;
  for (const [index, segment] of parts.entries()) {
    const length = segment.to - segment.from;
    if (time < start + length) return { index, time: (segment.from + (time - start)) as Flicks };
    start += length;
  }
  return null;
}

/** Where a moment of the clip plays on the timeline, or null if it's been taken out. */
export function timelineAt(parts: readonly Segment[], clipTime: Flicks): Flicks | null {
  let start = 0;
  for (const segment of parts) {
    if (clipTime >= segment.from && clipTime < segment.to) return (start + (clipTime - segment.from)) as Flicks;
    start += segment.to - segment.from;
  }
  return null;
}

/** Takes a stretch out, for a reason. Taking the same stretch out again changes nothing. */
export function remove(edit: Edit, stretch: Removed): void {
  if (edit.removed.some((each) => each.start === stretch.start && each.end === stretch.end)) return;
  edit.removed.push(stretch);
}

/** Where in `removed` every stretch overlapping `stretch` is: all that keeps any of it from playing. A zero-length
 * stretch is a moment, inside a removed stretch from its start up to (not at) its end, as a word's middle is. */
export function overlapping(removed: readonly Stretch[], stretch: Stretch): Set<number> {
  const places = new Set<number>();
  removed.forEach((each, place) => {
    const overlaps = stretch.start === stretch.end ? each.start <= stretch.start && stretch.start < each.end
      : each.start < stretch.end && each.end > stretch.start;
    if (overlaps) places.add(place);
  });
  return places;
}

/** Puts back the taken-out stretches at these places in `edit.removed`: restoring cuts, even one of many accepted at
 * once. */
export function restore(edit: Edit, places: ReadonlySet<number>): void {
  // Spliced in place, last first so the places still hold, and only those: a new list, even an equal one, would count
  // as a change to undo.
  for (let place = edit.removed.length - 1; place >= 0; place--) if (places.has(place)) edit.removed.splice(place, 1);
}

/** Places in `removed` that clicking a struck pause pill or "um" may put back: every overlapping cut except a
 * timeline-deleted piece whose bounds aren't the mark's own. */
export function restorableMarkPlaces(removed: readonly Removed[], stretch: Stretch): Set<number> {
  const places = new Set<number>();
  for (const place of overlapping(removed, stretch)) {
    const each = removed[place]!;
    if (each.reason === "deleted" && (each.start !== stretch.start || each.end !== stretch.end)) continue;
    places.add(place);
  }
  return places;
}

/** Whether clicking a struck mark at `stretch` can actually put it back, without a protected timeline deletion still
 * covering it. */
export function canRestoreMark(removed: readonly Removed[], stretch: Stretch): boolean {
  const places = restorableMarkPlaces(removed, stretch);
  if (!places.size) return false;
  const keptDeleted = removed.filter((each, place) => !places.has(place) && each.reason === "deleted");
  return !isCoveredBy(mergedStretches(keptDeleted), stretch);
}

/** Splits at a moment of the clip; a split where one already is changes nothing. */
export function split(edit: Edit, clipTime: Flicks): void {
  if (!edit.splits.includes(clipTime)) edit.splits.push(clipTime);
}

/** Deletes the segment at `index` of what plays. */
export function deleteSegment(edit: Edit, parts: readonly Segment[], index: number): void {
  const segment = parts[index];
  if (segment) remove(edit, { start: segment.from, end: segment.to, reason: "deleted" });
}
