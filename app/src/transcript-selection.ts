/**
 * The transcript's caret and selection (docs/design/1.2-edit-by-transcript.md › 1). The caret is the option the arrows
 * move from and Space plays from: a word, or a pause pill between two words (pills were buttons the Tab key reached
 * before 1.2, so the arrows reach them now). A selection runs from its anchor word to the caret's word, both included,
 * and only words are selected: a pause inside it goes with them. Held by word index, and carried to a new transcript by
 * each word's start, so it survives the finished transcript replacing the words heard so far. Pure.
 */
import type { WordState } from "./edit/word-editing.ts";
import type { Stretch } from "./shared/cuts.ts";
import type { Word } from "./shared/transcript.ts";
import { nearestWord } from "./transcript-layout.ts";

export interface WordCursor {
  /** The caret's word; when `pause` is set, the word that pause is drawn before. */
  caret: number;
  /** The selection's other end, or null when nothing is selected. */
  anchor: number | null;
  /** The pause pill the caret is on, one of those drawn before the caret's word; null when it's on the word. */
  pause: Stretch | null;
}

/** What the moves need to know of the transcript as drawn. */
export interface CursorLayout {
  wordCount: number;
  /** The pause pills drawn before word `index`, in order. */
  pausesBefore(index: number): readonly Stretch[];
  endsSentence(index: number): boolean;
}

export type Direction = "back" | "forward";

/** Shift held: the selection grows or shrinks to where the caret goes. */
export interface Extend {
  extend: boolean;
}

export const START: WordCursor = { caret: 0, anchor: null, pause: null };

export interface WordRange {
  first: number;
  last: number;
}

/** What a selection holds: nothing selected, only kept words, only cut words, or both. It decides what Delete and Enter
 * do, and which of Cut and Put back the bar shows. */
export type Holding = "none" | "kept" | "cut" | "both";

/** The selected words, first to last, or null. */
export function selectedRange(cursor: WordCursor): WordRange | null {
  if (cursor.anchor === null) return null;
  return { first: Math.min(cursor.anchor, cursor.caret), last: Math.max(cursor.anchor, cursor.caret) };
}

/** C can correct a caret word or a single selected word, including a possible "um". */
export function singleWord(cursor: WordCursor): boolean {
  return !cursor.pause && (cursor.anchor === null || cursor.anchor === cursor.caret);
}

/** How many of the words in `range` are kept and how many cut. */
export function countStates(states: readonly WordState[], range: WordRange | null): { kept: number; cut: number } {
  if (!range) return { kept: 0, cut: 0 };
  let cut = 0;
  for (let index = range.first; index <= range.last; index++) if (states[index] === "cut") cut++;
  return { kept: range.last - range.first + 1 - cut, cut };
}

export function holdingOf(states: readonly WordState[], range: WordRange | null): Holding {
  const { kept, cut } = countStates(states, range);
  return !range ? "none" : kept && cut ? "both" : cut ? "cut" : "kept";
}

/** The arrows: the caret to the next option, pills included, and nothing selected. With Shift, the selection grows or
 * shrinks by a word, pills passed over; the first Shift+arrow selects the caret's word alone, so each press after it is
 * one more word. */
export function step(cursor: WordCursor, layout: CursorLayout, direction: Direction, { extend }: Extend): WordCursor {
  if (!layout.wordCount) return START;
  if (extend) {
    if (cursor.anchor === null) {
      // From a pill, the word on the side pressed.
      const word = cursor.pause && direction === "back" ? Math.max(0, cursor.caret - 1) : cursor.caret;
      return { caret: word, anchor: word, pause: null };
    }
    return { caret: clamp(cursor.caret + (direction === "forward" ? 1 : -1), layout), anchor: cursor.anchor, pause: null };
  }
  const pills = layout.pausesBefore(cursor.caret);
  const onPill = cursor.pause ? pills.findIndex((pill) => samePlace(pill, cursor.pause!)) : -1;
  if (direction === "forward") {
    if (onPill >= 0) return { caret: cursor.caret, anchor: null, pause: pills[onPill + 1] ?? null };
    const next = cursor.caret + 1;
    if (next >= layout.wordCount) return { ...cursor, anchor: null };
    return { caret: next, anchor: null, pause: layout.pausesBefore(next)[0] ?? null };
  }
  if (onPill > 0) return { caret: cursor.caret, anchor: null, pause: pills[onPill - 1]! };
  if (onPill < 0 && pills.length) return { caret: cursor.caret, anchor: null, pause: pills.at(-1)! };
  if (cursor.caret === 0) return { caret: 0, anchor: null, pause: onPill === 0 ? cursor.pause : null };
  return { caret: cursor.caret - 1, anchor: null, pause: null };
}

