/**
 * The phone's edit: the desktop's own (src/shared/project.ts), of which it uses the taken-out stretches and the splits,
 * with the shape for the whole film. Pure; undo is src/edit/history.ts.
 */
import { emptyEdit } from "../src/edit/timeline.ts";
import type { Edit } from "../src/shared/project.ts";
import type { Shape } from "./shape.ts";

export interface PhoneEdit extends Edit {
  shape: Shape;
  /** The middle of what the shape shows, as fractions of the picture. */
  centre: { x: number; y: number };
}

export function untouched(): PhoneEdit {
  return { ...emptyEdit(), shape: "asFilmed", centre: { x: 0.5, y: 0.5 } };
}
