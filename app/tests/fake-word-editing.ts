/**
 * A stand-in for the edit behind the words contract (src/edit/word-editing.ts), for the transcript's tests: each cut
 * runs from its first word's start to its last word's end, and every call is recorded. The real edges, merging and
 * refusals are the edit's own, tested with it (tests/word-cuts.test.ts).
 */
import { canRestoreMark, restorableMarkPlaces } from "../src/edit/timeline.ts";
import type { WordCutRefusal, WordEditing, WordFixRefusal, WordState } from "../src/edit/word-editing.ts";
import type { Stretch } from "../src/shared/cuts.ts";
import type { Removed } from "../src/shared/project.ts";
import { flicksOf } from "../src/shared/time.ts";
import type { Word } from "../src/shared/transcript.ts";

/** Words of half a second, a tenth of a second apart, from `texts`. */
export function wordsOf(...texts: string[]): Word[] {
  return texts.map((text, index) => ({ text, start: flicksOf(index * 0.6), end: flicksOf(index * 0.6 + 0.5) }));
}

export class FakeWordEditing implements WordEditing {
  words: readonly Word[];
  canCutWords = true;
  removed: Removed[] = [];
  readonly calls: string[] = [];

  constructor(words: readonly Word[]) {
    this.words = words;
  }

  get cuts(): readonly Stretch[] {
    const merged: Stretch[] = [];
    for (const each of [...this.removed].sort((one, other) => one.start - other.start)) {
      const last = merged.at(-1);
      if (last && each.start <= last.end) last.end = Math.max(last.end, each.end) as Stretch["end"];
      else merged.push({ start: each.start, end: each.end });
    }
    return merged;
  }

  wordStates(): readonly WordState[] {
    return this.words.map((word) => (this.covers((word.start + word.end) / 2) ? "cut" : "kept"));
  }

  isCovered(stretch: Stretch): boolean {
    return this.cuts.some((cut) => cut.start <= stretch.start && cut.end >= stretch.end);
  }

  fixWord(index: number, nextText: string): WordFixRefusal | null {
    this.calls.push(`fixWord ${index} ${nextText}`);
    const word = this.words[index];
    if (!word) return "not-a-word";
    const text = nextText.trim();
    if (!text) return "empty";
    this.words = this.words.with(index, { ...word, text });
    return null;
  }

  cutWords(firstIndex: number, lastIndex: number): WordCutRefusal | null {
    this.calls.push(`cutWords ${firstIndex}-${lastIndex}`);
    if (!this.canCutWords) return "transcript-not-done";
    const [first, last] = [this.words[firstIndex], this.words[lastIndex]];
    if (!first || !last || lastIndex < firstIndex) return "nothing-selected";
    this.removed.push({ start: first.start, end: last.end, reason: "words" });
    return null;
  }

  cutsCovering(firstIndex: number, lastIndex: number): readonly Removed[] {
    const [first, last] = [this.words[firstIndex], this.words[lastIndex]];
    if (!first || !last) return [];
    return this.removed.filter((each) => each.start < last.end && each.end > first.start);
  }

  putBack(firstIndex: number, lastIndex: number): void {
    this.calls.push(`putBack ${firstIndex}-${lastIndex}`);
    const covering = this.cutsCovering(firstIndex, lastIndex);
    this.removed = this.removed.filter((each) => !covering.includes(each));
  }

  canPutBackStretch(stretch: Stretch): boolean {
    return canRestoreMark(this.removed, stretch);
  }

  putBackStretch(stretch: Stretch): void {
    this.calls.push("putBackStretch");
    const places = restorableMarkPlaces(this.removed, stretch);
    this.removed = this.removed.filter((_, place) => !places.has(place));
  }

  private covers(time: number): boolean {
    return this.cuts.some((cut) => time >= cut.start && time < cut.end);
  }
}
