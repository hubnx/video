/** A clip's original is known on the disk by the file itself (electron/clips.ts), so an export never goes over it. */
import { copyFileSync, linkSync, mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { Clips } from "../electron/clips.ts";

let folder = "";
const place = (name: string) => path.join(folder, name);
const video = (name: string, text = "a video", seconds = 1_700_000_000) => {
  writeFileSync(place(name), text);
  utimesSync(place(name), seconds, seconds);
};

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), "clips-"));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

it("knows a clip's original by another name of its own, and once it's been renamed, moved or written to again", async () => {
  video("talk.mov");
  video("shorter.mov", "video");
  video("later.mov", "a video", 1_700_000_001);
  const clips = new Clips(place("made"));
  const id = await clips.add(place("talk.mov"));
  const isOriginal = (name: string) => clips.isOriginal(id, place(name));
  expect(isOriginal("talk.mov")).toBe(true);
  linkSync(place("talk.mov"), place("linked.mov"));
  expect(isOriginal("linked.mov")).toBe(true);
  expect([isOriginal("shorter.mov"), isOriginal("later.mov")]).toEqual([false, false]);
  expect(isOriginal("none.mov")).toBe(false);

  mkdirSync(place("elsewhere"));
  renameSync(place("talk.mov"), place("elsewhere/renamed.mp4"));
  expect(isOriginal("elsewhere/renamed.mp4")).toBe(true);
  copyFileSync(place("elsewhere/renamed.mp4"), place("numbered-anew.mp4")); // a memory card can give a renamed file a new number
  utimesSync(place("numbered-anew.mp4"), 1_700_000_000, 1_700_000_000);
  expect(isOriginal("numbered-anew.mp4")).toBe(true);
  utimesSync(place("elsewhere/renamed.mp4"), 1_800_000_000, 1_800_000_000);
  expect(isOriginal("elsewhere/renamed.mp4")).toBe(true); // written to since, too
  expect(isOriginal("talk.mov")).toBe(false);
  video("talk.mov", "another video"); // now with the name it was opened under, which it's protected by as well
  expect(isOriginal("talk.mov")).toBe(true);
});

it.skipIf(process.platform === "win32")("counts the file that the original's name has come to lead to: that's the one read now", async () => {
  video("talk.mov");
  video("later.mov", "another video");
  const clips = new Clips(place("made"));
  const id = await clips.add(place("talk.mov"));
  expect(clips.isOriginal(id, place("later.mov"))).toBe(false);
  rmSync(place("talk.mov"));
  symlinkSync(place("later.mov"), place("talk.mov"));
  expect(clips.isOriginal(id, place("later.mov"))).toBe(true);
});

it.skipIf(process.platform === "win32")("counts a file it can't look at as the original", async () => {
  video("talk.mov");
  const clips = new Clips(place("made"));
  const id = await clips.add(place("talk.mov"));
  expect(clips.isOriginal(id, place(`${"x".repeat(300)}.mov`))).toBe(true); // a name longer than the disk can look up
});
