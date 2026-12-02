/**
 * The cut of the Short "long pauses cut in one click" (films.md row 2), from pauses.ts's film: 1080 × 1920, its words
 * at the top, and two pieces of the app's own window stacked beneath, cropped and enlarged, never redrawn: the clean-up
 * row (the button and how much shorter) and the transcript with its pauses marked. Each step holds its narration line;
 * where the preview plays across a cut, the talk's own sound plays, the pieces the edit kept, timed to the picture. The
 * band where hubnx Video burns in a Short's captions stays clear: finish.ts then makes the Short in the app itself.
 *
 *   taskpolicy -b pnpm exec node scripts/demo/shorts/pauses-cut.ts     (after pauses.ts)
 *
 * Into video/local/films/pauses/cut/: pauses-cut.mov (picture and sound, not yet normalised: finish.ts does that),
 * pauses.en.srt (the captions YouTube gets), thumbnail.jpg (1280 × 720), and the pictures it's made from.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { appFolder } from "../../start.ts";
import { BACKGROUND, CAPTION_BAND, draw, maker, SHORT, speak, srt, themeBed } from "./parts.ts";

interface Box { x: number; y: number; width: number; height: number }
interface Plan {
  zoom: number;
  marks: Record<string, number>;
  silences: number;
  shorter: number;
  boxes: { row: Box; transcript: Box };
  play: { from: number; reached: number };
  heard: { text: string; start: number }[];
  removed: { from: number; to: number }[];
}
const local = path.resolve(appFolder, "..", "local");
const film = path.join(local, "films", "pauses", "film");
const out = path.join(local, "films", "pauses", "cut");
const talk = path.join(local, "demo", "talk", "talk.mp4");
const plan = JSON.parse(readFileSync(path.join(film, "plan.json"), "utf8")) as Plan;
const { marks } = plan;

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const said = (count: number) => NUMBER_WORDS[count] ?? String(count);
// Never the app's name aloud: hubnx Video burns in what it hears, and "hubnx" is heard as other words. It's on screen.
const LINES = {
  hook: "Here's how to cut every long pause in a video, in one click.",
  before: `Each long pause is marked in the transcript. This talk has ${said(plan.silences)}.`,
  cut: `One click cuts them all, and the video is about ${said(Math.round(plan.shorter))} seconds shorter.`,
  putBack: "Want one back? Click it, and it comes back. Now listen.",
  end: "It's free, for Mac, Windows and Linux.",
} as const;
type Line = keyof typeof LINES;
const keys = Object.keys(LINES) as Line[];
const lengths = speak(keys.map((key) => LINES[key]), path.join(out, "..", "narration"));
const lengthOf = (key: Line) => lengths[keys.indexOf(key)]!;

// The edit's time at a moment of the clip: the kept seconds before it.
const editTime = (clip: number) => clip - plan.removed.reduce((gone, stretch) => gone + Math.max(0, Math.min(clip, stretch.to) - stretch.from), 0);
const kept = (from: number, to: number) => {
  const pieces: { from: number; to: number }[] = [];
  let at = from;
  for (const stretch of plan.removed) {
    if (stretch.to <= at || stretch.from >= to) continue;
    if (stretch.from > at) pieces.push({ from: at, to: stretch.from });
    at = Math.max(at, stretch.to);
  }
  if (at < to) pieces.push({ from: at, to });
  return pieces;
};
const listened = kept(plan.play.from, plan.play.reached);
const listenLength = listened.reduce((sum, piece) => sum + piece.to - piece.from, 0);

/** A step: the film from `from` for as long as the step lasts (held on its last frame if the film runs out first, or
 * played `speed` times faster), with its narration line, or the talk's own sound. */
interface Step { from: number; until: number; line: Line | null; length: number; speed: number }
const LEAD = 0.25;
const BREATH = 0.45;
const narrated = (line: Line, from: number, until: number): Step => ({ from, until, line, length: LEAD + lengthOf(line) + BREATH, speed: 1 });
const STEPS: Step[] = [
  narrated("hook", marks.marked!, marks.marked! + 1.5),
  narrated("before", marks.marked! + 1.5, marks.cut! - 0.05),
  narrated("cut", marks.cut! - 0.05, marks.putBack! - 0.05),
  // The click lands as "Click it" is said, after "Want one back?"
  narrated("putBack", marks.putBack! - 1.2, marks.play! - 0.05),
  { from: marks.play!, until: marks.played!, line: null, length: listenLength + 0.3, speed: (marks.played! - marks.play!) / listenLength },
  narrated("end", marks.played!, marks.end!),
];
const starts = STEPS.reduce<number[]>((all, step, index) => [...all, index ? all[index - 1]! + STEPS[index - 1]!.length : 0], []);
const total = starts.at(-1)! + STEPS.at(-1)!.length;
const listenStep = STEPS.findIndex((step) => !step.line);

