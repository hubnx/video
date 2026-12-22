import { describe, expect, it, vi } from "vitest";
import { drawCaption, type CaptionPaint } from "../src/preview/captions.ts";
import { flicksOf } from "../src/shared/time.ts";
import { captionLines } from "../src/shared/transcript.ts";
import { wordsOf } from "./fake-word-editing.ts";

const paint: CaptionPaint = {
  fill: "ivory",
  lit: "#00ffff",
  outline: { colour: "navy", width: 0.2 },
};
const cue = captionLines(wordsOf("Try", "this."))[0]!;

function recordingCanvas(measure = (text: string) => text.length) {
  const fills: { text: string; colour: string; y: number }[] = [];
  const strokes: { text: string; colour: string; width: number }[] = [];
  const canvas = {
    clearRect: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: measure(text) })),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    fillText(text: string, _x: number, y: number) {
      fills.push({ text, colour: this.fillStyle, y });
    },
    strokeText(text: string) {
      strokes.push({ text, colour: this.strokeStyle, width: this.lineWidth });
    },
  };
  return { context: canvas as unknown as CanvasRenderingContext2D, fills, strokes };
}

describe("caption paint", () => {
  it("restores the default fills and outline on a canvas used for custom paint", () => {
    const { context, fills, strokes } = recordingCanvas();
    drawCaption(context, 1280, 720, cue, cue.words[0]!, "wordByWord", "video", paint);
    drawCaption(context, 1280, 720, cue, cue.words[1]!, "wordByWord");
    expect(fills.map(({ colour }) => colour)).toEqual([paint.lit, paint.fill, "#ffffff", "#ffd84d"]);
    expect(strokes.slice(2)).toEqual([
      { text: "Try", colour: "rgba(0, 0, 0, 0.85)", width: 6.4 },
      { text: "this.", colour: "rgba(0, 0, 0, 0.85)", width: 6.4 },
    ]);
  });

  it("paints both lines and lights a corrected phrase as one timed word", () => {
    const words = wordsOf("Try", "hubnx Video", "to", "edit", "your", "next", "video", "today.");
    const caption = captionLines(words)[0]!;
    const { context, fills, strokes } = recordingCanvas();
    drawCaption(context, 1280, 720, caption, words[1]!, "wordByWord", "video", paint);
    expect(new Set(fills.map(({ y }) => y)).size).toBe(2);
    expect(fills.map(({ text, colour }) => [text, colour])).toEqual(
      words.map(({ text }) => [text, text === "hubnx Video" ? paint.lit : paint.fill]),
    );
    expect(strokes).toEqual(words.map(({ text }) => ({ text, colour: "navy", width: 8 })));
  });

  it("lights only the last overlapping word and excludes a word starting at the frame end", () => {
    const { context, fills } = recordingCanvas();
    const start = flicksOf(0.49);
    drawCaption(context, 1280, 720, cue, { start, end: flicksOf(0.61) }, "wordByWord", "video", paint);
    drawCaption(context, 1280, 720, cue, { start, end: cue.words[1]!.start }, "wordByWord", "video", paint);
    expect(fills.map(({ colour }) => colour)).toEqual([paint.fill, paint.lit, paint.lit, paint.fill]);
  });

  it("never lights subtitles and skips every stroke when the outline is off", () => {
    const { context, fills, strokes } = recordingCanvas();
    drawCaption(context, 1280, 720, cue, cue.words[0]!, "subtitles", "shorts", { ...paint, outline: null });
    expect(fills.map(({ colour }) => colour)).toEqual([paint.fill, paint.fill]);
    expect(strokes).toEqual([]);
  });

  it("sizes the outline after fitting a long line", () => {
    // Twice the available 940 pixels shrinks the font from 40 to 20 pixels.
    const { context, strokes } = recordingCanvas((text) => text === "Try this." ? 1880 : text.length);
    drawCaption(context, 1000, 720, cue, cue, "subtitles", "video", paint);
    expect(strokes.map(({ width }) => width)).toEqual([4, 4]);
  });

  it("keeps both default and custom outlines at least two pixels wide", () => {
    const { context, strokes } = recordingCanvas();
    drawCaption(context, 160, 90, cue, cue, "subtitles");
    drawCaption(context, 160, 90, cue, cue, "subtitles", "video", paint);
    expect(strokes.map(({ width }) => width)).toEqual([2, 2, 2, 2]);
  });

  it("only clears the canvas between cues", () => {
    const { context, fills, strokes } = recordingCanvas();
    drawCaption(context, 1280, 720, null, cue, "wordByWord", "video", paint);
    expect(context.clearRect).toHaveBeenCalledExactlyOnceWith(0, 0, 1280, 720);
    expect(context.measureText).not.toHaveBeenCalled();
    expect(fills).toEqual([]);
    expect(strokes).toEqual([]);
  });
});
