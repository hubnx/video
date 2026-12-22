/**
 * Which key does what, by where the focus is (src/key-routing.ts; docs/design/1.2-edit-by-transcript.md › 2): Delete in
 * the transcript cuts the selection and stops there, so it never also takes a timeline piece; a held Delete acts once;
 * the timeline's rules hold wherever else the focus is; the find bar's text box keeps its own keys. The transcript's
 * part is played through as the view plays it, against a stand-in for the edit.
 */
import { describe, expect, it } from "vitest";
import { controlKeeps, findCommand, onMac, timelineDeleteTarget, transcriptCommand, windowCommand, type Focused, type KeyPress, type TranscriptCommand,
  type TranscriptState, type WindowState } from "../src/key-routing.ts";
import { holdingOf, moveTo, selectAll, selectedRange, singleWord, START, type CursorLayout, type WordCursor } from "../src/transcript-selection.ts";
import { FakeWordEditing, wordsOf } from "./fake-word-editing.ts";

const press = (key: string, held: Partial<Omit<KeyPress, "key">> = {}): KeyPress =>
  ({ key, shift: false, alt: false, control: false, meta: false, repeat: false, ...held });
const anywhere: WindowState = { handled: false, typing: false, dialogOpen: false, previewReady: true };

/** The transcript as the view runs it, on the Mac: the key's command from the selection, then the edit it makes. Returns the
 * command, so a test sees whether the transcript kept the key (any command) or let it go on (null). */
function transcriptPress(editing: FakeWordEditing, cursor: WordCursor, key: KeyPress): { command: TranscriptCommand | null; cursor: WordCursor } {
  const layout: CursorLayout = { wordCount: editing.words.length, pausesBefore: () => [], endsSentence: () => false };
  const states = editing.wordStates();
  const range = selectedRange(cursor);
  const state: TranscriptState = { holding: holdingOf(states, range), singleWord: singleWord(cursor),
    caretOnMark: false, caretCut: states[cursor.caret] === "cut", searched: false };
  const command = transcriptCommand(key, state, true);
  if (command?.kind === "cut" && range) editing.cutWords(range.first, range.last);
  if (command?.kind === "put-back" && range) editing.putBack(range.first, range.last);
  if (command?.kind === "select-all") return { command, cursor: selectAll(layout) };
  return { command, cursor };
}

describe("Delete in the transcript", () => {
  it("does nothing with only a caret: no word is cut, and the key stops at the transcript", () => {
    const editing = new FakeWordEditing(wordsOf("So", "today", "we", "start."));
    const { command } = transcriptPress(editing, moveTo(START, 2, { extend: false }), press("Delete"));
    expect(command).toEqual({ kind: "nothing" });
    expect(editing.calls).toEqual([]);
  });

  it("cuts the selection once when held: its repeats do nothing, in the transcript and in the window", () => {
    const editing = new FakeWordEditing(wordsOf("So", "um", "today", "we", "start."));
    const selection = moveTo(moveTo(START, 1, { extend: false }), 2, { extend: true });
    transcriptPress(editing, selection, press("Backspace"));
    const repeat = transcriptPress(editing, selection, press("Backspace", { repeat: true }));
    expect(editing.calls).toEqual(["cutWords 1-2"]);
    expect(repeat.command).toEqual({ kind: "nothing" });
    // A repeat that got past the transcript would still not run on into the timeline's pieces.
    expect(windowCommand(press("Backspace", { repeat: true }), anywhere)).toBeNull();
    expect(windowCommand(press("s", { repeat: true }), anywhere)).toBeNull();
  });

  it("after ⌘A cuts every word as one cut", () => {
    const editing = new FakeWordEditing(wordsOf("One", "two", "three", "four."));
    const all = transcriptPress(editing, START, press("a", { meta: true }));
    expect(all.command).toEqual({ kind: "select-all" });
    transcriptPress(editing, all.cursor, press("Delete"));
    expect(editing.calls).toEqual(["cutWords 0-3"]);
    expect(editing.wordStates()).toEqual(["cut", "cut", "cut", "cut"]);
  });

  it("selects every word with Ctrl+A off the Mac, and leaves ⌘ alone there", () => {
    const state: TranscriptState = { holding: "none", singleWord: true, caretOnMark: false, caretCut: false, searched: false };
    expect(transcriptCommand(press("a", { control: true }), state, false)).toEqual({ kind: "select-all" });
    expect(transcriptCommand(press("a", { meta: true }), state, false)).toBeNull();
  });

  it("with a punch-in selected on the timeline, still cuts only the words: the window never sees the key", () => {
    const editing = new FakeWordEditing(wordsOf("So", "um", "today."));
    const { command } = transcriptPress(editing, moveTo(moveTo(START, 0, { extend: false }), 1, { extend: true }), press("Delete"));
    expect(command).toEqual({ kind: "cut" });
    expect(editing.calls).toEqual(["cutWords 0-1"]);
    // The view stops and prevents every command; were it to reach the window, it's already handled there.
    expect(windowCommand(press("Delete"), { ...anywhere, handled: true })).toBeNull();
  });

  it("puts back with Enter or ⇧⌘⌫ when the selection holds cut words, and never cuts what's already cut", () => {
    const editing = new FakeWordEditing(wordsOf("So", "um", "today."));
    const selection = moveTo(moveTo(START, 1, { extend: false }), 1, { extend: true });
    transcriptPress(editing, selection, press("Delete"));
    expect(transcriptPress(editing, selection, press("Delete")).command).toEqual({ kind: "nothing" });
    expect(transcriptPress(editing, selection, press("Enter")).command).toEqual({ kind: "put-back", of: "selection" });
    expect(editing.wordStates()).toEqual(["kept", "kept", "kept"]);
    transcriptPress(editing, selection, press("Delete"));
    transcriptPress(editing, selection, press("Backspace", { meta: true, shift: true }));
    expect(editing.calls).toEqual(["cutWords 1-1", "putBack 1-1", "cutWords 1-1", "putBack 1-1"]);
  });
});

