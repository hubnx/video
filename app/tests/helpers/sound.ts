/**
 * Simulated sound map for word-cutting and transcript tests: speech (-20 dB) in every 20 ms window whose middle is
 * inside a word, quiet (-50 dB) between, and a quieter dip (-80 dB) in the window holding each of `dips`. The voice
 * detector hears the words.
 */
import { flicksOf } from "../../src/shared/time.ts";
import type { SoundMap, Word } from "../../src/shared/transcript.ts";

export function word(text: string, start: number, end: number): Word {
  return { text, start: flicksOf(start), end: flicksOf(end) };
}

export function soundOf(words: readonly Word[], length: number, dips: number[] = []): SoundMap {
  const levels = Float32Array.from({ length: Math.round(length * 50) }, (_, index) => {
    const middle = flicksOf((index + 0.5) / 50);
    return words.some((each) => each.start <= middle && middle < each.end) ? -20 : -50;
  });
  for (const dip of dips) levels[Math.floor(dip * 50)] = -80;
  return { levels, voice: words.map(({ start, end }) => ({ start, end })) };
}
