/**
 * J, K and L shuttle playback: the speed state machine (src/preview/shuttle.ts), key routing through src/key-routing.ts,
 * and playback speed in Player (src/preview/player.ts).
 */
import type { VideoSample } from "mediabunny";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { transcriptCommand, windowCommand, type KeyPress, type TranscriptState, type WindowState } from "../src/key-routing.ts";
import type { Clock } from "../src/preview/clock.ts";
import type { Compositor } from "../src/preview/compositor.ts";
import type { Frames } from "../src/preview/frames.ts";
import { Player } from "../src/preview/player.ts";
import { MAX_SHUTTLE_SPEED, nextShuttleSpeed, SHUTTLE_SPEEDS, type ShuttleSpeed } from "../src/preview/shuttle.ts";

const press = (key: string, held: Partial<Omit<KeyPress, "key">> = {}): KeyPress =>
  ({ key, shift: false, alt: false, control: false, meta: false, repeat: false, ...held });
const anywhere: WindowState = { handled: false, typing: false, dialogOpen: false, previewReady: true };
const transcriptNone: TranscriptState = { holding: "none", caretOnMark: false, caretCut: false, searched: false };

/** Real-time fake clock (1 s of clip per real second) that tracks whether sound output is running. */
class RealTimeClock implements Clock {
  playing = false;
  private from = 0;
  private started = 0;
  now(): number {
    return this.playing ? this.from + (performance.now() - this.started) / 1000 : this.from;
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
  close(): void {
    this.pause();
  }
}

describe("nextShuttleSpeed", () => {
  it("ramps forward from 0 on L: 0 → 1 → 2 → 4 → 8 → 8", () => {
    const seen: ShuttleSpeed[] = [];
    let speed: ShuttleSpeed = 0;
    for (let step = 0; step < 5; step++) {
      speed = nextShuttleSpeed(speed, "l");
      seen.push(speed);
    }
    expect(seen).toEqual([1, 2, 4, 8, MAX_SHUTTLE_SPEED]);
  });

  it("ramps backwards from 0 on J: 0 → -1 → -2 → -4 → -8 → -8", () => {
    const seen: ShuttleSpeed[] = [];
    let speed: ShuttleSpeed = 0;
    for (let step = 0; step < 5; step++) {
      speed = nextShuttleSpeed(speed, "j");
      seen.push(speed);
    }
    expect(seen).toEqual([-1, -2, -4, -8, -MAX_SHUTTLE_SPEED]);
  });

  it("stops to 0 on K from every speed", () => {
    for (const speed of SHUTTLE_SPEEDS) {
      expect(nextShuttleSpeed(speed, "k")).toBe(0);
    }
  });

  it("reverses direction at 1× when pressing L from reverse or J from forward", () => {
    for (const reverse of [-1, -2, -4, -8] as const) {
      expect(nextShuttleSpeed(reverse, "l")).toBe(1);
    }
    for (const forward of [1, 2, 4, 8] as const) {
      expect(nextShuttleSpeed(forward, "j")).toBe(-1);
    }
  });
});

describe("J, K and L key routing", () => {
  it("maps lowercase and uppercase J, K and L to shuttle commands", () => {
    expect(windowCommand(press("j"), anywhere)).toBe("shuttle-back");
    expect(windowCommand(press("J", { shift: true }), anywhere)).toBe("shuttle-back");
    expect(windowCommand(press("k"), anywhere)).toBe("shuttle-stop");
    expect(windowCommand(press("K", { shift: true }), anywhere)).toBe("shuttle-stop");
    expect(windowCommand(press("l"), anywhere)).toBe("shuttle-forward");
    expect(windowCommand(press("L", { shift: true }), anywhere)).toBe("shuttle-forward");
  });

  it("ignores J, K and L on key repeat, in text boxes, in dialogs, when handled, without preview, or with ⌘/Ctrl", () => {
    for (const key of ["j", "k", "l"]) {
      expect(windowCommand(press(key, { repeat: true }), anywhere)).toBeNull();
      expect(windowCommand(press(key), { ...anywhere, typing: true })).toBeNull();
      expect(windowCommand(press(key), { ...anywhere, dialogOpen: true })).toBeNull();
      expect(windowCommand(press(key), { ...anywhere, handled: true })).toBeNull();
      expect(windowCommand(press(key), { ...anywhere, previewReady: false })).toBeNull();
      expect(windowCommand(press(key, { meta: true }), anywhere)).toBeNull();
      expect(windowCommand(press(key, { control: true }), anywhere)).toBeNull();
    }
  });

  it("still swallows J, K and L in the transcript so typing never shuttles", () => {
    for (const key of ["j", "k", "l", "J", "K", "L"]) {
      expect(transcriptCommand(press(key), transcriptNone, true)).toEqual({ kind: "nothing" });
      expect(transcriptCommand(press(key), transcriptNone, false)).toEqual({ kind: "nothing" });
    }
  });
});

describe("Player shuttle playback", () => {
  let shownAt: number[];
  let openSamples: number;
  let frames: Frames;
  let compositor: Compositor;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (tick: () => void) => setTimeout(tick, 16));
    shownAt = [];
    openSamples = 0;
    const makeSample = (timestamp: number): VideoSample => {
      openSamples++;
      let closed = false;
      return {
        timestamp,
        duration: 1 / 30,
        rotation: 0,
        squarePixelWidth: 16,
        squarePixelHeight: 9,
        toVideoFrame: () => ({ close() {} }),
        close() {
          if (!closed) {
            closed = true;
            openSamples--;
          }
        },
      } as unknown as VideoSample;
    };
    frames = {
      at: async (seconds: number) => {
        shownAt.push(seconds);
        return makeSample(seconds);
      },
      async *from() {},
      close() {},
    } as unknown as Frames;
    compositor = { draw() {}, drawOverlay() {}, pictureSize: { width: 16, height: 9 } } as unknown as Compositor;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("plays forward on L with sound sync and stops on K", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 30, () => {});
    expect(player.shuttle("l")).toBe(1);
    expect(player.playing).toBe(true);
    expect(player.speed).toBe(1);
    expect(clock.playing).toBe(true);

    await vi.advanceTimersByTimeAsync(500);
    const afterPlay = player.time;
    expect(afterPlay).toBeGreaterThanOrEqual(0.45);
    expect(afterPlay).toBeLessThan(0.6);

    expect(player.shuttle("k")).toBe(0);
    expect(player.playing).toBe(false);
    expect(player.speed).toBe(0);
    expect(clock.playing).toBe(false);

    await vi.advanceTimersByTimeAsync(500);
    expect(player.time).toBeCloseTo(afterPlay, 3);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("plays backwards on J without sound and stops cleanly at 0", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 30, () => {});
    await player.seek(1.5);

    expect(player.shuttle("j")).toBe(-1);
    expect(player.playing).toBe(true);
    expect(clock.playing).toBe(false);

    await vi.advanceTimersByTimeAsync(500);
    expect(player.time).toBeGreaterThan(0.9);
    expect(player.time).toBeLessThan(1.1);

    // Double to -2× and run past the start: clamps and stops at 0.
    expect(player.shuttle("j")).toBe(-2);
    await vi.advanceTimersByTimeAsync(800);
    expect(player.playing).toBe(false);
    expect(player.speed).toBe(0);
    expect(player.time).toBe(0);
    expect(shownAt.at(-1)).toBe(0);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("advances faster at 2× and 4× than 1× and stops cleanly at duration", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 10, () => {});

    // 1× for 500 ms → ~0.5 s
    expect(player.shuttle("l")).toBe(1);
    await vi.advanceTimersByTimeAsync(500);
    const delta1x = player.time;

    // 2× for 500 ms → ~1.0 s (sound muted)
    expect(player.shuttle("l")).toBe(2);
    expect(clock.playing).toBe(false);
    const before2x = player.time;
    await vi.advanceTimersByTimeAsync(500);
    const delta2x = player.time - before2x;

    // 4× for 500 ms → ~2.0 s
    expect(player.shuttle("l")).toBe(4);
    const before4x = player.time;
    await vi.advanceTimersByTimeAsync(500);
    const delta4x = player.time - before4x;

    expect(delta2x).toBeGreaterThan(delta1x * 1.7);
    expect(delta4x).toBeGreaterThan(delta2x * 1.7);

    // Run to the end at 4×: clamps and stops at duration (10 s).
    await vi.advanceTimersByTimeAsync(2500);
    expect(player.playing).toBe(false);
    expect(player.speed).toBe(0);
    expect(player.time).toBe(10);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("reverses direction cleanly and resets speed on play() and pause()", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 20, () => {});
    await player.seek(5);

    expect(player.shuttle("j")).toBe(-1);
    expect(player.shuttle("j")).toBe(-2);
    await vi.advanceTimersByTimeAsync(500);
    const afterReverse = player.time;
    expect(afterReverse).toBeLessThan(4.2);

    // L from reverse returns to normal 1× playback with sound clock running.
    expect(player.shuttle("l")).toBe(1);
    expect(clock.playing).toBe(true);
    await vi.advanceTimersByTimeAsync(500);
    expect(player.time).toBeGreaterThan(afterReverse + 0.4);

    // play() from fast shuttle resets speed to 1×; pause() resets to 0.
    expect(player.shuttle("l")).toBe(2);
    expect(player.speed).toBe(2);
    player.play();
    expect(player.speed).toBe(1);
    expect(clock.playing).toBe(true);
    player.pause();
    expect(player.speed).toBe(0);
    expect(player.playing).toBe(false);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("stays stopped when pressing J at time 0", () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 10, () => {});
    expect(player.shuttle("j")).toBe(0);
    expect(player.playing).toBe(false);
    expect(player.time).toBe(0);
    player.close();
  });

  it("jumps over cuts when shuttling both forwards and backwards", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 20, () => {});
    player.setSkips([{ start: 3, end: 5 }]);

    await player.seek(2.5);
    player.setShuttleSpeed(2);
    await vi.advanceTimersByTimeAsync(400); // crosses 3 → jumps to 5
    expect(player.time).toBeGreaterThanOrEqual(5);

    player.setShuttleSpeed(-2);
    await vi.advanceTimersByTimeAsync(500); // crosses 5 going back → jumps to 3
    expect(player.time).toBeLessThanOrEqual(3);
    player.close();
    expect(openSamples).toBe(0);
  });
});