/** Alt (Ctrl off the Mac) with the arrows: to the end of this sentence, or the next one's when already there; back to
 * this sentence's start, or the one before's. With Shift, the selection reaches there. */
export function sentenceStep(cursor: WordCursor, layout: CursorLayout, direction: Direction, { extend }: Extend): WordCursor {
  if (!layout.wordCount) return START;
  const from = cursor.pause && direction === "back" ? Math.max(0, cursor.caret - 1) : cursor.caret;
  const startsSentence = (index: number) => index === 0 || layout.endsSentence(index - 1);
  let to = from;
  if (direction === "forward") {
    if (layout.endsSentence(to) && to < layout.wordCount - 1) to++;
    while (to < layout.wordCount - 1 && !layout.endsSentence(to)) to++;
  } else {
    if (startsSentence(to) && to > 0) to--;
    while (to > 0 && !startsSentence(to)) to--;
  }
  return moveTo(cursor, to, { extend });
}

/** Where a Shift-extension starts when moving toward `towards`: the existing anchor, or the caret's word (from a pause
 * pill moving backwards, the word just before the pill). */
function extendAnchor(cursor: WordCursor, towards: number): number {
  return cursor.anchor ?? (cursor.pause && towards < cursor.caret ? Math.max(0, cursor.caret - 1) : cursor.caret);
}

/** The caret to word `index` (a click, Home, End, a line up or down); with Shift, the selection reaches it. */
export function moveTo(cursor: WordCursor, index: number, { extend }: Extend): WordCursor {
  if (!extend) return { caret: index, anchor: null, pause: null };
  return { caret: index, anchor: extendAnchor(cursor, index), pause: null };
}

/** Shift-click on a pause pill drawn before word `pauseBefore`: extends the selection to the word on the far side of
 * the pill, so the pill itself lies inside the selected word range instead of toggling. */
export function extendToPause(cursor: WordCursor, pauseBefore: number, wordCount: number): WordCursor {
  if (wordCount <= 0) return START;
  const anchor = Math.min(Math.max(0, extendAnchor(cursor, pauseBefore)), wordCount - 1);
  const target = anchor >= pauseBefore ? Math.max(0, pauseBefore - 1) : Math.min(wordCount - 1, pauseBefore);
  return { caret: target, anchor, pause: null };
}

/** Whether a pause pill drawn before word `pauseBefore` lies inside `range`: between two selected words, or before
 * word 0 when word 0 is selected (there's no word before it, and cutting word 0 takes the quiet before it). */
export function pauseSelected(pauseBefore: number, range: WordRange | null): boolean {
  if (!range) return false;
  return pauseBefore === 0 ? range.first === 0 : pauseBefore > range.first && pauseBefore <= range.last;
}

/** Whether a click on a pause pill or possible "um" should toggle it: the first click does; the second of a
 * double-click (or further) does not, so a double-click doesn't immediately undo the first click's toggle. */
export function shouldToggleMark(clickCount: number): boolean {
  return clickCount <= 1;
}

/** Words `first` to `last` selected, the caret on `last`: a drag, a match found, one cut word clicked. */
export function select(first: number, last: number): WordCursor {
  return { caret: last, anchor: first, pause: null };
}

export function selectAll(layout: CursorLayout): WordCursor {
  return layout.wordCount ? select(0, layout.wordCount - 1) : START;
}

/** Esc: nothing selected, the caret where it was. */
export function clearSelection(cursor: WordCursor): WordCursor {
  return { ...cursor, anchor: null };
}

/** The caret and selection carried from the words drawn to a new list, each end by its word's start: the finished
 * transcript replaces the words heard so far, with times that may differ a little. */
export function rebase(cursor: WordCursor, drawn: readonly Word[], next: readonly Word[]): WordCursor {
  if (!next.length) return START;
  const carry = (index: number) => {
    const word = drawn[index];
    return word ? nearestWord(next, word.start) : Math.min(index, next.length - 1);
  };
  return { caret: carry(cursor.caret), anchor: cursor.anchor === null ? null : carry(cursor.anchor), pause: cursor.pause };
}

/** The caret off a pill that's no longer drawn (a new spacing proposes others): onto the word it was before. */
export function withPauseDrawn(cursor: WordCursor, layout: CursorLayout): WordCursor {
  if (!cursor.pause || layout.pausesBefore(cursor.caret).some((pill) => samePlace(pill, cursor.pause!))) return cursor;
  return { ...cursor, pause: null };
}

export function samePlace(one: Stretch, other: Stretch): boolean {
  return one.start === other.start && one.end === other.end;
}

function clamp(index: number, layout: CursorLayout): number {
  return Math.min(Math.max(0, index), layout.wordCount - 1);
}
