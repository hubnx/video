import { describe, expect, it } from "vitest";
import { planMusicLoop } from "../src/edit/music-loop.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

const s = flicksOf;

describe("music loop", () => {
  const source = Object.freeze({ sourceIn: s(2), sourceOut: s(5) });
  const target = Object.freeze({ start: s(7), end: s(15) });

  it("restarts at the trim point and shortens only the last pass to fit the video", () => {
    const plan = planMusicLoop(source, target)!;
    expect(plan.repeatCount).toBe(3);
    expect(plan.pass(0)).toEqual({ timeline: { start: s(7), end: s(10) }, source: { start: s(2), end: s(5) } });
    expect(plan.pass(1)).toEqual({ timeline: { start: s(10), end: s(13) }, source: { start: s(2), end: s(5) } });
    expect(plan.pass(2)).toEqual({ timeline: { start: s(13), end: s(15) }, source: { start: s(2), end: s(4) } });
    expect(plan.pass(-1)).toBeNull();
    expect(plan.pass(0.5)).toBeNull();
    expect(plan.pass(3)).toBeNull();
  });

  it("gives each boundary to the new pass and stops at the target end", () => {
    const plan = planMusicLoop(source, target)!;
    expect(plan.sourceAt((s(7) - 1) as Flicks)).toBeNull();
    expect(plan.sourceAt(s(7))).toEqual({ passIndex: 0, sourceTime: s(2) });
    expect(plan.sourceAt((s(10) - 1) as Flicks)).toEqual({ passIndex: 0, sourceTime: s(5) - 1 });
    expect(plan.sourceAt(s(10))).toEqual({ passIndex: 1, sourceTime: s(2) });
    expect(plan.sourceAt((s(15) - 1) as Flicks)).toEqual({ passIndex: 2, sourceTime: s(4) - 1 });
    expect(plan.sourceAt(s(15))).toBeNull();
  });

  it("uses just the beginning of the trim for a shorter target", () => {
    const plan = planMusicLoop(source, { start: s(7), end: s(8) })!;
    expect(plan.repeatCount).toBe(1);
    expect(plan.pass(0)).toEqual({ timeline: { start: s(7), end: s(8) }, source: { start: s(2), end: s(3) } });
  });

  it("ends on a full pass without an extra one for an exact multiple", () => {
    const plan = planMusicLoop(source, { start: s(7), end: s(13) })!;
    expect(plan.repeatCount).toBe(2);
    expect(plan.pass(1)).toEqual({ timeline: { start: s(10), end: s(13) }, source: { start: s(2), end: s(5) } });
    expect(plan.pass(2)).toBeNull();
  });

  it("declines empty or reversed source and target ranges", () => {
    expect(planMusicLoop({ ...source, sourceOut: s(2) }, target)).toBeNull();
    expect(planMusicLoop({ ...source, sourceOut: s(1) }, target)).toBeNull();
    expect(planMusicLoop(source, { ...target, end: s(7) })).toBeNull();
    expect(planMusicLoop(source, { ...target, end: s(6) })).toBeNull();
  });

  it("seeks directly after 100,000 passes of a tenth of a second plus one flick", () => {
    const trim = { sourceIn: s(2), sourceOut: (s(2.1) + 1) as Flicks };
    const lastStart = (s(10_007) + 100_000) as Flicks;
    const end = (lastStart + 2) as Flicks;
    const plan = planMusicLoop(trim, { start: s(7), end })!;
    expect(plan.repeatCount).toBe(100_001);
    expect(plan.sourceAt((lastStart + 1) as Flicks)).toEqual({ passIndex: 100_000, sourceTime: s(2) + 1 });
    expect(plan.pass(100_000)).toEqual({ timeline: { start: lastStart, end }, source: { start: s(2), end: s(2) + 2 } });
  });
});
