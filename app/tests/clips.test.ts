/** A clip's original is known on the disk by the file itself (electron/clips.ts), so an export never goes over it. */
import { linkSync, mkdirSync, mkdtempSync, renameSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { Clips } from "../electron/clips.ts";

let folder = "";
const place = (name: string) => path.join(folder, name);
const video = (name: string, text = "a video") => {
  writeFileSync(place(name), text);
  utimesSync(place(name), 1_700_000_000, 1_700_000_000);
};

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), "clips-"));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

it("knows a clip's original by another name of its own, and once it's been renamed, moved or written to again", async () => {
  video("talk.mov");
  video("other.mov");
  const clips = new Clips(place("made"));
  const id = await clips.add(place("talk.mov"));
  const isOriginal = (name: string) => clips.isOriginal(id, place(name));
  expect(isOriginal("talk.mov")).toBe(true);
  linkSync(place("talk.mov"), place("linked.mov"));
  expect(isOriginal("linked.mov")).toBe(true);
  expect(isOriginal("other.mov")).toBe(false); // as long, and as old
  expect(isOriginal("none.mov")).toBe(false);

  mkdirSync(place("elsewhere"));
  renameSync(place("talk.mov"), place("elsewhere/renamed.mp4"));
  expect(isOriginal("elsewhere/renamed.mp4")).toBe(true);
  expect(isOriginal("talk.mov")).toBe(false);
  video("talk.mov", "another video"); // now with the name it was opened under, which it's protected by as well
  expect(isOriginal("talk.mov")).toBe(true);
});

it.skipIf(process.platform === "win32")("counts a file it can't look at as the original", async () => {
  video("talk.mov");
  const clips = new Clips(place("made"));
  const id = await clips.add(place("talk.mov"));
  expect(clips.isOriginal(id, place(`${"x".repeat(300)}.mov`))).toBe(true); // a name longer than the disk can look up
});
