import { element } from "../src/dom.ts";
import type { View } from "../src/preview/layer-rect.ts";
import type { Change, PhoneEdit } from "./edit.ts";
import type { Film } from "./film.ts";
import { ASPECTS, viewOf } from "./shape.ts";
import { phone } from "./shell.ts";
import { words } from "./words.ts";

// Until a film's first picture has come, Android fills its place with a grey play arrow, unless the film names a picture of its own.
const CLEAR_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==";
const filmPlace = () => element("video", phone === "android" ? { poster: CLEAR_PIXEL } : {});

export function objectPosition(view: View) {
  const percent = (offset: number, size: number) => (size === 1 ? 50 : 100 * offset / (1 - size)) + "%";
  return percent(view.left, view.width) + " " + percent(view.top, view.height);
}

export function picture(film: Film, current: () => PhoneEdit, pause: () => void, change: (recipe: Change) => void) {
  const videos: [HTMLVideoElement, HTMLVideoElement] = [filmPlace(), filmPlace()];
  const frame = element("div", { className: "frame", ariaLabel: words.shape.drag }, ...videos);
  const hint = element("div", { className: "hint" }, words.shape.drag);
  let dragged = false;
  function render(centre = current().centre) {
    const shape = current().shape;
    const view = viewOf(film.width, film.height, shape, centre);
    frame.style.setProperty("--aspect", String(ASPECTS[shape] ?? film.width / film.height));
    frame.tabIndex = view.width < 1 || view.height < 1 ? 0 : -1;
    hint.hidden = dragged || frame.tabIndex < 0;
    for (const video of videos) video.style.objectPosition = objectPosition(view);
    return view;
  }
  function move(view: View, dx: number, dy: number) {
    const centre = { x: view.left + view.width * (0.5 - dx), y: view.top + view.height * (0.5 - dy) };
    return render(centre);
  }
  function place(view: View) {
    dragged = true;
    change(edit => { edit.centre = { x: view.left + view.width / 2, y: view.top + view.height / 2 }; });
  }
  frame.onpointerdown = down => {
    if (down.button || !down.isPrimary || frame.tabIndex < 0) return;
    pause();
    const before = current(), origin = render();
    let view = origin;
    frame.setPointerCapture(down.pointerId);
    frame.onpointermove = event => {
      if (event.pointerId !== down.pointerId || current() !== before) return;
      view = move(origin, (event.clientX - down.clientX) / frame.clientWidth, (event.clientY - down.clientY) / frame.clientHeight);
    };
    frame.onlostpointercapture = () => {
      frame.onpointermove = null;
      if (current() === before && (view.left !== origin.left || view.top !== origin.top)) place(view);
      else render();
    };
    frame.onpointercancel = () => { view = origin; };
  };
  frame.onkeydown = event => {
    const dx = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
    const dy = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
    if (!dx && !dy) return;
    event.preventDefault();
    const origin = render(), view = move(origin, dx / 20, dy / 20);
    if (view.left !== origin.left || view.top !== origin.top) place(view);
  };
  return { videos, frame, hint, render };
}
