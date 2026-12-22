/**
 * Which key does what, decided by where the focus is (docs/design/1.2-edit-by-transcript.md › 2): in the transcript, its
 * keys act on the words and stop there, so Delete never also takes a timeline piece; anywhere else, the window's keys act
 * on the timeline and the preview as before 1.2. Pure, so the tests check every routing without a window
 * (tests/transcript-keys.test.ts).
 */
import type { Direction, Holding } from "./transcript-selection.ts";

/** A key pressed, as the routing reads it. */
export interface KeyPress {
  key: string;
  shift: boolean;
  alt: boolean;
  control: boolean;
  meta: boolean;
  /** A held key's repeats: Delete, Backspace and S act once per press. */
  repeat: boolean;
}

export function keyPress(event: Pick<KeyboardEvent, "key" | "shiftKey" | "altKey" | "ctrlKey" | "metaKey" | "repeat">): KeyPress {
  return { key: event.key, shift: event.shiftKey, alt: event.altKey, control: event.ctrlKey, meta: event.metaKey, repeat: event.repeat };
}

/** The Mac's keys are ⌘ and ⌥ where Windows and Linux use Ctrl. */
export function onMac(userAgent: string): boolean {
  return userAgent.includes("Mac");
}

/** What the transcript's keys see of it. */
export interface TranscriptState {
  holding: Holding;
  /** The caret is on a pause pill or a possible "um", which Enter cuts or puts back, as a click does. */
  caretOnMark: boolean;
  /** A word under the caret, with either that word alone or nothing selected. */
  singleWord: boolean;
  /** The caret's own word is cut: Enter puts it back. */
  caretCut: boolean;
  /** Something was searched for, so ⌘G finds it again. */
  searched: boolean;
}

export type TranscriptCommand =
  | { kind: "step"; direction: Direction; extend: boolean }
  | { kind: "sentence"; direction: Direction; extend: boolean }
  | { kind: "line"; direction: Direction; extend: boolean }
  | { kind: "end"; direction: Direction; extend: boolean }
  | { kind: "select-all" }
  | { kind: "clear" }
  | { kind: "play" }
  | { kind: "cut" }
  | { kind: "correct" }
  | { kind: "put-back"; of: "selection" | "caret" }
  | { kind: "toggle-mark" }
  | { kind: "find" }
  | { kind: "find-again"; direction: Direction }
  /** Kept by the transcript, doing nothing: a letter typed, Delete with nothing selected, a held Delete's repeats. */
  | { kind: "nothing" };

const ARROWS: Record<string, { by: "step" | "line"; direction: Direction }> = {
  ArrowLeft: { by: "step", direction: "back" },
  ArrowRight: { by: "step", direction: "forward" },
  ArrowUp: { by: "line", direction: "back" },
  ArrowDown: { by: "line", direction: "forward" },
};

/** The letters the words pass on to the window: split, shuttle, full screen, a marker, and the in and out marks. */
const WINDOW_LETTERS = ["s", "j", "k", "l", "f", "m", "i", "o"];

/** A key pressed with the transcript's words focused: its command, or null for a key that isn't the transcript's, which
 * goes on to the window (`WINDOW_LETTERS`, undo and redo, Tab). Every command stops at the transcript. */
export function transcriptCommand(press: KeyPress, state: TranscriptState, mac: boolean): TranscriptCommand | null {
  const command = mac ? press.meta : press.control;
  const wordModifier = mac ? press.alt : press.control; // by sentence: ⌥ on the Mac, Ctrl elsewhere
  const key = press.key;
  if (command && !press.shift && !press.alt && key.toLowerCase() === "a") return { kind: "select-all" };
  if (command && !press.alt && key.toLowerCase() === "f") return { kind: "find" };
  if (command && !press.alt && key.toLowerCase() === "g") return state.searched ? { kind: "find-again", direction: press.shift ? "back" : "forward" } : { kind: "nothing" };
  if (key === "Backspace" && command && press.shift) {
    // ⇧⌘⌫ (Shift+Ctrl+Backspace): put back, as Descript's restore.
    if (press.repeat) return { kind: "nothing" };
    return state.holding === "cut" || state.holding === "both" ? { kind: "put-back", of: "selection" } : { kind: "nothing" };
  }
  const arrow = ARROWS[key];
  if (arrow && !(mac && press.meta)) {
    if (arrow.by === "step" && wordModifier) return { kind: "sentence", direction: arrow.direction, extend: press.shift };
    return { kind: arrow.by, direction: arrow.direction, extend: press.shift };
  }
  if ((key === "Home" || key === "End") && !command) return { kind: "end", direction: key === "Home" ? "back" : "forward", extend: press.shift };
  if (command || press.control || press.meta) return null; // ⌘Z, ⌘Y and the menu's own keys go on
  if (key === "Delete" || key === "Backspace") {
    if (press.repeat) return { kind: "nothing" };
    return state.holding === "kept" || state.holding === "both" ? { kind: "cut" } : { kind: "nothing" };
  }
  if (key === "Enter") {
    if (press.repeat) return { kind: "nothing" };
    if (state.holding === "cut" || state.holding === "both") return { kind: "put-back", of: "selection" };
    if (state.holding === "none" && state.caretOnMark) return { kind: "toggle-mark" };
    if (state.holding === "none" && state.caretCut) return { kind: "put-back", of: "caret" };
    return { kind: "nothing" };
  }
  if (key === "Escape") return state.holding === "none" ? null : { kind: "clear" };
  if (key === " ") return press.repeat ? { kind: "nothing" } : { kind: "play" }; // a held Space plays once, not on and off
  if (WINDOW_LETTERS.includes(key.toLowerCase())) return null;
  if (key.toLowerCase() === "c" && state.singleWord && !press.alt && !press.repeat) return { kind: "correct" };
  if (key.length === 1) return { kind: "nothing" };
  return null;
}

