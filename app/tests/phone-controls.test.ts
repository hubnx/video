import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { hasChanges, untouched } from "../phone/edit.ts";
import { editor } from "../phone/editor.ts";
import type { Film } from "../phone/film.ts";
import * as storage from "../phone/kept-film.ts";
import * as sound from "../phone/levels.ts";
import * as encoder from "../phone/save-film.ts";
import { saveSheet } from "../phone/save-sheet.ts";
import * as shell from "../phone/shell.ts";
import { words } from "../phone/words.ts";
import { flicksOf as s } from "../src/shared/time.ts";
import { FakeElement, type FakeNode, findElements } from "./helpers/fake-dom.ts";

vi.mock("../phone/strip.ts", () => ({ strip: () => ({ set() {}, move() {}, close() {} }) }));
const film = { file: new File([], "film"), width: 1280, height: 720, frameRate: 25, length: s(600), sound: "some" } as const;
class Control extends FakeElement {
  open = false;
  click = vi.fn();
  style = { setProperty() {} };
  showModal() { this.open = true; }
  close() { this.open = false; this.remove(); }
  querySelector() { return null; }
  prepend() {}
  pause() {}
  load() {}
  get childElementCount() { return this.childNodes.length; }
  append(...nodes: (FakeNode | string)[]) {
    super.append(...nodes);
    for (const node of nodes) this.textContent += node instanceof FakeElement ? node.textContent : String(node);
  }
  replaceChildren(...nodes: FakeNode[]) { super.replaceChildren(); this.textContent = ""; this.append(...nodes); }
}
let body: Control;
const button = (label: string) => body.querySelectorAll("button").find(item => item.textContent === label)!;
beforeEach(() => {
  body = new Control("body");
  vi.useFakeTimers();
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  const app = new Control("main");
  body.append(app);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { body, documentElement: { dataset: {} }, querySelector: (key: string) => key === "#app" ? app : null,
    createElement: (tag: string) => new Control(tag), createElementNS: (_: string, tag: string) => new Control(tag) }));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const unfinished = { file: film.file, edit: { ...untouched(), splits: [s(1)] } };

async function start(kept = Promise.resolve(unfinished)) {
  vi.resetModules();
  const store = await import("../phone/kept-film.ts");
  vi.spyOn(store, "keptFilm").mockReturnValue(kept);
  const keep = vi.spyOn(store, "keepFilm").mockResolvedValue(false);
  const opened = vi.spyOn(await import("../phone/shell.ts"), "onOpened");
  const open = vi.spyOn(await import("../phone/film.ts"), "openFilm");
  await import("../phone/main.ts");
  return { incoming: opened.mock.calls[0]![0], open, keep };
}

it("asks before choosing over an unfinished film on the start screen", async () => {
  await start();
  const chooser = body.querySelectorAll("input")[0] as Control;
  button(words.start.choose).onclick!();
  expect(chooser.click).not.toHaveBeenCalled();
  button(words.another.yes).onclick!();
  expect(chooser.click).toHaveBeenCalledOnce();
});

it("only replaces a kept edit with the latest incoming video after confirmation", async () => {
  const { incoming, open, keep } = await start();
  const first = Promise.withResolvers<File>(), next = new File([], "next");
  open.mockImplementation(async file => ({ ...film, file, sound: "none" }));
  incoming(first.promise);
  incoming(Promise.resolve(next));
  first.resolve(new File([], "first"));
  await vi.advanceTimersByTimeAsync(0);
  expect(keep).not.toHaveBeenCalled();
  button(words.another.yes).onclick!();
  await vi.advanceTimersByTimeAsync(0);
  expect(keep).toHaveBeenCalledOnce();
  expect(keep.mock.calls[0]![0]).toBe(next);
});

it("finishes startup when the user declines an incoming video", async () => {
  const kept = Promise.withResolvers<typeof unfinished>();
  const { incoming, open } = await start(kept.promise);
  incoming(Promise.resolve(new File([], "incoming")));
  await vi.advanceTimersByTimeAsync(0);
  expect(open).not.toHaveBeenCalled();
  kept.resolve(unfinished);
  await vi.advanceTimersByTimeAsync(0);
  button(words.another.no).onclick!();
  expect(button(words.start.choose).disabled).toBe(false);
  expect(button(words.start.carryOn)).toBeDefined();
  expect(open).not.toHaveBeenCalled();
});

it("keeps opening the unfinished film when an incoming video is declined", async () => {
  const { incoming, open } = await start();
  const opening = Promise.withResolvers<Film>();
  open.mockReturnValue(opening.promise);
  button(words.start.carryOn).onclick!();
  incoming(Promise.resolve(new File([], "incoming")));
  await vi.advanceTimersByTimeAsync(0);
  opening.resolve({ ...film, sound: "none" });
  await vi.advanceTimersByTimeAsync(0);
  button(words.another.no).onclick!();
  expect(open).toHaveBeenCalledOnce();
  expect(button(words.save.open)).toBeDefined();
});

