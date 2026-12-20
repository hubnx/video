/**
 * What the transcript needs from a clip's edit to cut and put back words (docs/design/1.2-edit-by-transcript.md):
 * the one contract between the edit (`ClipEditor` implements it) and the transcript, so either side can be built,
 * tested and changed without the other's insides.
 */
import type { Stretch } from "../shared/cuts.ts";
import type { Removed } from "../shared/project.ts";
import type { Word } from "../shared/transcript.ts";

export type WordState = "kept" | "cut";

/** Why a cut of words was refused, each said to the person in words.ts. */
export type WordCutRefusal = "transcript-not-done" | "too-little-left" | "nothing-selected" | "no-time-to-cut";

export type WordFixRefusal = "empty" | "not-a-word";

export interface WordEditing {
  readonly words: readonly Word[];
  fixWord(index: number, nextText: string): WordFixRefusal | null;
  /** Words can be cut only once the transcript is done: its sound map places the cut's edges. */
  readonly canCutWords: boolean;
  /** Every removed stretch merged and sorted, worked out once per change: what plays skips these, and "is it cut"
   * means "covered by one of these". */
  readonly cuts: readonly Stretch[];
  /** Each word's state, in the words' order, found in one pass. */
  wordStates(): readonly WordState[];
  /** Whether a stretch (a pause, an "um"'s cut) is covered by the merged cuts. */
  isCovered(stretch: Stretch): boolean;
  /** Cuts the words from `firstIndex` to `lastIndex` (inclusive) as one undo step, its edges in the quiet gaps beside
   * them; null when done, else why not. */
  cutWords(firstIndex: number, lastIndex: number): WordCutRefusal | null;
  /** The removed stretches covering any of these words, whatever made them. */
  cutsCovering(firstIndex: number, lastIndex: number): readonly Removed[];
  /** Puts back every removed stretch covering any of these words, as one undo step. */
  putBack(firstIndex: number, lastIndex: number): void;
  /** Whether clicking a struck mark (a pause pill, an "um") can put it back, rather than being held cut by a wider
   * timeline-deleted piece. */
  canPutBackStretch(stretch: Stretch): boolean;
  /** Puts back removed stretches covering a mark (a pause pill, an "um"), as one undo step, leaving any wider
   * timeline-deleted piece intact. */
  putBackStretch(stretch: Stretch): void;
}
