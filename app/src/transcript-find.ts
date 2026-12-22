/**
 * Find in the transcript (docs/design/1.2-edit-by-transcript.md › 9): a phrase matched across words, whatever its
 * capitals and punctuation, as typed so far ("going to" finds "Going, to"; "go" finds "going"). Pure: the find bar in
 * transcript-view.ts asks it at each key, and the tests check it without a window.
 */
import type { Word } from "./shared/transcript.ts";
import { nearestWord } from "./transcript-layout.ts";

/** The words as one plain text, built once per transcript: each word lower-cased with only its letters and digits,
 * one space between, and where each word starts in it. */
export interface PhraseIndex {
  text: string;
  /** Where each searchable word starts in `text`, in order. */
  offsets: number[];
  /** The word each offset belongs to: words that are only punctuation aren't in the text. */
  wordAt: number[];
}

export interface Match {
  first: number;
  last: number;
}

export function plain(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
}

export function phraseIndex(words: readonly Word[]): PhraseIndex {
  const offsets: number[] = [];
  const wordAt: number[] = [];
  let text = "";
  words.forEach((word, index) => {
    const bare = plain(word.text);
    if (!bare) return;
    if (text) text += " ";
    offsets.push(text.length);
    wordAt.push(index);
    text += bare;
  });
  return { text, offsets, wordAt };
}

/** Every match of `query` in reading order, each as the words it touches: one for each word it starts in, however often it
 * does ("an" in "banana"), reaching as far as the last that starts there (a word can be corrected to several). One can start
 * inside another ("go go" is twice in "go go go"), so whether words match never depends on the words before them. None for an
 * empty query. */
export function findPhrase(index: PhraseIndex, query: string): Match[] {
  const wanted = plain(query);
  if (!wanted) return [];
  const matches: Match[] = [];
  for (let at = index.text.indexOf(wanted); at >= 0; at = index.text.indexOf(wanted, at + 1)) {
    const [first, last] = [wordContaining(index, at), wordContaining(index, at + wanted.length - 1)];
    const before = matches.at(-1);
    if (before?.first === first) before.last = last;
    else matches.push({ first, last });
  }
  return matches;
}

/** Which match to go to from word `from`: going forward, the first starting at or after it; going back, the last
 * starting before it; round to the other end when there's none, as every find does. -1 when nothing matches. */
export function matchFrom(matches: readonly Match[], from: number, direction: "back" | "forward"): number {
  if (!matches.length) return -1;
  if (direction === "forward") {
    const found = matches.findIndex((match) => match.first >= from);
    return found >= 0 ? found : 0;
  }
  const found = matches.findLastIndex((match) => match.first < from);
  return found >= 0 ? found : matches.length - 1;
}

/** The match whose first word is said at `start`, or the next one when there's none: by its time, since a word's place in
 * the list moves when the finished transcript takes over. The nearest word can be an earlier one, over by then, when the
 * one said there is gone. */
export function matchAt(matches: readonly Match[], words: readonly Word[], start: number): number {
  const nearest = nearestWord(words, start);
  const word = words[nearest];
  return matchFrom(matches, word && word.start < start && word.end <= start ? nearest + 1 : nearest, "forward");
}

/** The word a character of the text belongs to. */
function wordContaining(index: PhraseIndex, character: number): number {
  let low = 0;
  let high = index.offsets.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (index.offsets[middle]! <= character) low = middle;
    else high = middle - 1;
  }
  return index.wordAt[low]!;
}
