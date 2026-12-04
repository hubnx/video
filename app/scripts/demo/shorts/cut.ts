/**
 * How every Short is cut (films.md), from its film (film.ts): 1080 × 1920, its headline at the top, pieces of the app's
 * own window stacked beneath, cropped and enlarged alike, never redrawn. Each step holds its narration line; where the
 * preview plays, the talk's own sound plays instead, the pieces the edit kept, timed to the picture; hubnx's theme runs
 * under both. The band where hubnx Video burns in a Short's captions stays clear: finish.ts then makes the Short in the
 * app itself. Each Short's own cut script says its lines, steps, pieces and pictures.
 *
 * Into video/local/films/<name>/cut/: <name>-cut.mov (picture and sound, not yet normalised: finish.ts does that),
 * <name>.en.srt (the captions YouTube gets), thumbnail.jpg (1280 × 720), said.json, and the pictures it's made from.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { appFolder } from "../../start.ts";
import { CAPTION_BAND, draw, maker, SHORT, speak, srt, themeBed } from "./parts.ts";

export interface Box { x: number; y: number; width: number; height: number }
export interface Stretch { from: number; to: number }
/** What film.ts saves in plan.json for every Short; each Short's script adds its own facts. */
export interface FilmPlan {
  zoom: number;
  marks: Record<string, number>;
  play: { from: number; reached: number };
  heard: { text: string; start: number }[];
  removed: Stretch[];
}
/** A step: the film from `from` for as long as the step lasts (held on its last frame if the film runs out first), with
 * its narration line; or, with no line, the preview playing from `from` to `until`, sped to the length of the talk's
 * kept sound, which is heard instead. A Short has at most one of those. `shows`: a moment of the film the step must
 * reach (a click and what it does): its film plays up to twice as fast to reach it (the film runs at background
 * priority, slower than the app does for a person), or the Short isn't cut and is filmed again. */
export interface Step<Line extends string> { from: number; until: number; line: Line | null; shows?: number }

const local = path.resolve(appFolder, "..", "local");
const LEAD = 0.25;
const BREATH = 0.45;
const WIDTH = 960;
const TOP = 420;
const GAP = 24;
const stereo = "aresample=48000,aformat=channel_layouts=stereo";

/** Reads the plan film.ts saved for the Short `name`. */
export const filmPlan = <Plan extends FilmPlan>(name: string) => JSON.parse(readFileSync(path.join(local, "films", name, "film", "plan.json"), "utf8")) as Plan;

/** The stretches of the clip from `from` to `to` that the edit kept. */
export function keptPieces(removed: readonly Stretch[], from: number, to: number): Stretch[] {
  const pieces: Stretch[] = [];
  let at = from;
  for (const stretch of removed) {
    if (stretch.to <= at || stretch.from >= to) continue;
    if (stretch.from > at) pieces.push({ from: at, to: stretch.from });
    at = Math.max(at, stretch.to);
  }
  if (at < to) pieces.push({ from: at, to });
  return pieces;
}

/**
 * Cuts the Short `name`. Its narration never says the app's name: hubnx Video burns in what it hears, and "hubnx" is
 * heard as other words; the name is on screen. `pieces` are boxes in the 1600 × 900 layout's pixels, all as wide as
 * each other; the last runs down to just above the captions' band, or less if its box ends first, cut from its box's
 * top, or from its bottom with `keep: "bottom"`.
 */
