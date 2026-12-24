/** How loud the film is, for its pauses: src/shared/quiet.ts › quietStretches takes the answer as it is. */
import { AudioSampleSink, type AudioSample } from "mediabunny";
import { LEVEL_SECONDS } from "../src/shared/quiet.ts";
import { flicksOf, secondsOf, type Flicks } from "../src/shared/time.ts";
import { filmAudio, filmInput, type Film } from "./film.ts";

/** One level in dBFS for each 20 ms from the film's start to its end. Silence where the sound starts late or stops early. */
export async function levelsOf(film: Film, signal: AbortSignal): Promise<Float32Array> {
  signal.throwIfAborted();
  if (film.sound !== "some") return measureLevels(film.length, [], signal);
  const input = filmInput(film.file);
  try {
    const { track } = await filmAudio(input);
    const pieces = track ? new AudioSampleSink(track).samples(0, secondsOf(film.length)) : [];
    return await measureLevels(film.length, pieces, signal);
  } finally {
    input.dispose();
  }
}

export async function measureLevels(length: Flicks, pieces: AsyncIterable<AudioSample> | AudioSample[], signal: AbortSignal) {
  const levels = new Float32Array(Math.floor(length / flicksOf(LEVEL_SECONDS))).fill(-120);
  let window = 0, squares = 0, count = 0;
  function finish() {
    if (count) levels[window] = 10 * Math.log10(squares / count + 1e-12);
    squares = count = 0;
  }
  for await (const piece of pieces) {
    try {
      signal.throwIfAborted();
      const { sampleRate, numberOfChannels: channels, numberOfFrames, timestamp } = piece;
      const data = new Float32Array(numberOfFrames * channels);
      piece.copyTo(data, { format: "f32", planeIndex: 0 });
      // Keep fractional offsets. Only compensate for floating-point error at an exact boundary.
      const start = timestamp * sampleRate + 1e-7;
      for (let i = Math.max(0, Math.ceil(-start)); i < numberOfFrames; i++) {
        const index = Math.floor((start + i) / (sampleRate * LEVEL_SECONDS));
        if (index >= levels.length) break;
        if (window !== index) {
          finish();
          window = index;
        }
        let sum = 0;
        for (let c = 0; c < channels; c++) sum += data[i * channels + c]!;
        squares += (sum / channels) ** 2;
        count++;
      }
    } finally {
      piece.close();
    }
  }
  signal.throwIfAborted();
  finish();
  return levels;
}
