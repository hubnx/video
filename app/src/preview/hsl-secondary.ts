/** Per-colour correction in HSL. Each pixel chooses its bands from its original hue, before any shift. */
export const HSL_BANDS = ["red", "orange", "yellow", "green", "cyan", "blue", "purple", "magenta"] as const;
export type HslBand = (typeof HSL_BANDS)[number];

export interface HslBandAdjustment {
  hueDegrees: number;
  saturation: number;
  lightness: number;
}

export type HslAdjustments = Partial<Record<HslBand, Partial<HslBandAdjustment>>>;
export const NEUTRAL_HSL_BAND: HslBandAdjustment = { hueDegrees: 0, saturation: 0, lightness: 0 };

// In band order, with red repeated to close the last interval.
const centres = [0, 30, 60, 120, 180, 240, 285, 330, 360];

function wrapHue(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

// The cosine has zero slope at both centres. Keep just the two contributing bands in the frame loop.
function neighbours(h: number) {
  let left = 0;
  while (h >= centres[left + 1]!) left++;
  const start = centres[left]!;
  const t = (h - start) / (centres[left + 1]! - start);
  return { left, right: (left + 1) % HSL_BANDS.length, rightWeight: 0.5 * (1 - Math.cos(Math.PI * t)) };
}

export function bandWeights(hueDegrees: number): Record<HslBand, number> {
  const { left, right, rightWeight } = neighbours(wrapHue(hueDegrees));
  const weights = { red: 0, orange: 0, yellow: 0, green: 0, cyan: 0, blue: 0, purple: 0, magenta: 0 };
  weights[HSL_BANDS[left]!] = 1 - rightWeight;
  weights[HSL_BANDS[right]!] = rightWeight;
  return weights;
}

type Rgb = [number, number, number];

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const high = Math.max(r, g, b);
  const low = Math.min(r, g, b);
  const range = high - low;
  const sum = high + low;
  const l = sum / (2 * 255);
  if (range === 0) return { h: 0, s: 0, l };

  // Keep the saturation ratio in byte units so fully saturated colours stay at exactly one.
  const s = range / Math.min(sum, 2 * 255 - sum);
  let sector: number;
  if (high === r) sector = (g - b) / range;
  else if (high === g) sector = 2 + (b - r) / range;
  else sector = 4 + (r - g) / range;
  return { h: wrapHue(60 * sector), s, l };
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  const sector = wrapHue(h) / 60;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const minimum = l - chroma / 2;
  const middle = chroma * (1 - Math.abs((sector % 2) - 1));
  const low = Math.round(255 * clamp01(minimum));
  const mid = Math.round(255 * clamp01(minimum + middle));
  const high = Math.round(255 * clamp01(minimum + chroma));
  if (sector < 1) return [high, mid, low];
  if (sector < 2) return [mid, high, low];
  if (sector < 3) return [low, high, mid];
  if (sector < 4) return [low, mid, high];
  if (sector < 5) return [mid, low, high];
  return [high, low, mid];
}

function prepareBands(adjustments: HslAdjustments): HslBandAdjustment[] {
  return HSL_BANDS.map(band => {
    const { hueDegrees, saturation, lightness } = { ...NEUTRAL_HSL_BAND, ...adjustments[band] };
    return {
      hueDegrees: Math.max(-180, Math.min(180, hueDegrees)),
      saturation: Math.max(-1, Math.min(1, saturation)),
      lightness: Math.max(-1, Math.min(1, lightness)),
    };
  });
}

// Move a fraction of the remaining distance towards one or zero.
function adjust(value: number, amount: number): number {
  return clamp01(amount >= 0 ? value + (1 - value) * amount : value * (1 + amount));
}

function adjustPixel(r: number, g: number, b: number, bands: HslBandAdjustment[]): Rgb {
  const { h, s, l } = rgbToHsl(r, g, b);
  if (s === 0) return [r, g, b];

  const { left, right, rightWeight } = neighbours(h);
  const from = bands[left]!;
  const to = bands[right]!;
  const hue = from.hueDegrees + (to.hueDegrees - from.hueDegrees) * rightWeight;
  const saturation = from.saturation + (to.saturation - from.saturation) * rightWeight;
  const lightness = from.lightness + (to.lightness - from.lightness) * rightWeight;
  return hslToRgb(h + hue, adjust(s, saturation), adjust(l, lightness * 0.5));
}

export function applyHslToPixel(r: number, g: number, b: number, adjustments: HslAdjustments): Rgb {
  return adjustPixel(r, g, b, prepareBands(adjustments));
}

export function applyHslToFrame(source: Uint8ClampedArray, adjustments: HslAdjustments): Uint8ClampedArray {
  if (source.length % 4 !== 0) throw new RangeError("HSL_INCOMPLETE_RGBA_PIXEL");
  const result = source.slice();
  const bands = prepareBands(adjustments);
  if (bands.every(band => band.hueDegrees === 0 && band.saturation === 0 && band.lightness === 0)) return result;

  for (let i = 0; i < source.length; i += 4) {
    const [r, g, b] = adjustPixel(source[i]!, source[i + 1]!, source[i + 2]!, bands);
    result[i] = r;
    result[i + 1] = g;
    result[i + 2] = b;
  }
  return result;
}
