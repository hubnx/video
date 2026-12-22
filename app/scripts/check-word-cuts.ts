/**
 * 1.2's check (docs/design/1.2-edit-by-transcript.md › How it's built › Tests), the app run behind and driven as a person
 * drives it, on a real talk (a minute of AMI talk, local/transcript-check/talk-60s.mp4, unless --talk names another):
 *   - words selected by dragging and by the keys (Shift+arrow, ⌥⇧ by sentence, ⌘A, Esc), with the bar over them;
 *   - Delete cutting only those words, never a timeline piece, even held; Put back from the bar and with Enter;
 *   - a double-click selecting one word; Correct and C editing it, Find seeing the correction and undo restoring the
 *     heard word;
 *   - L and K playing and stopping from the words, and Space right after a click on the position bar or a button, which
 *     Space presses instead once Tab has reached it;
 *   - ⌘F finding a phrase, Enter selecting it, Esc then Delete cutting it; undo and redo;
 *   - after each step, the transcript's states: the words struck, the bar's buttons, what a screen reader is told;
 *   - the export's length equal to the preview's (the timeline's `data-length`), within 0.1 s;
 *   - axe-core on the transcript, in light and dark (hubnx-apps local/test's copy, or --axe <axe.min.js>);
 *   - with --hour, an hour-long talk's timings: Delete, undo and one played frame under 50 ms, a spacing change under 100.
 *     Run that at normal priority, never under taskpolicy -b, where the clock runs slow (the project's rules › Traps). The hour
 *     talk is made once from the long-talk timing's 20 minutes, three times over (scripts/time-long-talk.ts makes those),
 *     or named with --hour <file>; hearing it takes several minutes.
 * Into video/local/word-cuts-check/ (emptied each run, but for the hour talk in talk/); screenshots
 * local/screens/12-word-cuts-*.png; one WORD_CUTS_TIMINGS line with --hour.
 *
 *   pnpm build && pnpm exec node scripts/check-word-cuts.ts [--talk <file>] [--axe <axe.min.js>] [--hour [<file>]]
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { _electron as electron, type ElectronApplication, type Locator, type Page } from "playwright-core";
import { programName, targetOf } from "../electron/targets.ts";
import { type Flicks, flicksOf, secondsOf } from "../src/shared/time.ts";
import type { Transcript } from "../src/shared/transcript.ts";
import { findPhrase, matchFrom, phraseIndex } from "../src/transcript-find.ts";
import { words } from "../src/words.ts";
import { cleanUpWithOrWithoutPauses } from "./cleanup-labels.ts";
import { appFolder, electronEnvironment, electronProgram, oursRunning, watchFrontmost } from "./start.ts";

const stillBehind = watchFrontmost();
const local = path.resolve(appFolder, "..", "local");
const folder = path.join(local, "word-cuts-check");
/** The value after a flag, or `fallback` when the flag has none; undefined when the flag isn't given. */
const option = (flag: string, fallback?: string): string | undefined => {
  const at = process.argv.indexOf(flag);
  if (at < 0) return undefined;
  const value = process.argv[at + 1];
  return value && !value.startsWith("--") ? path.resolve(value) : fallback;
};
const talk = option("--talk") ?? path.join(local, "transcript-check", "talk-60s.mp4");
const axeFile = option("--axe") ?? path.resolve(appFolder, "..", "..", "local", "test", "node_modules", "axe-core", "axe.min.js");
const hourTalk = option("--hour", path.join(folder, "talk", "talk-60min.mp4"));
const ffprobe = path.join(local, "ffmpeg-for-app", targetOf(process.platform, process.arch), programName(process.platform, "ffprobe"));
/** What a press may take on an hour's talk: a key pressed while editing (Delete, undo) and a played frame keep under 50 ms;
 * a spacing change re-places every pause cut at once from one click, so it gets the 100 ms under which a click still feels
 * instant (measured 2026-12-03: 96 ms, then 50 ms once the quiet stretches were worked out once per sound map). */
const BUDGET_MS = { deleteMs: 50, undoMs: 50, spacingMs: 100, frameMs: 50 } as const;
for (const needed of [talk, axeFile, ffprobe]) if (!existsSync(needed)) throw new Error(`WORD_CUTS_INPUT_MISSING: ${needed}`);

