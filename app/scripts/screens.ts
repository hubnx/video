/**
 * Screenshots of every screen at window sizes from the smallest the app allows to a wide monitor, light and dark, into
 * video/local/screens/<screen>-<size>-<theme>.png (each run replaces the pictures it takes). Look at each before anyone
 * else does (../../docs/brand.md › Clarity check), then hand them to a fresh reviewer at the feature's gate
 * (docs/product.md › Four gates).
 * The app runs behind, never taking the screen. Run after `pnpm build`:
 *
 *   pnpm exec node scripts/screens.ts
 */
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { _electron as electron, type ElectronApplication, type Page } from "playwright-core";
import { appFolder, electronEnvironment, electronProgram, watchFrontmost } from "./start.ts";
import { cleanUpWithPauses } from "./cleanup-labels.ts";

const stillBehind = watchFrontmost();
const local = path.resolve(appFolder, "..", "local");
const folder = path.join(local, "screens");
// A clip the import check makes (scripts/check-import.ts): a phone video, whose jobs show on the clip screen.
const CLIP = path.join(local, "import-check", "clips", "iphone-hlg.mov");
// 1.1's talk with a face, which the shorts check makes (scripts/check-shorts.ts): a short, its captions and punch-ins.
const TALK = path.join(local, "shorts-check", "clips", "talk.mp4");

const SIZES = [
  { name: "small", width: 400, height: 640 }, // the smallest the window allows (electron/main.ts)
  { name: "half", width: 760, height: 800 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "wide", width: 1920, height: 1080 },
];

/** `show`: a part of the screen scrolled into view at each size first, where the narrow layouts stack it below the fold. */
async function shoot(running: ElectronApplication, page: Page, screen: string, { show }: { show?: string } = {}): Promise<void> {
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await running.evaluate(({ nativeTheme }, chosen) => {
      nativeTheme.themeSource = chosen;
    }, theme);
    for (const size of SIZES) {
      await running.evaluate(({ BrowserWindow }, wanted) => {
        BrowserWindow.getAllWindows()[0]?.setSize(wanted.width, wanted.height);
      }, size);
      await page.waitForTimeout(300);
      if (show) await page.locator(show).scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(folder, `${screen}-${size.name}-${theme}.png`) });
    }
  }
}

await mkdir(folder, { recursive: true });
await rm(path.join(local, "app-data"), { recursive: true, force: true }); // a first run, as a person's
const running = await electron.launch({ executablePath: electronProgram(), args: [appFolder], env: electronEnvironment() as Record<string, string> });
let failure: unknown = null;
try {
  const page = await running.firstWindow();
  await page.getByRole("heading", { name: "Drop a video here" }).waitFor();
  await shoot(running, page, "1-start");

  // Day 8's dialogs over the start screen: Settings, the feedback form with what it sends shown, the licenses; and
  // the update's strip, as a ready update would show it.
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.locator("dialog.settings[open]").waitFor();
  await page.locator(".check-in-numbers li").first().waitFor();
  await shoot(running, page, "8-settings");
  await page.locator("dialog.settings").getByRole("button", { name: "Open-source licenses" }).click();
  await page.locator("dialog.licenses[open] .license-list").waitFor();
  await shoot(running, page, "8-licenses");
  await page.locator("dialog.licenses").getByRole("button", { name: "Close" }).click();
  await page.locator("dialog.settings").getByRole("button", { name: "Close" }).click();
  await page.locator(".top-actions").getByRole("button", { name: "Feedback" }).click();
  const feedback = page.locator("dialog.feedback[open]");
  await feedback.locator("textarea").fill("The captions stopped halfway through a long video.");
  await feedback.getByRole("checkbox").check();
  await feedback.locator("summary").click();
  await feedback.locator(".feedback-preview").filter({ hasText: "hubnx Video" }).waitFor();
  await shoot(running, page, "8-feedback");
  await feedback.getByRole("button", { name: "Cancel" }).click();
  await running.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.webContents.send("update:found", { state: "ready", version: "1.0.1" }));
  await page.locator(".notice").filter({ hasText: "1.0.1 is ready" }).waitFor();
  await shoot(running, page, "8-update");

  // The system's file dialog answers with the test clip, as if the person picked it.
  await running.evaluate(({ dialog }, file) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] });
  }, CLIP);
  await page.getByRole("button", { name: "Choose a video" }).click();
  await page.locator(".clip-status progress").waitFor({ timeout: 60_000 });
  await shoot(running, page, "2-preparing");

  // The export dialog over the clip, before it starts: its size and caption choices.
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await page.locator("dialog.export[open]").waitFor();
  await shoot(running, page, "7-export");
} catch (error) {
  failure = error;
} finally {
  await running.close();
}

