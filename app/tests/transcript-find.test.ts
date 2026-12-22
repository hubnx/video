/**
 * Find in the transcript (src/transcript-find.ts; docs/design/1.2-edit-by-transcript.md › 9): a phrase across words,
 * whatever its capitals and punctuation, as typed so far; next and previous go round.
 */
import { describe, expect, it } from "vitest";
import { findPhrase, matchAt, matchFrom, phraseIndex } from "../src/transcript-find.ts";
import { flicksOf } from "../src/shared/time.ts";
import { wordsOf } from "./fake-word-editing.ts";

const talk = wordsOf("So,", "we're", "going", "to", "—", "Going", "TO", "start.", "Going", "to", "go.");
const index = phraseIndex(talk);

describe("matching", () => {
  it("finds a phrase across words, whatever its capitals and punctuation", () => {
    expect(findPhrase(index, "going to")).toEqual([{ first: 2, last: 3 }, { first: 5, last: 6 }, { first: 8, last: 9 }]);
    expect(findPhrase(index, "Going, to!")).toHaveLength(3);
    expect(findPhrase(index, "were going")).toEqual([{ first: 1, last: 2 }]);
  });

  it("finds part of a word as it's typed", () => {
    expect(findPhrase(index, "star")).toEqual([{ first: 7, last: 7 }]);
    expect(findPhrase(index, "go")).toHaveLength(4);
  });

  it("passes over a word that's only punctuation, as if it weren't there", () => {
    expect(findPhrase(index, "to going")).toEqual([{ first: 3, last: 5 }]);
  });

  it("counts a word once, however often what's typed is in it", () => {
    const fruit = phraseIndex(wordsOf("banana", "an", "ananas", "na"));
    expect(findPhrase(fruit, "an")).toEqual([{ first: 0, last: 0 }, { first: 1, last: 1 }, { first: 2, last: 2 }]);
    expect(findPhrase(fruit, "na")).toEqual([{ first: 0, last: 0 }, { first: 2, last: 2 }, { first: 3, last: 3 }]);
    expect(findPhrase(fruit, "an an")).toEqual([{ first: 1, last: 2 }]);
  });

  it("finds each place a phrase stands, though it starts inside the one before", () => {
    expect(findPhrase(phraseIndex(wordsOf("go", "go", "go", "stop")), "go go")).toEqual([{ first: 0, last: 1 }, { first: 1, last: 2 }]);
  });

  it("reaches the next word when a phrase that starts in a word of several does, once per word all the same", () => {
    expect(findPhrase(phraseIndex(wordsOf("New York New", "York", "New", "York")), "new york")).toEqual([{ first: 0, last: 1 }, { first: 2, last: 3 }]);
  });

  it("finds nothing for an empty or punctuation-only query", () => {
    expect(findPhrase(index, "")).toEqual([]);
    expect(findPhrase(index, " ,. ")).toEqual([]);
    expect(findPhrase(index, "gone")).toEqual([]);
  });
});

describe("next and previous", () => {
  const matches = findPhrase(index, "going to");
  it("goes forward to the first match from a word, and round to the first after the last", () => {
    expect(matchFrom(matches, 4, "forward")).toBe(1);
    expect(matchFrom(matches, 10, "forward")).toBe(0);
  });

  it("goes back to the last match before a word, and round to the last before the first", () => {
    expect(matchFrom(matches, 5, "back")).toBe(0);
    expect(matchFrom(matches, 2, "back")).toBe(2);
  });

  it("stays on a match by its time when words before it go, and takes the next when the match itself is gone", () => {
    const start = talk[5]!.start;
    expect(matchAt(matches, talk, start)).toBe(1);
    const finished = talk.filter((_word, at) => at !== 0 && at !== 4); // two fewer words before it
    const found = findPhrase(phraseIndex(finished), "going to");
    expect(finished[found[matchAt(found, finished, start)]!.first]).toBe(talk[5]);
    const corrected = talk.map((word, at) => (at === 5 ? { ...word, text: "Gone" } : word));
    expect(matchAt(findPhrase(phraseIndex(corrected), "going to"), corrected, start)).toBe(1); // the one at word 8
    // The word itself gone, the nearest left being a match before it: on to the next, never back.
    const [go, , stop] = wordsOf("go", "go", "stop", "go");
    const last = wordsOf("go", "go", "stop", "go")[3]!;
    expect(matchAt(findPhrase(phraseIndex([go!, stop!, last]), "go"), [go!, stop!, last], wordsOf("go", "go")[1]!.start)).toBe(1);
  });

  it("knows a match again when the finished transcript has it a little earlier or later", () => {
    for (const shift of [-0.1, 0.1]) {
      const moved = talk.map((word) => ({ ...word, start: (word.start + flicksOf(1) * shift) as typeof word.start, end: (word.end + flicksOf(1) * shift) as typeof word.end }));
      expect(matchAt(findPhrase(phraseIndex(moved), "going to"), moved, talk[5]!.start)).toBe(1);
    }
  });

  it("has nowhere to go with no match", () => {
    expect(matchFrom([], 0, "forward")).toBe(-1);
  });
});
