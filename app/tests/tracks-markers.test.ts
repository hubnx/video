import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isEdit } from "../electron/project-check.ts";
import { openProject, saveProject } from "../electron/project-file.ts";
import { History } from "../src/edit/history.ts";
import {
  addMarker, clearInOut, moveMarker, nextMarker, previousMarker, removeMarker, renameMarker, setInOutRange, setInPoint, setOutPoint,
} from "../src/edit/markers.ts";
import { emptyEdit } from "../src/edit/timeline.ts";
import { DEFAULT_CHOICES, migrate, PROJECT_FORMAT, PROJECT_VERSION, tracksFromSegments, type Edit, type Project } from "../src/shared/project.ts";
import { flicksOf as s } from "../src/shared/time.ts";

const intro = { id: "a", at: s(0), name: "Intro" };
const middle = { id: "b", at: s(3), name: "" };
const end = { id: "c", at: s(7), name: "Credits" };

function change(history: History<Edit>, apply: (edit: Edit) => boolean): Edit {
  const before = history.state;
  const after = history.change((draft) => { expect(apply(draft)).toBe(true); });
  expect(after).not.toEqual(before);
  expect(history.undo()).toEqual(before);
  expect(history.redo()).toEqual(after);
  return after;
}

describe("timeline markers", () => {
  it("keeps ties in insertion order, renames, reorders and deletes by id through undo and redo", () => {
    const history = new History(emptyEdit());
    const tied = { id: "d", at: middle.at, name: "Verse" };
    expect(change(history, (edit) => addMarker(edit, end)).markers).toEqual([end]);
    expect(change(history, (edit) => addMarker(edit, { id: "b", at: s(3) })).markers).toEqual([middle, end]);
    expect(change(history, (edit) => addMarker(edit, tied)).markers).toEqual([middle, tied, end]);
    const renamed = { ...middle, name: "Music" };
    expect(change(history, (edit) => renameMarker(edit, "b", "Music")).markers).toEqual([renamed, tied, end]);
    const moved = { ...end, at: s(1) };
    expect(change(history, (edit) => moveMarker(edit, "c", s(1))).markers).toEqual([moved, renamed, tied]);
    expect(change(history, (edit) => removeMarker(edit, "b")).markers).toEqual([moved, tied]);
  });

  it("skips all markers at the current time and stops at either end", () => {
    const tied = { ...middle, id: "d" };
    const markers = [intro, middle, tied, end];
    expect(nextMarker([], s(0))).toBeNull();
    expect(previousMarker([], s(1))).toBeNull();
    expect(previousMarker(markers, intro.at)).toBeNull();
    expect(nextMarker(markers, intro.at)).toBe(middle);
    expect(nextMarker(markers, middle.at)).toBe(end);
    expect(previousMarker(markers, middle.at)).toBe(intro);
    expect(previousMarker(markers, end.at)).toBe(tied);
    expect(nextMarker(markers, end.at)).toBeNull();
  });

  it("leaves history untouched for invalid, missing or unchanged markers", () => {
    const history = new History({ ...emptyEdit(), markers: [intro] });
    const before = history.state;
    history.change((edit) => {
      expect(addMarker(edit, { ...intro, at: s(1) })).toBe(false);
      expect(addMarker(edit, { id: "", at: s(1) })).toBe(false);
      expect(addMarker(edit, { id: "b", at: s(-1) })).toBe(false);
      expect(moveMarker(edit, "a", s(-1))).toBe(false);
      expect(moveMarker(edit, "a", intro.at)).toBe(false);
      expect(renameMarker(edit, "a", intro.name)).toBe(false);
      expect(moveMarker(edit, "missing", s(2))).toBe(false);
      expect(renameMarker(edit, "missing", "Name")).toBe(false);
      expect(removeMarker(edit, "missing")).toBe(false);
    });
    expect(history.state).toBe(before);
    expect(history.canUndo).toBe(false);
  });
});

