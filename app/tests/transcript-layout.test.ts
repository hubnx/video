/**
 * Where the transcript's parts go and what a change redraws (src/transcript-layout.ts; docs/design/1.2-edit-by-transcript.md
 * › 11): words arriving are added on the end, a different transcript is drawn again, and a cut redraws only the words
 * whose state moved.
 */
import { describe, expect, it } from "vitest";
import type { Cut } from "../src/shared/cuts.ts";
import { flicksOf } from "../src/shared/time.ts";
import type { Word } from "../src/shared/transcript.ts";
import { changedIndexes, nearestWord, pausesByWord, sameStretches, sharedWords, startsParagraph, wordStartingAt } from "../src/transcript-layout.ts";
import { wordsOf } from "./fake-word-editing.ts";

const word = (text: string, start: number, end: number): Word => ({ text, start: flicksOf(start), end: flicksOf(end) });
const silence = (start: number, end: number): Cut => ({ kind: "silence", start: flicksOf(start), end: flicksOf(end) });

describe("paragraphs", () => {
  it("start after a sentence's end and after a pause of a second or more, never at a short pause", () => {
    const words = [word("Hi.", 0, 0.4), word("So", 0.5, 0.7), word("we", 0.8, 1), word("begin", 2.2, 2.6), word("now", 2.7, 3)];
    expect(words.map((_, index) => startsParagraph(words, index))).toEqual([false, true, false, true, false]);
  });
});

describe("pause pills", () => {
  it("sit before the word their silence ends near, several before one word in order, none after the last word", () => {
    const words = [word("One", 0, 0.5), word("two", 2, 2.5), word("three", 6, 6.5)];
    const placed = pausesByWord([silence(3.6, 5.8), silence(0.75, 1.75), silence(2.8, 3.4), silence(7, 9)], words);
    expect([...placed.keys()]).toEqual([1, 2]);
    expect(placed.get(1)).toEqual([silence(0.75, 1.75)]);
    expect(placed.get(2)).toEqual([silence(2.8, 3.4), silence(3.6, 5.8)]);
  });
});

describe("redrawing", () => {
  it("keeps every word drawn when words arrive on the end, so only the new ones are drawn", () => {
    const heard = wordsOf("So", "today", "we");
    expect(sharedWords(heard, [...heard, ...wordsOf("So", "today", "we", "start").slice(3)])).toBe(3);
  });

  it("keeps the words a finished transcript shares at the start, and none after the first that differs", () => {
    const heard = wordsOf("So", "today", "we");
    expect(sharedWords(heard, wordsOf("So", "today", "we"))).toBe(3);
    expect(sharedWords(heard, wordsOf("So", "to", "day"))).toBe(1);
    expect(sharedWords(heard, [])).toBe(0);
  });

  it("redraws only the words whose state moved, and every word not yet drawn", () => {
    expect(changedIndexes(["kept", "kept", "cut", "kept"], ["kept", "cut", "cut", "kept"])).toEqual([1]);
    expect(changedIndexes(["kept", "cut"], ["kept", "kept", "kept"])).toEqual([1, 2]);
    expect(changedIndexes(["kept", "kept"], ["kept", "kept"])).toEqual([]);
  });

  it("sees the cuts unchanged when they're worked out again edge for edge, as at a change of faces or caption style", () => {
    const cuts = [{ start: 1, end: 2 }, { start: 5, end: 6 }];
    expect(sameStretches(cuts, cuts.map((each) => ({ ...each })))).toBe(true);
    expect(sameStretches(cuts, [{ start: 1, end: 2 }])).toBe(false);
    expect(sameStretches(cuts, [{ start: 1, end: 2 }, { start: 5, end: 7 }])).toBe(false);
  });
});

describe("finding a word by its time", () => {
  const words = wordsOf("a", "b", "c", "d");
  it("finds a possible um's word by its exact start, and none at another time", () => {
    expect(wordStartingAt(words, words[2]!.start)).toBe(2);
    expect(wordStartingAt(words, words[2]!.start + 1)).toBe(-1);
  });

  it("finds the word starting nearest a time, at either end too", () => {
    expect(nearestWord(words, flicksOf(1.3))).toBe(2);
    expect(nearestWord(words, flicksOf(-5))).toBe(0);
    expect(nearestWord(words, flicksOf(50))).toBe(3);
  });
});
