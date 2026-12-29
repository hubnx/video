/** Saves the edited film as an MP4, on the phone's own encoders, to a file the page can hand to the phone. */
import { Mp4OutputFormat, Output, Quality, StreamTarget, VideoSampleSink, VideoSampleSource,
  type EncodedPacket, type Input, type InputVideoTrack, type VideoSample } from "mediabunny";
import { timelineLength } from "../src/edit/timeline.ts";
import { canExportCodec, encoderAcceleration } from "../src/export/export-video.ts";
import { exportBitrate, exportDimensions, SHORTS_DIMENSIONS, sizesFor, type ExportSize } from "../src/export/presets.ts";
import type { View } from "../src/preview/layer-rect.ts";
import type { Segment } from "../src/shared/project.ts";
import { frameStart, secondsOf, type Flicks } from "../src/shared/time.ts";
import { emptyFolder } from "./storage.ts";
import { soundSource, writeSound } from "./sound.ts";
import { filmAudio, filmInput, type Film } from "./film.ts";
import { ASPECTS, type Shape } from "./shape.ts";

export interface SaveSize {
  name: ExportSize;
  width: number;
  height: number;
  bitrate: number;
}

export interface SavePlan {
  film: Film;
  /** What is kept, in order (src/edit/timeline.ts › joinedSegments). */
  segments: readonly Segment[];
  /** The part of the upright picture that is saved (shape.ts › viewOf). */
  view: View;
  size: SaveSize;
  /** The file's name, ending in .mp4. */
  name: string;
}

/** Why a save didn't end in a file, for words.ts to say. */
export type SaveProblem = "noRoom" | "stopped" | "cannotSave";

export class SaveFailed extends Error {
  readonly problem: SaveProblem;

  constructor(problem: SaveProblem, cause?: unknown) {
    super(`SAVE_FAILED: ${problem}`, { cause });
    this.problem = problem;
  }
}

export function sizes({ width, height, frameRate }: Film, shape: Shape): SaveSize[] {
  const aspect = ASPECTS[shape];
  if (aspect === null) return sizesFor(width, height).map(name => ({
    name, ...exportDimensions(width, height, name), bitrate: exportBitrate(name, frameRate),
  }));
  const wide = SHORTS_DIMENSIONS.width;
  return [{ name: "1080p", width: wide, height: Math.round(wide / aspect), bitrate: exportBitrate("1080p", frameRate) }];
}

/** The sizes this device can save the film at in a shape, smallest first, or none when it can't encode a video at all. */
export async function saveSizes(film: Film, shape: Shape): Promise<SaveSize[]> {
  const available: SaveSize[] = [];
  for (const size of sizes(film, shape)) {
    if (await canExportCodec("avc", { ...size, frameRate: film.frameRate })) available.push(size);
  }
  return available;
}

/** Draws the chosen part of a frame at the saved size. The whole frame is placed so that the canvas's edges cut it: asked for a
 *  part of a video frame, Safari's engine squeezes the whole of it in (26.2). */
export function partDrawer(view: View, { width, height }: Pick<SaveSize, "width" | "height">) {
  // Never rounded: a part at the film's edge would end before the canvas does, and leave a black line there.
  const whole = { width: width / view.width, height: height / view.height };
  const context = new OffscreenCanvas(width, height).getContext("2d", { alpha: false });
  if (!context) throw new Error("EXPORT_NO_CANVAS");
  context.imageSmoothingQuality = "high";
  return (frame: VideoSample) => {
    context.clearRect(0, 0, width, height); // or a frame that is transparent somewhere shows the one before it
    frame.draw(context, -view.left * whole.width, -view.top * whole.height, whole.width, whole.height);
    return context.canvas;
  };
}

/** Encoders write a canvas's pictures in limited range. Safari's engine reports the canvas's own full range instead, and players
 *  believe the file: black turns grey. */
export function labelRange(_packet: EncodedPacket, meta: EncodedVideoChunkMetadata | undefined) {
  const config = meta?.decoderConfig;
  if (config?.colorSpace) config.colorSpace = { ...config.colorSpace, fullRange: false };
}

// Feed the decoder lazily, even for a long uncut recording.
export function* moments(plan: SavePlan, frames: number, first: number) {
  let index = 0, start = 0;
  for (const { from, to } of plan.segments) {
    const end = start + (to - from);
    while (index < frames) {
      const time = frameStart(index, plan.film.frameRate);
      if (time >= end) break;
      yield Math.max(first, secondsOf((from + time - start) as Flicks) + 1e-6);
      index++;
    }
    start = end;
  }
}

// MP4 holds packets from the faster track until the other catches up. Only one can be ahead.
export function trackPace(signal: AbortSignal) {
  const times = { picture: 0, sound: 0 };
  let resume: (() => void) | undefined;
  signal.addEventListener("abort", () => resume?.(), { once: true });
  return async (track: keyof typeof times, seconds: number) => {
    times[track] = seconds;
    resume?.();
    while (seconds !== Infinity && seconds > Math.min(times.picture, times.sound) + 0.5) {
      signal.throwIfAborted();
      await new Promise<void>(resolve => { resume = resolve; });
    }
    signal.throwIfAborted();
  };
}

