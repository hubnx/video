/** HEVC export availability, bitrate, encoder selection and probe ordering (src/export/presets.ts,
 * src/export/export-video.ts, src/words.ts): offered only where the computer can encode HEVC at HEVC's 60% bitrate,
 * reset to H.264 while a new size is probed, and dropping answers from stale probes. */
import { Quality } from "mediabunny";
import { expect, it } from "vitest";
import { availableVideoCodecs, canExportCodec, codecChoice, encoderAcceleration, shouldShowCodecChoice, type CanEncodeCheck, type VideoProbeTarget } from "../src/export/export-video.ts";
import { EXPORT_CODECS, exportBitrate, type ExportCodec } from "../src/export/presets.ts";
import { words } from "../src/words.ts";

const target1080p: VideoProbeTarget = { width: 1920, height: 1080, frameRate: 30, size: "1080p" };
const target4k: VideoProbeTarget = { width: 3840, height: 2160, frameRate: 30, size: "4K" };
const hevcBitrate1080p = exportBitrate("1080p", 30, "hevc");
const hevcTarget1080p = { width: 1920, height: 1080, frameRate: 30, bitrate: hevcBitrate1080p };
const hevcQuality1080p = new Quality({ bitrate: hevcBitrate1080p, bitrateMode: "variable" });

