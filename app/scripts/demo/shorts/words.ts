/**
 * Films the Short "edit by the transcript" (films.md row 16), as film.ts films every Short: a sentence of the demo talk
 * dragged across in the transcript ("If that sentence is boring, the whole video will be boring."), cut with the bar's
 * Cut, the preview played across where it was, then put back with one of its struck words and the bar's Put back.
 *
 *   pnpm build && taskpolicy -b pnpm exec node scripts/demo/shorts/words.ts
 *
 * Into video/local/films/words/film/: raw.webm and plan.json.
 */
import { filmShort } from "./film.ts";

const SENTENCE = "if that sentence is boring the whole video will be boring";
const plain = (text: string) => text.toLowerCase().replace(/[^a-z' ]/g, "").trim();

await filmShort("words", async ({ page, mark, box, play }) => {
  const words = page.getByRole("listbox", { name: "Words" }).locator(".word");
  const texts = (await words.allInnerTexts()).map(plain);
  const wanted = SENTENCE.split(" ");
  const first = texts.findIndex((_, index) => wanted.every((word, offset) => texts[index + offset] === word));
  if (first < 0) throw new Error(`the transcript has no "${SENTENCE}": it heard ${texts.join(" ")}`);
  const last = first + wanted.length - 1;
  const starts = await words.evaluateAll((spans) => spans.map((span) => Number((span as HTMLElement).dataset.start)));
  const transcript = await box(page.locator(".clip-side .transcript"));
  const head = await box(page.locator(".transcript-head"));
  const before = texts.lastIndexOf("for", first); // "For each one, I write the first sentence I'll say on camera."
  const sentence = { before: await box(words.nth(before)), first: await box(words.nth(first)), last: await box(words.nth(last)) };
  const bar = page.getByRole("toolbar", { name: "Selected words" });
  const struck = () => page.locator(".transcript .word.removed").count();
  mark("hook");
  await page.waitForTimeout(3000);

  mark("select");
  await page.waitForTimeout(400);
  await page.mouse.move(sentence.first.x + 2, sentence.first.y + sentence.first.height / 2);
  await page.mouse.down();
  await page.mouse.move(sentence.last.x + sentence.last.width - 2, sentence.last.y + sentence.last.height / 2, { steps: 12 });
  await page.mouse.up();
  mark("selected");
  const selected = await page.locator(".transcript .word[aria-selected=true]").count();
  if (selected !== wanted.length) throw new Error(`the drag selected ${selected} words, not ${wanted.length}`);
  await page.waitForTimeout(2000);

  const lengthOf = async () => Number(await page.locator(".timeline-canvas").getAttribute("data-length"));
  const lengthBefore = await lengthOf();
  mark("cut");
  await bar.getByRole("button", { name: "Cut" }).click();
  await page.waitForFunction((count) => document.querySelectorAll(".transcript .word.removed").length === count, wanted.length);
  const shorter = lengthBefore - (await lengthOf());
  // The app plays a second either side of the cut by itself (slowly, at background priority): left to finish.
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  await pause.waitFor({ timeout: 5000 }).catch(() => console.log("  the cut wasn't played round"));
  await page.getByRole("button", { name: "Play", exact: true }).waitFor({ timeout: 60_000 });
  mark("heardRound");
  console.log(`  heard round the cut, stopped at ${await page.locator(".preview-bar").inputValue()} s`);
  await page.waitForTimeout(800);

  // From the sentence before ("For each one, I write the first sentence I'll say on camera.") to the end of the one
  // after ("Next, I block out two mornings for filming, and one afternoon for editing."): the pause that follows it, or
  // failing that the next word.
  const from = Math.max(0, starts[before]! - 0.15);
  const editing = texts.indexOf("editing", last);
  const pauseAfter = await page.locator(".transcript .pause").evaluateAll((pills, after) =>
    pills.map((pill) => Number((pill as HTMLElement).dataset.from)).find((start) => start > after), starts[editing]!);
  const until = (pauseAfter ?? starts[editing + 1]! - 0.05) + 0.1;
  const reached = await play(from, until);
  await page.waitForTimeout(1000);

  // Put back: a struck word clicked is selected, and the bar offers to put its cut back.
  mark("putBack");
  await page.waitForTimeout(1400);
  await words.nth(first + 2).click();
  await page.waitForTimeout(1000);
  await bar.getByRole("button", { name: "Put back" }).click();
  await page.waitForFunction(() => document.querySelectorAll(".transcript .word.removed").length === 0);
  mark("putBackDone");
  await page.waitForTimeout(1000);
  await page.keyboard.press("Escape"); // the selection cleared, the transcript as it began
  if ((await struck()) !== 0) throw new Error("Put back left words struck");
  await page.waitForTimeout(2500);
  mark("end");
  await page.waitForTimeout(3000);
  return { cutWords: wanted.length, shorter, boxes: { transcript, head, sentence }, play: { from, reached } };
});
