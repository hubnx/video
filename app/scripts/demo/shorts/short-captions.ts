/**
 * Films the Short "captions made for a phone" (films.md row 11), as film.ts films every Short: the demo talk held on one
 * sentence with its captions as a wide video has them, a line along the bottom; Short (9:16) switched on, and the same
 * captions become a short's few big words in its lower third; then the preview played across the sentence, so the big
 * words change and each lights as it's said. Row 4 showed the two caption styles on a wide video; this one shows the
 * look a short gets.
 *
 *   pnpm build && FILM_NOT_SHOWN="…" taskpolicy -b pnpm exec node scripts/demo/shorts/short-captions.ts
 *
 * Into video/local/films/short-captions/film/: raw.webm, plan.json and filmed-from.json.
 */
import { filmShort } from "./film.ts";

// "If that sentence is boring, the whole video will be boring."
const FIRST = "if";
const LAST = "boring";
const plain = (text: string) => text.toLowerCase().replace(/[^a-z' ]/g, "").trim();

await filmShort("short-captions", async ({ page, mark, box, play }) => {
  const words = page.locator(".transcript .word");
  const texts = (await words.allInnerTexts()).map(plain);
  const starts = await words.evaluateAll((spans) => spans.map((span) => Number((span as HTMLElement).dataset.start)));
  const first = texts.indexOf(FIRST);
  // The sentence's second "boring", its last word.
  const last = texts.indexOf(LAST, texts.indexOf(LAST, first) + 1);
  if (first < 0 || last < 0) throw new Error(`the transcript has no "${FIRST} … ${LAST} … ${LAST}": it heard ${texts.join(" ")}`);
  const canvas = await box(page.locator(".preview-canvas"));
  const controls = await box(page.locator(".caption-controls"));
  const shortSwitch = page.getByLabel("Short (9:16)");
  const switchBox = await box(page.locator(".shorts-control"));
  // Held a word in, so the wide caption shows before anything changes.
  const hold = starts[first + 1]! + 0.05;
  await page.locator(".preview-bar").evaluate((input: HTMLInputElement, value) => {
    input.value = String(value);
    input.dispatchEvent(new Event("input"));
  }, hold);
  await page.waitForTimeout(1500);
  mark("hook");
  await page.waitForTimeout(6000);

  mark("short");
  await page.waitForTimeout(600);
  await shortSwitch.check();
  if (!(await shortSwitch.isChecked())) throw new Error("Short (9:16) wasn't switched on");
  await page.waitForTimeout(300); // the preview draws the 9:16 frame on its next frame
  mark("shortOn");
  await page.waitForTimeout(3000);
  // The search for a speaker, over before the talk plays, so the preview plays at its own pace.
  await page.locator('.shorts-status[data-search="found"], .shorts-status[data-search="failed"]').waitFor({ state: "attached", timeout: 10 * 60_000 });
  const status = await page.locator(".shorts-status").innerText();

  const from = Math.max(0, starts[first]! - 0.15);
  const until = (starts[last + 1] ?? starts[last]! + 0.8) - 0.05;
  const reached = await play(from, until);
  await page.waitForTimeout(800);
  mark("end");
  await page.waitForTimeout(4000);
  return { sentence: texts.slice(first, last + 1).join(" "), status, boxes: { canvas, controls, switch: switchBox }, play: { from, reached } };
});