// The two pieces of the window, in the recording's pixels (the layout's times the zoom), both as wide as the
// transcript, enlarged alike to 960 wide, stacked beneath the words, ending above the captions' band.
const { row, transcript } = plan.boxes;
const z = plan.zoom;
const WIDTH = 960;
const scale = WIDTH / ((transcript.width - 12) * z);
const even = (value: number) => Math.round(value / 2) * 2;
// The transcript's scroll bar (its last 12 pixels) left out; the row with 6 pixels round it, short of the next row.
const across = { x: transcript.x * z, width: (transcript.width - 12) * z };
const pieceA = { ...across, y: (row.y - 6) * z, height: (row.height + 12) * z };
const at = { x: (SHORT.width - WIDTH) / 2, aY: 420 };
const aHeight = even(pieceA.height * scale);
const bY = at.aY + aHeight + 24;
const bHeight = even(CAPTION_BAND.top - 40 - bY);
const pieceB = { ...across, y: transcript.y * z, height: bHeight / scale };

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const ring = (top: number, height: number) => `<div style="position:absolute;left:${at.x}px;top:${top}px;width:${WIDTH}px;height:${height}px;border-radius:22px;box-shadow:0 0 0 20px #120c1c"></div>`;
await draw([
  { file: path.join(out, "back.png"), width: SHORT.width, height: SHORT.height, html: `<div style="position:absolute;inset:0;background:#120c1c;color:#fff;text-align:center">
    <div style="position:absolute;top:160px;left:0;right:0;font-size:36px;font-weight:500;color:#d9c8f2">hubnx Video · free · video.hubnx.com</div>
    <div style="position:absolute;top:222px;left:60px;right:60px;font-size:72px;font-weight:600;line-height:1.12;letter-spacing:-0.02em">Cut every long pause<br>in one click</div></div>` },
  { file: path.join(out, "corners.png"), width: SHORT.width, height: SHORT.height, transparent: true, html: ring(at.aY, aHeight) + ring(bY, bHeight) },
  { file: path.join(out, "thumbnail.png"), width: 1280, height: 720, html: `<div style="width:1280px;height:720px;display:grid;place-items:center;background:linear-gradient(135deg,#2a1640,#120c1c);color:#fff;text-align:center">
    <div><div style="font-size:96px;font-weight:600;letter-spacing:-0.02em">Every long pause.</div>
    <div style="font-size:96px;font-weight:600;letter-spacing:-0.02em;color:#e3b3ff">One click.</div>
    <div style="margin-top:28px;font-size:40px;font-weight:500;color:#d9c8f2">hubnx Video</div></div></div>` },
]);
execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y", "-i", path.join(out, "thumbnail.png"), "-q:v", "3", path.join(out, "thumbnail.jpg")]);

const crop = (piece: Box, width: number, height: number) =>
  `crop=${Math.round(piece.width)}:${Math.round(piece.height)}:${Math.round(piece.x)}:${Math.round(piece.y)},scale=${width}:${height}:flags=lanczos`;
const voiced = STEPS.map((step, index) => ({ step, start: starts[index]! })).filter(({ step }) => step.line);
const inputs = ["-i", path.join(film, "raw.webm"), "-loop", "1", "-i", path.join(out, "back.png"), "-loop", "1", "-i", path.join(out, "corners.png"),
  ...voiced.flatMap(({ step }) => ["-i", path.join(out, "..", "narration", `${keys.indexOf(step.line!)}.wav`)]), "-i", talk];
