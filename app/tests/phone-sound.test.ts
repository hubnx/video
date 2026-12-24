import { AudioSample, AudioSampleSink, InputAudioTrack } from "mediabunny";
import { expect, it, vi } from "vitest";
import { trackPace } from "../phone/save-film.ts";
import { gain, joins, soundSource, writeSound } from "../phone/sound.ts";
import { flicksOf, frameStart } from "../src/shared/time.ts";

for (const rate of [44_100, 48_000]) {
  for (const fps of [30000 / 1001, 60]) {
    it(`lands every piece exactly through 100 cuts at ${fps} fps and ${rate} Hz`, () => {
      const parts = Array.from({ length: 101 }, (_, i) => ({
        clipId: "a", from: frameStart(5 * i, fps), to: frameStart(5 * i + 3, fps),
      }));
      const pieces = joins(parts, parts.at(-1)!.to, rate);
      const sample = (frames: number) => Math.round(frames * rate / fps);
      let total = 0;
      for (const [i, piece] of pieces.entries()) {
        expect(piece.from).toBe(sample(5 * i));
        expect(piece.start).toBe(sample(3 * i));
        expect(piece.end).toBe(sample(3 * (i + 1)));
        total += piece.end - piece.start;
      }
      expect(total).toBe(sample(303));
    });
  }
}

const part = (from: number, to: number) => ({ clipId: "a", from: flicksOf(from), to: flicksOf(to) });

it("leaves the original ends alone and fades both sides of a cut in straight lines over 5 ms", () => {
  const rate = 48_000;
  const pieces = joins([part(0, 1), part(2, 3)], flicksOf(3), rate);
  const left = pieces[0]!, right = pieces[1]!;
  expect(gain(left, 0, rate)).toBe(1);
  expect(gain(right, right.end - 1, rate)).toBe(1);
  for (const distance of [0, 60, 120, 180, 240, 300]) {
    const expected = Math.min(distance / 240, 1);
    expect(gain(left, left.end - 1 - distance, rate)).toBe(expected);
    expect(gain(right, right.start + distance, rate)).toBe(expected);
  }
  const trimmed = joins([part(1, 2)], flicksOf(3), rate)[0]!;
  expect(gain(trimmed, 0, rate)).toBe(0);
  expect(gain(trimmed, trimmed.end - 1, rate)).toBe(0);
});

it("fills late, missing and short sound with silence and trims packets at both edges of a cut", async () => {
  const rate = 48_000;
  const packet = (start: number, count: number) => new AudioSample({ timestamp: start / rate, sampleRate: rate,
    numberOfChannels: 1, format: "f32", data: new Float32Array(count).fill(1) });
  const sink = {
    async *samples() {
      yield packet(3, 2);
      yield packet(10, 1600);
    },
  };
  let at = 0;
  const result = new Float32Array(1920);
  const source = {
    async add(sample: AudioSample) {
      expect(sample.timestamp).toBe(at / rate);
      sample.copyTo(result.subarray(at), { planeIndex: 0 });
      at += sample.numberOfFrames;
    },
    close() { expect(at).toBe(result.length); },
  };
  await writeSound({ source, sink, rate, channels: 1 }, [part(0, 0.02), part(0.03, 0.05)], flicksOf(0.05),
    new AbortController().signal, async () => {}, flicksOf(0.04));
  expect(result.slice(0, 11)).toEqual(Float32Array.of(0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1));
  expect(result[959]).toBe(0);
  expect(result[960]).toBe(0);
  expect(result[1080]).toBe(0.5);
  expect(result[1129]).toBeCloseTo(169 / 240);
  expect(result.slice(1130)).toEqual(new Float32Array(790));
});

it.each([1.01, 0.99])("ends %s seconds of edits at the last whole picture without leaking cut audio", async duration => {
  const rate = 48_000;
  const sink = {
    async *samples() {
      yield new AudioSample({ timestamp: 0, sampleRate: rate, numberOfChannels: 1,
        format: "f32", data: new Float32Array(rate * 2).fill(1) });
    },
  };
  const result = new Float32Array(rate * 2);
  let frames = 0;
  const source = {
    async add(sample: AudioSample) {
      sample.copyTo(result.subarray(frames), { planeIndex: 0 });
      frames += sample.numberOfFrames;
    },
    close() {},
  };
  await writeSound({ source, sink, rate, channels: 1 }, [part(0, duration)], flicksOf(2),
    new AbortController().signal, async () => {}, frameStart(30, 30));
  expect(frames).toBe(rate);
  expect(result[rate / 2]).toBe(1);
  expect(result.subarray(Math.round(duration * rate), frames).every(value => value === 0)).toBe(true);
});

it.each([1, 2])("keeps 48 kHz stereo when the declared rate is 24 kHz and the channel count is %i", async channels => {
  const track = Object.assign(Object.create(InputAudioTrack.prototype), {
    async getSampleRate() { return 24_000; }, async getNumberOfChannels() { return channels; },
  });
  using packets = vi.spyOn(AudioSampleSink.prototype, "samples").mockImplementation(async function* () {
    for (const start of [0, 480]) yield new AudioSample({ timestamp: start / 48_000, sampleRate: 48_000,
      numberOfChannels: 2, format: "f32", data: new Float32Array(960).fill(start ? 0.5 : 1) });
  });
  const sound = await soundSource(track);
  const result = new Float32Array(1920);
  const source = {
    async add(sample: AudioSample) {
      expect([sample.sampleRate, sample.numberOfChannels]).toEqual([48_000, 2]);
      sample.copyTo(result.subarray(Math.round(sample.timestamp * 48_000) * 2), { planeIndex: 0 });
    },
    close() {},
  };
  await writeSound({ ...sound, source }, [part(0, 0.02)], flicksOf(0.02),
    new AbortController().signal, async () => {}, frameStart(1, 50));
  expect(result.slice(959, 961)).toEqual(Float32Array.of(1, 0.5));
  expect(result.at(-1)).toBe(0.5);
});

it("limits the writer's backlog in either direction and releases a waiting track on failure", async () => {
  const stop = new AbortController();
  const pace = trackPace(stop.signal);
  let caughtUp = false;
  const sound = pace("sound", 1).then(() => { caughtUp = true; });
  await pace("picture", 0.2);
  expect(caughtUp).toBe(false);
  await pace("picture", 0.6);
  await sound;
  expect(caughtUp).toBe(true);
  const picture = pace("picture", 2);
  stop.abort("encoder failed");
  await expect(picture).rejects.toBe("encoder failed");
});
