import { describe, expect, it } from "vitest";
import { planFreezeInsert } from "../src/edit/freeze-insert.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

const s = flicksOf;
const parts = [
  { clipId: "talk", from: s(2), to: s(5) },
  { clipId: "talk", from: s(8), to: s(10) },
] as const;

describe("inserting a freeze", () => {
  it("holds the incoming picture at a cut and resumes on that same picture", () => {
    const before = structuredClone(parts);
    const plan = planFreezeInsert(parts, s(3), s(2))!;
    expect(plan.duration).toBe(s(7));
    expect(plan.sourceAt((s(3) - 1) as Flicks)).toEqual({ index: 0, time: s(5) - 1, held: false });
    expect(plan.sourceAt(s(3))).toEqual({ index: 1, time: s(8), held: true });
    expect(plan.sourceAt((s(5) - 1) as Flicks)).toEqual({ index: 1, time: s(8), held: true });
    expect(plan.sourceAt(s(5))).toEqual({ index: 1, time: s(8), held: false });
    expect(plan.sourceAt(s(6))).toEqual({ index: 1, time: s(9), held: false });
    expect(parts).toEqual(before);
  });

  it("can hold the start and shifts every later cut by the added duration", () => {
    const plan = planFreezeInsert(parts, s(0), s(1))!;
    expect(plan.sourceAt(s(0))).toEqual({ index: 0, time: s(2), held: true });
    expect(plan.sourceAt(s(1))).toEqual({ index: 0, time: s(2), held: false });
    expect(plan.sourceAt(s(4))).toEqual({ index: 1, time: s(8), held: false });
  });

  it("keeps repeated footage distinct when seeking backwards through a hold inside a segment", () => {
    const repeated = [parts[0], parts[0]];
    const plan = planFreezeInsert(repeated, (s(4) + 1) as Flicks, s(1))!;
    expect(plan.sourceAt(s(6))).toEqual({ index: 1, time: s(4), held: false });
    expect(plan.sourceAt(s(5))).toEqual({ index: 1, time: s(3) + 1, held: true });
    expect(plan.sourceAt(s(4))).toEqual({ index: 1, time: s(3), held: false });
    expect(plan.sourceAt(s(1))).toEqual({ index: 0, time: s(3), held: false });
  });

  it("can hold the final flick and still play it once before the extended end", () => {
    const plan = planFreezeInsert(parts, (s(5) - 1) as Flicks, 1 as Flicks)!;
    expect(plan.sourceAt((s(5) - 1) as Flicks)).toEqual({ index: 1, time: s(10) - 1, held: true });
    expect(plan.sourceAt(s(5))).toEqual({ index: 1, time: s(10) - 1, held: false });
    expect(plan.sourceAt(plan.duration)).toBeNull();
    expect(plan.sourceAt(s(6))).toBeNull();
    expect(plan.sourceAt(-1 as Flicks)).toBeNull();
  });

  it("requires a kept moment to hold and a positive duration", () => {
    expect(planFreezeInsert([], s(0), s(1))).toBeNull();
    expect(planFreezeInsert(parts, -1 as Flicks, s(1))).toBeNull();
    expect(planFreezeInsert(parts, s(5), s(1))).toBeNull();
    expect(planFreezeInsert(parts, s(6), s(1))).toBeNull();
    expect(planFreezeInsert(parts, s(1), s(0))).toBeNull();
    expect(planFreezeInsert(parts, s(1), s(-1))).toBeNull();
  });
});
