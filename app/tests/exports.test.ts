/** An export's files (electron/exports.ts), with a stand-in for FFmpeg: whatever is already in the folder, the video being
 * exported among it, is as it was afterwards, and nothing of the export's own is left but what the person asked for. */
import { chmodSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Exports } from "../electron/exports.ts";

// The stand-in is a shell script, which Windows doesn't run by its name.
describe.skipIf(process.platform === "win32")("an export's files", () => {
  let tools = "";
  let folder = "";
  let exports: Exports;
  const place = (name: string) => path.join(folder, name);
  const read = (name: string) => readFileSync(place(name), "utf8");

  beforeEach(() => {
    [tools, folder] = [mkdtempSync(path.join(tmpdir(), "exports-tools-")), mkdtempSync(path.join(tmpdir(), "exports-"))];
    const ffmpeg = path.join(tools, "ffmpeg");
    writeFileSync(ffmpeg, "#!/bin/sh\nfor last; do :; done\nprintf exported > \"$last\"\n"); // it writes its last argument
    chmodSync(ffmpeg, 0o755);
    exports = new Exports(ffmpeg);
  });
  afterEach(() => {
    for (const made of [tools, folder]) rmSync(made, { recursive: true, force: true });
  });

  async function exportTo(name: string, captions: string | null): Promise<void> {
    const id = await exports.begin(place(name));
    await exports.write(id, 0, Buffer.from("picture"));
    await exports.finish(id, { stretches: [{ from: 0, to: 1 }], source: "talk.wav" }, 1, captions, () => {});
  }

  it("leaves alone a video named as one of its own files would be", async () => {
    const taken = ["talk.mp4.picture.mp4", "talk.mp4.sound-filter.txt", "talk.writing.mp4"];
    for (const name of taken) writeFileSync(place(name), "the original");
    await exportTo("talk.mp4", "captions");
    for (const name of taken) expect(read(name)).toBe("the original");
    expect(readdirSync(folder).sort()).toEqual([...taken, "talk.mp4", "talk.srt"].sort());
    expect([read("talk.mp4"), read("talk.srt")]).toEqual(["exported", "captions"]);
  });

  it("puts new captions in place of a replaced video's, never through a link into the file it leads to", async () => {
    writeFileSync(place("original.mov"), "the original");
    writeFileSync(place("talk.mp4"), "an earlier export");
    symlinkSync(place("original.mov"), place("talk.srt"));
    await exportTo("talk.mp4", "captions");
    expect([read("original.mov"), read("talk.mp4"), read("talk.srt")]).toEqual(["the original", "exported", "captions"]);
  });

  it("keeps a captions file the save dialog never asked about", async () => {
    writeFileSync(place("talk.srt"), "the person's own");
    await exportTo("talk.mp4", "captions");
    expect([read("talk.srt"), read("talk 2.srt")]).toEqual(["the person's own", "captions"]);
  });

  it("leaves nothing behind when it's cancelled", async () => {
    const id = await exports.begin(place("talk.mp4"));
    await exports.write(id, 0, Buffer.from("picture"));
    await exports.cancel(id);
    expect(readdirSync(folder)).toEqual([]);
  });
});
