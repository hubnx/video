import path from "node:path";
import { expect, it } from "vitest";
import { destinationFromChoice, suggestedDestination, type Disk } from "../electron/export-destination.ts";
import {
  PRORES_AUDIO_CODEC, PRORES_EXTENSION, PRORES_PROFILES, proresArguments, proresProfileNumber,
} from "../electron/export-prores.ts";

const plan = { stretches: [{ from: 0, to: 4 }], source: "voice.wav" };
const silent = { ...plan, source: null };

it("forces MP4 only for the window's video and exports the filtered sound as 24-bit stereo PCM", () => {
  expect(PRORES_AUDIO_CODEC).toBe("pcm_s24le");
  expect(proresArguments("video.mp4", plan, "filter.txt", "out.mov")).toEqual([
    "-hide_banner", "-nostdin", "-y", "-progress", "pipe:1", "-nostats",
    "-f", "mp4", "-i", "video.mp4", "-i", "voice.wav", "-/filter_complex", "filter.txt",
    "-map", "0:v:0", "-map", "[sound]", "-c:a", "pcm_s24le", "-ar", "48000", "-ac", "2", "-shortest",
    "-c:v", "prores_ks", "-profile:v", "2", "-vendor", "apl0", "-pix_fmt", "yuv422p10le",
    "-movflags", "+faststart", "-f", "mov", "out.mov",
  ]);
});

it("forces MP4 for silent clips and maps only the picture for every ProRes profile", () => {
  expect(PRORES_PROFILES).toEqual(["proxy", "lt", "422", "422hq"]);
  for (const [number, profile] of PRORES_PROFILES.entries()) {
    expect(proresProfileNumber(profile)).toBe(number);
    expect(proresArguments("video.mp4", silent, "filter.txt", "out.mov", profile)).toEqual([
      "-hide_banner", "-nostdin", "-y", "-progress", "pipe:1", "-nostats",
      "-f", "mp4", "-i", "video.mp4", "-map", "0:v:0",
      "-c:v", "prores_ks", "-profile:v", String(number), "-vendor", "apl0", "-pix_fmt", "yuv422p10le",
      "-movflags", "+faststart", "-f", "mov", "out.mov",
    ]);
  }
});

it("refuses an export with no positive stretch, even for a silent clip", () => {
  const empty = { ...plan, stretches: [] };
  const nonPositive = { ...silent, stretches: [{ from: 3, to: 3 }, { from: 5, to: 4 }] };
  expect(() => proresArguments("video.mp4", empty, "filter.txt", "out.mov")).toThrow("EXPORT_NOTHING_LEFT");
  expect(() => proresArguments("video.mp4", nonPositive, "filter.txt", "out.mov")).toThrow("EXPORT_NOTHING_LEFT");
  const mixed = { ...plan, stretches: [{ from: 0, to: 0 }, ...plan.stretches] };
  expect(() => proresArguments("video.mp4", mixed, "filter.txt", "out.mov")).not.toThrow();
});

it("keeps the original .mov and earlier exports safe when suggesting a name or choosing the original", () => {
  const original = path.join("clips", "talk.mov");
  const existing = [original, path.join("clips", "talk edited.mov"), path.join("clips", "talk edited 2.srt")];
  const disk: Disk = { writable: () => true, exists: (file) => existing.includes(file), same: (one, other) => one === other };
  const next = path.join("clips", "talk edited 3.mov");

  expect(suggestedDestination(original, "Movies", disk, PRORES_EXTENSION)).toBe(next);
  expect(destinationFromChoice(path.join("clips", "talk"), original, disk, PRORES_EXTENSION)).toBe(next);
  expect(destinationFromChoice("final", original, disk, PRORES_EXTENSION)).toBe("final.mov");
});
