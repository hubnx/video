// The preview's player across the edit's jumps (src/preview/player.ts): a stretch played to be heard (a cut, a second
// either side) stops by itself at its end, though the jump over the cut leaves the clock stopped for a moment; in 1.2.0
// it played on to the clip's end.
import type { VideoSample } from "mediabunny";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Clock } from "../src/preview/clock.ts";
import type { Compositor } from "../src/preview/compositor.ts";
import type { Frames } from "../src/preview/frames.ts";
import { Player } from "../src/preview/player.ts";
import { flicksOf, secondsOf } from "../src/shared/time.ts";

/** Ten seconds of the clip go by in each real second, so a stretch plays in a fraction of a second. */
const SPEED = 10;

class FastClock implements Clock {
  playing = false;
  private from = 0;
  private started = 0;
  now(): number {
    return this.playing ? this.from + ((performance.now() - this.started) / 1000) * SPEED : this.from;
  }
  play(fromSeconds: number): void {
    this.from = fromSeconds;
    this.started = performance.now();
    this.playing = true;
  }
  pause(): void {
    this.from = this.now();
    this.playing = false;
  }
  moveTo(seconds: number): void {
    this.from = seconds;
    this.playing = false;
  }
  close(): void {}
}

const sample = (timestamp: number) => ({ timestamp, duration: 1 / 30, rotation: 0, squarePixelWidth: 16, squarePixelHeight: 9,
  toVideoFrame: () => ({ close() {} }), close() {} }) as unknown as VideoSample;
const shownAt: number[] = [];
const frames = { at: async (seconds: number) => (shownAt.push(seconds), sample(seconds)), async *from() {}, close() {} } as unknown as Frames;
const compositor = { draw() {}, drawOverlay() {}, pictureSize: { width: 16, height: 9 } } as unknown as Compositor;
const stopped = async (player: Player) => {
  for (let waited = 0; player.playing && waited < 3000; waited += 10) await new Promise((resolve) => setTimeout(resolve, 10));
  return !player.playing;
};

describe("the preview's player", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", (tick: () => void) => setTimeout(tick, 4));
    shownAt.length = 0;
  });
  afterEach(() => vi.unstubAllGlobals());

  it("plays a stretch across a cut and stops a second after it", async () => {
    const player = new Player(frames, new FastClock(), compositor, 60, () => {});
    player.setSkips([{ start: 3, end: 5 }]);
    await player.playStretch(2, 6);
    expect(await stopped(player)).toBe(true);
    expect(shownAt).toContain(5); // it jumped over the cut
    expect(player.time).toBeGreaterThanOrEqual(6);
    expect(player.time).toBeLessThan(6.5);
  });

  it("plays on to the end when the person presses Play after a stretch", async () => {
    const player = new Player(frames, new FastClock(), compositor, 8, () => {});
    await player.playStretch(1, 2);
    expect(await stopped(player)).toBe(true);
    player.play();
    expect(await stopped(player)).toBe(true);
    expect(player.time).toBeGreaterThanOrEqual(8);
  });

  it("stops at the last kept frame when the clip's length rounds down to a whole flick and its end is cut", async () => {
    const duration = 10.001667;
    const end = secondsOf(flicksOf(duration));
    expect(end).toBeLessThan(duration);
    const player = new Player(frames, new FastClock(), compositor, duration, () => {});
    player.setSkips([{ start: 8, end }]);
    await player.seek(7);
    player.play();
    expect(await stopped(player)).toBe(true);
    expect(shownAt.every((at) => at < 8)).toBe(true);
    expect(player.time).toBeGreaterThan(7);
    expect(player.time).toBeLessThan(8);
  });

  it("tells where it is as soon as it jumps a cut or seeks, before the frame there is decoded", async () => {
    const { promise: decoded, resolve } = Promise.withResolvers<void>();
    const slow = { ...frames, at: async (seconds: number) => {
      if (seconds >= 5) await decoded;
      return sample(seconds);
    } } as unknown as Frames;
    const told: number[] = [];
    const player: Player = new Player(slow, new FastClock(), compositor, 60, () => told.push(player.time));
    player.setSkips([{ start: 3, end: 5 }]);
    await player.seek(2);
    player.play();
    for (let waited = 0; !told.includes(5) && waited < 3000; waited += 10) await new Promise((next) => setTimeout(next, 10));
    expect(told.at(-1)).toBe(5);
    void player.seek(9);
    expect(told.at(-1)).toBe(9);
    player.pause();
    resolve();
  });

  it("ends the stretch when the person seeks while it plays", async () => {
    const player = new Player(frames, new FastClock(), compositor, 60, () => {});
    await player.playStretch(1, 3);
    await player.seek(10); // playing on from 10, past where the stretch would have stopped
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(player.playing).toBe(true);
    expect(player.time).toBeGreaterThan(10.5);
    player.pause();
  });
});
