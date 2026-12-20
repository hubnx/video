/**
 * The four small transcript edges (docs/plan.md › Debt; docs/design/1.2-edit-by-transcript.md › Gate 3):
 * 1. A double-click on a pause pill or possible "um" toggles it once, never back on the second click.
 * 2. Shift-click on a pause pill extends the selection across the pill instead of toggling it.
 * 3. Clicking a struck pause pill covered by a wider timeline-deleted piece leaves that piece intact, with no empty
 *    undo step, while silence and word cuts covering the pill still come back.
 * 4. Cutting a zero-length word between touching neighbours returns "no-time-to-cut" with its own clear message.
 */
import { describe, expect, it } from "vitest";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { emptyEdit } from "../src/edit/timeline.ts";
import type { Stretch } from "../src/shared/cuts.ts";
import { DEFAULT_CHOICES } from "../src/shared/project.ts";
import { flicksOf } from "../src/shared/time.ts";
import type { SoundMap, Word } from "../src/shared/transcript.ts";
import { extendToPause, select, selectedRange, shouldToggleMark, START, type WordCursor } from "../src/transcript-selection.ts";
import { words as wordsShown } from "../src/words.ts";

const word = (text: string, start: number, end: number): Word => ({ text, start: flicksOf(start), end: flicksOf(end) });

function soundOf(words: readonly Word[], length: number): SoundMap {
  const levels = Float32Array.from({ length: Math.round(length * 50) }, (_, index) => {
    const middle = flicksOf((index + 0.5) / 50);
    return words.some((each) => each.start <= middle && middle < each.end) ? -20 : -50;
  });
  return { levels, voice: words.map(({ start, end }) => ({ start, end })) };
}

function editorOf(words: Word[], length: number, saved = emptyEdit()): ClipEditor {
  const made = new ClipEditor("c", flicksOf(length), { edit: saved, choices: DEFAULT_CHOICES });
  made.setHeard(words, soundOf(words, length));
  return made;
}

describe("double-click on a pause pill or possible um", () => {
  it("toggles on the first click and ignores the second click of a double-click", () => {
    expect(shouldToggleMark(0)).toBe(true);
    expect(shouldToggleMark(1)).toBe(true);
    expect(shouldToggleMark(2)).toBe(false);
    expect(shouldToggleMark(3)).toBe(false);
  });
});

describe("Shift-click on a pause pill", () => {
  const at = (caret: number): WordCursor => ({ caret, anchor: null, pause: null });
  const pause: Stretch = { start: flicksOf(2), end: flicksOf(3) };

  it("extends forwards across the pill so the pill lies inside the selected word range", () => {
    const next = extendToPause(at(1), 4, 8);
    expect(next).toEqual({ caret: 4, anchor: 1, pause: null });
    const range = selectedRange(next)!;
    expect(range).toEqual({ first: 1, last: 4 });
    expect(4 > range.first && 4 <= range.last).toBe(true);
  });

  it("extends backwards across the pill so the pill lies inside the selected word range", () => {
    const next = extendToPause(at(6), 4, 8);
    expect(next).toEqual({ caret: 3, anchor: 6, pause: null });
    const range = selectedRange(next)!;
    expect(range).toEqual({ first: 3, last: 6 });
    expect(4 > range.first && 4 <= range.last).toBe(true);
  });

  it("keeps the existing anchor when extending from an active selection", () => {
    expect(extendToPause(select(1, 2), 4, 8)).toEqual({ caret: 4, anchor: 1, pause: null });
    expect(extendToPause(select(6, 5), 4, 8)).toEqual({ caret: 3, anchor: 6, pause: null });
    expect(extendToPause(select(1, 6), 4, 8)).toEqual({ caret: 4, anchor: 1, pause: null });
  });

  it("handles a caret already on a pause pill and clamps at transcript bounds", () => {
    const onLaterPill: WordCursor = { caret: 6, anchor: null, pause };
    expect(extendToPause(onLaterPill, 4, 8)).toEqual({ caret: 3, anchor: 5, pause: null });
    expect(extendToPause(at(2), 0, 8)).toEqual({ caret: 0, anchor: 2, pause: null });
    expect(extendToPause(at(0), 0, 0)).toEqual(START);
  });
});

describe("clicking a struck pause pill covered by a timeline-deleted piece", () => {
  /** Two words, a two-second pause, two words: Clean up proposes one silence between words 1 and 2. */
  const paused = [word("a", 0.5, 1), word("b", 1.2, 1.6), word("c", 3.6, 4), word("d", 4.2, 4.6)];
  const length = 5;

  it("leaves a wider timeline-deleted piece intact and makes no undo step", () => {
    const made = editorOf(paused, length, {
      ...emptyEdit(),
      removed: [{ start: flicksOf(1), end: flicksOf(4.2), reason: "deleted" }],
    });
    const [pill] = made.silences;
    expect(made.isCovered(pill!)).toBe(true);
    const editBefore = made.edit;

    made.toggle(pill!);
    expect(made.edit).toBe(editBefore);
    expect(made.canUndo).toBe(false);
    expect(made.isCovered(pill!)).toBe(true);

    made.putBackStretch(pill!);
    expect(made.edit).toBe(editBefore);
    expect(made.canUndo).toBe(false);
  });

  it("still puts back a silence cut, a word cut, or a deleted stretch with the pill's own bounds", () => {
    const withSilence = editorOf(paused, length);
    withSilence.cutSilences();
    withSilence.toggle(withSilence.silences[0]!);
    expect(withSilence.edit.removed).toEqual([]);

    const withWords = editorOf(paused, length);
    withWords.cutWords(1, 2);
    withWords.toggle(withWords.silences[0]!);
    expect(withWords.edit.removed).toEqual([]);

    const exact = editorOf(paused, length);
    const pill = exact.silences[0]!;
    const withExactDelete = editorOf(paused, length, {
      ...emptyEdit(),
      removed: [{ start: pill.start, end: pill.end, reason: "deleted" }],
    });
    withExactDelete.toggle(pill);
    expect(withExactDelete.edit.removed).toEqual([]);
  });

  it("removes a silence cut under a wider timeline-deleted piece without restoring the deleted piece", () => {
    const pill = editorOf(paused, length).silences[0]!;
    const mixed = editorOf(paused, length, {
      ...emptyEdit(),
      removed: [
        { start: pill.start, end: pill.end, reason: "silence" },
        { start: flicksOf(1), end: flicksOf(4.2), reason: "deleted" },
      ],
    });
    mixed.putBackStretch(pill);
    expect(mixed.edit.removed).toEqual([{ start: flicksOf(1), end: flicksOf(4.2), reason: "deleted" }]);
    expect(mixed.canUndo).toBe(true);
  });
});

describe("cutting a zero-length word between touching neighbours", () => {
  const words = [word("a", 0.5, 1), word("", 1, 1), word("b", 1, 1.5), word("c", 2, 2.5)];

  it("returns no-time-to-cut with its own message and makes no undo step", () => {
    const made = editorOf(words, 4);
    const refusal = made.cutWords(1, 1);
    expect(refusal).toBe("no-time-to-cut");
    expect(made.canUndo).toBe(false);
    expect(made.edit.removed).toEqual([]);
    const message = wordsShown.transcript.refusals[refusal!];
    expect(message).toBe("There's no time around that word to cut.");
    expect(message).not.toBe(wordsShown.transcript.refusals["nothing-selected"]);
  });
});
