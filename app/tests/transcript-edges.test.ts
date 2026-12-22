/**
 * The four small transcript edges (docs/plan.md › Debt; docs/design/1.2-edit-by-transcript.md › Gate 3):
 * 1. A double-click on a pause pill or possible "um" toggles it once, never back on the second click, and selects a word.
 * 2. Shift-click on a pause pill extends the selection across the pill instead of toggling it (including before word 0).
 * 3. Clicking a struck pause pill or "um" covered by a timeline-deleted piece leaves that piece intact, with no empty
 *    undo step and a clear hint, while silence and word cuts still come back.
 * 4. Cutting a zero-length word between touching neighbours returns "no-time-to-cut" with its own clear message.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { emptyEdit } from "../src/edit/timeline.ts";
import type { Cut, Stretch } from "../src/shared/cuts.ts";
import { DEFAULT_CHOICES } from "../src/shared/project.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";
import type { Word } from "../src/shared/transcript.ts";
import { extendToPause, pauseSelected, select, selectedRange, shouldToggleMark, START, type WordCursor } from "../src/transcript-selection.ts";
import { transcriptView } from "../src/transcript-view.ts";
import { words as wordsShown } from "../src/words.ts";
import { FakeWordEditing, wordsOf } from "./fake-word-editing.ts";
import { soundOf, word } from "./helpers/sound.ts";

function editorOf(words: Word[], length: number, saved = emptyEdit()): ClipEditor {
  const made = new ClipEditor("c", flicksOf(length), { edit: saved, choices: DEFAULT_CHOICES });
  made.setHeard(words, soundOf(words, length));
  return made;
}

/** Minimal DOM node for driving transcriptView's real listeners and attributes without a browser. */
class FakeNode {
  parent: FakeElement | null = null;
  remove(): void {
    if (!this.parent) return;
    const index = this.parent.childNodes.indexOf(this);
    if (index >= 0) this.parent.childNodes.splice(index, 1);
    this.parent = null;
  }
}

/** What was brought into view, in order. */
const scrolledTo: FakeElement[] = [];

class FakeElement extends FakeNode {
  readonly tagName: string;
  readonly childNodes: FakeNode[] = [];
  readonly dataset: Record<string, string> = {};
  readonly attributes = new Map<string, string>();
  readonly listeners = new Map<string, ((event: Record<string, unknown>) => void)[]>();
  private readonly classes = new Set<string>();
  id = "";
  title = "";
  hidden = false;
  tabIndex = -1;
  textContent = "";
  type = "";
  placeholder = "";
  value = "";
  onclick: (() => void) | null = null;

  constructor(tagName: string) {
    super();
    this.tagName = tagName.toLowerCase();
  }

  get className(): string {
    return [...this.classes].join(" ");
  }

  set className(value: string) {
    this.classes.clear();
    for (const part of value.split(/\s+/).filter(Boolean)) this.classes.add(part);
  }

  readonly classList = {
    add: (...names: string[]) => names.forEach((name) => this.classes.add(name)),
    remove: (...names: string[]) => names.forEach((name) => this.classes.delete(name)),
    toggle: (name: string, force?: boolean) => {
      const on = force ?? !this.classes.has(name);
      if (on) this.classes.add(name);
      else this.classes.delete(name);
      return on;
    },
    contains: (name: string) => this.classes.has(name),
  };

  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }

  removeAttribute(name: string): void {
    if (name === "title") this.title = "";
    this.attributes.delete(name);
  }

  append(...children: (FakeNode | string)[]): void {
    for (const child of children) {
      const node = typeof child === "string" ? new FakeNode() : child;
      node.remove();
      node.parent = this;
      this.childNodes.push(node);
    }
  }

  before(...nodes: (FakeNode | string)[]): void {
    if (!this.parent) return;
    const at = this.parent.childNodes.indexOf(this);
    if (at < 0) return;
    const inserted = nodes.map((each) => {
      const node = typeof each === "string" ? new FakeNode() : each;
      node.remove();
      node.parent = this.parent;
      return node;
    });
    this.parent.childNodes.splice(at, 0, ...inserted);
  }

  replaceChildren(): void {
    for (const child of this.childNodes) child.parent = null;
    this.childNodes.length = 0;
  }

  contains(other: FakeNode | null): boolean {
    for (let current = other; current; current = current.parent) if (current === this) return true;
    return false;
  }

  closest(selector: string): FakeElement | null {
    const parts = selector.split(",").map((part) => part.trim());
    for (let current: FakeElement | null = this; current; current = current.parent) {
      if (parts.some((part) => (part.startsWith(".") ? current.classList.contains(part.slice(1)) : current.tagName === part))) return current;
    }
    return null;
  }

  addEventListener(type: string, listener: (event: Record<string, unknown>) => void): void {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }

  focus(): void {}
  select(): void {}
  setCustomValidity(): void {}
  reportValidity(): void {}
  setPointerCapture(): void {}
  scrollIntoView(): void {
    scrolledTo.push(this);
  }
  querySelectorAll(tagName: string): FakeElement[] {
    return findElements(this, (each) => each.tagName === tagName);
  }
}

