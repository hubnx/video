/**
 * The export's sound and the final file: FFmpeg takes the kept stretches of the clip's sound (the clean voice when it's
 * chosen), joins them with a 10 ms fade at each join so no cut clicks, evens the loudness to YouTube's -14 LUFS
 * (docs/plan.md › Release 1), encodes AAC with the system's own encoder where there is one (its patents are the
 * system's: docs/research/engine-stack.md › Codecs), and muxes it with the window's video, the index at the front so
 * the file plays as it downloads. Pure, so the tests check the arguments without FFmpeg.
 */

import { AUDIO_AAC_BITRATE, AUDIO_EXPORT_CHANNELS, AUDIO_EXPORT_SAMPLE_RATE } from "../src/export/presets.ts";

/** The fade at each join: short enough not to be heard as a dip, long enough that the join doesn't click. */
const FADE_SECONDS = 0.01;
const AUDIO_RATE_ARG = String(AUDIO_EXPORT_SAMPLE_RATE);
const AUDIO_CHANNELS_ARG = String(AUDIO_EXPORT_CHANNELS);
const AUDIO_BITRATE_ARG = AUDIO_AAC_BITRATE % 1000 === 0 ? `${AUDIO_AAC_BITRATE / 1000}k` : String(AUDIO_AAC_BITRATE);

export interface SoundPlan {
  /** The kept stretches of the clip, in seconds of the clip, in the order they play. */
  stretches: { from: number; to: number }[];
  /** Where the sound comes from: the original's first sound stream, or the clean voice (a WAV); null for a clip with
   * no sound, whose export is the picture alone. */
  source: string | null;
}

function requireStretches(plan: SoundPlan): void {
  if (plan.stretches.length === 0 || plan.stretches.every((stretch) => stretch.to <= stretch.from)) {
    throw new Error("EXPORT_NOTHING_LEFT");
  }
}

/** The filter that joins the kept stretches and evens the loudness, as FFmpeg reads it from a file (an edit with
 * hundreds of cuts makes a filter too long for a command line on Windows). The sound is first laid on the clip's own
 * time (a late start padded, gaps filled), as the preview plays it, and each piece is then exactly its stretch's
 * length, so a stretch past the sound's end or a gap can never pull what follows out of step with the picture. */
export function soundFilter(plan: SoundPlan, inputIndex = 1): string {
  requireStretches(plan);
  const count = plan.stretches.length;
  const outputs = plan.stretches.map((_, index) => `[s${index}]`).join("");
  const level = `[${inputIndex}:a:0]aresample=async=1:first_pts=0,asplit=${count}${outputs}`;
  const pieces = plan.stretches.map((stretch, index) => {
    const length = stretch.to - stretch.from;
    const fade = Math.min(FADE_SECONDS, length / 2);
    return `[s${index}]atrim=start=${stretch.from.toFixed(6)}:end=${stretch.to.toFixed(6)},asetpts=PTS-STARTPTS,apad=whole_dur=${length.toFixed(6)},`
      + `atrim=end=${length.toFixed(6)},afade=t=in:d=${fade.toFixed(4)},afade=t=out:st=${(length - fade).toFixed(6)}:d=${fade.toFixed(4)}[p${index}]`;
  });
  const joined = `${plan.stretches.map((_, index) => `[p${index}]`).join("")}concat=n=${count}:v=0:a=1[joined]`;
  // Timestamps counted again from the samples once evened: loudnorm, fed joined pieces, stamps its output out of step
  // with the samples it carries (1.2.0's exports: 118 packets one sample apart in the first seconds, then a 2.4 s
  // jump), which a player that follows timestamps, as YouTube does, plays as glitches (found 2026-12-07).
  return [level, ...pieces, joined, `[joined]loudnorm=I=-14:TP=-1:LRA=11,aresample=${AUDIO_EXPORT_SAMPLE_RATE},asetpts=N/SR/TB[sound]`].join(";\n");
}

/** The system's AAC encoder (FFmpeg's own on Linux, where there's none). */
export function aacEncoder(platform: NodeJS.Platform): string {
  if (platform === "darwin") return "aac_at";
  if (platform === "win32") return "aac_mf";
  return "aac";
}

/** Both video exports take the same picture and optional filtered sound. Silent clips skip the filter and encoder. */
export function videoInputsAndSound(video: string, plan: SoundPlan, filterFile: string, audioEncoder: string[]): string[] {
  requireStretches(plan);
  // The window writes `video`'s bytes, so name its format rather than letting FFmpeg probe it (a playlist disguised as
  // an MP4 could otherwise make FFmpeg read other files on disk).
  const start = ["-hide_banner", "-nostdin", "-y", "-progress", "pipe:1", "-nostats", "-f", "mp4", "-i", video];
  if (plan.source === null) return [...start, "-map", "0:v:0"];
  return [...start, "-i", plan.source, "-/filter_complex", filterFile, "-map", "0:v:0", "-map", "[sound]",
    ...audioEncoder, "-ar", AUDIO_RATE_ARG, "-ac", AUDIO_CHANNELS_ARG, "-shortest"];
}

/** FFmpeg's arguments for the final file; `filterFile` is soundFilter's, unused for a clip with no sound. MP4 whatever
 * the name, and the index first, so it plays as it downloads. */
export function muxArguments(video: string, plan: SoundPlan, filterFile: string, output: string, platform: NodeJS.Platform): string[] {
  const start = videoInputsAndSound(video, plan, filterFile, ["-c:a", aacEncoder(platform), "-b:a", AUDIO_BITRATE_ARG]);
  return [...start, "-c:v", "copy", "-movflags", "+faststart", "-f", "mp4", output];
}

/** FFmpeg's arguments for exporting the sound alone (AAC in an MP4/M4A container, or uncompressed 16-bit WAV).
 * `filterFile` comes from `soundFilter(plan, 0)`, since the sound source is input 0 when there is no video input. */
export function audioOnlyArguments(plan: SoundPlan, filterFile: string, output: string, format: "aac" | "wav", platform: NodeJS.Platform): string[] {
  requireStretches(plan);
  if (plan.source === null) throw new Error("EXPORT_NO_SOUND");
  const start = ["-hide_banner", "-nostdin", "-y", "-progress", "pipe:1", "-nostats", "-i", plan.source,
    "-/filter_complex", filterFile, "-map", "[sound]", "-vn", "-ar", AUDIO_RATE_ARG, "-ac", AUDIO_CHANNELS_ARG];
  if (format === "wav") return [...start, "-c:a", "pcm_s16le", "-f", "wav", output];
  return [...start, "-c:a", aacEncoder(platform), "-b:a", AUDIO_BITRATE_ARG, "-movflags", "+faststart", "-f", "mp4", output];
}
