import { AudioSample, BufferTarget, EncodedPacket, EncodedVideoPacketSource, InputVideoTrack, Output,
  VideoSampleSink, WebMOutputFormat, type VideoSample } from "mediabunny";
import { expect, it, vi } from "vitest";
import { filmRate, openFilm, type Film } from "../phone/film.ts";
import { levelsOf, measureLevels } from "../phone/levels.ts";
import { picturesOf } from "../phone/pictures.ts";
import { labelRange, moments, partDrawer, saveFilm, saveProblem, sizes } from "../phone/save-film.ts";
import { viewOf } from "../phone/shape.ts";
import { WHOLE } from "../src/preview/layer-rect.ts";
import { loudness } from "../src/shared/quiet.ts";
import { flicksOf } from "../src/shared/time.ts";

const film: Film = {
  file: new File(["broken"], "test.mp4"), length: flicksOf(1), width: 3840, height: 2160, frameRate: 60, sound: "none",
};
const { signal } = new AbortController();
const plan = { film, segments: [], view: WHOLE, size: { name: "1080p", width: 1080, height: 1080, bitrate: 12_000_000 }, name: "a.mp4" } as const;

it("refuses a file without readable video", async () => {
  await expect(openFilm(film.file)).rejects.toMatchObject({ refusal: "notAVideo" });
});

async function flaggedVideo(codedWidth = 16, codedHeight = 16) {
  const video = new EncodedVideoPacketSource("vp8");
  const target = new BufferTarget();
  const output = new Output({ target, format: new WebMOutputFormat() });
  output.addVideoTrack(video);
  await output.start();
  // The low bit of the VP8 header marks the second packet as a delta despite its container flag.
  await video.add(new EncodedPacket(Uint8Array.of(0), "key", 0, 1),
    { decoderConfig: { codec: "vp8", codedWidth, codedHeight } });
  await video.add(new EncodedPacket(Uint8Array.of(1), "key", 1, 1));
  await output.finalize();
  return new File([target.buffer!], "test.webm");
}

it("asks the decoder for the actual key frame when the container flags a delta", async () => {
  const strip = picturesOf({ ...film, file: await flaggedVideo() }, 16);
  using decode = vi.spyOn(VideoSampleSink.prototype, "getSample").mockResolvedValue(null);
  try {
    await strip.at(flicksOf(1));
    expect(decode).toHaveBeenCalledWith(0);
  } finally { strip.close(); }
});

it("refuses a decodable video track with no packets", async () => {
  using supported = vi.spyOn(InputVideoTrack.prototype, "canDecode").mockResolvedValue(true);
  using empty = vi.spyOn(InputVideoTrack.prototype, "computePacketStats")
    .mockResolvedValue({ packetCount: 0, averagePacketRate: 0, averageBitrate: 0 });
  await expect(openFilm(await flaggedVideo())).rejects.toMatchObject({ refusal: "notAVideo" });
});

it.each([[1920, 1088, "cannotPlay"], [1088, 1920, "cannotPlay"], [3840, 2160, "tooLarge"], [1440, 1920, "tooLarge"]] as const)(
  "tells a film of %s × %s that the device can't decode apart: %s", async (width, height, refusal) => {
    using undecodable = vi.spyOn(InputVideoTrack.prototype, "canDecode").mockResolvedValue(false);
    await expect(openFilm(await flaggedVideo(width, height))).rejects.toMatchObject({ refusal });
  });

it("keeps 62 frames recorded at 60 fps despite rounding at the last packet", () => {
  expect(filmRate(62 / (61 / 60 + 1 / 60))).toBe(60);
});

it("keeps the steady rate up through 60 and divides faster recordings before snapping", () => {
  expect([29.94, 60, 60.05, 100, 119.88, 120, 120.1, 240].map(filmRate)).toEqual([30000 / 1001, 60, 60, 50, 60000 / 1001, 60, 60, 60]);
});

it("measures exactly the desktop's mono levels across packet boundaries and drops a partial window", async () => {
  const data = Int16Array.from({ length: 16_200 }, (_, i) => Math.sin(i / 10) * i);
  const pieces = [0, 113, 1234].map((start, i, starts) => new AudioSample({
    data: data.slice(start, starts[i + 1]), format: "s16", timestamp: start / 16_000, sampleRate: 16_000, numberOfChannels: 1,
  }));
  expect(await measureLevels(flicksOf(data.length / 16_000), pieces, signal)).toEqual(loudness(data));
});

it.each([1, 0.25])("averages channels before squaring for sound starting %s samples before a boundary", async offset => {
  const late = new AudioSample({ data: Float32Array.of(1, 1, -1, 1), format: "f32", numberOfChannels: 2,
    sampleRate: 44_100, timestamp: 0.04 - offset / 44_100 });
  expect(await measureLevels(flicksOf(0.08), [late], signal)).toEqual(Float32Array.of(-120, 10 * Math.log10(1 + 1e-12), -120, -120));
  expect(await levelsOf(film, signal)).toEqual(new Float32Array(50).fill(-120));
});

it("stops listening with the caller's reason even between the final packet and the answer", async () => {
  const stop = new AbortController();
  async function* samples() {
    yield new AudioSample({ data: Float32Array.of(1), format: "f32", numberOfChannels: 1, sampleRate: 48_000, timestamp: 0 });
    stop.abort("stop");
  }
  await expect(measureLevels(film.length, samples(), stop.signal)).rejects.toBe("stop");
});

