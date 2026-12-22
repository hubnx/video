import { describe, expect, it } from "vitest";
import { DEFAULT_SHARPEN, gaussianKernel1d, sharpenFrame } from "../src/preview/picture-sharpen.ts";

function grey(...levels: number[]): Uint8ClampedArray {
  return new Uint8ClampedArray(levels.flatMap(level => [level, level, level, 255]));
}

describe("Gaussian kernel", () => {
  it("uses a single sample without blur", () => {
    expect(gaussianKernel1d(0)).toEqual([1]);
  });

  it("rounds the three-sigma reach up and normalizes symmetric Gaussian weights", () => {
    const kernel = gaussianKernel1d(1.5);
    expect(kernel).toHaveLength(11);
    expect(kernel).toEqual([...kernel].reverse());
    expect(kernel.reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1, 12);
    expect(kernel[8]! / kernel[5]!).toBeCloseTo(Math.exp(-2), 12);
  });
});

describe("picture sharpening", () => {
  const settings = { amount: 1, radius: 1, threshold: 0 };

  it("defaults to off and returns an independent copy for zero or negative strength or radius", () => {
    expect(DEFAULT_SHARPEN).toEqual({ amount: 0, radius: 1.5, threshold: 0 });
    const source = grey(40, 180);
    for (const options of [DEFAULT_SHARPEN, { ...settings, amount: -1 }, { ...settings, radius: 0 }, { ...settings, radius: -1 }]) {
      const result = sharpenFrame(source, 2, 1, options);
      expect(result).toEqual(grey(40, 180));
      expect(result.buffer).not.toBe(source.buffer);
      expect(source).toEqual(grey(40, 180));
    }
  });

  it("keeps a solid colour right to the corners even with a kernel wider than the frame", () => {
    const source = new Uint8ClampedArray(Array(12).fill([139, 88, 52, 128]).flat());
    for (const radius of [0.25, 1.5, 8]) {
      expect(sharpenFrame(source, 4, 3, { ...settings, amount: 3, radius })).toEqual(source);
    }
  });

  it("raises contrast proportionally on both axes, extending the edge pixels outside the frame", () => {
    const source = grey(80, 180);
    for (const width of [1, 2]) {
      const height = 2 / width;
      expect(sharpenFrame(source, width, height, settings)).toEqual(grey(50, 210));
      expect(sharpenFrame(source, width, height, { ...settings, amount: 2 })).toEqual(grey(20, 240));
      expect(sharpenFrame(source, width, height, { ...settings, amount: 3 })).toEqual(grey(0, 255));
    }
  });

  it("limits strength to three even when neither side clips", () => {
    expect(sharpenFrame(grey(100, 150), 2, 1, { ...settings, amount: 10 })).toEqual(grey(55, 195));
  });

  it("blurs in both directions so a bright centre also affects diagonal neighbours", () => {
    const source = grey(60, 60, 60, 60, 140, 60, 60, 60, 60);
    expect(sharpenFrame(source, 3, 3, settings)).toEqual(grey(55, 52, 55, 52, 207, 52, 55, 52, 55));
  });

  it("leaves small ripples alone while sharpening a strong edge at the same threshold", () => {
    const noisy = grey(96, 104, 96, 104, 96);
    const quiet = { ...settings, threshold: 6 };
    expect(sharpenFrame(noisy, 5, 1, settings)).not.toEqual(noisy);
    expect(sharpenFrame(noisy, 5, 1, quiet)).toEqual(noisy);
    expect(sharpenFrame(grey(80, 180), 2, 1, quiet)).toEqual(grey(50, 210));
  });

  it("skips differences exactly at the threshold", () => {
    // Weights [1, 126, 1] / 128 give a one-level difference on each side of a 128-level step.
    const radius = 1 / Math.sqrt(2 * Math.log(126));
    const source = grey(40, 168);
    expect(sharpenFrame(source, 2, 1, { ...settings, radius })).toEqual(grey(39, 169));
    expect(sharpenFrame(source, 2, 1, { ...settings, radius, threshold: 1 })).toEqual(source);
  });

  it("uses BT.709 contrast equally on all channels, preserving colour differences, alpha and the source", () => {
    const source = new Uint8ClampedArray([90, 70, 100, 0, 140, 150, 70, 128, 140, 150, 70, 255]);
    const original = source.slice();
    const result = sharpenFrame(source, 3, 1, settings);
    // The luminance step is 65.68 levels even though blue falls as red and green rise.
    expect(result).toEqual(new Uint8ClampedArray([70, 50, 80, 0, 160, 170, 90, 128, 144, 154, 74, 255]));
    expect(source).toEqual(original);
  });

  it("rejects invalid dimensions and mismatched RGBA lengths even when switched off", () => {
    for (const size of [0, -1]) {
      expect(() => sharpenFrame(grey(1), size, 1, DEFAULT_SHARPEN)).toThrow("PICTURE_SHARPEN_NONPOSITIVE_DIMENSIONS");
      expect(() => sharpenFrame(grey(1), 1, size, DEFAULT_SHARPEN)).toThrow("PICTURE_SHARPEN_NONPOSITIVE_DIMENSIONS");
    }
    expect(() => sharpenFrame(grey(1), 2, 1, DEFAULT_SHARPEN)).toThrow("PICTURE_SHARPEN_RGBA_LENGTH_MISMATCH");
    expect(() => sharpenFrame(grey(1, 2), 1, 1, DEFAULT_SHARPEN)).toThrow("PICTURE_SHARPEN_RGBA_LENGTH_MISMATCH");
  });
});
