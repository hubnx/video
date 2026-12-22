/** An export's files (electron/exports.ts, put-file.ts), with a stand-in for FFmpeg: whatever is already in the folder,
 * the video being exported among it, is as it was afterwards, whatever another program does meanwhile, and nothing of the
 * export's own is left but what the person asked for. */
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import type { FileHandle } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { agreedAt, Exports } from "../electron/exports.ts";
import { seen } from "../electron/put-file.ts";

/** What a test does just before one of the export's own calls: throw, as a lock or a full disk would, or change a file, as
 * another program would. `twoNames`: whether a file can have two names here, which a memory card's can't. `tellsBirths`:
 * whether the disk knows when a file was made, which Linux's can't be made to say as a test wants. */
const disk = vi.hoisted(() => ({ before: (_call: string, ..._files: string[]): void => {}, twoNames: true, tellsBirths: true }));
vi.mock("node:fs/promises", async (original) => {
  const real = await original<typeof import("node:fs/promises")>();
  const watched = <Given extends unknown[], Result>(name: string, call: (...given: Given) => Promise<Result>) => async (...given: Given) => {
    disk.before(name, ...given.map(String));
    if (name === "link" && !disk.twoNames) throw failure("ENOTSUP");
    return call(...given);
  };
  return { ...real, link: watched("link", real.link), rename: watched("rename", real.rename), writeFile: watched("writeFile", real.writeFile as (...given: string[]) => Promise<void>),
    open: watched("open", real.open), lstat: watched("lstat", async (...given: Parameters<typeof real.lstat>) => {
      const found = await real.lstat(...given);
      return disk.tellsBirths ? found : Object.assign(found, { birthtimeNs: 0n });
    }) };
});
const failure = (code: string) => Object.assign(new Error(`${code}: Secret merger.mp4`), { code });

/** An FFmpeg that does `script`, in which `$last` is the file it's asked to write. Each is written once: a Mac looks a new
 * program over the first time it runs, which takes it half a second. */
const tools = mkdtempSync(path.join(tmpdir(), "exports-tools-"));
const written = new Map<string, string>();
function ffmpegDoing(script: string): string {
  const file = written.get(script) ?? path.join(tools, `ffmpeg-${written.size}`);
  if (!written.has(script)) writeFileSync(file, `#!/bin/sh\nfor last; do :; done\n${script}\n`, { mode: 0o755 });
  written.set(script, file);
  return file;
}
afterAll(() => rmSync(tools, { recursive: true, force: true }));

