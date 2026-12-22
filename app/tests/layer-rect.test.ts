/** Where the preview and the export put a picture in the frame (src/preview/layer-rect.ts). */
import { describe, expect, it } from "vitest";
import { layerRect, WHOLE } from "../src/preview/layer-rect.ts";
import { IDENTITY_PICTURE_TRANSFORM } from "../src/preview/picture-transform.ts";
import { shortsView } from "../src/shorts/view.ts";

const WIDE = { left: 0, top: 0, width: 1920, height: 1080 };
const TALL = { left: 0, top: 0, width: 1080, height: 1920 };
const wide = { width: 1920, height: 1080, turns: 0 } as const;
const tall = { width: 1080, height: 1920, turns: 0 } as const;
const cornersOf = ({ left, top, width, height }: typeof WIDE) =>
  [{ x: left, y: top }, { x: left + width, y: top }, { x: left + width, y: top + height }, { x: left, y: top + height }];

describe("a picture's place in the frame", () => {
  it("fits whole, in the middle, whatever the two shapes", () => {
    expect(layerRect(wide, WIDE)).toEqual({ view: WHOLE, rectangle: WIDE, corners: cornersOf(WIDE) });
    const across = { left: 0, top: 656.25, width: 1080, height: 607.5 };
    expect(layerRect(wide, TALL)).toEqual({ view: WHOLE, rectangle: across, corners: cornersOf(across) });
    const upright = { left: 656.25, top: 0, width: 607.5, height: 1080 };
    expect(layerRect(tall, WIDE)).toEqual({ view: WHOLE, rectangle: upright, corners: cornersOf(upright) });
  });

  it("fills a frame of another shape with its own middle", () => {
    const share = (1080 / 1920) ** 2; // of the wide picture's width, and of the tall one's height
    expect(layerRect(wide, TALL, { fill: true })).toEqual({ view: { left: (1 - share) / 2, top: 0, width: share, height: 1 }, rectangle: TALL, corners: cornersOf(TALL) });
    expect(layerRect(tall, WIDE, { fill: true })).toEqual({ view: { left: 0, top: (1 - share) / 2, width: 1, height: share }, rectangle: WIDE, corners: cornersOf(WIDE) });
    expect(layerRect(wide, WIDE, { fill: true }).view).toEqual(WHOLE);
  });

  it("stands a turned clip upright first", () => {
    expect(layerRect({ ...wide, turns: 1 }, TALL).rectangle).toEqual(TALL);
    expect(layerRect({ ...tall, turns: 3 }, WIDE).rectangle).toEqual(WIDE);
    expect(layerRect({ ...wide, turns: 2 }, WIDE).rectangle).toEqual(WIDE);
  });

  it("shows only the part in view, a short's window across the whole of its frame", () => {
    const view = shortsView(1920, 1080, 0.7);
    const { view: shown, rectangle } = layerRect({ ...wide, view }, TALL);
    expect(shown).toBe(view);
    expect(rectangle.left).toBeCloseTo(0, 9);
    expect(rectangle.width).toBeCloseTo(1080, 9);
    expect(rectangle.height).toBeCloseTo(1920, 9);
    const filled = layerRect({ ...wide, view }, { ...TALL, height: 1080 }, { fill: true }).view; // a square frame takes its middle
    expect(filled.left).toBeCloseTo(view.left, 9);
    expect(filled.width).toBeCloseTo(view.width, 9);
    expect(filled.height).toBeCloseTo(1080 / 1920, 9);
    expect(filled.top).toBeCloseTo((1 - 1080 / 1920) / 2, 9);
  });

  it("rounds as the captions' size always has: a short in a 727 by 408 preview is 229 wide, not 230", () => {
    const { width } = layerRect({ ...wide, view: shortsView(1920, 1080, 0.5) }, { left: 0, top: 0, width: 727, height: 408 }).rectangle;
    expect(width).toBeCloseTo(229.5, 9);
    expect(Math.round(width)).toBe(229);
  });

  it("keeps to a frame that's only part of the canvas", () => {
    const inside = { left: 100, top: 40, width: 800, height: 800 };
    expect(layerRect(wide, inside).rectangle).toEqual({ left: 100, top: 215, width: 800, height: 450 });
    expect(layerRect(wide, inside, { fill: true }).corners).toEqual(cornersOf(inside));
  });

  it("then moves, sizes and turns it about its middle, as the person set it", () => {
    const moved = layerRect(wide, WIDE, { transform: { ...IDENTITY_PICTURE_TRANSFORM, offsetX: 100, offsetY: -50, scale: 0.5 } });
    expect(moved.rectangle).toEqual(WIDE);
    expect(moved.corners).toEqual(cornersOf({ left: 580, top: 220, width: 960, height: 540 }));
    // A quarter turn clockwise: its top left goes to the top right of a tall rectangle about the same middle.
    const [topLeft, topRight, bottomRight, bottomLeft] = layerRect(wide, WIDE, { transform: { ...IDENTITY_PICTURE_TRANSFORM, rotationDegrees: 90 } }).corners;
    for (const [corner, x, y] of [[topLeft, 1500, -420], [topRight, 1500, 1500], [bottomRight, 420, 1500], [bottomLeft, 420, -420]] as const) {
      expect(corner.x).toBeCloseTo(x, 6);
      expect(corner.y).toBeCloseTo(y, 6);
    }
  });
});
