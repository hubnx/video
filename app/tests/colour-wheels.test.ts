import { describe, expect, it } from "vitest";
import {
  applyColourGrade,
  gradeRgb,
  NEUTRAL_GRADE,
  NEUTRAL_WHEEL,
  resolveGrade,
  wheelOffsetRgb,
  type ColourGrade,
  type Rgb,
} from "../src/preview/colour-wheels.ts";

function parameters(changes: Partial<ColourGrade>) {
  return resolveGrade({ ...NEUTRAL_GRADE, ...changes });
}

function expectRgbCloseTo(actual: Rgb, expected: Rgb): void {
  for (const i of [0, 1, 2] as const) expect(actual[i]).toBeCloseTo(expected[i], 12);
}

describe("colour wheels", () => {
  it("leaves every neutral uniform and fractional channel exactly at identity", () => {
    const neutral = resolveGrade(NEUTRAL_GRADE);
    expect(neutral).toEqual({
      liftRgb: [0, 0, 0],
      gammaPower: [1, 1, 1],
      gainRgb: [1, 1, 1],
      whiteBalance: [1, 1, 1],
      contrastFactor: 1,
      saturationFactor: 1,
    });
    expect(gradeRgb(0.01, 0.2, 0.87, neutral)).toEqual([0.01, 0.2, 0.87]);
  });

  it("projects the puck onto three axes without changing the channel sum", () => {
    expect(wheelOffsetRgb({ x: 0.5, y: 0, master: 0 })).toEqual([0.25, -0.125, -0.125]);
    const vertical = Math.sqrt(3) / 4;
    expect(wheelOffsetRgb({ x: 0, y: 1, master: 0 })).toEqual([0, vertical, -vertical]);
  });

  it("limits the puck radially and the master independently, keeping gamma positive", () => {
    const outside = { x: 3, y: -4, master: 3 };
    const edge = { x: 0.6, y: -0.8, master: 1 };
    expectRgbCloseTo(wheelOffsetRgb(outside), wheelOffsetRgb(edge));
    expect(wheelOffsetRgb({ x: 0, y: 0, master: -2 })).toEqual([-0.5, -0.5, -0.5]);
    for (const power of parameters({ gamma: outside }).gammaPower) {
      expect(power).toBeGreaterThanOrEqual(0.5);
      expect(power).toBeLessThanOrEqual(2);
    }
  });

  it("limits exposure to four stops and the other sliders to one in either direction", () => {
    for (const sign of [-1, 1]) {
      const beyond = sign * 10;
      const limited = parameters({
        exposure: beyond, contrast: beyond, saturation: beyond, temperature: beyond, tint: beyond,
      });
      const scale = 2 ** (sign * 4);
      expect(limited.gainRgb).toEqual([scale, scale, scale]);
      expect(limited.contrastFactor).toBe(1 + sign);
      expect(limited.saturationFactor).toBe(1 + sign);
      expectRgbCloseTo(limited.whiteBalance, [1 + sign * 0.3, 1 - sign * 0.2, 1 - sign * 0.1]);
    }
  });

  it("lifts black while holding white and reduces gain while holding black", () => {
    const lift = parameters({ lift: { ...NEUTRAL_WHEEL, master: 0.5 } });
    const gain = parameters({ gain: { ...NEUTRAL_WHEEL, master: -0.5 } });
    expect(gradeRgb(0, 0.5, 1, lift)).toEqual([0.25, 0.625, 1]);
    expect(gradeRgb(0, 0.5, 1, gain)).toEqual([0, 0.375, 0.75]);
  });

  it("raises and lowers midtones with gamma while holding both endpoints", () => {
    for (const master of [-1, 1]) {
      const params = parameters({ gamma: { ...NEUTRAL_WHEEL, master } });
      expectRgbCloseTo(gradeRgb(0, 0.5, 1, params), [0, 0.5 ** (2 ** (-master / 2)), 1]);
    }
  });

  it("doubles or halves brightness per stop and clips highlights", () => {
    expect(gradeRgb(0.25, 0.4, 0.8, parameters({ exposure: 1 }))).toEqual([0.5, 0.8, 1]);
    expect(gradeRgb(0.25, 0.4, 0.8, parameters({ exposure: -1 }))).toEqual([0.125, 0.2, 0.4]);
  });

  it("flattens or stretches contrast around mid-grey", () => {
    expect(gradeRgb(0, 0.23, 1, parameters({ contrast: -1 }))).toEqual([0.5, 0.5, 0.5]);
    expect(gradeRgb(0.375, 0.5, 0.625, parameters({ contrast: 1 }))).toEqual([0.25, 0.5, 0.75]);
    expect(gradeRgb(0, 0.5, 1, parameters({ contrast: 1 }))).toEqual([0, 0.5, 1]);
  });

  it("uses exact BT.709 luma for desaturation and clips increased saturation", () => {
    const luma = 0.2126 * 0.1 + 0.7152 * 0.3 + 0.0722 * 0.9;
    expect(gradeRgb(0.1, 0.3, 0.9, parameters({ saturation: -1 }))).toEqual([luma, luma, luma]);
    expect(gradeRgb(0.9, 0.1, 0, parameters({ saturation: 1 }))).toEqual([1, 0, 0]);
  });

  it("warms or cools with temperature and shifts between magenta and green with tint", () => {
    expectRgbCloseTo(gradeRgb(0.5, 0.5, 0.5, parameters({ temperature: 1 })), [0.6, 0.5, 0.4]);
    expectRgbCloseTo(gradeRgb(0.5, 0.5, 0.5, parameters({ temperature: -1 })), [0.4, 0.5, 0.6]);
    expectRgbCloseTo(gradeRgb(0.5, 0.5, 0.5, parameters({ tint: 1 })), [0.55, 0.4, 0.55]);
    expectRgbCloseTo(gradeRgb(0.5, 0.5, 0.5, parameters({ tint: -1 })), [0.45, 0.6, 0.45]);
  });

  it("balances before lift and gain, then applies gamma, contrast and finally saturation", () => {
    const params = parameters({
      temperature: 1,
      lift: { x: 1, y: 0, master: 0 },
      gain: { x: 1, y: 0, master: 0 },
      gamma: { x: -1, y: 0, master: -0.5 },
      contrast: 0.5,
      saturation: -0.5,
    });
    // After balance the channels are 0.3, 0.5, 0.6. Lift and gain take them to 0.8, 0.25, 0.35.
    const red = (0.8 ** (2 ** 0.75) - 0.5) * 1.5 + 0.5;
    const luma = 0.2126 * red + 0.7152 * 0.125 + 0.0722 * 0.275;
    expectRgbCloseTo(gradeRgb(0.25, 0.5, 0.75, params), [(red + luma) / 2, (0.125 + luma) / 2, (0.275 + luma) / 2]);
  });
});

describe("applyColourGrade", () => {
  it("returns an exact, independent copy at neutral", () => {
    const input = new Uint8ClampedArray([0, 128, 255, 0, 19, 240, 63, 173]);
    const output = applyColourGrade(input, NEUTRAL_GRADE);
    expect(output).toEqual(input);
    expect(output.buffer).not.toBe(input.buffer);
  });

  it("grades every pixel, preserving alpha and leaving the source untouched", () => {
    const input = new Uint8ClampedArray([10, 60, 180, 0, 99, 12, 36, 157]);
    const original = input.slice();
    const output = applyColourGrade(input, { ...NEUTRAL_GRADE, exposure: 1 });
    expect(output).toEqual(new Uint8ClampedArray([20, 120, 255, 0, 198, 24, 72, 157]));
    expect(input).toEqual(original);
  });

  it("rejects a trailing partial pixel", () => {
    for (const length of [5, 6, 7]) {
      expect(() => applyColourGrade(new Uint8ClampedArray(length), NEUTRAL_GRADE)).toThrow(RangeError);
    }
  });
});