// The stand-in is a shell script, which Windows doesn't run by its name.
describe.skipIf(process.platform === "win32").each([["", true], [" on a disk whose files can't have two names", false]])("an export's files%s", (_where, twoNames) => {
  let folder = "";
  let exports: Exports;
  let logged: unknown[][] = [];
  const place = (name: string) => path.join(folder, name);
  const put = (files: Record<string, string>) => Object.entries(files).forEach(([name, text]) => writeFileSync(place(name), text));
  const held = () => Object.fromEntries(readdirSync(folder).map((name) => [name, readFileSync(place(name), "utf8")]));

  const exportsWith = (script: string) => new Exports(ffmpegDoing(script));

  /** Does `step` just before the first call `name` that takes one file to another, such as the video to its place. */
  function justBefore(name: "link" | "rename" | "writeFile", files: (from: string, to: string) => boolean, step: () => void): void {
    let done = false;
    disk.before = (call, from = "", to = "") => {
      if (done || call !== name || !files(from, to)) return;
      done = true;
      step();
    };
  }

  beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), "exports-"));
    exports = exportsWith('printf exported > "$last"');
    logged = [];
    vi.spyOn(console, "error").mockImplementation((...about: unknown[]) => void logged.push(about));
    // The waits for a lock take no time here.
    vi.spyOn(globalThis, "setTimeout").mockImplementation(((work: () => void) => setImmediate(work)) as unknown as typeof setTimeout);
    [disk.before, disk.twoNames, disk.tellsBirths] = [() => {}, twoNames, true];
  });
  afterEach(() => {
    vi.restoreAllMocks();
    disk.before = () => {};
    rmSync(folder, { recursive: true, force: true });
  });

  async function begin(name: string, replacing = false): Promise<number> {
    const id = await exports.begin(place(name), replacing ? await agreedAt(place(name), Infinity, () => false) : null);
    await exports.write(id, 0, Buffer.from("picture"));
    return id;
  }
  const finish = async (id: number, captions: string | null) => {
    const { video, captions: file } = await exports.finish(id, { stretches: [{ from: 0, to: 1 }], source: place("Secret merger.mov") }, 1, captions, () => {});
    return [video, file].map((each) => each && path.relative(folder, each));
  };
  const exportTo = async (name: string, captions: string | null, replacing = false) => finish(await begin(name, replacing), captions);
  const earlier = { "talk.mp4": "an earlier export", "talk.srt": "its captions" };

  it("are made in a new folder beside the others, which are left as they were", async () => {
    const others = { "talk.mov": "the original", "talk.mp4.picture.mp4": "another video", "video.mp4": "another video", "captions.srt": "other captions" };
    put(others);
    const id = await begin("talk.mp4");
    const made = readdirSync(folder).filter((name) => !(name in others));
    expect(made).toHaveLength(1);
    expect(readdirSync(place(made[0]!))).toEqual(["picture.mp4"]);
    expect(await finish(id, "captions")).toEqual(["talk.mp4", "talk.srt"]);
    expect(held()).toEqual({ ...others, "talk.mp4": "exported", "talk.srt": "captions" });
    expect(exports.busy()).toBe(false);
  });

  it("have the whole picture, however little of it each write takes", async () => {
    exports = exportsWith('cp "$(dirname "$last")/picture.mp4" "$last"');
    const id = await exports.begin(place("talk.mp4"), null);
    const handles = (exports as unknown as { sessions: Map<number, { made: Promise<{ handle: FileHandle }> }> }).sessions;
    const { handle } = await handles.get(id)!.made;
    const write = handle.write.bind(handle) as (data: Uint8Array, from: number, length: number, position: number) => ReturnType<FileHandle["write"]>;
    vi.spyOn(handle, "write").mockImplementation(((data: Uint8Array, from: number, length: number, position: number) => write(data, from, Math.min(length, 3), position)) as never);
    await exports.write(id, 4, Buffer.from("the rest of it"));
    await exports.write(id, 0, Buffer.from("all "));
    await finish(id, null);
    expect(held()).toEqual({ "talk.mp4": "all the rest of it" });
  });

  it("take the next free name when a file has come to have theirs since it was chosen, even at the last moment", async () => {
    const id = await begin("talk.mp4");
    put({ "talk.mp4": "another video" });
    expect(await finish(id, "captions")).toEqual(["talk 2.mp4", "talk 2.srt"]);
    const next = await begin("next.mp4");
    justBefore("link", (_from, to) => to === place("next.mp4"), () => put({ "next.mp4": "yet another" }));
    expect(await finish(next, null)).toEqual(["next 2.mp4", null]);
    expect(held()).toEqual({ "talk.mp4": "another video", "talk 2.mp4": "exported", "talk 2.srt": "captions", "next.mp4": "yet another", "next 2.mp4": "exported" });
  });

  it("replace the video the person agreed to replace, with its captions, never through a link into the file it leads to", async () => {
    put({ "original.mov": "the original", "talk.mp4": "an earlier export" });
    symlinkSync(place("original.mov"), place("talk.srt"));
    expect(await exportTo("talk.mp4", "captions", true)).toEqual(["talk.mp4", "talk.srt"]);
    expect(held()).toEqual({ "original.mov": "the original", "talk.mp4": "exported", "talk.srt": "captions" });
  });

  it("replace no file but the one agreed to: not one changed since, nor another put in its place, even at the last moment", async () => {
    put(earlier);
    utimesSync(place("talk.mp4"), 1_700_000_000, 1_700_000_000);
    const id = await begin("talk.mp4", true);
    put({ "talk.mp4": "a changed export!" }); // as long as it was
    expect(await finish(id, "captions")).toEqual(["talk 2.mp4", "talk 2.srt"]);
    const after = { ...earlier, "talk.mp4": "a changed export!", "talk 2.mp4": "exported", "talk 2.srt": "captions" };
    expect(held()).toEqual(after);

    const next = await begin("talk.mp4", true);
    justBefore("rename", (from) => from === place("talk.mp4"), () => {
      rmSync(place("talk.mp4"));
      put({ "talk.mp4": "another video" });
    });
    expect(await finish(next, null)).toEqual(["talk 3.mp4", null]);
    expect(held()).toEqual({ ...after, "talk.mp4": "another video", "talk 3.mp4": "exported" });
  });

  it.skipIf(!twoNames).each([["", () => {}],
    [", though the disk just fails to give their own file a second name", (call: string, _from: string, to: string) => {
      if (call === "link" && path.basename(to) === "second-name") throw failure("EIO");
    }]])("replace no file that's only like the one agreed to, in its size and times%s", async (_when, before) => {
    disk.tellsBirths = false;
    put({ "talk.mp4": "an earlier export", "other.mp4": "a different video" }); // as long as it is
    for (const name of ["talk.mp4", "other.mp4"]) utimesSync(place(name), 1_700_000_000, 1_700_000_000);
    const id = await begin("talk.mp4", true);
    renameSync(place("other.mp4"), place("talk.mp4"));
    disk.before = before as typeof disk.before;
    expect(await finish(id, null)).toEqual(["talk 2.mp4", null]);
    expect(held()).toEqual({ "talk.mp4": "a different video", "talk 2.mp4": "exported" });
  });

  it.skipIf(twoNames)("go over no file they can't look at, remove none, and end there rather than try name after name", async () => {
    let looks = 0;
    disk.before = (call, file) => {
      if (call !== "lstat") return;
      if (looks++ === 0) put({ [path.basename(file!)]: "another video" }); // written into the empty file that held the name
      throw failure("EIO");
    };
    await expect(exportTo("talk.mp4", null)).rejects.toThrow(/^EXPORT_FILE_FAILED EIO$/);
    expect(looks).toBeGreaterThan(0);
    expect(held()).toEqual({ "talk.mp4": "another video" });
  });

  it.skipIf(twoNames)("take the next free name when the empty file that held theirs has gone", async () => {
    let looks = 0;
    disk.before = (call, file) => {
      if (call === "lstat" && file === place("talk.mp4") && looks++ === 0) rmSync(file);
    };
    expect(await exportTo("talk.mp4", null)).toEqual(["talk 2.mp4", null]);
    expect(held()).toEqual({ "talk 2.mp4": "exported" });
  });

  it("bring back the file they were to replace when another takes its name first", async () => {
    put(earlier);
    const id = await begin("talk.mp4", true);
    justBefore("link", (_from, to) => to === place("talk.mp4"), () => put({ "talk.mp4": "another video" }));
    expect(await finish(id, "captions")).toEqual(["talk 2.mp4", "talk 2.srt"]);
    expect(held()).toEqual({ "talk.mp4": "another video", "talk.srt": "its captions", "talk 2.mp4": "exported", "talk 2.srt": "captions", "talk 3.mp4": "an earlier export" });
  });

  it("keep the captions of a video that has gone since the person agreed to replace it", async () => {
    put(earlier);
    const id = await begin("talk.mp4", true);
    rmSync(place("talk.mp4"));
    expect(await finish(id, "captions")).toEqual(["talk.mp4", "talk 2.srt"]);
    expect(held()).toEqual({ "talk.mp4": "exported", "talk.srt": "its captions", "talk 2.srt": "captions" });
  });

  it("never replace a folder", async () => {
    mkdirSync(place("talk.mp4"));
    put({ "talk.mp4/inside.txt": "the person's own" });
    expect(await exportTo("talk.mp4", null, true)).toEqual(["talk 2.mp4", null]);
    expect(readFileSync(place("talk.mp4/inside.txt"), "utf8")).toBe("the person's own");
  });

  it("take the next free name when another program holds the video to replace, and wait out a shorter hold", async () => {
    put(earlier);
    let holds = Infinity;
    disk.before = (call, from) => {
      if (call === "rename" && from === place("talk.mp4") && holds-- > 0) throw failure("EBUSY");
    };
    expect(await exportTo("talk.mp4", "captions", true)).toEqual(["talk 2.mp4", "talk 2.srt"]);
    expect(held()).toEqual({ ...earlier, "talk 2.mp4": "exported", "talk 2.srt": "captions" });
    holds = 3;
    expect(await exportTo("talk.mp4", "newer captions", true)).toEqual(["talk.mp4", "talk.srt"]);
    expect(held()).toEqual({ "talk.mp4": "exported", "talk.srt": "newer captions", "talk 2.mp4": "exported", "talk 2.srt": "captions" });
  });

  it("keep a captions file the save dialog never asked about", async () => {
    put({ "talk.srt": "the person's own" });
    expect(await exportTo("talk.mp4", "captions")).toEqual(["talk.mp4", "talk 2.srt"]);
    expect(held()).toEqual({ "talk.mp4": "exported", "talk.srt": "the person's own", "talk 2.srt": "captions" });
  });

  it("keep the finished video when its captions can't be written or put beside it, and say so", async () => {
    const longest = "x".repeat(251); // with its extension, the longest name a file can have: " 2" doesn't fit
    put({ [`${longest}.srt`]: "the person's own" });
    expect(await exportTo(`${longest}.mp4`, "captions")).toEqual([`${longest}.mp4`, null]);
    disk.before = (call, file) => {
      if (call === "writeFile" && path.basename(file!) === "captions.srt") throw failure("ENOSPC");
    };
    expect(await exportTo("talk.mp4", "captions")).toEqual(["talk.mp4", null]);
    expect(held()).toEqual({ [`${longest}.mp4`]: "exported", [`${longest}.srt`]: "the person's own", "talk.mp4": "exported" });
  });

  it("leave nothing behind when the export fails, not even the video's name in the log", async () => {
    exports = exportsWith('printf half > "$last"; echo "Error opening output $*: No space left on device" >&2; exit 1');
    put({ "Secret merger.mp4": "an earlier export" });
    await expect(exportTo("Secret merger.mp4", "captions", true)).rejects.toThrow(/^EXPORT_MUX_FAILED$/);
    expect(held()).toEqual({ "Secret merger.mp4": "an earlier export" });
    expect(logged).toEqual([["export_mux_failed", "exit 1", "Error opening output, No space left on device"]]);
    await expect(exports.begin(place("unplugged/Secret merger.mp4"), null)).rejects.toThrow(/^EXPORT_FILE_FAILED ENOENT$/);
    expect(exports.busy()).toBe(false);
  });

  it("leave what anyone else put in their folder, and nothing of their own in it", async () => {
    const madeFolder = () => readdirSync(folder).filter((name) => !name.startsWith("talk")).at(-1)!;
    const id = await begin("talk.mp4");
    put({ [`${madeFolder()}/.DS_Store`]: "Finder's" });
    expect(await finish(id, "captions")).toEqual(["talk.mp4", "talk.srt"]);
    expect(readdirSync(folder)).toEqual(["talk.mp4", "talk.srt"]);

    const cancelled = await begin("talk.mp4");
    put({ [`${madeFolder()}/notes.txt`]: "the person's own" });
    await exports.cancel(cancelled);
    expect(readdirSync(place(madeFolder()))).toEqual(["notes.txt"]);
    expect(logged).toEqual([["export_folder_left", expect.anything()]]);
  });

  it("keep the file they were to replace when it can't be put back, and leave it where it is", async () => {
    put({ "Secret merger.mp4": "an earlier export" });
    const id = await begin("Secret merger.mp4", true);
    disk.before = (call) => {
      if (call === "link" || call === "open") throw failure("EIO"); // the disk has gone
    };
    await expect(finish(id, null)).rejects.toThrow(/^EXPORT_FILE_FAILED EIO$/);
    disk.before = () => {};
    const [left, ...others] = readdirSync(folder);
    expect(others).toEqual([]);
    expect(readFileSync(place(`${left}/replaced.mp4`), "utf8")).toBe("an earlier export");
    expect(JSON.stringify(logged)).not.toContain("Secret");
  });

  it("are saved, captions too, when the file they were to replace can't be put back beside them", async () => {
    put({ "talk.mp4": "an earlier export" });
    const id = await begin("talk.mp4", true);
    let taken = false;
    disk.before = (call, from, to) => {
      if (path.basename(from!) === "replaced.mp4" && (call === "link" || call === "rename")) throw failure("EIO");
      if (taken || (call !== "link" && call !== "open") || ![from, to].includes(place("talk.mp4"))) return;
      taken = true; // another program takes the name first
      put({ "talk.mp4": "another video" });
    };
    expect(await finish(id, "captions")).toEqual(["talk 2.mp4", "talk 2.srt"]);
    const left = readdirSync(folder).filter((name) => !name.startsWith("talk"));
    expect(left).toHaveLength(1);
    expect(readFileSync(place(`${left[0]}/replaced.mp4`), "utf8")).toBe("an earlier export");
    expect(readFileSync(place("talk.mp4"), "utf8")).toBe("another video");
  });

  it("leave nothing behind when it's cancelled, before the sound, during it or while a file is held", async () => {
    await exports.cancel(await begin("talk.mp4"));
    expect(readdirSync(folder)).toEqual([]);

    exports = exportsWith('printf half > "$last"; exec sleep 60');
    const id = await begin("talk.mp4");
    const cancelled = expect(finish(id, "captions")).rejects.toThrow(/^EXPORT_CANCELLED$/);
    const half = path.join(place(readdirSync(folder)[0]!), "video.mp4");
    while (!existsSync(half)) await new Promise((resolve) => setImmediate(resolve));
    await exports.cancel(id);
    await cancelled;
    expect(readdirSync(folder)).toEqual([]);

    exports = exportsWith('printf exported > "$last"');
    put(earlier);
    const holding = await begin("talk.mp4", true);
    disk.before = (call, from) => {
      if (call !== "rename" || from !== place("talk.mp4")) return;
      void exports.cancel(holding);
      throw failure("EBUSY");
    };
    await expect(finish(holding, "captions")).rejects.toThrow(/^EXPORT_CANCELLED$/);
    expect(held()).toEqual(earlier);
    expect(logged).toEqual([]);
  });

  it.skipIf(twoNames)("leave nothing behind when it's cancelled as they look at the place for the last time", async () => {
    const id = await begin("talk.mp4");
    disk.before = (call, file) => {
      if (call === "lstat" && file === place("talk.mp4")) void exports.cancel(id);
    };
    await expect(finish(id, null)).rejects.toThrow(/^EXPORT_CANCELLED$/);
    expect(readdirSync(folder)).toEqual([]);
  });

  it("bring back the file they were to replace when it's cancelled just then, and finish once the video has its place", async () => {
    put(earlier);
    const id = await begin("talk.mp4", true);
    justBefore("rename", (from) => from === place("talk.mp4"), () => void exports.cancel(id));
    await expect(finish(id, "captions")).rejects.toThrow(/^EXPORT_CANCELLED$/);
    expect(held()).toEqual(earlier);

    const late = await begin("talk.mp4", true);
    justBefore("writeFile", (file) => path.basename(file) === "captions.srt", () => void exports.cancel(late));
    expect(await finish(late, "captions")).toEqual(["talk.mp4", "talk.srt"]);
    expect(held()).toEqual({ "talk.mp4": "exported", "talk.srt": "captions" });
  });

  it("leave nothing behind when the app quits while they're being started", async () => {
    const beginning = exports.begin(place("talk.mp4"), null);
    expect(exports.busy()).toBe(true);
    await exports.cancelAll();
    expect(readdirSync(folder)).toEqual([]);
    expect(exports.busy()).toBe(false);
    await expect(exports.write(await beginning, 0, Buffer.from("picture"))).rejects.toThrow(/^no export/);
    // One the window asks for while the last edits are being saved, before the app has gone.
    await expect(exports.begin(place("talk.mp4"), null)).rejects.toThrow(/^EXPORT_CANCELLED$/);
    expect(readdirSync(folder)).toEqual([]);
  });
});

