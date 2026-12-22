/** An export's files (electron/exports.ts), with a stand-in for FFmpeg: whatever is already in the folder, the video being
 * exported among it, is as it was afterwards, and nothing of the export's own is left but what the person asked for. */
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Exports } from "../electron/exports.ts";

// The stand-in is a shell script, which Windows doesn't run by its name.
describe.skipIf(process.platform === "win32")("an export's files", () => {
  let tools = "";
  let folder = "";
  let exports: Exports;
  let logged: unknown[][] = [];
  const place = (name: string) => path.join(folder, name);
  const put = (files: Record<string, string>) => Object.entries(files).forEach(([name, text]) => writeFileSync(place(name), text));
  const held = () => Object.fromEntries(readdirSync(folder).map((name) => [name, readFileSync(place(name), "utf8")]));

  /** Exports with an FFmpeg that does `script`, in which `$last` is the file it's asked to write. */
  function exportsWith(script: string): Exports {
    const ffmpeg = path.join(tools, "ffmpeg");
    writeFileSync(ffmpeg, `#!/bin/sh\nfor last; do :; done\n${script}\n`);
    chmodSync(ffmpeg, 0o755);
    return new Exports(ffmpeg);
  }

  beforeEach(() => {
    [tools, folder] = [mkdtempSync(path.join(tmpdir(), "exports-tools-")), mkdtempSync(path.join(tmpdir(), "exports-"))];
    exports = exportsWith('printf exported > "$last"');
    logged = [];
    vi.spyOn(console, "error").mockImplementation((...about: unknown[]) => void logged.push(about));
  });
  afterEach(() => {
    vi.restoreAllMocks();
    for (const made of [tools, folder]) rmSync(made, { recursive: true, force: true });
  });

  async function begin(name: string, replacing = false): Promise<number> {
    const id = await exports.begin(place(name), replacing);
    await exports.write(id, 0, Buffer.from("picture"));
    return id;
  }
  const finish = (id: number, captions: string | null) =>
    exports.finish(id, { stretches: [{ from: 0, to: 1 }], source: place("Secret merger.mov") }, 1, captions, () => {});
  const exportTo = async (name: string, captions: string | null, replacing = false) => finish(await begin(name, replacing), captions);

  it("are made in a new folder beside the others, which are left as they were", async () => {
    const others = { "talk.mov": "the original", "talk.mp4.picture.mp4": "another video", "video.mp4": "another video", "captions.srt": "other captions" };
    put(others);
    const id = await begin("talk.mp4");
    const made = readdirSync(folder).filter((name) => !(name in others));
    expect(made).toHaveLength(1);
    expect(readdirSync(place(made[0]!))).toEqual(["picture.mp4"]);
    expect(await finish(id, "captions")).toEqual({ video: place("talk.mp4"), captionsUnsaved: false });
    expect(held()).toEqual({ ...others, "talk.mp4": "exported", "talk.srt": "captions" });
  });

  it("take the next free name when a file has come to have theirs since it was chosen", async () => {
    const id = await begin("talk.mp4");
    put({ "talk.mp4": "another video" });
    expect(await finish(id, "captions")).toEqual({ video: place("talk 2.mp4"), captionsUnsaved: false });
    expect(held()).toEqual({ "talk.mp4": "another video", "talk 2.mp4": "exported", "talk 2.srt": "captions" });
  });

  it("replace the video the person agreed to replace, with its captions, never through a link into the file it leads to", async () => {
    put({ "original.mov": "the original", "talk.mp4": "an earlier export" });
    symlinkSync(place("original.mov"), place("talk.srt"));
    expect(await exportTo("talk.mp4", "captions", true)).toEqual({ video: place("talk.mp4"), captionsUnsaved: false });
    expect(held()).toEqual({ "original.mov": "the original", "talk.mp4": "exported", "talk.srt": "captions" });
  });

  it("take the next free name when the video to replace can't be replaced", async () => {
    mkdirSync(place("talk.mp4")); // as a file another program holds open on Windows, it can't be moved over
    put({ "talk.srt": "its captions" });
    expect(await exportTo("talk.mp4", "captions", true)).toEqual({ video: place("talk 2.mp4"), captionsUnsaved: false });
    expect(readdirSync(folder).sort()).toEqual(["talk 2.mp4", "talk 2.srt", "talk.mp4", "talk.srt"]);
    expect(readFileSync(place("talk.srt"), "utf8")).toBe("its captions");
  });

  it("keep a captions file the save dialog never asked about", async () => {
    put({ "talk.srt": "the person's own" });
    await exportTo("talk.mp4", "captions");
    expect(held()).toEqual({ "talk.mp4": "exported", "talk.srt": "the person's own", "talk 2.srt": "captions" });
  });

  it("keep the finished video when its captions can't be put beside it, and say so", async () => {
    const longest = "x".repeat(251); // with its extension, the longest name a file can have: " 2" doesn't fit
    put({ [`${longest}.srt`]: "the person's own" });
    expect(await exportTo(`${longest}.mp4`, "captions")).toEqual({ video: place(`${longest}.mp4`), captionsUnsaved: true });
    expect(held()).toEqual({ [`${longest}.mp4`]: "exported", [`${longest}.srt`]: "the person's own" });
  });

  it("leave nothing behind when the export fails, not even the video's name in the log", async () => {
    exports = exportsWith('printf half > "$last"; echo "Error opening output $*: No space left on device" >&2; exit 1');
    put({ "Secret merger.mp4": "an earlier export" });
    await expect(exportTo("Secret merger.mp4", "captions", true)).rejects.toThrow(/^EXPORT_MUX_FAILED$/);
    expect(held()).toEqual({ "Secret merger.mp4": "an earlier export" });
    expect(logged).toEqual([["export_mux_failed", "exit 1", "Error opening output, No space left on device"]]);
    await expect(exports.begin(place("unplugged/Secret merger.mp4"), false)).rejects.toThrow(/^EXPORT_FILE_FAILED ENOENT$/);
  });

  it("leave nothing behind when it's cancelled, before the sound or during it", async () => {
    await exports.cancel(await begin("talk.mp4"));
    expect(readdirSync(folder)).toEqual([]);

    exports = exportsWith('printf half > "$last"; exec sleep 60');
    const id = await begin("talk.mp4");
    const cancelled = expect(finish(id, "captions")).rejects.toThrow(/^EXPORT_CANCELLED$/);
    const half = path.join(place(readdirSync(folder)[0]!), "video.mp4");
    while (!existsSync(half)) await new Promise((resolve) => setTimeout(resolve, 10));
    await exports.cancel(id);
    await cancelled;
    expect(readdirSync(folder)).toEqual([]);
    expect(logged).toEqual([]);
  });
});