/** A promise whose settlement the test controls, to drive probe timing and out-of-order answers. */
function deferred<Value>() {
  let resolve!: (value: Value) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<Value>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** Lets a settled deferred's `.then` handler run before checking state. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

it("gives HEVC 60% of H.264's bitrate at 1080p and probes HEVC at that bitrate", async () => {
  expect(exportBitrate("1080p", 30, "hevc")).toBe(Math.round(exportBitrate("1080p", 30, "avc") * 0.6));
  expect(exportBitrate("1080p", 30, "hevc")).toBe(4_800_000);
  expect(exportBitrate("1080p", 60, "hevc")).toBe(Math.round(exportBitrate("1080p", 60, "avc") * 0.6));

  let probedQuality: Quality | null = null;
  const capture: CanEncodeCheck = async (codec, options) => {
    if (codec === "hevc") probedQuality = options.quality;
    return codec === "hevc";
  };
  expect(await availableVideoCodecs(target1080p, capture)).toEqual([...EXPORT_CODECS]);
  expect(probedQuality).toEqual(hevcQuality1080p);
});

it("offers HEVC alongside H.264 when the computer can encode both", async () => {
  const both: CanEncodeCheck = async (codec) => codec === "avc" || codec === "hevc";
  expect(EXPORT_CODECS).toEqual(["avc", "hevc"]);
  expect(await canExportCodec("hevc", hevcTarget1080p, both)).toBe(true);
  const codecs = await availableVideoCodecs(target1080p, both);
  expect(codecs).toEqual([...EXPORT_CODECS]);
  expect(shouldShowCodecChoice(codecs)).toBe(true);
});

it("prefers the hardware encoder for HEVC, falling back to no-preference and software in order", async () => {
  const seen: HardwareAcceleration[] = [];
  const hardwareFirst: CanEncodeCheck = async (codec, options) => {
    seen.push(options.hardwareAcceleration);
    return codec === "hevc";
  };
  expect(await encoderAcceleration("hevc", target1080p.width, target1080p.height, target1080p.frameRate, hevcQuality1080p, hardwareFirst)).toBe("prefer-hardware");
  expect(seen).toEqual(["prefer-hardware"]);

  const noPreferenceTried: HardwareAcceleration[] = [];
  const noPreference: CanEncodeCheck = async (codec, options) => {
    noPreferenceTried.push(options.hardwareAcceleration);
    return codec === "hevc" && options.hardwareAcceleration === "no-preference";
  };
  expect(await encoderAcceleration("hevc", target1080p.width, target1080p.height, target1080p.frameRate, hevcQuality1080p, noPreference)).toBe("no-preference");
  expect(noPreferenceTried).toEqual(["prefer-hardware", "no-preference"]);

  const softwareTried: HardwareAcceleration[] = [];
  const softwareOnly: CanEncodeCheck = async (codec, options) => {
    softwareTried.push(options.hardwareAcceleration);
    return codec === "hevc" && options.hardwareAcceleration === "prefer-software";
  };
  expect(await encoderAcceleration("hevc", target1080p.width, target1080p.height, target1080p.frameRate, hevcQuality1080p, softwareOnly)).toBe("prefer-software");
  expect(softwareTried).toEqual(["prefer-hardware", "no-preference", "prefer-software"]);
  expect(await availableVideoCodecs(target1080p, softwareOnly)).toEqual([...EXPORT_CODECS]);
});

it("hides the codec choice and leaves only H.264 when the computer cannot encode HEVC", async () => {
  const h264Only: CanEncodeCheck = async (codec) => codec === "avc";
  expect(await canExportCodec("hevc", hevcTarget1080p, h264Only)).toBe(false);
  expect(await canExportCodec("avc", { ...hevcTarget1080p, bitrate: exportBitrate("1080p", 30, "avc") }, h264Only)).toBe(true);
  const codecs = await availableVideoCodecs(target1080p, h264Only);
  expect(codecs).toEqual(["avc"]);
  expect(shouldShowCodecChoice(codecs)).toBe(false);
});

it("reports a codec-specific error when no encoder supports the chosen codec", async () => {
  const h264Only: CanEncodeCheck = async (codec) => codec === "avc";
  await expect(encoderAcceleration("hevc", target1080p.width, target1080p.height, target1080p.frameRate, hevcQuality1080p, h264Only))
    .rejects.toThrow("EXPORT_NO_HEVC_ENCODER");

  const neither: CanEncodeCheck = async () => false;
  await expect(encoderAcceleration("avc", target1080p.width, target1080p.height, target1080p.frameRate, hevcQuality1080p, neither))
    .rejects.toThrow("EXPORT_NO_H264_ENCODER");
  await expect(encoderAcceleration("hevc", target1080p.width, target1080p.height, target1080p.frameRate, hevcQuality1080p, neither))
    .rejects.toThrow("EXPORT_NO_HEVC_ENCODER");
});

it("keeps HEVC through a size that can't take it, and holds Export while each new size is asked about", async () => {
  const probe1080p = deferred<ExportCodec[]>();
  const probe4k = deferred<ExportCodec[]>();
  let changes = 0;
  const choice = codecChoice(
    () => { changes++; },
    (target) => (target.size === "1080p" ? probe1080p.promise : probe4k.promise),
  );

  choice.update(target1080p);
  expect(choice.probing).toBe(true);
  expect(choice.codec).toBe("avc");

  probe1080p.resolve(["avc", "hevc"]);
  await flush();
  expect(choice.probing).toBe(false);
  expect(choice.showChoice).toBe(true);
  choice.select("hevc");
  expect(choice.codec).toBe("hevc");

  // A new size holds Export until its probe answers, and nothing can be chosen meanwhile.
  choice.update(target4k);
  expect(choice.probing).toBe(true);
  choice.select("avc");
  expect(choice.codec).toBe("hevc");

  probe4k.resolve(["avc"]);
  await flush();
  expect(choice.probing).toBe(false);
  expect(choice.available).toEqual(["avc"]);
  expect(choice.showChoice).toBe(false);
  expect(choice.codec).toBe("avc");
  expect(changes).toBe(2);

  // Back at a size that takes HEVC, it's HEVC again; the dialog opened afresh starts at H.264.
  choice.update(target1080p);
  expect(choice.probing).toBe(true);
  await flush();
  expect(choice.codec).toBe("hevc");
  choice.reset();
  choice.update(target1080p);
  await flush();
  expect(choice.available).toEqual(["avc", "hevc"]);
  expect(choice.codec).toBe("avc");
});

it("drops an older probe's answer when two probes resolve out of order", async () => {
  const probeFirst = deferred<ExportCodec[]>();
  const probeSecond = deferred<ExportCodec[]>();
  let calls = 0;
  let changes = 0;
  let errors = 0;
  const choice = codecChoice(
    () => { changes++; },
    () => (++calls === 1 ? probeFirst.promise : probeSecond.promise),
    () => { errors++; },
  );

  // Older 1080p probe (supports HEVC) resolves after newer 4K probe (H.264 only): must be dropped.
  choice.update(target1080p);
  choice.update(target4k);
  probeSecond.resolve(["avc"]);
  await flush();
  expect(choice.probing).toBe(false);
  expect(choice.available).toEqual(["avc"]);
  expect(choice.showChoice).toBe(false);
  expect(changes).toBe(1);

  probeFirst.resolve(["avc", "hevc"]);
  await flush();
  expect(choice.available).toEqual(["avc"]);
  expect(choice.showChoice).toBe(false);
  expect(choice.codec).toBe("avc");
  expect(changes).toBe(1);

  // Reverse case: older probe fails after a newer probe succeeds and HEVC is chosen.
  const probeThird = deferred<ExportCodec[]>();
  const probeFourth = deferred<ExportCodec[]>();
  let secondCalls = 0;
  const secondChoice = codecChoice(
    () => undefined,
    () => (++secondCalls === 1 ? probeThird.promise : probeFourth.promise),
    () => { errors++; },
  );
  secondChoice.update(target4k);
  secondChoice.update(target1080p);
  probeFourth.resolve(["avc", "hevc"]);
  await flush();
  secondChoice.select("hevc");
  expect(secondChoice.codec).toBe("hevc");

  probeThird.reject(new Error("stale probe failed"));
  await flush();
  expect(secondChoice.codec).toBe("hevc");
  expect(secondChoice.available).toEqual(["avc", "hevc"]);
  expect(secondChoice.showChoice).toBe(true);
  expect(errors).toBe(0);
});

it("uses plain labels for the file type row and plain codec names with the bitrate in detailsText", () => {
  expect(words.export.codec).toBe("File type:");
  expect(words.export.codecs).toEqual({ avc: "Plays everywhere (H.264)", hevc: "Smaller file (HEVC)" });
  expect(words.export.hevcHint).toBe("Up to 40% smaller. Some Windows computers can't play it without an add-on.");
  expect(words.export.detailsText(1920, 1080, 30, exportBitrate("1080p", 30, "avc") / 1_000_000)).toMatch(/^H\.264 video, .* and 8 Mb\/s;/);
  expect(words.export.detailsText(1920, 1080, 30, exportBitrate("1080p", 30, "avc") / 1_000_000, "avc")).toMatch(/^H\.264 video, .* and 8 Mb\/s;/);
  expect(words.export.detailsText(1920, 1080, 30, exportBitrate("1080p", 30, "hevc") / 1_000_000, "hevc")).toMatch(/^HEVC video, .* and 4\.8 Mb\/s;/);
});