it("takes a file for one the save dialog asked about only when it was there before the dialog opened", async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "exports-seen-"));
  const [file, captions] = [path.join(folder, "talk.mp4"), path.join(folder, "talk.srt")];
  const pause = () => new Promise((resolve) => setTimeout(resolve, 30));
  try {
    writeFileSync(file, "an earlier export");
    writeFileSync(captions, "its captions");
    writeFileSync(path.join(folder, "old.mp4"), "another video");
    await pause();
    const opened = Date.now();
    await pause();
    expect(await seen(file, opened)).toMatchObject({ size: 17n });
    expect(await agreedAt(file, opened, () => false)).toMatchObject({ video: { size: 17n }, captions: { size: 12n } });
    expect(await agreedAt(file, opened, (each) => each === captions)).toMatchObject({ captions: null }); // the video being exported can have any name
    writeFileSync(captions, "written while the dialog was open");
    expect(await agreedAt(file, opened, () => false)).toMatchObject({ video: { size: 17n }, captions: null });
    if (process.platform !== "win32") {
      renameSync(path.join(folder, "old.mp4"), file); // an old file, but only now with this name
      expect(await seen(file, opened)).toBeNull();
    }
    rmSync(file);
    expect(await seen(file)).toBeNull();
    writeFileSync(file, "made since");
    expect(await seen(file, opened)).toBeNull();
    expect(await agreedAt(file, opened, () => false)).toBeNull();
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
