import type { Flicks } from "../shared/time.ts";

export interface PropertyKeyframe {
  readonly time: Flicks;
  readonly value: number;
  /** How the value changes from this key to the next. */
  readonly mode: "linear" | "hold";
}

/** One numeric property, starting with [] and keeping one key per clip-local time in ascending order. */
type Keyframes = readonly PropertyKeyframe[];

/** The insertion index, also the right end of the interval when sampling between keys. */
function firstAtOrAfter(keys: Keyframes, time: Flicks): number {
  let low = 0;
  let high = keys.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (keys[middle]!.time < time) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function setKeyframe(keys: Keyframes, key: PropertyKeyframe): Keyframes {
  const index = firstAtOrAfter(keys, key.time);
  return keys.toSpliced(index, keys[index]?.time === key.time ? 1 : 0, key);
}

export function removeKeyframe(keys: Keyframes, time: Flicks): Keyframes {
  const index = firstAtOrAfter(keys, time);
  return keys[index]?.time === time ? keys.toSpliced(index, 1) : keys;
}

export function previousKeyframe(keys: Keyframes, time: Flicks): PropertyKeyframe | null {
  return keys[firstAtOrAfter(keys, time) - 1] ?? null;
}

export function nextKeyframe(keys: Keyframes, time: Flicks): PropertyKeyframe | null {
  let index = firstAtOrAfter(keys, time);
  if (keys[index]?.time === time) index++;
  return keys[index] ?? null;
}

export function valueAt(keys: Keyframes, time: Flicks, unkeyed: number): number {
  const index = firstAtOrAfter(keys, time);
  const left = keys[index - 1];
  const right = keys[index];
  if (!left) return right?.value ?? unkeyed;
  if (!right) return left.value;
  if (right.time === time) return right.value;
  if (left.mode === "hold") return left.value;

  const fraction = (time - left.time) / (right.time - left.time);
  return left.value + (right.value - left.value) * fraction;
}