const failures: string[] = [];
/** Whether macOS ever listed our app as running while a talk was open: a watch that saw nothing measured nothing. */
let sawOurs = process.platform !== "darwin";
const expect = (ok: boolean, what: string) => {
  console.log(`${ok ? "ok" : "FAIL"}: ${what}`);
  if (!ok) failures.push(what);
};

mkdirSync(folder, { recursive: true });
for (const entry of readdirSync(folder)) if (entry !== "talk") rmSync(path.join(folder, entry), { recursive: true, force: true });

/** The app, from a first run, with `clip` open and its transcript finished (the clean-up panel shows once it is). */
async function openTalk(clip: string, work: (app: ElectronApplication, page: Page) => Promise<void>): Promise<void> {
  rmSync(path.join(local, "app-data"), { recursive: true, force: true });
  const app = await electron.launch({ executablePath: electronProgram(), args: [appFolder], env: electronEnvironment() as Record<string, string> });
  try {
    const page = await app.firstWindow();
    page.on("pageerror", (error) => failures.push(`window error: ${error.message}`));
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.setSize(1280, 800));
    await page.getByRole("heading", { name: words.start.heading }).waitFor();
    await app.evaluate(({ dialog }, chosen) => {
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [chosen] });
    }, clip);
    await page.getByRole("button", { name: words.start.choose }).click();
    const cleanUp = page.getByRole("button", { name: cleanUpWithOrWithoutPauses });
    await cleanUp.or(page.locator(".clip-problem:not([hidden])")).first().waitFor({ timeout: 60 * 60_000 });
    if (await page.locator(".clip-problem").isVisible()) throw new Error(`the app said: ${await page.locator(".clip-problem").innerText()}`);
    await page.locator(".preview-canvas[data-drawn]").waitFor();
    sawOurs ||= oursRunning();
    await work(app, page);
  } finally {
    await app.close();
  }
}

const transcriptWords = (page: Page) => page.getByRole("listbox", { name: words.transcript.words }).locator(".word");
const struck = (page: Page) => page.locator(".transcript .word.removed").count();
const selected = (page: Page) => page.locator(".transcript .word[aria-selected=true]").count();
/** The first word from `index` that's neither cut nor a possible "um", which a click would cut. */
const plainWord = async (page: Page, index: number) =>
  transcriptWords(page).nth(await transcriptWords(page).evaluateAll((spans, from) => spans.findIndex((span, at) => at >= from && !span.matches(".filler, .removed")), index));
const editSeconds = async (page: Page) => Number(await page.locator(".timeline-canvas").getAttribute("data-length"));
const bar = (page: Page) => page.getByRole("toolbar", { name: words.transcript.bar });

async function heard(page: Page, expected: string): Promise<boolean> {
  return page.waitForFunction((message) => document.querySelector(".transcript .visually-hidden[aria-live]")?.textContent === message, expected, { timeout: 5000 })
    .then(() => true, () => false);
}

/** Whether the preview's button comes to say `name`: Pause while it plays, Play once it has stopped. */
async function playButtonSays(page: Page, name: string): Promise<boolean> {
  return page.getByRole("button", { name, exact: true }).waitFor({ timeout: 5000 }).then(() => true, () => false);
}

async function drag(page: Page, from: Locator, to: Locator): Promise<void> {
  await from.scrollIntoViewIfNeeded();
  const [start, end] = [await from.boundingBox(), await to.boundingBox()];
  if (!start || !end) throw new Error("a word to drag across isn't on screen");
  await page.mouse.move(start.x + 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width - 2, end.y + end.height / 2, { steps: 8 });
  await page.mouse.up();
}

/** axe-core's WCAG 2.2 AA findings on the transcript. The window's CSP refuses inline scripts, so axe goes in through
 * Playwright's own evaluation, which the page's CSP doesn't govern. */
async function axeFindings(page: Page): Promise<string[]> {
  await page.evaluate(readFileSync(axeFile, "utf8"));
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (on: Element, options: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.querySelector(".transcript")!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((each) => `${each.id} (${each.nodes.length}: ${each.nodes[0]?.target.join(" ")})`);
  });
}

