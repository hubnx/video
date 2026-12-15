/**
 * Films the Short "cut a part out on the timeline, and undo it" (films.md row 14), as film.ts films every Short: the
 * playhead moved to the pause before "Then I pick three.", Split; moved past it, Split; moved into it, Delete piece; the
 * preview played across where it was; then ⌘Z, and the piece is back.
 *
 *   pnpm build && taskpolicy -b pnpm exec node scripts/demo/shorts/trim.ts
 *
 * Into video/local/films/trim/film/: raw.webm and plan.json.
 */
import { filmShort } from "./film.ts";

const plain = (text: string) => text.toLowerCase().replace(/[^a-z' ]/g, "").trim();

await filmShort("trim", async ({ page, mark, box, play }) => {
  const words = page.locator(".transcript .word");
  const texts = (await words.allInnerTexts()).map(plain);
  const starts = await words.evaluateAll((spans) => spans.map((span) => Number((span as HTMLElement).dataset.start)));
  const then = texts.findIndex((text, at) => text === "then" && texts[at + 1] === "i" && texts[at + 2] === "pick");
  if (then < 0 || texts[then + 3] !== "three") throw new Error(`the transcript has no "then I pick three": it heard ${texts.join(" ")}`);
  const after = then + 4; // "One to teach something…"
  const from = starts[then]! - 0.2;
  const to = starts[after]! - 0.2;
  const canvas = await box(page.locator(".preview-canvas"));
  const tools = await box(page.locator(".timeline-tools"));
  const length = async () => Number(await page.locator(".timeline-canvas").getAttribute("data-length"));
  const seek = async (seconds: number) => {
    await page.locator(".preview-bar").evaluate((input: HTMLInputElement, value) => {
      input.value = String(value);
      input.dispatchEvent(new Event("input"));
    }, seconds);
    await page.waitForTimeout(700);
  };
  const split = page.getByRole("button", { name: "Split (S)" });
  await seek(from - 2);
  mark("hook");
  await page.waitForTimeout(3000);

  mark("splitStart");
  await seek(from);
  await split.click();
  mark("splitStartDone");
  await page.waitForTimeout(1200);
  mark("splitEnd");
  await seek(to);
  await split.click();
  mark("splitEndDone");
  await page.waitForTimeout(1200);

  const before = await length();
  mark("delete");
  await seek((from + to) / 2);
  await page.getByRole("button", { name: "Delete piece" }).click();
  await page.waitForFunction((was) => Number(document.querySelector(".timeline-canvas")?.getAttribute("data-length")) < was - 0.5, before);
  mark("deleted");
  const shorter = before - (await length());
  await page.waitForTimeout(1200);

  // Whole sentences either side of the cut: from "every idea I had during the week." to the end of "…and one just for fun.",
  // the pause after it.
  const every = texts.lastIndexOf("every", then);
  const fun = texts.indexOf("fun", after);
  const pauseAfter = await page.locator(".transcript .pause").evaluateAll((pills, at) =>
    pills.map((pill) => Number((pill as HTMLElement).dataset.from)).find((start) => start > at), starts[fun]!);
  // Close to "every": 0.15 s before it, the tail of "write down" was heard as "on" and burned in (12-14).
  const playFrom = Math.max(0, starts[every]! - 0.03);
  const reached = await play(playFrom, (pauseAfter ?? starts[fun + 1]! - 0.05) + 0.1);
  await page.waitForTimeout(800);

  mark("undo");
  await page.waitForTimeout(600);
  await page.keyboard.press("Meta+z");
  await page.waitForFunction((was) => Number(document.querySelector(".timeline-canvas")?.getAttribute("data-length")) >= was - 0.01, before);
  mark("undone");
  await page.waitForTimeout(2500);
  mark("end");
  await page.waitForTimeout(3500);
  return { shorter, boxes: { canvas, tools }, play: { from: playFrom, reached } };
});
