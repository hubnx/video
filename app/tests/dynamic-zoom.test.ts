import { describe, expect, it } from "vitest";
import { WHOLE } from "../src/preview/compositor.ts";
import { dynamicZoom, type DynamicZoom } from "../src/preview/dynamic-zoom.ts";
import { flicksOf } from "../src/shared/time.ts";
import { shortsView, zoomedView } from "../src/shorts/view.ts";

describe("dynamic zoom", () => {
  const move: DynamicZoom = {
    base: WHOLE,
    duration: flicksOf(4),
    start: { centre: { x: 0.5, y: 0.5 }, scale: 1 },
    end: { centre: { x: 1, y: 1 }, scale: 2 },
    motion: "linear",
  };

  it("moves the rectangle linearly from the whole picture to its bottom right quarter", () => {
    const viewAt = dynamicZoom(move);
    expect(viewAt(flicksOf(2))).toEqual({ left: 0.25, top: 0.25, width: 0.75, height: 0.75 });
    expect(viewAt(flicksOf(1))).toEqual({ left: 0.125, top: 0.125, width: 0.875, height: 0.875 });
  });

  it("eases every part of the view by 0.15625 a quarter of the way through", () => {
    const viewAt = dynamicZoom({ ...move, motion: "ease-in-out" });
    expect(viewAt(flicksOf(1))).toEqual({ left: 0.078125, top: 0.078125, width: 0.921875, height: 0.921875 });
  });

  it("holds the exact endpoint views at and beyond both ends of the move", () => {
    const end = { centre: { x: 0.3, y: 0.7 }, scale: 3 };
    const viewAt = dynamicZoom({ ...move, end });
    for (const seconds of [-1, 0]) expect(viewAt(flicksOf(seconds))).toEqual(WHOLE);
    for (const seconds of [4, 5]) expect(viewAt(flicksOf(seconds))).toEqual(zoomedView(WHOLE, end.centre, end.scale));
  });

  it.each(["linear", "ease-in-out"] as const)("reverses %s motion when the endpoints swap", (motion) => {
    const forward = dynamicZoom({ ...move, motion });
    const backward = dynamicZoom({ ...move, motion, start: move.end, end: move.start });
    for (const seconds of [0, 3.5, 1, 4, 2, 1]) {
      expect(backward(flicksOf(seconds))).toEqual(forward(flicksOf(4 - seconds)));
    }
  });

  it("pans between anchors at equal zoom without changing size", () => {
    const start = { centre: { x: 0, y: 0.5 }, scale: 2 };
    const end = { centre: { x: 1, y: 0.5 }, scale: 2 };
    const viewAt = dynamicZoom({ ...move, start, end });
    expect(viewAt(flicksOf(1))).toEqual({ left: 0.125, top: 0.25, width: 0.5, height: 0.5 });
  });

  it("holds still for identical endpoints", () => {
    const endpoint = { centre: { x: 0.4, y: 0.7 }, scale: 1.3 };
    const viewAt = dynamicZoom({ ...move, start: endpoint, end: endpoint });
    expect(viewAt(flicksOf(1.3))).toEqual(zoomedView(WHOLE, endpoint.centre, endpoint.scale));
  });

  it.each(["linear", "ease-in-out"] as const)("keeps %s motion inside a short with anchors beyond its edges", (motion) => {
    const base = shortsView(1920, 1080, 0.625);
    const start = { centre: { x: -1, y: 2 }, scale: 2 };
    const end = { centre: { x: 2, y: -1 }, scale: 4 };
    const settings = { ...move, base, start, end, motion };
    const original = structuredClone(settings);
    const viewAt = dynamicZoom(settings);

    expect(viewAt(flicksOf(0))).toEqual({ left: base.left, top: 0.5, width: base.width / 2, height: 0.5 });
    expect(viewAt(flicksOf(2))).toEqual({ left: base.left + base.width * 0.375, top: 0.25, width: base.width * 0.375, height: 0.375 });
    expect(viewAt(settings.duration)).toEqual({ left: base.left + base.width * 0.75, top: 0, width: base.width / 4, height: 0.25 });
    for (let frame = 0; frame <= 120; frame++) {
      const view = viewAt(flicksOf(frame / 30));
      expect(view.left).toBeGreaterThanOrEqual(base.left);
      expect(view.top).toBeGreaterThanOrEqual(base.top);
      expect(view.left + view.width).toBeLessThanOrEqual(base.left + base.width);
      expect(view.top + view.height).toBeLessThanOrEqual(base.top + base.height);
      expect(view.width / view.height).toBeCloseTo(base.width / base.height, 12);
    }
    expect(settings).toEqual(original);
  });

  it("refuses an empty duration or a zoom that would show more than the base", () => {
    expect(() => dynamicZoom({ ...move, duration: flicksOf(0) })).toThrow("DYNAMIC_ZOOM_INVALID_DURATION");
    const outside = { ...move.start, scale: 0.9 };
    expect(() => dynamicZoom({ ...move, start: outside })).toThrow("DYNAMIC_ZOOM_INVALID_SCALE");
    expect(() => dynamicZoom({ ...move, end: outside })).toThrow("DYNAMIC_ZOOM_INVALID_SCALE");
  });
});
