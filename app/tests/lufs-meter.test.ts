/** Integrated loudness (src/shared/lufs.ts), using BS.1770's full-scale reference tone. */
import { expect, it } from "vitest";
import { gainToReach, integratedLufs } from "../src/shared/lufs.ts";

const RATE = 48_000;

function sine(frequency: number, amplitude: number, seconds: number, rate = RATE): Float32Array {
  const samples = new Float32Array(Math.round(seconds * rate));
  for (let i = 0; i < samples.length; i++) samples[i] = amplitude * Math.sin(2 * Math.PI * frequency * i / rate);
  return samples;
}

function expectLevel(measured: number | null, expected: number, tolerance = 0.1): void {
  expect(measured).not.toBeNull();
  expect(Math.abs(measured! - expected)).toBeLessThan(tolerance);
}

it("reads a full-scale 997 Hz sine as −3.01 LUFS in mono and 0 LUFS in stereo", () => {
  const tone = sine(997, 1, 10);
  expectLevel(integratedLufs([tone], RATE), -3.01);
  expectLevel(integratedLufs([tone, tone], RATE), 0);
});

it("reads a tenth of the amplitude as 20 LU lower", () => {
  expectLevel(integratedLufs([sine(997, 0.1, 10)], RATE), -23.01);
});

it("keeps the reference level at CD and speech sample rates", () => {
  for (const rate of [44_100, 16_000]) {
    expectLevel(integratedLufs([sine(997, 1, 10, rate)], rate), -3.01);
  }
});

it("attenuates deep bass and boosts high frequencies with K-weighting", () => {
  expect(integratedLufs([sine(20, 1, 2)], RATE)).toBeLessThan(-15);
  expectLevel(integratedLufs([sine(10_000, 1, 2)], RATE), 0.3);
});

it("needs four whole 100 ms steps and ignores a partial step at the end", () => {
  const tone = sine(997, 1, 0.4);
  expect(integratedLufs([tone.subarray(1)], RATE)).toBeNull();
  expectLevel(integratedLufs([tone], RATE), -3.01);
  const ending = sine(997, 1, 0.5).subarray(1);
  ending.fill(0, 0, tone.length);
  expect(integratedLufs([ending], RATE)).toBeNull();
});

it("returns no level for digital silence or a tone below the absolute gate", () => {
  expect(integratedLufs([new Float32Array(RATE)], RATE)).toBeNull();
  expect(integratedLufs([sine(997, 0.00001, 1)], RATE)).toBeNull();
});

it("counts the three overlapping blocks at a join but drops the following silence or quiet tone", () => {
  const samples = new Float32Array(10 * RATE);
  samples.set(sine(997, 0.1, 5));
  const withSilence = integratedLufs([samples], RATE);
  expectLevel(withSilence, -23, 0.3);
  expect(withSilence).toBeLessThan(-23.1);
  samples.set(sine(997, 0.001, 5), 5 * RATE);
  expectLevel(integratedLufs([samples], RATE), -23, 0.3);
});

it("keeps the absolute gate when the relative threshold falls below −70 LUFS", () => {
  const samples = new Float32Array(10 * RATE);
  samples.set(sine(997, 0.0005, 5)); // −69 LUFS
  samples.set(sine(997, 0.00025, 5), 5 * RATE); // −75 LUFS
  expectLevel(integratedLufs([samples], RATE), -69, 0.1);
});

it("requires one or two channels of equal length", () => {
  const channel = new Float32Array(RATE);
  expect(() => integratedLufs([], RATE)).toThrow(Error);
  expect(() => integratedLufs([channel, channel, channel], RATE)).toThrow(Error);
  expect(() => integratedLufs([channel, channel.subarray(1)], RATE)).toThrow(Error);
});

it("keeps both input channels unchanged", () => {
  const left = sine(997, 1, 0.5);
  const right = sine(440, 0.1, 0.5);
  const originals = [left.slice(), right.slice()];
  integratedLufs([left, right], RATE);
  expect([left, right]).toEqual(originals);
});

it("gives the linear gain needed to reach the target level", () => {
  expect(gainToReach(-23, -14)).toBe(10 ** (9 / 20));
  expect(gainToReach(-14, -14)).toBe(1);
});
