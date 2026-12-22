import { describe, expect, it } from "vitest";
import type { Stretch } from "../src/shared/cuts.ts";
import { musicDucking } from "../src/shared/music-ducking.ts";
import type { Segment } from "../src/shared/project.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

const at = (start: number, end: number): Stretch => ({ start: flicksOf(start), end: flicksOf(end) });
const piece = (from: number, to: number): Segment => ({ clipId: "a", from: flicksOf(from), to: flicksOf(to) });
const whole = [piece(0, 10)];
const options = { lowGain: 0.25, attack: flicksOf(0.2), release: flicksOf(0.4) };

describe("music under speech", () => {
  it("dips linearly before speech, holds through it and rises linearly afterwards", () => {
    const gain = musicDucking([at(2, 3)], whole, options);
    expect(gain(flicksOf(0))).toBe(1);
    expect(gain(flicksOf(1.8))).toBe(1);
    expect(gain(flicksOf(1.9))).toBeCloseTo(0.625);
    expect(gain(flicksOf(2))).toBe(0.25);
    expect(gain(flicksOf(2.5))).toBe(0.25);
    expect(gain(flicksOf(3))).toBe(0.25);
    expect(gain(flicksOf(3.2))).toBeCloseTo(0.625);
    expect(gain(flicksOf(3.4))).toBe(1);
    expect(gain(flicksOf(9))).toBe(1);
  });

  it("allows silence or unchanged gain and uses the chosen ramp lengths", () => {
    const speech = [at(2, 3)];
    const gain = musicDucking(speech, whole, { lowGain: 0, attack: flicksOf(1), release: flicksOf(2) });
    expect(gain(flicksOf(1.25))).toBeCloseTo(0.75);
    expect(gain(flicksOf(2.5))).toBe(0);
    expect(gain(flicksOf(3.5))).toBeCloseTo(0.25);
    expect(musicDucking(speech, whole, { ...options, lowGain: 1 })(flicksOf(2.5))).toBe(1);
  });

  it("starts low when speech starts at zero, including when a trim opens mid-sentence", () => {
    const speech = [at(0, 3)];
    expect(musicDucking(speech, whole, options)(flicksOf(0))).toBe(0.25);
    expect(musicDucking(speech, [piece(2, 6)], options)(flicksOf(0))).toBe(0.25);
  });

  it("stays at full gain without a sound map, with no speech or with speech cut exactly at both edges", () => {
    const kept = [piece(0, 2), piece(4, 8)];
    for (const speech of [undefined, [], [at(2, 4)]]) {
      const gain = musicDucking(speech, kept, options);
      expect(gain(flicksOf(1.9))).toBe(1);
      expect(gain(flicksOf(2))).toBe(1);
      expect(gain(flicksOf(2.2))).toBe(1);
    }
  });

  it("keeps both sides of speech split by a cut and releases at its new end", () => {
    const gain = musicDucking([at(1, 6)], [piece(0, 2), piece(5, 10)], options);
    expect(gain(flicksOf(1.5))).toBe(0.25);
    expect(gain(flicksOf(2))).toBe(0.25);
    expect(gain(flicksOf(2.5))).toBe(0.25);
    expect(gain(flicksOf(3.2))).toBeCloseTo(0.625);
    expect(gain(flicksOf(4))).toBe(1);
  });

  it("moves later speech earlier by all the time cut, including a trim at the start", () => {
    const gain = musicDucking([at(8, 9)], [piece(1, 3), piece(4, 5), piece(7, 13)], options);
    expect(gain(flicksOf(3.9))).toBeCloseTo(0.625);
    expect(gain(flicksOf(4.5))).toBe(0.25);
    expect(gain(flicksOf(5.2))).toBeCloseTo(0.625);
    expect(gain(flicksOf(8))).toBe(1);
  });

  it("holds through consecutive gaps up to release plus attack, measured after cuts", () => {
    const gain = musicDucking([at(1, 2), at(4.6, 5), at(5.2, 6)], [piece(0, 2.3), piece(4.3, 8)], options);
    expect(gain(flicksOf(2.4))).toBe(0.25);
    expect(gain(flicksOf(3.1))).toBe(0.25);
    expect(gain(flicksOf(4.2))).toBeCloseTo(0.625);
  });

  it("returns to full gain for a gap even one flick longer than both ramps", () => {
    const later = { start: (flicksOf(2.6) + 1) as Flicks, end: flicksOf(4) };
    const gain = musicDucking([at(1, 2), later], whole, options);
    expect(gain(flicksOf(2.2))).toBeCloseTo(0.625);
    expect(gain(flicksOf(2.4))).toBe(1);
    expect(gain(flicksOf(2.5))).toBeCloseTo(0.625);
  });

  it("merges unordered, overlapping speech and allows backward seeks without changing the inputs", () => {
    const speech = [at(7, 8), at(2, 4), at(1, 3), at(5, 6)];
    const pieces = [piece(0, 5), piece(5, 10)];
    const before = structuredClone({ speech, pieces, options });
    const gain = musicDucking(speech, pieces, options);
    expect(gain(flicksOf(7.5))).toBe(0.25);
    expect(gain(flicksOf(3.8))).toBe(0.25);
    expect(gain(flicksOf(4.6))).toBe(1);
    expect(gain(flicksOf(1.2))).toBe(0.25);
    expect({ speech, pieces, options }).toEqual(before);
  });
});
