import { describe, expect, it } from "vitest";
import { planDipToBlack } from "../src/edit/dip-to-black.ts";
import { joinedSegments, timelineLength } from "../src/edit/timeline.ts";
import { flicksOf } from "../src/shared/time.ts";

const s = flicksOf;
const piece = (from: number, to: number) => ({ clipId: "a", from: s(from), to: s(to) });

describe("a dip to black at one join", () => {
  it("fades linearly to black and back in output time, leaving the pieces and duration unchanged", () => {
    const parts = [piece(1, 4), piece(8, 10)];
    const dip = planDipToBlack(parts, 1, s(1))!;
    expect(dip).toMatchObject({ start: s(2), cut: s(3), end: s(4) });
    expect(dip.pictureShareAt(s(1))).toBe(1);
    expect(dip.pictureShareAt(s(2))).toBe(1);
    expect(dip.pictureShareAt(s(2.5))).toBe(0.5);
    expect(dip.pictureShareAt(s(2.75))).toBe(0.25);
    expect(dip.pictureShareAt(s(3))).toBe(0);
    expect(dip.pictureShareAt(s(3.5))).toBe(0.5);
    expect(dip.pictureShareAt(s(3.75))).toBe(0.75);
    expect(dip.pictureShareAt(s(4))).toBe(1);
    expect(dip.pictureShareAt(s(5))).toBe(1);
    expect(parts).toEqual([piece(1, 4), piece(8, 10)]);
    expect(timelineLength(parts)).toBe(s(5));
  });

  it("shortens both halves to fit a short outgoing piece", () => {
    const dip = planDipToBlack([piece(1, 1.5), piece(8, 10)], 1, s(1))!;
    expect(dip).toMatchObject({ start: s(0), cut: s(0.5), end: s(1) });
    expect(dip.pictureShareAt(s(0.75))).toBe(0.5);
  });

  it("shortens both halves to fit a short incoming piece", () => {
    const dip = planDipToBlack([piece(1, 4), piece(8, 8.5)], 1, s(1))!;
    expect(dip).toMatchObject({ start: s(2.5), cut: s(3), end: s(3.5) });
    expect(dip.pictureShareAt(s(2.75))).toBe(0.5);
  });

  it("counts all earlier pieces but dips only at the chosen join", () => {
    const dip = planDipToBlack([piece(1, 4), piece(8, 10), piece(12, 16)], 2, s(1))!;
    expect(dip).toMatchObject({ start: s(4), cut: s(5), end: s(6) });
    expect(dip.pictureShareAt(s(3))).toBe(1);
    expect(dip.pictureShareAt(s(5))).toBe(0);
  });

  it("needs a positive half-duration and time on both sides", () => {
    const parts = [piece(1, 4), piece(8, 10)];
    expect(planDipToBlack(parts, 1, s(0))).toBeNull();
    expect(planDipToBlack(parts, 1, s(-1))).toBeNull();
    expect(planDipToBlack([piece(1, 1), piece(8, 10)], 1, s(1))).toBeNull();
    expect(planDipToBlack([piece(1, 4), piece(8, 8)], 1, s(1))).toBeNull();
  });

  it("needs both neighbours", () => {
    const parts = [piece(1, 4), piece(8, 10)];
    expect(planDipToBlack(parts, 0, s(1))).toBeNull();
    expect(planDipToBlack(parts, 2, s(1))).toBeNull();
  });

  it("leaves no dip at a split that plays straight through", () => {
    const parts = joinedSegments([piece(1, 4), piece(4, 10)]);
    expect(planDipToBlack(parts, 1, s(1))).toBeNull();
  });
});
