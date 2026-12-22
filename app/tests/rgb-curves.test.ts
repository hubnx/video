import { expect, it } from "vitest";
import { rgbCurveTables } from "../src/preview/rgb-curves.ts";

const identity = Uint8Array.from({ length: 256 }, (_, input) => input);

it("maps every byte to itself on empty curves, with a separate buffer for each channel", () => {
  const { red, green, blue } = rgbCurveTables({ red: [], green: [], blue: [] });
  expect(red).toStrictEqual(identity);
  expect(green).toStrictEqual(identity);
  expect(blue).toStrictEqual(identity);
  expect(new Set([red.buffer, green.buffer, blue.buffer]).size).toBe(3);
});

it("rounds red halfway up to its point, leaves green alone and inverts blue with just the endpoints", () => {
  const { red, green, blue } = rgbCurveTables({
    red: [{ input: 64, output: 101 }],
    green: [],
    blue: [{ input: 0, output: 255 }, { input: 255, output: 0 }],
  });
  expect(red[0]).toBe(0);
  expect(red[32]).toBe(51);
  expect(red[64]).toBe(101);
  expect(red[128]).toBe(153);
  expect(red[255]).toBe(255);
  expect(green).toStrictEqual(identity);
  expect(blue).toStrictEqual(identity.toReversed());
});

it("uses the last point at each input and follows a falling segment without changing the supplied lists", () => {
  const curves = {
    red: [],
    green: [
      { input: 80, output: 30 },
      { input: 160, output: 41 },
      { input: 80, output: 200 },
    ],
    blue: [],
  };
  const original = structuredClone(curves);
  const { green } = rgbCurveTables(curves);
  expect(green[40]).toBe(100);
  expect(green[80]).toBe(200);
  expect(green[120]).toBe(121);
  expect(green[160]).toBe(41);
  expect(green[255]).toBe(255);
  expect(curves).toEqual(original);
});