function dispatch(target: FakeElement, type: string, init: Record<string, unknown> = {}): void {
  const event = { type, target, preventDefault() {}, stopPropagation() {}, ...init };
  for (let current: FakeElement | null = target; current; current = current.parent) {
    for (const listener of current.listeners.get(type) ?? []) listener(event);
  }
}

/** Dispatches the Chromium pointerdown → mousedown → pointerup click sequence on `target`. */
function mouseClick(target: FakeElement, { detail = 1, shiftKey = false } = {}): void {
  // Chromium delivers detail: 0 on pointerdown and the click count on the matching mousedown.
  dispatch(target, "pointerdown", { button: 0, detail: 0, shiftKey, pointerId: 1 });
  dispatch(target, "mousedown", { button: 0, detail, shiftKey });
  dispatch(target, "pointerup", { button: 0, pointerId: 1 });
}

function findElements(root: FakeElement, predicate: (each: FakeElement) => boolean): FakeElement[] {
  const found: FakeElement[] = [];
  const walk = (node: FakeElement) => {
    if (predicate(node)) found.push(node);
    for (const child of node.childNodes) if (child instanceof FakeElement) walk(child);
  };
  walk(root);
  return found;
}

function mountView(editor: ClipEditor) {
  vi.stubGlobal("document", {
    createElement: (tag: string) => new FakeElement(tag),
    createTextNode: () => new FakeNode(),
    querySelector: () => null, // nothing is being pressed
  });
  vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
    callback();
    return 0;
  });
  const cutMarks: Cut[] = [];
  const view = transcriptView(editor, editor, {
    seek: () => {},
    playOrPause: () => {},
    cutMark: (cut) => {
      cutMarks.push(cut);
      editor.toggle(cut);
    },
    hearCut: () => {},
    selectionChanged: () => {},
  });
  view.render();
  const root = view.element as unknown as FakeElement;
  return {
    view,
    cutMarks,
    bar: findElements(root, (each) => each.classList.contains("selection-bar"))[0]!,
    findInput: findElements(root, (each) => each.classList.contains("find-input"))[0]!,
    correction: findElements(root, (each) => each.classList.contains("word-correction"))[0]!,
    pills: () => findElements(root, (each) => each.classList.contains("pause")),
    words: () => findElements(root, (each) => each.classList.contains("word")),
  };
}

/** An English talk with a possible "um" at index 20 and a two-second pause after word 30. */
function englishTalk(): Word[] {
  const texts = "so today we are going to look at the way that this works and what you can do with it in the app".split(" ");
  const words: Word[] = [];
  let at = 0.5;
  for (let index = 0; index < 40; index++) {
    words.push(word(texts[index % texts.length]!, at, at + 0.3));
    at += 0.4;
    if (index === 19) {
      words.push(word("um", at - 0.1, at - 0.02));
      at += 0.5;
    }
    if (index === 30) at += 2;
  }
  return words;
}
const UM = 20;
const TALK_SECONDS = 22;

afterEach(() => vi.unstubAllGlobals());

