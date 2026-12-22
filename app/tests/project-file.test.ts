/**
 * The project file (electron/project-file.ts, src/shared/project.ts): never lost, never half-written, and a project
 * from a newer release refused rather than overwritten (docs/plan.md › The promise › Never lose work).
 */
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { isEdit } from "../electron/project-check.ts";
import { Autosave, openProject, saveProject } from "../electron/project-file.ts";
import { DEFAULT_CHOICES, PROJECT_FORMAT, PROJECT_VERSION, type Project } from "../src/shared/project.ts";
import { emptyEdit, split } from "../src/edit/timeline.ts";
import { flicksOf } from "../src/shared/time.ts";

/** A file another program holds, and for how many more tries: Windows then neither reads nor renames it. */
const held = vi.hoisted(() => ({ file: "", tries: 0, code: "" }));
vi.mock("node:fs/promises", async (original) => {
  const real = await original<typeof import("node:fs/promises")>();
  const unlessHeld = <Given extends unknown[], Result>(call: (...given: Given) => Promise<Result>) => async (...given: Given) => {
    if (given[0] === held.file && held.tries-- > 0) throw Object.assign(new Error(held.code), { code: held.code });
    return call(...given);
  };
  return { ...real, readFile: unlessHeld(real.readFile as (...given: unknown[]) => Promise<unknown>), rename: unlessHeld(real.rename) };
});
/** From here on, `name` is held for so many tries, and the waits between them take no time. */
function hold(name: string, tries: number, code = "EBUSY"): void {
  Object.assign(held, { file: name, tries, code });
  vi.spyOn(globalThis, "setTimeout").mockImplementation(((work: () => void) => setImmediate(work)) as unknown as typeof setTimeout);
}

let folder: string;
let file: string;
beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), "project-"));
  file = path.join(folder, "talk.hubnxvideo");
});
afterEach(async () => {
  vi.restoreAllMocks();
  Object.assign(held, { file: "", tries: 0 });
  await rm(folder, { recursive: true, force: true });
});

/** A project told apart by where its one split is. */
function project(seconds: number): Project {
  const edit = emptyEdit();
  split(edit, flicksOf(seconds));
  return { format: PROJECT_FORMAT, version: PROJECT_VERSION, clips: [], edit, choices: DEFAULT_CHOICES };
}

it("saves and opens a project as it was", async () => {
  await saveProject(file, project(10));
  expect(await openProject(file)).toEqual(project(10));
  expect(existsSync(`${file}.writing`)).toBe(false);
});

const middle = { id: "b", at: flicksOf(3), name: "Verse" };
const end = { id: "c", at: flicksOf(7), name: "Credits" };

it.each([
  { problem: "markers at 7 s then 3 s", markers: [end, middle] },
  { problem: "a repeated marker id", markers: [{ ...end, at: flicksOf(0) }, middle, end] },
])("refuses $problem on save and reopen", async ({ markers }) => {
  const saved = project(10);
  saved.edit.markers = markers;
  await writeFile(file, JSON.stringify(saved));
  expect(await openProject(file)).toBeNull();
  expect(isEdit(saved.edit)).toBe(false);
});

it("preserves ordered markers with distinct ids, including ties", async () => {
  const saved = project(10);
  saved.edit.markers = [middle, { ...middle, id: "a", name: "Music" }, end];
  expect(isEdit(saved.edit)).toBe(true);
  await saveProject(file, saved);
  expect(await openProject(file)).toEqual(saved);
});

it("keeps the last save, and opens it when the file is unreadable", async () => {
  await saveProject(file, project(10));
  await saveProject(file, project(20));
  await writeFile(file, "{ half a fi"); // what a write cut short would leave, were it written in place
  expect(await openProject(file)).toEqual(project(10));
});

it("waits for a project another program holds, and refuses one that stays held rather than open the save before it", async () => {
  await saveProject(file, project(10));
  await saveProject(file, project(20));
  hold(file, 3);
  expect(await openProject(file)).toEqual(project(20));
  hold(file, Infinity);
  await expect(openProject(file)).rejects.toThrow("EBUSY");
  hold(file, 1, "EIO"); // on a network drive that's away for a moment
  await expect(openProject(file)).rejects.toThrow("EIO");
  expect(await openProject(file)).toEqual(project(20));
});

it("saves once a file that's held is let go", async () => {
  const autosave = new Autosave(file, 1000);
  autosave.changed(project(10));
  await autosave.flush();
  autosave.changed(project(20));
  hold(`${file}.writing`, 3); // as an antivirus looks at what has just been written
  await autosave.flush();
  expect(await openProject(file)).toEqual(project(20));
  expect(await openProject(`${file}.previous`)).toEqual(project(10));
});

it("makes the folder a project goes in, for a clip that needed no jobs", async () => {
  const inside = path.join(folder, "clip", "talk.hubnxvideo");
  await saveProject(inside, project(10));
  expect(await openProject(inside)).toEqual(project(10));
});

it("opens nothing where nothing was saved", async () => {
  expect(await openProject(file)).toBeNull();
});

it("refuses a project from a newer release rather than open it as something else", async () => {
  await writeFile(file, JSON.stringify({ ...project(10), version: PROJECT_VERSION + 1 }));
  await expect(openProject(file)).rejects.toThrow("PROJECT_FROM_A_NEWER_RELEASE");
});

it("saves about a second after the last of many quick changes, once, with the latest state", async () => {
  const autosave = new Autosave(file, 50);
  for (let seconds = 1; seconds <= 20; seconds++) autosave.changed(project(seconds));
  expect(existsSync(file)).toBe(false);
  await vi.waitFor(async () => expect(JSON.parse(await readFile(file, "utf8"))).toEqual(project(20)));
  await autosave.flush();
  expect(existsSync(`${file}.previous`)).toBe(false); // one save, not twenty
});

it("keeps what couldn't be saved, and saves it on quitting once it can be", async () => {
  const clip = path.join(folder, "clip");
  await writeFile(clip, ""); // in the way of the clip's folder: nothing can be saved, as on a full disk
  const autosave = new Autosave(path.join(clip, "talk.hubnxvideo"), 10);
  autosave.changed(project(10));
  await expect(autosave.flush()).rejects.toThrow();
  await rm(clip);
  await autosave.flush();
  expect(await openProject(path.join(clip, "talk.hubnxvideo"))).toEqual(project(10));
});

it("saves a change that comes while the one before it is being saved", async () => {
  const autosave = new Autosave(file, 1000);
  const older = { ...project(10), toJSON() {
    autosave.changed(project(20));
    return project(10);
  } };
  autosave.changed(older);
  await autosave.flush();
  expect(await openProject(file)).toEqual(project(10));
  await autosave.flush();
  expect(await openProject(file)).toEqual(project(20));
});

it("never saves an older state over a newer one, though the older couldn't be saved", async () => {
  const autosave = new Autosave(file, 1000);
  const older = { ...project(10), toJSON() {
    autosave.changed(project(20)); // while the older one is being saved
    throw new Error("can't be saved");
  } };
  autosave.changed(older);
  await expect(autosave.flush()).rejects.toThrow("can't be saved");
  await autosave.flush();
  expect(await openProject(file)).toEqual(project(20));
});
