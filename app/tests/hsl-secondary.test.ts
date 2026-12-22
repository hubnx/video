/** Per-colour adjustments (src/preview/hsl-secondary.ts), from the hue circle to complete RGBA frames. */
import { describe, expect, it } from "vitest";
import {
  HSL_BANDS,
  NEUTRAL_HSL_BAND,
  applyHslToFrame,
  applyHslToPixel,
  bandWeights,
  hslToRgb,
  rgbToHsl,
  type HslAdjustments,
} from "../src/preview/hsl-secondary.ts";

it("round-trips primaries, secondaries, skin, dark, bright and neutral colours within one byte level", () => {
  const samples = [
    [255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [0, 255, 255], [255, 0, 255],
    [206, 145, 111], [93, 56, 42], [2, 1, 5], [254, 255, 251], [0, 0, 0], [128, 128, 128], [255, 255, 255],
  ] as const;
  for (const [r, g, b] of samples) {
    const { h, s, l } = rgbToHsl(r, g, b);
    const result = hslToRgb(h, s, l);
    expect(Math.abs(result[0] - r)).toBeLessThanOrEqual(1);
    expect(Math.abs(result[1] - g)).toBeLessThanOrEqual(1);
    expect(Math.abs(result[2] - b)).toBeLessThanOrEqual(1);
  }
});

describe("hue band weights", () => {
  const centres = { red: 0, orange: 30, yellow: 60, green: 120, cyan: 180, blue: 240, purple: 285, magenta: 330 };

  it("gives the whole weight to the band at its centre", () => {
    expect(HSL_BANDS).toEqual(Object.keys(centres));
    for (const band of HSL_BANDS) {
      const weights = bandWeights(centres[band]);
      for (const other of HSL_BANDS) expect(weights[other]).toBe(other === band ? 1 : 0);
    }
  });

  it("sums to one at every degree and repeats across turns in both directions", () => {
    for (let h = 0; h < 360; h++) {
      const weights = bandWeights(h);
      expect(Object.values(weights).reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1, 12);
      expect(bandWeights(h - 360)).toEqual(weights);
      expect(bandWeights(h + 720)).toEqual(weights);
    }
  });

  it("shares each midpoint equally and follows a raised cosine between centres, including magenta to red", () => {
    for (const [index, band] of HSL_BANDS.entries()) {
      const next = HSL_BANDS[index + 1] ?? "red";
      const start = centres[band];
      const width = (next === "red" ? 360 : centres[next]) - start;
      const middle = bandWeights(start + width / 2);
      expect(middle[band]).toBeCloseTo(0.5, 12);
      expect(middle[next]).toBeCloseTo(0.5, 12);
      const third = bandWeights(start + width / 3);
      expect(third[band]).toBeCloseTo(0.75, 12);
      expect(third[next]).toBeCloseTo(0.25, 12);
    }
  });
});

describe("per-colour adjustments", () => {
  it("rotates and desaturates blue without changing red or green", () => {
    const change = { blue: { hueDegrees: -60, saturation: -0.5 } };
    expect(applyHslToPixel(0, 0, 255, change)).toEqual([64, 191, 191]);
    expect(applyHslToPixel(255, 0, 0, change)).toEqual([255, 0, 0]);
    expect(applyHslToPixel(0, 255, 0, change)).toEqual([0, 255, 0]);
    expect(applyHslToPixel(128, 128, 128, change)).toEqual([128, 128, 128]);
  });

  it("never treats black, grey or white as red even though their hue defaults to zero", () => {
    for (const grey of [0, 128, 255]) {
      const change = { red: { saturation: 1, lightness: grey === 255 ? -1 : 1 } };
      expect(applyHslToPixel(grey, grey, grey, change)).toEqual([grey, grey, grey]);
    }
  });

  it("gives red the same influence at 350 and 10 degrees and wraps the result in either direction", () => {
    expect(applyHslToPixel(240, 0, 40, { red: { hueDegrees: 20 } })).toEqual([240, 20, 0]);
    expect(applyHslToPixel(240, 40, 0, { red: { hueDegrees: -20 } })).toEqual([240, 0, 20]);
  });

  it("rotates every hue uniformly when all bands have the same shift", () => {
    const change = Object.fromEntries(HSL_BANDS.map(band => [band, { hueDegrees: 47 }]));
    // A span of 240 levels gives exactly four byte levels per degree.
    for (let h = 0; h < 360; h++) {
      const pixel = hslToRgb(h, 1, 120 / 255);
      expect(applyHslToPixel(...pixel, change)).toEqual(hslToRgb((h + 47) % 360, 1, 120 / 255));
    }
  });

  it("scales saturation towards each limit and moves lightness at most halfway", () => {
    expect(applyHslToPixel(180, 60, 60, { red: { saturation: 0.5 } })).toEqual([210, 30, 30]);
    expect(applyHslToPixel(180, 60, 60, { red: { saturation: -0.5 } })).toEqual([150, 90, 90]);
    expect(applyHslToPixel(255, 0, 0, { red: { lightness: 1 } })).toEqual([255, 128, 128]);
    expect(applyHslToPixel(255, 0, 0, { red: { lightness: -1 } })).toEqual([128, 0, 0]);
  });

  it("blends both original bands before applying any of the three controls", () => {
    const change = {
      red: { hueDegrees: 60, saturation: 1 },
      orange: { hueDegrees: -30, lightness: -1 },
    };
    // At 15 degrees the bands contribute equally, giving 30 degrees, 75% saturation and lightness 96/255.
    expect(applyHslToPixel(192, 96, 64, change)).toEqual([168, 96, 24]);
  });

  it("clamps each control before blending the red and orange bands", () => {
    for (const sign of [-1, 1]) {
      const extreme = { red: { hueDegrees: sign * 360, saturation: sign * 2, lightness: sign * 2 } };
      const limit = { red: { hueDegrees: sign * 180, saturation: sign, lightness: sign } };
      expect(applyHslToPixel(180, 90, 60, extreme)).toEqual(applyHslToPixel(180, 90, 60, limit));
    }
  });
});

describe("RGBA frames", () => {
  const source = new Uint8ClampedArray([0, 0, 255, 0, 255, 0, 0, 128, 0, 0, 255, 255]);

  it("returns an independent exact copy for empty and all-zero adjustments", () => {
    const neutral: HslAdjustments = Object.fromEntries(HSL_BANDS.map(band => [band, NEUTRAL_HSL_BAND]));
    for (const change of [{}, neutral]) {
      const before = source.slice();
      const result = applyHslToFrame(source, change);
      expect(result.buffer).not.toBe(source.buffer);
      expect(result).toEqual(before);
      expect(source).toEqual(before);
    }
  });

  it("adjusts even transparent pixels, preserving alpha and the original buffer", () => {
    const before = source.slice();
    const result = applyHslToFrame(source, { blue: { saturation: -1 } });
    expect(result).toEqual(new Uint8ClampedArray([128, 128, 128, 0, 255, 0, 0, 128, 128, 128, 128, 255]));
    expect(source).toEqual(before);
  });

  it("rejects a partial pixel even on the neutral path", () => {
    expect(() => applyHslToFrame(new Uint8ClampedArray(7), {})).toThrow("HSL_INCOMPLETE_RGBA_PIXEL");
  });
});
