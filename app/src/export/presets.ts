/**
 * Export's sizes and bitrates. The YouTube preset is the default: YouTube's recommended upload bitrates for SDR H.264
 * (its help page "Recommended upload encoding settings": 720p 5 Mb/s, 1080p 8, 4K 35–45 at 24–30 fps; about half again
 * at 48–60 fps), at the clip's own size up to 4K. Never larger than the clip: enlarging adds nothing but bytes.
 */
import type { Stretch } from "../shared/cuts.ts";
import type { Segment } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";

export const EXPORT_SIZES = { "720p": 720, "1080p": 1080, "4K": 2160 } as const;
export type ExportSize = keyof typeof EXPORT_SIZES;

/** Video codecs the export can write: H.264 everywhere, and HEVC where the computer's encoder handles it. */
export const EXPORT_CODECS = ["avc", "hevc"] as const;
export type ExportCodec = (typeof EXPORT_CODECS)[number];

const MEGABITS: Record<ExportSize, number> = { "720p": 5, "1080p": 8, "4K": 40 };
/** HEVC needs fewer bits than H.264 for the same picture, so it gets 60% of its bitrate and makes a smaller file. */
const CODEC_BITRATE_SHARE: Record<ExportCodec, number> = { avc: 1, hevc: 0.6 };

/** The sizes a clip can be exported at: those its shorter side reaches (720p always, for a smaller clip). */
export function sizesFor(width: number, height: number): ExportSize[] {
  const shorter = Math.min(width, height);
  const fits = (Object.keys(EXPORT_SIZES) as ExportSize[]).filter((size) => EXPORT_SIZES[size] <= shorter);
  return fits.length ? fits : ["720p"];
}

/** The output's width and height for `size`, the clip's shape kept and both even, as H.264 needs. */
export function exportDimensions(width: number, height: number, size: ExportSize): { width: number; height: number } {
  const shorter = Math.min(width, height, EXPORT_SIZES[size]);
  const scale = shorter / Math.min(width, height);
  const even = (value: number) => Math.max(2, Math.round((value * scale) / 2) * 2);
  return { width: even(width), height: even(height) };
}

export function exportBitrate(size: ExportSize, frameRate: number, codec: ExportCodec = "avc"): number {
  return Math.round(MEGABITS[size] * (frameRate > 31 ? 1.5 : 1) * CODEC_BITRATE_SHARE[codec] * 1_000_000);
}

/** A short's size: YouTube Shorts, TikTok and Reels all ask for 1080 × 1920. A smaller clip's window is enlarged to it,
 * as every shorts tool does, since the platforms show anything smaller enlarged anyway. */
export const SHORTS_DIMENSIONS = { width: 1080, height: 1920 } as const;

/** The longest short YouTube Shorts and Instagram Reels take (both 3 minutes since 2024-25); a longer edit still exports,
 * and the dialog says so. */
export const SHORTS_LONGEST_SECONDS = 180;

/** How captions go out with the export: drawn into the picture, as an .srt file beside it, or not at all. */
export const CAPTION_OUTPUTS = ["burnedIn", "file", "none"] as const;
export type CaptionOutput = (typeof CAPTION_OUTPUTS)[number];

/** What the export writes: a full video, or the sound alone as AAC or uncompressed WAV. */
export const EXPORT_KINDS = ["video", "audio-aac", "audio-wav"] as const;
export type ExportKind = (typeof EXPORT_KINDS)[number];

/** Whether to export the whole timeline or only the chosen in–out range. */
export const EXPORT_SCOPES = ["whole", "range"] as const;
export type ExportScope = (typeof EXPORT_SCOPES)[number];

export const AUDIO_EXPORT_SAMPLE_RATE = 48_000;
export const AUDIO_EXPORT_CHANNELS = 2;
export const AUDIO_AAC_BITRATE = 192_000;

export type ExportExtension = ".mp4" | ".m4a" | ".wav";

const EXPORT_EXTENSIONS: Record<ExportKind, ExportExtension> = {
  video: ".mp4",
  "audio-aac": ".m4a",
  "audio-wav": ".wav",
};

export function exportExtension(kind: ExportKind): ExportExtension {
  return EXPORT_EXTENSIONS[kind];
}

/** The clip stretches inside `range` (in timeline flicks): walks `parts` along the timeline and trims each overlap. */
export function segmentsInRange(parts: readonly Segment[], range: Stretch): Segment[] {
  if (range.end <= range.start) return [];
  const sliced: Segment[] = [];
  let timelinePos = 0;
  for (const part of parts) {
    const partEnd = timelinePos + (part.to - part.from);
    const overlapStart = Math.max(timelinePos, range.start);
    const overlapEnd = Math.min(partEnd, range.end);
    if (overlapEnd > overlapStart) {
      sliced.push({
        clipId: part.clipId,
        from: (part.from + (overlapStart - timelinePos)) as Flicks,
        to: (part.from + (overlapEnd - timelinePos)) as Flicks,
      });
    }
    timelinePos = partEnd;
  }
  return sliced;
}

export interface ExportVideoSettings {
  width: number;
  height: number;
  frameRate: number;
  bitrate: number;
  codec: ExportCodec;
}

export type ExportAudioSettings =
  | { codec: "aac"; bitrate: number; sampleRate: number; channels: number }
  | { codec: "pcm_s16le"; sampleRate: number; channels: number };

export interface ExportSettings {
  kind: ExportKind;
  scope: ExportScope;
  extension: ExportExtension;
  segments: Segment[];
  video: ExportVideoSettings | null;
  audio: ExportAudioSettings;
}

export interface ExportSettingsOptions {
  kind: ExportKind;
  scope: ExportScope;
  range: Stretch | null;
  segments: readonly Segment[];
  width: number;
  height: number;
  frameRate: number;
  size: ExportSize;
  shorts: boolean;
  codec?: ExportCodec;
}

/** Resolves the export choices into the stretches, file extension, and video and audio encoder settings. */
export function buildExportSettings(options: ExportSettingsOptions): ExportSettings {
  const segments = options.scope === "range" && options.range !== null
    ? segmentsInRange(options.segments, options.range)
    : options.segments.map((segment) => ({ ...segment }));
  const codec = options.codec ?? "avc";
  const video: ExportVideoSettings | null = options.kind === "video"
    ? options.shorts
      ? { ...SHORTS_DIMENSIONS, frameRate: options.frameRate, bitrate: exportBitrate("1080p", options.frameRate, codec), codec }
      : { ...exportDimensions(options.width, options.height, options.size), frameRate: options.frameRate, bitrate: exportBitrate(options.size, options.frameRate, codec), codec }
    : null;
  const audio: ExportAudioSettings = options.kind === "audio-wav"
    ? { codec: "pcm_s16le", sampleRate: AUDIO_EXPORT_SAMPLE_RATE, channels: AUDIO_EXPORT_CHANNELS }
    : { codec: "aac", bitrate: AUDIO_AAC_BITRATE, sampleRate: AUDIO_EXPORT_SAMPLE_RATE, channels: AUDIO_EXPORT_CHANNELS };
  return { kind: options.kind, scope: options.scope, extension: exportExtension(options.kind), segments, video, audio };
}