const firstVoice = 3;
const talkInput = firstVoice + voiced.length;
const bed = themeBed(total, [
  ...voiced.map(({ step, start }) => ({ from: start + LEAD, to: start + LEAD + lengthOf(step.line!) })),
  { from: starts[listenStep]!, to: starts[listenStep]! + listenLength },
], talkInput + 1);
const stereo = "aresample=48000,aformat=channel_layouts=stereo";
const graph = [
  // Each step's stretch of the film, held or sped to the step's length, then the pieces cut from it.
  ...STEPS.map((step, index) => `[0:v]trim=${step.from.toFixed(3)}:${Math.min(step.until, step.from + step.length * step.speed).toFixed(3)},setpts=(PTS-STARTPTS)/${step.speed.toFixed(4)},fps=30,`
    + `tpad=stop_mode=clone:stop_duration=${step.length.toFixed(3)},trim=0:${step.length.toFixed(3)},setpts=PTS-STARTPTS[s${index}]`),
  `${STEPS.map((_, index) => `[s${index}]`).join("")}concat=n=${STEPS.length}:v=1:a=0,split[fa][fb]`,
  `[fa]${crop(pieceA, WIDTH, aHeight)}[a]`,
  `[fb]${crop(pieceB, WIDTH, bHeight)}[b]`,
  `[1:v]fps=30,format=yuva420p,trim=0:${total.toFixed(3)}[back]`,
  `[back][a]overlay=${at.x}:${at.aY}[withA]`,
  `[withA][b]overlay=${at.x}:${bY}[withB]`,
  `[2:v]fps=30,format=yuva420p[corners]`,
  `[withB][corners]overlay=0:0:shortest=1,format=yuv420p,setsar=1[short]`,
  // The sound: each line at its start, the talk's kept pieces where the preview plays, the theme under both.
  ...voiced.map(({ start }, index) => `[${firstVoice + index}:a]${stereo},adelay=${Math.round((start + LEAD) * 1000)}:all=1[n${index}]`),
  `${listened.map((piece, index) => `[${talkInput}:a]atrim=${piece.from.toFixed(3)}:${piece.to.toFixed(3)},asetpts=PTS-STARTPTS,${stereo}[t${index}]`).join(";")};`
    + `${listened.map((_, index) => `[t${index}]`).join("")}concat=n=${listened.length}:v=0:a=1,adelay=${Math.round(starts[listenStep]! * 1000)}:all=1[talk]`,
  `${voiced.map((_, index) => `[n${index}]`).join("")}[talk]amix=inputs=${voiced.length + 1}:normalize=0:duration=longest,apad,atrim=0:${total.toFixed(2)}[voice]`,
  bed.graph,
  "[voice][theme]amix=inputs=2:normalize=0:duration=first[sound]",
].join(";");
const cut = path.join(out, "pauses-cut.mov");
execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y", ...inputs, ...bed.inputs, "-filter_complex", graph,
  "-map", "[short]", "-map", "[sound]", "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", "-r", "30",
  "-c:a", "pcm_s16le", "-ar", "48000", "-t", total.toFixed(2), cut]);

// YouTube's captions: each narration line as it's said, and the talk's words where it plays, as hubnx Video heard
// them, a few at a time, at their place in the cut.
const listenStart = starts[listenStep]!;
const words = plan.heard.filter((word) => word.start >= plan.play.from && word.start < plan.play.reached && listened.some((piece) => word.start >= piece.from - 0.05 && word.start < piece.to))
  .map((word) => ({ text: word.text, at: listenStart + editTime(word.start) - editTime(plan.play.from) }));
const talkCues = [];
for (let index = 0; index < words.length; index += 6) {
  const group = words.slice(index, index + 6);
  talkCues.push({ from: Math.max(listenStart, group[0]!.at), to: words[index + 6]?.at ?? listenStart + listenLength, text: group.map((word) => word.text).join(" ") });
}
const cues = [...voiced.map(({ step, start }) => ({ from: start + LEAD, to: start + LEAD + lengthOf(step.line!), text: LINES[step.line!] })), ...talkCues].sort((one, other) => one.from - other.from);
writeFileSync(path.join(out, "pauses.en.srt"), srt(cues));
writeFileSync(path.join(out, "said.json"), JSON.stringify({ lines: LINES, talk: words.map((word) => word.text).join(" ") }, null, 1));
console.log(`pauses-cut.mov: ${total.toFixed(1)} s, ${STEPS.length} steps; the talk plays ${listenLength.toFixed(1)} s across ${listened.length - 1} cut(s); pauses.en.srt (${cues.length} cues); thumbnail.jpg`);
