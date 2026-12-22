/**
 * General aspect-ratio crops (src/shorts/view.ts): largest rectangle of a target aspect inside an upright picture,
 * clamped to the picture on both axes, preserving exact fractions, matching `uprightSize` for rotated and non-square
 * clips, and shared with the 9:16 short wrappers.
 */
import { describe, expect, it } from "vitest";
import { WHOLE, type View } from "../src/preview/compositor.ts";
import { uprightSize, type VideoFacts } from "../src/shared/media.ts";
import { aspectCrop, SHORTS_SHAPE, shortsView, shortsWidth } from "../src/shorts/view.ts";

function videoFacts(overrides: Partial<VideoFacts>): VideoFacts {
  return {
    codec: "h264",
    width: 1920,
    height: 1080,
    pixelAspect: 1,
    rotation: 0,
    frameRate: 30,
    variableFrameRate: false,
    bitDepth: 8,
    dynamic: "sdr",
    ...overrides,
  };
}

function physicalRatio(pictureWidth: number, pictureHeight: number, view: View): number {
  return (pictureWidth * view.width) / (pictureHeight * view.height);
}

describe("aspectCrop", () => {
  it("centres a square inside 1920 × 1080 with exact fractions", () => {
    const view = aspectCrop(1920, 1080, 1);
    expect(view).toEqual({ left: 0.21875, top: 0, width: 0.5625, height: 1 });
    expect(aspectCrop(1920, 1080, 1, { x: 0.5, y: 0.5 })).toEqual(view);
    expect(physicalRatio(1920, 1080, view)).toBeCloseTo(1, 12);
  });

  it("clamps a wide picture's horizontal crop at both extremes and follows interior centres", () => {
    const leftEdge = aspectCrop(1920, 1080, 1, { x: 0, y: 0.2 });
    const farLeft = aspectCrop(1920, 1080, 1, { x: -0.5, y: 0.9 });
    expect(leftEdge).toEqual({ left: 0, top: 0, width: 0.5625, height: 1 });
    expect(farLeft).toEqual(leftEdge);

    const rightEdge = aspectCrop(1920, 1080, 1, { x: 1, y: 0.8 });
    const farRight = aspectCrop(1920, 1080, 1, { x: 1.5, y: 0.1 });
    expect(rightEdge).toEqual({ left: 1 - 0.5625, top: 0, width: 0.5625, height: 1 });
    expect(farRight).toEqual(rightEdge);

    const shifted = aspectCrop(1920, 1080, 1, { x: 0.65, y: 0.25 });
    expect(shifted.top).toBe(0);
    expect(shifted.height).toBe(1);
    expect(shifted.left + shifted.width / 2).toBeCloseTo(0.65, 12);
    expect(physicalRatio(1920, 1080, shifted)).toBeCloseTo(1, 12);
  });

  it("clamps a tall picture's vertical crop at both extremes and follows interior centres", () => {
    const topEdge = aspectCrop(1080, 1920, 1, { x: 0.2, y: 0 });
    const farTop = aspectCrop(1080, 1920, 1, { x: 0.8, y: -0.4 });
    expect(topEdge).toEqual({ left: 0, top: 0, width: 1, height: 0.5625 });
    expect(farTop).toEqual(topEdge);

    const bottomEdge = aspectCrop(1080, 1920, 1, { x: 0.9, y: 1 });
    const farBottom = aspectCrop(1080, 1920, 1, { x: 0.1, y: 1.6 });
    expect(bottomEdge).toEqual({ left: 0, top: 1 - 0.5625, width: 1, height: 0.5625 });
    expect(farBottom).toEqual(bottomEdge);

    const shifted = aspectCrop(1080, 1920, 16 / 9, { x: 0.3, y: 0.4 });
    expect(shifted.left).toBe(0);
    expect(shifted.width).toBe(1);
    expect(shifted.height).toBeCloseTo(0.31640625, 12);
    expect(shifted.top + shifted.height / 2).toBeCloseTo(0.4, 12);
    expect(physicalRatio(1080, 1920, shifted)).toBeCloseTo(16 / 9, 12);
  });

  it("returns the whole view when the picture already matches the target aspect", () => {
    expect(aspectCrop(1920, 1080, 16 / 9)).toEqual(WHOLE);
    expect(aspectCrop(1920, 1080, 16 / 9, { x: 0.1, y: 0.9 })).toEqual(WHOLE);
    expect(aspectCrop(1080, 1920, 9 / 16, { x: 0.8, y: 0.2 })).toEqual(WHOLE);
    expect(aspectCrop(1080, 1350, 4 / 5)).toEqual(WHOLE);
    expect(aspectCrop(1000, 1000, 1)).toEqual(WHOLE);
    // Non-dyadic exact ratios whose intermediate products lose 1 ULP still return WHOLE.
    expect(aspectCrop(9, 7, 9 / 7, { x: 0.2, y: 0.8 })).toEqual(WHOLE);
    expect(aspectCrop(1, 49, 1 / 49, { x: 0.2, y: 0.8 })).toEqual(WHOLE);
  });

  it("handles a 4:5 target on both landscape and portrait pictures without pixel rounding", () => {
    const onWide = aspectCrop(1920, 1080, 4 / 5);
    expect(onWide).toEqual({ left: 0.275, top: 0, width: 0.45, height: 1 });
    expect(physicalRatio(1920, 1080, onWide)).toBeCloseTo(4 / 5, 12);

    const onTall = aspectCrop(1080, 1920, 4 / 5);
    expect(onTall).toEqual({ left: 0, top: 0.1484375, width: 1, height: 0.703125 });
    expect(physicalRatio(1080, 1920, onTall)).toBeCloseTo(4 / 5, 12);

    const onTallLow = aspectCrop(1080, 1920, 4 / 5, { x: 0.5, y: 0.6 });
    expect(onTallLow.left).toBe(0);
    expect(onTallLow.width).toBe(1);
    expect(onTallLow.top + onTallLow.height / 2).toBeCloseTo(0.6, 12);
    expect(physicalRatio(1080, 1920, onTallLow)).toBeCloseTo(4 / 5, 12);
  });

  it("works from uprightSize on rotated and non-square-pixel clips", () => {
    // Sideways phone video: stored 1920 × 1080 turned 90° clockwise shows upright at 1080 × 1920.
    const rotated = uprightSize(videoFacts({ width: 1920, height: 1080, rotation: 90 }));
    expect(rotated).toEqual({ width: 1080, height: 1920 });
    const rotatedWideCrop = aspectCrop(rotated.width, rotated.height, 16 / 9, { x: 0.5, y: 0.25 });
    expect(rotatedWideCrop.width).toBe(1);
    expect(rotatedWideCrop.height).toBeCloseTo(0.31640625, 12);
    expect(rotatedWideCrop.top + rotatedWideCrop.height / 2).toBeCloseTo(0.25, 12);
    expect(physicalRatio(rotated.width, rotated.height, rotatedWideCrop)).toBeCloseTo(16 / 9, 12);
    expect(aspectCrop(rotated.width, rotated.height, 9 / 16)).toEqual(WHOLE);

    // HDV/AVCHD anamorphic 1440 × 1080 with 4:3 pixel aspect shows upright at 1920 × 1080.
    const anamorphic = uprightSize(videoFacts({ width: 1440, height: 1080, pixelAspect: 4 / 3, rotation: 0 }));
    expect(anamorphic).toEqual({ width: 1920, height: 1080 });
    expect(aspectCrop(anamorphic.width, anamorphic.height, 16 / 9)).toEqual(WHOLE);
    const anamorphicSquare = aspectCrop(anamorphic.width, anamorphic.height, 1);
    expect(anamorphicSquare).toEqual({ left: 0.21875, top: 0, width: 0.5625, height: 1 });
    expect(physicalRatio(anamorphic.width, anamorphic.height, anamorphicSquare)).toBeCloseTo(1, 12);

    // Rotated anamorphic clip: stored 1440 × 1080 (4:3 PAR) turned 270° shows upright at 1080 × 1920.
    const rotatedAnamorphic = uprightSize(videoFacts({ width: 1440, height: 1080, pixelAspect: 4 / 3, rotation: 270 }));
    expect(rotatedAnamorphic).toEqual({ width: 1080, height: 1920 });
    const rotatedFourFive = aspectCrop(rotatedAnamorphic.width, rotatedAnamorphic.height, 4 / 5, { x: 0.5, y: 1 });
    expect(rotatedFourFive).toEqual({ left: 0, top: 1 - 0.703125, width: 1, height: 0.703125 });
    expect(physicalRatio(rotatedAnamorphic.width, rotatedAnamorphic.height, rotatedFourFive)).toBeCloseTo(4 / 5, 12);
  });

  it("keeps one dimension full, stays inside the picture and preserves physical ratio across shapes", () => {
    const pictures = [
      { width: 1920, height: 1080 },
      { width: 1080, height: 1920 },
      { width: 1000, height: 2000 },
      { width: 1440, height: 1080 },
      { width: 2560, height: 1080 },
    ];
    const aspects = [9 / 16, 4 / 5, 1, 4 / 3, 16 / 9, 21 / 9];
    const centres = [{ x: -0.2, y: -0.2 }, { x: 0, y: 1 }, { x: 0.37, y: 0.63 }, { x: 0.5, y: 0.5 }, { x: 1.3, y: 1.3 }];

    for (const picture of pictures) {
      for (const aspect of aspects) {
        for (const centre of centres) {
          const view = aspectCrop(picture.width, picture.height, aspect, centre);
          expect(view.width === 1 || view.height === 1).toBe(true);
          expect(view.left).toBeGreaterThanOrEqual(0);
          expect(view.top).toBeGreaterThanOrEqual(0);
          expect(view.left + view.width).toBeLessThanOrEqual(1 + 1e-12);
          expect(view.top + view.height).toBeLessThanOrEqual(1 + 1e-12);
          expect(physicalRatio(picture.width, picture.height, view)).toBeCloseTo(aspect, 12);
        }
      }
    }
  });
});

describe("short wrappers share aspectCrop", () => {
  it.each([
    { label: "landscape 16:9", width: 1920, height: 1080 },
    { label: "exact 9:16", width: 1080, height: 1920 },
    { label: "narrower than 9:16", width: 1000, height: 2000 },
    { label: "square", width: 1080, height: 1080 },
  ])("matches aspectCrop with SHORTS_SHAPE and y = 0.5 on $label at centre and edges", ({ width, height }) => {
    expect(shortsWidth(width, height)).toBe(aspectCrop(width, height, SHORTS_SHAPE).width);
    for (const centre of [-0.5, 0, 0.25, 0.5, 0.75, 1, 1.5]) {
      expect(shortsView(width, height, centre)).toEqual(aspectCrop(width, height, SHORTS_SHAPE, { x: centre, y: 0.5 }));
    }
  });
});
