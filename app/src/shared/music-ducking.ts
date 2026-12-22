import { mergedStretches, type Stretch } from "./cuts.ts";
import type { Segment } from "./project.ts";
import type { Flicks } from "./time.ts";

export interface DuckingOptions {
  /** Linear music gain during speech, from 0 (silent) to 1 (unchanged). */
  lowGain: number;
  /** Positive durations for the dip before speech and the rise after it. */
  attack: Flicks;
  release: Flicks;
}

/** Where to hold the music low in the finished edit. A cut can turn a long pause into one too short for both ramps. */
function speechGroups(speech: readonly Stretch[], segments: readonly Segment[], maxGap: number): Stretch[] {
  const voices = mergedStretches(speech);
  const groups: Stretch[] = [];
  let next = 0;
  let elapsed = 0;
  for (const { from, to } of segments) {
    if (next === voices.length) break;
    const offset = elapsed - from;
    while (next < voices.length) {
      const voice = voices[next]!;
      if (voice.start >= to) break;
      const start = (Math.max(voice.start, from) + offset) as Flicks;
      const end = (Math.min(voice.end, to) + offset) as Flicks;
      if (start < end) {
        const last = groups.at(-1);
        if (last && start - last.end <= maxGap) last.end = end;
        else groups.push({ start, end });
      }
      // Speech crossing the cut may also survive in the next piece.
      if (voice.end > to) break;
      next++;
    }
    elapsed += to - from;
  }
  return groups;
}

/** Prepare once for one clip's kept segments in source order, then sample at any time in the edit.
 * Pass `sound?.voice` so the music stays at full gain until the sound map arrives. */
export function musicDucking(
  speech: readonly Stretch[] | undefined,
  segments: readonly Segment[],
  { lowGain, attack, release }: DuckingOptions,
): (time: Flicks) => number {
  const groups = speechGroups(speech ?? [], segments, release + attack);
  const depth = 1 - lowGain;
  return (time) => {
    // The ramps of separate groups never overlap, so only one group can affect this moment.
    let low = 0;
    let high = groups.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      const { start, end } = groups[middle]!;
      if (time < start - attack) high = middle;
      else if (time > end + release) low = middle + 1;
      else {
        if (time < start) return lowGain + depth * ((start - time) / attack);
        if (time > end) return lowGain + depth * ((time - end) / release);
        return lowGain;
      }
    }
    return 1;
  };
}
