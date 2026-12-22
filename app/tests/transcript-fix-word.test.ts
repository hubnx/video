import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isEdit } from "../electron/project-check.ts";
import { openProject, saveProject } from "../electron/project-file.ts";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { emptyEdit } from "../src/edit/timeline.ts";
import { srt } from "../src/export/srt.ts";
import { drawCaption } from "../src/preview/captions.ts";
import { DEFAULT_CHOICES, migrate, PROJECT_FORMAT, PROJECT_VERSION, tracksFromSegments, type Project } from "../src/shared/project.ts";
import { flicksOf } from "../src/shared/time.ts";
import { captionLines, captionText, captionWordLines } from "../src/shared/transcript.ts";
import { findPhrase, phraseIndex } from "../src/transcript-find.ts";
import { wordsOf } from "./fake-word-editing.ts";
import { soundOf } from "./helpers/sound.ts";

const heard = wordsOf("Try", "hubnexus", "today.");
function talk(words = heard) {
  const editor = new ClipEditor("talk", flicksOf(30), null);
  editor.setHeard(words, soundOf(words, 30));
  return editor;
}

describe("correcting a misheard word", () => {
  it("changes only the text in the transcript, captions and SRT, including across undo and redo", () => {
    const editor = talk();
    const check = (text: string) => {
      const words = wordsOf("Try", text, "today.");
      expect(editor.words).toEqual(words);
      expect(editor.words).toBe(editor.words);
      const captions = captionLines(editor.captionWords);
      expect(captions).toEqual([{ words, start: flicksOf(0), end: flicksOf(1.7) }]);
      expect(captionText(captions[0]!)).toEqual([`Try ${text} today.`]);
      expect(srt(editor.captionWords, editor.segments)).toBe(`1\n00:00:00,000 --> 00:00:01,700\nTry ${text} today.\n`);
    };
    check("hubnexus");
    expect(editor.fixWord(1, "  hubnx Video ")).toBeNull();
    check("hubnx Video");
    const index = phraseIndex(editor.words);
    expect(findPhrase(index, "hubnexus")).toEqual([]);
    expect(findPhrase(index, "Video today")).toEqual([{ first: 1, last: 2 }]);
    editor.undo();
    check("hubnexus");
    editor.redo();
    check("hubnx Video");
  });

  it("lights a phrase as one timed word and keeps every later highlight aligned across a line break", () => {
    const editor = talk(wordsOf("Try", "hubnexus", "to", "edit", "your", "next", "video", "today."));
    editor.fixWord(1, "hubnx Video");
    const caption = captionLines(editor.captionWords)[0]!;
    const lines = captionWordLines(caption);
    expect(lines).toHaveLength(2);
    expect(lines.flat()).toEqual(editor.words);
    for (const shown of editor.words) {
      const lit: string[] = [];
      const canvas = {
        clearRect() {}, strokeText() {}, measureText: (text: string) => ({ width: text.length }),
        fillStyle: "",
        fillText(text: string) {
          if (this.fillStyle === "#ffd84d") lit.push(text);
        },
      };
      drawCaption(canvas as unknown as CanvasRenderingContext2D, 1280, 720, caption, shown, "wordByWord");
      expect(lit).toEqual([shown.text]);
    }
  });

  it("refuses invalid indexes and blank text, and skips unchanged text without making undo steps", () => {
    const editor = talk();
    for (const index of [-1, 0.5, heard.length]) expect(editor.fixWord(index, "test")).toBe("not-a-word");
    for (const text of ["", "   "]) expect(editor.fixWord(1, text)).toBe("empty");
    expect(editor.fixWord(1, "hubnexus")).toBeNull();
    expect(editor.canUndo).toBe(false);
    editor.fixWord(1, "hubnx");
    editor.fixWord(1, "hubnx Video");
    editor.fixWord(1, " hubnx Video ");
    expect(editor.edit.wordFixes).toEqual([{ start: heard[1]!.start, heard: "hubnexus", text: "hubnx Video" }]);
    editor.undo();
    expect(editor.words[1]!.text).toBe("hubnx");
    editor.fixWord(1, "hubnexus");
    expect(editor.edit.wordFixes).toEqual([]);
    editor.undo();
    expect(editor.words[1]!.text).toBe("hubnx");
    editor.undo();
    expect(editor.canUndo).toBe(false);
  });

  it("matches a fresh transcript by both start and heard text, independent of index and end", () => {
    const editor = talk();
    editor.fixWord(1, "hubnx");
    const other = wordsOf("hubnexus", "another");
    editor.setHeard(other, null);
    expect(editor.words).toEqual(other);
    editor.fixWord(1, "updated");
    expect(editor.words[1]!.text).toBe("updated");
    const again = { ...heard[1]!, end: flicksOf(1.2) };
    editor.setHeard([again], null);
    expect(editor.words).toEqual([{ ...again, text: "hubnx" }]);
  });

  it("corrects only the one meant of two same words that came with one start, and again when the project is opened", () => {
    const words = wordsOf("the", "the", "end");
    words[1] = { ...words[0]! };
    const editor = talk(words);
    editor.fixWord(1, "then");
    const texts = (from: ClipEditor) => from.words.map((each) => each.text);
    expect(texts(editor)).toEqual(["the", "then", "end"]);
    const reopened = new ClipEditor("talk", flicksOf(30), { edit: editor.edit, choices: editor.choices });
    reopened.setHeard(words, null);
    expect(texts(reopened)).toEqual(["the", "then", "end"]);
  });

  it("gives each word a start of its own, in order, and tells two apart by it once they read the same", () => {
    const words = wordsOf("the", "them", "end", "of");
    for (const index of [1, 2]) words[index] = { ...words[index]!, start: words[0]!.start, end: words[0]!.start };
    const editor = talk(words);
    const starts = editor.words.map((each) => each.start);
    expect(starts).toEqual([0, 1, 2, words[3]!.start]);
    expect(editor.words.every((each) => each.end >= each.start)).toBe(true);
    editor.fixWord(1, "the"); // now two words read "the"
    editor.fixWord(editor.words.findIndex((each) => each.start === starts[1]), "then");
    expect(editor.words.map((each) => each.text)).toEqual(["the", "then", "end", "of"]);
  });

  it("takes the um mark off a word corrected to another, and shows it in the captions, through undo and redo", () => {
    const words = wordsOf("um", ...Array(30).fill("the"));
    const editor = talk(words);
    const check = (text: string, { filler }: { filler: boolean }) => {
      const first = editor.words[0]!;
      expect(first.text).toBe(text);
      expect(editor.fillers.map((each) => each.word)).toEqual(filler ? [words[0]] : []);
      expect(editor.captionWords.includes(first)).toBe(!filler);
    };
    check("um", { filler: true });
    editor.fixWord(0, "hum");
    check("hum", { filler: false });
    expect(srt(editor.captionWords, editor.segments)).toContain("hum the");
    editor.undo();
    check("um", { filler: true });
    editor.redo();
    check("hum", { filler: false });
    editor.fixWord(0, "uh"); // still an um, spelled another way
    check("uh", { filler: true });
  });

  it("hides a word corrected to an um from the captions while ums are hidden", () => {
    const editor = talk(wordsOf(...Array(31).fill("the")));
    editor.fixWord(1, "um");
    expect(editor.captionWords).not.toContain(editor.words[1]);
    editor.setHideFillers(false);
    expect(editor.captionWords[1]).toBe(editor.words[1]);
  });

  it("puts back an um that was cut before it was corrected", () => {
    const editor = talk(wordsOf("um", ...Array(30).fill("the")));
    editor.toggle(editor.fillers[0]!.cut);
    editor.fixWord(0, "hum");
    expect(editor.wordStates()[0]).toBe("cut");
    expect(editor.captionWords).not.toContain(editor.words[0]);
    editor.putBack(0, 0);
    expect(editor.wordStates()[0]).toBe("kept");
    expect(editor.captionWords[0]!.text).toBe("hum");
  });
});

