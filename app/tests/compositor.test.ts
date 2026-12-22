/**
 * How the compositor lays one picture over another (src/preview/compositor.ts), on a stand-in for WebGL2 whose canvas has
 * one colour: it keeps what's drawn so far, and blends as it's told to.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Compositor, WHOLE } from "../src/preview/compositor.ts";
import type { Corners } from "../src/preview/layer-rect.ts";

type Colour = [red: number, green: number, blue: number, alpha: number];
const picture = (...colour: Colour) => colour as unknown as TexImageSource; // premultiplied, as one is once it's a texture
const BLACK: Colour = [0, 0, 0, 1];
const RED: Colour = [1, 0, 0, 1];
const BLUE: Colour = [0, 0, 1, 1];

function standIn(width: number, height: number) {
  const seen = { colour: [0, 0, 0, 0] as Colour, places: [] as number[][] };
  const uniforms: Record<string, unknown> = {};
  let bound: { colour?: Colour } = {};
  let clear: Colour = [0, 0, 0, 0];
  let [blends, by] = [false, ""];
  const gl = {
    createTexture: () => ({}),
    bindTexture: (_target: string, texture: typeof bound) => (bound = texture),
    texImage2D: (...given: unknown[]) => (bound.colour = given.at(-1) as Colour),
    getUniformLocation: (_program: unknown, name: string) => name,
    uniform1f: (name: string, value: number) => (uniforms[name] = value),
    uniform2fv: (name: string, value: number[]) => (uniforms[name] = value),
    enable: (what: string) => (blends ||= what === "BLEND"),
    disable: (what: string) => (blends &&= what !== "BLEND"),
    blendFunc: (source: string, below: string) => (by = `${source}, ${below}`),
    clearColor: (...colour: Colour) => (clear = colour),
    clear: () => (seen.colour = clear),
    drawArrays() {
      const over = bound.colour!.map((part) => part * (uniforms.alpha as number)) as Colour;
      if (blends) expect(by).toBe("ONE, ONE_MINUS_SRC_ALPHA");
      seen.colour = blends ? over.map((part, at) => part + seen.colour[at]! * (1 - over[3])) as Colour : over;
      seen.places.push(uniforms.corners as number[]);
    },
  };
  // Every other name is a constant, which answers with its own name, or a call that works.
  const context = new Proxy(gl, { get: (own, name: string) => own[name as keyof typeof own] ?? (/^[A-Z]/.test(name) ? name : () => true) });
  const canvas = { width, height, getContext: () => context } as unknown as OffscreenCanvas;
  return { compositor: new Compositor(canvas), seen };
}

describe("the compositor", () => {
  beforeAll(() => void vi.stubGlobal("HTMLCanvasElement", class {})); // the export's canvas isn't one
  afterAll(() => void vi.unstubAllGlobals());

  it("lays each picture over the last, by its own opacity, and starts every frame black", () => {
    const { compositor, seen } = standIn(1920, 1080);
    const corners: Corners = [{ x: 0, y: 0 }, { x: 1920, y: 0 }, { x: 1920, y: 1080 }, { x: 0, y: 1080 }];
    expect(compositor.frame()).toEqual({ left: 0, top: 0, width: 1920, height: 1080 });
    expect(seen.colour).toEqual(BLACK);
    compositor.layer(picture(...RED), { turns: 0, view: WHOLE, corners });
    expect(seen.colour).toEqual(RED);
    compositor.layer(picture(...BLUE), { turns: 0, view: WHOLE, corners, alpha: 0.25 });
    expect(seen.colour).toEqual([0.75, 0, 0.25, 1]);
    compositor.overlay(picture(0.5, 0.5, 0.5, 0.5), corners); // white, half see-through
    expect(seen.colour).toEqual([0.875, 0.5, 0.625, 1]);
    compositor.frame();
    expect(seen.colour).toEqual(BLACK);
  });

  it("draws one picture alone, fitted, and lays the captions over exactly that", () => {
    const { compositor, seen } = standIn(1080, 1920);
    compositor.layer(picture(...BLUE), { turns: 0, view: WHOLE, corners: [{ x: 0, y: 0 }, { x: 1080, y: 0 }, { x: 1080, y: 1920 }, { x: 0, y: 1920 }] });
    // From the bottom left, x then y, each from -1 to 1 across the canvas.
    expect(seen.places.at(-1)).toEqual([-1, -1, 1, -1, -1, 1, 1, 1]);
    compositor.draw(picture(...RED), 1920, 1080, 0);
    expect(seen.colour).toEqual(RED);
    expect(compositor.pictureSize).toEqual({ width: 1080, height: 608 });
    const [fitted] = [seen.places.at(-1)!];
    const tall = 607.5 / 1920;
    [-1, -tall, 1, -tall, -1, tall, 1, tall].forEach((place, at) => expect(fitted[at]).toBeCloseTo(place, 9));
    compositor.drawOverlay(picture(0, 0, 0, 0)); // nothing said: all of it see-through
    expect(seen.colour).toEqual(RED);
    expect(seen.places.at(-1)).toEqual(fitted);
  });
});
