import { element } from "../src/dom.ts";
import { History } from "../src/edit/history.ts";
import { segments, timelineLength } from "../src/edit/timeline.ts";
import { flicksOf, frameStart, secondsOf, type Flicks } from "../src/shared/time.ts";
import { hasChanges, lineAt, pauses, placeOf, TOOLS, untouched, type Change, type PhoneEdit } from "./edit.ts";
import type { Film } from "./film.ts";
import { icon } from "./icons.ts";
import { keepEdit, keepFilm } from "./kept-film.ts";
import { levelsOf } from "./levels.ts";
import { picture } from "./picture.ts";
import { player } from "./player.ts";
import { saveSheet } from "./save-sheet.ts";
import { SHAPES } from "./shape.ts";
import { button } from "./sheet.ts";
import { strip } from "./strip.ts";
import { words } from "./words.ts";

function clock(time: Flicks) {
  const seconds = Math.floor(secondsOf(time));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export function editor(root: HTMLElement, film: Film, resume: PhoneEdit | undefined, menu: () => void) {
  const history = new History(resume ?? untouched());
  const controller = new AbortController(), { signal } = controller;
  const levels = film.sound === "some" ? levelsOf(film, signal).catch(() => {
    if (!signal.aborted) console.error("phone-levels");
    return null;
  }) : null;
  let parts = segments(history.state, "film", film.length), length = timelineLength(parts);
  let dirty = hasChanges(resume);
  let timer: number, request = 0;
  let pendingWarning = false;
  const status = element("div", { role: "status" });
  const image = picture(film, () => history.state, () => playback.pause(), recipe => change(words.tools.shape, recipe));
  const playback = player(film, image.videos, update, () => { interrupt(); announce(words.refused.cannotPlay); });
  const line = () => lineAt(parts, playback.moment, film.frameRate);
  const reel = strip(film, playback.pause, at => playback.show(at));
  const slider = element("input", { type: "range", min: "0", step: "any", ariaLabel: words.player.place,
    onpointerdown: playback.pause, oninput: () => playback.show(flicksOf(slider.valueAsNumber)) });
  slider.onkeydown = event => {
    const step = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    playback.pause();
    playback.show(Math.max(0, Math.min(length, playback.moment + step * frameStart(1, film.frameRate))) as Flicks);
  };
  const time = element("span");
  const play = button("", () => playback.playing ? playback.pause() : playback.play());
  const undo = button("", () => change(words.undo, "undo"));
  const redo = button("", () => change(words.redo, "redo"));
  const more = button("", () => { interrupt(); menu(); });
  for (const [control, name, label] of [[undo, "undo", words.undo], [redo, "redo", words.redo], [more, "menu", words.menu.open]] as const) {
    control.ariaLabel = label;
    control.append(icon(name));
  }
  const save = button(words.save.open, () => {
    interrupt();
    saveSheet(film, history.state, parts, () => { dirty = false; persist(); });
  }, "primary");

  function announce(message: string, action?: HTMLButtonElement) {
    window.clearTimeout(timer);
    status.replaceChildren(element("span", {}, message));
    if (action) status.append(action);
    if (message !== words.pauses.listening) timer = window.setTimeout(() => {
      if (message === words.notKept) pendingWarning = false;
      if (status.contains(document.activeElement)) play.focus();
      status.replaceChildren();
      if (pendingWarning) warn();
    }, 6000);
  }

  function interrupt() {
    playback.pause();
    request++;
    listen.disabled = false;
    if (status.textContent === words.pauses.listening) {
      status.replaceChildren();
      if (pendingWarning) warn();
    }
  }

  async function cutPauses() {
    interrupt();
    const id = request;
    if (document.activeElement === listen) play.focus();
    listen.disabled = true;
    announce(words.pauses.listening);
    const answer = await levels;
    if (signal.aborted || id !== request) return;
    listen.disabled = false;
    if (!answer && film.sound !== "none") return announce(words.soundUnreadable);
    const proposal = pauses(history.state, length, answer);
    if (typeof proposal === "string") return announce(words.pauses[proposal]);
    change(words.pauses.cut(proposal.count, savedSeconds.format(secondsOf(proposal.saved))), proposal.change);
  }

  function tool(name: keyof typeof words.tools, press: () => void) {
    const control = button(words.tools[name], press);
    control.prepend(icon(name));
    return control;
  }
  const trims = TOOLS.map(name => tool(name, () => { playback.pause(); change(words.tools[name], line().tools[name]); }));
  const listen = tool("pauses", cutPauses);
  const savedSeconds = new Intl.NumberFormat("en", { style: "unit", unit: "second", maximumFractionDigits: 2 });
  const shape = tool("shape", () => {
    interrupt();
    shapesRow.inert = false;
    trimsRow.inert = true;
    choices.find(item => item.ariaPressed === "true")?.focus();
  });
  const trimsRow = element("div", { className: "tools" }, ...trims, listen, shape);
  const choices = SHAPES.map(name => {
    const option = button(words.shape.names[name], () => change(words.shape.names[name], edit => { edit.shape = name; }));
    option.append(element("span", {}, words.shape.uses[name]));
    return option;
  });
  const shapesRow = element("div", { className: "tools shapes", inert: true, role: "group", ariaLabel: words.shape.heading },
    ...choices, button(words.shape.done, () => { shapesRow.inert = true; trimsRow.inert = false; shape.focus(); }));

  function update() {
    const now = playback.moment, name = playback.playing ? "pause" : "play";
    if (play.ariaLabel !== words.player[name]) {
      play.ariaLabel = words.player[name];
      play.replaceChildren(icon(name));
    }
    const here = line();
    trims.forEach((button, i) => { button.disabled = !here.tools[TOOLS[i]!]; });
    slider.valueAsNumber = secondsOf(now);
    const elapsed = clock(now), label = words.player.time(elapsed, clock(length));
    if (slider.ariaValueText !== elapsed) slider.ariaValueText = elapsed;
    if (time.textContent !== label) time.textContent = label;
    reel.move(now, here.index);
  }

  function refresh(at: Flicks) {
    undo.disabled = !history.canUndo;
    redo.disabled = !history.canRedo;
    choices.forEach((item, i) => { item.ariaPressed = String(SHAPES[i] === history.state.shape); });
    image.render();
    slider.max = String(secondsOf(length));
    reel.set(parts);
    playback.show(at, parts);
  }

  function warn() {
    pendingWarning = true;
    if (!status.childElementCount) announce(words.notKept);
  }

  function persist() {
    const edit = history.state;
    void keepEdit({ ...edit, saved: !dirty }).catch(() => { if (!signal.aborted && edit === history.state) warn(); });
  }

  function change(message: string, recipe: Change | "undo" | "redo" | null) {
    if (!recipe) return;
    interrupt();
    const before = history.state, source = line().time;
    const next = typeof recipe === "string" ? history[recipe]() : history.change(recipe);
    if (before === next) return;
    dirty = true;
    parts = segments(next, "film", film.length);
    length = timelineLength(parts);
    persist();
    const focus = document.activeElement;
    refresh(placeOf(parts, source));
    announce(message, recipe === "undo" ? button(words.redo, () => redo.click()) : button(words.undo, () => undo.click()));
    if (focus && (!focus.isConnected || focus.matches(":disabled"))) play.focus();
  }

  root.replaceChildren(element("section", { className: "editor" },
    element("header", {}, element("strong", {}, words.app), save, more),
    element("div", { className: "stage" }, image.frame, element("div", { className: "messages" }, status, image.hint)),
    element("div", { className: "controls" },
      element("div", { className: "transport" }, time, play, undo, redo), slider,
      element("div", { className: "rail" }, reel.box), element("div", { className: "rows" }, trimsRow, shapesRow))));
  refresh(flicksOf(0));
  play.focus();
  if (film.sound === "unreadable") announce(words.soundUnreadable);
  if (!resume) void keepFilm(film.file, signal).catch(() => false).then(kept => {
    if (signal.aborted) return;
    if (kept) persist();
    else warn();
  });
  return {
    get dirty() { return dirty; },
    interrupt,
    close() {
      controller.abort();
      window.clearTimeout(timer);
      playback.close();
      reel.close();
    },
  };
}