describe("saved word corrections", () => {
  it("adds an empty list to every older format, preserving existing edits and tracks", () => {
    const { shorts, smoothCuts, ...originalChoices } = DEFAULT_CHOICES;
    const splits = [flicksOf(1)];
    for (let version = 1; version < PROJECT_VERSION; version++) {
      const tracks = tracksFromSegments([]);
      if (version >= 5) tracks[0]!.locked = true;
      const edit = { removed: [], splits, ...(version >= 2 && { zoomChanges: [] }), ...(version >= 3 && { framePlacements: [] }),
        ...(version >= 5 && { tracks }), ...(version >= 6 && { wordFixes: [] }) };
      const project = { format: PROJECT_FORMAT, version, clips: [], edit, choices: version === 1 ? originalChoices : DEFAULT_CHOICES };
      expect(migrate(project)).toEqual({ ...project, version: PROJECT_VERSION, edit: { ...emptyEdit(), splits, tracks, wordFixes: [] }, choices: DEFAULT_CHOICES });
    }
  });

  it("requires a list of whole non-negative starts, heard words and trimmed corrections on save", () => {
    const fix = { start: 0, heard: "um", text: "hum" };
    const valid = (wordFixes: unknown) => isEdit({ ...emptyEdit(), wordFixes });
    expect(valid([fix])).toBe(true);
    for (const bad of [undefined, {}, [null], Array(1)]) expect(valid(bad)).toBe(false);
    for (const bad of [{ start: -1 }, { start: 0.5 }, { heard: "" }, { heard: 4 }, { text: "" }, { text: " " }, { text: " hum" }, { text: 3 }]) {
      expect(valid([{ ...fix, ...bad }])).toBe(false);
    }
  });

  it("round-trips a correction and applies it when the clip is heard after reopening", async () => {
    const folder = await mkdtemp(path.join(tmpdir(), "word-fix-"));
    try {
      const file = path.join(folder, "talk.hubnxvideo");
      const editor = talk();
      editor.fixWord(1, "hubnx Video");
      const project: Project = { format: PROJECT_FORMAT, version: PROJECT_VERSION, clips: [], edit: editor.edit, choices: editor.choices };
      expect(isEdit(project.edit)).toBe(true);
      await saveProject(file, project);
      const opened = await openProject(file);
      expect(opened).toEqual(project);
      const reopened = new ClipEditor("talk", flicksOf(30), opened);
      reopened.setHeard(heard, null);
      expect(reopened.words[1]!.text).toBe("hubnx Video");
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  });
});
