/**
 * The real footage that scripts/check-real-faces.ts frames (gate 3, 2026-11-29): four openly licensed Wikimedia Commons
 * talks, each cut to about two minutes, made again from their sources so the check can be run anywhere. Only the stretch
 * needed is read from each original (a byte range, copied, with 5 s either side), then cut on the original's own clock
 * and encoded as H.264 and AAC. Each file's licence and author are read from Commons and written to SOURCE.md beside
 * the clips. Files already made are kept; nothing here is ever put in git or in a public picture.
 *
 * Read by byte range, two requests a file (its header, then the clusters around the stretch, found by its share of the
 * file): WebM clusters carry their own times, so the two joined still play. FFmpeg's own seeking over HTTP makes many
 * requests, and upload.wikimedia.org answers them with 429.
 *
 *   pnpm exec node scripts/fetch-real-footage.ts
 *
 * Into video/local/real-faces/clips/ (its own folder: the shorts check empties local/shorts-check/ on every run, which
 * took the first copies on 2026-11-30). Remove it all with `rm -r video/local/real-faces`.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import path from "node:path";
import { appFolder } from "./start.ts";

const folder = path.resolve(appFolder, "..", "local", "real-faces", "clips");
const maker = process.env.TEST_FFMPEG ?? "ffmpeg";
const AGENT = "clip-check/1.0 (local test script)"; // Wikimedia asks scripts for a User-Agent; no person's details in it
const COMMONS = "https://upload.wikimedia.org/wikipedia/commons";
const MARGIN = 10; // seconds read either side of the stretch
const CLUSTER = Buffer.from("1F43B675", "hex"); // a WebM Cluster's element id

/** Each clip: what it tests, its Commons file and that file's length, and the stretch taken, in seconds of the original. */
const CLIPS = [
  { name: "turning", tests: "a speaker turned side-on, outdoors", file: "Sailing_Clinic_presented_by_Harry_Pattison_at_NHYC_by_Don_Ramey_Logan_part_1.webm", hash: "a/a4", length: 1702.088, start: 1500, seconds: 120 },
  { name: "two-people", tests: "two people facing each other, an interview", file: "Interview_with_Actor_Richie_Eng.webm", hash: "d/d6", length: 2411.648, start: 15, seconds: 120 },
  { name: "walking", tests: "a vlogger walking, close to the camera", file: "Trying_for_the_first_time_SHAKE_SHACK_in_China_-Probando_SHAKE_SHACK_por_PRIMERA_VEZ_-_Vlog.webm", hash: "7/7b", length: 1354.822, start: 1148, seconds: 105 },
  { name: "wide", tests: "a keynote on a wide stage, the speaker small", file: "Keynote_1_-_EDUwiki_and_OER.webm", hash: "9/96", length: 2051.443, start: 160, seconds: 120 },
];

async function bytes(address: string, first: number, last: number): Promise<{ data: Buffer; total: number }> {
  let response = await fetch(address, { headers: { "User-Agent": AGENT, Range: `bytes=${first}-${last}` } });
  // Too many requests: waits as long as the server asks (a minute if it doesn't say), at most three times.
  for (let tries = 0; response.status === 429 && tries < 3; tries++) {
    await wait(1000 * (Number(response.headers.get("retry-after")) || 60));
    response = await fetch(address, { headers: { "User-Agent": AGENT, Range: `bytes=${first}-${last}` } });
  }
  if (response.status !== 206) throw new Error(`REAL_FOOTAGE_RANGE_REFUSED: ${address} ${response.status}`);
  return { data: Buffer.from(await response.arrayBuffer()), total: Number(response.headers.get("content-range")!.split("/").pop()) };
}

