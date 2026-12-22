import { describe, expect, it } from "vitest";
import { directionalWipe, type WipeSettings } from "../src/preview/directional-wipe.ts";
import { flicksOf } from "../src/shared/time.ts";

const s = flicksOf;
const interval = { start: s(2), end: s(6) };
const picture = { width: 8, height: 4 };

describe("directional wipe", () => {
  it.each([
    { direction: "right", quarter: [1, 1, 0, 0, 0, 0, 0, 0], half: [1, 1, 1, 1, 0, 0, 0, 0] },
    { direction: "left", quarter: [0, 0, 0, 0, 0, 0, 1, 1], half: [0, 0, 0, 0, 1, 1, 1, 1] },
  ] as const)("travels $direction across every row", ({ direction, quarter, half }) => {
    const wipe = directionalWipe(interval, { ...picture, direction });
    const atQuarter = wipe(s(3));
    const atHalf = wipe(s(4));
    for (let y = 0; y < picture.height; y++) {
      expect(Array.from({ length: picture.width }, (_, x) => atQuarter(x, y))).toEqual(quarter);
      expect(Array.from({ length: picture.width }, (_, x) => atHalf(x, y))).toEqual(half);
    }
  });

  it.each([
    { direction: "down", quarter: [1, 0, 0, 0], half: [1, 1, 0, 0] },
    { direction: "up", quarter: [0, 0, 0, 1], half: [0, 0, 1, 1] },
  ] as const)("travels $direction along every column", ({ direction, quarter, half }) => {
    const wipe = directionalWipe(interval, { ...picture, direction });
    const atQuarter = wipe(s(3));
    const atHalf = wipe(s(4));
    for (let x = 0; x < picture.width; x++) {
      expect(Array.from({ length: picture.height }, (_, y) => atQuarter(x, y))).toEqual(quarter);
      expect(Array.from({ length: picture.height }, (_, y) => atHalf(x, y))).toEqual(half);
    }
  });

  it("keeps a pixel whose centre lies on a hard edge entirely outgoing", () => {
    const wipe = directionalWipe(interval, { width: 5, height: 2, direction: "right" });
    const half = wipe(s(4));
    expect([half(1, 0), half(2, 0), half(3, 0)]).toEqual([1, 0, 0]);
  });

  it("moves the whole two-pixel feather through the picture and keeps frames independent across seeks", () => {
    const wipe = directionalWipe(interval, { ...picture, direction: "right", softEdgePixels: 2 });
    const half = wipe(s(4));
    const quarter = wipe(s(3));
    expect([quarter(0, 0), quarter(1, 0), quarter(2, 0)]).toEqual([1, 0.5, 0]);
    expect([half(2, 0), half(3, 0), half(4, 0), half(5, 0)]).toEqual([1, 0.75, 0.25, 0]);
    const again = wipe(s(4));
    expect([again(3, 0), again(4, 0)]).toEqual([0.75, 0.25]);
  });

  it.each(["right", "left", "down", "up"] as const)(
    "never decreases any share going %s and covers both endpoints even with a very wide feather",
    (direction) => {
      for (const softEdgePixels of [0, 2, 100]) {
        const wipe = directionalWipe(interval, { ...picture, direction, softEdgePixels });
        let previous = wipe(s(1));
        for (let seconds = 1; seconds <= 7; seconds += 0.25) {
          const sample = wipe(s(seconds));
          for (let y = 0; y < picture.height; y++) {
            for (let x = 0; x < picture.width; x++) {
              const share = sample(x, y);
              expect(share).toBeGreaterThanOrEqual(previous(x, y));
              if (seconds <= 2) expect(share).toBe(0);
              if (seconds >= 6) expect(share).toBe(1);
            }
          }
          previous = sample;
        }
      }
    },
  );

  it("requires a positive interval and output size and a nonnegative soft edge", () => {
    const settings: WipeSettings = { ...picture, direction: "down" };
    expect(() => directionalWipe({ start: s(2), end: s(2) }, settings)).toThrow("WIPE_NONPOSITIVE_DURATION");
    expect(() => directionalWipe(interval, { ...settings, width: 0 })).toThrow("WIPE_NONPOSITIVE_SIZE");
    expect(() => directionalWipe(interval, { ...settings, height: 0 })).toThrow("WIPE_NONPOSITIVE_SIZE");
    expect(() => directionalWipe(interval, { ...settings, softEdgePixels: -1 })).toThrow("WIPE_NEGATIVE_SOFT_EDGE");
  });
});