it.each([["android", true], ["ios", false], [null, false]] as const)("on %s keeps the phone's own play arrow off a film without a picture yet: %s", async (phone, clear) => {
  vi.resetModules();
  vi.doMock("../phone/shell.ts", () => ({ phone }));
  const { picture } = await import("../phone/picture.ts");
  vi.doUnmock("../phone/shell.ts");
  const { videos } = picture(film, untouched, vi.fn(), vi.fn());
  expect(videos.map(video => String(video.poster).startsWith("data:image/gif;base64,"))).toEqual([clear, clear]);
});

it("announces unreadable sound again when asked to cut pauses", async () => {
  const screen = editor(document.body, { ...film, sound: "unreadable" }, untouched(), vi.fn());
  vi.advanceTimersByTime(6000);
  await button(words.tools.pauses).onclick!();
  expect(body.querySelectorAll("span").map(item => item.textContent)).toContain(words.soundUnreadable);
  screen.close();
});

it("shows a failed copy warning after announcing the pause cut", async () => {
  vi.spyOn(storage, "keepFilm").mockResolvedValue(false);
  vi.spyOn(storage, "keepEdit").mockResolvedValue();
  const levels = Promise.withResolvers<Float32Array>();
  vi.spyOn(sound, "levelsOf").mockReturnValue(levels.promise);
  const screen = editor(document.body, film, undefined, vi.fn());
  const listening = button(words.tools.pauses).onclick!();
  await vi.advanceTimersByTimeAsync(0);
  levels.resolve(new Float32Array(500).fill(-10).fill(-90, 50, 150));
  await listening;
  const status = findElements(body, item => "role" in item && item.role === "status")[0]!;
  expect(status.textContent).toContain(words.pauses.cut(1, "1.5 sec"));
  vi.advanceTimersByTime(6000);
  expect(status.textContent).toBe(words.notKept);
  screen.close();
});

it("steps one frame per arrow even on a ten minute film", () => {
  const screen = editor(document.body, { ...film, sound: "none" }, untouched(), vi.fn());
  const slider = body.querySelectorAll("input")[0] as unknown as HTMLInputElement;
  for (const [key, time] of [["ArrowRight", .04], ["ArrowUp", .08], ["ArrowLeft", .04], ["ArrowDown", 0]] as const) {
    const preventDefault = vi.fn();
    slider.onkeydown?.({ key, preventDefault } as unknown as KeyboardEvent);
    expect(slider.valueAsNumber).toBe(time);
    expect(preventDefault).toHaveBeenCalled();
  }
  screen.close();
});

function saving() {
  vi.spyOn(encoder, "saveSizes").mockResolvedValue([{ name: "720p", bitrate: 1e6, width: 1280, height: 720 }]);
  vi.spyOn(encoder, "saveFilm").mockResolvedValue(film.file);
  return vi.spyOn(shell, "save").mockResolvedValue(true);
}

it("keeps saved cuts for resuming without warning until the next change", async () => {
  saving();
  const keep = vi.spyOn(storage, "keepEdit").mockResolvedValue();
  const screen = editor(document.body, { ...film, sound: "none" }, unfinished.edit, vi.fn());
  button(words.save.open).onclick!();
  await vi.advanceTimersByTimeAsync(0);
  await button(words.save.start).onclick!();
  expect(keep).toHaveBeenCalledOnce();
  const saved = keep.mock.lastCall![0];
  expect(saved.splits).toEqual(unfinished.edit.splits);
  expect(hasChanges(saved)).toBe(false);
  screen.close();
  const resumed = editor(document.body, { ...film, sound: "none" }, saved, vi.fn());
  expect(resumed.dirty).toBe(false);
  button(words.tools.deletePiece).onclick!();
  expect(hasChanges(keep.mock.lastCall![0])).toBe(true);
  resumed.close();
});

it.each(["unavailable", "rejected"])("does not save a second copy when Share is %s", async problem => {
  const save = saving();
  const share = vi.spyOn(shell, "share").mockResolvedValue(false);
  if (problem === "rejected") share.mockRejectedValue(new Error());
  saveSheet(film, untouched(), [{ clipId: "film", from: s(0), to: film.length }], vi.fn());
  await vi.advanceTimersByTimeAsync(0);
  await button(words.save.start).onclick!();
  await button(words.save.share).onclick!();
  expect(save).toHaveBeenCalledTimes(1);
  expect(body.querySelectorAll("p").map(item => item.textContent)).toContain(words.save.cannotShare);
});
