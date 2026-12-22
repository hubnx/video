/**
 * The clean-up's proposals: stretches of a clip the person can cut with one press, each shown on the transcript and
 * the timeline to keep or undo (docs/plan.md › Release 1). A proposal never cuts into a word, and keeps a breath of
 * quiet on each side so speech never sounds clipped. Pure: the window and the tests share it.
 */
import { FLICKS_PER_SECOND, flicksOf, type Flicks } from "./time.ts";
import type { Word } from "./transcript.ts";

export interface Stretch {
  start: Flicks;
  end: Flicks;
}

/** Why a stretch is proposed: a long pause, or a possible "um" (English only, each cut by its own press: edit/cleanup.ts). */
export type CutKind = "silence" | "filler";

export interface Cut extends Stretch {
  kind: CutKind;
}

export interface SilenceRules {
  /** Shorter quiet is a speaker's natural pause and stays. */
  shortestSeconds: number;
  /** Quiet kept at each side of a cut, so words keep their breath. */
  paddingSeconds: number;
}

/** A pause of a second or more is cut down to a quarter second each side. Measured on the filler check's AMI hour with
 * quiet from loudness and the voice detector together (withoutSpeech): 0.15 s let 7 of 208 cuts reach 100 ms into the
 * reference's words, and 0.25 s left 2 once the reference's stretched words are held to 1 s (scripts/check-silences.ts,
 * 2026-11-21). Every cut also gets a short crossfade, so none clicks. */
export const SILENCE: SilenceRules = { shortestSeconds: 1, paddingSeconds: 0.25 };

/** A cut that removes less than this isn't worth the jump it makes. */
const SHORTEST_CUT_SECONDS = 0.3;

/** The silences worth cutting: each quiet stretch long enough, shrunk by the padding, and moved off any word that
 * overlaps it, since a word's own time is truer than the sound's loudness at a soft consonant. */
export function silenceCuts(quiet: readonly Stretch[], words: readonly Word[], rules: SilenceRules = SILENCE): Cut[] {
  const padding = flicksOf(rules.paddingSeconds);
  const shortest = flicksOf(rules.shortestSeconds);
  const cuts: Cut[] = [];
  for (const stretch of quiet) {
    if (stretch.end - stretch.start < shortest) continue;
    let start = (stretch.start + padding) as Flicks;
    let end = (stretch.end - padding) as Flicks;
    for (const word of words) {
      if (word.end <= start || word.start >= end) continue;
      // A word inside the quiet: keep the side of it with more quiet, never the word.
      if (word.start - start >= end - word.end) end = (word.start - padding) as Flicks;
      else start = (word.end + padding) as Flicks;
    }
    if (end - start >= flicksOf(SHORTEST_CUT_SECONDS)) cuts.push({ kind: "silence", start, end });
  }
  return cuts;
}

/** The quiet that the voice detector also hears no speech in: loudness alone takes a soft word for quiet, and the
 * detector alone counts a breath as speech; a cut needs both to agree (the silence check, 2026-11-21). */
export function withoutSpeech(quiet: readonly Stretch[], speech: readonly Stretch[]): Stretch[] {
  const sortedSpeech = [...speech].sort((one, other) => one.start - other.start);
  return quiet.flatMap((stretch) => {
    const pieces: Stretch[] = [];
    let start = stretch.start;
    for (const voice of sortedSpeech) {
      if (voice.end <= start || voice.start >= stretch.end) continue;
      if (voice.start > start) pieces.push({ start, end: voice.start });
      start = Math.max(start, voice.end) as Flicks;
    }
    if (start < stretch.end) pieces.push({ start, end: stretch.end });
    return pieces;
  });
}

/** What plays once `cuts` are taken out of a clip `duration` long: the kept stretches, in order. */
export function kept(duration: Flicks, cuts: readonly Stretch[]): Stretch[] {
  return keptIn({ start: 0 as Flicks, end: duration }, mergedStretches(cuts));
}

/** What's left of `stretch` once `merged` (sorted and joined, as `mergedStretches` makes them) is taken out of it, in
 * order. */
export function keptIn(stretch: Stretch, merged: readonly Stretch[]): Stretch[] {
  const stretches: Stretch[] = [];
  let at = stretch.start;
  for (let index = Math.max(0, lastUpTo(merged, at, (cut) => cut.start)); index < merged.length; index++) {
    const cut = merged[index]!;
    if (cut.start >= stretch.end) break;
    if (cut.start > at) stretches.push({ start: at, end: cut.start });
    at = Math.max(at, cut.end) as Flicks;
  }
  if (at < stretch.end) stretches.push({ start: at, end: stretch.end });
  return stretches;
}

/** The place in `sorted` of the last item whose time is `time` or before it, or -1 when every one is later. */
export function lastUpTo<Item>(sorted: readonly Item[], time: Flicks, timeOf: (item: Item) => Flicks): number {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (timeOf(sorted[middle]!) <= time) low = middle + 1;
    else high = middle;
  }
  return low - 1;
}

/** How much shorter the cuts make it, in seconds: for "23 silences, 1 min 40 s shorter". Overlapping cuts count twice,
 * so a count of everything cut reads the merged list (`mergedStretches`). */
export function secondsSaved(cuts: readonly Stretch[]): number {
  return cuts.reduce((sum, cut) => sum + (cut.end - cut.start), 0) / FLICKS_PER_SECOND;
}

/** The stretches sorted, with those that overlap or touch joined into one: cuts made for different reasons (a silence,
 * a word cut, a piece deleted) often meet, and what plays must jump them as one, the counts must count them once, and
 * "is it cut" must find one stretch covering it rather than two halves. */
export function mergedStretches(stretches: readonly Stretch[]): Stretch[] {
  const sorted = [...stretches].sort((one, other) => one.start - other.start);
  const merged: Stretch[] = [];
  for (const stretch of sorted) {
    const last = merged.at(-1);
    if (last && stretch.start <= last.end) last.end = Math.max(last.end, stretch.end) as Flicks;
    else merged.push({ start: stretch.start, end: stretch.end });
  }
  return merged;
}

/** Whether `stretch` lies wholly inside one of `merged` (sorted and joined, as `mergedStretches` makes them). */
export function isCoveredBy(merged: readonly Stretch[], stretch: Stretch): boolean {
  // The last cut starting at or before the stretch: the only one that can hold it, since merged cuts never overlap.
  const holder = merged[lastUpTo(merged, stretch.start, (cut) => cut.start)];
  return holder !== undefined && holder.end >= stretch.end;
}
