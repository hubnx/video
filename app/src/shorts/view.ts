/**
 * The part of the picture shown: all of it, an aspect-ratio crop positioned inside an upright picture (including a
 * short's 9:16 window), or either punched in about the speaker's face (smooth jump cuts). The compositor draws whatever
 * view it's given, so the preview and the export frame alike (preview/compositor.ts). Pure.
 */
import { WHOLE, type View } from "../preview/compositor.ts";

/** A short's shape, width over height: YouTube Shorts, TikTok and Reels all take 9:16. */
export const SHORTS_SHAPE = 9 / 16;

const MIDDLE = { x: 0.5, y: 0.5 } as const;

function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high);
}

/** The largest rectangle of width/height ratio `aspect` inside an upright `pictureWidth` × `pictureHeight` picture,
 * centred on `centre` in picture fractions and clamped inside the picture. Returns `WHOLE` when the shapes match. */
export function aspectCrop(
  pictureWidth: number,
  pictureHeight: number,
  aspect: number,
  centre: { readonly x: number; readonly y: number } = MIDDLE,
): View {
  const pictureAspect = pictureWidth / pictureHeight;
  if (aspect === pictureAspect) return WHOLE;
  if (aspect < pictureAspect) {
    const width = Math.min(1, (pictureHeight * aspect) / pictureWidth);
    if (width >= 1) return WHOLE;
    return { left: clamp(centre.x - width / 2, 0, 1 - width), top: 0, width, height: 1 };
  }
  const height = Math.min(1, pictureWidth / aspect / pictureHeight);
  if (height >= 1) return WHOLE;
  return { left: 0, top: clamp(centre.y - height / 2, 0, 1 - height), width: 1, height };
}

/** The share of the picture's width a 9:16 window takes: 1 for a picture already that narrow, which a short shows whole
 * across. */
export function shortsWidth(pictureWidth: number, pictureHeight: number): number {
  return aspectCrop(pictureWidth, pictureHeight, SHORTS_SHAPE).width;
}

/** The 9:16 window with its centre at `centre` across the picture, kept inside it. A picture narrower than 9:16 shows its
 * whole width and the middle of its height. */
export function shortsView(pictureWidth: number, pictureHeight: number, centre: number): View {
  return aspectCrop(pictureWidth, pictureHeight, SHORTS_SHAPE, { x: centre, y: 0.5 });
}

/** `view` punched in `scale` times about `point` (the speaker's face): the point keeps its place on screen and the rest
 * grows around it, so the cut reads as a closer camera rather than a slide. A point outside the view zooms about its
 * nearest edge, and the result always stays inside the view. */
export function zoomedView(view: View, point: { x: number; y: number }, scale: number): View {
  const x = clamp(point.x, view.left, view.left + view.width);
  const y = clamp(point.y, view.top, view.top + view.height);
  return { left: x - (x - view.left) / scale, top: y - (y - view.top) / scale, width: view.width / scale, height: view.height / scale };
}
