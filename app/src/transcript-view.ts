/**
 * The transcript beside the preview, where words are cut (docs/design/1.2-edit-by-transcript.md): the words heard so
 * far in paragraphs, each proposed silence a pill between them and each possible "um" (English only) lightly
 * underlined, all of them options of one listbox, one tab stop; whatever is cut stays in place, struck through.
 * - Words are selected by dragging, Shift-click and the keys (transcript-selection.ts, key-routing.ts), and cut or put
 *   back with Delete and Enter or the bar over the selection. A click on a pill or an "um" cuts it or puts it back.
 * - ⌘F finds a phrase (transcript-find.ts). A screen reader hears the caret's option with its state, the selection, and
 *   each cut and put-back.
 * - It edits the clip only through the words contract (edit/word-editing.ts), and draws only what changed
 *   (transcript-layout.ts): an hour's 9,000 words once, words arriving as paragraphs on the end, and a cut as the words
 *   whose state moved.
 */
import { element } from "./dom.ts";
import type { FillerCut } from "./edit/cleanup.ts";
import type { WordEditing, WordState } from "./edit/word-editing.ts";
import { findCommand, keyPress, onMac, transcriptCommand, type TranscriptCommand } from "./key-routing.ts";
import { afterPress } from "./press.ts";
import { secondsSaved, type Cut, type Stretch } from "./shared/cuts.ts";
import { flicksOf, secondsOf, type Flicks } from "./shared/time.ts";
import type { Word } from "./shared/transcript.ts";
import { findPhrase, matchAt, matchFrom, phraseIndex, type Match, type PhraseIndex } from "./transcript-find.ts";
import { changedIndexes, endsSentence, pausesByWord, sameStretches, sharedWords, startsParagraph } from "./transcript-layout.ts";
import { clearSelection, countStates, extendToPause, holdingOf, moveTo, pauseSelected, rebase, samePlace, select, selectAll, selectedRange, sentenceStep, shouldToggleMark, singleWord, START, step, withPauseDrawn,
  type CursorLayout, type Direction, type WordCursor, type WordRange } from "./transcript-selection.ts";
import { words as wordsShown } from "./words.ts";

/** The clean-up's proposals the transcript marks: pauses between the words, possible "um"s on them (edit/cleanup.ts). */
export interface TranscriptMarks {
  readonly silences: readonly Cut[];
  readonly fillers: readonly FillerCut[];
}

/** What the transcript asks of the clip view around it. */
export interface TranscriptHost {
  seek(seconds: number): void;
  /** Space: plays from `seconds`, or pauses if it's playing. */
  playOrPause(seconds: number): void;
  /** A kept pause or "um" clicked or entered: cut it, as the clean-up does. */
  cutMark(cut: Cut): void;
  /** Words just cut: what's around them played, so the join is heard. */
  hearCut(stretch: Stretch): void;
  /** The stretch of the clip the selected words span, for the timeline's band; null when nothing's selected. */
  selectionChanged(stretch: Stretch | null): void;
}

export interface TranscriptView {
  element: HTMLElement;
  /** Draws whatever changed in the words, the proposals or the cuts since the last draw: anything else (faces, the
   * caption style) leaves it as it is. */
  render(): void;
  /** Lights the word being said at `seconds`. */
  at(seconds: number): void;
  /** ⌘F: the find bar, its text chosen. */
  openFind(): void;
  /** Drops the selection, its bar and its band on the timeline: a press on the timeline or the picture means the next
   * Delete is the timeline's, and a selection left showing would say otherwise (gate 3's fresh review, 2026-12-03). */
  clearSelection(): void;
}

/** A pause pill as drawn: its proposal, the word it sits before, and the state it shows. */
interface Pill {
  cut: Cut;
  element: HTMLElement;
  space: Text;
  before: number;
  covered: boolean;
  canPutBack: boolean;
  selected: boolean;
}

type Option = { kind: "word"; index: number } | { kind: "pause"; pill: Pill };
type Mark = { kind: "pause"; pill: Pill } | { kind: "um"; index: number; filler: FillerCut };

const WORD_ID = "transcript-word-";
const PAUSE_ID = "transcript-pause-";

