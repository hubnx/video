/**
 * Placing a short's frame by hand (shorts/placements.ts): dragging the picture in the preview moves the 9:16 window the
 * other way, as a photo moves under a crop, shown live; letting go keeps it for the piece playing, as one step of undo.
 * A press that doesn't move (a click) places nothing.
 */
import { SHORTS_SHAPE, shortsWidth } from "./view.ts";

/** How far a press must move, in CSS pixels, before it's a drag rather than a click. */
const DRAG_START = 3;

export interface FrameDragHandlers {
  /** The picture's size as shown upright, in square pixels. */
  picture: { width: number; height: number };
  /** A press on the picture: the window's centre across the picture now, or null when there's no window to move. */
  begin(): number | null;
  /** The press became a drag (a click never does): the moment to pause and show the piece being placed. */
  started(): void;
  /** The window's centre while dragging. */
  moving(centre: number): void;
  /** Let go after a drag: the centre to keep. */
  placed(centre: number): void;
  /** A drag taken away by the system (pointercancel): the frame goes back to where it was. */
  cancelled(): void;
}

export function frameDrag(canvas: HTMLCanvasElement, handlers: FrameDragHandlers): void {
  const width = shortsWidth(handlers.picture.width, handlers.picture.height);
  let pressed: { pointer: number; startX: number; startCentre: number; perPixel: number; centre: number; moved: boolean } | null = null;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || width >= 1) return;
    const centre = handlers.begin();
    if (centre === null) return;
    const box = canvas.getBoundingClientRect();
    // The window is fitted inside the canvas (preview/compositor.ts): as tall as the canvas while it's the narrower shape.
    const shownWidth = Math.min(box.width, box.height * SHORTS_SHAPE);
    pressed = { pointer: event.pointerId, startX: event.clientX, startCentre: centre, perPixel: width / shownWidth, centre, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!pressed || event.pointerId !== pressed.pointer) return;
    const moved = event.clientX - pressed.startX;
    if (!pressed.moved && Math.abs(moved) < DRAG_START) return;
    if (!pressed.moved) handlers.started();
    pressed.moved = true;
    canvas.classList.add("placing");
    pressed.centre = Math.min(Math.max(pressed.startCentre - moved * pressed.perPixel, width / 2), 1 - width / 2);
    handlers.moving(pressed.centre);
  });
  const end = (event: PointerEvent, keep: boolean) => {
    if (!pressed || event.pointerId !== pressed.pointer) return;
    const { moved, centre } = pressed;
    pressed = null;
    canvas.classList.remove("placing");
    if (!moved) return;
    if (keep) handlers.placed(centre);
    else handlers.cancelled();
  };
  canvas.addEventListener("pointerup", (event) => end(event, true));
  canvas.addEventListener("pointercancel", (event) => end(event, false));
}
