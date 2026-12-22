import { describe, expect, it } from "vitest";
import { planCrossDissolve, sampleCrossDissolve, type DissolveJoin } from "../src/edit/cross-dissolve.ts";
import { clipEnd } from "../src/shared/project.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

const s = flicksOf;
const join: DissolveJoin = {
  outgoing: { sourceIn: s(2), sourceOut: s(10), timelineStart: s(3) },
  incoming: { sourceIn: s(5), sourceOut: s(13), timelineStart: s(11) },
  outgoingMediaDuration: s(16),
  incomingMediaDuration: s(14),
};
const noHead = { ...join, incoming: { ...join.incoming, sourceIn: s(0) } };
const noTail = { ...join, outgoingMediaDuration: join.outgoing.sourceOut };

describe("planning a cross-dissolve", () => {
  it.each([
    { alignment: "centred", start: 9, outgoingIn: 8, incomingIn: 3 },
    { alignment: "start-on-cut", start: 11, outgoingIn: 10, incomingIn: 5 },
    { alignment: "end-on-cut", start: 7, outgoingIn: 6, incomingIn: 1 },
  ] as const)("aligns both source spans $alignment without moving either clip or the timeline end", ({
    alignment, start, outgoingIn, incomingIn,
  }) => {
    const clips = structuredClone(join);
    const plan = planCrossDissolve(clips, { duration: s(4), alignment });
    expect(plan).toEqual({
      cutAt: s(11), start: s(start), end: s(start + 4), duration: s(4), alignment, curve: "linear",
      outgoing: { sourceIn: s(outgoingIn), sourceOut: s(outgoingIn + 4), timelineStart: s(start) },
      incoming: { sourceIn: s(incomingIn), sourceOut: s(incomingIn + 4), timelineStart: s(start) },
    });
    expect(clips).toEqual(join);
    expect(clipEnd(clips.incoming)).toBe(s(19));
  });

  it.each([
    { limit: "outgoing tail", clips: { ...join, outgoingMediaDuration: s(11) } },
    { limit: "incoming head", clips: { ...join, incoming: { ...join.incoming, sourceIn: s(1) } } },
    { limit: "incoming length", clips: { ...join, incoming: { ...join.incoming, sourceOut: s(6) } } },
    { limit: "outgoing length", clips: { ...join, outgoing: { sourceIn: s(9), sourceOut: s(10), timelineStart: s(10) } } },
  ])("shortens both halves equally when limited by the $limit", ({ clips }) => {
    const plan = planCrossDissolve(clips, { duration: s(4) })!;
    expect(plan).toMatchObject({ alignment: "centred", start: s(10), end: s(12), duration: s(2) });
    expect(sampleCrossDissolve(plan, s(11))).toMatchObject({ outgoingWeight: 0.5, incomingWeight: 0.5 });
  });

  it("drops an odd flick to keep the midpoint on the cut", () => {
    expect(planCrossDissolve(join, { duration: 5 as Flicks })?.duration).toBe(4);
    expect(planCrossDissolve(join, { duration: 1 as Flicks })).toBeNull();
  });

  it("can start on the cut without an incoming head or end there without an outgoing tail", () => {
    expect(planCrossDissolve(noHead, { alignment: "start-on-cut", duration: s(8) }))
      .toMatchObject({ start: s(11), end: s(17), duration: s(6) });
    expect(planCrossDissolve(noTail, { alignment: "end-on-cut", duration: s(8) }))
      .toMatchObject({ start: s(6), end: s(11), duration: s(5) });
  });

  it("requires the handles used by the chosen alignment", () => {
    expect(planCrossDissolve(noHead, { duration: s(2) })).toBeNull();
    expect(planCrossDissolve(noTail, { duration: s(2) })).toBeNull();
    expect(planCrossDissolve(noTail, { duration: s(2), alignment: "start-on-cut" })).toBeNull();
    expect(planCrossDissolve(noHead, { duration: s(2), alignment: "end-on-cut" })).toBeNull();
  });

  it.each([10, 12])("rejects an overlap or gap when the incoming clip starts at %i seconds", (start) => {
    const incoming = { ...join.incoming, timelineStart: s(start) };
    expect(planCrossDissolve({ ...join, incoming }, { duration: s(4) })).toBeNull();
  });

  it.each([0, -1])("rejects a duration of %i seconds for either clip or the dissolve", (seconds) => {
    const outgoing = { ...join.outgoing, sourceIn: s(10 - seconds), timelineStart: s(11 - seconds) };
    const incoming = { ...join.incoming, sourceOut: s(5 + seconds) };
    expect(planCrossDissolve({ ...join, outgoing }, { duration: s(2), alignment: "start-on-cut" })).toBeNull();
    expect(planCrossDissolve({ ...join, incoming }, { duration: s(2), alignment: "end-on-cut" })).toBeNull();
    expect(planCrossDissolve(join, { duration: s(seconds) })).toBeNull();
  });
});

describe("sampling a cross-dissolve", () => {
  it("provides source times from the first flick up to but excluding the end", () => {
    const plan = planCrossDissolve(join, { duration: s(4) })!;
    expect(sampleCrossDissolve(plan, (plan.start - 1) as Flicks)).toEqual({
      outgoingWeight: 1, incomingWeight: 0, outgoingSource: null, incomingSource: null,
    });
    expect(sampleCrossDissolve(plan, plan.start)).toEqual({
      outgoingWeight: 1, incomingWeight: 0, outgoingSource: s(8), incomingSource: s(3),
    });
    expect(sampleCrossDissolve(plan, plan.cutAt)).toEqual({
      outgoingWeight: 0.5, incomingWeight: 0.5, outgoingSource: s(10), incomingSource: s(5),
    });
    for (const time of [plan.end, s(14)]) {
      expect(sampleCrossDissolve(plan, time)).toEqual({
        outgoingWeight: 0, incomingWeight: 1, outgoingSource: null, incomingSource: null,
      });
    }
  });

  it.each([
    { curve: "linear", quarter: 0.25 },
    { curve: "smooth", quarter: 0.15625 },
  ] as const)("blends along the $curve curve with complementary weights", ({ curve, quarter }) => {
    const plan = planCrossDissolve(join, { duration: s(4), curve })!;
    expect(sampleCrossDissolve(plan, s(10)).incomingWeight).toBe(quarter);
    expect(sampleCrossDissolve(plan, s(12)).incomingWeight).toBe(1 - quarter);
    for (let time = 9; time <= 13; time += 0.25) {
      const sample = sampleCrossDissolve(plan, s(time));
      expect(sample.outgoingWeight + sample.incomingWeight).toBe(1);
    }
  });

  it("advances both sources by one flick per flick right up to their media limits", () => {
    const clips: DissolveJoin = {
      outgoing: { ...join.outgoing },
      incoming: { sourceIn: 3 as Flicks, sourceOut: 6 as Flicks, timelineStart: s(11) },
      outgoingMediaDuration: (s(10) + 3) as Flicks,
      incomingMediaDuration: 6 as Flicks,
    };
    const plan = planCrossDissolve(clips, { duration: s(1) })!;
    expect(plan.duration).toBe(6);
    for (let elapsed = 0; elapsed < plan.duration; elapsed++) {
      const sample = sampleCrossDissolve(plan, (plan.start + elapsed) as Flicks);
      expect(sample.outgoingSource).toBe(s(10) - 3 + elapsed);
      expect(sample.incomingSource).toBe(elapsed);
      expect(sample.outgoingSource).toBeLessThan(clips.outgoingMediaDuration);
      expect(sample.incomingSource).toBeLessThan(clips.incomingMediaDuration);
    }
  });
});
