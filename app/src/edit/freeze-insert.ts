import type { Segment } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";
import { sourceAt, timelineLength } from "./timeline.ts";

/** Insert a hold without consuming any of the kept footage. At a cut, the first moment of the next segment
 * is both the picture held and the point where playback resumes. */
export function planFreezeInsert(parts: readonly Segment[], start: Flicks, holdDuration: Flicks) {
  if (start < 0 || holdDuration <= 0) return null;
  const insertion = sourceAt(parts, start);
  if (!insertion) return null;

  const resume = start + holdDuration;
  const duration = (timelineLength(parts) + holdDuration) as Flicks;
  return {
    duration,
    sourceAt(time: Flicks) {
      if (time < 0 || time >= duration) return null;
      if (time >= start && time < resume) return { ...insertion, held: true };

      const originalTime = time < start ? time : (time - holdDuration) as Flicks;
      const source = sourceAt(parts, originalTime);
      return source && { ...source, held: false };
    },
  };
}
