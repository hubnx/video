/** Sound on the edited timeline. All positions here are sample frames, irrespective of the number of channels. */
import { AudioSample, AudioSampleSink, AudioSampleSource, canEncodeAudio, Quality, type InputAudioTrack } from "mediabunny";
import { AUDIO_AAC_BITRATE, AUDIO_EXPORT_CHANNELS, AUDIO_EXPORT_SAMPLE_RATE } from "../src/export/presets.ts";
import type { Segment } from "../src/shared/project.ts";
import { FLICKS_PER_SECOND, type Flicks } from "../src/shared/time.ts";

function sampleAt(time: number, rate: number) {
  return Math.round(time / (FLICKS_PER_SECOND / rate));
}

export function joins(segments: readonly Segment[], length: Flicks, rate: number) {
  let timeline = 0;
  return segments.map(({ from, to }) => {
    const start = sampleAt(timeline, rate);
    timeline += to - from;
    return { start, end: sampleAt(timeline, rate), from: sampleAt(from, rate), fadeIn: from > 0, fadeOut: to < length };
  });
}

type Piece = ReturnType<typeof joins>[number];

export function gain(piece: Piece, at: number, rate: number) {
  const fade = rate * 0.005;
  return Math.min(1, piece.fadeIn ? (at - piece.start) / fade : 1, piece.fadeOut ? (piece.end - 1 - at) / fade : 1);
}

export async function soundSource(track: InputAudioTrack) {
  const sink = new AudioSampleSink(track);
  let rate = await track.getSampleRate();
  let channels = await track.getNumberOfChannels();
  // HE-AAC can decode at twice the advertised rate and turn mono into stereo.
  for await (const sample of sink.samples()) {
    rate = sample.sampleRate;
    channels = sample.numberOfChannels;
    sample.close();
    break;
  }
  const sampleRate = rate === 44_100 ? rate : AUDIO_EXPORT_SAMPLE_RATE;
  const numberOfChannels = channels === 1 ? 1 : AUDIO_EXPORT_CHANNELS;
  const quality = new Quality({ bitrate: channels === 1 ? 128_000 : AUDIO_AAC_BITRATE });
  const codec = await canEncodeAudio("aac", { sampleRate, numberOfChannels, quality }) ? "aac" : "opus";
  const transform = rate === sampleRate && channels === numberOfChannels ? {} : { sampleRate, numberOfChannels };
  const source = new AudioSampleSource({ codec, quality, transform });
  return { rate, channels, source, sink };
}

interface Sound {
  rate: number;
  channels: number;
  sink: Pick<AudioSampleSink, "samples">;
  source: Pick<AudioSampleSource, "add" | "close">;
}

export async function writeSound(sound: Sound, segments: readonly Segment[], length: Flicks, signal: AbortSignal,
  pace: (seconds: number) => Promise<void>, pictureLength: Flicks) {
  const { source, sink, rate, channels } = sound;
  const total = sampleAt(pictureLength, rate);
  for (const [index, piece] of joins(segments, length, rate).entries()) {
    if (piece.start >= total) break;
    piece.end = Math.min(piece.end, total);
    signal.throwIfAborted();
    let at = piece.start;
    async function write(data: Float32Array) {
      signal.throwIfAborted();
      const sample = new AudioSample({ data, format: "f32", numberOfChannels: channels, sampleRate: rate, timestamp: at / rate });
      try {
        await source.add(sample);
        at += sample.numberOfFrames;
      } finally {
        sample.close();
      }
      await pace(at / rate);
    }
    async function pad(until: number) {
      while (at < until) await write(new Float32Array(Math.min(4096, until - at) * channels));
    }
    const end = piece.from + piece.end - piece.start;
    for await (const sample of sink.samples(piece.from / rate, end / rate)) {
      try {
        signal.throwIfAborted();
        const start = piece.start + Math.round(sample.timestamp * rate) - piece.from;
        await pad(Math.min(start, piece.end));
        const frames = Math.min(start + sample.numberOfFrames, piece.end) - at;
        if (frames <= 0) continue;
        const data = new Float32Array(frames * channels);
        sample.copyTo(data, { format: "f32", planeIndex: 0, frameOffset: at - start, frameCount: frames });
        for (let i = 0; i < frames; i++) {
          const scale = gain(piece, at + i, rate);
          for (let c = 0; c < channels; c++) data[i * channels + c]! *= scale;
        }
        await write(data);
      } finally {
        sample.close();
      }
    }
    // Rounding up the picture must never bring back sound after a cut.
    await pad(index === segments.length - 1 ? total : piece.end);
  }
  source.close();
  await pace(Infinity);
}