describe("correcting words in the transcript", () => {
  it("keeps a cut um struck and out of captions once it's corrected, and the bar's Put back brings the word back", () => {
    const editor = editorOf(englishTalk(), TALK_SECONDS);
    editor.setHideFillers(false);
    const { view, words, bar } = mountView(editor);
    editor.onChange(view.render);
    mouseClick(words()[UM]!);
    expect(editor.wordStates()[UM]).toBe("cut");
    editor.fixWord(UM, "hum");

    const hum = words()[UM]!;
    expect(hum.textContent).toBe("hum");
    expect(hum.classList.contains("removed")).toBe(true);
    expect(hum.classList.contains("filler")).toBe(false); // no longer a possible um: a click selects it, as any cut word
    expect(editor.wordStates()[UM]).toBe("cut");
    expect(editor.captionWords).not.toContain(editor.words[UM]);
    expect(editor.cutsCovering(UM, UM)).toEqual(editor.edit.removed);
    mouseClick(hum);
    expect(hum.getAttribute("aria-selected")).toBe("true");
    findElements(bar, (each) => each.textContent === wordsShown.transcript.putBackWords)[0]!.onclick!();
    expect(editor.edit.removed).toEqual([]);
    expect(editor.captionWords[UM]!.text).toBe("hum");
  });

  it("keeps what was typed when another word is clicked, stays open while only the window is left, and forgets it on Esc", () => {
    const editor = editorOf(englishTalk(), TALK_SECONDS);
    const { view, words, bar, correction } = mountView(editor);
    editor.onChange(view.render);
    const heard = editor.words.map((each) => each.text);
    const shown = () => words().map((each) => each.textContent);
    const type = (index: number, text: string) => {
      mouseClick(words()[index]!, { detail: 2 });
      findElements(bar, (each) => each.textContent === wordsShown.transcript.correct)[0]!.onclick!();
      expect(correction.value).toBe(heard[index]);
      correction.value = text;
    };

    type(3, "our");
    vi.stubGlobal("document", { ...document, activeElement: correction });
    dispatch(correction, "blur");
    expect(correction.hidden).toBe(false);
    vi.stubGlobal("document", { ...document, activeElement: null });
    mouseClick(words()[5]!); // moves the caret, then the focus
    dispatch(correction, "blur");
    expect(correction.hidden).toBe(true);
    expect(shown()).toEqual(heard.with(3, "our"));
    editor.undo();
    expect(shown()).toEqual(heard);

    type(3, "our");
    dispatch(correction, "keydown", { key: "Escape" });
    dispatch(correction, "blur");
    expect(correction.hidden).toBe(true);
    expect(shown()).toEqual(heard);
    expect(editor.canUndo).toBe(false);
  });

  it("corrects the same word when the finished transcript arrives while it's being typed, and closes if that word is gone", () => {
    const editor = new ClipEditor("c", flicksOf(5), null);
    editor.setHeard(wordsOf("go", "nao"), null);
    const { view, words, bar, correction } = mountView(editor);
    editor.onChange(view.render);
    const correct = (index: number) => {
      mouseClick(words()[index]!, { detail: 2 });
      findElements(bar, (each) => each.textContent === wordsShown.transcript.correct)[0]!.onclick!();
    };
    correct(1);
    correction.value = "now";
    editor.setHeard([word("oh", 0, 0), ...wordsOf("go", "nao", "again")], null);
    expect(correction.hidden).toBe(false);
    dispatch(correction, "keydown", { key: "Enter" });
    expect(editor.words.map((each) => each.text)).toEqual(["oh", "go", "now", "again"]);

    correct(3);
    editor.setHeard(wordsOf("go", "nao", "a", "gain"), null);
    expect(correction.hidden).toBe(true);
    expect(editor.words.map((each) => each.text)).toEqual(["go", "now", "a", "gain"]);
  });

  it("marks the um itself when the word before it starts at the same moment", () => {
    const talk = englishTalk();
    talk[UM - 1] = { ...talk[UM - 1]!, start: talk[UM]!.start };
    const { words } = mountView(editorOf(talk, TALK_SECONDS));
    expect(words().flatMap((each, index) => (each.classList.contains("filler") ? [index] : []))).toEqual([UM]);
  });

  it("stays on Find's match through corrections and new words, by its time, and goes on to the next when it stops matching, never moving the selection", () => {
    const editor = new ClipEditor("c", flicksOf(5), null);
    editor.setHeard(wordsOf("go", "now", "go"), null);
    const { view, words, findInput } = mountView(editor);
    editor.onChange(view.render);
    const checkMatch = (index: number, selected = index) => {
      expect(words().flatMap((span, at) => (span.classList.contains("found-current") ? [at] : []))).toEqual([index]);
      expect(words().flatMap((span, at) => (span.getAttribute("aria-selected") === "true" ? [at] : []))).toEqual([selected]);
    };
    view.openFind();
    findInput.value = "go";
    dispatch(findInput, "input");
    dispatch(findInput, "keydown", { key: "Enter" });
    dispatch(findInput, "keydown", { key: "Enter" });
    checkMatch(2);

    scrolledTo.length = 0;
    editor.fixWord(1, "soon");
    checkMatch(2);
    editor.setHeard(wordsOf("go", "now", "go", "again", "go"), null);
    checkMatch(2);
    editor.fixWord(1, "going"); // An earlier match changes the count, but the same word stays current.
    checkMatch(2);
    editor.setHeard([word("go", 0, 0), ...wordsOf("go", "now", "go", "again", "go")], null); // and here its place in the list too
    checkMatch(3);
    editor.fixWord(3, "stop");
    checkMatch(5, 3);
    expect(scrolledTo).toEqual([]);
    dispatch(findInput, "keydown", { key: "Enter" });
    checkMatch(5);
    expect(scrolledTo).not.toEqual([]);
  });

  it.each(["pointerup", "pointercancel"])("saves what was typed only at the %s of the press that left the field, so nothing moves from under the mouse", (end) => {
    const editor = editorOf(englishTalk(), TALK_SECONDS);
    const { view, words, bar, correction } = mountView(editor);
    editor.onChange(view.render);
    const page = new EventTarget();
    let pressed = false;
    vi.stubGlobal("document", { ...document, activeElement: null, addEventListener: page.addEventListener.bind(page),
      querySelector: (selector: string) => (selector === ":active" && pressed ? {} : null) });
    const shown = () => [correction.hidden, words()[3]!.textContent];
    const type = (text: string) => {
      mouseClick(words()[3]!, { detail: 2 });
      findElements(bar, (each) => each.textContent === wordsShown.transcript.correct)[0]!.onclick!();
      correction.value = text;
    };

    type("our");
    pressed = true;
    dispatch(correction, "blur");
    expect(shown()).toEqual([false, editor.words[3]!.text]);
    page.dispatchEvent(new Event(end));
    expect(shown()).toEqual([true, "our"]);

    pressed = false;
    type("their");
    for (const later of ["pointerup", "pointercancel"]) page.dispatchEvent(new Event(later)); // another press, which left nothing
    expect(shown()).toEqual([false, "our"]);
    dispatch(correction, "blur"); // left by a key
    expect(shown()).toEqual([true, "their"]);
  });

  it("cuts the word that was corrected when Cut is pressed while it's being typed, though Find has gone on to its next match", () => {
    const editor = editorOf(wordsOf("go", "now", "go"), 5);
    const { view, bar, correction, findInput } = mountView(editor);
    editor.onChange(view.render);
    const press = (name: string) => findElements(bar, (each) => each.textContent === name)[0]!.onclick!();
    view.openFind();
    findInput.value = "go";
    dispatch(findInput, "input");
    dispatch(findInput, "keydown", { key: "Enter" }); // selects the first
    press(wordsShown.transcript.correct);
    correction.value = "so";
    dispatch(correction, "blur"); // as the press on Cut takes the focus
    press(wordsShown.transcript.cutWords);
    expect(editor.words.map((each) => each.text)).toEqual(["so", "now", "go"]);
    expect(editor.wordStates()).toEqual(["cut", "kept", "kept"]);
  });
});

