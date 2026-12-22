/** Reference points for the compositor's HDR conversion, from individual transfers to 8-bit RGBA frames. */
import { describe, expect, it } from "vitest";
import {
  HDR_PEAK,
  bt2020ToBt709,
  hable,
  hableToneMap,
  hlgToLinearRgb,
  linearToBt709,
  pqToLinear,
  tonemapFrame,
  tonemapRgb,
} from "../src/preview/hdr-tonemap.ts";

const PQ_1000 = 0.751827096247041;

describe("HDR in linear light, in units of 100 cd/m²", () => {
  it("decodes PQ black, SDR white, 1,000 and 10,000 cd/m² and clamps the signal", () => {
    expect(pqToLinear(-1)).toBe(0);
    expect(pqToLinear(0)).toBe(0);
    expect(pqToLinear(0.508078)).toBeCloseTo(1, 3);
    expect(pqToLinear(0.751827)).toBeCloseTo(10, 3);
    expect(pqToLinear(1)).toBe(100);
    expect(pqToLinear(2)).toBe(100);
  });

  it("decodes HLG black and white and clamps each channel before computing luminance", () => {
    expect(hlgToLinearRgb(0, 0, 0)).toEqual([0, 0, 0]);
    for (const channel of hlgToLinearRgb(1, 1, 1)) expect(channel).toBeCloseTo(10, 6);
    expect(hlgToLinearRgb(-1, 2, 0.5)).toEqual(hlgToLinearRgb(0, 1, 0.5));
  });

  it("scales both branches of the HLG transfer by the same scene luminance", () => {
    const [r, g, b] = hlgToLinearRgb(0.5, 0.75, 0.25);
    expect(r).toBeCloseTo(0.605647909, 8);
    expect(g).toBeCloseTo(1.925688248, 8);
    expect(b).toBeCloseTo(0.151411977, 8);
  });

  it("rises strictly through both signal ranges and keeps HLG greys neutral", () => {
    let previousPq = 0;
    let previousHlg = 0;
    for (let i = 1; i <= 100; i++) {
      const signal = i / 100;
      const pq = pqToLinear(signal);
      const [r, g, b] = hlgToLinearRgb(signal, signal, signal);
      expect(pq).toBeGreaterThan(previousPq);
      expect(r).toBeGreaterThan(previousHlg);
      expect(g).toBe(r);
      expect(b).toBe(r);
      previousPq = pq;
      previousHlg = r;
    }
  });
});

describe("mapping linear BT.2020 to SDR BT.709", () => {
  it("preserves white and clips only negative channels of saturated green", () => {
    for (const channel of bt2020ToBt709(1, 1, 1)) expect(channel).toBeCloseTo(1, 5);
    expect(bt2020ToBt709(0, 1, 0)).toEqual([0, 1.1329, 0]);
  });

  it("rises strictly along Hable's curve up to the chosen peak and clips above it", () => {
    expect(hable(1)).toBeCloseTo(0.220657277, 8);
    expect(hableToneMap(0, HDR_PEAK)).toBe(0);
    let previous = 0;
    for (let i = 1; i <= 100; i++) {
      const mapped = hableToneMap(i * HDR_PEAK / 100, HDR_PEAK);
      expect(mapped).toBeGreaterThan(previous);
      previous = mapped;
    }
    expect(previous).toBe(1);
    expect(hableToneMap(6, 5)).toBe(1);
  });

  it("switches to the BT.709 power curve at 0.018 and clamps the output", () => {
    expect(linearToBt709(-1)).toBe(0);
    expect(linearToBt709(0.01)).toBeCloseTo(0.045, 9);
    expect(linearToBt709(0.018)).toBeCloseTo(0.081247944, 9);
    expect(linearToBt709(1)).toBe(1);
    expect(linearToBt709(2)).toBe(1);
  });
});

it("leaves SDR colours in range unchanged and copies SDR frames byte for byte", () => {
  expect(tonemapRgb(0.1, 0.25, 0.99, "sdr")).toEqual([0.1, 0.25, 0.99]);
  expect(tonemapRgb(-1, 0.5, 2, "sdr")).toEqual([0, 0.5, 1]);
  const source = new Uint8ClampedArray([12, 192, 0, 128, 255, 2, 19, 0]);
  const original = source.slice();
  const result = tonemapFrame(source, "sdr");
  expect(result).toEqual(original);
  expect(result.buffer).not.toBe(source.buffer);
  expect(source).toEqual(original);
});

describe.each(["pq", "hlg"] as const)("%s to SDR", (dynamic) => {
  it("keeps greys neutral and rising from black to SDR white at 1,000 cd/m²", () => {
    expect(HDR_PEAK).toBe(10);
    expect(tonemapRgb(0, 0, 0, dynamic)).toEqual([0, 0, 0]);
    const peakSignal = dynamic === "pq" ? PQ_1000 : 1;
    let previous = 0;
    for (let i = 1; i <= 100; i++) {
      const signal = peakSignal * (i / 100);
      const [r, g, b] = tonemapRgb(signal, signal, signal, dynamic);
      expect(g).toBeCloseTo(r, 9);
      expect(b).toBeCloseTo(r, 9);
      expect(r).toBeGreaterThan(previous);
      previous = r;
    }
    expect(previous).toBeCloseTo(1, 9);
  });

  it("keeps saturated colours and highlights in range", () => {
    for (const [r, g, b] of [[0, 1, 0], [1, 0, 0.8], [1, 1, 1]] as const) {
      for (const channel of tonemapRgb(r, g, b, dynamic)) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(1);
      }
    }
  });

  it("brightens midtones for a lower peak", () => {
    const [middle] = tonemapRgb(0.5, 0.5, 0.5, dynamic);
    expect(tonemapRgb(0.5, 0.5, 0.5, dynamic, { peak: 5 })[0]).toBeGreaterThan(middle);
  });

  it("maps every colour including transparent pixels, preserving alpha and the source", () => {
    const source = new Uint8ClampedArray([128, 120, 110, 0, 64, 135, 94, 128, 255, 130, 200, 255]);
    const original = source.slice();
    const result = tonemapFrame(source, dynamic);
    expect([...result]).toEqual(dynamic === "pq"
      ? [148, 117, 95, 0, 0, 160, 48, 128, 255, 0, 255, 255]
      : [108, 96, 87, 0, 0, 114, 70, 128, 255, 0, 197, 255]);
    const brighter = tonemapFrame(source, dynamic, { peak: 5 });
    expect(brighter[0]).toBe(dynamic === "pq" ? 165 : 121);
    expect(source).toEqual(original);
  });
});

it("rejects incomplete pixels even for an SDR copy", () => {
  for (const dynamic of ["sdr", "pq", "hlg"] as const) {
    expect(() => tonemapFrame(new Uint8ClampedArray(5), dynamic)).toThrow("HDR_TONEMAP_INCOMPLETE_RGBA");
  }
});
