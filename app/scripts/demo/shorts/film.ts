/**
 * How every Short is filmed (films.md): hubnx Video opens the demo talk (../make-talk.ts) on a first run, as a person's,
 * behind as every check runs, in the light theme, its page zoomed 1.5 times in a 2400 × 1350 window, so the 1600 × 900
 * layout is recorded sharp enough to crop for a phone. Once the transcript is made and captions are word by word, the
 * Short's own steps run; then each step's moment, what the edit took out when the preview played (from the project the
 * app saves as it goes), the words heard and the Short's own facts go in plan.json, which its cut reads.
 *
 * Into video/local/films/<name>/film/: raw.webm, plan.json and filmed-from.json (the code the take shows; ../filmed-from.ts).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { _electron as electron, type ElectronApplication, type Locator, type Page } from "playwright-core";
import { appFolder, electronEnvironment, electronProgram, watchFrontmost } from "../../start.ts";
import type { Box, FilmPlan } from "./cut.ts";
import { codeHere, filmedFrom } from "../filmed-from.ts";

const LAYOUT = { width: 1600, height: 900 };
const ZOOM = 1.5;
const WINDOW = { width: LAYOUT.width * ZOOM, height: LAYOUT.height * ZOOM };
const FLICKS = 705_600_000;

export interface Filming {
  app: ElectronApplication;
  page: Page;
  /** Notes the moment a step begins, in seconds of the recording. */
  mark(name: string): void;
  /** A part's box in the 1600 × 900 layout's own pixels. */
  box(locator: Locator): Promise<Box>;
  /** Plays the preview from `from` to `until` (seconds of the clip), however slowly the clock runs at background
   * priority, marking "play" and "played"; returns where it stopped. The edit as it plays is the one the cut hears. */
  play(from: number, until: number): Promise<number>;
}

/** Films the Short `name`: `steps` runs in the opened talk and returns its own facts for plan.json, `play` among them. */
export async function filmShort(name: string, steps: (filming: Filming) => Promise<Pick<FilmPlan, "play"> & Record<string, unknown>>): Promise<void> {
  const source = filmedFrom(codeHere(), process.env.FILM_NOT_SHOWN);
  const stillBehind = watchFrontmost();
  const local = path.resolve(appFolder, "..", "local");
  const out = path.join(local, "films", name, "film");
  const talk = path.join(local, "demo", "talk", "talk.mp4");
  if (!existsSync(talk)) throw new Error(`no ${talk}: run scripts/demo/make-talk.ts first`);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, "filmed-from.json"), JSON.stringify(source, null, 1));
  const appData = path.join(local, "app-data");
  rmSync(appData, { recursive: true, force: true }); // a first run, as a person's
  const app = await electron.launch({ executablePath: electronProgram(), args: [appFolder], env: electronEnvironment() as Record<string, string>,
    recordVideo: { dir: out, size: WINDOW } });
  const marks: Record<string, number> = {};
  let zero = 0;
  const mark = (step: string) => {
    marks[step] = (Date.now() - zero) / 1000;
    console.log(`${marks[step]!.toFixed(1)} s  ${step}`);
  };
  const box = async (locator: Locator) => {
    const found = await locator.boundingBox();
    if (!found) throw new Error(`no box for ${locator}`);
    return found;
  };
  let plan: Record<string, unknown> = {};
  const savedRemoved = () => {
    const projectFile = readdirSync(appData, { recursive: true, withFileTypes: true }).find((entry) => entry.name === "project.hubnxvideo");
    if (!projectFile) throw new Error("the app saved no project");
    const project = JSON.parse(readFileSync(path.join(projectFile.parentPath, projectFile.name), "utf8")) as { edit: { removed: { start: number; end: number }[] } };
    return project.edit.removed.map((stretch) => ({ from: stretch.start / FLICKS, to: stretch.end / FLICKS })).sort((one, other) => one.from - other.from);
  };
  let removedWhenPlayed: ReturnType<typeof savedRemoved> | null = null;
  try {
    const page = await app.firstWindow();
    zero = Date.now();
    await app.evaluate(({ BrowserWindow, nativeTheme }, { size }) => {
      nativeTheme.themeSource = "light";
      BrowserWindow.getAllWindows()[0]!.setContentSize(size.width, size.height);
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
    await page.locator(".cleanup:not([hidden])").waitFor({ timeout: 10 * 60_000 }); // the transcript is made
    await page.getByRole("radio", { name: "Word by word" }).click();
    await page.waitForTimeout(1500);
    const bar = page.locator(".preview-bar");
    const play = async (from: number, until: number) => {
      // A cut just made in the transcript plays a second either side of itself (clip-view.ts): stopped first.
      const playing = page.getByRole("button", { name: "Pause", exact: true });
      if (await playing.isVisible()) await playing.click();
      // The project is saved about a second after a change (electron/project-file.ts).
      await page.waitForTimeout(1500);
      removedWhenPlayed = savedRemoved();
      await bar.evaluate((input: HTMLInputElement, value) => {
        input.value = String(value);
        input.dispatchEvent(new Event("input"));
      }, from);
      await page.waitForTimeout(600);
      mark("play");
      // Played and paused from inside the page, frame by frame: a pause sent from here lands late on a busy Mac (8 s of
      // the clip late at a load of 29, 2026-12-03).
      const played = await page.evaluate((end) => new Promise<boolean>((resolve) => {
        const button = document.querySelector<HTMLButtonElement>(".preview-controls .play")!;
        const position = document.querySelector<HTMLInputElement>(".preview-bar")!;
        const giveUp = Date.now() + 90_000;
        button.click();
        const watch = () => {
          if (Number(position.value) >= end) {
            button.click();
            return resolve(true);
          }
          if (Date.now() > giveUp) return resolve(false);
          requestAnimationFrame(watch);
        };
        requestAnimationFrame(watch);
      }), until);
      if (!played) throw new Error(`the preview never reached ${until} s`);
      mark("played");
      return Number(await bar.inputValue());
    };
    const own = await steps({ app, page, mark, box, play });
    const heard = await page.locator(".transcript .word").evaluateAll((spans) => spans.map((span) => ({ text: span.textContent ?? "", start: Number((span as HTMLElement).dataset.start) })));
    plan = { layout: LAYOUT, zoom: ZOOM, marks, heard, ...own };
  } finally {
    await app.close(); // the recording is written on close
  }
  plan.removed = removedWhenPlayed ?? savedRemoved();
  const recorded = readdirSync(out).find((file) => file.endsWith(".webm"));
  if (recorded) renameSync(path.join(out, recorded), path.join(out, "raw.webm"));
  writeFileSync(path.join(out, "plan.json"), JSON.stringify(plan, null, 1));
  const front = stillBehind();
  if (front) throw new Error(`the screen was taken: ${front}`);
  console.log(`filmed: ${recorded ? "raw.webm" : "NO RECORDING"}, ${Object.keys(marks).length} marks, ${(plan.removed as unknown[]).length} stretches taken out`);
}
