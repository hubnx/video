/**
 * Forward and inverse picture transforms (src/preview/picture-transform.ts): corners, uniform scaling, clockwise and
 * counter-clockwise rotation, canvas-pixel offsets, and round trips on wide and tall fitted rectangles.
 */
import { describe, expect, it } from "vitest";
import {
  IDENTITY_PICTURE_TRANSFORM,
  pictureTransform,
  type FittedRectangle,
  type PictureTransformSettings,
  type Point,
} from "../src/preview/picture-transform.ts";

function expectPointCloseTo(actual: Point, expected: Point, digits = 10): void {
  expect(actual.x).toBeCloseTo(expected.x, digits);
  expect(actual.y).toBeCloseTo(expected.y, digits);
}

describe("picture transform", () => {
  const box: FittedRectangle = { left: 20, top: 10, width: 200, height: 100 };

  it("leaves the fitted rectangle in place for the identity transform", () => {
    const transform = pictureTransform(box, IDENTITY_PICTURE_TRANSFORM);
    expectPointCloseTo(transform.toCanvas({ x: 0, y: 0 }), { x: 20, y: 10 });
    expectPointCloseTo(transform.toCanvas({ x: 200, y: 0 }), { x: 220, y: 10 });
    expectPointCloseTo(transform.toCanvas({ x: 200, y: 100 }), { x: 220, y: 110 });
    expectPointCloseTo(transform.toCanvas({ x: 0, y: 100 }), { x: 20, y: 110 });
    expectPointCloseTo(transform.toCanvas({ x: 100, y: 50 }), { x: 120, y: 60 });
    expectPointCloseTo(transform.toPicture({ x: 20, y: 10 }), { x: 0, y: 0 });
    expectPointCloseTo(transform.toPicture({ x: 220, y: 110 }), { x: 200, y: 100 });
  });

  it("scales uniformly about the picture's fixed centre and allows corners off the canvas", () => {
    const transform = pictureTransform(box, { offsetX: 0, offsetY: 0, scale: 2, rotationDegrees: 0 });
    expectPointCloseTo(transform.toCanvas({ x: 100, y: 50 }), { x: 120, y: 60 });
    expectPointCloseTo(transform.toCanvas({ x: 0, y: 0 }), { x: -80, y: -40 });
    expectPointCloseTo(transform.toCanvas({ x: 200, y: 0 }), { x: 320, y: -40 });
    expectPointCloseTo(transform.toCanvas({ x: 200, y: 100 }), { x: 320, y: 160 });
    expectPointCloseTo(transform.toCanvas({ x: 0, y: 100 }), { x: -80, y: 160 });
  });

  it("scales and rotates clockwise about the centre, then applies the canvas-pixel offset", () => {
    const transform = pictureTransform(box, { offsetX: 5, offsetY: -3, scale: 2, rotationDegrees: 90 });
    expectPointCloseTo(transform.toCanvas({ x: 200, y: 50 }), { x: 125, y: 257 });
    expectPointCloseTo(transform.toCanvas({ x: 100, y: 50 }), { x: 125, y: 57 });
    expectPointCloseTo(transform.toCanvas({ x: 0, y: 0 }), { x: 225, y: -143 });
    expectPointCloseTo(transform.toPicture({ x: 125, y: 257 }), { x: 200, y: 50 });
  });

  it("moves ten canvas pixels for a ten-pixel offset regardless of scale or rotation", () => {
    const base: PictureTransformSettings = { offsetX: 12, offsetY: -8, scale: 2.5, rotationDegrees: 37 };
    const start = pictureTransform(box, base);
    const shifted = pictureTransform(box, { ...base, offsetX: base.offsetX + 10, offsetY: base.offsetY + 10 });
    for (const point of [{ x: 0, y: 0 }, { x: 100, y: 50 }, { x: 200, y: 100 }]) {
      const before = start.toCanvas(point);
      const after = shifted.toCanvas(point);
      expectPointCloseTo(after, { x: before.x + 10, y: before.y + 10 });
    }
  });

  it("rotates counter-clockwise for negative degrees", () => {
    const quarterTurnBack = pictureTransform(box, { offsetX: 0, offsetY: 0, scale: 1, rotationDegrees: -90 });
    expectPointCloseTo(quarterTurnBack.toCanvas({ x: 200, y: 50 }), { x: 120, y: -40 });
    expectPointCloseTo(quarterTurnBack.toCanvas({ x: 100, y: 0 }), { x: 70, y: 60 });

    const eighthTurnBack = pictureTransform(box, { offsetX: 0, offsetY: 0, scale: 1, rotationDegrees: -45 });
    expectPointCloseTo(eighthTurnBack.toCanvas({ x: 100 + 10 * Math.SQRT2, y: 50 }), { x: 130, y: 50 });
  });

  it("keeps fractional coordinates under a fractional scale in both directions", () => {
    const fitted: FittedRectangle = { left: 40, top: 20, width: 200, height: 100 };
    const transform = pictureTransform(fitted, { offsetX: 0, offsetY: 0, scale: 0.25, rotationDegrees: 0 });
    expectPointCloseTo(transform.toCanvas({ x: 0, y: 0 }), { x: 115, y: 57.5 });
    expectPointCloseTo(transform.toCanvas({ x: 200, y: 100 }), { x: 165, y: 82.5 });
    expectPointCloseTo(transform.toPicture({ x: 140.375, y: 70.625 }), { x: 101.5, y: 52.5 });
  });

  it.each<{ label: string; fitted: FittedRectangle; settings: PictureTransformSettings }>([
    {
      label: "wide fitted rectangle",
      fitted: { left: 16, top: 45, width: 320, height: 180 },
      settings: { offsetX: -33.5, offsetY: 18.25, scale: 1.35, rotationDegrees: -27.5 },
    },
    {
      label: "tall fitted rectangle",
      fitted: { left: 110, top: 12, width: 90, height: 160 },
      settings: { offsetX: 42.75, offsetY: -19.5, scale: 0.65, rotationDegrees: 143 },
    },
  ])("round-trips interior, corner, fractional and outside points on a $label", ({ fitted, settings }) => {
    const transform = pictureTransform(fitted, settings);
    const localPoints: Point[] = [
      { x: 0, y: 0 },
      { x: fitted.width, y: 0 },
      { x: fitted.width, y: fitted.height },
      { x: 0, y: fitted.height },
      { x: fitted.width / 2, y: fitted.height / 2 },
      { x: 37.25, y: 61.75 },
      { x: -45.5, y: -12.25 },
      { x: fitted.width + 80.4, y: fitted.height + 33.6 },
    ];
    for (const point of localPoints) {
      expectPointCloseTo(transform.toPicture(transform.toCanvas(point)), point);
    }

    const canvasPoints: Point[] = [
      { x: -25.25, y: 512.75 },
      { x: fitted.left + 13.125, y: fitted.top + 27.625 },
      { x: fitted.left + fitted.width + 120.5, y: -64.5 },
    ];
    for (const point of canvasPoints) {
      expectPointCloseTo(transform.toCanvas(transform.toPicture(point)), point);
    }
  });

  it("refuses a non-positive or non-finite scale instead of producing NaN on inverse", () => {
    for (const scale of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => pictureTransform(box, { offsetX: 0, offsetY: 0, scale, rotationDegrees: 0 })).toThrow(
        "PICTURE_TRANSFORM_NONPOSITIVE_SCALE",
      );
    }
  });
});
