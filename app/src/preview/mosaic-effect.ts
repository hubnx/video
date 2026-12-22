/**
 * Pixelate an upright picture in packed, straight-alpha RGBA, top row first.
 * Width, height and block side are positive whole numbers of pixels.
 */
export function mosaicEffect(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  blockSide: number,
): Uint8ClampedArray {
  // A one-pixel grid preserves even the hidden colour of fully transparent pixels.
  if (blockSide === 1) return pixels.slice();

  const result = new Uint8ClampedArray(pixels.length);
  for (let top = 0; top < height; top += blockSide) {
    const bottom = Math.min(top + blockSide, height);
    for (let left = 0; left < width; left += blockSide) {
      const right = Math.min(left + blockSide, width);
      let totalAlpha = 0;
      let weightedRed = 0;
      let weightedGreen = 0;
      let weightedBlue = 0;
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          const offset = (y * width + x) * 4;
          const alpha = pixels[offset + 3]!;
          totalAlpha += alpha;
          weightedRed += pixels[offset]! * alpha;
          weightedGreen += pixels[offset + 1]! * alpha;
          weightedBlue += pixels[offset + 2]! * alpha;
        }
      }

      const count = (right - left) * (bottom - top);
      const alpha = Math.round(totalAlpha / count);
      if (alpha === 0) continue; // The fresh array is already transparent black.

      const red = Math.round(weightedRed / totalAlpha);
      const green = Math.round(weightedGreen / totalAlpha);
      const blue = Math.round(weightedBlue / totalAlpha);
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          const offset = (y * width + x) * 4;
          result[offset] = red;
          result[offset + 1] = green;
          result[offset + 2] = blue;
          result[offset + 3] = alpha;
        }
      }
    }
  }
  return result;
}
