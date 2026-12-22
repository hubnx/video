import { describe, expect, it } from "vitest";
import { BLEND_MODES, blendChannel, compositeFrame, compositePixel } from "../src/preview/blend-modes.ts";

describe("blend channels", () => {
  it("takes the top colour in normal mode", () => {
    expect(blendChannel("normal", 0.75, 0.25)).toBe(0.25);
  });

  it("multiplies by white unchanged and by black to black", () => {
    expect(blendChannel("multiply", 0.75, 1)).toBe(0.75);
    expect(blendChannel("multiply", 0.75, 0)).toBe(0);
    expect(blendChannel("multiply", 0.75, 0.5)).toBe(0.375);
  });

  it("screens with black unchanged and with white to white", () => {
    expect(blendChannel("screen", 0.75, 0)).toBe(0.75);
    expect(blendChannel("screen", 0.75, 1)).toBe(1);
    expect(blendChannel("screen", 0.75, 0.5)).toBe(0.875);
  });

  it("switches overlay at middle grey in the base", () => {
    expect(blendChannel("overlay", 0.25, 0.75)).toBe(0.375);
    expect(blendChannel("overlay", 0.5, 0.75)).toBe(0.75);
    expect(blendChannel("overlay", 0.75, 0.25)).toBe(0.625);
  });

  it("picks the darker or lighter channel in either order", () => {
    expect(blendChannel("darken", 0.25, 0.75)).toBe(0.25);
    expect(blendChannel("darken", 0.75, 0.25)).toBe(0.25);
    expect(blendChannel("lighten", 0.25, 0.75)).toBe(0.75);
    expect(blendChannel("lighten", 0.75, 0.25)).toBe(0.75);
  });

  it("adds up to white and stops there", () => {
    expect(blendChannel("add", 0.25, 0.5)).toBe(0.75);
    expect(blendChannel("add", 0.75, 0.5)).toBe(1);
  });

  it("takes the absolute difference and cancels equal colours", () => {
    expect(blendChannel("difference", 0.25, 0.75)).toBe(0.5);
    expect(blendChannel("difference", 0.75, 0.25)).toBe(0.5);
    expect(blendChannel("difference", 0.75, 0.75)).toBe(0);
  });
});

describe("straight-alpha pixels", () => {
  const red = [1, 0, 0, 1] as const;
  const blue = [0, 0, 1, 1] as const;

  it.each(BLEND_MODES)("keeps the base exactly at zero opacity in %s mode", (mode) => {
    const base = [0.1, 0.2, 0.4, 0.7] as const;
    expect(compositePixel(base, blue, mode, 0)).toEqual(base);
  });

  it("mixes opaque colours halfway at half opacity", () => {
    expect(compositePixel(red, blue, "normal", 0.5)).toEqual([0.5, 0, 0.5, 1]);
  });

  it("scales the top alpha by opacity over an opaque base", () => {
    expect(compositePixel(red, [0, 0, 1, 0.5], "normal", 0.5)).toEqual([0.75, 0, 0.25, 1]);
  });

  it("blends only the overlap of two translucent pixels and returns straight colour", () => {
    const base = [1, 0, 0, 0.5] as const;
    const top = [0, 0, 1, 0.5] as const;
    expect(compositePixel(base, top, "normal")).toEqual([1 / 3, 0, 2 / 3, 0.75]);
    expect(compositePixel(base, top, "multiply")).toEqual([1 / 3, 0, 1 / 3, 0.75]);
  });

  it("ignores hidden colour in a transparent base", () => {
    expect(compositePixel([1, 0, 0, 0], [0, 0.5, 1, 0.5], "multiply")).toEqual([0, 0.5, 1, 0.5]);
  });

  it("returns transparent black when neither pixel is visible", () => {
    expect(compositePixel([1, 0, 0, 0], [0, 0, 1, 0], "screen")).toEqual([0, 0, 0, 0]);
  });

  it("clamps each alpha and opacity before combining them", () => {
    expect(compositePixel(red, blue, "normal", -1)).toEqual(red);
    expect(compositePixel(red, [0, 0, 1, 0.5], "normal", 2)).toEqual([0.5, 0, 0.5, 1]);
    expect(compositePixel([1, 0, 0, 2], [0, 0, 1, 2], "normal", 0.5)).toEqual([0.5, 0, 0.5, 1]);
    expect(compositePixel([1, 0, 0, -1], blue, "multiply")).toEqual(blue);
    expect(compositePixel(red, [0, 0, 1, -1], "normal")).toEqual(red);
  });
});

describe("RGBA frames", () => {
  it("blends each pixel into a new buffer without changing either input", () => {
    const base = new Uint8ClampedArray([200, 40, 100, 255, 90, 80, 70, 0, 255, 50, 0, 255]);
    const top = new Uint8ClampedArray([50, 100, 20, 255, 7, 11, 21, 128, 255, 0, 0, 102]);
    const originalBase = base.slice();
    const originalTop = top.slice();
    const output = compositeFrame(base, top, "difference", 0.5);
    expect(output).toEqual(new Uint8ClampedArray([175, 50, 90, 255, 7, 11, 21, 64, 204, 50, 0, 255]));
    expect(output.buffer).not.toBe(base.buffer);
    expect(output.buffer).not.toBe(top.buffer);
    expect(base).toEqual(originalBase);
    expect(top).toEqual(originalTop);
  });

  it("uses full opacity by default and rounds fractional channels to the nearest byte", () => {
    const base = new Uint8ClampedArray([255, 0, 0, 255]);
    const top = new Uint8ClampedArray([1, 255, 2, 170]);
    expect(compositeFrame(base, top, "normal")).toEqual(new Uint8ClampedArray([86, 170, 1, 255]));
  });

  it("rejects mismatched lengths and incomplete pixels", () => {
    const pixel = new Uint8ClampedArray(4);
    const partial = new Uint8ClampedArray(3);
    expect(() => compositeFrame(pixel, new Uint8ClampedArray(8), "normal")).toThrow(RangeError);
    expect(() => compositeFrame(partial, partial, "normal")).toThrow(RangeError);
  });
});
