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

/** Each frame of the window shows the clip this much further on, however late a busy computer runs it. */
const STEP = 0.04;
let windowFrames = 0;

class FastClock implements Clock {
  playing = false;
  private from = 0;
  private started = 0;
  now(): number {
    return this.playing ? this.from + (windowFrames - this.started) * STEP : this.from;
  }
  play(fromSeconds: number): void {
    this.from = fromSeconds;
    this.started = windowFrames;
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
const until = async (reached: () => boolean) => {
  for (let tries = 0; !reached() && tries < 800; tries++) await new Promise((resolve) => setTimeout(resolve, 5));
  return reached();
};
const stopped = (player: Player) => until(() => !player.playing);

describe("the preview's player", () => {
  const logProblem = vi.fn();
  beforeEach(() => {
    logProblem.mockReset();
    vi.stubGlobal("window", { video: { logProblem } });
    vi.stubGlobal("requestAnimationFrame", (tick: () => void) => setTimeout(() => {
      windowFrames++;
      tick();
    }, 4));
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
    expect(shownAt.at(-1)).toBeCloseTo(8, 3); // the last one kept, not one from before it stopped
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
    expect(await until(() => told.includes(5))).toBe(true);
    expect(told.at(-1)).toBe(5);
    void player.seek(9);
    expect(told.at(-1)).toBe(9);
    player.pause();
    resolve();
  });

  it("stops, and logs why, when the frames after the first can't be decoded, unless it had been stopped by then", async () => {
    const { promise: failing, reject } = Promise.withResolvers<never>();
    const broken = { ...frames, from: () => ({ [Symbol.asyncIterator]: () => ({ next: () => failing }) }) } as unknown as Frames;
    const player = new Player(broken, new FastClock(), compositor, 60, () => {});
    player.play();
    player.pause();
    player.play();
    expect(await until(() => player.time > 1)).toBe(true);
    reject(new Error("the decoder failed"));
    expect(await stopped(player)).toBe(true);
    expect(player.time).toBeLessThan(10);
    expect(logProblem.mock.calls.map(([what]) => what)).toEqual(["frame_undecoded"]); // once: not for the play that was stopped
  });

  it("ends the stretch when the person seeks while it plays", async () => {
    const player = new Player(frames, new FastClock(), compositor, 60, () => {});
    await player.playStretch(1, 3);
    await player.seek(10); // playing on from 10, past where the stretch would have stopped
    expect(await until(() => player.time > 13)).toBe(true);
    expect(player.playing).toBe(true);
    player.pause();
  });
});
