/**
 * 1.1's last proof (docs/design/1.1-shorts.md › Proof): the minutes a 20-minute talk takes, on this computer, from
 * dropping it in to captions, the pauses cut, the speaker found for the 9:16 frame, and the whole edit exported as a
 * 9:16 video. The app runs behind as every check does, from a first run (its data folder emptied; the speech models
 * already downloaded, so the model's first download isn't in the time).
 *
 * The talk: two of the filler check's 10-minute AMI headset recordings, one after the other (real speech with real
 * pauses; CC BY 4.0, local/filler-check/SOURCE.md, never in git), under a face (the shorts check's crop of MediaPipe's
 * public-domain test portrait) swaying slowly across a plain backdrop, at 1080p and 30 frames a second.
 *
 * Run it at normal priority: a time that goes into the plan or the posts is measured at normal priority (the project's rules ›
 * Traps › background priority). Needs a full FFmpeg (TEST_FFMPEG or `ffmpeg`) and the shorts check's portrait.
 *
 *   pnpm build && TEST_FFMPEG=/usr/local/bin/ffmpeg pnpm exec node scripts/time-long-talk.ts
 *
 * Into video/local/long-talk-timing/: the talk (kept between runs), the export, and timings.json; one
 * LONG_TALK_RESULT line on the console.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { _electron as electron } from "playwright-core";
import { words } from "../src/words.ts";
import { appFolder, electronEnvironment, electronProgram, oursRunning, watchFrontmost } from "./start.ts";

const stillBehind = watchFrontmost();
const local = path.resolve(appFolder, "..", "local");
const folder = path.join(local, "long-talk-timing");
const maker = process.env.TEST_FFMPEG ?? "ffmpeg";
const portrait = path.join(local, "shorts-check", "downloads", "portrait", "portrait.jpg");
const SPEAKERS = ["ES2004d-D-450", "EN2002b-D-540"].map((name) => path.join(local, "filler-check", "subset", `${name}.wav`));
for (const needed of [portrait, ...SPEAKERS]) if (!existsSync(needed)) throw new Error(`LONG_TALK_INPUT_MISSING: ${needed}`);

mkdirSync(folder, { recursive: true });
const talk = path.join(folder, "talk-20min.mp4");
const exported = path.join(folder, "talk-20min-short.mp4");
rmSync(exported, { force: true });
if (!existsSync(talk)) {
  // The face about a fifth of the picture's height, as a webcam talk has (the shorts check's crop), swaying 200 px either
  // way over about 40 seconds, so the frame has something to follow.
  execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y",
    "-f", "lavfi", "-i", "color=c=0x5a6b7d:s=1920x1080:r=30", "-loop", "1", "-i", portrait, "-i", SPEAKERS[0]!, "-i", SPEAKERS[1]!,
    "-filter_complex", "[1:v]crop=360:460:230:20,scale=407:520[face];[0:v][face]overlay=x='756+200*sin(t/6.4)':y=340:shortest=1[v];"
      + "[2:a][3:a]concat=n=2:v=0:a=1,aresample=48000[a]",
    "-map", "[v]", "-map", "[a]", "-t", "1200", "-c:v", "libx264", "-preset", "veryfast", "-g", "60", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "160k", talk]);
}

rmSync(path.join(local, "app-data"), { recursive: true, force: true }); // a first run, as a person's
const loadAtStart = Math.round(os.loadavg()[0]! * 10) / 10;
const app = await electron.launch({ executablePath: electronProgram(), args: [appFolder], env: electronEnvironment() as Record<string, string> });
const minutes: Record<string, number> = {};
let zero = 0;
const mark = (name: string) => {
  minutes[name] = Math.round(((Date.now() - zero) / 60_000) * 100) / 100;
  console.log(`${minutes[name]!.toFixed(2)} min  ${name}`);
};
const LONG = 45 * 60_000;
let silences = 0;
let failed: string | null = null;
try {
  const page = await app.firstWindow();
  await page.getByRole("heading", { name: "Drop a video here" }).waitFor();
  await app.evaluate(({ dialog }, chosen) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [chosen] });
  }, talk);
  zero = Date.now();
  await page.getByRole("button", { name: words.start.choose }).click();
  await page.locator(".word").first().waitFor({ timeout: LONG });
  mark("firstWords");
  const cleanUp = page.getByRole("button", { name: /^Clean up: \d+ silences?$/ });
  await cleanUp.waitFor({ timeout: LONG });
  mark("captioned");
  silences = Number(/(\d+)/.exec(await cleanUp.innerText())![1]);
  await cleanUp.click();
  await page.getByRole("button", { name: words.cleanup.putBackAll }).waitFor({ timeout: LONG });
  mark("cleanedUp");
  await page.getByLabel("Short (9:16)").check();
  await page.locator('.shorts-status[data-search="found"], .shorts-status[data-search="failed"]').waitFor({ state: "attached", timeout: LONG });
  const search = await page.locator(".shorts-status").getAttribute("data-search");
  if (search !== "found") throw new Error(`LONG_TALK_SPEAKER_NOT_FOUND: the speaker search ended as "${search}"`);
  mark("speakerFound");
  await page.getByRole("button", { name: words.export.open, exact: true }).first().click();
  await page.locator("dialog.export[open]").waitFor();
  await app.evaluate(({ dialog }, chosen) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: chosen });
  }, exported);
  await page.getByRole("radio", { name: "Short (9:16)" }).click();
  await page.getByRole("button", { name: words.export.change }).click();
  await page.waitForTimeout(1000);
  const exportStarted = Date.now();
  await page.locator("dialog.export").getByRole("button", { name: words.export.start, exact: true }).click();
  await page.getByText(/^Saved as /).waitFor({ timeout: LONG });
  mark("exported");
  minutes.exportOnly = Math.round(((Date.now() - exportStarted) / 60_000) * 100) / 100;
} catch (error) {
  failed = String(error);
} finally {
  if (!oursRunning()) failed ??= "LONG_TALK_NOT_MEASURED: ours was never seen running";
  await app.close();
}
const tookFront = stillBehind();
if (tookFront) failed ??= `LONG_TALK_TOOK_THE_SCREEN: ${tookFront}`;
let size = "";
let length = 0;
if (!failed) {
  const facts = execFileSync(maker.replace(/ffmpeg$/, "ffprobe"), ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "csv=p=0", exported], { encoding: "utf8" }).trim().split(/\s+/);
  size = facts[0] ?? "";
  length = Math.round(Number(facts[1] ?? 0));
  if (size !== "1080,1920") failed = `LONG_TALK_WRONG_SIZE: ${size}`;
}
const result = {
  measured: new Date().toISOString(),
  system: `${process.platform}-${process.arch}`,
  processor: os.cpus()[0]?.model.trim(),
  cores: os.cpus().length,
  /** This Mac runs other chats' work too: the 1-minute load as the run started, so a slow time can be told apart. */
  loadAtStart,
  talkMinutes: 20,
  silences,
  minutes,
  export: { size, seconds: length },
  passed: !failed,
  ...(failed ? { failed } : {}),
};
writeFileSync(path.join(folder, "timings.json"), `${JSON.stringify(result, null, 1)}\n`);
console.log(`LONG_TALK_RESULT ${JSON.stringify(result)}`);
process.exit(failed ? 1 : 0);