/** The first and last picture times in a file, in seconds of the original. */
function covered(file: string): [number, number] {
  const times = execFileSync(maker.replace(/ffmpeg$/, "ffprobe"), ["-v", "quiet", "-select_streams", "v:0", "-show_entries", "packet=pts_time", "-of", "csv=p=0", file],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split(/\s+/).filter((time) => time && time !== "N/A").map(Number);
  return times.length ? [Math.min(...times), Math.max(...times)] : [Number.NaN, Number.NaN];
}

/** The original's header joined to the clusters around `from`–`to` seconds, written to `raw`. A video's bytes don't
 * spread evenly over its time, so the range read either side grows until the file holds the whole stretch. */
async function fetchStretch(address: string, length: number, from: number, to: number, raw: string): Promise<void> {
  const head = await bytes(address, 0, 262_143);
  const cut = head.data.indexOf(CLUSTER);
  if (cut < 0) throw new Error(`REAL_FOOTAGE_NO_CLUSTER: none in the first 256 KB of ${address}`);
  for (const share of [0.25, 0.75, 1.5]) {
    const margin = Math.round(((to - from) / length) * head.total * share) + 3_000_000;
    const first = Math.max(cut, Math.round((from / length) * head.total) - margin);
    const last = Math.min(head.total - 1, Math.round((to / length) * head.total) + margin);
    await wait(2000);
    const body = await bytes(address, first, last);
    writeFileSync(raw, Buffer.concat([head.data.subarray(0, cut), body.data]));
    const [low, high] = covered(raw);
    console.log(`${path.basename(raw)}: ${Math.round(body.data.length / 1e6)} MB, ${low.toFixed(1)}–${high.toFixed(1)} s (wanted ${from}–${to})`);
    if (low <= from && high >= to) return;
  }
  throw new Error(`REAL_FOOTAGE_NOT_COVERED: ${address} ${from}–${to} s`);
}

const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
async function licenceOf(file: string): Promise<{ licence: string; author: string; page: string }> {
  const query = new URLSearchParams({ action: "query", format: "json", titles: `File:${file}`, prop: "imageinfo", iiprop: "extmetadata|url" });
  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${query}`, { headers: { "User-Agent": AGENT } });
  if (!response.ok) throw new Error(`REAL_FOOTAGE_NO_LICENCE: ${file} ${response.status}`);
  const page = Object.values((await response.json()).query.pages as Record<string, { imageinfo: { extmetadata: Record<string, { value: string }>; descriptionurl: string }[] }>)[0]!;
  const facts = page.imageinfo[0]!;
  return { licence: plain(facts.extmetadata.LicenseShortName?.value ?? "unknown"), author: plain(facts.extmetadata.Artist?.value ?? "unknown"), page: facts.descriptionurl };
}

mkdirSync(path.join(folder, "downloads"), { recursive: true });
const lines = ["# Real footage for scripts/check-real-faces.ts", "", "Made by `app/scripts/fetch-real-footage.ts`; never in git, never in a public picture.", "",
  "| Clip | Tests | Commons file | Taken | Licence | Author |", "|---|---|---|---|---|---|"];
for (const clip of CLIPS) {
  const out = path.join(folder, `${clip.name}.mp4`);
  if (!existsSync(out)) {
    const raw = path.join(folder, "downloads", `${clip.name}-raw.webm`);
    if (!existsSync(raw)) {
      await fetchStretch(`${COMMONS}/${clip.hash}/${clip.file}`, clip.length, clip.start - MARGIN, clip.start + clip.seconds + MARGIN, raw);
      await wait(20_000); // one file at a time, gently
    }
    // A copied range keeps the original's clock and its index no longer matches, so it's cut after decoding, from the
    // range's own first moment.
    const rawStart = Number(execFileSync(maker.replace(/ffmpeg$/, "ffprobe"), ["-v", "error", "-show_entries", "format=start_time", "-of", "csv=p=0", raw], { encoding: "utf8" }));
    const part = `${out}.part.mp4`;
    // Fatal only: the pictures before the first whole cluster can't be decoded, and the decoder says so for each.
    execFileSync(maker, ["-nostdin", "-hide_banner", "-loglevel", "fatal", "-y", "-i", raw, "-ss", (clip.start - rawStart).toFixed(3), "-t", String(clip.seconds),
      "-map", "0:v:0", "-map", "0:a:0", "-vf", "scale='min(1920,iw)':-2", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-g", "60",
      "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "160k", "-movflags", "+faststart", part]);
    renameSync(part, out);
    rmSync(raw);
  }
  const { licence, author, page } = await licenceOf(clip.file);
  lines.push(`| ${clip.name}.mp4 | ${clip.tests} | [${clip.file}](${page}) | ${clip.start}–${clip.start + clip.seconds} s | ${licence} | ${author.slice(0, 80)} |`);
  console.log(`${clip.name}: ${licence}`);
}
rmSync(path.join(folder, "downloads"), { recursive: true, force: true });
writeFileSync(path.join(folder, "SOURCE.md"), `${lines.join("\n")}\n`);
console.log(`REAL_FOOTAGE ${folder}`);
