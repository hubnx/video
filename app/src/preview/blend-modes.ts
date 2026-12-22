/** Reference math for stacked pictures. Unlike the WebGL compositor's textures, these colours use straight alpha. */
export const BLEND_MODES = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "add", "difference"] as const;
export type BlendMode = (typeof BLEND_MODES)[number];

/** Red, green, blue and alpha, each from 0 to 1. */
export type Rgba = [number, number, number, number];

export function blendChannel(mode: BlendMode, base: number, top: number): number {
  switch (mode) {
    case "normal": return top;
    case "multiply": return base * top;
    case "screen": return 1 - (1 - base) * (1 - top);
    case "overlay": return base < 0.5 ? 2 * base * top : 1 - 2 * (1 - base) * (1 - top);
    case "darken": return Math.min(base, top);
    case "lighten": return Math.max(base, top);
    case "add": return Math.min(1, base + top);
    case "difference": return Math.abs(base - top);
  }
}

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function compositePixel(base: Readonly<Rgba>, top: Readonly<Rgba>, mode: BlendMode, opacity = 1): Rgba {
  const baseAlpha = clampUnit(base[3]);
  const topAlpha = clampUnit(top[3]) * clampUnit(opacity);
  const visibleBase = baseAlpha * (1 - topAlpha);
  const outputAlpha = topAlpha + visibleBase;
  if (outputAlpha === 0) return [0, 0, 0, 0];

  // With only one visible colour, multiplying then dividing by its alpha can introduce rounding error.
  if (topAlpha === 0 || baseAlpha === 0) {
    const visible = topAlpha === 0 ? base : top;
    return [clampUnit(visible[0]), clampUnit(visible[1]), clampUnit(visible[2]), outputAlpha];
  }

  // W3C source-over applies the blend mode only where both pictures cover the pixel.
  const output: Rgba = [0, 0, 0, outputAlpha];
  for (let i = 0; i < 3; i++) {
    const below = base[i]!;
    const above = top[i]!;
    const blended = (1 - baseAlpha) * above + baseAlpha * blendChannel(mode, below, above);
    output[i] = clampUnit((visibleBase * below + topAlpha * blended) / outputAlpha);
  }
  return output;
}

export function compositeFrame(
  base: Uint8ClampedArray,
  top: Uint8ClampedArray,
  mode: BlendMode,
  opacity = 1,
): Uint8ClampedArray {
  if (base.length !== top.length || base.length % 4 !== 0) throw new RangeError("BLEND_FRAME_LENGTH");

  const output = new Uint8ClampedArray(base.length);
  const basePixel: Rgba = [0, 0, 0, 0];
  const topPixel: Rgba = [0, 0, 0, 0];
  for (let offset = 0; offset < base.length; offset += 4) {
    for (let i = 0; i < 4; i++) {
      basePixel[i] = base[offset + i]! / 255;
      topPixel[i] = top[offset + i]! / 255;
    }
    const pixel = compositePixel(basePixel, topPixel, mode, opacity);
    for (let i = 0; i < 4; i++) output[offset + i] = Math.round(pixel[i]! * 255);
  }
  return output;
}
