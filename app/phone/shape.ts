/** The shapes a film can be saved in, and the part of its picture each shows. Pure. */
import { WHOLE, type View } from "../src/preview/layer-rect.ts";
import { aspectCrop, SHORTS_SHAPE } from "../src/shorts/view.ts";

export const SHAPES = ["asFilmed", "9:16", "4:5", "1:1"] as const;
export type Shape = (typeof SHAPES)[number];

/** Width over height; null keeps the film's own. */
export const ASPECTS: Record<Shape, number | null> = { asFilmed: null, "9:16": SHORTS_SHAPE, "4:5": 4 / 5, "1:1": 1 };

/** The part of a `width` × `height` picture that `shape` shows, its middle at `centre` as far as the picture allows. */
export function viewOf(width: number, height: number, shape: Shape, centre: { readonly x: number; readonly y: number }): View {
  const aspect = ASPECTS[shape];
  return aspect === null ? WHOLE : aspectCrop(width, height, aspect, centre);
}
