/**
 * Where the transcript's parts go, and what a change must redraw (docs/design/1.2-edit-by-transcript.md › 11): where a
 * paragraph breaks, which pause pills sit before which word, how many words a new transcript shares with the one drawn,
 * and which words' states moved. Pure, so the tests check it without a window; transcript-view.ts draws from it.
 */
import type { Cut } from "./shared/cuts.ts";
import { FLICKS_PER_SECOND, flicksOf } from "./shared/time.ts";
import type { Word } from "./shared/transcript.ts";

/** A pause of a second or more starts a new paragraph (gate on day 4). */
const PARAGRAPH_PAUSE = FLICKS_PER_SECOND;

/** A proposed silence is drawn before the first word that starts no earlier than 0.3 s before it ends: the padding
 * Clean up keeps either side of a cut puts its end a little before the next word. */
const PAUSE_REACH = flicksOf(0.3);

export function endsSentence(text: string): boolean {
  return /[.!?…]["”’)]?$/.test(text);
}

/** Whether word `index` starts a new paragraph: after a sentence's end, or after a pause of a second or more. */
export function startsParagraph(words: readonly Word[], index: number): boolean {
  const previous = words[index - 1];
  const word = words[index];
  if (!previous || !word) return false;
  return word.start - previous.end >= PARAGRAPH_PAUSE || endsSentence(previous.text);
}

/** The proposed silences by the word each is drawn before, in order. One after the last word isn't drawn: there's no
 * word to put it before, and it was never shown. */
export function pausesByWord(silences: readonly Cut[], words: readonly Word[]): Map<number, Cut[]> {
  const sorted = [...silences].sort((one, other) => one.start - other.start);
  const placed = new Map<number, Cut[]>();
  let next = 0;
  words.forEach((word, index) => {
    while (next < sorted.length && sorted[next]!.end <= word.start + PAUSE_REACH) {
      const before = placed.get(index) ?? [];
      before.push(sorted[next]!);
      placed.set(index, before);
      next++;
    }
  });
  return placed;
}

/** How many leading words a new list shares with the one drawn (the same start and text): the words a redraw keeps.
 * While words arrive, each new list is the last one with more on its end, so only those are drawn. */
export function sharedWords(drawn: readonly Word[], next: readonly Word[]): number {
  const most = Math.min(drawn.length, next.length);
  for (let index = 0; index < most; index++) {
    if (drawn[index]!.start !== next[index]!.start || drawn[index]!.text !== next[index]!.text) return index;
  }
  return most;
}

/** The indexes whose state differs from what's drawn: the only spans a change redraws. One past what's drawn counts
 * as changed, so new spans are drawn too. */
export function changedIndexes<State>(drawn: readonly State[], next: readonly State[]): number[] {
  const changed: number[] = [];
  for (let index = 0; index < next.length; index++) if (drawn[index] !== next[index]) changed.push(index);
  return changed;
}

/** Whether two lists of stretches are the same, edge for edge: the merged cuts are worked out again at every change of
 * the editor, faces and caption style too, and the transcript redraws only when they really moved. */
export function sameStretches(one: readonly { start: number; end: number }[], other: readonly { start: number; end: number }[]): boolean {
  if (one === other) return true;
  if (one.length !== other.length) return false;
  return one.every((stretch, index) => stretch.start === other[index]!.start && stretch.end === other[index]!.end);
}

/** The index of the word starting exactly at `start`, or -1; the words are in order of their starts. */
export function wordStartingAt(words: readonly Word[], start: number): number {
  const index = firstStartingFrom(words, start);
  return words[index]?.start === start ? index : -1;
}

/** The index of the word whose start is nearest `start`: where a caret held on one transcript lands on the next. */
export function nearestWord(words: readonly Word[], start: number): number {
  if (!words.length) return 0;
  const after = Math.min(firstStartingFrom(words, start), words.length - 1);
  const before = Math.max(0, after - 1);
  return Math.abs(words[before]!.start - start) <= Math.abs(words[after]!.start - start) ? before : after;
}

/** The first index whose word starts at or after `start` (the length when none does). */
function firstStartingFrom(words: readonly Word[], start: number): number {
  let low = 0;
  let high = words.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (words[middle]!.start < start) low = middle + 1;
    else high = middle;
  }
  return low;
}
