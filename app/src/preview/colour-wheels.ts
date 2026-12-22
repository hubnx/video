/** Primary colour controls, their shader uniforms and a reference calculation on normalised RGB. */
export type Rgb = [number, number, number];

/** The puck moves on the unit disc. The master slider moves all three channels together. */
export interface ColourWheel {
  x: number;
  y: number;
  master: number;
}

/** Exposure runs from -4 to +4 stops. All other sliders run from -1 to +1. */
export interface ColourGrade {
  lift: ColourWheel;
  gamma: ColourWheel;
  gain: ColourWheel;
  exposure: number;
  contrast: number;
  saturation: number;
  temperature: number;
  tint: number;
}

export const NEUTRAL_WHEEL: ColourWheel = { x: 0, y: 0, master: 0 };

export const NEUTRAL_GRADE: ColourGrade = {
  lift: { ...NEUTRAL_WHEEL },
  gamma: { ...NEUTRAL_WHEEL },
  gain: { ...NEUTRAL_WHEEL },
  exposure: 0,
  contrast: 0,
  saturation: 0,
  temperature: 0,
  tint: 0,
};

export interface GradeParameters {
  liftRgb: Rgb;
  gammaPower: Rgb;
  gainRgb: Rgb;
  whiteBalance: Rgb;
  contrastFactor: number;
  saturationFactor: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function wheelOffsetRgb({ x, y, master }: ColourWheel): Rgb {
  const radius = Math.hypot(x, y);
  if (radius > 1) {
    x /= radius;
    y /= radius;
  }
  // Project onto three axes 120 degrees apart so the puck alone adds zero to the channel sum.
  const vertical = (Math.sqrt(3) / 2) * y;
  const level = clamp(master, -1, 1) * 0.5;
  return [x * 0.5 + level, (-0.5 * x + vertical) * 0.5 + level, (-0.5 * x - vertical) * 0.5 + level];
}

function mapRgb([r, g, b]: Rgb, transform: (channel: number) => number): Rgb {
  return [transform(r), transform(g), transform(b)];
}

export function resolveGrade(grade: ColourGrade): GradeParameters {
  const exposureScale = 2 ** clamp(grade.exposure, -4, 4);
  const temp = clamp(grade.temperature, -1, 1) * 0.2;
  const tint = clamp(grade.tint, -1, 1) * 0.2;
  return {
    liftRgb: wheelOffsetRgb(grade.lift),
    gammaPower: mapRgb(wheelOffsetRgb(grade.gamma), offset => 2 ** -offset),
    gainRgb: mapRgb(wheelOffsetRgb(grade.gain), offset => Math.max(0, 1 + offset) * exposureScale),
    whiteBalance: [1 + temp + tint * 0.5, 1 - tint, 1 - temp + tint * 0.5],
    contrastFactor: 1 + clamp(grade.contrast, -1, 1),
    saturationFactor: 1 + clamp(grade.saturation, -1, 1),
  };
}

function scaleAround(value: number, pivot: number, factor: number): number {
  return clamp(pivot + (value - pivot) * factor, 0, 1);
}

function gradeChannel(value: number, i: 0 | 1 | 2, params: GradeParameters): number {
  const balanced = value * params.whiteBalance[i];
  const adjusted = clamp(balanced * params.gainRgb[i] + params.liftRgb[i] * (1 - balanced), 0, 1);
  const gamma = adjusted ** params.gammaPower[i];
  // Skip neutral contrast and saturation to avoid rounding when subtracting and adding back the pivot.
  if (params.contrastFactor === 1) return gamma;
  return scaleAround(gamma, 0.5, params.contrastFactor);
}

export function gradeRgb(r: number, g: number, b: number, params: GradeParameters): Rgb {
  r = gradeChannel(r, 0, params);
  g = gradeChannel(g, 1, params);
  b = gradeChannel(b, 2, params);
  const saturation = params.saturationFactor;
  if (saturation === 1) return [r, g, b];
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return [scaleAround(r, luma, saturation), scaleAround(g, luma, saturation), scaleAround(b, luma, saturation)];
}

export function applyColourGrade(rgba: Uint8ClampedArray, grade: ColourGrade): Uint8ClampedArray {
  if (rgba.length % 4 !== 0) throw new RangeError("COLOUR_GRADE_INCOMPLETE_PIXEL");
  const params = resolveGrade(grade);
  const result = new Uint8ClampedArray(rgba.length);
  for (let i = 0; i < rgba.length; i += 4) {
    const [r, g, b] = gradeRgb(rgba[i]! / 255, rgba[i + 1]! / 255, rgba[i + 2]! / 255, params);
    result[i] = r * 255;
    result[i + 1] = g * 255;
    result[i + 2] = b * 255;
    result[i + 3] = rgba[i + 3]!;
  }
  return result;
}
