import { describe, expect, it } from "vitest";
import { mosaicEffect } from "../src/preview/mosaic-effect.ts";

function labelledPicture(rows: number[][]): Uint8ClampedArray {
  return new Uint8ClampedArray(rows.flatMap(row => row.flatMap(label => [label, 0, 0, 255])));
}

describe("mosaic effect", () => {
  it("keeps the grid at the top left and averages only the pixels inside each clipped block", () => {
    const picture = labelledPicture([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const original = picture.slice();
    const result = mosaicEffect(picture, 3, 3, 2);
    expect(result).toEqual(labelledPicture([
      [3, 3, 5],
      [3, 3, 5],
      [8, 8, 9],
    ]));
    expect(result.buffer).not.toBe(picture.buffer);
    expect(picture).toEqual(original);
  });

  it("mixes opaque red and transparent blue into red at half opacity", () => {
    const picture = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 0]);
    expect(mosaicEffect(picture, 2, 1, 2)).toEqual(new Uint8ClampedArray([255, 0, 0, 128, 255, 0, 0, 128]));
  });

  it("weights each channel by alpha and rounds half bytes up", () => {
    const picture = new Uint8ClampedArray([12, 20, 255, 40, 10, 100, 0, 120]);
    expect(mosaicEffect(picture, 2, 1, 2)).toEqual(new Uint8ClampedArray([11, 80, 64, 80, 11, 80, 64, 80]));
  });

  it("clears hidden colours when every pixel is transparent", () => {
    const picture = new Uint8ClampedArray([255, 0, 0, 0, 0, 255, 0, 0]);
    expect(mosaicEffect(picture, 2, 1, 2)).toEqual(new Uint8ClampedArray(8));
  });

  it("uses transparent black when a nonzero average alpha rounds to zero", () => {
    const picture = new Uint8ClampedArray([255, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(mosaicEffect(picture, 3, 1, 3)).toEqual(new Uint8ClampedArray(12));
  });

  it("averages the whole picture once when the block exceeds both dimensions", () => {
    const picture = labelledPicture([[1, 2, 3], [4, 5, 6]]);
    expect(mosaicEffect(picture, 3, 2, 8)).toEqual(labelledPicture([[4, 4, 4], [4, 4, 4]]));
  });

  it("copies every byte at side one, including hidden colours", () => {
    const picture = new Uint8ClampedArray([9, 20, 31, 0, 4, 5, 6, 7]);
    const original = picture.slice();
    const result = mosaicEffect(picture, 2, 1, 1);
    expect(result.buffer).not.toBe(picture.buffer);
    expect(result).toEqual(original);
    expect(picture).toEqual(original);
  });
});
