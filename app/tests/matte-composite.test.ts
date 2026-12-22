/**
 * Matte refinement and straight-alpha compositing (src/preview/matte-composite.ts): choke, separable box-blur feather,
 * invert, order of operations, transparent/solid/frame backgrounds, translucent blending, immutability, and validation.
 */
import { describe, expect, it } from "vitest";
import { compositeWithMatte, refineMatte } from "../src/preview/matte-composite.ts";

/** Builds a width × height matte filled with 0 except a 255 rectangle covering [left..right] × [top..bottom]. */
function boxMatte(
  width: number,
  height: number,
  left: number,
  top: number,
  right: number,
  bottom: number,
): Uint8ClampedArray {
  const matte = new Uint8ClampedArray(width * height);
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      matte[y * width + x] = 255;
    }
  }
  return matte;
}

/** Builds a solid RGBA buffer of pixelCount pixels with the given (r, g, b, a). */
function rgbaFill(pixelCount: number, r: number, g: number, b: number, a: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(pixelCount * 4);
  for (let index = 0; index < pixelCount; index++) {
    const offset = index * 4;
    data[offset] = r;
    data[offset + 1] = g;
    data[offset + 2] = b;
    data[offset + 3] = a;
  }
  return data;
}

describe("refineMatte", () => {
  it("returns an equal copy in a new Uint8ClampedArray when given no options", () => {
    const source = new Uint8Array([0, 64, 128, 255]);
    const refined = refineMatte(source, 2, 2);
    expect(refined).toBeInstanceOf(Uint8ClampedArray);
    expect(refined).not.toBe(source);
    expect(Array.from(refined)).toEqual([0, 64, 128, 255]);
  });

  it("grows a 3×3 square in a 9×9 matte to 5×5 with choke 1 and shrinks it to 1×1 with choke -1", () => {
    const middleSquare = boxMatte(9, 9, 3, 3, 5, 5);
    expect(refineMatte(middleSquare, 9, 9, { choke: 1 })).toEqual(boxMatte(9, 9, 2, 2, 6, 6));
    expect(refineMatte(middleSquare, 9, 9, { choke: -1 })).toEqual(boxMatte(9, 9, 4, 4, 4, 4));
  });

  it("clips the choke window to the frame so a white square touching an edge does not shrink on that edge", () => {
    const topLeft = boxMatte(9, 9, 0, 0, 2, 2);
    expect(refineMatte(topLeft, 9, 9, { choke: -1 })).toEqual(boxMatte(9, 9, 0, 0, 1, 1));

    const bottomRight = boxMatte(9, 9, 6, 6, 8, 8);
    expect(refineMatte(bottomRight, 9, 9, { choke: -1 })).toEqual(boxMatte(9, 9, 7, 7, 8, 8));
  });

  it("feathers a hard vertical step into a symmetric bounded ramp and leaves constant mattes unchanged at every edge", () => {
    const width = 6;
    const height = 5;
    const step = boxMatte(width, height, 3, 0, 5, height - 1);
    const feathered = refineMatte(step, width, height, { feather: 1 });

    // Every row has the same horizontal step: columns 0..5 become 0, 0, 85, 170, 255, 255.
    for (let y = 0; y < height; y++) {
      const row = Array.from(feathered.subarray(y * width, (y + 1) * width));
      expect(row).toEqual([0, 0, 85, 170, 255, 255]);
      // Symmetric rise either side of the step between columns 2 and 3.
      expect(row[2]! - row[1]!).toBe(row[4]! - row[3]!);
    }

    const allZero = new Uint8ClampedArray(width * height);
    const allWhite = new Uint8ClampedArray(width * height).fill(255);
    expect(refineMatte(allZero, width, height, { feather: 2 })).toEqual(allZero);
    expect(refineMatte(allWhite, width, height, { feather: 2 })).toEqual(allWhite);
  });

  it("inverts every value to 255 minus itself", () => {
    const matte = new Uint8ClampedArray([0, 1, 127, 128, 254, 255]);
    expect(Array.from(refineMatte(matte, 3, 2, { invert: true }))).toEqual([255, 254, 128, 127, 1, 0]);
  });

  it("applies choke, then feather, then invert in that exact order", () => {
    const source = boxMatte(9, 9, 3, 3, 5, 5);
    const combined = refineMatte(source, 9, 9, { choke: -1, feather: 1, invert: true });

    const stepByStep = refineMatte(
      refineMatte(refineMatte(source, 9, 9, { choke: -1 }), 9, 9, { feather: 1 }),
      9,
      9,
      { invert: true },
    );
    expect(combined).toEqual(stepByStep);

    const featherFirst = refineMatte(
      refineMatte(refineMatte(source, 9, 9, { feather: 1 }), 9, 9, { choke: -1 }),
      9,
      9,
      { invert: true },
    );
    expect(combined).not.toEqual(featherFirst);

    const invertFirst = refineMatte(
      refineMatte(refineMatte(source, 9, 9, { invert: true }), 9, 9, { choke: -1 }),
      9,
      9,
      { feather: 1 },
    );
    expect(combined).not.toEqual(invertFirst);
  });
});

