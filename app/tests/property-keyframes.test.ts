import { describe, expect, it } from "vitest";
import { nextKeyframe, previousKeyframe, removeKeyframe, setKeyframe, valueAt, type PropertyKeyframe } from "../src/edit/property-keyframes.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

const first: PropertyKeyframe = { time: flicksOf(1), value: 10, mode: "linear" };
const middle: PropertyKeyframe = { time: flicksOf(5), value: 2, mode: "hold" };
const last: PropertyKeyframe = { time: flicksOf(6.5), value: 8, mode: "linear" };
const keys = [first, middle, last];

describe("one property's keyframes", () => {
  it("uses the unkeyed value and has nowhere to jump with no keys", () => {
    expect(valueAt([], first.time, 3.5)).toBe(3.5);
    expect(previousKeyframe([], first.time)).toBeNull();
    expect(nextKeyframe([], first.time)).toBeNull();
  });

  it("holds a single key on both sides until the last key is removed", () => {
    const single = setKeyframe([], middle);
    expect(valueAt(single, first.time, 1)).toBe(2);
    expect(valueAt(single, middle.time, 1)).toBe(2);
    expect(valueAt(single, last.time, 1)).toBe(2);
    expect(previousKeyframe(single, middle.time)).toBeNull();
    expect(nextKeyframe(single, middle.time)).toBeNull();
    const empty = removeKeyframe(single, middle.time);
    expect(empty).toEqual([]);
    expect(valueAt(empty, middle.time, 1)).toBe(1);
    expect(valueAt(single, middle.time, 1)).toBe(2);
  });

  it("inserts in clip order and leaves earlier lists intact", () => {
    const lastOnly = setKeyframe([], last);
    const ends = setKeyframe(lastOnly, first);
    expect(setKeyframe(ends, middle)).toEqual(keys);
    expect(valueAt(lastOnly, first.time, 0)).toBe(8);
    expect(valueAt(ends, flicksOf(3.75), 0)).toBe(9);
  });

  it("keeps keys a single flick apart distinct", () => {
    const before = { ...middle, time: (middle.time - 1) as Flicks, value: 0 };
    const adjacent = setKeyframe(keys, before);
    expect(valueAt(adjacent, before.time, 1)).toBe(0);
    expect(valueAt(adjacent, middle.time, 1)).toBe(2);
    expect(removeKeyframe(adjacent, before.time)).toEqual(keys);
  });

  it("replaces both the value and the outgoing mode at the same time", () => {
    const replacement: PropertyKeyframe = { time: middle.time, value: 4, mode: "linear" };
    const changed = setKeyframe(keys, replacement);
    expect(changed).toEqual([first, replacement, last]);
    expect(valueAt(changed, flicksOf(5.75), 0)).toBe(6);
    expect(valueAt(keys, middle.time, 0)).toBe(2);
    expect(valueAt(keys, flicksOf(5.75), 0)).toBe(2);
  });

  it("removes only an exact match and joins its neighbours", () => {
    expect(removeKeyframe(keys, (middle.time - 1) as Flicks)).toEqual([first, middle, last]);
    const remaining = removeKeyframe(keys, middle.time);
    expect(remaining).toEqual([first, last]);
    expect(valueAt(remaining, flicksOf(3.75), 0)).toBe(9);
    expect(valueAt(keys, flicksOf(3.75), 0)).toBe(4.5);
  });

  it("jumps strictly earlier and later, skipping the key under the playhead", () => {
    expect(previousKeyframe(keys, middle.time)).toEqual(first);
    expect(nextKeyframe(keys, middle.time)).toEqual(last);
    expect(previousKeyframe(keys, flicksOf(6))).toEqual(middle);
    expect(nextKeyframe(keys, flicksOf(6))).toEqual(last);
    expect(previousKeyframe(keys, first.time)).toBeNull();
    expect(nextKeyframe(keys, last.time)).toBeNull();
    expect(nextKeyframe(keys, flicksOf(0))).toEqual(first);
    expect(previousKeyframe(keys, flicksOf(7))).toEqual(last);
  });

  it("falls linearly, holds until the exact flick of the jump and clamps outside the keyed span", () => {
    expect(valueAt(keys, flicksOf(0), 1)).toBe(10);
    expect(valueAt(keys, first.time, 1)).toBe(10);
    expect(valueAt(keys, flicksOf(2), 1)).toBe(8);
    expect(valueAt(keys, middle.time, 1)).toBe(2);
    expect(valueAt(keys, (last.time - 1) as Flicks, 1)).toBe(2);
    expect(valueAt(keys, last.time, 1)).toBe(8);
    expect(valueAt(keys, flicksOf(9), 1)).toBe(8);
  });
});
