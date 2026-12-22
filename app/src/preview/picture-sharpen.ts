/** Per-clip unsharp mask on BT.709 luminance. */
export interface SharpenSettings {
  /** Strength from 0 (off) to 3. */
  readonly amount: number;
  /** Gaussian sigma in pixels. Zero leaves the picture alone. */
  readonly radius: number;
  /** Ignore luminance differences up to this many 8-bit levels. */
  readonly threshold: number;
}

export const DEFAULT_SHARPEN: SharpenSettings = { amount: 0, radius: 1.5, threshold: 0 };

/** Sample three standard deviations either side of the centre, with unit total weight. */
export function gaussianKernel1d(radius: number): number[] {
  if (radius <= 0) return [1];
  const reach = Math.ceil(3 * radius);
  const weights = Array.from({ length: 2 * reach + 1 }, (_, index) => {
    const distance = (index - reach) / radius;
    return Math.exp(-0.5 * distance * distance);
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map(weight => weight / total);
}

/** Returns a fresh RGBA frame. The same change in all three channels keeps colour differences until clipping. */
export function sharpenFrame(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  settings: SharpenSettings,
): Uint8ClampedArray {
  if (width <= 0 || height <= 0) throw new Error("PICTURE_SHARPEN_NONPOSITIVE_DIMENSIONS");
  const pixels = width * height;
  if (source.length !== pixels * 4) throw new Error("PICTURE_SHARPEN_RGBA_LENGTH_MISMATCH");

  const output = source.slice();
  if (settings.amount <= 0 || settings.radius <= 0) return output;
  const amount = Math.min(3, settings.amount);
  const threshold = Math.max(0, Math.min(255, settings.threshold));
  const kernel = gaussianKernel1d(settings.radius);
  const reach = (kernel.length - 1) / 2;

  const luminance = new Float32Array(pixels);
  for (let pixel = 0; pixel < pixels; pixel++) {
    const offset = pixel * 4;
    luminance[pixel] = 0.2126 * source[offset]! + 0.7152 * source[offset + 1]! + 0.0722 * source[offset + 2]!;
  }

  const horizontal = new Float32Array(pixels);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let k = 0; k < kernel.length; k++) {
        const column = Math.max(0, Math.min(width - 1, x + k - reach));
        sum += kernel[k]! * luminance[row + column]!;
      }
      horizontal[row + x] = sum;
    }
  }

  // Apply the mask during the vertical pass to avoid a third frame-sized float buffer.
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let blurred = 0;
      for (let k = 0; k < kernel.length; k++) {
        const sampleRow = Math.max(0, Math.min(height - 1, y + k - reach));
        blurred += kernel[k]! * horizontal[sampleRow * width + x]!;
      }
      const pixel = row + x;
      const difference = luminance[pixel]! - blurred;
      if (Math.abs(difference) <= threshold) continue;

      const delta = Math.round(difference * amount);
      const offset = pixel * 4;
      output[offset] = source[offset]! + delta;
      output[offset + 1] = source[offset + 1]! + delta;
      output[offset + 2] = source[offset + 2]! + delta;
    }
  }
  return output;
}
