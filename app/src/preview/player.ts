/**
 * Plays a clip in the preview: the frame for each moment of the clock (the sound's), drawn by the compositor. Seeking
 * shows the exact frame at that moment; a newer seek makes an older one's frame unwanted, and it's dropped unseen.
 * Every frame taken from the decoder is closed here once it's drawn or passed over.
 */
import type { VideoSample } from "mediabunny";
import type { Clock } from "./clock.ts";
import type { Compositor, QuarterTurns, View } from "./compositor.ts";
import type { Frames } from "./frames.ts";
import { nextShuttleSpeed, type ShuttleKey, type ShuttleSpeed } from "./shuttle.ts";

/** Frames decoded ahead while playing: enough to ride over a slow one, few enough to hold little memory at 4K. */
const AHEAD = 4;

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
  private queue: VideoSample[] = [];
  /** Wakes the decoder when the queue has room again: event-driven, as a polling timer is slowed to once a second in a
   * window Chromium thinks is hidden, and playing stalled (the clean-up check, 2026-11-24). */
  private queueRoom: (() => void) | null = null;
  /** The frame on the canvas, kept so it can be drawn again under a changed overlay while paused. */
  private shown: VideoSample | null = null;
  private overlay: Overlay | null = null;
  private viewAt: ViewAt = null;
  /** Stretches of the clip taken out, in seconds, sorted: playing jumps over them (the edit, src/edit/timeline.ts). A
   * jump in the preview; export joins the pieces with a short crossfade (day 7). */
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

  setSkips(skips: { start: number; end: number }[]): void {
    this.skips = [...skips].sort((one, other) => one.start - other.start);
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
   * seek made meanwhile (the person's) wins. */
  async playStretch(from: number, until: number): Promise<void> {
    this.shuttleSpeed = 0;
    const seeking = this.seek(from);
    const generation = this.seekGeneration;
    await seeking;
    if (generation !== this.seekGeneration) return;
    this.stopAt = until;
    this.resume();
  }

  /** Shows the frame at `seconds`, and plays on from there if playing, keeping where a stretch stops. */
  private async moveTo(seconds: number): Promise<void> {
    const at = Math.min(Math.max(0, seconds), this.duration);
    const generation = ++this.seekGeneration;
    this.stopPlaying();
    const playGeneration = this.playGeneration;
    this.clock.moveTo(at);
    const sample = await this.frames.at(at);
    if (generation !== this.seekGeneration || (playGeneration !== this.playGeneration && this.shuttleSpeed !== 0)) {
      sample?.close();
      return;
    }
    if (sample) this.show(sample);
    this.changed();
    if (this.shuttleSpeed === 1) this.resume();
    else if (this.shuttleSpeed !== 0) this.startShuttle(this.shuttleSpeed);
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
    this.shuttleSpeed = 1;
    const from = this.clock.now() >= this.duration ? 0 : this.clock.now();
    const generation = ++this.playGeneration;
    this.clock.play(from);
    void this.decodeAhead(from, generation);
    const tick = () => {
      if (generation !== this.playGeneration) return;
      const now = this.clock.now();
      if (this.stopAt !== null && now >= this.stopAt) {
        this.pause();
        return;
      }
      const skip = this.skips.find((each) => now >= each.start && now < each.end);
      if (skip) {
        void this.moveTo(skip.end); // keeps playing from there
        return;
      }
      this.showFrameForNow();
      if (this.clock.now() >= this.duration) {
        this.pause();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    this.changed();
  }

  /** Steps the playhead at `speed` × real time without sound output, clamping and stopping at 0 or `duration`. */
  private startShuttle(speed: ShuttleSpeed): void {
    let anchorTime = this.clock.now();
    this.stopPlaying();
    this.clock.moveTo(anchorTime);
    if ((speed < 0 && anchorTime <= 0) || (speed > 0 && anchorTime >= this.duration)) {
      this.shuttleSpeed = 0;
      this.changed();
      return;
    }
    this.shuttleSpeed = speed;
    const generation = ++this.playGeneration;
    const direction: 1 | -1 = speed > 0 ? 1 : -1;
    let startedAt = performance.now();
    let decoding = false;

    const decodeFrame = async (target: number): Promise<void> => {
      decoding = true;
      try {
        const sample = await this.frames.at(target);
        if (generation !== this.playGeneration) {
          sample?.close();
          return;
        }
        if (sample) {
          this.show(sample);
          this.changed();
        }
      } finally {
        decoding = false;
      }
    };

    const tick = () => {
      if (generation !== this.playGeneration) return;
      const now = performance.now();
      const raw = anchorTime + ((now - startedAt) / 1000) * speed;
      const skipped = this.skipAt(raw, direction);
      if (skipped !== raw) {
        anchorTime = skipped;
        startedAt = now;
      }
      const position = Math.min(Math.max(0, skipped), this.duration);
      this.clock.moveTo(position);
      const atEnd = (speed < 0 && position <= 0) || (speed > 0 && position >= this.duration);
      if (atEnd) {
        this.pause();
        void this.moveTo(position);
        return;
      }
      this.changed();
      // Keep at most one random-access frame decode in flight so fast shuttling never piles up the decoder.
      if (!decoding) void decodeFrame(position);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    this.changed();
  }

  private skipAt(seconds: number, direction: 1 | -1): number {
    let position = seconds;
    while (true) {
      const skip = direction > 0
        ? this.skips.find((each) => position >= each.start && position < each.end)
        : this.skips.find((each) => position > each.start && position <= each.end);
      if (!skip) return position;
      position = direction > 0 ? skip.end : skip.start;
    }
  }

  pause(): void {
    this.stopAt = null;
    this.shuttleSpeed = 0;
    this.stopPlaying();
    this.clock.pause();
    this.changed();
  }

  close(): void {
    this.seekGeneration++;
    this.pause();
    this.shown?.close();
    this.shown = null;
    this.frames.close();
    this.clock.close();
  }

  /** Draws `sample` and keeps it as the frame showing, closing the one before. */
  private show(sample: VideoSample): void {
    this.draw(sample);
    this.shown?.close();
    this.shown = sample;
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