describe("double-click in the transcript", () => {
  const paused = [word("a", 0.5, 1), word("b", 1.2, 1.6), word("c", 3.6, 4), word("d", 4.2, 4.6)];

  it("toggles on the first click and ignores the second click of a double-click", () => {
    expect(shouldToggleMark(0)).toBe(true);
    expect(shouldToggleMark(1)).toBe(true);
    expect(shouldToggleMark(2)).toBe(false);
    expect(shouldToggleMark(3)).toBe(false);
  });

  it("toggles a pause pill once when pointerdown (detail 0) is followed by mousedown (detail 1 then 2)", () => {
    const made = editorOf(paused, 5);
    const { pills, cutMarks } = mountView(made);
    const pill = pills()[0]!;

    mouseClick(pill, { detail: 1 });
    expect(cutMarks).toHaveLength(1);
    expect(made.isCovered(made.silences[0]!)).toBe(true);

    mouseClick(pill, { detail: 2 });
    expect(cutMarks).toHaveLength(1);
    expect(made.isCovered(made.silences[0]!)).toBe(true);
    expect(made.edit.removed).toHaveLength(1);
  });

  it("toggles a possible um once on a double-click", () => {
    const made = editorOf(englishTalk(), TALK_SECONDS);
    const { words, cutMarks } = mountView(made);
    const umSpan = words()[UM]!;

    mouseClick(umSpan, { detail: 1 });
    expect(cutMarks).toHaveLength(1);
    expect(made.wordStates()[UM]).toBe("cut");

    mouseClick(umSpan, { detail: 2 });
    expect(cutMarks).toHaveLength(1);
    expect(made.wordStates()[UM]).toBe("cut");
    expect(made.edit.removed).toHaveLength(1);
    expect(umSpan.getAttribute("aria-selected")).toBe("true");
  });

  it("selects any other word, so the bar offers to cut or correct it; one click only moves there", () => {
    const { words, bar } = mountView(editorOf(englishTalk(), TALK_SECONDS));
    const word = words()[3]!;
    mouseClick(word, { detail: 1 });
    expect(word.getAttribute("aria-selected")).toBe("false");
    expect(bar.hidden).toBe(true);

    mouseClick(word, { detail: 2 });
    expect(words().filter((each) => each.getAttribute("aria-selected") === "true")).toEqual([word]);
    expect(bar.hidden).toBe(false);
    const offered = findElements(bar, (each) => each.tagName === "button" && !each.hidden).map((each) => each.textContent);
    expect(offered).toEqual([wordsShown.transcript.cutWords, wordsShown.transcript.correct]);
  });
});