export async function cutShort<Line extends string>(short: {
  name: string;
  plan: FilmPlan;
  lines: Record<Line, string>;
  steps: readonly Step<Line>[];
  pieces: readonly (Box & { keep?: "top" | "bottom" })[];
  headline: string;
  thumbnail: readonly [string, string];
}): Promise<void> {
  const { name, plan } = short;
  const film = path.join(local, "films", name, "film");
  const out = path.join(local, "films", name, "cut");
  const talk = path.join(local, "demo", "talk", "talk.mp4");
  const keys = Object.keys(short.lines) as Line[];
  const lengths = speak(keys.map((key) => short.lines[key]), path.join(out, "..", "narration"));
  const lengthOf = (key: Line) => lengths[keys.indexOf(key)]!;

  const listened = keptPieces(plan.removed, plan.play.from, plan.play.reached);
  const listenLength = listened.reduce((sum, piece) => sum + piece.to - piece.from, 0);
  if (short.steps.filter((step) => !step.line).length > 1) throw new Error("a Short plays the talk once");
  const timed = short.steps.map((step) => {
    if (!step.line) return { ...step, length: listenLength + 0.3, speed: (step.until - step.from) / listenLength };
    const length = LEAD + lengthOf(step.line) + BREATH;
    // What it shows, then a quarter second of what came of it.
    const speed = Math.max(1, step.shows === undefined ? 1 : (step.shows + 0.25 - step.from) / length);
    if (speed > 2) throw new Error(`the step "${step.line}" would play ${speed.toFixed(1)} times as fast to reach the moment it shows: film it again`);
    return { ...step, length, speed };
  });
  const starts = timed.reduce<number[]>((all, step, index) => [...all, index ? all[index - 1]! + timed[index - 1]!.length : 0], []);
  const total = starts.at(-1)! + timed.at(-1)!.length;
  const listenStep = timed.findIndex((step) => !step.line);
  const listenStart = listenStep < 0 ? 0 : starts[listenStep]!;

  // The pieces, in the recording's pixels (the layout's times the zoom), enlarged alike to 960 wide and stacked.
  const z = plan.zoom;
  const even = (value: number) => Math.round(value / 2) * 2;
  const pieceWidth = short.pieces[0]!.width;
  if (short.pieces.some((piece) => Math.abs(piece.width - pieceWidth) > 0.5)) throw new Error("a Short's pieces are all as wide");
  const scale = WIDTH / (pieceWidth * z);
  const x = (SHORT.width - WIDTH) / 2;
  const placed: { crop: Box; top: number; height: number }[] = [];
  for (const [index, piece] of short.pieces.entries()) {
    const top = index ? placed[index - 1]!.top + placed[index - 1]!.height + GAP : TOP;
    const last = index === short.pieces.length - 1;
    const height = Math.min(even(piece.height * z * scale), last ? even(CAPTION_BAND.top - 40 - top) : Infinity);
    const y = piece.keep === "bottom" ? (piece.y + piece.height) * z - height / scale : piece.y * z;
    placed.push({ crop: { x: piece.x * z, y, width: piece.width * z, height: height / scale }, top, height });
  }

  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const ring = (top: number, height: number) => `<div style="position:absolute;left:${x}px;top:${top}px;width:${WIDTH}px;height:${height}px;border-radius:22px;box-shadow:0 0 0 20px #120c1c"></div>`;
  await draw([
    { file: path.join(out, "back.png"), width: SHORT.width, height: SHORT.height, html: `<div style="position:absolute;inset:0;background:#120c1c;color:#fff;text-align:center">
      <div style="position:absolute;top:160px;left:0;right:0;font-size:36px;font-weight:500;color:#d9c8f2">hubnx Video · free · video.hubnx.com</div>
      <div style="position:absolute;top:222px;left:60px;right:60px;font-size:72px;font-weight:600;line-height:1.12;letter-spacing:-0.02em">${short.headline}</div></div>` },
    { file: path.join(out, "corners.png"), width: SHORT.width, height: SHORT.height, transparent: true, html: placed.map((piece) => ring(piece.top, piece.height)).join("") },
    { file: path.join(out, "thumbnail.png"), width: 1280, height: 720, html: `<div style="width:1280px;height:720px;display:grid;place-items:center;background:linear-gradient(135deg,#2a1640,#120c1c);color:#fff;text-align:center">
      <div><div style="font-size:96px;font-weight:600;letter-spacing:-0.02em">${short.thumbnail[0]}</div>
      <div style="font-size:96px;font-weight:600;letter-spacing:-0.02em;color:#e3b3ff">${short.thumbnail[1]}</div>
      <div style="margin-top:28px;font-size:40px;font-weight:500;color:#d9c8f2">hubnx Video</div></div></div>` },
  ]);
  execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y", "-i", path.join(out, "thumbnail.png"), "-q:v", "3", path.join(out, "thumbnail.jpg")]);

  const crop = (piece: Box, height: number) =>
    `crop=${Math.round(piece.width)}:${Math.round(piece.height)}:${Math.round(piece.x)}:${Math.round(piece.y)},scale=${WIDTH}:${height}:flags=lanczos`;
  const voiced = timed.map((step, index) => ({ step, start: starts[index]! })).filter(({ step }) => step.line);
  const firstVoice = 3;
  const talkInput = firstVoice + voiced.length;
  const inputs = ["-i", path.join(film, "raw.webm"), "-loop", "1", "-i", path.join(out, "back.png"), "-loop", "1", "-i", path.join(out, "corners.png"),
    ...voiced.flatMap(({ step }) => ["-i", path.join(out, "..", "narration", `${keys.indexOf(step.line!)}.wav`)]), "-i", talk];
  const bed = themeBed(total, [
    ...voiced.map(({ step, start }) => ({ from: start + LEAD, to: start + LEAD + lengthOf(step.line!) })),
    ...(listenStep < 0 ? [] : [{ from: listenStart, to: listenStart + listenLength }]),
  ], talkInput + 1);
  const talkSound = listenStep < 0 ? [] : [
    `${listened.map((piece, index) => `[${talkInput}:a]atrim=${piece.from.toFixed(3)}:${piece.to.toFixed(3)},asetpts=PTS-STARTPTS,${stereo}[t${index}]`).join(";")};`
      + `${listened.map((_, index) => `[t${index}]`).join("")}concat=n=${listened.length}:v=0:a=1,adelay=${Math.round(listenStart * 1000)}:all=1[talk]`,
  ];
  const graph = [
    // Each step's stretch of the film, held or sped to the step's length, then the pieces cut from it.
    ...timed.map((step, index) => `[0:v]trim=${step.from.toFixed(3)}:${Math.min(step.until, step.from + step.length * step.speed).toFixed(3)},setpts=(PTS-STARTPTS)/${step.speed.toFixed(4)},fps=30,`
      + `tpad=stop_mode=clone:stop_duration=${step.length.toFixed(3)},trim=0:${step.length.toFixed(3)},setpts=PTS-STARTPTS[s${index}]`),
    `${timed.map((_, index) => `[s${index}]`).join("")}concat=n=${timed.length}:v=1:a=0,split=${placed.length}${placed.map((_, index) => `[f${index}]`).join("")}`,
    ...placed.map((piece, index) => `[f${index}]${crop(piece.crop, piece.height)}[p${index}]`),
    `[1:v]fps=30,format=yuva420p,trim=0:${total.toFixed(3)}[l0]`,
    ...placed.map((piece, index) => `[l${index}][p${index}]overlay=${x}:${piece.top}[l${index + 1}]`),
    `[2:v]fps=30,format=yuva420p[corners]`,
    `[l${placed.length}][corners]overlay=0:0:shortest=1,format=yuv420p,setsar=1[short]`,
    // The sound: each line at its start, the talk's kept pieces where the preview plays, the theme under both.
    ...voiced.map(({ start }, index) => `[${firstVoice + index}:a]${stereo},adelay=${Math.round((start + LEAD) * 1000)}:all=1[n${index}]`),
    ...talkSound,
    `${voiced.map((_, index) => `[n${index}]`).join("")}${talkSound.length ? "[talk]" : ""}amix=inputs=${voiced.length + talkSound.length}:normalize=0:duration=longest,apad,atrim=0:${total.toFixed(2)}[voice]`,
    bed.graph,
    "[voice][theme]amix=inputs=2:normalize=0:duration=first[sound]",
  ].join(";");
  execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y", ...inputs, ...bed.inputs, "-filter_complex", graph,
    "-map", "[short]", "-map", "[sound]", "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", "-r", "30",
    "-c:a", "pcm_s16le", "-ar", "48000", "-t", total.toFixed(2), path.join(out, `${name}-cut.mov`)]);

  // YouTube's captions: each narration line as it's said, and the talk's words where it plays, as hubnx Video heard
  // them, a few at a time, at their place in the cut.
  const editTime = (clip: number) => clip - plan.removed.reduce((gone, stretch) => gone + Math.max(0, Math.min(clip, stretch.to) - stretch.from), 0);
  const words = listenStep < 0 ? [] : plan.heard
    .filter((word) => word.start >= plan.play.from && word.start < plan.play.reached && listened.some((piece) => word.start >= piece.from - 0.05 && word.start < piece.to))
    .map((word) => ({ text: word.text, at: listenStart + editTime(word.start) - editTime(plan.play.from) }));
  const talkCues = [];
  for (let index = 0; index < words.length; index += 6) {
    const group = words.slice(index, index + 6);
    talkCues.push({ from: Math.max(listenStart, group[0]!.at), to: words[index + 6]?.at ?? listenStart + listenLength, text: group.map((word) => word.text).join(" ") });
  }
  const cues = [...voiced.map(({ step, start }) => ({ from: start + LEAD, to: start + LEAD + lengthOf(step.line!), text: short.lines[step.line!] })), ...talkCues].sort((one, other) => one.from - other.from);
  writeFileSync(path.join(out, `${name}.en.srt`), srt(cues));
  writeFileSync(path.join(out, "said.json"), JSON.stringify({ lines: short.lines, talk: words.map((word) => word.text).join(" ") }, null, 1));
  console.log(`${name}-cut.mov: ${total.toFixed(1)} s, ${timed.length} steps; the talk plays ${listenLength.toFixed(1)} s across ${Math.max(0, listened.length - 1)} cut(s); ${name}.en.srt (${cues.length} cues); thumbnail.jpg`);
}
