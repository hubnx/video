/**
 * Refines an 8-bit segmentation matte (choke, feather, invert) and composites a straight-alpha RGBA foreground over a
 * transparent, solid, or frame background. Pure: preview and export call this once a matte model supplies alpha masks.
 */

/** Refinement steps applied to a matte in order: choke, feather, then invert. */
export interface RefineMatteOptions {
  /** Whole pixels to shrink (negative) or grow (positive) the matte. Default 0. */
  readonly choke?: number;
  /** Whole-pixel radius of the separable box blur. Default 0. */
  readonly feather?: number;
  /** Flip each matte value to 255 − value after choke and feather. Default false. */
  readonly invert?: boolean;
}

/** Background placed behind the cut-out foreground. */
export type MatteBackground =
  | { readonly kind: "transparent" }
  | { readonly kind: "solid"; readonly r: number; readonly g: number; readonly b: number; readonly a?: number }
  | { readonly kind: "frame"; readonly data: Uint8ClampedArray };

/** Options for compositing a foreground frame through an optionally refined matte over a background. */
export interface CompositeWithMatteOptions extends RefineMatteOptions {
  readonly background: MatteBackground;
}

function assertDimensions(width: number, height: number): number {
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new Error("MATTE_INVALID_DIMENSIONS");
  }
  return width * height;
}

function clampByte(value: number): number {
  return Math.min(255, Math.max(0, value));
}

function resolveRefinement(options?: RefineMatteOptions): { choke: number; feather: number; invert: boolean } {
  return {
    choke: Math.round(options?.choke ?? 0),
    feather: Math.max(0, Math.round(options?.feather ?? 0)),
    invert: options?.invert ?? false,
  };
}

/** Sliding-window min ("shrink") or max ("grow") along one strided line, clipped to the frame's edge. */
function slideExtrema(
  source: Uint8Array | Uint8ClampedArray,
  target: Uint8ClampedArray,
  start: number,
  stride: number,
  length: number,
  radius: number,
  direction: "shrink" | "grow",
  deque: Int32Array,
): void {
  // Monotonic deque keeps candidate indices in order so each pixel enters and leaves once, independent of radius.
  let head = 0;
  let tail = 0;
  let right = 0;
  for (let index = 0; index < length; index++) {
    const windowRight = Math.min(length - 1, index + radius);
    while (right <= windowRight) {
      const incoming = source[start + right * stride]!;
      while (tail > head) {
        const backValue = source[start + deque[tail - 1]! * stride]!;
        if (direction === "grow" ? backValue <= incoming : backValue >= incoming) {
          tail--;
        } else {
          break;
        }
      }
      deque[tail++] = right;
      right++;
    }
    if (deque[head]! < index - radius) {
      head++;
    }
    target[start + index * stride] = source[start + deque[head]! * stride]!;
  }
}

/** 1D box blur along one strided line using an integer running sum over pixels inside the frame. */
function blurLine(
  source: Uint8Array | Uint8ClampedArray,
  target: Uint8ClampedArray,
  start: number,
  stride: number,
  length: number,
  radius: number,
): void {
  const initialRight = Math.min(length - 1, radius);
  let sum = 0;
  for (let index = 0; index <= initialRight; index++) {
    sum += source[start + index * stride]!;
  }
  let left = 0;
  let right = initialRight;
  for (let index = 0; index < length; index++) {
    const nextRight = Math.min(length - 1, index + radius);
    if (nextRight > right) {
      right = nextRight;
      sum += source[start + right * stride]!;
    }
    const nextLeft = Math.max(0, index - radius);
    if (nextLeft > left) {
      sum -= source[start + left * stride]!;
      left = nextLeft;
    }
    target[start + index * stride] = Math.round(sum / (right - left + 1));
  }
}