describe("Shift-click on a pause pill", () => {
  const at = (caret: number): WordCursor => ({ caret, anchor: null, pause: null });
  const pause: Stretch = { start: flicksOf(2), end: flicksOf(3) };

  it("extends forwards across the pill so the pill lies inside the selected word range", () => {
    const next = extendToPause(at(1), 4, 8);
    expect(next).toEqual({ caret: 4, anchor: 1, pause: null });
    const range = selectedRange(next)!;
    expect(range).toEqual({ first: 1, last: 4 });
    expect(pauseSelected(4, range)).toBe(true);
  });

  it("extends backwards across the pill so the pill lies inside the selected word range", () => {
    const next = extendToPause(at(6), 4, 8);
    expect(next).toEqual({ caret: 3, anchor: 6, pause: null });
    const range = selectedRange(next)!;
    expect(range).toEqual({ first: 3, last: 6 });
    expect(pauseSelected(4, range)).toBe(true);
  });

  it("keeps the existing anchor when extending from an active selection", () => {
    expect(extendToPause(select(1, 2), 4, 8)).toEqual({ caret: 4, anchor: 1, pause: null });
    expect(extendToPause(select(6, 5), 4, 8)).toEqual({ caret: 3, anchor: 6, pause: null });
    expect(extendToPause(select(1, 6), 4, 8)).toEqual({ caret: 4, anchor: 1, pause: null });
  });

  it("handles a caret already on a pause pill and clamps at transcript bounds", () => {
    const onLaterPill: WordCursor = { caret: 6, anchor: null, pause };
    expect(extendToPause(onLaterPill, 4, 8)).toEqual({ caret: 3, anchor: 5, pause: null });
    expect(extendToPause(at(2), 0, 8)).toEqual({ caret: 0, anchor: 2, pause: null });
    expect(extendToPause(at(0), 0, 0)).toEqual(START);
  });

  it("selects a pause before the first word on Shift-click without toggling it", () => {
    const leadingPause = [word("first", 2.0, 2.4), word("second", 2.6, 3.0), word("third", 3.2, 3.6)];
    const made = editorOf(leadingPause, 4);
    expect(made.silences).toHaveLength(1);
    const { pills, words, cutMarks } = mountView(made);
    const firstPill = pills()[0]!;

    mouseClick(words()[2]!);
    mouseClick(firstPill, { shiftKey: true });

    expect(cutMarks).toEqual([]);
    expect(made.edit.removed).toEqual([]);
    expect(firstPill.getAttribute("aria-selected")).toBe("true");
    expect(words().map((span) => span.getAttribute("aria-selected"))).toEqual(["true", "true", "true"]);

    // Selecting only words after word 0 leaves the leading pause unselected.
    mouseClick(words()[1]!);
    mouseClick(words()[2]!, { shiftKey: true });
    expect(firstPill.getAttribute("aria-selected")).toBe("false");
  });
});