export function transcriptView(editing: WordEditing, marks: TranscriptMarks, host: TranscriptHost): TranscriptView {
  const mac = onMac(navigator.userAgent);
  const shown = wordsShown.transcript;
  const list = element("div", { className: "transcript-words", tabIndex: 0, hidden: true,
    attributes: { role: "listbox", "aria-multiselectable": "true", "aria-label": shown.words } });
  const waiting = element("p", { className: "transcript-waiting", textContent: shown.waiting });
  const hint = element("p", { className: "transcript-hint", textContent: shown.hint, hidden: true });
  const said = element("p", { className: "visually-hidden", attributes: { "aria-live": "polite", "aria-atomic": "true" } });

  const barText = element("span", { className: "selection-bar-text" });
  const cutButton = element("button", { type: "button", textContent: shown.cutWords, title: shown.cutWordsTitle, onclick: () => cutSelection() });
  const putBackButton = element("button", { type: "button", textContent: shown.putBackWords, title: shown.putBackWordsTitle,
    onclick: () => putBack("selection") });
  const correctButton = element("button", { type: "button", textContent: shown.correct, title: shown.correctTitle, onclick: () => correct() });
  const correction = element("input", { type: "text", className: "word-correction", hidden: true, attributes: { "aria-label": shown.correctionLabel } });
  const bar = element("div", { className: "selection-bar", hidden: true, attributes: { role: "toolbar", "aria-label": shown.bar } },
    barText, cutButton, putBackButton, correctButton);

  const findInput = element("input", { type: "text", className: "find-input", placeholder: shown.find.placeholder,
    attributes: { "aria-label": shown.find.label } });
  const findCount = element("span", { className: "find-count", attributes: { "aria-live": "polite" } });
  const findBar = element("div", { className: "find-bar", hidden: true, attributes: { role: "search" } }, findInput, findCount,
    element("button", { type: "button", textContent: shown.find.previous, title: shown.find.previousTitle, onclick: () => goToMatch("back") }),
    element("button", { type: "button", textContent: shown.find.next, title: shown.find.nextTitle, onclick: () => goToMatch("forward") }),
    element("button", { type: "button", textContent: shown.find.close, title: shown.find.closeTitle, onclick: () => closeFind() }));
  // Find, then the hint or (while words are selected) the selection bar, held at the top as the transcript scrolls: the
  // bar never covers the words or the hint, and stays in view far down an hour's talk (gate 2's screens, 2026-12-03).
  const head = element("div", { className: "transcript-head" }, findBar, element("div", { className: "transcript-head-row" }, hint, bar));
  const view = element("section", { className: "transcript", attributes: { "aria-label": shown.label } }, head, waiting, list, correction, said);

  // What's drawn, kept to redraw only what changes.
  let drawnWords: readonly Word[] = [];
  let spans: HTMLElement[] = [];
  let lastParagraph: HTMLElement | null = null;
  /** Each word's state as drawn: a possible "um" reads cut when its own cut is made, though that starts after it. */
  let states: WordState[] = [];
  let drawnSilences: readonly Cut[] | null = null;
  let pills: Pill[] = [];
  let pillsBefore = new Map<number, Pill[]>();
  let drawnFillers: readonly FillerCut[] | null = null;
  let fillerAt = new Map<number, FillerCut>();
  let fillerCanPutBack = new Map<number, boolean>();
  let drawnCuts: readonly Stretch[] = [];
  let cursor: WordCursor = START;
  let caretElement: HTMLElement | null = null;
  let drawnRange: WordRange | null = null;
  let sentRange: WordRange | null = null;
  let lit: HTMLElement | null = null;
  /** A press on an option, until it's let go: a drag once it reaches another word. `detail` holds the click count so
   * the second click of a double-click on a pill or possible "um" doesn't toggle it back. */
  let press: { option: Option; dragged: boolean; detail: number } | null = null;
  /** The word the input corrects, as shown when it opened. */
  let correcting: Word | null = null;
  /** What was typed in an input that's been left, until the press that left it is let go: the caret can be on another word by
   * then. */
  let typed: { word: Word; text: string } | null = null;
  /** Why the last cut was refused, said in the bar until the selection changes. */
  let refusal: string | null = null;
  // Find's: the words as plain text (built once per transcript), what's typed, its matches and the one shown.
  let phrases: PhraseIndex | null = null;
  let query = "";
  let matches: Match[] = [];
  let current = -1;
  /** Whether typing has just found the match shown, nothing having been selected or clicked since: Enter then selects it. */
  let justFound = false;
  let litMatches: HTMLElement[] = [];
  let currentMatchSpans: HTMLElement[] = [];
  /** The start of the word the caret was on when Find was last asked for: typing finds the first match from there. */
  let findFrom = 0;

  const layout: CursorLayout = {
    get wordCount() {
      return spans.length;
    },
    pausesBefore: (index) => (pillsBefore.get(index) ?? []).map((pill) => pill.cut),
    endsSentence: (index) => endsSentence(drawnWords[index]?.text ?? ""),
  };

  // Drawing.

  const appendWords = (words: readonly Word[], from: number) => {
    for (let index = from; index < words.length; index++) {
      if (!lastParagraph || startsParagraph(words, index)) {
        lastParagraph = element("p", { className: "transcript-paragraph", attributes: { role: "none" } });
        list.append(lastParagraph);
      }
      const span = element("span", { className: "word", id: `${WORD_ID}${index}`, textContent: words[index]!.text,
        dataset: { start: String(secondsOf(words[index]!.start)) }, attributes: { role: "option", "aria-selected": "false" } });
      if (lastParagraph.childNodes.length) lastParagraph.append(" ");
      lastParagraph.append(span);
      spans.push(span);
      states.push("kept");
    }
  };

  /** New words: those on the end of the list drawn are added; a different list (the finished transcript) is drawn
   * again, the caret and selection carried over by time. */
  const drawWords = (words: readonly Word[]) => {
    const kept = sharedWords(drawnWords, words);
    if (!correction.hidden && placeOf(correcting, words) < 0) closeCorrection(); // a finished transcript can replace its word
    // Keep the spans (including the playing word) for corrections that leave paragraph breaks in place.
    const sameTimes = kept < drawnWords.length && sameStretches(drawnWords, words);
    const changed = sameTimes ? changedIndexes(drawnWords, words) : [];
    if (sameTimes && changed.every((index) => endsSentence(drawnWords[index]!.text) === endsSentence(words[index]!.text))) {
      for (const index of changed) spans[index]!.textContent = words[index]!.text;
    } else if (kept < drawnWords.length) {
      if (!sameTimes) {
        cursor = rebase(cursor, drawnWords, words);
        press = null; // the word it was on has gone
      }
      list.replaceChildren();
      [spans, states, pills, pillsBefore] = [[], [], [], new Map()];
      [lastParagraph, caretElement, drawnRange, sentRange, lit] = [null, null, null, null, null];
      appendWords(words, 0);
    } else appendWords(words, kept);
    drawnWords = words;
    phrases = null;
    waiting.hidden = words.length > 0;
    hint.hidden = words.length === 0 || !bar.hidden;
    list.hidden = words.length === 0;
  };

  /** The pills drawn again, the proposals being new (a spacing chosen, the sound map arrived): a few hundred an hour. */
  const drawPills = () => {
    const pressed = press?.option.kind === "pause" ? press.option.pill.cut : null;
    for (const pill of pills) {
      pill.element.remove();
      pill.space.remove();
    }
    [pills, pillsBefore] = [[], new Map()];
    drawnSilences = marks.silences;
    for (const [index, cuts] of pausesByWord(marks.silences, drawnWords)) {
      const placed: Pill[] = [];
      for (const cut of cuts) {
        const seconds = secondsOf((cut.end - cut.start) as Flicks).toFixed(1);
        const pill = element("span", { className: "pause", id: `${PAUSE_ID}${pills.length + placed.length}`, textContent: shown.pause(seconds), title: shown.cutPause,
          dataset: { from: String(secondsOf(cut.start)), to: String(secondsOf(cut.end)) }, attributes: { role: "option", "aria-selected": "false" } });
        const space = document.createTextNode(" ");
        spans[index]!.before(pill, space);
        placed.push({ cut, element: pill, space, before: index, covered: false, canPutBack: false, selected: false });
      }
      pills.push(...placed);
      pillsBefore.set(index, placed);
    }
    if (press && pressed) {
      // It goes on with the same pause's new pill, as when it leaves a correction; with the pause gone, it's over.
      const pill = pills.find((each) => samePlace(each.cut, pressed));
      press = pill ? { ...press, option: { kind: "pause", pill } } : null;
    }
    cursor = withPauseDrawn(cursor, layout);
  };

  const drawFillers = () => {
    const before = fillerAt;
    fillerAt = new Map(marks.fillers.map((filler) => [filler.index, filler]));
    // A click on the word that's being pressed would now cut it, or no longer would.
    if (press?.option.kind === "word" && !press.dragged && before.has(press.option.index) !== fillerAt.has(press.option.index)) press = null;
    fillerCanPutBack = new Map();
    drawnFillers = marks.fillers;
    for (const index of [...before.keys(), ...fillerAt.keys()]) decorateWord(index);
  };

  /** The stretch a struck "um" puts back: its own proposed cut when covered, else the word's own span so a timeline
   * deletion covering the word's midpoint still goes through the deletion guard. */
  const fillerStretch = (filler: FillerCut): Stretch => (editing.isCovered(filler.cut) ? filler.cut : filler.word);

  /** A word's look from its state: struck through when cut; a possible "um" says what a click does. */
  const decorateWord = (index: number) => {
    const span = spans[index];
    if (!span) return;
    const cut = states[index] === "cut";
    const filler = fillerAt.get(index);
    span.classList.toggle("removed", cut);
    span.classList.toggle("filler", filler !== undefined);
    if (filler) {
      const canPutBack = cut && (fillerCanPutBack.get(index) ?? editing.canPutBackStretch(fillerStretch(filler)));
      span.title = !cut ? shown.cutFiller : canPutBack ? shown.putBack : shown.cutInDeletedPiece;
    } else span.removeAttribute("title");
    // Its "Cut" tag on hover (styles.css › .word.filler), while there's something to cut.
    if (filler && !cut) span.dataset.action = shown.cut;
    else delete span.dataset.action;
    if (span === caretElement) span.setAttribute("aria-label", shown.option(drawnWords[index]!.text, states[index]!));
  };

  const decoratePill = (pill: Pill) => {
    pill.element.classList.toggle("cut", pill.covered);
    pill.element.title = !pill.covered ? shown.cutPause : pill.canPutBack ? shown.putBack : shown.cutInDeletedPiece;
    if (pill.element === caretElement) pill.element.setAttribute("aria-label", shown.option(pill.element.textContent ?? "", pill.covered ? "cut" : "kept"));
  };

  /** Each word's, pill's and "um"'s state from the merged cuts, redrawing only those that moved. */
  const drawStates = () => {
    drawnCuts = editing.cuts;
    const next = [...editing.wordStates()];
    for (const [index, filler] of fillerAt) if (next[index] === "kept" && editing.isCovered(filler.cut)) next[index] = "cut";
    const changed = new Set(changedIndexes(states, next));
    states = next;
    for (const [index, filler] of fillerAt) {
      const canPutBack = states[index] === "cut" && editing.canPutBackStretch(fillerStretch(filler));
      if (canPutBack !== fillerCanPutBack.get(index)) {
        fillerCanPutBack.set(index, canPutBack);
        changed.add(index);
      }
    }
    for (const index of changed) decorateWord(index);
    for (const pill of pills) {
      const covered = editing.isCovered(pill.cut);
      const canPutBack = covered && editing.canPutBackStretch(pill.cut);
      if (covered === pill.covered && canPutBack === pill.canPutBack) continue;
      pill.covered = covered;
      pill.canPutBack = canPutBack;
      decoratePill(pill);
    }
  };

  const render = () => {
    const wordsChanged = editing.words !== drawnWords;
    const shownBefore = drawnWords[matches[current]?.first ?? -1]?.start;
    if (wordsChanged) drawWords(editing.words);
    const pillsChanged = wordsChanged || marks.silences !== drawnSilences;
    if (pillsChanged) drawPills();
    const fillersChanged = wordsChanged || marks.fillers !== drawnFillers;
    if (fillersChanged) drawFillers();
    if (!pillsChanged && !fillersChanged && sameStretches(editing.cuts, drawnCuts)) return;
    refusal = null; // said of the transcript as it was: the finished transcript, or an undo, makes it untrue
    drawStates();
    showCursor();
    showSelection();
    if (wordsChanged && !findBar.hidden) findMatchesAgain(shownBefore);
  };

  // The caret and the selection.

  const pillOf = (place: Stretch) => (pillsBefore.get(cursor.caret) ?? []).find((pill) => samePlace(pill.cut, place));

  const showCursor = () => {
    const target = (cursor.pause ? pillOf(cursor.pause)?.element : spans[cursor.caret]) ?? null;
    if (target !== caretElement) {
      caretElement?.classList.remove("caret");
      caretElement?.removeAttribute("aria-label");
      caretElement = target;
      caretElement?.classList.add("caret");
    }
    if (!caretElement) {
      list.removeAttribute("aria-activedescendant");
      return;
    }
    list.setAttribute("aria-activedescendant", caretElement.id);
    const pill = cursor.pause ? pillOf(cursor.pause) : undefined;
    if (pill) decoratePill(pill);
    else decorateWord(cursor.caret);
  };

  const secondsOfRange = (range: WordRange) => secondsOf((drawnWords[range.last]!.end - drawnWords[range.first]!.start) as Flicks);

  const showSelection = () => {
    const range = selectedRange(cursor);
    const inside = (index: number) => range !== null && index >= range.first && index <= range.last;
    // Only the words that joined or left the selection: ⌘A on an hour's words is one pass, an arrow one word.
    if (drawnRange) for (let index = drawnRange.first; index <= drawnRange.last; index++) if (!inside(index)) spans[index]?.setAttribute("aria-selected", "false");
    if (range) for (let index = range.first; index <= range.last; index++) if (!drawnRange || index < drawnRange.first || index > drawnRange.last) spans[index]?.setAttribute("aria-selected", "true");
    drawnRange = range;
    for (const pill of pills) {
      const selected = pauseSelected(pill.before, range);
      if (selected === pill.selected) continue;
      pill.selected = selected;
      pill.element.setAttribute("aria-selected", String(selected));
    }
    showBar(range);
    if (range?.first !== sentRange?.first || range?.last !== sentRange?.last) {
      sentRange = range;
      host.selectionChanged(range ? { start: drawnWords[range.first]!.start, end: drawnWords[range.last]!.end } : null);
    }
  };

  const showBar = (range: WordRange | null) => {
    if (!range) {
      bar.hidden = true;
      hint.hidden = drawnWords.length === 0;
      return;
    }
    const { kept, cut } = countStates(states, range);
    const waitingForWords = kept > 0 && !editing.canCutWords;
    barText.textContent = refusal ?? (waitingForWords ? shown.refusals["transcript-not-done"] : shown.selection(kept + cut, secondsOfRange(range)));
    cutButton.hidden = kept === 0 || waitingForWords;
    putBackButton.hidden = cut === 0;
    correctButton.hidden = !singleWord(cursor);
    bar.hidden = false;
    hint.hidden = true;
  };

  const announce = (text: string) => {
    // Emptied first, so the same words said twice are heard twice.
    said.textContent = "";
    requestAnimationFrame(() => (said.textContent = text));
  };

  const announceSelection = () => {
    const range = selectedRange(cursor);
    if (range) announce(refusal ?? shown.selected(range.last - range.first + 1, secondsOfRange(range)));
  };

  const setCursor = (next: WordCursor, { scroll = false, speak = false } = {}) => {
    cursor = next;
    refusal = null;
    justFound = false;
    showCursor();
    showSelection();
    if (scroll) caretElement?.scrollIntoView({ block: "nearest" });
    if (speak) announceSelection();
  };

  const placeOf = (word: Word | null, words: readonly Word[]) => words.findIndex((each) => each.start === word?.start && each.text === word.text);

  /** Closes the input, what's in it still to be saved. */
  const leaveCorrection = () => {
    if (correction.hidden) return;
    correction.hidden = true;
    typed = { word: correcting!, text: correction.value };
  };

  /** Saves what was typed in an input that's been left: left empty, or its word gone meanwhile, it changes nothing. */
  const saveTyped = () => {
    if (!typed) return;
    const { word, text } = typed;
    typed = null;
    editing.fixWord(placeOf(word, drawnWords), text);
    render();
  };

  // The input sits over the caret's word, outside the listbox so typing keeps its own keys and focus. C can come while the
  // mouse is down on another word, before the press that left the last input is let go: that one is saved first, and the press
  // is over, so the caret stays on the word being corrected.
  const correct = () => {
    leaveCorrection();
    saveTyped();
    press = null;
    correcting = drawnWords[cursor.caret]!;
    correction.value = correcting.text;
    correction.setCustomValidity("");
    correction.hidden = false;
    correction.scrollIntoView({ block: "nearest" });
    correction.focus({ preventScroll: true });
    correction.select();
  };

  const closeCorrection = () => {
    correction.hidden = true;
    list.focus({ preventScroll: true });
  };

  // Left for something else in the window, what was typed is saved, as Enter does. When it's the window that's left, to look
  // up how a name is spelled, it stays as it is.
  correction.addEventListener("blur", () => {
    if (correction.hidden || document.activeElement === correction) return;
    leaveCorrection();
    afterPress(saveTyped);
  });
  correction.addEventListener("input", () => correction.setCustomValidity(""));
  correction.addEventListener("keydown", (event) => {
    if (event.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return;
    event.preventDefault();
    if (event.key === "Enter") {
      const refused = editing.fixWord(placeOf(correcting, drawnWords), correction.value);
      if (refused) {
        correction.setCustomValidity(shown.fixRefusals[refused]);
        correction.reportValidity();
        return;
      }
      render();
    }
    closeCorrection();
  });

  // Cutting and putting back, each said to a screen reader.

  /** Runs an edit, then says what it did: how many words went or came back, and the seconds. */
  const editAndSay = <Result>(edit: () => Result): Result => {
    const [before, secondsBefore] = [states, secondsSaved(editing.cuts)];
    const result = edit();
    render();
    const moved = changedIndexes(before, states);
    const seconds = secondsSaved(editing.cuts) - secondsBefore;
    if (seconds > 0) announce(shown.cutDone(moved.filter((index) => states[index] === "cut").length, seconds));
    else if (seconds < 0) announce(shown.putBackDone(moved.filter((index) => states[index] === "kept").length, -seconds));
    return result;
  };

  const cutSelection = () => {
    const range = selectedRange(cursor);
    if (!range) return;
    const refused = editAndSay(() => editing.cutWords(range.first, range.last));
    list.focus({ preventScroll: true });
    if (refused) {
      refusal = shown.refusals[refused];
      showSelection();
      announce(refusal);
      return;
    }
    // Heard at once: a second either side of what went (clip-view.ts), the selection kept so the bar offers Put back.
    const covering = editing.cutsCovering(range.first, range.last);
    if (covering.length) host.hearCut({ start: Math.min(...covering.map((each) => each.start)) as Flicks, end: Math.max(...covering.map((each) => each.end)) as Flicks });
  };

  const putBack = (of: "selection" | "caret") => {
    const range = of === "selection" ? selectedRange(cursor) : { first: cursor.caret, last: cursor.caret };
    if (!range) return;
    editAndSay(() => editing.putBack(range.first, range.last));
    list.focus({ preventScroll: true });
  };

  /** A pause or "um" cut, or put back when it's cut, as one click does. */
  const toggleMark = (mark: Mark) => {
    editAndSay(() => {
      if (mark.kind === "pause") {
        if (mark.pill.covered) {
          if (mark.pill.canPutBack) editing.putBackStretch(mark.pill.cut);
        } else host.cutMark(mark.pill.cut);
      } else if (states[mark.index] === "kept") host.cutMark(mark.filler.cut);
      else {
        const stretch = fillerStretch(mark.filler);
        if (editing.canPutBackStretch(stretch)) editing.putBackStretch(stretch);
      }
    });
  };

  const caretMark = (): Mark | null => {
    const pill = cursor.pause ? pillOf(cursor.pause) : undefined;
    if (pill) return { kind: "pause", pill };
    const filler = cursor.pause ? undefined : fillerAt.get(cursor.caret);
    return filler ? { kind: "um", index: cursor.caret, filler } : null;
  };

  // The keys.

  /** The word on the line above or below the caret nearest it across, as text editors move. */
  const lineTarget = (direction: Direction): number => {
    if (!caretElement) return cursor.caret;
    const from = caretElement.getBoundingClientRect();
    const centre = from.left + from.width / 2;
    const forward = direction === "forward";
    let [best, nearest, lineTop] = [cursor.caret, Infinity, null as number | null];
    for (let index = forward ? cursor.caret + (cursor.pause ? 0 : 1) : cursor.caret - 1; index >= 0 && index < spans.length; index += forward ? 1 : -1) {
      const box = spans[index]!.getBoundingClientRect();
      if (forward ? box.top < from.bottom - 2 : box.bottom > from.top + 2) continue;
      lineTop ??= box.top;
      if (Math.abs(box.top - lineTop) > 2) break;
      const distance = Math.abs(box.left + box.width / 2 - centre);
      if (distance < nearest) [best, nearest] = [index, distance];
    }
    return best;
  };

  const playFrom = () => {
    const range = selectedRange(cursor);
    const start = range ? drawnWords[range.first]!.start : cursor.pause ? cursor.pause.start : drawnWords[cursor.caret]?.start;
    if (start !== undefined) host.playOrPause(secondsOf(start));
  };

  const run = (command: TranscriptCommand) => {
    const speak = "extend" in command && command.extend;
    switch (command.kind) {
      case "step": return setCursor(step(cursor, layout, command.direction, command), { scroll: true, speak });
      case "sentence": return setCursor(sentenceStep(cursor, layout, command.direction, command), { scroll: true, speak });
      case "line": return setCursor(moveTo(cursor, lineTarget(command.direction), command), { scroll: true, speak });
      case "end": return setCursor(moveTo(cursor, command.direction === "back" ? 0 : spans.length - 1, command), { scroll: true, speak });
      case "select-all": return setCursor(selectAll(layout), { speak: true });
      case "clear": return setCursor(clearSelection(cursor));
      case "play": return playFrom();
      case "cut": return cutSelection();
      case "correct": return correct();
      case "put-back": return putBack(command.of);
      case "toggle-mark": {
        const mark = caretMark();
        return mark ? toggleMark(mark) : undefined;
      }
      case "find": return openFind();
      case "find-again": return goToMatch(command.direction, { selectShown: false });
      case "nothing": return;
    }
  };

  list.addEventListener("keydown", (event) => {
    const range = selectedRange(cursor);
    const command = transcriptCommand(keyPress(event), { holding: holdingOf(states, range), caretOnMark: caretMark() !== null,
      singleWord: singleWord(cursor), caretCut: !cursor.pause && states[cursor.caret] === "cut", searched: query !== "" }, mac);
    if (!command) {
      if (event.key === "Escape" && !findBar.hidden) closeFind();
      return; // S, undo and redo go on to the window
    }
    // The transcript's keys stop here: the window's handler never also takes a timeline piece (key-routing.ts).
    event.preventDefault();
    event.stopPropagation();
    run(command);
  });

  // In the transcript but off its words (the bars' buttons): Delete is still the selection's, never a timeline piece's,
  // and Space and Enter press the button rather than play.
  view.addEventListener("keydown", (event) => {
    const target = event.target as Element;
    if (target === list || target.closest("input")) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat && holdingOf(states, selectedRange(cursor)) !== "cut") cutSelection();
    } else if (event.key === " " || event.key === "Enter") event.stopPropagation();
  });

  // The mouse: a press and drag selects; a click puts the caret on a word, selects a cut one, and cuts or puts back a
  // pause or an "um"; a double-click selects a word, as in any text; Shift-click reaches from the caret.

  const optionAt = (node: Element | null): Option | null => {
    const option = node?.closest<HTMLElement>(".word, .pause");
    if (!option || !list.contains(option)) return null;
    if (option.id.startsWith(WORD_ID)) return { kind: "word", index: Number(option.id.slice(WORD_ID.length)) };
    const pill = pills.find((each) => each.element === option);
    return pill ? { kind: "pause", pill } : null;
  };

  list.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const option = optionAt(event.target as Element);
    if (!option) return;
    list.focus({ preventScroll: true });
    if (event.shiftKey) {
      const next = option.kind === "word"
        ? moveTo(cursor, option.index, { extend: true })
        : extendToPause(cursor, option.pill.before, spans.length);
      setCursor(next, { speak: true });
      return;
    }
    press = { option, dragged: false, detail: event.detail };
    list.setPointerCapture(event.pointerId);
  });
  // PointerEvent.detail is 0 per the Pointer Events spec in Chromium; the mouse click count arrives on the matching
  // mousedown right after pointerdown, before pointerup.
  list.addEventListener("mousedown", (event) => {
    if (press && event.button === 0 && event.detail > press.detail) press.detail = event.detail;
  });
  list.addEventListener("pointermove", (event) => {
    if (!press) return;
    const over = optionAt(document.elementFromPoint(event.clientX, event.clientY));
    if (over?.kind !== "word") return;
    const from = press.option.kind === "word" ? press.option.index : press.option.pill.before;
    if (!press.dragged && press.option.kind === "word" && over.index === from) return;
    press.dragged = true;
    setCursor(select(from, over.index));
  });
  list.addEventListener("pointerup", () => {
    const done = press;
    press = null;
    if (!done) return;
    if (!done.dragged) return click(done.option, done.detail);
    showSelection(); // the bar, kept out of the way while dragging
    announceSelection();
  });
  list.addEventListener("pointercancel", () => (press = null));

  const click = (option: Option, detail: number) => {
    if (option.kind === "pause") {
      setCursor({ caret: option.pill.before, anchor: null, pause: option.pill.cut });
      if (shouldToggleMark(detail)) toggleMark(option);
      return;
    }
    const index = option.index;
    const doubled = !shouldToggleMark(detail);
    const filler = fillerAt.get(index);
    if (filler && !doubled) {
      setCursor(moveTo(cursor, index, { extend: false }));
      toggleMark({ kind: "um", index, filler });
      return;
    }
    if (!filler) host.seek(secondsOf(drawnWords[index]!.start));
    // One word double-clicked, or a cut one clicked, is selected, so the bar offers to cut, put back or correct it.
    if (doubled || states[index] === "cut") setCursor(select(index, index), { speak: true });
    else setCursor(moveTo(cursor, index, { extend: false }));
  };

  // Find.

  /** The matches of what's typed, lit while the find bar is open. */
  const search = () => {
    phrases ??= phraseIndex(drawnWords);
    matches = findPhrase(phrases, query);
    for (const span of litMatches) span.classList.remove("found");
    litMatches = findBar.hidden ? [] : matches.flatMap((match) => spans.slice(match.first, match.last + 1));
    for (const span of litMatches) span.classList.add("found");
  };

  /** The match `current` outlined, with its count; and in view, or selected too, when asked. */
  const showMatch = (how: "outlined" | "in view" | "selected") => {
    for (const span of currentMatchSpans) span.classList.remove("found-current");
    const match = matches[current];
    findCount.textContent = !query ? "" : match ? shown.find.count(current + 1, matches.length) : shown.find.none;
    currentMatchSpans = match ? spans.slice(match.first, match.last + 1) : [];
    for (const span of currentMatchSpans) span.classList.add("found-current");
    if (match && how === "selected") setCursor(select(match.first, match.last), { scroll: true });
    else if (how === "in view") currentMatchSpans[0]?.scrollIntoView({ block: "nearest" });
  };

  const matchSelected = (match: Match | undefined, range: WordRange | null) =>
    match !== undefined && range?.first === match.first && range.last === match.last;

  /** The matches of what's typed, showing the first from the opening caret on. */
  const findMatches = () => {
    search();
    current = matchAt(matches, drawnWords, findFrom);
    showMatch("in view");
    justFound = true;
  };

  /** The same once the words have changed, on the match whose first word was said at `shown`, or on the next one if that's
   * gone. It only counts and outlines: the selection and the view stay where they are, since the words change while the
   * person reads elsewhere, and as they press the button meant for the words they've selected. */
  const findMatchesAgain = (shown = findFrom) => {
    search();
    current = matchAt(matches, drawnWords, shown);
    showMatch("outlined");
  };

  /** The next or previous match, selected. In the find bar, the first Enter selects the match typing found
   * (`selectShown`); after that, and with ⌘G from the words, it moves on from the selection or the caret, wherever the person
   * has put them. */
  const goToMatch = (direction: Direction, { selectShown }: { selectShown: boolean } = { selectShown: true }) => {
    if (!query) return;
    if (!phrases) search();
    const range = selectedRange(cursor);
    const shownMatch = matches[current];
    if (direction === "forward" && justFound && selectShown && !matchSelected(shownMatch, range)) return showMatch("selected");
    // From the selection, the words having changed perhaps since `current` was shown. The next one after a match can start
    // inside it.
    const onMatch = matches.some((match) => matchSelected(match, range));
    const forwardFrom = range ? (onMatch ? range.first : range.last) + 1 : cursor.caret;
    const from = direction === "forward" ? forwardFrom : (range ? range.first : cursor.caret);
    current = matchFrom(matches, from, direction);
    showMatch("selected");
  };

  findInput.addEventListener("input", () => {
    query = findInput.value;
    findMatches();
  });
  findInput.addEventListener("keydown", (event) => {
    const command = findCommand(keyPress(event), mac);
    if (!command) return;
    event.preventDefault();
    event.stopPropagation();
    if (command.kind === "match") goToMatch(command.direction);
    else if (command.kind === "select-text") findInput.select();
    else closeFind();
  });

  function openFind(): void {
    findFrom = drawnWords[cursor.caret]?.start ?? 0;
    findBar.hidden = false;
    findInput.focus();
    findInput.select();
    if (query) findMatches();
  }

  function closeFind(): void {
    findBar.hidden = true;
    for (const span of [...litMatches, ...currentMatchSpans]) span.classList.remove("found", "found-current");
    [litMatches, currentMatchSpans] = [[], []];
    list.focus({ preventScroll: true });
  }

  return {
    element: view,
    render,
    openFind,
    clearSelection: () => setCursor(clearSelection(cursor)),
    at(seconds) {
      const now = flicksOf(seconds);
      let [low, high] = [0, drawnWords.length - 1];
      let found: HTMLElement | null = null;
      while (low <= high) {
        const middle = (low + high) >> 1;
        const word = drawnWords[middle]!;
        if (now < word.start) high = middle - 1;
        else if (now >= word.end) low = middle + 1;
        else {
          found = spans[middle] ?? null;
          break;
        }
      }
      if (found === lit) return;
      lit?.classList.remove("said");
      found?.classList.add("said");
      lit = found;
    },
  };
}
