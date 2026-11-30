/**
 * 1.1.1's second step, measured before it's built (docs/design/1.1-shorts.md › Next): would MediaPipe's object detector
 * (EfficientDet-Lite0, COCO's *person*, Apache-2.0) find the speakers the face finder misses, and at what cost a frame?
 * Both detectors look at the same frames of the real footage (scripts/fetch-real-footage.ts), a frame every quarter
 * second at 320 px wide, as the app hands them to the face finder (shorts/find-faces.ts), in a hidden Chromium on
 * MediaPipe's CPU path, as the app runs it. Every request but our own little server's is refused, so MediaPipe's usage
 * pings never leave this Mac.
 *
 * Measured per clip and detector: the share of samples where it found someone, the usual height of what it found, and
 * the milliseconds a detection takes (the decoding is the same for both, so it's left out). Each clip also gets a
 * picture of eight moments, people in green and faces in red, for a person to judge what the numbers can't.
 *
 * Run it at normal priority (a time that goes into the plan is measured at normal priority):
 *   TEST_FFMPEG=/usr/local/bin/ffmpeg pnpm exec node scripts/measure-person-finder.ts
 *
 * Into video/local/person-check/ (frames/ and results replaced each run; the models in models/ kept): results.json,
 * <clip>-moments.png, and one PERSON_FINDER_RESULT line on the console.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import { appFolder } from "./start.ts";

const local = path.resolve(appFolder, "..", "local");
const clipsFolder = path.join(local, "real-faces", "clips");
const folder = path.join(local, "person-check");
const models = path.join(folder, "models");
const framesFolder = path.join(folder, "frames");
const maker = process.env.TEST_FFMPEG ?? "ffmpeg";
const vision = path.join(appFolder, "node_modules", "@mediapipe", "tasks-vision");
const WIDTH = 320; // as shorts/find-faces.ts hands frames over
const STEP = 0.25; // shared/faces.ts › FACE_STEP_SECONDS
const MOMENTS = 8;

/** MediaPipe's own builds of EfficientDet-Lite0: 8-bit and 16-bit weights, the one to ship decided by these numbers. */
const PERSON_MODELS = {
  int8: "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite",
  float16: "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite",
};

const clips = existsSync(clipsFolder) ? readdirSync(clipsFolder).filter((name) => name.endsWith(".mp4")).sort() : [];
if (!clips.length) throw new Error(`PERSON_FINDER_NO_CLIPS: run scripts/fetch-real-footage.ts first (${clipsFolder})`);
mkdirSync(models, { recursive: true });
for (const [kind, address] of Object.entries(PERSON_MODELS)) {
  const file = path.join(models, `efficientdet-lite0-${kind}.tflite`);
  if (existsSync(file)) continue;
  const response = await fetch(address);
  if (!response.ok) throw new Error(`PERSON_FINDER_NO_MODEL: ${address} ${response.status}`);
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
}
rmSync(framesFolder, { recursive: true, force: true });
for (const entry of readdirSync(folder)) if (entry.endsWith("-moments.png") || entry === "results.json") rmSync(path.join(folder, entry));
for (const clip of clips) {
  const out = path.join(framesFolder, clip.slice(0, -4));
  mkdirSync(out, { recursive: true });
  execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-i", path.join(clipsFolder, clip), "-vf", `fps=${1 / STEP}:start_time=0,scale=${WIDTH}:-2`,
    "-q:v", "2", path.join(out, "%05d.jpg")]);
}

// Our server: the page, MediaPipe's files from node_modules, the models and the frames; nothing else.
const TYPES: Record<string, string> = { ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".jpg": "image/jpeg",
  ".tflite": "application/octet-stream", ".html": "text/html" };
