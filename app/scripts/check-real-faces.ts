/**
 * Shorts on real footage (gate 3, 2026-11-29: until then only a still photo slid across a flat backdrop had been
 * followed). Each openly licensed clip in local/real-faces/clips/ (made by scripts/fetch-real-footage.ts, its sources
 * and licences in SOURCE.md there; never in git, never in a public picture) is opened in the app, run behind, with Short
 * on. Measured per clip: how often the
 * face finder saw a face (its kept faces.json), the face's usual height in the picture, how often the speaker was
 * found at all (a face, or a person where no face is: 1.1.1, shorts/track.ts), and at eight moments whether the 9:16
 * window holds the speaker found. Each clip also gets a picture of those eight moments, the window drawn in yellow and
 * the speaker found marked (a face in red, a face held in orange, a person's head as guessed in green), for a person
 * to judge what the numbers can't: a speaker the finders missed.
 *
 *   pnpm build && TEST_FFMPEG=/usr/local/bin/ffmpeg pnpm exec node scripts/check-real-faces.ts [clip]
 *
 * A clip's name (walking) checks that one alone, its app log left in video/local/app-data/logs/ to read.
 *
 * Into video/local/real-faces/results/ (replaced each run; its own folder, as the shorts check empties its own): the
 * <clip>-moments.png and results.json; one REAL_FACES_RESULT line on the console.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { _electron as electron, type Page } from "playwright-core";
import { FACE_STEP_SECONDS } from "../src/shared/faces.ts";
import { speakerTrack } from "../src/shorts/track.ts";
import { words } from "../src/words.ts";
import { appFolder, electronEnvironment, electronProgram, oursRunning, watchFrontmost } from "./start.ts";

const stillBehind = watchFrontmost();
const local = path.resolve(appFolder, "..", "local");
const real = path.join(local, "real-faces", "clips");
const out = path.join(local, "real-faces", "results");
const appData = path.join(local, "app-data");
const maker = process.env.TEST_FFMPEG ?? "ffmpeg";
const MOMENTS = 8;
interface Box { x: number; y: number; width: number; height: number }

const only = process.argv[2];
const clips = existsSync(real) ? readdirSync(real).filter((name) => name.endsWith(".mp4") && (!only || name === `${only}.mp4`)).sort() : [];
if (!clips.length) throw new Error(`REAL_FACES_NO_CLIPS: none in ${real}`);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

/** Moves the bar to `seconds`, waits for that frame to be drawn, and reads the 9:16 window the preview drew. */
async function viewAt(page: Page, seconds: number): Promise<{ left: number; width: number } | null> {
  await page.locator(".preview-bar").evaluate((bar: HTMLInputElement, value) => {
    bar.value = String(value);
    bar.dispatchEvent(new Event("input"));
  }, seconds);
  await page.waitForFunction((wanted) => {
    const drawn = document.querySelector<HTMLCanvasElement>(".preview-canvas")?.dataset.drawn;
    return drawn !== undefined && drawn !== "" && Math.abs(Number(drawn) - wanted) < 0.1;
  }, seconds, { timeout: 15_000 });
  const view = await page.locator(".preview-canvas").getAttribute("data-view");
  return view ? (JSON.parse(view) as { left: number; width: number }) : null;
}

/** The faces and people kept for the clip open now: the only clip folder, as each clip starts from an empty data folder. */
function keptFaces(): { samples: Box[][]; people: Box[][] } {
  const folder = path.join(appData, "clips");
  const file = readdirSync(folder).map((id) => path.join(folder, id, "faces.json")).find(existsSync);
  if (!file) throw new Error("REAL_FACES_NONE_KEPT");
  return JSON.parse(readFileSync(file, "utf8"));
}

