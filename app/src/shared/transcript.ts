/**
 * A clip's transcript: every word with when it's said, in flicks, as the speech model heard it, and how words group
 * into caption lines. Pure, shared by the main process (which makes the transcript) and the window (which shows it
 * and draws the captions), and checked by the tests without a model.
 */
import type { Stretch } from "./cuts.ts";
import { FLICKS_PER_SECOND, type Flicks } from "./time.ts";

export interface Word {
  text: string; // as said, with its punctuation ("Hello," "world.")
  start: Flicks;
  end: Flicks;
}

export interface Transcript {
  language: string; // ISO 639-1 when known; "" when the model doesn't say (Parakeet v3 doesn't)
  words: Word[];
}

/** What the clean-up needs of a clip's sound, sent once with its transcript: its loudness every 20 ms in dBFS (quiet.ts
 * › loudness), and where the voice detector heard speech. The window proposes silence cuts from these and the words. */
export interface SoundMap {
  levels: Float32Array;
  voice: Stretch[];
}

/** How a clip's transcript is coming along, as the window hears it: the speech model downloading (its first use only),
 * the words of each stretch as they're heard, then the whole transcript (at once, when it was made before). */
export type TranscriptProgress =
  | { clipId: string; state: "downloading"; done: number; total: number }
  | { clipId: string; state: "hearing"; fraction: number; words: Word[] }
  | { clipId: string; state: "done"; transcript: Transcript; sound: SoundMap }
  | { clipId: string; state: "failed"; error: string };

/** One caption on screen: one or two lines of words, shown from its first word's start to its last word's end. */
export interface CaptionLine {
  words: Word[];
  start: Flicks;
  end: Flicks;
}

/** How captions are cut from the words: the usual subtitle limits (42 characters a line, two lines, at most 7 s
 * on screen), and a new caption at each sentence's end and at each pause long enough to be heard as one. */
export interface CaptionShape {
  charactersPerLine: number;
  lines: number;
  longestSeconds: number;
  pauseSeconds: number;
  /** At most this many words a caption, where a look calls for it (a short's). */
  wordsPerCaption?: number;
}

export const SUBTITLES: CaptionShape = { charactersPerLine: 42, lines: 2, longestSeconds: 7, pauseSeconds: 0.6 };

/** A short's captions: two or three big words at a time on one line, a new caption at every short pause, the look
 * people come to CapCut and Opus Clip for (docs/design/1.1-shorts.md). */
export const SHORTS_CAPTIONS: CaptionShape = { charactersPerLine: 18, lines: 1, longestSeconds: 2.5, pauseSeconds: 0.35, wordsPerCaption: 3 };

/** A caption shorter than this can fall between two frames and never show. Words said at the same moment as the next one
 * have no time of their own (clip-editor.ts › withOwnStarts), so a caption with nothing else in it goes on with that one;
 * but never over a pause, when that one is an "um" that's hidden or a word that's cut. */
const SHORTEST_SECONDS = 0.05;

/** The words cut into captions, in order, each word in exactly one. */
export function captionLines(words: readonly Word[], shape: CaptionShape = SUBTITLES): CaptionLine[] {
  const captions: CaptionLine[] = [];
  const room = shape.charactersPerLine * shape.lines;
  let current: Word[] = [];
  let characters = 0;
  const lasts = () => current.length > 0 && (current.at(-1)!.end - current[0]!.start) / FLICKS_PER_SECOND >= SHORTEST_SECONDS;
  const close = () => {
    if (!current.length) return;
    captions.push({ words: current, start: current[0]!.start, end: current.at(-1)!.end });
    current = [];
    characters = 0;
  };
  for (const word of words) {
    const last = current.at(-1);
    const added = (characters ? 1 : 0) + word.text.length;
    const tooLong = current.length > 0 && (word.end - current[0]!.start) / FLICKS_PER_SECOND > shape.longestSeconds;
    const paused = last !== undefined && (word.start - last.end) / FLICKS_PER_SECOND >= shape.pauseSeconds;
    const full = shape.wordsPerCaption !== undefined && current.length >= shape.wordsPerCaption;
    if (paused || (lasts() && (characters + added > room || tooLong || full))) close();
    current.push(word);
    characters += (characters ? 1 : 0) + word.text.length;
    if (/[.!?…]["”’)]?$/.test(word.text) && lasts()) close(); // a sentence's end ends its caption
  }
  close();
  return captions;
}

export function lineText(words: readonly Word[]): string {
  return words.map((word) => word.text).join(" ");
}

/** A caption's text broken into at most `shape.lines` lines of about equal length, never splitting a word. */
export function captionText(caption: CaptionLine, shape: CaptionShape = SUBTITLES): string[] {
  return captionWordLines(caption, shape).map(lineText);
}

/** A correction can contain spaces but still has just one time to light up. */
export function captionWordLines({ words }: CaptionLine, shape: CaptionShape = SUBTITLES): Word[][] {
  const length = words.reduce((sum, word) => sum + word.text.length, words.length - 1);
  if (length <= shape.charactersPerLine || shape.lines < 2 || words.length < 2) return [words];
  // The break that makes the two lines most even, the top line never longer than allowed.
  let best = 1;
  let bestGap = Infinity;
  let top = words[0]!.text.length;
  for (let split = 1; split < words.length; split++) {
    const bottom = length - top - 1;
    if (top > shape.charactersPerLine) break;
    const gap = Math.abs(top - bottom);
    if (gap < bestGap) [best, bestGap] = [split, gap];
    top += 1 + words[split]!.text.length;
  }
  return [words.slice(0, best), words.slice(best)];
}
