/**
 * Where a picture goes in the frame: fitted inside it (what's below shows around it, black at the bottom), or filling it
 * (a short), cut to its shape; then moved, sized and turned as the person set it (picture-transform.ts). The preview
 * and the export both place their layers with it (compositor.ts › layer). Pure.
 */
import { pictureTransform, type FittedRectangle, type PictureTransformSettings, type Point } from "./picture-transform.ts";

export type QuarterTurns = 0 | 1 | 2 | 3;

/** A rectangle of the upright picture, as fractions of it, from the top-left corner: the part shown. */
export interface View {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const WHOLE: View = { left: 0, top: 0, width: 1, height: 1 };

/** A picture's corners on the canvas, in its pixels: top left, top right, bottom right, bottom left, as it shows upright. */
export type Corners = readonly [Point, Point, Point, Point];

export interface LayerPicture {
  /** As stored, in square pixels, before its quarter turns. */
  width: number;
  height: number;
  turns: QuarterTurns;
  /** The part of it to show, upright; all of it when left out. */
  view?: View | undefined;
}

export interface LayerRect {
  /** The part of the picture drawn: narrower than what was asked for when it fills a frame of another shape. */
  view: View;
  /** Where that part goes before the person's own move, in canvas pixels. */
  rectangle: FittedRectangle;
  corners: Corners;
}

/** Where `picture` goes in `frame`, the output's own rectangle on the canvas. */
export function layerRect(picture: LayerPicture, frame: FittedRectangle, { fill = false, transform }: { fill?: boolean; transform?: PictureTransformSettings } = {}): LayerRect {
  const [width, height] = picture.turns % 2 === 0 ? [picture.width, picture.height] : [picture.height, picture.width];
  const asked = picture.view ?? WHOLE;
  const view = fill ? cutTo(frame.width / frame.height, asked, width, height) : asked;
  const rectangle = fill ? frame : fitted((width * view.width) / (height * view.height), frame);
  const { toCanvas } = pictureTransform(rectangle, transform);
  const corner = (x: number, y: number) => toCanvas({ x: x * rectangle.width, y: y * rectangle.height });
  return { view, rectangle, corners: [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)] };
}

/** The largest rectangle of `shape` (width over height) inside `frame`, in its middle. */
function fitted(shape: number, frame: FittedRectangle): FittedRectangle {
  const frameShape = frame.width / frame.height;
  // Divided first: frame.height * shape can land on the other side of half a pixel, and the captions' size is this one, rounded.
  const [width, height] = shape > frameShape ? [frame.width, frame.height * (frameShape / shape)] : [frame.width * (shape / frameShape), frame.height];
  return { left: frame.left + (frame.width - width) / 2, top: frame.top + (frame.height - height) / 2, width, height };
}

/** The middle of `view` in `shape`, for an upright picture `width` × `height`. */
function cutTo(shape: number, view: View, width: number, height: number): View {
  const share = shape / ((width * view.width) / (height * view.height)); // below 1, the view is wider than the shape
  const [kept, tall] = [view.width * Math.min(1, share), view.height * Math.min(1, 1 / share)];
  return { left: view.left + (view.width - kept) / 2, top: view.top + (view.height - tall) / 2, width: kept, height: tall };
}