async function exportTo(app: ElectronApplication, page: Page, file: string): Promise<void> {
  await page.getByRole("button", { name: words.export.open, exact: true }).first().click();
  const dialog = page.locator("dialog.export");
  await app.evaluate(({ dialog: dialogs }, chosen) => {
    dialogs.showSaveDialog = async () => ({ canceled: false, filePath: chosen });
  }, file);
  await dialog.getByRole("button", { name: words.export.change }).click();
  await dialog.locator(".export-place-name").filter({ hasText: path.basename(file) }).waitFor({ timeout: 10_000 });
  await dialog.getByRole("radio", { name: words.export.captionOutputs.none }).click();
  await dialog.getByRole("button", { name: words.export.start, exact: true }).click();
  await dialog.locator(".dialog-status").filter({ hasText: /Saved as|didn't finish|Stopped/ }).waitFor({ timeout: 20 * 60_000 });
  expect((await dialog.locator(".dialog-status").innerText()).startsWith("Saved as"), "the edit exported");
  await dialog.getByRole("button", { name: words.export.close }).click();
}

try {
  await openTalk(talk, async (app, page) => {
    const list = page.getByRole("listbox", { name: words.transcript.words });
    const all = await transcriptWords(page).count();
    expect(all > 80 && (await list.getAttribute("aria-multiselectable")) === "true", `the talk's ${all} words, in one multi-select listbox`);
    const lengthBefore = await editSeconds(page);

    // By dragging: five words, the bar over them, Delete cutting just those.
    await drag(page, await plainWord(page, 10), transcriptWords(page).nth(14));
    expect((await selected(page)) === 5 && (await bar(page).getByRole("button", { name: words.transcript.cutWords }).isVisible()), "a drag selected five words, the bar offering Cut");
    const clipId = (await page.locator(".clip").getAttribute("data-clip"))!;
    const transcript = JSON.parse(readFileSync(path.join(local, "app-data", "clips", clipId, "transcript.json"), "utf8")) as Transcript;
    const selectionSeconds = secondsOf((transcript.words[14]!.end - transcript.words[10]!.start) as Flicks);
    expect(await heard(page, words.transcript.selected(5, selectionSeconds)), "the selection was said");
    await page.screenshot({ path: path.join(local, "screens", "12-word-cuts-selected-laptop-light.png") });
    // Heard at once, a second either side, then stopped by itself: in 1.2.0 it played on to the clip's end. Those two
    // seconds are watched for from before the key: on a busy computer they can be over before the next look.
    const playing = page.getByRole("button", { name: words.preview.pause, exact: true }).waitFor({ timeout: 60_000 }).then(() => true, () => false);
    await page.keyboard.press("Delete");
    expect((await struck(page)) === 5, `Delete struck the five words through (${await struck(page)})`);
    expect(await playing, "what's around the cut played at once");
    await page.getByRole("button", { name: words.preview.play, exact: true }).waitFor({ timeout: 60_000 });
    const stoppedAt = Number(await page.locator(".preview-bar").inputValue());
    const nextWord = Number(await transcriptWords(page).nth(15).getAttribute("data-start"));
    expect(stoppedAt > nextWord - 0.5 && stoppedAt < nextWord + 1.5, `the cut was heard round and stopped at ${stoppedAt.toFixed(2)} s, about a second past it (the next word at ${nextWord.toFixed(2)} s)`);
    // Round back to flicks so a cut halfway between tenths rounds the same way as in the window.
    const cutSeconds = secondsOf(flicksOf(lengthBefore - (await editSeconds(page))));
    expect(cutSeconds > 0.3 && cutSeconds < 6, `the edit is ${cutSeconds.toFixed(2)} s shorter: the words, never a timeline piece`);
    expect(await heard(page, words.transcript.cutDone(5, cutSeconds)), "the cut was said");
    expect(await bar(page).getByRole("button", { name: words.transcript.putBackWords }).isVisible(), "the bar now offers Put back");
    await page.screenshot({ path: path.join(local, "screens", "12-word-cuts-cut-laptop-light.png") });
    await bar(page).getByRole("button", { name: words.transcript.putBackWords }).click();
    expect((await struck(page)) === 0 && Math.abs((await editSeconds(page)) - lengthBefore) < 0.001, "Put back brought them back, the edit as long as before");

    // By the keys: a caret, Shift+arrow word by word, ⌥⇧ to the sentence's end; Delete, then Enter puts back.
    await (await plainWord(page, 20)).click();
    for (let presses = 0; presses < 3; presses++) await page.keyboard.press("Shift+ArrowRight");
    expect((await selected(page)) === 3, `Shift+arrow selected word by word (${await selected(page)})`);
    await page.keyboard.press("Alt+Shift+ArrowRight");
    const sentence = await selected(page);
    expect(sentence >= 3, `⌥⇧→ reached the sentence's end (${sentence} words)`);
    await page.keyboard.press("Delete");
    expect((await struck(page)) === sentence, "Delete cut the keyboard's selection");
    await page.keyboard.press("Enter");
    expect((await struck(page)) === 0, "Enter put it back");
    await page.keyboard.press("Escape");
    expect((await selected(page)) === 0, "Esc cleared the selection");

    // A double-click selects its word, so the bar offers Correct, as the hint over the words says.
    const doubled = await plainWord(page, 30);
    await doubled.dblclick();
    expect((await selected(page)) === 1 && (await doubled.getAttribute("aria-selected")) === "true" && (await bar(page).getByRole("button", { name: words.transcript.correct }).isVisible()),
      "a double-click selected its word, the bar offering Correct");
    // What's typed is kept when a button is pressed, saved once the mouse button is let go: nothing moves from under it before
    // its click counts.
    const heardAs = await doubled.innerText();
    const typing = page.getByRole("textbox", { name: words.transcript.correctionLabel });
    const [undoButton, redoButton] = [words.cleanup.undo, words.cleanup.redo].map((name) => page.getByRole("button", { name, exact: true }));
    await bar(page).getByRole("button", { name: words.transcript.correct }).click();
    await typing.fill("hubnx");
    await undoButton!.hover();
    await page.mouse.down();
    expect((await typing.isHidden()) && (await doubled.innerText()) === heardAs, "no word changed while Undo was being pressed");
    await page.mouse.up();
    expect((await doubled.innerText()) === heardAs, "let go, the correction was saved and Undo took it back");
    await redoButton!.click();
    expect((await doubled.innerText()) === "hubnx", "as Redo shows");
    await undoButton!.click();
    // And when another word is clicked, as it is with Enter.
    await doubled.dblclick();
    await bar(page).getByRole("button", { name: words.transcript.correct }).click();
    await typing.fill("hubnx");
    await (await plainWord(page, 60)).click(); // some lines down: the field covers the words after its own
    expect((await doubled.innerText()) === "hubnx" && (await typing.isHidden()), "a click on another word kept the correction being typed");
    await page.keyboard.press("ControlOrMeta+z");
    expect((await doubled.innerText()) === heardAs, "and undo took it back");
    // A pause clicked is cut by that click, though the words are drawn again as it's let go: the correction ends a sentence.
    await doubled.dblclick();
    await bar(page).getByRole("button", { name: words.transcript.correct }).click();
    await typing.fill("hubnx.");
    await list.locator(".pause").last().click();
    expect((await doubled.innerText()) === "hubnx." && (await list.locator(".pause.cut").count()) === 1, "a click on a pause kept the correction and cut the pause");
    for (let undone = 0; undone < 2; undone++) await page.keyboard.press("ControlOrMeta+z");
    expect((await doubled.innerText()) === heardAs && (await list.locator(".pause.cut").count()) === 0, "two undos took both back");
    // L and K go on to the player from the words, where a click leaves the focus. K first: the cut heard above may still
    // be playing.
    await page.keyboard.press("k");
    expect(await playButtonSays(page, words.preview.play), "K stops with the words focused");
    await page.keyboard.press("l");
    expect(await playButtonSays(page, words.preview.pause), "L plays");
    await page.keyboard.press("k");
    expect(await playButtonSays(page, words.preview.play), "and K stops it");
    // The position bar keeps none of the window's keys, and moves with what plays while it has the focus.
    const position = page.locator(".preview-bar");
    await position.click();
    await page.keyboard.press("Space");
    expect(await playButtonSays(page, words.preview.pause), "Space plays right after a click on the position bar");
    const moves = await page.waitForFunction((from) => Number(document.querySelector<HTMLInputElement>(".preview-bar")!.value) > from + 0.5,
      Number(await position.inputValue()), { timeout: 5000 }).then(() => true, () => false);
    expect(moves, "the position bar follows what plays");
    await page.keyboard.press("Space");
    expect(await playButtonSays(page, words.preview.play), "and Space stops it");
    // Held while the talk plays to its end under it, the bar goes to the end once it's let go.
    const barBox = (await position.boundingBox())!;
    await page.mouse.move(barBox.x + barBox.width * 0.97, barBox.y + barBox.height / 2);
    await page.mouse.click(barBox.x + barBox.width * 0.97, barBox.y + barBox.height / 2);
    await page.keyboard.press("Space");
    await playButtonSays(page, words.preview.pause);
    await page.mouse.down();
    const [ended, heldAt] = [await playButtonSays(page, words.preview.play), Number(await position.inputValue())];
    await page.mouse.up();
    const atEnd = await page.waitForFunction(() => {
      const bar = document.querySelector<HTMLInputElement>(".preview-bar")!;
      return Number(bar.max) - Number(bar.value) < 0.1;
    }, undefined, { timeout: 5000 }).then(() => true, () => false);
    expect(ended && heldAt < lengthBefore - 0.5 && atEnd, `let go after the talk had ended under it, the bar goes to the end (held at ${heldAt.toFixed(2)} s)`);
    // S in the same moment as a move splits at the new place, though the frame there isn't decoded yet: Delete then takes
    // everything after it.
    const quarter = lengthBefore / 4;
    await position.evaluate((input: HTMLInputElement, seconds) => {
      input.value = String(seconds);
      input.dispatchEvent(new Event("input"));
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "s", bubbles: true, cancelable: true }));
    }, quarter);
    await page.keyboard.press("Delete");
    expect(Math.abs((await editSeconds(page)) - quarter) < 0.01, `S right after a move of the bar split there (${(await editSeconds(page)).toFixed(2)} s left, ${quarter.toFixed(2)} s expected)`);
    for (let undone = 0; undone < 2; undone++) await page.keyboard.press("ControlOrMeta+z");
    expect(Math.abs((await editSeconds(page)) - lengthBefore) < 0.001, "two undos bring it all back");
    // After a click on a button Space plays, as anywhere; once Tab has reached it, Space presses it. Redo has the split and
    // the deletion to bring back, one at a time.
    const redo = page.getByRole("button", { name: words.cleanup.redo, exact: true });
    await redo.click();
    await page.keyboard.press("Space");
    expect((await playButtonSays(page, words.preview.pause)) && Math.abs((await editSeconds(page)) - lengthBefore) < 0.001, "Space plays after a click on Redo, redoing no more");
    await page.keyboard.press("Space");
    expect(await playButtonSays(page, words.preview.play), "and Space stops it");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    expect(Math.abs((await editSeconds(page)) - quarter) < 0.01 && (await playButtonSays(page, words.preview.play)), "with Redo reached by Tab, Space pressed it and played nothing");
    for (let undone = 0; undone < 2; undone++) await page.keyboard.press("ControlOrMeta+z");
    expect(Math.abs((await editSeconds(page)) - lengthBefore) < 0.001, "and two undos take that back");
    await page.locator(".transcript-words").focus();
    await page.keyboard.press("Escape");
    // A press on the timeline drops the transcript's selection, so the next Delete is plainly the timeline's.
    await page.keyboard.press("Shift+ArrowRight");
    const timelineBox = (await page.locator(".timeline-canvas").boundingBox())!;
    await page.mouse.click(timelineBox.x + timelineBox.width * 0.9, timelineBox.y + timelineBox.height * 0.6);
    expect((await selected(page)) === 0 && (await page.locator(".selection-bar").isHidden()), "a press on the timeline cleared the selection and its bar");
    await page.locator(".transcript-words").focus();

    // A caret alone: Delete does nothing, and a held Delete cuts once.
    const length = await editSeconds(page);
    await page.keyboard.press("Delete");
    expect((await struck(page)) === 0 && (await editSeconds(page)) === length, "Delete with only a caret did nothing");
    await page.keyboard.press("Shift+ArrowRight");
    const selectedWord = list.locator('.word[aria-selected="true"]');
    const original = await selectedWord.innerText();
    const correction = page.getByRole("textbox", { name: words.transcript.correctionLabel });
    await bar(page).getByRole("button", { name: words.transcript.correct }).click();
    expect(await correction.inputValue() === original, "Correct opens with the selected word");
    const wordBox = (await selectedWord.boundingBox())!;
    const inputBox = (await correction.boundingBox())!;
    expect(Math.abs(inputBox.y + inputBox.height / 2 - wordBox.y - wordBox.height / 2) < 2, "the input sits on the selected word's line");
    await correction.fill("   ");
    await correction.press("Enter");
    expect(await correction.evaluate((input: HTMLInputElement) => input.validationMessage) === words.transcript.fixRefusals.empty, "a blank word is refused");
    await correction.fill("hubnx Video");
    await correction.press("Enter");
    expect(await selectedWord.innerText() === "hubnx Video", "a correction stays one selected word");
    await page.keyboard.press("c");
    expect(await correction.inputValue() === "hubnx Video", "C opens with the current text");
    await correction.fill("cancel this");
    await correction.press("Escape");
    expect(await list.evaluate((node) => node === document.activeElement), "Esc returns focus to the words");
    await page.keyboard.press("ControlOrMeta+f");
    await page.getByRole("textbox", { name: words.transcript.find.label }).fill("hubnx Video");
    expect(await selectedWord.evaluate((word) => word.classList.contains("found")), "Find matches the corrected phrase");
    await page.keyboard.press("Escape");
    await page.keyboard.press("ControlOrMeta+z");
    expect(await selectedWord.innerText() === original, "one undo restores the heard word");
    await page.keyboard.press("ControlOrMeta+f");
    expect(await selectedWord.evaluate((word) => !word.classList.contains("found")), "Find drops the undone correction");
    await page.keyboard.press("Escape");

    await page.keyboard.down("Delete");
    for (let repeats = 0; repeats < 5; repeats++) await page.keyboard.down("Delete");
    await page.keyboard.up("Delete");
    expect((await struck(page)) === 1 && length - (await editSeconds(page)) < 3, `a held Delete cut the one word and ran on into nothing (${await struck(page)} struck)`);
    await page.keyboard.press("Enter");

    // ⌘A selects every word.
    await page.keyboard.press("ControlOrMeta+a");
    expect((await selected(page)) === all, "⌘A selected every word");
    await page.keyboard.press("Escape");

    // Find: a phrase, Enter selects it, Esc then Delete cuts it.
    const phrase = `${await transcriptWords(page).nth(40).innerText()} ${await transcriptWords(page).nth(41).innerText()}`;
    await page.keyboard.press("ControlOrMeta+f");
    await page.getByRole("textbox", { name: words.transcript.find.label }).fill(phrase);
    const count = await page.locator(".find-count").innerText();
    const matches = findPhrase(phraseIndex(transcript.words), phrase);
    // Select all left the caret on the last word, and Escape kept it there.
    const current = matchFrom(matches, all - 1, "forward");
    expect(current >= 0 && count === words.transcript.find.count(current + 1, matches.length), `find counted "${phrase}": ${count}`);
    await page.screenshot({ path: path.join(local, "screens", "12-word-cuts-find-laptop-light.png") });
    await page.keyboard.press("Enter");
    const found = await selected(page);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Delete");
    expect(found >= 2 && (await struck(page)) === found, `Enter selected the match, Esc then Delete cut it (${found} words)`);

    // Undo and redo, from the keys.
    await page.keyboard.press("ControlOrMeta+z");
    expect((await struck(page)) === 0, "undo put the match back");
    await page.keyboard.press("ControlOrMeta+Shift+z");
    expect((await struck(page)) === found, "redo cut it again");

    // axe-core, light and dark, with a selection and the find bar open.
    await drag(page, transcriptWords(page).nth(50), transcriptWords(page).nth(53));
    await page.keyboard.press("ControlOrMeta+f");
    for (const theme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await app.evaluate(({ nativeTheme }, chosen) => {
        nativeTheme.themeSource = chosen;
      }, theme);
      const findings = await axeFindings(page);
      expect(findings.length === 0, `axe-core finds nothing on the transcript in ${theme} (${findings.join("; ")})`);
      await page.screenshot({ path: path.join(local, "screens", `12-word-cuts-axe-laptop-${theme}.png`) });
    }
    await page.keyboard.press("Escape");

    // The export is as long as the preview plays.
    const previewSeconds = await editSeconds(page);
    const exported = path.join(folder, "edited.mp4");
    await exportTo(app, page, exported);
    const exportSeconds = Number(execFileSync(ffprobe, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", exported], { encoding: "utf8" }));
    expect(Math.abs(exportSeconds - previewSeconds) < 0.1, `the export lasts ${exportSeconds.toFixed(2)} s, the preview ${previewSeconds.toFixed(2)} s`);
  });

  if (hourTalk) await timeTheHour(hourTalk);
} catch (error) {
  failures.push(error instanceof Error ? error.message : String(error));
}

/** The hour's timings, each from the key to the frame that shows it (two animation frames: the change drawn, then
 * painted), at whatever priority this runs: run it at normal priority for numbers that count. */
async function timeTheHour(file: string): Promise<void> {
  if (!existsSync(file)) {
    const twenty = path.join(local, "long-talk-timing", "talk-20min.mp4");
    if (!existsSync(twenty)) throw new Error(`WORD_CUTS_INPUT_MISSING: ${twenty} (scripts/time-long-talk.ts makes it)`);
    mkdirSync(path.dirname(file), { recursive: true });
    execFileSync(process.env.TEST_FFMPEG ?? "ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-stream_loop", "2", "-i", twenty, "-c", "copy", file]);
  }
  await openTalk(file, async (_app, page) => {
    await page.getByRole("button", { name: cleanUpWithOrWithoutPauses }).click(); // hundreds of cuts, as an hour's edit has
    const total = await transcriptWords(page).count();
    await (await plainWord(page, Math.floor(total / 2))).click();
    for (let presses = 0; presses < 10; presses++) await page.keyboard.press("Shift+ArrowRight");
    const timings = await page.evaluate(async () => {
      const painted = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      const list = document.querySelector<HTMLElement>("[role=listbox]")!;
      const time = async (act: () => void) => {
        const start = performance.now();
        act();
        await painted();
        return performance.now() - start;
      };
      const key = (key: string, more: KeyboardEventInit = {}) => list.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more }));
      const mac = navigator.userAgent.includes("Mac");
      const deleteMs = await time(() => key("Delete"));
      const undoMs = await time(() => key("z", mac ? { metaKey: true } : { ctrlKey: true }));
      const spacingMs = await time(() => document.querySelector<HTMLElement>("[role=radio][data-spacing=relaxed]")!.click());
      // One played frame: the longest gap between frames over two seconds of playing, the transcript and timeline
      // following the time at each.
      const play = document.querySelector<HTMLElement>(".play")!;
      if (play.textContent === "Pause") play.click(); // the cut's second either side may still be playing
      play.click();
      const gaps: number[] = [];
      let last = performance.now();
      await new Promise<void>((resolve) => {
        const started = last;
        const sample = (now: number) => {
          gaps.push(now - last);
          last = now;
          if (now - started < 2000) requestAnimationFrame(sample);
          else resolve();
        };
        requestAnimationFrame(sample);
      });
      play.click();
      const frameMs = gaps.slice(1).sort((one, other) => one - other)[Math.floor((gaps.length - 2) * 0.95)] ?? 0;
      return { deleteMs, undoMs, spacingMs, frameMs, words: list.querySelectorAll(".word").length, cuts: document.querySelectorAll(".pause.cut").length };
    });
    console.log(`WORD_CUTS_TIMINGS ${JSON.stringify(timings)}`);
    for (const name of ["deleteMs", "undoMs", "spacingMs", "frameMs"] as const) {
      expect(timings[name] < BUDGET_MS[name], `${name.replace("Ms", "")} took ${timings[name].toFixed(1)} ms on ${timings.words} words and ${timings.cuts} cut pauses (under ${BUDGET_MS[name]})`);
    }
  });
}

const taken = stillBehind();
if (taken) failures.push(`SCREEN_TAKEN: ${taken}`);
if (!sawOurs) failures.push("WATCHED_NOTHING: macOS never listed our app as running");
if (failures.length) {
  console.error(`WORD_CUTS_CHECK_FAILED:\n${failures.join("\n")}`);
  process.exit(1);
}
console.log("words are selected, cut, put back, found, undone and exported as a person expects, behind, with nothing for axe-core to find");
