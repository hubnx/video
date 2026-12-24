/**
 * The phone's edit: the desktop's own (src/shared/project.ts), of which it uses the taken-out stretches and the splits,
 * with the shape for the whole film. Pure; undo is src/edit/history.ts.
 */
import { deleteSegment, emptyEdit, remove, sourceAt, split, timelineAt, timelineLength } from "../src/edit/timeline.ts";
import { isCoveredBy, mergedStretches, secondsSaved, silenceCuts } from "../src/shared/cuts.ts";
import { quietStretches } from "../src/shared/quiet.ts";
import { flicksOf, frameAt, frameStart, type Flicks } from "../src/shared/time.ts";
import type { Edit, Segment } from "../src/shared/project.ts";
import type { Shape } from "./shape.ts";

export interface PhoneEdit extends Edit {
  /** Older kept edits have no record of a successful save. */
  saved?: boolean;
  shape: Shape;
  /** The middle of what the shape shows, as fractions of the picture. */
  centre: { x: number; y: number };
}

export function untouched(): PhoneEdit {
  return { ...emptyEdit(), shape: "asFilmed", centre: { x: 0.5, y: 0.5 } };
}

export function hasChanges(edit: PhoneEdit | undefined) {
  return !!edit && !edit.saved && !!(edit.removed.length || edit.splits.length || edit.shape !== "asFilmed");
}

export type Change = (edit: PhoneEdit) => void;
export const TOOLS = ["split", "cutLeft", "cutRight", "deletePiece"] as const;

export function lineAt(parts: readonly Segment[], moment: Flicks, rate: number) {
  const source = sourceAt(parts, moment);
  const index = source?.index ?? parts.length - 1;
  const { from, to } = parts[index]!;
  // A pause cut can start a piece partway through a frame. Never cut back into the gap.
  const time = source ? Math.max(from, frameStart(frameAt(source.time, rate), rate)) as Flicks : to;
  const inside = time > from && time < to;
  const tools: Record<typeof TOOLS[number], Change | null> = {
    split: inside ? edit => split(edit, time) : null,
    cutLeft: inside ? edit => remove(edit, { start: from, end: time, reason: "deleted" }) : null,
    cutRight: inside ? edit => remove(edit, { start: time, end: to, reason: "deleted" }) : null,
    deletePiece: parts.length > 1 ? edit => deleteSegment(edit, parts, index) : null,
  };
  // At an edge a trim can be the same as deleting the piece.
  if (time === from) tools.cutRight = tools.deletePiece;
  if (time === to) tools.cutLeft = tools.deletePiece;
  return { time, index, tools };
}

export function placeOf(parts: readonly Segment[], time: Flicks): Flicks {
  const next = parts.find(part => part.to > time);
  return next ? timelineAt(parts, Math.max(next.from, time) as Flicks)! : timelineLength(parts);
}

export function pauses(edit: PhoneEdit, length: Flicks, levels: Float32Array | null) {
  if (!levels) return "noSound";
  const out = mergedStretches(edit.removed);
  const cuts = silenceCuts(quietStretches(levels), []).filter(cut => !isCoveredBy(out, cut));
  if (!cuts.length) return "none";
  const saved = flicksOf(secondsSaved(mergedStretches([...out, ...cuts])) - secondsSaved(out));
  if (saved > length * 0.9) return "allQuiet";
  function change(draft: PhoneEdit) {
    for (const { start, end } of cuts) remove(draft, { start, end, reason: "silence" });
  }
  return { count: cuts.length, saved, change };
}
