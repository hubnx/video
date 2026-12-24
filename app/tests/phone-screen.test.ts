import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { objectPosition } from "../phone/picture.ts";
import { editedName, megabytes } from "../phone/save-sheet.ts";
import { SHAPES, viewOf } from "../phone/shape.ts";
import { layout } from "../phone/strip.ts";
import { flicksOf as s } from "../src/shared/time.ts";

const part = (from: number, to: number) => ({ clipId: "film", from: s(from), to: s(to) });

it("checks phone imports for cycles in pnpm test", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  expect(scripts.test).toMatch(/import-cycles\.mjs [^&]*\bphone\b/);
});

describe("the strip", () => {
  it.each([[600, 60], [601, 30]] as const)("uses the original %i seconds to choose its scale", (length, scale) => {
    const row = layout(s(length), [part(2, 6), part(10, 16)]);
    expect(row.width).toBe(scale * 10);
    expect(row.pixels(s(2.5))).toBe(scale * 2.5);
    expect(row.moment(row.pixels(s(2.5)))).toBe(s(2.5));
    expect(row.moment(-5)).toBe(0);
    expect(row.moment(row.width)).toBe(s(10));
  });

  it("keeps just the visible tiles and a screen on each side, in the film's own time", () => {
    const row = layout(s(60), [part(0, 4), part(20, 24), part(40, 41)]);
    const tiles = Array.from(row.tiles(240, 80));
    expect(tiles.map(tile => tile.left)).toEqual([120, 180, 240, 300]);
    expect(tiles.map(tile => tile.time)).toEqual([s(2.5), s(3.5), s(20.5), s(21.5)]);
    expect(tiles[1]?.last).toBe(true);
    expect(tiles[2]?.first).toBe(true);
    expect(Array.from(row.tiles(0, 80))).toHaveLength(2);
    expect(Array.from(row.tiles(row.width, 80)).at(-1)).toMatchObject({ index: 2, time: s(40.5) });
  });

  it("gives even a single frame a tile and reaches an end rounded down by the browser", () => {
    const row = layout(s(1), [part(0, .04)]);
    expect(row.moment(2)).toBe(s(.04));
    expect(layout(s(1), [part(0, .045)]).moment(2)).toBe(s(.045));
    expect(Array.from(row.tiles(0, 320))[0]?.time).toBe(s(.02));
  });
});

describe("the picture shown and saved", () => {
  for (const shape of SHAPES) {
    it("shows the same rectangle as " + shape + " for both orientations", () => {
      for (const width of [1920, 480]) {
        for (const position of [0, .4, 1]) {
          const view = viewOf(width, 1080, shape, { x: position, y: position });
          const [x, y] = objectPosition(view).split(" ").map(parseFloat);
          expect(x! * (1 - view.width) / 100).toBeCloseTo(view.left);
          expect(y! * (1 - view.height) / 100).toBeCloseTo(view.top);
          if (view.width === 1) expect(x).toBe(50);
          if (view.height === 1) expect(y).toBe(50);
        }
      }
    });
  }

  it("estimates decimal MB including only sound that can be saved", () => {
    expect(megabytes(8e6, "some", s(100))).toBe(102);
    expect(megabytes(8e6, "none", s(100))).toBe(100);
    expect(megabytes(8e6, "unreadable", s(100))).toBe(100);
  });

  it("replaces only the final ending", () => {
    expect(editedName("my.trip.MOV")).toBe("my.trip edited.mp4");
    expect(editedName("film")).toBe("film edited.mp4");
    expect(editedName(".film")).toBe(".film edited.mp4");
  });
});