const roots: Record<string, string> = { vision, models, frames: framesFolder, face: path.join(appFolder, "src", "shorts") };
const server = createServer((request, response) => {
  const [, root, ...rest] = decodeURIComponent(new URL(request.url ?? "/", "http://here").pathname).split("/");
  if (root === "page") {
    response.writeHead(200, { "content-type": "text/html" }).end("<!doctype html><title>person check</title>");
    return;
  }
  const base = roots[root ?? ""];
  const file = base ? path.join(base, ...rest) : "";
  if (!base || !file.startsWith(base) || !existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${(server.address() as { port: number }).port}`;

interface Box { x: number; y: number; width: number; height: number }
const browser = await chromium.launch({ headless: true });
const results: Record<string, unknown> = {};
let failed: string | null = null;
try {
  const page = await browser.newPage();
  let refused = 0;
  await page.route("**/*", (route) => (route.request().url().startsWith(origin) ? route.continue() : (refused++, route.abort())));
  await page.goto(`${origin}/page`);
  for (const clip of clips) {
    const name = clip.slice(0, -4);
    const count = readdirSync(path.join(framesFolder, name)).length;
    const measured = await page.evaluate(async ({ origin, name, count }) => {
      const { FaceDetector, ObjectDetector } = await import(`${origin}/vision/vision_bundle.mjs`);
      const files = { wasmLoaderPath: `${origin}/vision/wasm/vision_wasm_internal.js`, wasmBinaryPath: `${origin}/vision/wasm/vision_wasm_internal.wasm` };
      const model = async (address: string) => new Uint8Array(await (await fetch(address)).arrayBuffer());
      const finders = {
        face: await FaceDetector.createFromOptions(files, { baseOptions: { modelAssetBuffer: await model(`${origin}/face/blaze-face-short-range.tflite`), delegate: "CPU" },
          runningMode: "IMAGE", minDetectionConfidence: 0.5 }),
        int8: await ObjectDetector.createFromOptions(files, { baseOptions: { modelAssetBuffer: await model(`${origin}/models/efficientdet-lite0-int8.tflite`), delegate: "CPU" },
          runningMode: "IMAGE", scoreThreshold: 0.3, maxResults: 5, categoryAllowlist: ["person"] }),
        float16: await ObjectDetector.createFromOptions(files, { baseOptions: { modelAssetBuffer: await model(`${origin}/models/efficientdet-lite0-float16.tflite`), delegate: "CPU" },
          runningMode: "IMAGE", scoreThreshold: 0.3, maxResults: 5, categoryAllowlist: ["person"] }),
      };
      const found: Record<string, { boxes: { x: number; y: number; width: number; height: number }[][]; milliseconds: number[] }> = {};
      for (const kind of Object.keys(finders)) found[kind] = { boxes: [], milliseconds: [] };
      for (let index = 1; index <= count; index++) {
        const picture = await createImageBitmap(await (await fetch(`${origin}/frames/${name}/${String(index).padStart(5, "0")}.jpg`)).blob());
        for (const [kind, finder] of Object.entries(finders)) {
          const started = performance.now();
          const detections = (finder as { detect(image: ImageBitmap): { detections: { boundingBox?: { originX: number; originY: number; width: number; height: number } }[] } })
            .detect(picture).detections;
          found[kind]!.milliseconds.push(performance.now() - started);
          found[kind]!.boxes.push(detections.flatMap(({ boundingBox: box }) => box
            ? [{ x: box.originX / picture.width, y: box.originY / picture.height, width: box.width / picture.width, height: box.height / picture.height }] : []));
        }
        picture.close();
      }
      for (const finder of Object.values(finders)) (finder as { close(): void }).close();
      return found;
    }, { origin, name, count });
    const median = (values: number[]) => (values.length ? [...values].sort((one, other) => one - other)[Math.floor(values.length / 2)]! : null);
    const round = (value: number | null, places = 2) => (value === null ? null : Math.round(value * 10 ** places) / 10 ** places);
    const summary: Record<string, unknown> = { samples: count };
    for (const [kind, { boxes, milliseconds }] of Object.entries(measured)) {
      const seen = boxes.filter((sample) => sample.length > 0);
      // The first quarter of the samples warms the detector up; the time is the rest's.
      const steady = milliseconds.slice(Math.floor(milliseconds.length / 4));
      summary[kind] = { seen: round(seen.length / count), height: round(median(seen.map((sample) => Math.max(...sample.map((box) => box.height))))),
        milliseconds: round(median(steady), 1), minutesPer20: round(((median(steady) ?? 0) * (1200 / STEP)) / 60_000) };
    }
    results[name] = summary;
    console.log(`${name}: ${JSON.stringify(summary)}`);
    // Eight moments, the int8 people in green and the faces in red, 4 × 2.
    const height = Number(execFileSync(maker.replace(/ffmpeg$/, "ffprobe"), ["-v", "error", "-show_entries", "stream=height", "-of", "csv=p=0",
      path.join(framesFolder, name, "00001.jpg")], { encoding: "utf8" }));
    const tiles = Array.from({ length: MOMENTS }, (_, moment) => {
      const index = Math.min(count - 1, Math.floor(((moment + 0.5) * count) / MOMENTS));
      const frame = path.join(framesFolder, name, `${String(index + 1).padStart(5, "0")}.jpg`);
      const draw = (boxes: Box[], colour: string) => boxes.map((box) =>
        `drawbox=x=${Math.round(box.x * WIDTH)}:y=${Math.round(box.y * height)}:w=${Math.round(box.width * WIDTH)}:h=${Math.round(box.height * height)}:color=${colour}:t=2`);
      const filters = [...draw(measured.int8!.boxes[index]!, "lime"), ...draw(measured.face!.boxes[index]!, "red")];
      const tile = path.join(folder, `${name}-${moment}.png`);
      execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y", "-i", frame, "-vf", filters.length ? filters.join(",") : "null", tile]);
      return tile;
    });
    execFileSync(maker, ["-hide_banner", "-loglevel", "error", "-y", ...tiles.flatMap((tile) => ["-i", tile]), "-filter_complex",
      `${tiles.map((_, index) => `[${index}:v]`).join("")}xstack=inputs=${tiles.length}:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0`,
      path.join(folder, `${name}-moments.png`)]);
    for (const tile of tiles) rmSync(tile);
  }
  results.refusedRequests = refused;
} catch (error) {
  failed = String(error);
} finally {
  await browser.close();
  server.close();
}
const result = { measured: new Date().toISOString(), processor: os.cpus()[0]?.model.trim(), cores: os.cpus().length,
  loadAtStart: Math.round(os.loadavg()[0]! * 10) / 10, clips: results, passed: !failed, ...(failed ? { failed } : {}) };
writeFileSync(path.join(folder, "results.json"), `${JSON.stringify(result, null, 1)}\n`);
console.log(`PERSON_FINDER_RESULT ${JSON.stringify(result)}`);
process.exit(failed ? 1 : 0);
