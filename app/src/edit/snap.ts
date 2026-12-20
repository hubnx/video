import { clipEnd, type Track } from "../shared/project.ts";
import { flicksOf, type Flicks } from "../shared/time.ts";

export const DEFAULT_SNAP_PIXELS = 8;

export type SnapTargetKind = "playhead" | "clip-start" | "clip-end" | "marker";

export interface SnapTarget {
  time: Flicks;
  kind: SnapTargetKind;
  trackId?: string;
  /** TrackClip.id identifies this placement even when several clips share the same source. */
  clipId?: string;
}

export interface SnapOptions {
  pixelsPerSecond: number;
  thresholdPixels?: number;
}

export interface SnapResult {
  time: Flicks;
  snapped: SnapTarget | null;
}

export function collectSnapTargets(sources: {
  tracks: readonly Track[];
  playhead: Flicks;
  markers?: readonly Flicks[];
  ignoreClipIds?: ReadonlySet<string>;
}): SnapTarget[] {
  const targets: SnapTarget[] = [{ time: sources.playhead, kind: "playhead" }];
  for (const time of sources.markers ?? []) targets.push({ time, kind: "marker" });
  for (const track of sources.tracks) {
    for (const clip of track.clips) {
      if (sources.ignoreClipIds?.has(clip.id)) continue;
      targets.push(
        { time: clip.timelineStart, kind: "clip-start", trackId: track.id, clipId: clip.id },
        { time: clipEnd(clip), kind: "clip-end", trackId: track.id, clipId: clip.id },
      );
    }
  }
  return targets.sort((a, b) => a.time - b.time);
}

const PRIORITY: Record<SnapTargetKind, number> = { playhead: 2, marker: 1, "clip-start": 0, "clip-end": 0 };

interface Match {
  target: SnapTarget;
  edge: "start" | "end";
}

/** A trim has one candidate. A move can align either edge, with the same distance and tie rules. */
function nearestSnap(candidate: Flicks, targets: readonly SnapTarget[], options: SnapOptions, duration?: Flicks): Match | null {
  const { pixelsPerSecond, thresholdPixels = DEFAULT_SNAP_PIXELS } = options;
  if (pixelsPerSecond <= 0 || thresholdPixels <= 0) return null;

  const candidateEnd = (candidate + (duration ?? 0)) as Flicks;
  let best: Match | null = null;
  let bestDistance: number = flicksOf(thresholdPixels / pixelsPerSecond);
  for (const target of targets) {
    if (duration !== undefined && target.time < 0) continue;
    const startDistance = Math.abs(target.time - candidate);
    // Reject impossible end snaps before ranking, so they can't hide a valid target near zero.
    const endDistance = duration !== undefined && target.time >= duration ? Math.abs(target.time - candidateEnd) : Infinity;
    const distance = Math.min(startDistance, endDistance);
    if (distance > bestDistance) continue;
    if (distance === bestDistance && best && PRIORITY[target.kind] <= PRIORITY[best.target.kind]) continue;
    best = { target, edge: endDistance < startDistance ? "end" : "start" };
    bestDistance = distance;
  }
  return best;
}

export function snapTime(candidate: Flicks, targets: readonly SnapTarget[], options: SnapOptions): SnapResult {
  const snapped = nearestSnap(candidate, targets, options)?.target ?? null;
  return { time: snapped?.time ?? candidate, snapped };
}

export function snapMovedClip(
  candidateStart: Flicks,
  duration: Flicks,
  targets: readonly SnapTarget[],
  options: SnapOptions,
): { timelineStart: Flicks; snappedEdge: "start" | "end" | null; snapped: SnapTarget | null } {
  const match = nearestSnap(candidateStart, targets, options, duration);
  if (!match) return { timelineStart: Math.max(0, candidateStart) as Flicks, snappedEdge: null, snapped: null };
  const timelineStart = match.edge === "start" ? match.target.time : (match.target.time - duration) as Flicks;
  return { timelineStart, snappedEdge: match.edge, snapped: match.target };
}
