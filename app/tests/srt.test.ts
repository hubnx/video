/** The captions file (src/export/srt.ts): wrong here, every caption on YouTube is out of step with the edit. */
import { expect, it } from "vitest";
import { serializeSrt, srt, srtCues, srtTime, translatedSrt } from "../src/export/srt.ts";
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
  const parts = segments(edit, "a", flicksOf(10));
  const original = "1\n00:00:01,000 --> 00:00:01,500\nHello.\n\n2\n00:00:03,000 --> 00:00:03,900\nSecond part.\n";
  expect(srt(words, parts)).toBe(original);

  const cues = srtCues(words, parts);
  expect(cues.map((cue) => cue.lines)).toEqual([["Hello."], ["Second part."]]);
  expect(translatedSrt(cues, [["مرحبًا بكم!"], ["والآن،", "الجزء الثاني."]])).toBe(
    "1\n00:00:01,000 --> 00:00:01,500\nمرحبًا بكم!\n\n2\n00:00:03,000 --> 00:00:03,900\nوالآن،\nالجزء الثاني.\n",
  );
  expect(serializeSrt(cues)).toBe(original);
});

it("keeps a caption whose only word's tail a cut takes, ending it where its piece of the edit ends", () => {
  const edit = emptyEdit();
  remove(edit, { start: flicksOf(2.2), end: flicksOf(4), reason: "silence" });
  const words = [word("Right.", 1.5, 2.4)];
  const parts = segments(edit, "a", flicksOf(10));
  const cues = srtCues(words, parts);
  expect(srt(words, parts)).toBe("1\n00:00:01,500 --> 00:00:02,200\nRight.\n");
  expect(translatedSrt(cues, [["D’accord."]])).toBe("1\n00:00:01,500 --> 00:00:02,200\nD’accord.\n");
});

it("skips an unmappable caption before numbering and gives the first kept cue at least 0.2 seconds in both files", () => {
  const edit = emptyEdit();
  remove(edit, { start: flicksOf(0), end: flicksOf(2), reason: "silence" });
  const cues = srtCues([word("Gone.", 1, 1.5), word("Go!", 3, 3.05)], segments(edit, "a", flicksOf(5)));
  expect(cues).toEqual([{ start: 1, end: 1.2, lines: ["Go!"] }]);
  expect(serializeSrt(cues)).toBe("1\n00:00:01,000 --> 00:00:01,200\nGo!\n");
  expect(translatedSrt(cues, [["走！"]])).toBe("1\n00:00:01,000 --> 00:00:01,200\n走！\n");
});

it("keeps the original line break when a translation fits on one line", () => {
  const words = [word("The train arrives here", 1, 1.5), word("at six in the morning.", 1.5, 2)];
  const parts = segments(emptyEdit(), "a", flicksOf(3));
  const cues = srtCues(words, parts);
  expect(translatedSrt(cues, [["列車は朝６時に到着します。"]])).toBe("1\n00:00:01,000 --> 00:00:02,000\n列車は朝６時に到着します。\n");
  expect(cues[0]!.lines).toEqual(["The train arrives here", "at six in the morning."]);
  expect(srt(words, parts)).toBe("1\n00:00:01,000 --> 00:00:02,000\nThe train arrives here\nat six in the morning.\n");
});

it.each([
  { problem: "a missing translation", translations: [["Un."]] },
  { problem: "an extra translation", translations: [["Un."], ["Deux."], ["Trois."]] },
  { problem: "an empty cue", translations: [["Un."], []] },
  { problem: "an empty line", translations: [["Un."], [""]] },
  { problem: "a blank second line", translations: [["Un."], ["Deux.", " \t "]] },
  { problem: "three lines", translations: [["Un."], ["Et", "de", "deux."]] },
  { problem: "a carriage return", translations: [["Un."], ["Et\rdeux."]] },
  { problem: "a line feed", translations: [["Un."], ["Et\ndeux."]] },
])("rejects $problem without changing the original cues", ({ translations }) => {
  const cues = srtCues([word("One.", 0, 0.5), word("Two.", 1, 1.5)], segments(emptyEdit(), "a", flicksOf(2)));
  const original = serializeSrt(cues);
  expect(() => translatedSrt(cues, translations)).toThrow("SRT_INVALID_TRANSLATIONS");
  expect(serializeSrt(cues)).toBe(original);
});

it("writes nothing when there are no cues in either language", () => {
  expect(srt([], [])).toBe("");
  expect(translatedSrt([], [])).toBe("");
});

it("ends a caption with its last word, though its first has no time of its own and its piece of the edit starts there", () => {
  const words = [word("Yes.", 3, 3), word("That's", 3, 3.4), word("it.", 3.5, 3.9), word("And", 5, 5.3), word("more.", 5.4, 5.8)];
  const edit = emptyEdit();
  remove(edit, { start: flicksOf(1), end: flicksOf(3), reason: "silence" });
  expect(srt(words, segments(edit, "a", flicksOf(10)))).toBe(
    "1\n00:00:01,000 --> 00:00:01,900\nYes. That's it.\n\n2\n00:00:03,000 --> 00:00:03,800\nAnd more.\n");
});
