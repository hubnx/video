/**
 * What the transcript says, on screen and to a screen reader (src/words.ts; docs/design/1.2-edit-by-transcript.md › 7,
 * 10, 12): the caret's word with its state, the selection, each cut and put-back, every refusal in plain words, and the
 * clean-up row after a put-back.
 */
import { describe, expect, it } from "vitest";
import type { WordCutRefusal } from "../src/edit/word-editing.ts";
import { words } from "../src/words.ts";

describe("a screen reader hears", () => {
  it("the caret's word with its state", () => {
    expect(words.transcript.option("today", "kept")).toBe("today, kept");
    expect(words.transcript.option("um", "cut")).toBe("um, cut");
  });

  it("the selection: words and seconds", () => {
    expect(words.transcript.selected(3, 1.2)).toBe("3 words, 1.2 seconds selected");
    expect(words.transcript.selected(1, 0.44)).toBe("1 word, 0.4 seconds selected");
  });

  it("each cut and put-back, and a pause's seconds alone", () => {
    expect(words.transcript.cutDone(4, 1.3)).toBe("Cut 4 words, 1.3 seconds");
    expect(words.transcript.putBackDone(1, 0.4)).toBe("Put back 1 word, 0.4 seconds");
    expect(words.transcript.cutDone(0, 1.2)).toBe("Cut 1.2 seconds");
  });
});

describe("the bar over the selection", () => {
  it("says what's selected in short", () => {
    expect(words.transcript.selection(3, 1.25)).toBe("3 words · 1.3 s");
  });

  it("says why a cut was refused in plain words, the transcript still arriving among them", () => {
    const refusals: Record<WordCutRefusal, string> = words.transcript.refusals;
    expect(refusals["transcript-not-done"]).toBe("Cutting opens when the transcript is finished.");
    for (const text of Object.values(refusals)) expect(text).toMatch(/^[A-Z].*\.$/);
  });
});

describe("the clean-up row", () => {
  it("after a put-back says what's still cut beside Cut the rest", () => {
    expect(words.cleanup.someCut(6, 7, 8)).toBe("Cut 6 of 7 · 8.0 s shorter");
    expect(words.cleanup.cutTheRest).toBe("Cut the rest");
  });
});