describe("in and out points", () => {
  it("keeps the opposite point until crossed, then uses the timeline boundary", () => {
    const history = new History(emptyEdit());
    const setIn = (at: number) => change(history, (edit) => setInPoint(edit, s(at), s(10))).inOut;
    const setOut = (at: number) => change(history, (edit) => setOutPoint(edit, s(at))).inOut;
    expect(setIn(2)).toEqual({ in: s(2), out: s(10) });
    expect(setOut(6)).toEqual({ in: s(2), out: s(6) });
    expect(setIn(4)).toEqual({ in: s(4), out: s(6) });
    expect(setIn(7)).toEqual({ in: s(7), out: s(10) });
    expect(setOut(5)).toEqual({ in: s(0), out: s(5) });
    expect(setIn(5)).toEqual({ in: s(5), out: s(10) });
    expect(setOut(5)).toEqual({ in: s(0), out: s(5) });
    const range = { in: s(3), out: s(7) };
    expect(change(history, (edit) => setInOutRange(edit, range)).inOut).toEqual(range);
    expect(change(history, clearInOut).inOut).toBeNull();
    expect(setOut(8)).toEqual({ in: s(0), out: s(8) });
    expect(change(history, (edit) => setInOutRange(edit, null)).inOut).toBeNull();
  });

  it("skips invalid or unchanged points and ranges without creating undo steps", () => {
    const history = new History(emptyEdit());
    history.change((edit) => { expect(clearInOut(edit)).toBe(false); });
    expect(history.canUndo).toBe(false);
    const range = { in: s(3), out: s(7) };
    change(history, (edit) => setInOutRange(edit, range));
    history.change((edit) => {
      expect(setInPoint(edit, s(-1), s(10))).toBe(false);
      expect(setInPoint(edit, s(0), s(0))).toBe(false);
      expect(setInPoint(edit, s(10), s(10))).toBe(false);
      expect(setInPoint(edit, range.in, s(10))).toBe(false);
      expect(setOutPoint(edit, s(0))).toBe(false);
      expect(setOutPoint(edit, range.out)).toBe(false);
      expect(setInOutRange(edit, { ...range })).toBe(false);
      expect(setInOutRange(edit, { in: s(-1), out: s(2) })).toBe(false);
      expect(setInOutRange(edit, { in: s(3), out: s(3) })).toBe(false);
      expect(setInOutRange(edit, { in: s(3), out: s(2) })).toBe(false);
    });
    expect(history.undo()).toEqual(emptyEdit());
    expect(history.canUndo).toBe(false);
  });
});

describe("saved markers and range", () => {
  const edit = { ...emptyEdit(), markers: [intro, middle, end], inOut: { in: s(0), out: s(7) } };

  it("requires marker ids, names and whole non-negative times, and a null or increasing range", () => {
    expect(isEdit(edit)).toBe(true);
    expect(isEdit(emptyEdit())).toBe(true);
    const { markers, ...withoutMarkers } = edit;
    expect(isEdit(withoutMarkers)).toBe(false);
    for (const bad of [null, {}, [null], Array(1)]) expect(isEdit({ ...edit, markers: bad })).toBe(false);
    for (const bad of [{ id: "" }, { id: 1 }, { at: -1 }, { at: 0.5 }, { name: 1 }]) {
      expect(isEdit({ ...edit, markers: [{ ...intro, ...bad }] })).toBe(false);
    }
    for (const inOut of [undefined, {}, { in: -1, out: 2 }, { in: 1, out: 1 }, { in: 2, out: 1 }, { in: 0.5, out: 1 }, { in: 1, out: 1.5 }]) {
      expect(isEdit({ ...edit, inOut })).toBe(false);
    }
  });

  it("opens every older format with no markers or range and preserves earlier edits", () => {
    const { shorts, smoothCuts, ...originalChoices } = DEFAULT_CHOICES;
    const splits = [s(3)];
    const removed = [{ start: s(1), end: s(2), reason: "silence" }];
    for (let version = 1; version < PROJECT_VERSION; version++) {
      const tracks = tracksFromSegments([]);
      if (version >= 5) tracks[0]!.locked = true;
      const oldEdit = {
        removed, splits,
        ...(version >= 2 && { zoomChanges: [{ at: s(2), kind: "removed" }] }),
        ...(version >= 3 && { framePlacements: [{ from: s(2), to: s(3), centre: 0.4 }] }),
        ...(version >= 5 && { tracks }),
        ...(version >= 6 && { wordFixes: [{ start: s(2), heard: "sea", text: "see" }] }),
      };
      const project = { format: PROJECT_FORMAT, version, clips: [], edit: oldEdit, choices: version === 1 ? originalChoices : DEFAULT_CHOICES };
      expect(migrate(structuredClone(project))).toEqual({
        ...project, version: PROJECT_VERSION, choices: DEFAULT_CHOICES,
        edit: { ...emptyEdit(), tracks, ...oldEdit, markers: [], inOut: null },
      });
    }
  });

  it("saves and reopens the exact markers and range", async () => {
    const folder = await mkdtemp(path.join(tmpdir(), "tracks-markers-"));
    try {
      const file = path.join(folder, "talk.hubnxvideo");
      const project: Project = { format: PROJECT_FORMAT, version: PROJECT_VERSION, clips: [], edit, choices: DEFAULT_CHOICES };
      await saveProject(file, project);
      expect(await openProject(file)).toEqual(project);
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  });
});
