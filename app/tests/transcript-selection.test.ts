/**
 * The transcript's caret and selection (src/transcript-selection.ts; docs/design/1.2-edit-by-transcript.md › 1, 7): the
 * arrows reach every option, pills included; Shift selects word by word; ⌥/Ctrl+Shift by sentence; and the caret and
 * selection survive the finished transcript replacing the words heard so far.
 */
import { describe, expect, it } from "vitest";
import type { Stretch } from "../src/shared/cuts.ts";
import { flicksOf } from "../src/shared/time.ts";
import { clearSelection, countStates, holdingOf, moveTo, rebase, select, selectAll, selectedRange, sentenceStep, START, step, withPauseDrawn,
  type CursorLayout, type WordCursor } from "../src/transcript-selection.ts";
import { endsSentence } from "../src/transcript-layout.ts";
import { wordsOf } from "./fake-word-editing.ts";

const talk = wordsOf("So", "today", "we", "start.", "Um", "first", "the", "setup.");
const pause: Stretch = { start: flicksOf(2.3), end: flicksOf(2.4) };
/** A pause pill drawn before word 4 ("Um"). */
const layout: CursorLayout = {
  wordCount: talk.length,
  pausesBefore: (index) => (index === 4 ? [pause] : []),
  endsSentence: (index) => endsSentence(talk[index]?.text ?? ""),
};
const at = (caret: number): WordCursor => ({ caret, anchor: null, pause: null });

describe("the arrows", () => {
  it("move the caret word by word, stopping on a pause pill between words", () => {
    const onPill = step(at(3), layout, "forward", { extend: false });
    expect(onPill).toEqual({ caret: 4, anchor: null, pause });
    expect(step(onPill, layout, "forward", { extend: false })).toEqual(at(4));
    expect(step(at(4), layout, "back", { extend: false })).toEqual({ caret: 4, anchor: null, pause });
    expect(step(onPill, layout, "back", { extend: false })).toEqual(at(3));
  });

  it("stop at either end", () => {
    expect(step(at(0), layout, "back", { extend: false })).toEqual(at(0));
    expect(step(at(7), layout, "forward", { extend: false })).toEqual(at(7));
  });

  it("clear the selection when moved without Shift", () => {
    expect(selectedRange(step(select(1, 3), layout, "forward", { extend: false }))).toBeNull();
  });
});

describe("Shift with the arrows", () => {
  it("selects the caret's word first, then one more word a press, passing over pills", () => {
    const one = step(at(3), layout, "forward", { extend: true });
    expect(selectedRange(one)).toEqual({ first: 3, last: 3 });
    const two = step(one, layout, "forward", { extend: true });
    expect(selectedRange(two)).toEqual({ first: 3, last: 4 });
    expect(two.pause).toBeNull();
    expect(selectedRange(step(two, layout, "back", { extend: true }))).toEqual({ first: 3, last: 3 });
  });

  it("from a pill, selects the word on the side pressed", () => {
    const onPill: WordCursor = { caret: 4, anchor: null, pause };
    expect(selectedRange(step(onPill, layout, "forward", { extend: true }))).toEqual({ first: 4, last: 4 });
    expect(selectedRange(step(onPill, layout, "back", { extend: true }))).toEqual({ first: 3, last: 3 });
  });
});

describe("by sentence", () => {
  it("goes to this sentence's end, then the next one's", () => {
    expect(sentenceStep(at(1), layout, "forward", { extend: false })).toEqual(at(3));
    expect(sentenceStep(at(3), layout, "forward", { extend: false })).toEqual(at(7));
  });

  it("goes back to this sentence's start, then the one before's", () => {
    expect(sentenceStep(at(6), layout, "back", { extend: false })).toEqual(at(4));
    expect(sentenceStep(at(4), layout, "back", { extend: false })).toEqual(at(0));
  });

  it("selects the whole sentence with Shift", () => {
    expect(selectedRange(sentenceStep(at(4), layout, "forward", { extend: true }))).toEqual({ first: 4, last: 7 });
  });
});

describe("selecting", () => {
  it("selects every word with ⌘A and clears with Esc, the caret staying", () => {
    const all = selectAll(layout);
    expect(selectedRange(all)).toEqual({ first: 0, last: 7 });
    expect(clearSelection(all)).toEqual({ caret: 7, anchor: null, pause: null });
  });

  it("reaches from the caret with a Shift-click, either way", () => {
    expect(selectedRange(moveTo(at(5), 2, { extend: true }))).toEqual({ first: 2, last: 5 });
    expect(selectedRange(moveTo(select(2, 5), 7, { extend: true }))).toEqual({ first: 2, last: 7 });
  });

  it("counts what a selection holds, which decides Delete, Enter and the bar's buttons", () => {
    const states = ["kept", "cut", "cut", "kept"] as const;
    expect(countStates(states, { first: 0, last: 2 })).toEqual({ kept: 1, cut: 2 });
    expect(holdingOf(states, null)).toBe("none");
    expect(holdingOf(states, { first: 0, last: 0 })).toBe("kept");
    expect(holdingOf(states, { first: 1, last: 2 })).toBe("cut");
    expect(holdingOf(states, { first: 0, last: 3 })).toBe("both");
  });
});

describe("a new transcript", () => {
  it("keeps the caret and selection on the same words when the finished transcript replaces the words heard", () => {
    // The finished transcript: an extra word at the start, and the times a little different.
    const finished = [{ text: "Well,", start: flicksOf(-0.6), end: flicksOf(-0.1) },
      ...talk.map((word) => ({ ...word, start: (word.start + flicksOf(0.02)) as typeof word.start }))];
    expect(rebase(select(2, 4), talk, finished)).toEqual({ caret: 5, anchor: 3, pause: null });
  });

  it("starts over when the words are gone", () => {
    expect(rebase(select(2, 4), talk, [])).toEqual(START);
  });

  it("takes the caret off a pill no longer drawn, onto its word", () => {
    const gone: CursorLayout = { ...layout, pausesBefore: () => [] };
    expect(withPauseDrawn({ caret: 4, anchor: null, pause }, gone)).toEqual(at(4));
    expect(withPauseDrawn({ caret: 4, anchor: null, pause }, layout)).toEqual({ caret: 4, anchor: null, pause });
  });
});