export type FindCommand = { kind: "match"; direction: Direction } | { kind: "select-text" } | { kind: "close" };

/** A key pressed in the find bar's text box: Enter and ⌘G go to the next match (the first Enter selects the one shown),
 * Shift with them to the previous; Esc closes it, the match still selected, so Delete then cuts it. Null for typing. */
export function findCommand(press: KeyPress, mac: boolean): FindCommand | null {
  const command = mac ? press.meta : press.control;
  const direction: Direction = press.shift ? "back" : "forward";
  if (press.key === "Enter" && !command && !press.alt) return { kind: "match", direction };
  if (command && press.key.toLowerCase() === "g") return { kind: "match", direction };
  if (command && press.key.toLowerCase() === "f") return { kind: "select-text" };
  if (press.key === "Escape") return { kind: "close" };
  return null;
}

/** What the window's own handler sees: where the focus is and whether anything already acted on the key. */
export interface WindowState {
  /** The key was already acted on (the transcript's keys, a dialog's). */
  handled: boolean;
  /** The focus is on a control that has its own use for the key (`controlKeeps`): a text box, a checkbox's Space. */
  typing: boolean;
  dialogOpen: boolean;
  previewReady: boolean;
}

export type WindowCommand =
  | "undo"
  | "redo"
  | "find"
  | "play"
  | "split"
  | "delete"
  | "shuttle-back"
  | "shuttle-stop"
  | "shuttle-forward";

/** Where the focus is, for the keys a control has its own use for. */
export interface Focused {
  /** An input's or a list's own `type`, "textarea" for a text area, "button" for anything pressed (a button, a tab, a
   * summary, a divider); null when the focus is on no control. */
  control: string | null;
  /** The person moved here with Tab, not with the mouse, a finger or a pen. */
  byTab: boolean;
  /** Among tabs, on a divider or in the settings at the right, where nothing of the timeline's is selected. */
  apart: boolean;
}

/** Whether the focused control keeps a key: a text box or a list every one (find, feedback), a checkbox only Space, a button
 * Space once Tab has reached it (after a click, Space plays), and the position bar none of the window's, so Space plays and S
 * splits right after a drag on it. Delete away from the timeline never takes a piece from it. */
export function controlKeeps({ control, byTab, apart }: Focused, key: string): boolean {
  if (apart && (key === "Delete" || key === "Backspace")) return true;
  if (control === null || control === "range") return false;
  if (control === "button") return byTab && key === " ";
  return control !== "checkbox" || key === " ";
}

/** The window's keys, wherever the focus is but a text box or a dialog: undo and redo; ⌘F finds in the transcript; Space
 * plays; J, K and L shuttle backwards, stop and forwards; S splits at the playhead; Delete takes out what the timeline
 * has selected. Null when the key isn't the window's, was already handled, or is a held key's repeat (a held Delete
 * would run on through the pieces, and a held J or L would ramp straight to 8×). */
export function windowCommand(press: KeyPress, state: WindowState): WindowCommand | null {
  if (state.handled || state.typing || state.dialogOpen) return null;
  const command = press.meta || press.control;
  const key = press.key.toLowerCase();
  if (command && key === "z") return press.shift ? "redo" : "undo";
  if (command && key === "y") return "redo";
  if (command && key === "f") return "find";
  if (!state.previewReady || command) return null;
  if (press.key === " ") return "play";
  if (press.repeat) return null;
  if (key === "s") return "split";
  if (press.key === "Delete" || press.key === "Backspace") return "delete";
  if (key === "j") return "shuttle-back";
  if (key === "k") return "shuttle-stop";
  if (key === "l") return "shuttle-forward";
  return null;
}

/** What Delete takes on the timeline: a selected punch-in first; otherwise the piece under the playhead, unless it's all
 * that's left. */
export function timelineDeleteTarget(punchInSelected: boolean, pieces: number): "punch-in" | "piece" | null {
  if (punchInSelected) return "punch-in";
  return pieces >= 2 ? "piece" : null;
}