describe("Delete outside the transcript", () => {
  it("takes a selected punch-in first, then the piece under the playhead, never the last piece", () => {
    expect(windowCommand(press("Delete"), anywhere)).toBe("delete");
    expect(timelineDeleteTarget(true, 3)).toBe("punch-in");
    expect(timelineDeleteTarget(false, 3)).toBe("piece");
    expect(timelineDeleteTarget(false, 1)).toBeNull();
  });

  it("leaves a dialog's keys to the dialog", () => {
    expect(windowCommand(press("Delete"), { ...anywhere, dialogOpen: true })).toBeNull();
    expect(windowCommand(press(" "), { ...anywhere, dialogOpen: true })).toBeNull();
  });
});

describe("the find bar", () => {
  it("keeps Delete, Backspace and letters for its text: the window never cuts a piece while typing there", () => {
    const typing = { ...anywhere, typing: true };
    for (const key of ["Delete", "Backspace", "s", " "]) expect(windowCommand(press(key), typing)).toBeNull();
    for (const key of ["Delete", "Backspace", "s", " "]) expect(findCommand(press(key), true)).toBeNull();
  });

  it("goes to the next match with Enter and ⌘G, the previous with Shift, and closes with Esc", () => {
    expect(findCommand(press("Enter"), true)).toEqual({ kind: "match", direction: "forward" });
    expect(findCommand(press("Enter", { shift: true }), true)).toEqual({ kind: "match", direction: "back" });
    expect(findCommand(press("g", { meta: true }), true)).toEqual({ kind: "match", direction: "forward" });
    expect(findCommand(press("g", { control: true, shift: true }), false)).toEqual({ kind: "match", direction: "back" });
    expect(findCommand(press("Escape"), true)).toEqual({ kind: "close" });
  });

  it("opens with ⌘F wherever the focus is but a text box", () => {
    expect(windowCommand(press("f", { meta: true }), anywhere)).toBe("find");
    expect(windowCommand(press("f", { meta: true }), { ...anywhere, typing: true })).toBeNull();
    const state: TranscriptState = { holding: "none", singleWord: true, caretOnMark: false, caretCut: false, searched: false };
    expect(transcriptCommand(press("f", { meta: true }), state, true)).toEqual({ kind: "find" });
  });
});

