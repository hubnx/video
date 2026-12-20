/**
 * Maps points between a fitted picture's local pixels and the canvas after a user transform (offset, uniform scale and
 * clockwise rotation about the picture's centre), and back again for viewer handles and pointer drags. Pure.
 */

/** A point in canvas or picture pixels: x runs right, y runs down. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** The fitted upright picture's rectangle on the canvas before any user transform, in canvas pixels. */
export interface FittedRectangle {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** A clip's user transform on top of its fitted rectangle: canvas-pixel offset, positive uniform scale and clockwise rotation. */
export interface PictureTransformSettings {
  readonly offsetX: number;
  readonly offsetY: number;
  readonly scale: number;
  readonly rotationDegrees: number;
}

/** No move, no scale, no turn: the picture stays in its fitted rectangle. */
export const IDENTITY_PICTURE_TRANSFORM: PictureTransformSettings = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
  rotationDegrees: 0,
};

/** Prepared forward and inverse mappings for one fitted rectangle and user transform. */
export interface PictureTransform {
  /** Maps a point in the fitted picture's local pixels (top-left is zero) to canvas pixels. */
  toCanvas(point: Point): Point;
  /** Maps a canvas-pixel point (for example a viewer handle or pointer) back to the fitted picture's local pixels. */
  toPicture(point: Point): Point;
}

const RADIANS_PER_DEGREE = Math.PI / 180;

/** Prepares forward and inverse point mappings once so corners and viewer drags reuse the same coefficients. */
export function pictureTransform(
  fitted: FittedRectangle,
  settings: PictureTransformSettings = IDENTITY_PICTURE_TRANSFORM,
): PictureTransform {
  const { scale } = settings;
  if (!(scale > 0) || !Number.isFinite(scale)) {
    throw new Error("PICTURE_TRANSFORM_NONPOSITIVE_SCALE");
  }
  const localCentreX = fitted.width / 2;
  const localCentreY = fitted.height / 2;
  const canvasCentreX = fitted.left + localCentreX + settings.offsetX;
  const canvasCentreY = fitted.top + localCentreY + settings.offsetY;
  const radians = settings.rotationDegrees * RADIANS_PER_DEGREE;
  // Canvas coordinates run right and down, so a clockwise turn rotates +x towards +y.
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return {
    toCanvas(point: Point): Point {
      const dx = point.x - localCentreX;
      const dy = point.y - localCentreY;
      return {
        x: canvasCentreX + (cos * dx - sin * dy) * scale,
        y: canvasCentreY + (sin * dx + cos * dy) * scale,
      };
    },
    toPicture(point: Point): Point {
      const dx = point.x - canvasCentreX;
      const dy = point.y - canvasCentreY;
      return {
        x: localCentreX + (cos * dx + sin * dy) / scale,
        y: localCentreY + (cos * dy - sin * dx) / scale,
      };
    },
  };
}
