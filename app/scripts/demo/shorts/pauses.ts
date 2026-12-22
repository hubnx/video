/**
 * Films the Short "long pauses cut in one click, each one kept or undone" (films.md row 2), as film.ts films every
 * Short: the demo talk's long pauses marked in the transcript; Clean up cuts them all; one is clicked back; the preview
 * plays across a cut that stays.
 *
 *   pnpm build && taskpolicy -b pnpm exec node scripts/demo/shorts/pauses.ts
 *
 * Into video/local/films/pauses/film/: raw.webm and plan.json.
 */
import { filmShort } from "./film.ts";
import { cleanUpWithPauses } from "../../cleanup-labels.ts";

await filmShort("pauses", async ({ page, mark, box, play }) => {
  const cleanUp = page.getByRole("button", { name: cleanUpWithPauses });
  await cleanUp.waitFor();
  const silences = Number(/(\d+)/.exec(await cleanUp.innerText())![1]);
  const row = await box(page.locator(".cleanup .cleanup-row").first());
  const transcript = await box(page.locator(".clip-side .transcript"));
  const pauses = page.locator(".transcript .pause");
  const pauseAt = async (index: number) => ({ from: Number(await pauses.nth(index).getAttribute("data-from")), to: Number(await pauses.nth(index).getAttribute("data-to")) });
  mark("marked");
  await page.waitForTimeout(3000);
  mark("cut");
  await cleanUp.click();
  await page.locator(".transcript .pause.cut").first().waitFor();
  const shorter = Number(/([\d.]+) s/.exec(await page.locator(".cleanup-saved").innerText())![1]);
  await page.waitForTimeout(3000);
  // The second pause comes back; the third stays cut, and the preview plays across it.
  mark("putBack");
  await pauses.nth(1).click();
  await page.waitForFunction(() => !document.querySelectorAll(".transcript .pause")[1]?.classList.contains("cut"));
  const putBack = await box(pauses.nth(1));
  await page.waitForTimeout(3000);
  // From the start of the clause before the cut ("one to tell a story, and one just for fun.") to the next pause, so
  // what's heard is whole sentences joined where the pause was.
  const across = await pauseAt(2);
  const next = await pauseAt(3);
  const starts = await page.locator(".transcript .word").evaluateAll((spans) => spans.map((span) => Number((span as HTMLElement).dataset.start)));
  const before = starts.filter((start) => start < across.from);
  const from = Math.max(0, before[before.length - 10]! - 0.15);
  const reached = await play(from, next.from + 0.1);
  await page.waitForTimeout(3000);
  mark("end");
  return { silences, shorter, boxes: { row, transcript, putBack }, play: { from, reached, across } };
});