async function writePicture(plan: SavePlan, frames: number, track: InputVideoTrack, source: VideoSampleSource,
  signal: AbortSignal, progress: (fraction: number) => void, pace: ReturnType<typeof trackPace>) {
  const rate = plan.film.frameRate;
  const first = await track.getFirstTimestamp();
  const sink = new VideoSampleSink(track);
  let last: VideoSample | null = null;
  let index = 0;
  try {
    for await (const sample of sink.samplesAtTimestamps(moments(plan, frames, first))) {
      if (sample && sample !== last) {
        last?.close();
        last = sample;
      }
      signal.throwIfAborted();
      if (!last) throw new Error("EXPORT_NO_PICTURE");
      const frame = last.clone();
      try {
        frame.setTimestamp(index / rate);
        frame.setDuration(1 / rate);
        await source.add(frame);
      } finally {
        frame.close();
      }
      signal.throwIfAborted();
      index++;
      await pace("picture", index / rate);
      if (index < frames) progress(index / frames);
    }
    if (index !== frames) throw new Error("EXPORT_NO_PICTURE");
    source.close();
    await pace("picture", Infinity);
  } finally {
    last?.close();
  }
}

export function saveProblem(error: unknown, { aborted, hidden }: { aborted: boolean; hidden: boolean }): SaveProblem {
  let codec = false;
  for (let cause = error; cause instanceof Error; cause = cause.cause) {
    if (cause.name === "QuotaExceededError") return "noRoom";
    if (/encod|decod|codec/i.test(cause.name + " " + cause.message)) codec = true;
  }
  return aborted || (hidden && codec) ? "stopped" : "cannotSave";
}

// A retry must wait until the last save has released and removed its partial file.
let saving: { stop: AbortController; done: Promise<void> } | undefined;

/** Saves, or throws `SaveFailed`; "stopped" is the signal's. Only the newest saved film is kept on the phone. */
export async function saveFilm(plan: SavePlan, options: { progress(fraction: number): void; signal: AbortSignal }): Promise<File> {
  const { film, size: { width, height, bitrate } } = plan;
  const { progress } = options;
  const previous = saving;
  previous?.stop.abort();
  const stop = new AbortController();
  const { promise: done, resolve: release } = Promise.withResolvers<void>();
  saving = { stop, done };
  const signal = AbortSignal.any([options.signal, stop.signal]);
  let hidden = document.hidden;
  const visibility = () => { hidden ||= document.hidden; };
  document.addEventListener("visibilitychange", visibility);
  let input: Input | undefined, output: Output | undefined;
  let folder: FileSystemDirectoryHandle | undefined, stream: FileSystemWritableFileStream | undefined;
  const jobs: Promise<void>[] = [];
  const name = "film.mp4";
  try {
    await previous?.done;
    signal.throwIfAborted();
    progress(0);
    input = filmInput(film.file);
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error("EXPORT_NO_PICTURE");
    const audio = film.sound === "some" ? (await filmAudio(input)).track : null;
    if (film.sound === "some" && !audio) throw new Error("EXPORT_NO_AUDIO_DECODER");
    const sound = audio && await soundSource(audio);
    const quality = new Quality({ bitrate, bitrateMode: "variable" });
    const hardwareAcceleration = await encoderAcceleration("avc", width, height, film.frameRate, quality);
    const picture = new VideoSampleSource({ codec: "avc", quality, keyFrameInterval: 2, hardwareAcceleration,
      transform: { process: partDrawer(plan.view, { width, height }) }, onEncodedPacket: labelRange });
    signal.throwIfAborted();
    folder = await emptyFolder("saved");
    const handle = await folder.getFileHandle(name, { create: true });
    stream = await handle.createWritable();
    output = new Output({ format: new Mp4OutputFormat({ fastStart: false }), target: new StreamTarget(stream) });
    output.addVideoTrack(picture, { frameRate: film.frameRate });
    if (sound) output.addAudioTrack(sound.source);
    await output.start();
    signal.throwIfAborted();
    const pace = trackPace(signal);
    const frames = Math.max(1, Math.round(secondsOf(timelineLength(plan.segments)) * film.frameRate));
    if (sound) {
      jobs.push(writeSound(sound, plan.segments, film.length, signal, seconds => pace("sound", seconds),
        frameStart(frames, film.frameRate)));
    } else await pace("sound", Infinity);
    jobs.push(writePicture(plan, frames, track, picture, signal, progress, pace));
    await Promise.all(jobs);
    signal.throwIfAborted();
    await output.finalize();
    const result = new File([await handle.getFile()], plan.name, { type: "video/mp4" });
    signal.throwIfAborted();
    progress(1);
    return result;
  } catch (error) {
    const problem = saveProblem(error, { aborted: signal.aborted, hidden });
    stop.abort(error);
    await output?.cancel().catch(() => {});
    await Promise.allSettled(jobs);
    if (stream && !stream.locked) await stream.abort().catch(() => {});
    await folder?.removeEntry(name).catch(() => {});
    throw new SaveFailed(problem, error);
  } finally {
    document.removeEventListener("visibilitychange", visibility);
    if (saving?.stop === stop) saving = undefined;
    release();
    input?.dispose();
  }
}
