/**
 * Makes a Short in hubnx Video itself (films.md: each Short also shows the app making it): the cut opened in the app
 * behind, Short (9:16) on, captions word by word, exported as a Short with them burned in; then hubnx's normaliser
 * brings it to the channel's -16 LUFS. A cut already 9:16 is shown whole (src/shorts/framing.ts), so the app adds its
 * captions and nothing else. What the app heard is printed and saved beside it, to be read against the narration
 * before anything goes up: a misheard word would be burned in.
 *
 *   taskpolicy -b pnpm exec node scripts/demo/shorts/finish.ts <cut.mov> <short.mp4>
 */
import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { _electron as electron } from "playwright-core";
import { appFolder, electronEnvironment, electronProgram, watchFrontmost } from "../../start.ts";
import { normalise, seconds } from "./parts.ts";

const [cut, short] = process.argv.slice(2).map((file) => path.resolve(file));
if (!cut || !short) throw new Error("usage: finish.ts <cut.mov> <short.mp4>");
const exported = short.replace(/\.mp4$/, "-app.mp4");
const local = path.resolve(appFolder, "..", "local");
const stillBehind = watchFrontmost();
rmSync(path.join(local, "app-data"), { recursive: true, force: true });
rmSync(exported, { force: true });
const app = await electron.launch({ executablePath: electronProgram(), args: [appFolder], env: electronEnvironment() as Record<string, string> });
let heard = "";
try {
  const page = await app.firstWindow();
  await page.getByRole("heading", { name: "Drop a video here" }).waitFor();
  await app.evaluate(({ dialog }, chosen) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [chosen] });
  }, cut);
  await page.getByRole("button", { name: "Choose a video" }).click();
  await page.locator(".cleanup:not([hidden])").waitFor({ timeout: 10 * 60_000 }); // the transcript is made
  heard = (await page.locator(".transcript .word").allInnerTexts()).join(" ");
  await page.getByRole("radio", { name: "Word by word" }).click();
  await page.getByLabel("Short (9:16)").check();
  await page.locator('.shorts-status[data-search="found"], .shorts-status[data-search="failed"]').waitFor({ state: "attached", timeout: 10 * 60_000 });
  await page.getByRole("button", { name: "Export", exact: true }).first().click();
  await page.locator("dialog.export[open]").waitFor();
  await app.evaluate(({ dialog }, chosen) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: chosen });
  }, exported);
  await page.getByRole("radio", { name: "Short (9:16)" }).click();
  await page.getByRole("radio", { name: "In the video" }).click();
  await page.getByRole("button", { name: "Change…" }).click();
  await page.waitForTimeout(1000);
  await page.locator("dialog.export").getByRole("button", { name: "Export", exact: true }).click();
  await page.getByText(/^Saved as /).waitFor({ timeout: 20 * 60_000 });
} finally {
  await app.close();
}
const front = stillBehind();
if (front) throw new Error(`the screen was taken: ${front}`);
normalise(exported, short);
rmSync(exported);
writeFileSync(short.replace(/\.mp4$/, ".heard.txt"), heard + "\n");
console.log(`${path.basename(short)}: ${seconds(short).toFixed(1)} s, made in hubnx Video with Short on. It heard:\n${heard}`);
