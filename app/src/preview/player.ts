/**
 * Plays a clip in the preview: the frame for each moment of the clock (the sound's), drawn by the compositor. Seeking
 * shows the exact frame at that moment; a newer seek makes an older one's frame unwanted, and it's dropped unseen.
 * Every frame taken from the decoder is closed here once it's drawn or passed over.
 */
import type { VideoSample } from "mediabunny";
import { logProblem } from "../problems.ts";
import { FLICKS_PER_SECOND } from "../shared/time.ts";
import type { Clock } from "./clock.ts";
import type { Compositor, QuarterTurns, View } from "./compositor.ts";
import type { Frames } from "./frames.ts";
import { nextShuttleSpeed, type ShuttleKey, type ShuttleSpeed } from "./shuttle.ts";

/** Frames decoded ahead while playing: enough to ride over a slow one, few enough to hold little memory at 4K. */
const AHEAD = 4;

/** Just before a cut's start: past `frames.at`'s +1 µs nudge and a whole flick below `start`, so stopping or reversing
 * before a cut lands on the last kept frame and the timeline playhead stays visible (timeline.ts › timelineAt). */
const BEFORE_CUT_SECONDS = 1e-5;

interface QueuedDecode {
  at: number;
  generation: number;
  done: (shown: boolean) => void;
  fail: (error: unknown) => void;
}

/** What's laid over each frame (the captions), given the frame's time on screen in seconds and the size in pixels the
 * picture fills; null for nothing. */
export type Overlay = (shown: { start: number; end: number }, size: { width: number; height: number }) => TexImageSource | null;

/** The part of the picture shown at a moment of the clip, in seconds (a short's window, a punch-in); null shows it all. */
export type ViewAt = ((seconds: number) => View) | null;

export class Player {
  private readonly frames: Frames;
  private clock: Clock;
  private readonly compositor: Compositor;
  private readonly duration: number;
  private readonly changed: () => void;
  private seekGeneration = 0;
  private playGeneration = 0;
  /** At most one random-access frame decode in flight for the whole player, with the newest wanted seek queued behind it. */
  private decoding = false;
  private queuedDecode: QueuedDecode | null = null;
  private queue: VideoSample[] = [];
  /** Wakes the decoder when the queue has room again: event-driven, as a polling timer is slowed to once a second in a
   * window Chromium thinks is hidden, and playing stalled (the clean-up check, 2026-11-24). */
  private queueRoom: (() => void) | null = null;
  /** The frame on the canvas, kept so it can be drawn again under a changed overlay while paused. */
  private shown: VideoSample | null = null;
  private overlay: Overlay | null = null;
  private viewAt: ViewAt = null;
  /** Stretches of the clip taken out, in seconds, already sorted and merged (`ClipEditor.cuts`): playing jumps over them
   * (the edit, src/edit/timeline.ts). A jump in the preview; export joins the pieces with a short crossfade (day 7). */
  private skips: { start: number; end: number }[] = [];
  /** Where playing stops by itself, in seconds of the clip (a stretch played to be heard: playStretch); null plays on.
   * Checked in the player's own tick, as a jump over a cut leaves the clock stopped for a moment, and a listener that
   * took that moment for a pause let the stretch play on to the clip's end (1.2.0, found 2026-12-03). */
  private stopAt: number | null = null;
  /** Current playback speed: 0 paused, 1 normal sound-synced play, ±2/4/8 or -1 for muted shuttle playback. */
  private shuttleSpeed: ShuttleSpeed = 0;
  /** The timestamp of the frame on the canvas: the checks compare it with the clock (scripts/check-preview.ts). */
  drawnTimestamp: number | null = null;
  /** The part of the picture that frame shows: the shorts check follows the speaker with it (scripts/check-shorts.ts). */
  drawnView: View | null = null;

  constructor(frames: Frames, clock: Clock, compositor: Compositor, duration: number, changed: () => void) {
    this.frames = frames;
    this.clock = clock;
    this.compositor = compositor;
    this.duration = duration;
    this.changed = changed;
  }

