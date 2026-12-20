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
const transcriptNone: TranscriptState = { holding: "none", caretOnMark: false, caretCut: false, searched: false, singleWord: false };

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

interface PendingDecode {
  at: number;
  resolve: () => void;
  reject: (error: Error) => void;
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
  let drawnAt: number[];
  let pending: PendingDecode[];
  let maxInFlight: number;
  let openSamples: number;
  let logProblem: ReturnType<typeof vi.fn>;
  let frames: Frames;
  let compositor: Compositor;

  const drainMicrotasks = async () => {
    for (let turn = 0; turn < 6; turn++) await Promise.resolve();
  };

  const resolveNext = async () => {
    const next = pending.shift();
    if (!next) throw new Error("Expected a pending decode");
    next.resolve();
    await drainMicrotasks();
  };

  const rejectNext = async (error: Error) => {
    const next = pending.shift();
    if (!next) throw new Error("Expected a pending decode");
    next.reject(error);
    await drainMicrotasks();
  };

  const flushDecodes = async () => {
    while (pending.length) await resolveNext();
  };

  const seekAndDraw = async (player: Player, seconds: number) => {
    const seeking = player.seek(seconds);
    await flushDecodes();
    await seeking;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (tick: () => void) => setTimeout(tick, 16));
    logProblem = vi.fn();
    vi.stubGlobal("window", { video: { logProblem } });
    drawnAt = [];
    pending = [];
    maxInFlight = 0;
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
        toVideoFrame: () => ({ timestamp, close() {} }),
        close() {
          if (!closed) {
            closed = true;
            openSamples--;
          }
        },
      } as unknown as VideoSample;
    };
    frames = {
      at: (seconds: number) =>
        new Promise<VideoSample | null>((resolve, reject) => {
          pending.push({
            at: seconds,
            resolve: () => resolve(makeSample(seconds)),
            reject,
          });
          maxInFlight = Math.max(maxInFlight, pending.length);
        }),
      async *from(seconds: number) {
        for (let step = 0; ; step++) yield makeSample(seconds + step / 30);
      },
      close() {},
    } as unknown as Frames;
    compositor = {
      draw(frame: unknown) {
        drawnAt.push((frame as { timestamp: number }).timestamp);
      },
      drawOverlay() {},
      pictureSize: { width: 16, height: 9 },
    } as unknown as Compositor;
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
    expect(drawnAt.length).toBeGreaterThan(5);
    expect(drawnAt.at(-1)).toBeGreaterThan(0.4);
    expect(drawnAt.at(-1)).toBeLessThanOrEqual(afterPlay);

    expect(player.shuttle("k")).toBe(0);
    expect(player.playing).toBe(false);
    expect(player.speed).toBe(0);
    expect(clock.playing).toBe(false);
    await flushDecodes();

    await vi.advanceTimersByTimeAsync(500);
    expect(player.time).toBeCloseTo(afterPlay, 3);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("plays backwards on J without sound and stops cleanly at 0", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 30, () => {});
    await seekAndDraw(player, 1.5);

    expect(player.shuttle("j")).toBe(-1);
    expect(player.playing).toBe(true);
    expect(clock.playing).toBe(false);

    await vi.advanceTimersByTimeAsync(500);
    await flushDecodes();
    expect(player.time).toBeGreaterThan(0.9);
    expect(player.time).toBeLessThan(1.1);
    expect(drawnAt.some((at) => at < 1.5 && at > 0.9)).toBe(true);

    // Double to -2× and run past the start: clamps and stops at 0.
    expect(player.shuttle("j")).toBe(-2);
    await vi.advanceTimersByTimeAsync(800);
    await flushDecodes();
    expect(player.playing).toBe(false);
    expect(player.speed).toBe(0);
    expect(player.time).toBe(0);
    expect(drawnAt.at(-1)).toBe(0);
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
    await flushDecodes();
    const delta2x = player.time - before2x;

    // 4× for 500 ms → ~2.0 s
    expect(player.shuttle("l")).toBe(4);
    const before4x = player.time;
    await vi.advanceTimersByTimeAsync(500);
    await flushDecodes();
    const delta4x = player.time - before4x;

    expect(delta2x).toBeGreaterThan(delta1x * 1.7);
    expect(delta4x).toBeGreaterThan(delta2x * 1.7);

    // Run to the end at 4×: clamps and stops at duration (10 s).
    await vi.advanceTimersByTimeAsync(2500);
    await flushDecodes();
    expect(player.playing).toBe(false);
    expect(player.speed).toBe(0);
    expect(player.time).toBe(10);
    expect(drawnAt.at(-1)).toBe(10);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("reverses direction cleanly and resets speed on play() and pause()", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 20, () => {});
    await seekAndDraw(player, 5);

    expect(player.shuttle("j")).toBe(-1);
    expect(player.shuttle("j")).toBe(-2);
    await vi.advanceTimersByTimeAsync(500);
    await flushDecodes();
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
    await flushDecodes();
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

  it("draws the stopped frame when K is pressed during a slow shuttle decode", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 20, () => {});
    await seekAndDraw(player, 2);
    drawnAt = [];

    player.shuttle("l");
    player.shuttle("l"); // 2×
    await vi.advanceTimersByTimeAsync(16);
    expect(pending).toHaveLength(1);
    const staleTarget = pending[0]!.at;

    // Playhead keeps moving while that first shuttle frame is still decoding.
    await vi.advanceTimersByTimeAsync(300);
    const stoppedAt = player.time;
    expect(stoppedAt).toBeGreaterThan(staleTarget + 0.4);

    player.shuttle("k");
    await flushDecodes();

    expect(drawnAt).not.toContain(staleTarget);
    expect(drawnAt.at(-1)).toBeCloseTo(stoppedAt, 3);
    expect(player.drawnTimestamp).toBeCloseTo(stoppedAt, 3);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("lets J or K win when pressed while playStretch awaits its first frame", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 20, () => {});

    const stretching = player.playStretch(5, 8);
    expect(pending).toHaveLength(1);
    expect(player.shuttle("j")).toBe(-1);

    await flushDecodes();
    await stretching;
    await vi.advanceTimersByTimeAsync(200);
    await flushDecodes();

    expect(player.speed).toBe(-1);
    expect(clock.playing).toBe(false);
    expect(player.time).toBeLessThan(4.9);

    const stretchingAgain = player.playStretch(6, 9);
    expect(player.shuttle("k")).toBe(0);
    await flushDecodes();
    await stretchingAgain;

    expect(player.playing).toBe(false);
    expect(player.speed).toBe(0);
    expect(clock.playing).toBe(false);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("never draws an old seek frame that arrives after shuttling and stopping or after a newer seek", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 20, () => {});

    const staleSeek = player.seek(1);
    expect(pending).toHaveLength(1);

    player.shuttle("l");
    player.shuttle("l"); // 2×
    await vi.advanceTimersByTimeAsync(300);
    const stoppedAt = player.time;
    player.shuttle("k");

    // Resolve the original seek first, then any follow-up decode for the stopped frame.
    await resolveNext();
    await flushDecodes();
    await staleSeek;

    expect(drawnAt).not.toContain(1);
    expect(drawnAt.at(-1)).toBeCloseTo(stoppedAt, 3);
    expect(player.drawnTimestamp).toBeCloseTo(stoppedAt, 3);

    drawnAt = [];
    const first = player.seek(2);
    const second = player.seek(7);
    await flushDecodes();
    await Promise.all([first, second]);

    expect(drawnAt).toEqual([7]);
    expect(player.drawnTimestamp).toBe(7);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("logs once and stops the shuttle when a frame decode rejects", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 20, () => {});
    await seekAndDraw(player, 2);

    player.shuttle("l");
    player.shuttle("l"); // 2×
    await vi.advanceTimersByTimeAsync(16);
    expect(pending).toHaveLength(1);

    await rejectNext(new Error("decoder failed"));

    expect(player.speed).toBe(0);
    expect(player.playing).toBe(false);
    expect(logProblem).toHaveBeenCalledTimes(1);
    const stoppedAt = player.time;

    await vi.advanceTimersByTimeAsync(300);
    expect(player.time).toBe(stoppedAt);
    expect(pending).toHaveLength(0);
    expect(logProblem).toHaveBeenCalledTimes(1);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("never draws a removed frame or parks inside a cut when shuttling backwards across it", async () => {
    const clock = new RealTimeClock();
    const reported: number[] = [];
    const player = new Player(frames, clock, compositor, 20, () => reported.push(player.time));
    player.setSkips([{ start: 3, end: 5 }]);

    await seekAndDraw(player, 5.1);
    drawnAt = [];
    reported.length = 0;

    player.setShuttleSpeed(-2);
    for (let step = 0; step < 12; step++) {
      await vi.advanceTimersByTimeAsync(16);
      await flushDecodes();
    }

    expect(player.time).toBeLessThan(3);
    expect(drawnAt.length).toBeGreaterThan(0);
    expect(drawnAt.every((at) => at < 3 || at >= 5)).toBe(true);
    expect(reported.every((at) => at < 3 || at >= 5)).toBe(true);

    // Even when a step ends right past the cut boundary, reverse lands strictly before the cut's start.
    await seekAndDraw(player, 5.032);
    drawnAt = [];
    reported.length = 0;
    player.setShuttleSpeed(-2);
    await vi.advanceTimersByTimeAsync(16); // hits 5.000
    await flushDecodes();
    await vi.advanceTimersByTimeAsync(16); // crosses [3, 5] into < 3
    await flushDecodes();

    expect(player.time).toBeLessThan(3);
    expect(drawnAt.every((at) => at < 3 || at >= 5)).toBe(true);
    expect(reported.every((at) => at < 3 || at >= 5)).toBe(true);
    player.close();
    expect(openSamples).toBe(0);
  });

  it("skips cuts shorter than one step and preserves full speed across cuts in both directions", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 20, () => {});
    player.setSkips([{ start: 3, end: 3.05 }, { start: 5, end: 7 }]);

    // 50 ms cut crossed in a single 16 ms × 8× = 128 ms step: 2.95 + 0.128 + 0.05 = 3.128.
    await seekAndDraw(player, 2.95);
    player.setShuttleSpeed(8);
    await vi.advanceTimersByTimeAsync(16);
    expect(player.time).toBeCloseTo(3.128, 3);
    player.pause();
    await flushDecodes();

    // Longer cut [5, 7] crossed from 4.95 in one 128 ms step keeps the 78 ms left over: 7.078.
    await seekAndDraw(player, 4.95);
    player.setShuttleSpeed(8);
    await vi.advanceTimersByTimeAsync(16);
    expect(player.time).toBeCloseTo(7.078, 3);
    player.pause();
    await flushDecodes();

    // Reverse across the 50 ms cut from 3.10 in one 128 ms step: 3.10 - 0.128 - 0.05 = 2.922.
    await seekAndDraw(player, 3.1);
    player.setShuttleSpeed(-8);
    await vi.advanceTimersByTimeAsync(16);
    expect(player.time).toBeCloseTo(2.922, 3);
    player.pause();
    await flushDecodes();

    player.close();
    expect(openSamples).toBe(0);
  });

  it("keeps at most one random-access decode in flight across rapid J/L speed changes", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 30, () => {});
    await seekAndDraw(player, 5);
    maxInFlight = 0;

    player.shuttle("l");
    player.shuttle("l"); // 2×
    await vi.advanceTimersByTimeAsync(16);
    expect(pending).toHaveLength(1);

    for (const key of ["l", "l", "j", "j", "j", "l", "l"] as const) {
      player.shuttle(key);
      await vi.advanceTimersByTimeAsync(16);
    }

    expect(maxInFlight).toBe(1);
    expect(pending).toHaveLength(1);

    // Resolving the stale decode lets the latest speed decode on the next tick.
    await resolveNext();
    await vi.advanceTimersByTimeAsync(16);
    expect(maxInFlight).toBe(1);
    expect(pending).toHaveLength(1);
    const current = player.time;
    await resolveNext();
    expect(drawnAt.at(-1)).toBeCloseTo(current, 3);

    player.close();
    expect(openSamples).toBe(0);
  });

  it("stops L and fast-forward at the end of the last kept piece without looping or showing a cut ending", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 10, () => {});
    player.setSkips([{ start: 8, end: 10 }]);

    for (const start of [() => expect(player.shuttle("l")).toBe(1), () => player.setShuttleSpeed(4)]) {
      await seekAndDraw(player, 7.5);
      drawnAt = [];
      start();
      await vi.advanceTimersByTimeAsync(1500);
      await flushDecodes();
      expect(player.playing).toBe(false);
      expect(player.speed).toBe(0);
      expect(player.time).toBeGreaterThan(7.9);
      expect(player.time).toBeLessThan(8);
      expect(drawnAt.length).toBeGreaterThan(0);
      expect(drawnAt.every((at) => at < 8)).toBe(true);
      expect(drawnAt.at(-1)).toBeCloseTo(8, 3);
    }

    player.close();
    expect(openSamples).toBe(0);
  });

  it("rejects a failed initial seek so clip preparation can report it, and closes samples if drawing throws", async () => {
    const clock = new RealTimeClock();
    const player = new Player(frames, clock, compositor, 10, () => {});

    const failed = expect(player.seek(0)).rejects.toThrow("corrupt clip");
    await rejectNext(new Error("corrupt clip"));
    await failed;
    expect(logProblem).not.toHaveBeenCalled();

    compositor.draw = () => {
      throw new Error("draw failed");
    };
    const drawFailed = expect(player.seek(1)).rejects.toThrow("draw failed");
    await resolveNext();
    await drawFailed;
    expect(openSamples).toBe(0);

    player.close();
  });
});
