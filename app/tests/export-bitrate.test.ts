/** Video bitrate choices in export settings and codec probes (src/export/presets.ts, src/export/export-video.ts). */
import { Quality } from "mediabunny";
import { expect, it } from "vitest";
import { availableVideoCodecs, codecChoice, type CanEncodeCheck, type VideoProbeTarget } from "../src/export/export-video.ts";
import { buildExportSettings, exportBitrate, type BitrateChoice, type ExportCodec, type ExportSettingsOptions } from "../src/export/presets.ts";

const target: VideoProbeTarget = { width: 3840, height: 2160, size: "4K", frameRate: 60 };
const wide: ExportSettingsOptions = {
  ...target, kind: "video", scope: "whole", range: null, segments: [], shorts: false, codec: "hevc",
};
const custom = (kbps: number): BitrateChoice => ({ kind: "custom", kbps });

it("keeps the recommended rate when omitted and offers 6 or 10 Mb/s for 1080p30 H.264", () => {
  expect(exportBitrate("1080p", 30, "avc", { kind: "recommended" })).toBe(exportBitrate("1080p", 30));
  expect(buildExportSettings({ ...wide, bitrateChoice: { kind: "recommended" } })).toEqual(buildExportSettings(wide));
  expect(exportBitrate("1080p", 30, "avc", { kind: "lower" })).toBe(6_000_000);
  expect(exportBitrate("1080p", 30, "avc", { kind: "higher" })).toBe(10_000_000);
});

it("scales the 4K60 HEVC rate for wide video and the 1080p60 HEVC rate for shorts", () => {
  const lower = buildExportSettings({ ...wide, bitrateChoice: { kind: "lower" } });
  const higher = buildExportSettings({ ...wide, bitrateChoice: { kind: "higher" } });
  expect(lower.video?.bitrate).toBe(27_000_000);
  expect(higher.video?.bitrate).toBe(45_000_000);
  const short = buildExportSettings({ ...wide, shorts: true, bitrateChoice: { kind: "lower" } });
  expect(short.video).toEqual({ width: 1080, height: 1920, frameRate: 60, codec: "hevc", bitrate: 5_400_000 });
});

it("takes custom decimal kb/s literally across codecs, sizes and frame rates", () => {
  const bitrateChoice = custom(4321);
  expect(exportBitrate("720p", 24, "avc", bitrateChoice)).toBe(4_321_000);
  expect(buildExportSettings({ ...wide, bitrateChoice }).video?.bitrate).toBe(4_321_000);
  expect(buildExportSettings({ ...wide, shorts: true, bitrateChoice }).video?.bitrate).toBe(4_321_000);
});

it("rejects custom rates outside positive whole kb/s in settings and probes", async () => {
  const check: CanEncodeCheck = async () => true;
  for (const kbps of [0, -1, 4.5, NaN, Infinity]) {
    const bitrateChoice = custom(kbps);
    expect(() => buildExportSettings({ ...wide, bitrateChoice })).toThrow("EXPORT_INVALID_BITRATE");
    await expect(availableVideoCodecs({ ...target, bitrateChoice }, check)).rejects.toThrow("EXPORT_INVALID_BITRATE");
  }
});

it("leaves audio alone and skips video rate validation on audio-only exports", () => {
  expect(buildExportSettings({ ...wide, bitrateChoice: custom(4321) }).audio).toEqual(buildExportSettings(wide).audio);
  for (const kind of ["audio-aac", "audio-wav"] as const) {
    const audio = { ...wide, kind };
    expect(buildExportSettings({ ...audio, bitrateChoice: custom(0) })).toEqual(buildExportSettings(audio));
  }
});

it("probes HEVC at the same variable bitrate as the video settings", async () => {
  for (const bitrateChoice of [{ kind: "lower" }, { kind: "higher" }, custom(4321)] as const) {
    const video = buildExportSettings({ ...wide, bitrateChoice }).video!;
    const check: CanEncodeCheck = async (codec, options) => {
      expect(codec).toBe(video.codec);
      expect(options.quality).toEqual(new Quality({ bitrate: video.bitrate, bitrateMode: "variable" }));
      return true;
    };
    expect(await availableVideoCodecs({ ...target, bitrateChoice }, check)).toEqual(["avc", "hevc"]);
  }
});

it("shares a probe for omitted and recommended rates and probes each changed preset", () => {
  let calls = 0;
  const choice = codecChoice(() => undefined, async () => {
    calls++;
    return ["avc"];
  });
  choice.update(target);
  choice.update({ ...target, bitrateChoice: { kind: "recommended" } });
  expect(calls).toBe(1);
  choice.update({ ...target, bitrateChoice: { kind: "lower" } });
  choice.update({ ...target, bitrateChoice: { kind: "higher" } });
  expect(calls).toBe(3);
});

it("keeps the newest custom rate's answer and reuses its probe while pending and after it settles", async () => {
  const first = Promise.withResolvers<ExportCodec[]>();
  const second = Promise.withResolvers<ExportCodec[]>();
  let calls = 0;
  let changes = 0;
  const choice = codecChoice(
    () => { changes++; },
    () => (++calls === 1 ? first.promise : second.promise),
  );

  choice.update({ ...target, bitrateChoice: custom(4000) });
  choice.update({ ...target, bitrateChoice: custom(4321) });
  choice.update({ ...target, bitrateChoice: custom(4321) });
  expect(calls).toBe(2);
  expect(choice.probing).toBe(true);
  expect(choice.codec).toBe("avc");

  second.resolve(["avc", "hevc"]);
  await second.promise;
  expect(choice.probing).toBe(false);
  choice.select("hevc");

  first.resolve(["avc"]);
  await first.promise;
  choice.update({ ...target, bitrateChoice: custom(4321) });
  expect(choice.available).toEqual(["avc", "hevc"]);
  expect(choice.codec).toBe("hevc");
  expect(changes).toBe(1);
  expect(calls).toBe(2);
});
