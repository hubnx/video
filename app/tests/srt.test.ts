/** The captions file (src/export/srt.ts): wrong here, every caption on YouTube is out of step with the edit. */
import { expect, it } from "vitest";
import { srt, srtTime } from "../src/export/srt.ts";
import { emptyEdit, remove, segments } from "../src/edit/timeline.ts";
import { flicksOf } from "../src/shared/time.ts";
import type { Word } from "../src/shared/transcript.ts";

const word = (text: string, start: number, end: number): Word => ({ text, start: flicksOf(start), end: flicksOf(end) });

it("writes SRT's time as hours, minutes, seconds and milliseconds", () => {
  expect(srtTime(3723.4567)).toBe("01:02:03,457");
  expect(srtTime(0)).toBe("00:00:00,000");
});

it("times each caption where it plays in the edit, a cut before it moving it earlier", () => {
  const words = [word("Hello.", 1, 1.5), word("Second", 6, 6.4), word("part.", 6.4, 6.9)];
  const edit = emptyEdit();
  remove(edit, { start: flicksOf(2), end: flicksOf(5), reason: "silence" });
  const file = srt(words, segments(edit, "a", flicksOf(10)));
  expect(file).toBe("1\n00:00:01,000 --> 00:00:01,500\nHello.\n\n2\n00:00:03,000 --> 00:00:03,900\nSecond part.\n");
});

it("keeps a caption whose only word's tail a cut takes, ending it where its piece of the edit ends", () => {
  const edit = emptyEdit();
  remove(edit, { start: flicksOf(2.2), end: flicksOf(4), reason: "silence" });
  const file = srt([word("Right.", 1.5, 2.4)], segments(edit, "a", flicksOf(10)));
  expect(file).toContain("00:00:01,500 --> 00:00:02,200");
});

it("ends a caption with its last word, though its first has no time of its own and its piece of the edit starts there", () => {
  const words = [word("Yes.", 3, 3), word("That's", 3, 3.4), word("it.", 3.5, 3.9), word("And", 5, 5.3), word("more.", 5.4, 5.8)];
  const edit = emptyEdit();
  remove(edit, { start: flicksOf(1), end: flicksOf(3), reason: "silence" });
  expect(srt(words, segments(edit, "a", flicksOf(10)))).toBe(
    "1\n00:00:01,000 --> 00:00:01,900\nYes. That's it.\n\n2\n00:00:03,000 --> 00:00:03,800\nAnd more.\n");
});
