import { afterEach, describe, expect, it, vi } from "vitest";
import { player } from "../phone/player.ts";
import { flicksOf as s } from "../src/shared/time.ts";

class Video {
  paused = true;
  ended = false;
  muted = false;
  hidden = false;
  seeking = false;
  readyState = 4;
  src = "";
  preload = "auto";
  private time = 0;
  onerror: (() => void) | null = null;
  onseeked: (() => void) | null = null;
  onloadedmetadata: (() => void) | null = null;
  get currentTime() { return this.time; }
  set currentTime(time: number) { this.time = time; this.seeking = true; }
  finish() { this.seeking = false; this.onseeked?.(); }
  reach(time: number) { this.time = time; }
  async play() { this.paused = false; }
  pause() { this.paused = true; }
  load() {}
  removeAttribute(key: string) { if (key === "src") this.src = ""; }
}

const part = (from: number, to: number) => ({ clipId: "film", from: s(from), to: s(to) });

function setup(parts = [part(0, 2), part(4, 5), part(6, 8)]) {
  let next: (() => void) | undefined;
  vi.stubGlobal("requestAnimationFrame", (callback: () => void) => { next = callback; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { next = undefined; });
  const page = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal("document", page);
  const first = new Video(), second = new Video();
  const film = { file: new File([], "film"), width: 640, height: 480, frameRate: 25, length: s(8), sound: "some" } as const;
  const playback = player(film, [first, second] as unknown as [HTMLVideoElement, HTMLVideoElement], vi.fn(), vi.fn());
  playback.show(s(0), parts);
  return { first, second, playback, page, tick: () => next?.() };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the phone player", () => {
  it("marks both films so that an iPhone loads them at the first jump", () => {
    const { first, second } = setup();
    expect([first.preload, second.preload]).toEqual(["metadata", "metadata"]);
  });

  it("swaps at a cut and prepares the following piece on the first element", () => {
    const { first, second, playback, tick } = setup();
    expect(first.src).toBe(second.src);
    expect(first.currentTime).toBe(.001);
    expect(second.currentTime).toBe(4.001);
    expect(second).toMatchObject({ muted: true, hidden: true, paused: true });
    first.finish();
    second.finish();
    playback.play();
    first.reach(2.01);
    tick();
    expect(first).toMatchObject({ muted: true, hidden: true, paused: true, currentTime: 6.001 });
    expect(second).toMatchObject({ muted: false, hidden: false, paused: false });
    second.reach(4.5);
    tick();
    expect(playback.moment).toBe(s(2.5));
  });

  it.each(["ready", "seeking"])("pauses across a cut between ticks with the next video %s", state => {
    const { first, second, playback, tick } = setup();
    first.finish();
    if (state === "ready") second.finish();
    playback.play();
    first.reach(2.01);
    playback.pause();
    tick();
    expect(playback.moment).toBe(s(2));
    expect(second).toMatchObject({ hidden: false, paused: true, currentTime: 4.001 });
  });

  it.each(["first", "second"] as const)("stops on a decode failure on the %s video", which => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const screen = setup();
    screen.first.finish();
    screen.playback.play();
    screen.first.reach(2);
    screen.tick();
    screen[which].onerror?.();
    expect(screen.playback.playing).toBe(false);
  });

  it("holds a picture until the next seek and decode finish", () => {
    const { first, second, playback, tick } = setup();
    first.finish();
    playback.play();
    first.reach(2);
    tick();
    expect(first).toMatchObject({ hidden: false, paused: true });
    expect(first.currentTime).toBeCloseTo(1.961);
    expect(playback.moment).toBe(s(1.96));
    second.readyState = 1;
    second.finish();
    tick();
    expect(second.paused).toBe(true);
    second.readyState = 2;
    tick();
    expect(second).toMatchObject({ hidden: false, paused: false });
  });

  it("plays straight across two splits, stops at the end and starts again", () => {
    const { first, second, playback, tick } = setup([part(1, 2), part(2, 4), part(4, 6)]);
    first.finish();
    playback.play();
    for (const time of [2, 4, 5]) {
      first.reach(time);
      tick();
      expect(playback.moment).toBe(s(time - 1));
      expect(second.currentTime).toBe(0);
      expect(first.paused).toBe(false);
    }
    first.reach(6);
    tick();
    expect(playback.playing).toBe(false);
    expect(first.currentTime).toBeCloseTo(5.961);
    expect(playback.moment).toBe(s(5));
    first.finish();
    playback.play();
    expect(first.currentTime).toBe(1.001);
    expect(playback.moment).toBe(0);
  });

  it("keeps only the latest seek, including a seek before metadata", () => {
    const { first, playback } = setup();
    playback.show(s(1));
    playback.show(s(2.035));
    expect(first.currentTime).toBe(.001);
    first.finish();
    expect(first.currentTime).toBe(4.001);
    first.finish();
    first.readyState = 0;
    playback.show(s(3.5));
    first.readyState = 1;
    first.onloadedmetadata!();
    expect(first.currentTime).toBeCloseTo(6.481);
  });

  it("ignores the refusal of a play cancelled by a seek", async () => {
    const { first, playback } = setup();
    const pending = Promise.withResolvers<void>();
    vi.spyOn(first, "play").mockReturnValueOnce(pending.promise);
    playback.play();
    playback.show(s(1));
    playback.play();
    pending.reject(new Error());
    await Promise.resolve();
    expect(playback.playing).toBe(true);
    playback.close();
  });

  it("pauses when hidden or refused and releases the URL and listeners", async () => {
    const { first, second, playback, page, tick } = setup();
    const revoke = vi.spyOn(URL, "revokeObjectURL"), remove = vi.spyOn(page, "removeEventListener");
    const url = first.src;
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(first, "play").mockRejectedValueOnce(new Error());
    playback.play();
    await Promise.resolve();
    expect(playback.playing).toBe(false);
    expect(log).toHaveBeenCalledWith("phone-play");
    playback.play();
    page.hidden = true;
    page.dispatchEvent(new Event("visibilitychange"));
    expect(first.paused).toBe(true);
    playback.close();
    tick();
    expect(remove).toHaveBeenCalledWith("visibilitychange", expect.any(Function));
    expect(revoke).toHaveBeenCalledWith(url);
    for (const video of [first, second]) expect(video).toMatchObject({ src: "", onseeked: null, onloadedmetadata: null });
  });
});
