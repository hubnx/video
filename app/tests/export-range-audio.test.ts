/** Export choices: in–out range slicing, sound-only AAC and WAV settings, FFmpeg arguments, and destinations
 * (src/export/presets.ts, src/export/export-video.ts, electron/export-sound.ts, electron/export-destination.ts). */
import { existsSync, linkSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
import { destinationFromChoice, disk as realDisk, freeName, suggestedDestination, type Disk } from "../electron/export-destination.ts";
import { audioOnlyArguments, muxArguments, soundFilter } from "../electron/export-sound.ts";
import { exportPicture, pictureSegments } from "../src/export/export-video.ts";
import {
  EXPORT_KINDS,
  EXPORT_SCOPES,
  buildExportSettings,
  exportExtension,
  segmentsInRange,
} from "../src/export/presets.ts";
import type { Segment } from "../src/shared/project.ts";
import { flicksOf } from "../src/shared/time.ts";
import { words } from "../src/words.ts";

const segment = (clipId: string, fromSeconds: number, toSeconds: number): Segment => ({
  clipId,
  from: flicksOf(fromSeconds),
  to: flicksOf(toSeconds),
});

const stretch = (startSeconds: number, endSeconds: number) => ({
  start: flicksOf(startSeconds),
  end: flicksOf(endSeconds),
});

// Timeline: [0..4] (clip 0..4), [4..8] (clip 6..10), [8..13] (clip 15..20) — 13 s total.
const cutTimeline: Segment[] = [
  segment("clip-1", 0, 4),
  segment("clip-1", 6, 10),
  segment("clip-1", 15, 20),
];

it("slices a single segment to the requested timeline range", () => {
  const single = [segment("clip-1", 10, 20)];
  expect(segmentsInRange(single, stretch(2, 7))).toEqual([segment("clip-1", 12, 17)]);
});

it("slices across multiple segments separated by cuts without emitting empty pieces at boundaries", () => {
  // Timeline 2..10 covers clip 2..4, all of clip 6..10, and clip 15..17.
  expect(segmentsInRange(cutTimeline, stretch(2, 10))).toEqual([
    segment("clip-1", 2, 4),
    segment("clip-1", 6, 10),
    segment("clip-1", 15, 17),
  ]);
  // Exact boundary 4..8 keeps only the middle segment.
  expect(segmentsInRange(cutTimeline, stretch(4, 8))).toEqual([segment("clip-1", 6, 10)]);
});

it("clamps ranges that extend past the timeline's end or start before zero", () => {
  expect(segmentsInRange(cutTimeline, stretch(10, 25))).toEqual([segment("clip-1", 17, 20)]);
  expect(segmentsInRange(cutTimeline, stretch(-5, 2))).toEqual([segment("clip-1", 0, 2)]);
});

it("returns no segments for empty, inverted, or out-of-range stretches", () => {
  expect(segmentsInRange(cutTimeline, stretch(5, 5))).toEqual([]);
  expect(segmentsInRange(cutTimeline, stretch(8, 3))).toEqual([]);
  expect(segmentsInRange(cutTimeline, stretch(13, 20))).toEqual([]);
  expect(segmentsInRange(cutTimeline, stretch(-5, 0))).toEqual([]);
  expect(segmentsInRange([], stretch(0, 5))).toEqual([]);
});

it("maps each export kind to its file extension and has plain-English labels for every kind and scope", () => {
  expect(EXPORT_KINDS.map((kind) => exportExtension(kind))).toEqual([".mp4", ".m4a", ".wav"]);
  for (const kind of EXPORT_KINDS) expect(words.export.kinds[kind].length).toBeGreaterThan(0);
  for (const scope of EXPORT_SCOPES) expect(words.export.scopes[scope].length).toBeGreaterThan(0);
});

it("builds whole-timeline video settings for wide 4K/1080p at 30 and 60 fps, and shorts 1080×1920", () => {
  const wide4k30 = buildExportSettings({
    kind: "video", scope: "whole", range: null, segments: cutTimeline,
    width: 3840, height: 2160, frameRate: 30, size: "4K", shorts: false,
  });
  expect(wide4k30).toEqual({
    kind: "video",
    scope: "whole",
    extension: ".mp4",
    segments: cutTimeline,
    video: { width: 3840, height: 2160, frameRate: 30, bitrate: 40_000_000, codec: "avc" },
    audio: { codec: "aac", bitrate: 192_000, sampleRate: 48_000, channels: 2 },
  });
  expect(wide4k30.segments).not.toBe(cutTimeline);

  const wide4k60 = buildExportSettings({
    kind: "video", scope: "whole", range: null, segments: cutTimeline,
    width: 3840, height: 2160, frameRate: 60, size: "4K", shorts: false,
  });
  expect(wide4k60.video).toEqual({ width: 3840, height: 2160, frameRate: 60, bitrate: 60_000_000, codec: "avc" });

  const wide1080p30 = buildExportSettings({
    kind: "video", scope: "whole", range: null, segments: cutTimeline,
    width: 3840, height: 2160, frameRate: 30, size: "1080p", shorts: false,
  });
  expect(wide1080p30.video).toEqual({ width: 1920, height: 1080, frameRate: 30, bitrate: 8_000_000, codec: "avc" });
  const wide1080p30Hevc = buildExportSettings({
    kind: "video", scope: "whole", range: null, segments: cutTimeline,
    width: 3840, height: 2160, frameRate: 30, size: "1080p", shorts: false, codec: "hevc",
  });
  expect(wide1080p30Hevc.video).toEqual({ width: 1920, height: 1080, frameRate: 30, bitrate: 4_800_000, codec: "hevc" });

  const wide1080p60 = buildExportSettings({
    kind: "video", scope: "whole", range: stretch(1, 5), segments: cutTimeline,
    width: 3840, height: 2160, frameRate: 60, size: "1080p", shorts: false,
  });
  expect(wide1080p60.segments).toEqual(cutTimeline);
  expect(wide1080p60.video).toEqual({ width: 1920, height: 1080, frameRate: 60, bitrate: 12_000_000, codec: "avc" });

  const shorts60 = buildExportSettings({
    kind: "video", scope: "whole", range: null, segments: cutTimeline,
    width: 3840, height: 2160, frameRate: 60, size: "4K", shorts: true,
  });
  expect(shorts60.video).toEqual({ width: 1080, height: 1920, frameRate: 60, bitrate: 12_000_000, codec: "avc" });
  expect(shorts60.audio).toEqual({ codec: "aac", bitrate: 192_000, sampleRate: 48_000, channels: 2 });
});

it("builds range-only video settings with sliced segments and AAC audio", () => {
  const settings = buildExportSettings({
    kind: "video", scope: "range", range: stretch(2, 6), segments: cutTimeline,
    width: 1920, height: 1080, frameRate: 30, size: "1080p", shorts: false,
  });
  expect(settings).toEqual({
    kind: "video",
    scope: "range",
    extension: ".mp4",
    segments: [segment("clip-1", 2, 4), segment("clip-1", 6, 8)],
    video: { width: 1920, height: 1080, frameRate: 30, bitrate: 8_000_000, codec: "avc" },
    audio: { codec: "aac", bitrate: 192_000, sampleRate: 48_000, channels: 2 },
  });

  // Scope "range" with no range selected falls back to the full timeline.
  const withoutRange = buildExportSettings({
    kind: "video", scope: "range", range: null, segments: cutTimeline,
    width: 1920, height: 1080, frameRate: 30, size: "1080p", shorts: false,
  });
  expect(withoutRange.segments).toEqual(cutTimeline);
});

it("builds sound-only AAC settings for both the whole timeline and an in–out range", () => {
  const whole = buildExportSettings({
    kind: "audio-aac", scope: "whole", range: null, segments: cutTimeline,
    width: 1920, height: 1080, frameRate: 30, size: "1080p", shorts: false,
  });
  expect(whole).toEqual({
    kind: "audio-aac",
    scope: "whole",
    extension: ".m4a",
    segments: cutTimeline,
    video: null,
    audio: { codec: "aac", bitrate: 192_000, sampleRate: 48_000, channels: 2 },
  });

  const ranged = buildExportSettings({
    kind: "audio-aac", scope: "range", range: stretch(3, 9), segments: cutTimeline,
    width: 1920, height: 1080, frameRate: 60, size: "4K", shorts: true,
  });
  expect(ranged.extension).toBe(".m4a");
  expect(ranged.video).toBeNull();
  expect(ranged.audio).toEqual({ codec: "aac", bitrate: 192_000, sampleRate: 48_000, channels: 2 });
  expect(ranged.segments).toEqual([
    segment("clip-1", 3, 4),
    segment("clip-1", 6, 10),
    segment("clip-1", 15, 16),
  ]);
});

it("builds sound-only WAV settings for both the whole timeline and an in–out range", () => {
  const whole = buildExportSettings({
    kind: "audio-wav", scope: "whole", range: null, segments: cutTimeline,
    width: 1920, height: 1080, frameRate: 30, size: "1080p", shorts: false,
  });
  expect(whole).toEqual({
    kind: "audio-wav",
    scope: "whole",
    extension: ".wav",
    segments: cutTimeline,
    video: null,
    audio: { codec: "pcm_s16le", sampleRate: 48_000, channels: 2 },
  });

  const ranged = buildExportSettings({
    kind: "audio-wav", scope: "range", range: stretch(4, 10), segments: cutTimeline,
    width: 1920, height: 1080, frameRate: 30, size: "1080p", shorts: false,
  });
  expect(ranged.extension).toBe(".wav");
  expect(ranged.video).toBeNull();
  expect(ranged.audio).toEqual({ codec: "pcm_s16le", sampleRate: 48_000, channels: 2 });
  expect(ranged.segments).toEqual([segment("clip-1", 6, 10), segment("clip-1", 15, 17)]);
});

it("pictureSegments slices to plan.range when set and leaves plan.segments untouched when omitted", () => {
  expect(pictureSegments({ segments: cutTimeline })).toBe(cutTimeline);
  expect(pictureSegments({ segments: cutTimeline, range: stretch(2, 6) })).toEqual([
    segment("clip-1", 2, 4),
    segment("clip-1", 6, 8),
  ]);
});

it("refuses an empty or out-of-bounds video range before encoding with EXPORT_NOTHING_LEFT", async () => {
  const write = vi.fn(async () => undefined);
  const progress = vi.fn();
  const base = {
    address: "media://clip-1",
    width: 1920,
    height: 1080,
    frameRate: 30,
    bitrate: 8_000_000,
    captions: null,
    view: null,
  };
  await expect(exportPicture({ ...base, segments: cutTimeline, range: stretch(5, 5) }, write, progress, new AbortController().signal))
    .rejects.toThrow("EXPORT_NOTHING_LEFT");
  await expect(exportPicture({ ...base, segments: cutTimeline, range: stretch(15, 20) }, write, progress, new AbortController().signal))
    .rejects.toThrow("EXPORT_NOTHING_LEFT");
  await expect(exportPicture({ ...base, segments: [] }, write, progress, new AbortController().signal))
    .rejects.toThrow("EXPORT_NOTHING_LEFT");
  expect(write).not.toHaveBeenCalled();
  expect(progress).not.toHaveBeenCalled();
});

it("refuses empty ranges in sound-only filters and FFmpeg arguments with EXPORT_NOTHING_LEFT", () => {
  const empty = { stretches: [], source: "voice.wav" };
  const zeroLength = { stretches: [{ from: 3, to: 3 }], source: "voice.wav" };
  expect(() => soundFilter(empty, 0)).toThrow("EXPORT_NOTHING_LEFT");
  expect(() => soundFilter(empty)).toThrow("EXPORT_NOTHING_LEFT");
  expect(() => soundFilter(zeroLength, 0)).toThrow("EXPORT_NOTHING_LEFT");
  expect(() => audioOnlyArguments(empty, "filter.txt", "out.m4a", "aac", "darwin")).toThrow("EXPORT_NOTHING_LEFT");
  expect(() => audioOnlyArguments(empty, "filter.txt", "out.wav", "wav", "linux")).toThrow("EXPORT_NOTHING_LEFT");
  expect(() => muxArguments("video.mp4", empty, "filter.txt", "out.mp4", "darwin")).toThrow("EXPORT_NOTHING_LEFT");
});

it("soundFilter accepts inputIndex 0 for audio-only exports while keeping loudnorm and sample-counted timestamps", () => {
  const plan = { stretches: [{ from: 2, to: 4 }, { from: 6, to: 10 }], source: "voice.wav" };
  const filter = soundFilter(plan, 0);
  expect(filter.startsWith("[0:a:0]aresample=async=1:first_pts=0,asplit=2[s0][s1]")).toBe(true);
  expect(filter).not.toContain("[1:a:0]");
  expect(filter.endsWith("[joined]loudnorm=I=-14:TP=-1:LRA=11,aresample=48000,asetpts=N/SR/TB[sound]")).toBe(true);
});

it("builds audio-only FFmpeg arguments for AAC across platforms and for WAV, and refuses clips with no sound", () => {
  const plan = { stretches: [{ from: 0, to: 4 }], source: "talk.mov" };

  expect(audioOnlyArguments(plan, "filter.txt", "out.m4a", "aac", "darwin")).toEqual([
    "-hide_banner", "-nostdin", "-y", "-progress", "pipe:1", "-nostats",
    "-i", "talk.mov", "-/filter_complex", "filter.txt", "-map", "[sound]",
    "-vn", "-ar", "48000", "-ac", "2",
    "-c:a", "aac_at", "-b:a", "192k", "-movflags", "+faststart", "-f", "mp4", "out.m4a",
  ]);
  expect(audioOnlyArguments(plan, "filter.txt", "out.m4a", "aac", "win32")).toContain("aac_mf");
  expect(audioOnlyArguments(plan, "filter.txt", "out.m4a", "aac", "linux")).toContain("aac");

  expect(audioOnlyArguments(plan, "filter.txt", "out.wav", "wav", "darwin")).toEqual([
    "-hide_banner", "-nostdin", "-y", "-progress", "pipe:1", "-nostats",
    "-i", "talk.mov", "-/filter_complex", "filter.txt", "-map", "[sound]",
    "-vn", "-ar", "48000", "-ac", "2",
    "-c:a", "pcm_s16le", "-f", "wav", "out.wav",
  ]);

  expect(() => audioOnlyArguments({ stretches: plan.stretches, source: null }, "filter.txt", "out.m4a", "aac", "darwin"))
    .toThrow("EXPORT_NO_SOUND");
  expect(() => audioOnlyArguments({ stretches: plan.stretches, source: null }, "filter.txt", "out.wav", "wav", "linux"))
    .toThrow("EXPORT_NO_SOUND");
});

it("chooses and protects .m4a and .wav export destinations without overwriting the original", () => {
  const disk = (existing: string[], readOnly: string[] = []): Disk => ({
    exists: (file) => existing.includes(file),
    writable: (folder) => !readOnly.includes(folder),
    same: (one, other) => one === other,
  });
  const clips = path.join("/", "Users", "a", "Desktop");
  const movies = path.join("/", "Users", "a", "Movies");
  const original = path.join(clips, "talk.mov");

  expect(suggestedDestination(original, movies, disk([original]), ".m4a")).toBe(path.join(clips, "talk edited.m4a"));
  expect(suggestedDestination(original, movies, disk([path.join(clips, "talk edited.m4a")]), ".m4a"))
    .toBe(path.join(clips, "talk edited 2.m4a"));
  expect(suggestedDestination(original, movies, disk([], [clips]), ".wav")).toBe(path.join(movies, "talk edited.wav"));
  expect(freeName(path.join(clips, "talk edited.wav"), disk([path.join(clips, "talk edited.wav")])))
    .toBe(path.join(clips, "talk edited 2.wav"));

  expect(destinationFromChoice(path.join(movies, "soundtrack"), original, disk([]), ".m4a"))
    .toBe(path.join(movies, "soundtrack.m4a"));
  expect(destinationFromChoice(path.join(movies, "soundtrack.wav"), original, disk([]), ".wav"))
    .toBe(path.join(movies, "soundtrack.wav"));

  // Never overwrites an original audio file.
  const originalWav = path.join(clips, "Voice.WAV");
  expect(destinationFromChoice(originalWav, originalWav, disk([originalWav]), ".wav")).toBe(path.join(clips, "Voice edited.wav"));
  const originalM4a = path.join(clips, "talk.m4a");
  expect(destinationFromChoice(path.join(clips, "talk"), originalM4a, disk([originalM4a]), ".m4a"))
    .toBe(path.join(clips, "talk edited.m4a"));
});

it("never overwrites the original, however it's reached: through a linked folder, in other letter case, or by its second name", () => {
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "hubnx-export-dest-"));
  try {
    const realDir = path.join(tempRoot, "real");
    const linkDir = path.join(tempRoot, "link");
    mkdirSync(realDir);
    symlinkSync(realDir, linkDir);

    const originalMp4 = path.join(realDir, "talk.mp4");
    const originalWav = path.join(realDir, "Talk.WAV");
    writeFileSync(originalMp4, "");
    writeFileSync(originalWav, "");
    linkSync(originalMp4, path.join(realDir, "second name.mp4"));

    // Choosing the same file through the symlinked folder (with or without extension) must pick a free edited name.
    expect(destinationFromChoice(path.join(linkDir, "talk.mp4"), originalMp4, realDisk))
      .toBe(path.join(realDir, "talk edited.mp4"));
    expect(destinationFromChoice(path.join(linkDir, "talk"), originalMp4, realDisk))
      .toBe(path.join(realDir, "talk edited.mp4"));
    expect(destinationFromChoice(path.join(realDir, "second name.mp4"), originalMp4, realDisk))
      .toBe(path.join(realDir, "talk edited.mp4"));
    // Where the disk ignores letter case, on any system, other letters are the same file; where it doesn't, another's.
    const ignoresCase = existsSync(path.join(realDir, "talk.wav"));
    expect(destinationFromChoice(path.join(linkDir, "talk.wav"), originalWav, realDisk, ".wav"))
      .toBe(ignoresCase ? path.join(realDir, "Talk edited.wav") : path.join(linkDir, "talk.wav"));
    // When it can't be told (here, a file stands where a folder should), it isn't risked.
    expect(destinationFromChoice(path.join(originalMp4, "x.mp4"), originalMp4, realDisk)).toBe(path.join(realDir, "talk edited.mp4"));
    // A different file name in the symlinked folder is still allowed.
    expect(destinationFromChoice(path.join(linkDir, "final.mp4"), originalMp4, realDisk))
      .toBe(path.join(linkDir, "final.mp4"));
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