const results: Record<string, unknown> = {};
let failed: string | null = null;
for (const name of clips) {
  const file = path.join(real, name);
  const clip = name.slice(0, -4);
  const [width, height, duration] = execFileSync(maker.replace(/ffmpeg$/, "ffprobe"), ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height:format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }).trim().split(/\s+/).flatMap((line) => line.split(",")).map(Number);
  rmSync(appData, { recursive: true, force: true });
  const app = await electron.launch({ executablePath: electronProgram(), args: [appFolder], env: electronEnvironment() as Record<string, string> });
  try {
    const page = await app.firstWindow();
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.setSize(1280, 800));
    await page.getByRole("heading", { name: words.start.heading }).waitFor();
    await app.evaluate(({ dialog }, chosen) => {
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [chosen] });
    }, file);
    await page.getByRole("button", { name: words.start.choose }).click();
    await page.locator(".preview-canvas[data-drawn]").waitFor({ timeout: 5 * 60_000 });
    const started = Date.now();
    await page.getByLabel(words.shorts.switch).check();
    await page.locator('.shorts-status[data-search="found"], .shorts-status[data-search="failed"]').waitFor({ state: "attached", timeout: 15 * 60_000 });
    const search = await page.locator(".shorts-status").getAttribute("data-search");
    const status = (await page.locator(".shorts-status").textContent()) ?? "";
    const searchSeconds = Math.round((Date.now() - started) / 100) / 10;
    // A failed search keeps the app's log beside the results: the next clip empties the data folder it's in.
    if (search !== "found") copyFileSync(path.join(appData, "logs", "app.log"), path.join(out, `${clip}-app.log`));
    const kept = search === "found" ? keptFaces() : { samples: [], people: [] };
    const samples = kept.samples;
    const withFace = samples.filter((sample) => sample.length > 0);
    const heights = withFace.map((sample) => Math.max(...sample.map((box) => box.height))).sort((one, other) => one - other);
    const track = speakerTrack(kept.samples, kept.people);
    const moments: { at: number; window: { left: number; width: number } | null; speaker: (typeof track)[number]; inside: boolean | null }[] = [];
    for (let index = 0; index < MOMENTS; index++) {
      const at = Math.round(((index + 0.5) * duration! / MOMENTS) * 10) / 10;
      const window = await viewAt(page, at);
      const speaker = track[Math.min(track.length - 1, Math.round(at / FACE_STEP_SECONDS))] ?? null;
      moments.push({ at, window, speaker, inside: window && speaker ? speaker.x >= window.left && speaker.x <= window.left + window.width : null });
    }
    // The picture: each moment's frame from the file, the window in yellow and the speaker found marked, 4 × 2.
    const COLOURS = { face: "red", held: "orange", person: "lime" };
    const tiles = moments.map((moment, index) => {
      const tile = path.join(out, `${clip}-${index}.png`);
      const mark = moment.speaker && { size: moment.speaker.height * height!, x: moment.speaker.x * width!, y: moment.speaker.y * height! };
      const boxes = [moment.window ? `drawbox=x=${Math.round(moment.window.left * width!)}:y=0:w=${Math.round(moment.window.width * width!)}:h=ih:color=yellow@0.9:t=6` : "",
        mark ? `drawbox=x=${Math.round(mark.x - mark.size / 2)}:y=${Math.round(mark.y - mark.size / 2)}:w=${Math.round(mark.size)}:h=${Math.round(mark.size)}:color=${COLOURS[moment.speaker!.found]}@0.9:t=4` : ""]
        .filter(Boolean).join(",");
      execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(moment.at), "-i", file, "-frames:v", "1",
        "-vf", `${boxes ? `${boxes},` : ""}scale=640:-2`, tile]);
      return tile;
    });
    execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y", ...tiles.flatMap((tile) => ["-i", tile]),
      "-filter_complex", `${tiles.map((_, index) => `[${index}:v]`).join("")}xstack=inputs=${tiles.length}:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0`,
      path.join(out, `${clip}-moments.png`)]);
    for (const tile of tiles) rmSync(tile);
    const judged = moments.filter((moment) => moment.inside !== null);
    results[clip] = {
      seconds: Math.round(duration!), size: `${width}×${height}`, search, status, searchSeconds,
      faceSeen: samples.length ? Math.round((withFace.length / samples.length) * 100) / 100 : 0,
      faceHeight: heights.length ? Math.round(heights[Math.floor(heights.length / 2)]! * 100) / 100 : null,
      speakerFound: track.length ? Math.round((track.filter(Boolean).length / track.length) * 100) / 100 : 0,
      byPerson: track.length ? Math.round((track.filter((point) => point?.found === "person").length / track.length) * 100) / 100 : 0,
      severalFaces: withFace.length ? Math.round((withFace.filter((sample) => sample.length > 1).length / withFace.length) * 100) / 100 : 0,
      windowHoldsSpeaker: `${judged.filter((moment) => moment.inside).length} of ${judged.length}`,
    };
    console.log(`${clip}: ${JSON.stringify(results[clip])}`);
  } catch (error) {
    failed ??= `${clip}: ${String(error)}`;
    console.log(`FAIL ${clip}: ${String(error)}`);
  } finally {
    if (!oursRunning()) failed ??= "REAL_FACES_NOT_MEASURED: ours was never seen running";
    await app.close();
  }
}
const tookFront = stillBehind();
if (tookFront) failed ??= `REAL_FACES_TOOK_THE_SCREEN: ${tookFront}`;
const result = { measured: new Date().toISOString(), clips: results, passed: !failed, ...(failed ? { failed } : {}) };
writeFileSync(path.join(out, "results.json"), `${JSON.stringify(result, null, 1)}\n`);
console.log(`REAL_FACES_RESULT ${JSON.stringify(result)}`);
process.exit(failed ? 1 : 0);