  /** Plays its sound from another clock (the clean voice, or the original's again), at the same moment, playing on if
   * it was. */
  replaceClock(clock: Clock): void {
    const at = this.clock.now();
    const speed = this.shuttleSpeed;
    this.stopPlaying();
    this.clock.close();
    this.clock = clock;
    this.clock.moveTo(at);
    if (speed === 1) this.resume();
    else if (speed !== 0) this.startShuttle(speed);
    this.changed();
  }

  setSkips(skips: readonly { start: number; end: number }[]): void {
    this.skips = [...skips];
  }

  /** Sets the part of the picture shown at each moment, and draws the frame showing again in it. */
  setView(viewAt: ViewAt): void {
    this.viewAt = viewAt;
    if (this.shown && !this.playing) {
      this.draw(this.shown);
      this.changed();
    }
  }

  /** Sets what's laid over each frame, and draws the frame showing again under it. */
  setOverlay(overlay: Overlay | null): void {
    this.overlay = overlay;
    if (this.shown && !this.playing) this.draw(this.shown);
  }

  get time(): number {
    return this.clock.now();
  }

  get playing(): boolean {
    return this.shuttleSpeed !== 0;
  }

  get speed(): ShuttleSpeed {
    return this.shuttleSpeed;
  }

  /** Shows the frame at `seconds`, and plays on from there if playing; a stretch being played (playStretch) ends. */
  seek(seconds: number): Promise<void> {
    this.stopAt = null;
    return this.moveTo(seconds);
  }

  /** Plays from `from` and stops by itself at `until`, across any cut between: a cut heard a second either side. A
   * seek, pause or shuttle change made meanwhile (the person's) wins. */
  async playStretch(from: number, until: number): Promise<void> {
    this.shuttleSpeed = 0;
    const seeking = this.seek(from);
    const generation = this.seekGeneration;
    const playGeneration = this.playGeneration;
    await seeking;
    if (generation !== this.seekGeneration || playGeneration !== this.playGeneration) return;
    this.stopAt = until;
    this.resume();
  }

  /** Shows the frame at `seconds`, and plays on from there if playing, keeping where a stretch stops. */
  private async moveTo(seconds: number): Promise<void> {
    const at = this.clamp(seconds);
    const speed = this.shuttleSpeed;
    this.stopPlaying();
    const playGeneration = this.playGeneration;
    this.clock.moveTo(at);
    this.changed(); // told at once, before the frame there is decoded: S pressed meanwhile splits at the new place
    let shown: boolean;
    try {
      shown = await this.decodeFrame(at);
    } catch (error) {
      this.stopPlayback();
      this.changed();
      throw error;
    }
    if (!shown || playGeneration !== this.playGeneration) return;
    if (speed === 1 && at >= this.latestKept()) {
      this.shuttleSpeed = 0;
      this.changed();
    } else if (speed === 1) {
      this.resume();
    } else if (speed !== 0) {
      this.startShuttle(speed);
    }
  }

  /** Plays on from here, to the end. */
  play(): void {
    this.stopAt = null;
    this.resume();
  }

  /** Steps the shuttle speed for J (backwards), K (stop), or L (forwards), and returns the resulting speed. */
  shuttle(key: ShuttleKey): ShuttleSpeed {
    this.setShuttleSpeed(nextShuttleSpeed(this.shuttleSpeed, key));
    return this.shuttleSpeed;
  }

  /** Sets playback to `speed`: 0 pauses, 1 plays with sound sync, other speeds step the playhead muted. */
  setShuttleSpeed(speed: ShuttleSpeed): void {
    if (speed === 0) {
      this.pause();
      return;
    }
    if (speed === 1) {
      this.play();
      return;
    }
    if (speed === this.shuttleSpeed) return;
    this.stopAt = null;
    this.startShuttle(speed);
  }