// 1.1: the talk as a short, its captions in the shorts look, smooth jump cuts on with a punch-in on the timeline; then
// the export with Shorts chosen.
if (!failure) {
  const talking = await electron.launch({ executablePath: electronProgram(), args: [appFolder], env: electronEnvironment() as Record<string, string> });
  try {
    const page = await talking.firstWindow();
    await talking.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.setSize(1280, 800));
    await page.getByRole("heading", { name: "Drop a video here" }).waitFor();
    await talking.evaluate(({ dialog }, file) => {
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] });
    }, TALK);
    await page.getByRole("button", { name: "Choose a video" }).click();
    const cleanUp = page.getByRole("button", { name: cleanUpWithPauses });
    await cleanUp.waitFor({ timeout: 10 * 60_000 });
    await page.getByLabel("Short (9:16)").check();
    await page.locator('.shorts-status[data-search="found"]').waitFor({ state: "attached", timeout: 5 * 60_000 });
    await page.getByLabel("Smooth jump cuts").check();
    await cleanUp.click();
    // Paused on a word, so a caption shows.
    await page.locator(".preview-bar").evaluate((bar: HTMLInputElement) => {
      bar.value = "5.5";
      bar.dispatchEvent(new Event("input"));
    });
    await page.waitForTimeout(500);
    await shoot(talking, page, "9-short");
    // A punch-in selected on the timeline's strip: its outline, Remove punch-in, and the line explaining the strip.
    const strip = await page.locator(".timeline-canvas").boundingBox();
    for (let share = 0.05; strip && share < 1 && !(await page.getByRole("button", { name: "Remove punch-in" }).isVisible()); share += 0.04) {
      await page.mouse.click(strip.x + strip.width * share, strip.y + 9);
    }
    if (!(await page.getByRole("button", { name: "Remove punch-in" }).isVisible())) throw new Error("SCREENS_NO_PUNCH_IN: none could be selected");
    await shoot(talking, page, "9-punch-in");
    // A frame placed by hand (1.1.1): the picture dragged, the placed piece's bar along the timeline's foot, Reset frame.
    const picture = (await page.locator(".preview-canvas").boundingBox())!;
    const [fromX, middle] = [picture.x + picture.width / 2, picture.y + picture.height / 2];
    await page.mouse.move(fromX, middle);
    await page.mouse.down();
    await page.mouse.move(fromX - 60, middle, { steps: 8 });
    await page.mouse.up();
    await page.getByRole("button", { name: "Reset frame" }).waitFor();
    await shoot(talking, page, "9-placed");
    // Edit by transcript (1.2), in the plain 16:9 layout: words selected with the bar offering Cut, then cut and struck
    // through with Put back, then Find's bar with its count.
    await page.getByLabel("Short (9:16)").uncheck();
    const transcriptWords = page.locator(".transcript .word");
    const [first, last] = [transcriptWords.nth(3), transcriptWords.nth(6)];
    await first.scrollIntoViewIfNeeded();
    const [from, to] = [(await first.boundingBox())!, (await last.boundingBox())!];
    await page.mouse.move(from.x + 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width - 2, to.y + to.height / 2, { steps: 8 });
    await page.mouse.up();
    await page.locator(".selection-bar:not([hidden])").waitFor();
    await shoot(talking, page, "12-selected", { show: ".transcript" });
    await page.keyboard.press("Delete");
    await page.waitForTimeout(300);
    await shoot(talking, page, "12-cut", { show: ".transcript" });
    await page.keyboard.press("Escape");
    await page.keyboard.press(process.platform === "darwin" ? "Meta+f" : "Control+f");
    await page.locator(".find-input").fill("the");
    await page.waitForTimeout(300);
    await shoot(talking, page, "12-find", { show: ".transcript" });
    await page.keyboard.press("Escape");
    await page.getByLabel("Short (9:16)").check();
    await page.getByRole("button", { name: "Export", exact: true }).click();
    await page.locator("dialog.export[open]").waitFor();
    await page.getByRole("radio", { name: "Short (9:16)" }).click();
    await shoot(talking, page, "9-short-export");
  } catch (error) {
    failure = error;
  } finally {
    await talking.close();
  }
}
const taken = stillBehind();
if (taken) throw new Error(`SCREEN_TAKEN: ${taken}`);
if (failure) throw failure;
console.log(`pictures in ${folder}`);