describe("compositeWithMatte", () => {
  it("handles opaque foreground over transparent, solid, and frame backgrounds at matte 255, 0, and 128", () => {
    const foreground = rgbaFill(3, 200, 100, 50, 255);
    const matte = new Uint8ClampedArray([255, 0, 128]);
    const backgroundFrame = rgbaFill(3, 20, 180, 240, 255);

    const overTransparent = compositeWithMatte(foreground, matte, 3, 1, {
      background: { kind: "transparent" },
    });
    expect(Array.from(overTransparent.subarray(0, 4))).toEqual([200, 100, 50, 255]);
    expect(Array.from(overTransparent.subarray(4, 8))).toEqual([0, 0, 0, 0]);
    expect(Array.from(overTransparent.subarray(8, 12))).toEqual([200, 100, 50, 128]);

    const overSolid = compositeWithMatte(foreground, matte, 3, 1, {
      background: { kind: "solid", r: 20, g: 180, b: 240 },
    });
    const overFrame = compositeWithMatte(foreground, matte, 3, 1, {
      background: { kind: "frame", data: backgroundFrame },
    });

    for (const result of [overSolid, overFrame]) {
      expect(Array.from(result.subarray(0, 4))).toEqual([200, 100, 50, 255]);
      expect(Array.from(result.subarray(4, 8))).toEqual([20, 180, 240, 255]);
      // Matte 128 mixes 128/255 foreground and 127/255 background.
      expect(Math.abs(result[8]! - Math.round((200 * 128 + 20 * 127) / 255))).toBeLessThanOrEqual(1);
      expect(Math.abs(result[9]! - Math.round((100 * 128 + 180 * 127) / 255))).toBeLessThanOrEqual(1);
      expect(Math.abs(result[10]! - Math.round((50 * 128 + 240 * 127) / 255))).toBeLessThanOrEqual(1);
      expect(result[11]).toBe(255);
    }
  });

  it("blends a translucent foreground by its own alpha even where the matte is 255", () => {
    const foreground = rgbaFill(1, 220, 80, 40, 128);
    const matte = new Uint8ClampedArray([255]);

    const overTransparent = compositeWithMatte(foreground, matte, 1, 1, {
      background: { kind: "transparent" },
    });
    expect(Array.from(overTransparent)).toEqual([220, 80, 40, 128]);

    const overSolid = compositeWithMatte(foreground, matte, 1, 1, {
      background: { kind: "solid", r: 40, g: 200, b: 160 },
    });
    expect(Math.abs(overSolid[0]! - (220 * 128 + 40 * 127) / 255)).toBeLessThanOrEqual(1);
    expect(Math.abs(overSolid[1]! - (80 * 128 + 200 * 127) / 255)).toBeLessThanOrEqual(1);
    expect(Math.abs(overSolid[2]! - (40 * 128 + 160 * 127) / 255)).toBeLessThanOrEqual(1);
    expect(overSolid[3]).toBe(255);

    const overZeroSolid = compositeWithMatte(rgbaFill(1, 220, 80, 40, 255), new Uint8ClampedArray([0]), 1, 1, {
      background: { kind: "solid", r: 40, g: 200, b: 160, a: 0 },
    });
    expect(Array.from(overZeroSolid)).toEqual([0, 0, 0, 0]);
  });

  it("combines source and background alpha with Porter-Duff over on a translucent frame background", () => {
    const foreground = rgbaFill(1, 210, 60, 30, 180);
    const matte = new Uint8ClampedArray([200]);
    const backgroundFrame = rgbaFill(1, 30, 180, 240, 120);

    const result = compositeWithMatte(foreground, matte, 1, 1, {
      background: { kind: "frame", data: backgroundFrame },
    });

    const sourceAlpha = (180 / 255) * (200 / 255);
    const backgroundAlpha = 120 / 255;
    const outAlpha = sourceAlpha + backgroundAlpha * (1 - sourceAlpha);
    const expectedR = (210 * sourceAlpha + 30 * backgroundAlpha * (1 - sourceAlpha)) / outAlpha;
    const expectedG = (60 * sourceAlpha + 180 * backgroundAlpha * (1 - sourceAlpha)) / outAlpha;
    const expectedB = (30 * sourceAlpha + 240 * backgroundAlpha * (1 - sourceAlpha)) / outAlpha;

    expect(Math.abs(result[0]! - expectedR)).toBeLessThanOrEqual(1);
    expect(Math.abs(result[1]! - expectedG)).toBeLessThanOrEqual(1);
    expect(Math.abs(result[2]! - expectedB)).toBeLessThanOrEqual(1);
    expect(Math.abs(result[3]! - outAlpha * 255)).toBeLessThanOrEqual(1);
  });

  it("applies matte refinement options before compositing and never mutates any input buffer", () => {
    const foreground = rgbaFill(9, 250, 10, 20, 255);
    const matte = boxMatte(3, 3, 1, 1, 1, 1);
    const frame = rgbaFill(9, 10, 20, 240, 255);
    const foregroundBefore = new Uint8ClampedArray(foreground);
    const matteBefore = new Uint8ClampedArray(matte);
    const frameBefore = new Uint8ClampedArray(frame);

    const refined = refineMatte(matte, 3, 3, { choke: 1, feather: 1, invert: true });
    expect(matte).toEqual(matteBefore);
    expect(refined).not.toBe(matte);

    const composited = compositeWithMatte(foreground, matte, 3, 3, {
      background: { kind: "frame", data: frame },
      invert: true,
    });
    expect(foreground).toEqual(foregroundBefore);
    expect(matte).toEqual(matteBefore);
    expect(frame).toEqual(frameBefore);

    // Centre pixel was 255, inverted to 0 -> shows background frame; corner was 0, inverted to 255 -> foreground.
    expect(Array.from(composited.subarray(0, 4))).toEqual([250, 10, 20, 255]);
    expect(Array.from(composited.subarray(4 * 4, 4 * 4 + 4))).toEqual([10, 20, 240, 255]);
  });

  it("throws when matte, foreground, or frame lengths do not match or width or height is not positive", () => {
    const validForeground = rgbaFill(4, 100, 100, 100, 255);
    const validMatte = new Uint8ClampedArray(4).fill(255);

    expect(() => refineMatte(new Uint8ClampedArray(3), 2, 2)).toThrow("MATTE_LENGTH_MISMATCH");
    expect(() => refineMatte(validMatte, 0, 2)).toThrow("MATTE_INVALID_DIMENSIONS");
    expect(() => refineMatte(validMatte, 2, -1)).toThrow("MATTE_INVALID_DIMENSIONS");

    expect(() =>
      compositeWithMatte(validForeground, new Uint8ClampedArray(3), 2, 2, { background: { kind: "transparent" } }),
    ).toThrow("MATTE_LENGTH_MISMATCH");
    expect(() =>
      compositeWithMatte(new Uint8ClampedArray(12), validMatte, 2, 2, { background: { kind: "transparent" } }),
    ).toThrow("MATTE_FOREGROUND_LENGTH_MISMATCH");
    expect(() =>
      compositeWithMatte(validForeground, validMatte, 2, 2, {
        background: { kind: "frame", data: new Uint8ClampedArray(12) },
      }),
    ).toThrow("MATTE_BACKGROUND_LENGTH_MISMATCH");
    expect(() =>
      compositeWithMatte(validForeground, validMatte, 0, 2, { background: { kind: "transparent" } }),
    ).toThrow("MATTE_INVALID_DIMENSIONS");
  });
});
