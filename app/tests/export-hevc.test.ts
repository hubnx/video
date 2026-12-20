/** HEVC export availability and encoder selection (src/export/export-video.ts, src/words.ts): offered only where the
 * computer can encode HEVC, probed through the same canEncodeVideo path as H.264. */
import { Quality } from "mediabunny";
import { expect, it } from "vitest";
import { availableVideoCodecs, canExportCodec, encoderAcceleration, shouldShowCodecChoice, type CanEncodeCheck } from "../src/export/export-video.ts";
import { EXPORT_CODECS } from "../src/export/presets.ts";
import { words } from "../src/words.ts";

const target = { width: 1920, height: 1080, frameRate: 30, bitrate: 8_000_000 };
const quality = new Quality({ bitrate: target.bitrate, bitrateMode: "variable" });

it("offers HEVC alongside H.264 when the computer can encode both", async () => {
  const both: CanEncodeCheck = async (codec) => codec === "avc" || codec === "hevc";
  expect(EXPORT_CODECS).toEqual(["avc", "hevc"]);
  expect(await canExportCodec("hevc", target, both)).toBe(true);
  const codecs = await availableVideoCodecs(target, both);
  expect(codecs).toEqual(["avc", "hevc"]);
  expect(shouldShowCodecChoice(codecs)).toBe(true);
});

it("prefers the hardware encoder for HEVC, falling back to no-preference and software in order", async () => {
  const seen: HardwareAcceleration[] = [];
  const hardwareFirst: CanEncodeCheck = async (codec, options) => {
    seen.push(options.hardwareAcceleration);
    return codec === "hevc";
  };
  expect(await encoderAcceleration("hevc", target.width, target.height, target.frameRate, quality, hardwareFirst)).toBe("prefer-hardware");
  expect(seen).toEqual(["prefer-hardware"]);

  const noPreferenceTried: HardwareAcceleration[] = [];
  const noPreference: CanEncodeCheck = async (codec, options) => {
    noPreferenceTried.push(options.hardwareAcceleration);
    return codec === "hevc" && options.hardwareAcceleration === "no-preference";
  };
  expect(await encoderAcceleration("hevc", target.width, target.height, target.frameRate, quality, noPreference)).toBe("no-preference");
  expect(noPreferenceTried).toEqual(["prefer-hardware", "no-preference"]);

  const softwareTried: HardwareAcceleration[] = [];
  const softwareOnly: CanEncodeCheck = async (codec, options) => {
    softwareTried.push(options.hardwareAcceleration);
    return codec === "hevc" && options.hardwareAcceleration === "prefer-software";
  };
  expect(await encoderAcceleration("hevc", target.width, target.height, target.frameRate, quality, softwareOnly)).toBe("prefer-software");
  expect(softwareTried).toEqual(["prefer-hardware", "no-preference", "prefer-software"]);
  expect(await availableVideoCodecs(target, softwareOnly)).toEqual(["avc", "hevc"]);
});

it("hides the codec choice and leaves only H.264 when the computer cannot encode HEVC", async () => {
  const h264Only: CanEncodeCheck = async (codec) => codec === "avc";
  expect(await canExportCodec("hevc", target, h264Only)).toBe(false);
  expect(await canExportCodec("avc", target, h264Only)).toBe(true);
  const codecs = await availableVideoCodecs(target, h264Only);
  expect(codecs).toEqual(["avc"]);
  expect(shouldShowCodecChoice(codecs)).toBe(false);
});

it("reports a codec-specific error when no encoder supports the chosen codec", async () => {
  const h264Only: CanEncodeCheck = async (codec) => codec === "avc";
  await expect(encoderAcceleration("hevc", target.width, target.height, target.frameRate, quality, h264Only))
    .rejects.toThrow("EXPORT_NO_HEVC_ENCODER");

  const neither: CanEncodeCheck = async () => false;
  await expect(encoderAcceleration("avc", target.width, target.height, target.frameRate, quality, neither))
    .rejects.toThrow("EXPORT_NO_H264_ENCODER");
  await expect(encoderAcceleration("hevc", target.width, target.height, target.frameRate, quality, neither))
    .rejects.toThrow("EXPORT_NO_HEVC_ENCODER");
});

it("names H.264 by default and HEVC when chosen in the export details text", () => {
  expect(words.export.detailsText(1920, 1080, 30, 8)).toMatch(/^H\.264 video, /);
  expect(words.export.detailsText(1920, 1080, 30, 8, "avc")).toMatch(/^H\.264 video, /);
  expect(words.export.detailsText(1920, 1080, 30, 8, "hevc")).toMatch(/^HEVC video, /);
});