it("uses the desktop sizes and bitrates as filmed and a single 1080-wide size for every crop", () => {
  expect(sizes(film, "asFilmed")).toEqual([
    { name: "720p", width: 1280, height: 720, bitrate: 7_500_000 },
    { name: "1080p", width: 1920, height: 1080, bitrate: 12_000_000 },
    { name: "4K", width: 3840, height: 2160, bitrate: 60_000_000 },
  ]);
  for (const [shape, height] of [["9:16", 1920], ["4:5", 1350], ["1:1", 1080]] as const) {
    expect(sizes(film, shape)).toEqual([{ name: "1080p", width: 1080, height, bitrate: 12_000_000 }]);
  }
});

/** Where `partDrawer` puts the whole frame, once it has cleared the canvas. */
function drawnAt(...[view, size]: Parameters<typeof partDrawer>) {
  const context = { canvas: "the drawn picture", clearRect: vi.fn() };
  vi.stubGlobal("OffscreenCanvas", vi.fn(class { getContext = () => context; }));
  try {
    const draw = vi.fn();
    const drawn = partDrawer(view, size);
    expect(OffscreenCanvas).toHaveBeenCalledWith(size.width, size.height);
    expect(drawn({ draw } as unknown as VideoSample)).toBe(context.canvas);
    // Four numbers place the whole frame. Eight would name a part of it, which Safari's engine ignores.
    const [on, ...place] = draw.mock.calls[0]!;
    expect(on).toBe(context);
    expect(context.clearRect.mock.calls).toEqual([[0, 0, size.width, size.height]]);
    expect(context.clearRect.mock.invocationCallOrder[0]).toBeLessThan(draw.mock.invocationCallOrder[0]!);
    return place as number[];
  } finally {
    vi.unstubAllGlobals();
  }
}

it("cuts a part out with the canvas's edges, never by asking for a part of the frame", () => {
  expect(drawnAt(viewOf(3840, 2160, "9:16", { x: 0.25, y: 0.5 }), { width: 1080, height: 1920 }).map(Math.round)).toEqual([-313, -0, 3413, 1920]);
  expect(drawnAt(viewOf(1080, 1920, "1:1", { x: 0.5, y: 1 }), { width: 1080, height: 1080 }).map(Math.round)).toEqual([-0, -840, 1080, 1920]);
  expect(drawnAt(WHOLE, { width: 1280, height: 720 }).map(Math.round)).toEqual([-0, -0, 1280, 720]);
});

it.each([[1920, 1080], [640, 360], [1080, 1920]])("covers the whole canvas with the last part of a %s × %s film", (width, height) => {
  for (const [shape, tall] of [["9:16", 1920], ["4:5", 1350], ["1:1", 1080]] as const) {
    const [left, top, wide, high] = drawnAt(viewOf(width, height, shape, { x: 1, y: 1 }), { width: 1080, height: tall }) as [number, number, number, number];
    expect([left + wide, top + high]).toEqual([expect.closeTo(1080, 6), expect.closeTo(tall, 6)]);
    expect(Math.max(left, top)).toBeLessThanOrEqual(0);
  }
});

it("labels the saved film with the range its encoder writes, and keeps the other colours it reports", () => {
  const colours = { primaries: "bt709", transfer: "iec61966-2-1", matrix: "bt709" } as const;
  const packet = new EncodedPacket(Uint8Array.of(0), "key", 0, 1);
  const meta: EncodedVideoChunkMetadata = { decoderConfig: { codec: "avc1.64002a", colorSpace: { ...colours, fullRange: true } } };
  labelRange(packet, meta);
  expect(meta.decoderConfig!.colorSpace).toEqual({ ...colours, fullRange: false });
  const none: EncodedVideoChunkMetadata = { decoderConfig: { codec: "avc1.64002a" } };
  labelRange(packet, none);
  labelRange(packet, undefined);
  expect(none.decoderConfig).toEqual({ codec: "avc1.64002a" });
});

it("holds the first picture and asks at the next piece's own start on a cut", () => {
  const segments = [{ clipId: "a", from: flicksOf(0), to: flicksOf(1 / 60) },
    { clipId: "a", from: flicksOf(0.5), to: film.length }];
  expect([...moments({ ...plan, segments }, 3, 0.01)]).toEqual([0.01, 0.500001, 31 / 60 + 1e-6]);
});

it("supersedes the older save even before a retry finds the file unreadable", async () => {
  vi.stubGlobal("document", new EventTarget());
  const save = () => saveFilm(plan, { progress() {}, signal }).catch(error => error.problem);
  try {
    expect(await Promise.all([save(), save()])).toEqual(["stopped", "cannotSave"]);
  } finally { vi.unstubAllGlobals(); }
});

it.each(["AbortError", "InvalidStateError"])("keeps a hidden storage %s separate from codec loss", name => {
  expect(saveProblem(new DOMException("write failed", name), { hidden: true, aborted: false })).toBe("cannotSave");
});

it("reports a codec lost in the background separately from storage and other failures", () => {
  const hidden = { hidden: true, aborted: false };
  const codec = new DOMException("", "EncodingError");
  expect(saveProblem(codec, hidden)).toBe("stopped");
  expect(saveProblem(new Error("decoder failed"), hidden)).toBe("stopped");
  expect(saveProblem(codec, { ...hidden, hidden: false })).toBe("cannotSave");
  expect(saveProblem(new Error("write"), hidden)).toBe("cannotSave");
  expect(saveProblem("stop", { ...hidden, aborted: true })).toBe("stopped");
  const quota = new DOMException("", "QuotaExceededError");
  expect(saveProblem(new Error("encoder", { cause: quota }), hidden)).toBe("noRoom");
});
