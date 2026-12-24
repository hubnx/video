import { element } from "../src/dom.ts";
import { joinedSegments, timelineLength } from "../src/edit/timeline.ts";
import { AUDIO_AAC_BITRATE } from "../src/export/presets.ts";
import type { Segment } from "../src/shared/project.ts";
import { secondsOf, type Flicks } from "../src/shared/time.ts";
import type { PhoneEdit } from "./edit.ts";
import type { Film } from "./film.ts";
import { SaveFailed, saveFilm, saveSizes, type SaveSize } from "./save-film.ts";
import { viewOf } from "./shape.ts";
import { button, sheet } from "./sheet.ts";
import { phone, save, share } from "./shell.ts";
import { words } from "./words.ts";

export function editedName(name: string) {
  const dot = name.lastIndexOf(".");
  return (dot > 0 ? name.slice(0, dot) : name) + " edited.mp4";
}

export function megabytes(bitrate: number, sound: Film["sound"], length: Flicks) {
  return Math.max(1, Math.round((bitrate + (sound === "some" ? AUDIO_AAC_BITRATE : 0)) * secondsOf(length) / 8e6));
}

function stayAwake(signal: AbortSignal) {
  let lock: WakeLockSentinel | undefined;
  async function request() {
    if (document.hidden || !navigator.wakeLock || (lock && !lock.released)) return;
    try {
      const next = await navigator.wakeLock.request("screen");
      if (signal.aborted || (lock && !lock.released)) await next.release();
      else lock = next;
    } catch { /* The device may be saving power. */ }
  }
  document.addEventListener("visibilitychange", request, { signal });
  signal.onabort = () => void lock?.release();
  void request();
}

export function saveSheet(film: Film, edit: PhoneEdit, parts: Segment[], saved: () => void) {
  if (document.querySelector("#save[open]")) return;
  const text = words.save;
  const { dialog, body, close } = sheet("save", text.heading);
  const cancel = button(text.cancel, close);
  const segments = joinedSegments(parts), length = timelineLength(segments);
  const view = viewOf(film.width, film.height, edit.shape, edit.centre);
  function display(...children: HTMLElement[]) {
    body.replaceChildren(...children);
    body.querySelector<HTMLElement>(":checked, button")?.focus();
  }
  function failed(error: unknown) {
    if (!dialog.open) return;
    const problem = error instanceof SaveFailed ? error.problem : "cannotSave";
    console.error("phone-save", problem);
    display(element("p", {}, text.problems[problem]), button(text.again, choose, "primary"), cancel);
  }
  function result(file: File, stored: boolean) {
    if (stored) saved();
    function cannotShare() {
      if (dialog.open) display(element("p", { role: "status" }, text.cannotShare), button(text.done, close));
    }
    const send = button(stored ? text.share : text.put, async () => {
      send.disabled = true;
      try {
        if (await share({ files: [file] }) || !dialog.open) return;
        if (stored) return cannotShare();
        if (await save(file) && dialog.open) result(file, true);
      } catch { if (stored) cannotShare(); else failed(null); }
      finally { send.disabled = false; }
    }, "primary");
    display(element("p", { role: "status" }, stored ? (phone === "android" ? text.savedInDownloads : text.saved) : text.ready), send, button(text.done, close));
  }
  async function start(size: SaveSize) {
    const controller = new AbortController(), { signal } = controller;
    const bar = element("progress", { max: 100 });
    const status = element("p", { role: "status" });
    function progress(fraction: number) {
      bar.value = Math.round(fraction * 100);
      status.textContent = bar.ariaLabel = text.saving(bar.value);
    }
    const stop = button(text.stop, () => { stop.disabled = true; controller.abort(); });
    dialog.setAttribute("closedby", "none");
    dialog.oncancel = event => event.preventDefault();
    document.addEventListener("phone-back", event => event.preventDefault(), { signal }); // a phone's own Back closes a sheet too
    display(status, bar, element("p", {}, text.keepOpen), stop);
    progress(0);
    stayAwake(signal);
    try {
      const file = await saveFilm({ film, segments, view, size, name: editedName(film.file.name) }, { signal, progress });
      if (signal.aborted || !dialog.open) return close();
      stop.disabled = true;
      const stored = await save(file);
      if (dialog.open) result(file, stored);
    } catch (error) {
      if (signal.aborted) close();
      else failed(error);
    } finally {
      controller.abort();
      dialog.removeAttribute("closedby");
      dialog.oncancel = null;
    }
  }
  async function choose() {
    display(cancel);
    try {
      const sizes = await saveSizes(film, edit.shape);
      if (!dialog.open) return;
      if (!sizes.length) return failed(null);
      let selected = sizes.find(size => size.name === "1080p") ?? sizes.at(-1)!;
      const options = element("fieldset", {}, element("legend", {}, text.size));
      for (const size of sizes) {
        const radio = element("input", { type: "radio", name: "size", checked: selected === size, onchange: () => { selected = size; } });
        options.append(element("label", {}, radio, element("span", {}, element("strong", {}, size.name),
          " ", text.about(megabytes(size.bitrate, film.sound, length)), element("small", {}, text.sizes[size.name]))));
      }
      display(options, button(text.start, () => start(selected), "primary"), cancel);
    } catch (error) { failed(error); }
  }
  dialog.showModal();
  void choose();
}