describe("clicking a struck pause pill or um covered by a timeline-deleted piece", () => {
  /** Two words, a two-second pause, two words: Clean up proposes one silence between words 1 and 2. */
  const paused = [word("a", 0.5, 1), word("b", 1.2, 1.6), word("c", 3.6, 4), word("d", 4.2, 4.6)];
  const length = 5;

  it("leaves a wider timeline-deleted piece intact and makes no undo step", () => {
    const made = editorOf(paused, length, {
      ...emptyEdit(),
      removed: [{ start: flicksOf(1), end: flicksOf(4.2), reason: "deleted" }],
    });
    const [pill] = made.silences;
    expect(made.isCovered(pill!)).toBe(true);
    const editBefore = made.edit;

    made.toggle(pill!);
    expect(made.edit).toBe(editBefore);
    expect(made.canUndo).toBe(false);
    expect(made.isCovered(pill!)).toBe(true);

    made.putBackStretch(pill!);
    expect(made.edit).toBe(editBefore);
    expect(made.canUndo).toBe(false);
  });

  it("still puts back a silence cut, a word cut, or a deleted stretch with the pill's own bounds", () => {
    const withSilence = editorOf(paused, length);
    withSilence.cutSilences();
    withSilence.toggle(withSilence.silences[0]!);
    expect(withSilence.edit.removed).toEqual([]);

    const withWords = editorOf(paused, length);
    withWords.cutWords(1, 2);
    withWords.toggle(withWords.silences[0]!);
    expect(withWords.edit.removed).toEqual([]);

    const exact = editorOf(paused, length);
    const pill = exact.silences[0]!;
    const withExactDelete = editorOf(paused, length, {
      ...emptyEdit(),
      removed: [{ start: pill.start, end: pill.end, reason: "deleted" }],
    });
    withExactDelete.toggle(pill);
    expect(withExactDelete.edit.removed).toEqual([]);
  });

  it("removes a silence cut under a wider timeline-deleted piece without restoring the deleted piece", () => {
    const pill = editorOf(paused, length).silences[0]!;
    const mixed = editorOf(paused, length, {
      ...emptyEdit(),
      removed: [
        { start: pill.start, end: pill.end, reason: "silence" },
        { start: flicksOf(1), end: flicksOf(4.2), reason: "deleted" },
      ],
    });
    mixed.putBackStretch(pill);
    expect(mixed.edit.removed).toEqual([{ start: flicksOf(1), end: flicksOf(4.2), reason: "deleted" }]);
    expect(mixed.canUndo).toBe(true);
  });

  it("explains why a protected pause pill can't be clicked back, and changes nothing on click", () => {
    const deletedOnly = editorOf(paused, length, {
      ...emptyEdit(),
      removed: [{ start: flicksOf(1), end: flicksOf(4.2), reason: "deleted" }],
    });
    const onChange = vi.fn();
    deletedOnly.onChange(onChange);
    const { pills } = mountView(deletedOnly);
    const pill = pills()[0]!;

    expect(pill.title).toBe(wordsShown.transcript.cutInDeletedPiece);
    expect(pill.title).not.toBe(wordsShown.transcript.putBack);

    const editBefore = deletedOnly.edit;
    mouseClick(pill);
    expect(deletedOnly.edit).toBe(editBefore);
    expect(deletedOnly.canUndo).toBe(false);
    expect(onChange).not.toHaveBeenCalled();

    // Even with a silence cut underneath a wider timeline deletion, the pill never promises "Click to put it back".
    const silence = deletedOnly.silences[0]!;
    const layered = editorOf(paused, length, {
      ...emptyEdit(),
      removed: [
        { start: silence.start, end: silence.end, reason: "silence" },
        { start: flicksOf(1), end: flicksOf(4.2), reason: "deleted" },
      ],
    });
    const layeredPill = mountView(layered).pills()[0]!;
    expect(layeredPill.title).toBe(wordsShown.transcript.cutInDeletedPiece);
    const layeredBefore = layered.edit;
    mouseClick(layeredPill);
    expect(layered.edit).toBe(layeredBefore);
    expect(layered.canUndo).toBe(false);
  });

  it("protects a struck um whose midpoint and only part of its proposed cut lie inside a timeline deletion", () => {
    const talk = englishTalk();
    const probe = editorOf(talk, TALK_SECONDS);
    const [filler] = probe.fillers;
    const partialEnd = Math.floor((filler!.cut.start + filler!.cut.end) / 2) as Flicks;
    const made = editorOf(talk, TALK_SECONDS, {
      ...emptyEdit(),
      removed: [{ start: flicksOf(5), end: partialEnd, reason: "deleted" }],
    });
    expect(made.wordStates()[UM]).toBe("cut");
    expect(made.isCovered(filler!.cut)).toBe(false);

    const onChange = vi.fn();
    made.onChange(onChange);
    const { words } = mountView(made);
    const umSpan = words()[UM]!;

    expect(umSpan.title).toBe(wordsShown.transcript.cutInDeletedPiece);
    expect(umSpan.title).not.toBe(wordsShown.transcript.putBack);

    const editBefore = made.edit;
    mouseClick(umSpan);
    expect(made.edit).toBe(editBefore);
    expect(made.canUndo).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(made.edit.removed).toEqual([{ start: flicksOf(5), end: partialEnd, reason: "deleted" }]);

    // Contrast: a word cut covering the same span still puts back when the struck "um" is clicked.
    const wordCut = editorOf(talk, TALK_SECONDS, {
      ...emptyEdit(),
      removed: [{ start: flicksOf(5), end: partialEnd, reason: "words" }],
    });
    const wordCutUm = mountView(wordCut).words()[UM]!;
    expect(wordCutUm.title).toBe(wordsShown.transcript.putBack);
    mouseClick(wordCutUm);
    expect(wordCut.edit.removed).toEqual([]);
  });

  it("records word cuts in FakeWordEditing as words so wider word cuts still put back", () => {
    const fake = new FakeWordEditing(wordsOf("one", "two", "three", "four"));
    fake.cutWords(0, 3);
    expect(fake.removed[0]!.reason).toBe("words");
    const inner: Stretch = { start: fake.words[1]!.start, end: fake.words[2]!.end };
    expect(fake.canPutBackStretch(inner)).toBe(true);
    fake.putBackStretch(inner);
    expect(fake.removed).toEqual([]);

    // A wider timeline deletion is still preserved by the fake, matching ClipEditor.
    fake.removed.push({ start: fake.words[0]!.start, end: fake.words[3]!.end, reason: "deleted" });
    expect(fake.canPutBackStretch(inner)).toBe(false);
    fake.putBackStretch(inner);
    expect(fake.removed).toHaveLength(1);
  });
});

describe("cutting a zero-length word between touching neighbours", () => {
  const words = [word("a", 0.5, 1), word("", 1, 1), word("b", 1, 1.5), word("c", 2, 2.5)];

  it("returns no-time-to-cut with its own message and makes no undo step", () => {
    const made = editorOf(words, 4);
    const refusal = made.cutWords(1, 1);
    expect(refusal).toBe("no-time-to-cut");
    expect(made.canUndo).toBe(false);
    expect(made.edit.removed).toEqual([]);
    const message = wordsShown.transcript.refusals[refusal!];
    expect(message).toBe("There's no time around that word to cut.");
    expect(message).not.toBe(wordsShown.transcript.refusals["nothing-selected"]);
  });
});
