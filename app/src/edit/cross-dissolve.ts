import { clipDuration, clipEnd, type TrackClip } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";

export type DissolveAlignment = "centred" | "start-on-cut" | "end-on-cut";
export type DissolveCurve = "linear" | "smooth";

type ClipSpan = Pick<TrackClip, "sourceIn" | "sourceOut" | "timelineStart">;

export interface DissolveJoin {
  outgoing: ClipSpan;
  incoming: ClipSpan;
  outgoingMediaDuration: Flicks;
  incomingMediaDuration: Flicks;
}

export interface DissolveOptions {
  duration: Flicks;
  alignment?: DissolveAlignment;
  curve?: DissolveCurve;
}

export interface DissolvePlan {
  cutAt: Flicks;
  start: Flicks;
  end: Flicks;
  duration: Flicks;
  alignment: DissolveAlignment;
  curve: DissolveCurve;
  outgoing: ClipSpan;
  incoming: ClipSpan;
}

export interface DissolveSample {
  outgoingWeight: number;
  incomingWeight: number;
  outgoingSource: Flicks | null;
  incomingSource: Flicks | null;
}

/** Plan just the overlapping pictures, leaving the edit and the cut in place. */
export function planCrossDissolve(join: DissolveJoin, options: DissolveOptions): DissolvePlan | null {
  const { outgoing, incoming } = join;
  const { duration, alignment = "centred", curve = "linear" } = options;
  const cutAt = incoming.timelineStart;
  const outgoingLength = clipDuration(outgoing);
  const incomingLength = clipDuration(incoming);
  if (outgoingLength <= 0 || incomingLength <= 0 || duration <= 0 || clipEnd(outgoing) !== cutAt) return null;

  // Before the cut we need unused footage at the incoming head, after it at the outgoing tail.
  const maxBefore = Math.min(Math.max(0, incoming.sourceIn), outgoingLength);
  const maxAfter = Math.min(Math.max(0, join.outgoingMediaDuration - outgoing.sourceOut), incomingLength);
  let before = 0;
  let after = 0;
  if (alignment === "centred") {
    const side = Math.min(Math.floor(duration / 2), maxBefore, maxAfter);
    before = side;
    after = side;
  } else if (alignment === "start-on-cut") {
    after = Math.min(duration, maxAfter);
  } else {
    before = Math.min(duration, maxBefore);
  }
  if (before + after <= 0) return null;

  const start = (cutAt - before) as Flicks;
  const spanAt = (sourceAtCut: Flicks): ClipSpan => ({
    sourceIn: (sourceAtCut - before) as Flicks,
    sourceOut: (sourceAtCut + after) as Flicks,
    timelineStart: start,
  });
  return {
    cutAt,
    start,
    end: (cutAt + after) as Flicks,
    duration: (before + after) as Flicks,
    alignment,
    curve,
    outgoing: spanAt(outgoing.sourceOut),
    incoming: spanAt(incoming.sourceIn),
  };
}

/** Outside the overlap the caller uses the ordinary clip timing. */
export function sampleCrossDissolve(plan: DissolvePlan, timelineTime: Flicks): DissolveSample {
  if (timelineTime < plan.start) return { outgoingWeight: 1, incomingWeight: 0, outgoingSource: null, incomingSource: null };
  if (timelineTime >= plan.end) return { outgoingWeight: 0, incomingWeight: 1, outgoingSource: null, incomingSource: null };

  const elapsed = timelineTime - plan.start;
  const t = elapsed / plan.duration;
  const incomingWeight = plan.curve === "smooth" ? t * t * (3 - 2 * t) : t;
  return {
    outgoingWeight: 1 - incomingWeight,
    incomingWeight,
    outgoingSource: (plan.outgoing.sourceIn + elapsed) as Flicks,
    incomingSource: (plan.incoming.sourceIn + elapsed) as Flicks,
  };
}
