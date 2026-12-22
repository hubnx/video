import { describe, expect, it } from "vitest";
import { prepareAudioCrossfade } from "../src/shared/audio-crossfade.ts";
import type { TrackClip } from "../src/shared/project.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

const s = flicksOf;
const a: TrackClip = Object.freeze({ id: "a", clipId: "one", sourceIn: s(5), sourceOut: s(9), timelineStart: s(1) });
const b: TrackClip = Object.freeze({ id: "b", clipId: "two", sourceIn: s(10), sourceOut: s(14), timelineStart: s(3) });
const absent = { sourceTime: null, gain: 0 };

describe.each(["constant-gain", "constant-power"] as const)("%s crossfade", (mode) => {
  const fade = prepareAudioCrossfade(a, b, mode)!;

  it("keeps both sources in time through the overlap", () => {
    expect(fade.overlap).toEqual({ start: s(3), end: s(5) });
    const { outgoing, incoming } = fade.sampleAt(s(4));
    expect(outgoing.sourceTime).toBe(s(8));
    expect(incoming.sourceTime).toBe(s(11));
    const midpoint = mode === "constant-gain" ? 0.5 : Math.SQRT1_2;
    expect(outgoing.gain).toBeCloseTo(midpoint, 12);
    expect(incoming.gain).toBeCloseTo(midpoint, 12);
  });

  it.each([3.5, 4.5])("preserves the total as the sound passes between clips at %s seconds", (seconds) => {
    const { outgoing, incoming } = fade.sampleAt(s(seconds));
    if (mode === "constant-gain") {
      expect(outgoing.gain + incoming.gain).toBe(1);
      expect(incoming.gain).toBe(seconds === 3.5 ? 0.25 : 0.75);
    } else {
      expect(outgoing.gain ** 2 + incoming.gain ** 2).toBeCloseTo(1, 12);
      expect(incoming.gain).toBeCloseTo(seconds === 3.5 ? Math.sin(Math.PI / 8) : Math.sin(3 * Math.PI / 8), 12);
    }
  });

  it("includes the incoming source at zero gain and keeps both through the last overlap flick", () => {
    expect(fade.sampleAt(s(3))).toEqual({
      outgoing: { sourceTime: s(7), gain: 1 },
      incoming: { sourceTime: s(10), gain: 0 },
    });
    const last = fade.sampleAt((s(5) - 1) as Flicks);
    expect(last.outgoing.sourceTime).toBe(s(9) - 1);
    expect(last.incoming.sourceTime).toBe(s(12) - 1);
    expect(last.outgoing.gain).toBeGreaterThan(0);
    expect(last.outgoing.gain).toBeCloseTo(0, 8);
    expect(last.incoming.gain).toBeCloseTo(1, 8);
  });

  it("plays either clip alone at full gain and excludes each exact end", () => {
    expect(fade.sampleAt(s(0))).toEqual({ outgoing: absent, incoming: absent });
    expect(fade.sampleAt(s(1))).toEqual({ outgoing: { sourceTime: s(5), gain: 1 }, incoming: absent });
    expect(fade.sampleAt(s(5))).toEqual({ outgoing: absent, incoming: { sourceTime: s(12), gain: 1 } });
    expect(fade.sampleAt(s(6))).toEqual({ outgoing: absent, incoming: { sourceTime: s(13), gain: 1 } });
    expect(fade.sampleAt(s(7))).toEqual({ outgoing: absent, incoming: absent });
  });

  it("fades across the whole span when both clips start and end together", () => {
    const equal = prepareAudioCrossfade(a, { ...b, timelineStart: s(1) }, mode)!;
    expect(equal.overlap).toEqual({ start: s(1), end: s(5) });
    expect(equal.sampleAt(s(3)).incoming.sourceTime).toBe(s(12));
    expect(equal.sampleAt(s(5))).toEqual({ outgoing: absent, incoming: absent });
  });
});

it("rejects gaps, touching edges, containment and reversed order", () => {
  expect(prepareAudioCrossfade(a, { ...b, timelineStart: s(6) }, "constant-gain")).toBeNull();
  expect(prepareAudioCrossfade(a, { ...b, timelineStart: s(5) }, "constant-gain")).toBeNull();
  const inside = { ...b, sourceOut: s(11) };
  expect(prepareAudioCrossfade(a, inside, "constant-gain")).toBeNull();
  expect(prepareAudioCrossfade(inside, a, "constant-gain")).toBeNull();
  expect(prepareAudioCrossfade(b, a, "constant-gain")).toBeNull();
});
