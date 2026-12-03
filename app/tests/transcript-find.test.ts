/**
 * Find in the transcript (src/transcript-find.ts; docs/design/1.2-edit-by-transcript.md › 9): a phrase across words,
 * whatever its capitals and punctuation, as typed so far; next and previous go round.
 */
import { describe, expect, it } from "vitest";
import { findPhrase, matchFrom, phraseIndex } from "../src/transcript-find.ts";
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

  it("has nowhere to go with no match", () => {
    expect(matchFrom([], 0, "forward")).toBe(-1);
  });
});