describe("the transcript's other keys", () => {
  const none: TranscriptState = { holding: "none", singleWord: true, caretOnMark: false, caretCut: false, searched: false };

  it("corrects a single word with C, including a possible um, never a pause or a range", () => {
    const editing = new FakeWordEditing(wordsOf("um", "today"));
    expect(transcriptPress(editing, START, press("c")).command).toEqual({ kind: "correct" });
    expect(transcriptPress(editing, { ...START, anchor: 0 }, press("c")).command).toEqual({ kind: "correct" });
    expect(transcriptPress(editing, { ...START, pause: editing.words[0]! }, press("c")).command).toEqual({ kind: "nothing" });
    expect(transcriptPress(editing, { ...START, anchor: 1 }, press("c")).command).toEqual({ kind: "nothing" });
    expect(transcriptCommand(press("c"), { ...none, caretOnMark: true }, true)).toEqual({ kind: "correct" });
    for (const held of [{ meta: true }, { control: true }, { alt: true }, { repeat: true }]) {
      expect(transcriptCommand(press("c", held), none, true)?.kind).not.toBe("correct");
    }
  });

  it("plays with Space, and only the transcript acts on it: an um under the caret is never also cut", () => {
    expect(transcriptCommand(press(" "), { ...none, caretOnMark: true }, true)).toEqual({ kind: "play" });
  });

  it("cuts or puts back a pause or um under the caret with Enter, as a click does", () => {
    expect(transcriptCommand(press("Enter"), { ...none, caretOnMark: true }, true)).toEqual({ kind: "toggle-mark" });
    expect(transcriptCommand(press("Enter"), { ...none, caretCut: true }, true)).toEqual({ kind: "put-back", of: "caret" });
    expect(transcriptCommand(press("Enter"), none, true)).toEqual({ kind: "nothing" });
  });

  it("lets S, undo and redo go on to the window, which splits and undoes as anywhere", () => {
    for (const key of [press("s"), press("S", { shift: true }), press("z", { meta: true }), press("z", { meta: true, shift: true })]) {
      expect(transcriptCommand(key, none, true)).toBeNull();
    }
    expect(windowCommand(press("s"), anywhere)).toBe("split");
    expect(windowCommand(press("z", { meta: true }), anywhere)).toBe("undo");
    expect(windowCommand(press("z", { control: true, shift: true }), anywhere)).toBe("redo");
  });

  it("lets full screen, a marker and the in and out marks go on too, ⌘F still finding", () => {
    for (const key of ["f", "m", "i", "o", "F", "M", "I", "O"]) expect(transcriptCommand(press(key), { ...none, holding: "kept" }, true)).toBeNull();
    expect(transcriptCommand(press("f", { meta: true }), none, true)).toEqual({ kind: "find" });
  });

  it("does nothing when a letter is typed: typing never cuts, corrects or plays", () => {
    for (const key of ["a", "b", "1", "."]) expect(transcriptCommand(press(key), { ...none, holding: "kept" }, true)).toEqual({ kind: "nothing" });
  });

  it("extends by sentence with ⌥⇧ on the Mac and Ctrl+Shift elsewhere", () => {
    expect(transcriptCommand(press("ArrowRight", { alt: true, shift: true }), none, true)).toEqual({ kind: "sentence", direction: "forward", extend: true });
    expect(transcriptCommand(press("ArrowLeft", { control: true, shift: true }), none, false)).toEqual({ kind: "sentence", direction: "back", extend: true });
    expect(transcriptCommand(press("ArrowRight", { shift: true }), none, true)).toEqual({ kind: "step", direction: "forward", extend: true });
  });

  it("clears the selection with Esc, and lets Esc go on when there's none", () => {
    expect(transcriptCommand(press("Escape"), { ...none, holding: "kept" }, true)).toEqual({ kind: "clear" });
    expect(transcriptCommand(press("Escape"), none, true)).toBeNull();
  });

  it("finds again with ⌘G only once something was searched for", () => {
    expect(transcriptCommand(press("g", { meta: true }), none, true)).toEqual({ kind: "nothing" });
    expect(transcriptCommand(press("g", { meta: true, shift: true }), { ...none, searched: true }, true)).toEqual({ kind: "find-again", direction: "back" });
  });

  it("knows the Mac by its user agent", () => {
    expect(onMac("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe(true);
    expect(onMac("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe(false);
  });
});

describe("a focused control's own keys", () => {
  const keys = [" ", "s", "j", "k", "l", "Delete", "Backspace"];
  const on = (control: string | null, how: Partial<Focused> = {}): Focused => ({ control, byTab: false, apart: false, ...how });

  it("are all of a text box's and a list's, a checkbox's Space, and none on the position bar", () => {
    for (const byTab of [false, true]) {
      for (const key of keys) {
        for (const type of ["text", "textarea", "select-one"]) expect(controlKeeps(on(type, { byTab }), key)).toBe(true);
        expect(controlKeeps(on("checkbox", { byTab }), key)).toBe(key === " ");
        expect(controlKeeps(on("range", { byTab }), key)).toBe(false);
        expect(controlKeeps(on(null, { byTab }), key)).toBe(false);
      }
    }
  });

  it("are a button's Space when Tab reached it, and none after a click, so Space plays", () => {
    for (const key of keys) {
      expect(controlKeeps(on("button", { byTab: true }), key)).toBe(key === " ");
      expect(controlKeeps(on("button"), key)).toBe(false);
    }
  });

  it("keep Delete off the timeline among tabs, on a divider and in the settings, however they were reached", () => {
    for (const control of ["button", "checkbox", "range", null]) {
      for (const byTab of [false, true]) {
        for (const key of ["Delete", "Backspace"]) expect(controlKeeps(on(control, { byTab, apart: true }), key)).toBe(true);
        for (const key of ["s", "j", "k", "l"]) expect(controlKeeps(on(control, { byTab, apart: true }), key)).toBe(false);
      }
    }
    expect(controlKeeps(on("button", { apart: true }), " ")).toBe(false);
  });
});
