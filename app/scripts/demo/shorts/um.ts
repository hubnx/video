/**
 * Films the Short "'um's underlined, cut one click at a time" (films.md row 13), as film.ts films every Short: the demo
 * talk's one "um" ("So, um, the first thing I do…") underlined in the transcript, the pointer on it showing its Cut tag,
 * one click cutting it, and the preview played across where it was.
 *
 *   pnpm build && taskpolicy -b pnpm exec node scripts/demo/shorts/um.ts
 *
 * Into video/local/films/um/film/: raw.webm and plan.json.
 */
import { filmShort } from "./film.ts";

const plain = (text: string) => text.toLowerCase().replace(/[^a-z' ]/g, "").trim();

await filmShort("um", async ({ page, mark, box, play }) => {
  const words = page.locator(".transcript .word");
  const um = page.locator(".transcript .word.filler").first();
  await um.waitFor();
  const texts = (await words.allInnerTexts()).map(plain);
  const starts = await words.evaluateAll((spans) => spans.map((span) => Number((span as HTMLElement).dataset.start)));
  const index = await words.evaluateAll((spans) => spans.findIndex((span) => span.classList.contains("filler")));
  if (texts[index] !== "um") throw new Error(`the underlined word is "${texts[index]}", not "um"`);
  const transcript = await box(page.locator(".clip-side .transcript"));
  const note = await box(page.locator(".cleanup-fillers"));
  const umBox = await box(um);
  mark("hook");
  await page.waitForTimeout(3000);

  mark("point");
  await page.waitForTimeout(500);
  await page.mouse.move(umBox.x + umBox.width / 2, umBox.y + umBox.height / 2, { steps: 15 });
  mark("hover");
  await page.waitForTimeout(2000);

  mark("cut");
  await um.click();
  await page.waitForFunction((at) => document.querySelectorAll(".transcript .word")[at]?.classList.contains("removed"), index);
  mark("cutDone");
  await page.mouse.move(umBox.x + umBox.width / 2, umBox.y + 120, { steps: 6 }); // off the word, so its tag goes
  await page.waitForTimeout(1200);

  // From "So" to the end of its sentence ("…every idea I had during the week."): the pause after it, or the next word.
  const from = Math.max(0, starts[index - 1]! - 0.15);
  const week = texts.indexOf("week", index);
  const pauseAfter = await page.locator(".transcript .pause").evaluateAll((pills, after) =>
    pills.map((pill) => Number((pill as HTMLElement).dataset.from)).find((start) => start > after), starts[week]!);
  const until = (pauseAfter ?? starts[week + 1]! - 0.05) + 0.1;
  const reached = await play(from, until);
  await page.waitForTimeout(800);
  mark("end");
  await page.waitForTimeout(3500);
  return { boxes: { transcript, note, um: umBox }, play: { from, reached } };
});
