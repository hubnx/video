/** The export dialog (src/export-view.ts): where it says it saves is what this opening of it was told. */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { exportView } from "../src/export-view.ts";
import type { ExportDestination } from "../src/shared/app-api.ts";
import type { Clip } from "../src/shared/media.ts";
import { flicksOf } from "../src/shared/time.ts";
import { words } from "../src/words.ts";
import { FakeElement, findElements } from "./helpers/fake-dom.ts";

const clip = { id: "c", name: "talk.mp4", facts: { durationSeconds: 10, container: "mp4", audio: null,
  video: { codec: "h264", width: 1920, height: 1080, pixelAspect: 1, rotation: 0, frameRate: 30, variableFrameRate: false, bitDepth: 8, dynamic: "sdr" } } } as unknown as Clip;

/** What the main process has been asked and hasn't answered yet, oldest first. */
let asked: ((given: ExportDestination) => void)[] = [];
const answer = async (which: number, fileName: string) => {
  asked.splice(which, 1)[0]!({ path: `/videos/${fileName}`, folderName: "videos", fileName, replacesCaptions: null });
  await new Promise((resolve) => setImmediate(resolve));
};

beforeEach(() => {
  asked = [];
  const ask = () => new Promise<ExportDestination>((resolve) => asked.push(resolve));
  vi.stubGlobal("document", { createElement: (tag: string) => new FakeElement(tag) });
  vi.stubGlobal("window", { video: { exportDestination: ask, changeExportDestination: ask, logProblem: () => {} } });
});
afterEach(() => vi.unstubAllGlobals());

it("takes no answer asked for before it was closed and opened again, neither the save dialog's nor the first name it's given", async () => {
  const { element, open } = exportView(clip, new ClipEditor("c", flicksOf(10), null), async () => "", async () => {});
  const dialog = element as unknown as FakeElement;
  const change = findElements(dialog, (each) => each.textContent === words.export.change)[0]!;
  const start = findElements(dialog, (each) => each.tagName === "button" && each.textContent === words.export.start)[0]!;
  const saysTo = () => findElements(dialog, (each) => each.classList.contains("export-place-name"))[0]!.textContent;

  open();
  await answer(0, "talk edited.mp4");
  expect(saysTo()).toBe(words.export.place("videos", "talk edited.mp4"));
  change.onclick!();
  open();
  await answer(1, "talk edited 2.mp4");
  await answer(0, "chosen before.mp4");
  expect(saysTo()).toBe(words.export.place("videos", "talk edited 2.mp4"));

  expect(start.disabled).toBe(false);
  change.onclick!(); // and this opening can ask again; Export waits for the answer
  expect(start.disabled).toBe(true);
  await answer(0, "chosen now.mp4");
  expect(start.disabled).toBe(false);
  expect(saysTo()).toBe(words.export.place("videos", "chosen now.mp4"));

  open();
  open();
  await answer(1, "talk edited 3.mp4");
  await answer(0, "talk edited 2.mp4");
  expect(saysTo()).toBe(words.export.place("videos", "talk edited 3.mp4"));
});
