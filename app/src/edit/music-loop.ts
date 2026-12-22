import type { Stretch } from "../shared/cuts.ts";
import { clipDuration, type TrackClip } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";

export interface MusicLoopPlan {
  /** Includes the first play and any shortened last pass. Pass indices start at zero. */
  readonly repeatCount: number;
  pass(index: number): { timeline: Stretch; source: Stretch } | null;
  sourceAt(time: Flicks): { passIndex: number; sourceTime: Flicks } | null;
}

/** Fit trimmed music to an edited timeline range. Both lookups work from the start so a seek can skip any number of passes. */
export function planMusicLoop(source: Pick<TrackClip, "sourceIn" | "sourceOut">, target: Stretch): MusicLoopPlan | null {
  const { sourceIn } = source;
  const { start, end } = target;
  const duration = clipDuration(source);
  if (duration <= 0 || end <= start) return null;

  const repeatCount = Math.ceil((end - start) / duration);
  return {
    repeatCount,
    pass(index) {
      if (!Number.isInteger(index) || index < 0 || index >= repeatCount) return null;
      const passStart = (start + index * duration) as Flicks;
      const length = Math.min(duration, end - passStart);
      return {
        timeline: { start: passStart, end: (passStart + length) as Flicks },
        source: { start: sourceIn, end: (sourceIn + length) as Flicks },
      };
    },
    sourceAt(time) {
      if (time < start || time >= end) return null;
      const elapsed = time - start;
      return {
        passIndex: Math.floor(elapsed / duration),
        sourceTime: (sourceIn + (elapsed % duration)) as Flicks,
      };
    },
  };
}
