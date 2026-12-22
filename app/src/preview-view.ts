/**
 * The preview: the video drawn on a canvas with its captions, play and pause, the time, and a bar to move through it.
 * The bar gives way to the timeline on day 5 (docs/plan.md › Build order). The canvas carries the drawn frame's time and
 * the clock's as data, which the preview check reads (scripts/check-preview.ts).
 */
import { element } from "./dom.ts";
import { captionAt, drawCaption, type CaptionLook, type CaptionStyle } from "./preview/captions.ts";
import { SoundClock, SteadyClock } from "./preview/clock.ts";
import { Compositor } from "./preview/compositor.ts";
import { Frames } from "./preview/frames.ts";
import { Player, type ViewAt } from "./preview/player.ts";
import type { ShuttleKey, ShuttleSpeed } from "./preview/shuttle.ts";
import { logProblem } from "./problems.ts";
import type { CaptionLine } from "./shared/transcript.ts";
import { flicksOf } from "./shared/time.ts";
import { words } from "./words.ts";

/** "1:05" or "1:02:05". */
export function clockTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const [hours, minutes, rest] = [Math.floor(whole / 3600), Math.floor((whole % 3600) / 60), whole % 60];
  const two = (value: number) => String(value).padStart(2, "0");
  return hours ? `${hours}:${two(minutes)}:${two(rest)}` : `${minutes}:${two(rest)}`;
}

export interface Preview {
  element: HTMLElement;
  /** The picture, which a short's frame is dragged on (shorts/frame-drag.ts). */
  canvas: HTMLCanvasElement;
  seek(seconds: number): void;
  /** The captions to draw, their style and look; an empty list draws none. */
  setCaptions(captions: readonly CaptionLine[], style: CaptionStyle, look: CaptionLook): void;
  /** The part of the picture shown at each moment (shorts/framing.ts); null for all of it. */
  setView(viewAt: ViewAt): void;
  /** Called with the clip's time at each frame drawn and each seek. */
  onTime(listener: (seconds: number) => void): void;
  /** The stretches taken out, which playing jumps over. */
  setSkips(skips: { start: number; end: number }[]): void;
  /** Plays from `seconds` to `until`, then stops: to hear a cut just made. */
  playStretch(seconds: number, until: number): void;
  /** Where in the clip the preview is, in seconds. */
  readonly time: number;
  /** Whether it's playing: Space in the transcript plays from the caret, or pauses (transcript-view.ts). */
  readonly playing: boolean;
  togglePlay(): void;
  pause(): void;
  /** Steps the shuttle speed for J (backwards), K (stop) or L (forwards), and returns the resulting speed. */
  shuttle(key: ShuttleKey): ShuttleSpeed;
  /** Plays the sound of the file at `address` (the clean voice) in place of the clip's own, or the clip's own again with
   * null. */
  useSound(address: string | null): Promise<void>;
}

/** The preview of the file at `address`, or null when this computer can't decode its picture. */
export async function previewView(address: string, duration: number): Promise<Preview | null> {
  const frames = await Frames.open(address);
  if (!frames) return null;
  const soundOf = async (from: string) => (await SoundClock.open(from)) ?? new SteadyClock();
  const clock = await soundOf(address);
  const canvas = element("canvas", { className: "preview-canvas", attributes: { "aria-label": words.preview.label } });
  const compositor = new Compositor(canvas);
  const playButton = element("button", { type: "button", className: "play" });
  const time = element("span", { className: "preview-time" });
  const bar = element("input", { type: "range", className: "preview-bar", min: "0", max: String(duration), step: "any", value: "0",
    attributes: { "aria-label": words.preview.position } });
  const timeListeners: ((seconds: number) => void)[] = [];

  const showTime = () => {
    time.textContent = `${clockTime(player.time)} / ${clockTime(duration)}`;
    if (!bar.matches(":active")) bar.value = String(player.time); // held, it's where the person has it
    // Its played part, drawn by styles.css › .preview-bar from this share.
    bar.style.setProperty("--played", `${duration > 0 ? (Number(bar.value) / duration) * 100 : 0}%`);
    for (const listener of timeListeners) listener(player.time);
  };
  const update = () => {
    playButton.textContent = player.playing ? words.preview.pause : words.preview.play;
    canvas.dataset.drawn = String(player.drawnTimestamp ?? "");
    canvas.dataset.clock = String(player.time);
    canvas.dataset.view = player.drawnView ? JSON.stringify(player.drawnView) : "";
    showTime();
  };
  const player = new Player(frames, clock, compositor, duration, update);
  const moving = (move: Promise<void>) => void move.catch((error: unknown) => logProblem("frame_undecoded", error));
  playButton.addEventListener("click", () => (player.playing ? player.pause() : player.play()));
  bar.addEventListener("input", () => moving(player.seek(Number(bar.value))));
  // Let go, it goes back to where the player is, which may have stopped meanwhile (:active is gone by the next frame).
  for (const end of ["pointerup", "pointercancel"]) bar.addEventListener(end, () => requestAnimationFrame(showTime));

  // The captions' own canvas, the picture's size, laid over each frame (compositor.ts › drawOverlay).
  const overlay = new OffscreenCanvas(1, 1);
  const overlayContext = overlay.getContext("2d")!;
  const setCaptions = (captions: readonly CaptionLine[], style: CaptionStyle, look: CaptionLook) => {
    player.setOverlay(captions.length ? (shown, size) => {
      if (overlay.width !== size.width || overlay.height !== size.height) [overlay.width, overlay.height] = [size.width, size.height];
      const frame = { start: flicksOf(shown.start), end: flicksOf(shown.end) };
      // The caption showing at the frame's middle; its lit word, the last said while the frame shows.
      drawCaption(overlayContext, overlay.width, overlay.height, captionAt(captions, flicksOf((shown.start + shown.end) / 2)), frame, style, look);
      return overlay;
    } : null);
  };
  await player.seek(0);

  return {
    element: element("div", { className: "preview" }, canvas, element("div", { className: "preview-controls" }, playButton, bar, time)),
    canvas,
    seek: (seconds) => moving(player.seek(seconds)),
    setCaptions,
    setView: (viewAt) => player.setView(viewAt),
    onTime: (listener) => timeListeners.push(listener),
    setSkips: (skips) => player.setSkips(skips),
    get time() {
      return player.time;
    },
    get playing() {
      return player.playing;
    },
    togglePlay: () => (player.playing ? player.pause() : player.play()),
    pause: () => player.pause(),
    shuttle: (key) => player.shuttle(key),
    useSound: async (other) => player.replaceClock(await soundOf(other ?? address)),
    playStretch: (seconds, until) => moving(player.playStretch(seconds, until)),
  };
}
