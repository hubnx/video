/**
 * Films the Short "long pauses cut in one click, each one kept or undone" (films.md row 2): hubnx Video opens the demo
 * talk (../make-talk.ts), its long pauses marked in the transcript; Clean up cuts them all; one is clicked back; the
 * preview plays across a cut that stays. The app runs behind as every check does, in the light theme, its page zoomed
 * 1.5 times in a 2400 × 1350 window, so the 1600 × 900 layout the demo shows is recorded sharp enough to crop for a
 * phone. Each step's moment, the boxes the Short crops, the edit's kept pieces and the words heard go in plan.json,
 * which compose.ts reads.
 *
 *   pnpm build && taskpolicy -b pnpm exec node scripts/demo/shorts/pauses.ts
 *
 * Into video/local/films/pauses/film/: raw.webm and plan.json.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { _electron as electron, type Locator } from "playwright-core";
import { appFolder, electronEnvironment, electronProgram, watchFrontmost } from "../../start.ts";

const stillBehind = watchFrontmost();
const local = path.resolve(appFolder, "..", "local");
const out = path.join(local, "films", "pauses", "film");
const talk = path.join(local, "demo", "talk", "talk.mp4");
const LAYOUT = { width: 1600, height: 900 };
const ZOOM = 1.5;
const WINDOW = { width: LAYOUT.width * ZOOM, height: LAYOUT.height * ZOOM };
const FLICKS = 705_600_000;
if (!existsSync(talk)) throw new Error(`no ${talk}: run scripts/demo/make-talk.ts first`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const appData = path.join(local, "app-data");
rmSync(appData, { recursive: true, force: true }); // a first run, as a person's
const app = await electron.launch({ executablePath: electronProgram(), args: [appFolder], env: electronEnvironment() as Record<string, string>,
  recordVideo: { dir: out, size: WINDOW } });
const marks: Record<string, number> = {};
let zero = 0;
const mark = (name: string) => {
  marks[name] = (Date.now() - zero) / 1000;
  console.log(`${marks[name]!.toFixed(1)} s  ${name}`);
};
/** A box in the 1600 × 900 layout's own pixels. */
const box = async (locator: Locator) => {
  const found = await locator.boundingBox();
  if (!found) throw new Error(`no box for ${locator}`);
  return found;
};
let plan: Record<string, unknown> = {};
try {
  const page = await app.firstWindow();
  zero = Date.now();
  await app.evaluate(({ BrowserWindow, nativeTheme }, { size }) => {
    nativeTheme.themeSource = "light";
    const window = BrowserWindow.getAllWindows()[0]!;
    window.setContentSize(size.width, size.height);
  }, { size: WINDOW });
  await page.getByRole("heading", { name: "Drop a video here" }).waitFor();
  // Zoomed once the page has loaded: a zoom set before is reset by the page's first load.
  await app.evaluate(({ BrowserWindow }, zoom) => BrowserWindow.getAllWindows()[0]!.webContents.setZoomFactor(zoom), ZOOM);
  await page.waitForFunction((width) => Math.abs(innerWidth - width) <= 2, LAYOUT.width, { timeout: 10_000 }).catch(() => undefined);
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  if (Math.abs(viewport.width - LAYOUT.width) > 2 || Math.abs(viewport.height - LAYOUT.height) > 2) throw new Error(`the layout is ${viewport.width} × ${viewport.height}, not 1600 × 900: the window was clamped`);
  await app.evaluate(({ dialog }, chosen) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [chosen] });
  }, talk);
  await page.getByRole("button", { name: "Choose a video" }).click();
  const cleanUp = page.getByRole("button", { name: /^Clean up: \d+ silences?$/ });
  await cleanUp.waitFor({ timeout: 10 * 60_000 });
  await page.getByRole("radio", { name: "Word by word" }).click();
  await page.waitForTimeout(1500);
  const silences = Number(/(\d+)/.exec(await cleanUp.innerText())![1]);
  const row = await box(page.locator(".cleanup .cleanup-row").first());
  const transcript = await box(page.locator(".clip-side .transcript"));
  const pauses = page.locator(".transcript .pause");
  const pauseAt = async (index: number) => ({ from: Number(await pauses.nth(index).getAttribute("data-from")), to: Number(await pauses.nth(index).getAttribute("data-to")) });
  mark("marked");
  await page.waitForTimeout(3000);
  mark("cut");
  await cleanUp.click();
  await page.locator(".transcript .pause.cut").first().waitFor();
  const shorter = Number(/([\d.]+) s/.exec(await page.locator(".cleanup-saved").innerText())![1]);
  await page.waitForTimeout(3000);
  // The second pause comes back; the third stays cut, and the preview plays across it.
  mark("putBack");
  await pauses.nth(1).click();
  await page.waitForFunction(() => !document.querySelectorAll(".transcript .pause")[1]?.classList.contains("cut"));
  const putBack = await box(pauses.nth(1));
  await page.waitForTimeout(3000);
  // From the start of the clause before the cut ("one to tell a story, and one just for fun.") to the end of the
  // sentence after it, so what's heard is whole sentences joined where the pause was.
  const across = await pauseAt(2);
  const next = await pauseAt(3);
  const words = await page.locator(".transcript .word").evaluateAll((spans) => spans.map((span) => Number((span as HTMLElement).dataset.start)));
  const before = words.filter((start) => start < across.from);
  const from = Math.max(0, before[before.length - 10]! - 0.15);
  await page.locator(".preview-bar").evaluate((bar: HTMLInputElement, value) => {
    bar.value = String(value);
    bar.dispatchEvent(new Event("input"));
  }, from);
  await page.waitForTimeout(600);
  mark("play");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  // Played to the next pause, however slowly the clock runs at background priority.
  const until = next.from + 0.1;
  await page.waitForFunction((end) => Number((document.querySelector(".preview-bar") as HTMLInputElement).value) >= end, until, { timeout: 60_000, polling: 50 });
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  mark("played");
  const reached = Number(await page.locator(".preview-bar").inputValue());
  await page.waitForTimeout(3000);
  mark("end");
  const heard = await page.locator(".transcript .word").evaluateAll((spans) => spans.map((span) => ({ text: span.textContent ?? "", start: Number((span as HTMLElement).dataset.start) })));
  plan = { layout: LAYOUT, zoom: ZOOM, marks, silences, shorter, boxes: { row, transcript, putBack }, play: { from, reached, across }, heard };
} finally {
  await app.close(); // the recording is written on close
}
// What the edit took out, from the project the app saved as it went (the edit as the preview played it), in seconds
// of the clip; compose.ts keeps the rest.
const projectFile = readdirSync(appData, { recursive: true, withFileTypes: true }).find((entry) => entry.name === "project.hubnxvideo");
if (!projectFile) throw new Error("the app saved no project");
const project = JSON.parse(readFileSync(path.join(projectFile.parentPath, projectFile.name), "utf8")) as { edit: { removed: { start: number; end: number }[] } };
plan.removed = project.edit.removed.map((stretch) => ({ from: stretch.start / FLICKS, to: stretch.end / FLICKS })).sort((one, other) => one.from - other.from);
const recorded = readdirSync(out).find((name) => name.endsWith(".webm"));
if (recorded) renameSync(path.join(out, recorded), path.join(out, "raw.webm"));
writeFileSync(path.join(out, "plan.json"), JSON.stringify(plan, null, 1));
const front = stillBehind();
if (front) throw new Error(`the screen was taken: ${front}`);
console.log(`filmed: ${recorded ? "raw.webm" : "NO RECORDING"}, ${Object.keys(marks).length} marks, ${(plan.removed as unknown[]).length} stretches taken out`);