  private resume(): void {
    if (this.clock.playing && this.shuttleSpeed === 1) return;
    this.stopPlaying();
    this.invalidateDecode();
    const end = this.latestKept();
    const start = this.earliestKept();
    if (start >= end) {
      this.shuttleSpeed = 0;
      this.changed();
      return;
    }
    this.shuttleSpeed = 1;
    const from = this.clock.now() >= end ? start : this.clock.now();
    const generation = ++this.playGeneration;
    this.clock.play(from);
    void this.decodeAhead(from, generation).catch((error: unknown) => {
      if (generation === this.playGeneration) this.failDecode(error); // else it was stopped, and its reader closed under it
    });
    const tick = () => {
      if (generation !== this.playGeneration) return;
      const now = this.clock.now();
      const end = this.latestKept();
      if ((this.stopAt !== null && now >= this.stopAt) || now >= end) {
        this.pause();
        return;
      }
      const skip = this.skips.find((each) => now >= each.start && now < each.end);
      if (skip) {
        void this.moveTo(skip.end).catch((error: unknown) => this.failDecode(error)); // keeps playing from there
        return;
      }
      this.showFrameForNow();
      if (this.clock.now() >= end) {
        this.pause();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    this.changed();
  }

  /** Steps the playhead at `speed` × real time without sound output, clamping and stopping at the clip's ends. */
  private startShuttle(speed: ShuttleSpeed): void {
    let position = this.clock.now();
    this.stopPlaying();
    this.clock.moveTo(position);
    if ((speed < 0 && position <= this.earliestKept()) || (speed > 0 && position >= this.latestKept())) {
      this.shuttleSpeed = 0;
      this.changed();
      return;
    }
    this.invalidateDecode();
    this.shuttleSpeed = speed;
    const generation = ++this.playGeneration;
    let lastTick = performance.now();

    const tick = () => {
      if (generation !== this.playGeneration) return;
      const now = performance.now();
      const delta = ((now - lastTick) / 1000) * speed;
      lastTick = now;
      if (delta !== 0) position = this.stepAcrossSkips(position, delta);
      this.clock.moveTo(position);
      const atEnd = (speed < 0 && position <= this.earliestKept()) || (speed > 0 && position >= this.latestKept());
      if (atEnd) {
        this.pause();
        return;
      }
      this.changed();
      if (!this.decoding) void this.runDecode(position, ++this.seekGeneration).catch((error: unknown) => this.failDecode(error));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    this.changed();
  }

  private clamp(seconds: number): number {
    return Math.min(Math.max(0, seconds), this.duration);
  }

  private earliestKept(): number {
    const first = this.skips[0];
    return first && first.start <= 0 ? Math.min(first.end, this.duration) : 0;
  }

  private latestKept(): number {
    const last = this.skips.at(-1);
    // Cuts end on a whole flick (shared/time.ts), so one that reaches the clip's end can stop just short of it.
    return last && last.end >= this.duration - 1 / FLICKS_PER_SECOND ? Math.max(0, last.start - BEFORE_CUT_SECONDS) : this.duration;
  }

  /** Advances `from` by `delta` seconds of kept clip time, jumping over every cut crossed without losing speed. */
  private stepAcrossSkips(from: number, delta: number): number {
    if (delta > 0) {
      let position = from;
      let remaining = delta;
      for (const skip of this.skips) {
        if (skip.end <= position) continue;
        if (position >= skip.start) {
          position = skip.end;
          continue;
        }
        const before = skip.start - position;
        if (before > remaining) break;
        remaining -= before;
        position = skip.end;
      }
      return Math.min(position + remaining, this.latestKept());
    }
    let position = from;
    let remaining = -delta;
    for (let index = this.skips.length - 1; index >= 0; index--) {
      const skip = this.skips[index]!;
      if (skip.start >= position) continue;
      if (position < skip.end) {
        if (skip.start <= 0) return Math.min(skip.end, this.duration);
        position = skip.start;
        remaining = Math.max(remaining, BEFORE_CUT_SECONDS);
        continue;
      }
      const after = position - skip.end;
      if (after >= remaining) break;
      if (skip.start <= 0) return Math.min(skip.end, this.duration);
      remaining = Math.max(remaining - after, BEFORE_CUT_SECONDS);
      position = skip.start;
    }
    return Math.max(this.earliestKept(), position - remaining);
  }

  private invalidateDecode(): void {
    this.seekGeneration++;
    this.queuedDecode?.done(false);
    this.queuedDecode = null;
  }

  private decodeFrame(at: number): Promise<boolean> {
    this.invalidateDecode();
    const generation = this.seekGeneration;
    if (!this.decoding) return this.runDecode(at, generation);
    return new Promise<boolean>((resolve, reject) => {
      this.queuedDecode = { at, generation, done: resolve, fail: reject };
    });
  }

  private async runDecode(at: number, generation: number): Promise<boolean> {
    this.decoding = true;
    try {
      const sample = await this.frames.at(at);
      if (generation !== this.seekGeneration) {
        sample?.close();
        return false;
      }
      if (sample) this.show(sample);
      this.changed();
      return true;
    } catch (error) {
      // A newer seek, shuttle change or close makes this decode unwanted, and its reader may throw "Input has been
      // disposed"; rethrow only when this decode is still the wanted one.
      if (generation === this.seekGeneration) throw error;
      return false;
    } finally {
      this.decoding = false;
      const next = this.queuedDecode;
      this.queuedDecode = null;
      if (next) {
        if (next.generation === this.seekGeneration) void this.runDecode(next.at, next.generation).then(next.done, next.fail);
        else next.done(false);
      }
    }
  }

  private failDecode(error: unknown): void {
    logProblem("frame_undecoded", error);
    this.stopPlayback();
    this.changed();
  }

  pause(): void {
    const wasPlaying = this.shuttleSpeed !== 0;
    this.stopPlayback();
    if (wasPlaying && this.clock.now() > this.latestKept()) this.clock.moveTo(this.latestKept());
    this.changed();
    // Fetch the frame at the stopped position so a slow in-flight shuttle decode never leaves the picture behind.
    if (wasPlaying) void this.decodeFrame(this.clamp(this.clock.now())).catch((error: unknown) => this.failDecode(error));
  }

  close(): void {
    this.invalidateDecode();
    this.stopPlayback();
    this.changed();
    this.shown?.close();
    this.shown = null;
    this.frames.close();
    this.clock.close();
  }

  private stopPlayback(): void {
    this.stopAt = null;
    this.shuttleSpeed = 0;
    this.stopPlaying();
    this.clock.pause();
  }

  /** Draws `sample` and keeps it as the frame showing, closing the one before (or `sample` itself if drawing throws). */
  private show(sample: VideoSample): void {
    let kept = false;
    try {
      this.draw(sample);
      this.shown?.close();
      this.shown = sample;
      kept = true;
    } finally {
      if (!kept) sample.close();
    }
  }

  /** Draws the last decoded frame whose moment has come, closing those passed over. */
  private showFrameForNow(): void {
    const now = this.clock.now();
    let due: VideoSample | null = null;
    while (this.queue.length && this.queue[0]!.timestamp <= now) {
      due?.close();
      due = this.queue.shift()!;
    }
    if (due) this.wakeDecoder();
    if (due) {
      this.show(due);
      this.changed();
    }
  }

  private async decodeAhead(from: number, generation: number): Promise<void> {
    for await (const sample of this.frames.from(from)) {
      if (generation !== this.playGeneration) {
        sample.close();
        return;
      }
      this.queue.push(sample);
      while (generation === this.playGeneration && this.queue.length >= AHEAD) await new Promise<void>((resolve) => (this.queueRoom = resolve));
    }
  }

  private stopPlaying(): void {
    this.playGeneration++;
    for (const sample of this.queue) sample.close();
    this.queue = [];
    this.wakeDecoder(); // so a decoder waiting for room sees it's been stopped
  }

  private wakeDecoder(): void {
    const wake = this.queueRoom;
    this.queueRoom = null;
    wake?.();
  }

  private draw(sample: VideoSample): void {
    const frame = sample.toVideoFrame();
    try {
      // The view at the clock's moment, kept within this frame: after a cut the clock is already in the new stretch while
      // the frame showing began before it, and the export takes the same moment (export-video.ts).
      const moment = Math.min(Math.max(this.clock.now(), sample.timestamp), sample.timestamp + sample.duration - 1e-6);
      this.drawnView = this.viewAt?.(moment) ?? null;
      this.compositor.draw(frame, sample.squarePixelWidth, sample.squarePixelHeight, (sample.rotation / 90) as QuarterTurns, this.drawnView ?? undefined);
      const over = this.overlay?.({ start: sample.timestamp, end: sample.timestamp + sample.duration }, this.compositor.pictureSize);
      if (over) this.compositor.drawOverlay(over);
      this.drawnTimestamp = sample.timestamp;
    } finally {
      frame.close();
    }
  }
}
