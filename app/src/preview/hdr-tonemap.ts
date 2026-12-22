/**
 * CPU reference for the compositor's HDR shader. Like pictureFilters in electron/ffmpeg-jobs.ts, it goes through
 * linear light, BT.709 primaries, Hable's curve and the BT.709 transfer. A pixel match with the edit copy isn't
 * guaranteed. FFmpeg chooses its own peak and we haven't checked how zscale scales HLG with npl=100.
 * Compare one frame with the FFmpeg copy when reviewing the shader.
 *
 * Signals run from 0 to 1. One unit of linear light is 100 cd/m² (SDR white).
 */
import type { Dynamic } from "../shared/media.ts";

type Rgb = [number, number, number];
type TonemapOptions = { peak?: number };

/** Our default maps a 1,000 cd/m² master's peak to SDR white. */
export const HDR_PEAK = 10;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function pqToLinear(signal: number): number {
  const m1 = 0.1593017578125;
  const m2 = 78.84375;
  const c1 = 0.8359375;
  const c2 = 18.8515625;
  const c3 = 18.6875;
  const p = clamp01(signal) ** (1 / m2);
  return 100 * (Math.max(p - c1, 0) / (c2 - c3 * p)) ** (1 / m1);
}

const HLG_A = 0.17883277;
const HLG_B = 1 - 4 * HLG_A;
const HLG_C = 0.5 - HLG_A * Math.log(4 * HLG_A);

function hlgToScene(signal: number): number {
  const e = clamp01(signal);
  return e <= 0.5 ? e * e / 3 : (Math.exp((e - HLG_C) / HLG_A) + HLG_B) / 12;
}

/** The BT.2100 reference display uses the whole pixel's scene luminance to scale all three channels together. */
export function hlgToLinearRgb(r: number, g: number, b: number): Rgb {
  const red = hlgToScene(r);
  const green = hlgToScene(g);
  const blue = hlgToScene(b);
  const luminance = 0.2627 * red + 0.6780 * green + 0.0593 * blue;
  const scale = 10 * luminance ** 0.2;
  return [scale * red, scale * green, scale * blue];
}

export function bt2020ToBt709(r: number, g: number, b: number): Rgb {
  // Keep neutrals exact. The rounded green row sums to 1.000001.
  if (r === g && g === b) {
    const grey = Math.max(0, r);
    return [grey, grey, grey];
  }
  return [
    Math.max(0, 1.660491 * r - 0.587641 * g - 0.072850 * b),
    Math.max(0, -0.124550 * r + 1.132900 * g - 0.008349 * b),
    Math.max(0, -0.018151 * r - 0.100579 * g + 1.118730 * b),
  ];
}

export function hable(x: number): number {
  return (x * (0.15 * x + 0.10 * 0.50) + 0.20 * 0.02) / (x * (0.15 * x + 0.50) + 0.20 * 0.30) - 0.02 / 0.30;
}

function hableCurve(peak: number) {
  const white = hable(peak);
  return (x: number) => clamp01(hable(x) / white);
}

export function hableToneMap(x: number, peak = HDR_PEAK): number {
  return hableCurve(peak)(x);
}

export function linearToBt709(linear: number): number {
  return clamp01(linear < 0.018 ? 4.5 * linear : 1.099 * linear ** 0.45 - 0.099);
}

/** Choose the input transfer and work out the curve's white point once per frame. */
function toneMapper(dynamic: Dynamic, options?: TonemapOptions) {
  if (dynamic === "sdr") return (r: number, g: number, b: number): Rgb => [clamp01(r), clamp01(g), clamp01(b)];

  const decode = dynamic === "hlg" ? hlgToLinearRgb : (r: number, g: number, b: number): Rgb =>
    [pqToLinear(r), pqToLinear(g), pqToLinear(b)];
  const curve = hableCurve(options?.peak ?? HDR_PEAK);
  const encode = (linear: number) => linearToBt709(curve(linear));
  return (r: number, g: number, b: number): Rgb => {
    const [red, green, blue] = bt2020ToBt709(...decode(r, g, b));
    return [encode(red), encode(green), encode(blue)];
  };
}

export function tonemapRgb(r: number, g: number, b: number, dynamic: Dynamic, options?: TonemapOptions): Rgb {
  return toneMapper(dynamic, options)(r, g, b);
}

export function tonemapFrame(source: Uint8ClampedArray, dynamic: Dynamic, options?: TonemapOptions): Uint8ClampedArray {
  if (source.length % 4 !== 0) throw new RangeError("HDR_TONEMAP_INCOMPLETE_RGBA");
  const result = source.slice();
  if (dynamic === "sdr") return result;

  const map = toneMapper(dynamic, options);
  for (let i = 0; i < source.length; i += 4) {
    const [r, g, b] = map(source[i]! / 255, source[i + 1]! / 255, source[i + 2]! / 255);
    result[i] = r * 255;
    result[i + 1] = g * 255;
    result[i + 2] = b * 255;
  }
  return result;
}
