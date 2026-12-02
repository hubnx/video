/**
 * What every Short on the channel shares (films.md; hubnx docs/operations.md › YouTube › Another app's video on the
 * channel): the narrator (Kokoro-82M, af_heart: ../voice.py), hubnx's own theme as the bed under it at the channel's
 * levels, pictures drawn in Inter by headless Chrome (the FFmpeg here has no text filter), the captions file YouTube
 * asks of every spoken film, and hubnx's two-pass normaliser. Each Short's own script films and lays out its steps.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import { appFolder } from "../../start.ts";

export const SHORT = { width: 1080, height: 1920 } as const;
/** Where the app's own Short captions sit (src/preview/captions.ts › shorts: baseline at 70% of the height, a line of
 * 8.5% of the width): a Short's layout keeps this band clear, so the captions hubnx Video burns in sit on the plain
 * background. */
export const CAPTION_BAND = { top: 1240, bottom: 1400 } as const;
export const BACKGROUND = "0x120c1c";
export const maker = process.env.TEST_FFMPEG ?? "ffmpeg";
const prober = maker.replace(/ffmpeg$/, "ffprobe");
const demo = path.resolve(appFolder, "..", "local", "demo");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PYTHON = path.join(os.homedir(), "Workspace/repo/hubnx/local/brand/remotion/voice/.venv/bin/python");
const fontFace = (weight: number, name: string) =>
  `@font-face { font-family: Inter; font-weight: ${weight}; src: url("data:font/ttf;base64,${readFileSync(path.join(demo, "fonts", `Inter-${name}.ttf`)).toString("base64")}"); }`;

export const seconds = (file: string) => Number(execFileSync(prober, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString());

/** Speaks each line into `<folder>/<n>.wav` in the channel's voice and returns their lengths in seconds. */
export function speak(lines: readonly string[], folder: string): number[] {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  writeFileSync(path.join(folder, "lines.json"), JSON.stringify(lines));
  const printed = execFileSync(PYTHON, [path.join(appFolder, "scripts", "demo", "voice.py"), path.join(folder, "lines.json"), folder]).toString();
  return JSON.parse(printed.trim().split("\n").at(-1)!) as number[];
}

/** Draws each page of HTML (in Inter, at its size) into its file; `transparent` keeps what the page leaves empty clear. */
export async function draw(pictures: readonly { html: string; file: string; width: number; height: number; transparent?: boolean }[]): Promise<void> {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    for (const picture of pictures) {
      await page.setViewportSize({ width: picture.width, height: picture.height });
      await page.setContent(`<!doctype html><html><head><style>${fontFace(500, "Medium")}${fontFace(600, "SemiBold")} body { margin: 0; width: ${picture.width}px; height: ${picture.height}px; font-family: Inter; }</style></head><body>${picture.html}</body></html>`);
      // Loaded by name, as a picture with no words (a mask) never asks for the font itself.
      await page.evaluate(() => Promise.all([document.fonts.load("500 40px Inter"), document.fonts.load("600 40px Inter")]));
      if (!(await page.evaluate(() => document.fonts.check("600 40px Inter")))) throw new Error("Inter didn't load");
      await page.screenshot({ path: picture.file, omitBackground: Boolean(picture.transparent) });
    }
  } finally {
    await browser.close();
  }
}

/**
 * hubnx's theme for a film `total` seconds long: its intro, its 16-bar body looped in whole bars, its outro, at 0.45
 * between the spoken stretches and 0.08 under them (a quarter second's ramp each way), faded in and out. Returns the
 * inputs to add and the filter that ends in `[theme]`, its first input numbered `first`.
 */
export function themeBed(total: number, spoken: readonly { from: number; to: number }[], first: number): { inputs: string[]; graph: string } {
  const music = path.join(demo, "music");
  const theme = (part: "intro" | "body" | "outro") => path.join(music, `theme-${part}.wav`);
  for (const part of ["intro", "body", "outro"] as const) if (!existsSync(theme(part))) throw new Error(`no ${theme(part)}: copy hubnx's theme (local/demo/music/ORIGIN.txt)`);
  const bar = seconds(theme("body")) / 16;
  const bodyBars = Math.max(0, Math.ceil((total - seconds(theme("intro")) - seconds(theme("outro"))) / bar));
  const RAMP = 0.25;
  const under = spoken.length
    ? spoken.map(({ from, to }) => `clip((t-${(from - RAMP).toFixed(3)})/${RAMP},0,1)*clip((${(to + RAMP).toFixed(3)}-t)/${RAMP},0,1)`).reduce((all, one) => `max(${all},${one})`)
    : "0";
  const stereo = "aresample=48000,aformat=channel_layouts=stereo";
  return {
    inputs: ["-i", theme("intro"), "-stream_loop", "-1", "-i", theme("body"), "-i", theme("outro")],
    graph: `[${first}:a]${stereo}[intro];[${first + 1}:a]${stereo},atrim=0:${(bodyBars * bar).toFixed(4)}[body];[${first + 2}:a]${stereo}[outro];`
      + `[intro][body][outro]concat=n=3:v=0:a=1,apad,atrim=0:${total.toFixed(2)},volume='0.45-0.37*${under}':eval=frame,`
      + `afade=t=in:d=1.0,afade=t=out:st=${(total - 1.5).toFixed(2)}:d=1.5[theme]`,
  };
}

/** hubnx's own normaliser, as the channel's every film: two passes to -16 LUFS / -1.5 dBTP, the picture copied. */
export function normalise(from: string, to: string): void {
  execFileSync("python3", [path.join(os.homedir(), "Workspace/repo/hubnx/local/brand/remotion/tools/loudnorm.py"), from, to],
    { env: { ...process.env, PATH: `${path.dirname(maker)}:${process.env.PATH ?? ""}` } });
}

/** A captions file from cues in seconds. */
export function srt(cues: readonly { from: number; to: number; text: string }[]): string {
  const time = (at: number) => {
    const whole = Math.floor(at);
    const pad = (value: number, width = 2) => String(value).padStart(width, "0");
    return `${pad(Math.floor(whole / 3600))}:${pad(Math.floor((whole % 3600) / 60))}:${pad(whole % 60)},${pad(Math.round((at - whole) * 1000), 3)}`;
  };
  return cues.map((cue, index) => `${index + 1}\n${time(cue.from)} --> ${time(cue.to)}\n${cue.text}\n`).join("\n");
}