/** Refines an 8-bit alpha matte (choke, then feather, then invert) into a new array without changing the input. */
export function refineMatte(
  matte: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  options?: RefineMatteOptions,
): Uint8ClampedArray {
  const pixelCount = assertDimensions(width, height);
  if (matte.length !== pixelCount) {
    throw new Error("MATTE_LENGTH_MISMATCH");
  }

  const { choke, feather, invert } = resolveRefinement(options);

  if (choke === 0 && feather === 0 && !invert) {
    return new Uint8ClampedArray(matte);
  }

  let current: Uint8Array | Uint8ClampedArray = matte;
  let middle: Uint8ClampedArray | null = null;
  let output: Uint8ClampedArray | null = null;

  if (choke !== 0) {
    middle = new Uint8ClampedArray(pixelCount);
    output = new Uint8ClampedArray(pixelCount);
    const radius = Math.abs(choke);
    const direction = choke > 0 ? "grow" : "shrink";
    const deque = new Int32Array(Math.max(width, height));
    for (let y = 0; y < height; y++) {
      slideExtrema(current, middle, y * width, 1, width, radius, direction, deque);
    }
    for (let x = 0; x < width; x++) {
      slideExtrema(middle, output, x, width, height, radius, direction, deque);
    }
    current = output;
  }

  if (feather > 0) {
    middle ??= new Uint8ClampedArray(pixelCount);
    output ??= new Uint8ClampedArray(pixelCount);
    for (let y = 0; y < height; y++) {
      blurLine(current, middle, y * width, 1, width, feather);
    }
    for (let x = 0; x < width; x++) {
      blurLine(middle, output, x, width, height, feather);
    }
    current = output;
  }

  if (invert) {
    output ??= new Uint8ClampedArray(pixelCount);
    for (let index = 0; index < pixelCount; index++) {
      output[index] = 255 - current[index]!;
    }
    return output;
  }

  return output!;
}

/**
 * Composites a straight-alpha RGBA foreground over a transparent, solid, or frame background using an 8-bit matte
 * (refined first when choke, feather, or invert are set). Returns a new RGBA buffer and leaves all inputs unchanged.
 */
export function compositeWithMatte(
  foreground: Uint8Array | Uint8ClampedArray,
  matte: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  options: CompositeWithMatteOptions,
): Uint8ClampedArray {
  const pixelCount = assertDimensions(width, height);
  const rgbaLength = pixelCount * 4;
  if (matte.length !== pixelCount) {
    throw new Error("MATTE_LENGTH_MISMATCH");
  }
  if (foreground.length !== rgbaLength) {
    throw new Error("MATTE_FOREGROUND_LENGTH_MISMATCH");
  }
  const { background } = options;
  if (background.kind === "frame" && background.data.length !== rgbaLength) {
    throw new Error("MATTE_BACKGROUND_LENGTH_MISMATCH");
  }

  const { choke, feather, invert } = resolveRefinement(options);
  const effectiveMatte =
    choke !== 0 || feather > 0 || invert ? refineMatte(matte, width, height, options) : matte;

  const output = new Uint8ClampedArray(rgbaLength);
  const solidR = background.kind === "solid" ? clampByte(background.r) : 0;
  const solidG = background.kind === "solid" ? clampByte(background.g) : 0;
  const solidB = background.kind === "solid" ? clampByte(background.b) : 0;
  const solidAlpha = background.kind === "solid" ? clampByte(background.a ?? 255) / 255 : 0;
  const frameData = background.kind === "frame" ? background.data : null;

  for (let index = 0; index < pixelCount; index++) {
    const offset = index * 4;
    const sourceAlpha = (foreground[offset + 3]! * effectiveMatte[index]!) / 65025;

    let backgroundR = solidR;
    let backgroundG = solidG;
    let backgroundB = solidB;
    let backgroundAlpha = solidAlpha;
    if (frameData !== null) {
      backgroundR = frameData[offset]!;
      backgroundG = frameData[offset + 1]!;
      backgroundB = frameData[offset + 2]!;
      backgroundAlpha = frameData[offset + 3]! / 255;
    }

    const backgroundWeight = backgroundAlpha * (1 - sourceAlpha);
    const outAlpha = sourceAlpha + backgroundWeight;
    if (outAlpha === 0) {
      continue;
    }

    output[offset] = (foreground[offset]! * sourceAlpha + backgroundR * backgroundWeight) / outAlpha;
    output[offset + 1] = (foreground[offset + 1]! * sourceAlpha + backgroundG * backgroundWeight) / outAlpha;
    output[offset + 2] = (foreground[offset + 2]! * sourceAlpha + backgroundB * backgroundWeight) / outAlpha;
    output[offset + 3] = outAlpha * 255;
  }

  return output;
}
