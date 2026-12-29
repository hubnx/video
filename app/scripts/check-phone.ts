/**
 * Uses the built phone version in a real browser as a person would, at each size and in both themes, with a picture of every
 * step (phone-steps.js), and reads back the films it saved.
 *
 *   pnpm exec vite build --configLoader runner -c phone/vite.config.ts && pnpm exec node scripts/check-phone.ts <folder>
 *   pnpm exec node scripts/check-phone.ts --write    leaves phone.check.js for the shell's own check, on phones
 *
 * CHROME names the browser's program where it isn't Playwright's own: one that can encode H.264.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "playwright-core";
import { words } from "../phone/words.ts";
import { holdFor } from "./check-waits.ts";

const here = (name: string) => fileURLToPath(new URL(name, import.meta.url));
const film = (name: string) => readFileSync(here(`../tests/fixtures/${name}.mp4`)).toString("base64");
const steps = `window.phoneWords = ${JSON.stringify(words)};
window.phoneFilms = ${JSON.stringify({ wide: film("phone-film"), upright: film("phone-film-upright") })};
${readFileSync(here("phone-steps.js"), "utf8")}`;

if (process.argv[2] === "--write") {
  writeFileSync(here("../phone.check.js"), steps);
  process.exit();
}

const KINDS: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const pages = here("../dist/phone");
const server = createServer((request, response) => {
  if (request.url === "/favicon.ico") return void response.writeHead(204).end(); // a browser asks for one, a phone's app doesn't
  const name = path.join(pages, path.normalize(new URL(request.url ?? "/", "http://page").pathname).replace(/\/$/, "/index.html"));
  try {
    response.setHeader("content-type", KINDS[path.extname(name)] ?? "application/octet-stream").end(readFileSync(name));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise<void>((ready) => void server.listen(0, "127.0.0.1", ready));
const address = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;

const pictures = process.argv[2] ?? here("../../local/phone-check");
mkdirSync(pictures, { recursive: true });
const SIZES = [
  { name: "se", width: 375, height: 667, scale: 2, dark: false, whole: true },
  { name: "small", width: 320, height: 568, scale: 2, dark: true },
  { name: "largest", width: 430, height: 932, scale: 3, dark: true },
  { name: "side", width: 844, height: 390, scale: 3, dark: false },
  { name: "tablet", width: 1024, height: 1366, scale: 2, dark: false },
  { name: "tablet-wide", width: 1180, height: 820, scale: 2, dark: true },
];
const browser = await chromium.launch({ headless: true, chromiumSandbox: false, args: ["--autoplay-policy=no-user-gesture-required"],
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) });
const wrong: string[] = [];

async function run(page: Page, size: string, names: readonly string[]): Promise<void> {
  for (const name of names) {
    const from = performance.now();
    const failed = await page.evaluate(async (step) => {
      try {
        await (window as unknown as { phoneSteps: Record<string, () => Promise<void>> }).phoneSteps[step]!();
        return null;
      } catch (error) {
        return String((error as Error).message || error);
      }
    }, name);
    await page.screenshot({ path: path.join(pictures, `${size}-${name}.png`) });
    console.log(`${failed ? "FAIL" : "ok  "} ${size} ${name} ${((performance.now() - from) / 1000).toFixed(1)} s${failed ? `: ${failed}` : ""}`);
    if (failed) {
      wrong.push(`${size} ${name}`);
      return; // the steps after it start from where it should have ended
    }
  }
}

for (const { name, width, height, scale, dark, whole } of SIZES) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: true, colorScheme: dark ? "dark" : "light" });
  const page = await context.newPage();
  const problem = (what: string) => {
    console.log(`FAIL ${name}: ${what}`);
    wrong.push(name);
  };
  page.on("pageerror", (error) => problem(error.message));
  page.on("console", (message) => message.type() === "error" && problem(`${message.text()} ${message.location().url}`));
  const handedOver: Promise<string>[] = [];
  page.on("download", (download) => handedOver.push(download.path().then((file) => createHash("sha256").update(readFileSync(file)).digest("hex"))));
  page.on("request", (request) => !/^(blob:|data:)/.test(request.url()) && !request.url().startsWith(address) && problem(`asked for ${request.url()}`));
  await page.addInitScript(steps);
  await page.goto(address);
  // The pages beside the editor lead back to the page they were opened from, and leave nothing for a phone's Back to return to.
  const entries = await page.evaluate(() => history.length);
  for (const [picture, link] of [["privacy", words.start.privacy], ["licenses", words.start.licenses]] as const) {
    await page.getByRole("link", { name: link }).click();
    await page.getByRole("heading", { level: 1, name: link }).waitFor();
    await page.screenshot({ path: path.join(pictures, `${name}-${picture}.png`) });
    await page.locator("main > a").click(); // Back
    await page.getByRole("button", { name: words.start.choose }).waitFor();
    if (await page.evaluate(() => history.length) !== entries + 1) problem(`${link} leaves a page behind`);
  }
  const all = await page.evaluate(() => Object.keys((window as unknown as { phoneSteps: object }).phoneSteps));
  await run(page, name, whole ? all : all.slice(0, all.indexOf("saveSheet") + 1).filter((step) => step !== "played" && step !== "crossed"));
  if (whole) {
    const saved = await page.evaluate(() => (window as unknown as { phoneSaved?: string[] }).phoneSaved ?? []);
    const handed = await Promise.all(handedOver);
    if (saved.length === 2 && saved.join() === handed.join()) console.log(`ok   ${name} handed over both films as saved`);
    else problem(`handed over ${handed.join(" and ") || "nothing"}, saved ${saved.join(" and ")}`);
    // Closed and opened again: the film and its cuts are still there.
    await page.reload();
    await page.getByRole("button", { name: words.start.choose }).waitFor();
    await run(page, `${name}-again`, ["opened", "pausesCut"]);
    await holdFor(1500, "Give the kept cuts their second to be written before the page closes.");
    await page.reload();
    await page.getByRole("button", { name: words.start.carryOn }).click();
    await page.getByRole("button", { name: words.tools.split, exact: true }).waitFor();
    const said = await page.getByText(/\d+:\d\d \/ \d+:\d\d/).first().innerText();
    await page.screenshot({ path: path.join(pictures, `${name}-kept.png`) });
    if (/\/ 0:0[89]/.test(said)) console.log(`ok   ${name} kept: ${said}`);
    else problem(`the kept film came back as ${said}`);
  }
  await context.close();
}
await browser.close();
server.close();
console.log(wrong.length ? `NOT OK: ${[...new Set(wrong)].join(", ")}` : "ALL OK");
process.exitCode = wrong.length ? 1 : 0;
