/**
 * Films the Short "captions, as subtitles or word by word" (films.md row 4), as film.ts films every Short: the demo
 * talk's captions on the preview, held on one sentence; Subtitles chosen, the whole line shown; Word by word chosen
 * again, and the preview played across the sentence so each word lights as it's said.
 *
 *   pnpm build && taskpolicy -b pnpm exec node scripts/demo/shorts/captions.ts
 *
 * Into video/local/films/captions/film/: raw.webm and plan.json.
 */
import { filmShort } from "./film.ts";

// "Next, I block out two mornings for filming, and one afternoon for editing."
const FIRST = "next";
const LAST = "editing";
const plain = (text: string) => text.toLowerCase().replace(/[^a-z' ]/g, "").trim();

await filmShort("captions", async ({ page, mark, box, play }) => {
  const words = page.locator(".transcript .word");
  const texts = (await words.allInnerTexts()).map(plain);
  const starts = await words.evaluateAll((spans) => spans.map((span) => Number((span as HTMLElement).dataset.start)));
  const first = texts.indexOf(FIRST);
  const last = texts.indexOf(LAST, first);
  if (first < 0 || last < 0) throw new Error(`the transcript has no "${FIRST} … ${LAST}": it heard ${texts.join(" ")}`);
  const canvas = await box(page.locator(".preview-canvas"));
  const controls = await box(page.locator(".caption-controls"));
  const styles = page.locator(".caption-controls");
  const chosen = () => page.locator('.caption-controls button[aria-checked="true"]').innerText();
  // Held on the sentence, a few words in, so its caption shows before anything plays.
  const hold = starts[first + 3]! + 0.05;
  await page.locator(".preview-bar").evaluate((input: HTMLInputElement, value) => {
    input.value = String(value);
    input.dispatchEvent(new Event("input"));
  }, hold);
  await page.waitForTimeout(1500);
  mark("hook");
  await page.waitForTimeout(5000);

  mark("subtitles");
  await page.waitForTimeout(600);
  await styles.getByRole("radio", { name: "Subtitles" }).click();
  await page.waitForFunction(() => document.querySelector('.caption-controls button[aria-checked="true"]')?.textContent === "Subtitles");
  mark("subtitlesOn");
  await page.waitForTimeout(2500);

  mark("wordByWord");
  await page.waitForTimeout(600);
  await styles.getByRole("radio", { name: "Word by word" }).click();
  await page.waitForFunction(() => document.querySelector('.caption-controls button[aria-checked="true"]')?.textContent === "Word by word");
  mark("wordByWordOn");
  if ((await chosen()) !== "Word by word") throw new Error("Word by word wasn't chosen");
  await page.waitForTimeout(1500);

  const from = Math.max(0, starts[first]! - 0.15);
  const until = (starts[last + 1] ?? starts[last]! + 0.8) - 0.05;
  const reached = await play(from, until);
  await page.waitForTimeout(800);
  mark("end");
  await page.waitForTimeout(4000);
  return { sentence: texts.slice(first, last + 1).join(" "), boxes: { canvas, controls }, play: { from, reached } };
});
