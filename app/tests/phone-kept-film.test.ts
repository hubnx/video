import { afterEach, expect, it, vi } from "vitest";
import { untouched } from "../phone/edit.ts";
import { forgetFilm, keepEdit, keepFilm, keptFilm } from "../phone/kept-film.ts";
import { flicksOf } from "../src/shared/time.ts";

const file = new File(["film data"], "chosen.mov", { type: "video/quicktime", lastModified: 123 });
const { signal } = new AbortController();

function storage() {
  const files = new Map<string, File>();
  const folder = {
    keys: () => files.keys(),
    async removeEntry(name: string) { files.delete(name); },
    async beforeClose(_name: string) {},
    async getFileHandle(name: string, options?: { create: boolean }) {
      if (options?.create && !files.has(name)) files.set(name, new File([], name));
      if (!files.has(name)) throw new DOMException("", "NotFoundError");
      return {
        async getFile() { return files.get(name)!; },
        async createWritable() {
          const chunks: BlobPart[] = [];
          return new WritableStream<Uint8Array<ArrayBuffer>>({
            write(chunk) { chunks.push(chunk); },
            async close() {
              await folder.beforeClose(name);
              files.set(name, new File(chunks, name));
            },
          });
        },
      };
    },
  };
  const root = { async getDirectoryHandle(name: string) { expect(name).toBe("kept"); return folder; } };
  vi.stubGlobal("navigator", { storage: { getDirectory: async () => root } });
  return { files, folder };
}

afterEach(() => { vi.unstubAllGlobals(); });

it("writes the film first and the newest edit made during the copy last", async () => {
  const { files, folder } = storage();
  const copied = Promise.withResolvers<void>();
  const finish = Promise.withResolvers<void>();
  folder.beforeClose = async name => {
    if (name === "film") {
      copied.resolve();
      await finish.promise;
    }
  };
  const keeping = keepFilm(file, signal);
  await Promise.race([copied.promise, keeping]);
  expect(files.has("edit.json")).toBe(false);
  expect(await keptFilm()).toBeNull();
  const edit = untouched();
  await keepEdit(edit);
  edit.splits.push(flicksOf(1));
  await keepEdit(edit);
  finish.resolve();
  expect(await keeping).toBe(true);
  const kept = await keptFilm();
  expect(kept?.edit).toEqual(edit);
  expect(kept?.file).toMatchObject({ name: file.name, type: file.type, size: file.size, lastModified: file.lastModified });
  expect(await kept?.file.text()).toBe("film data");
  await forgetFilm();
  await keepEdit(edit);
  expect(files.size).toBe(0);
  expect(await keptFilm()).toBeNull();
});

it("does not let a slow older write replace a newer edit or cross into another film", async () => {
  const { folder } = storage();
  expect(await keepFilm(file, signal)).toBe(true);
  const writing = Promise.withResolvers<void>();
  const finish = Promise.withResolvers<void>();
  folder.beforeClose = async () => {
    folder.beforeClose = async () => {};
    writing.resolve();
    await finish.promise;
  };
  const first = keepEdit({ ...untouched(), shape: "9:16" });
  await writing.promise;
  const second = keepEdit({ ...untouched(), shape: "4:5" });
  finish.resolve();
  await Promise.all([first, second]);
  expect((await keptFilm())?.edit.shape).toBe("4:5");
  await Promise.all([keepEdit({ ...untouched(), shape: "1:1" }), keepFilm(new File(["other"], "other"), signal)]);
  expect((await keptFilm())?.edit).toEqual(untouched());
});

it("never offers a partial file, a different version, corrupt JSON or malformed edit fields", async () => {
  const { files } = storage();
  await keepFilm(file, signal);
  const record = JSON.parse(await files.get("edit.json")!.text());
  files.delete("edit.json");
  expect(await keptFilm()).toBeNull();
  for (const data of [
    "broken", JSON.stringify({ ...record, version: 2 }), JSON.stringify({ ...record, size: 1 }),
    ...[{ shape: "other" }, { centre: { x: 0.5 } }, { splits: ["0"] }, { tracks: [{}] },
      { removed: [{ start: 0, end: 10, reason: "unknown" }] }].map(fields =>
      JSON.stringify({ ...record, edit: { ...untouched(), ...fields } })),
    JSON.stringify(record).replace('"x":0.5', '"x":1e999'),
  ]) {
    files.set("edit.json", new File([data], "edit.json"));
    expect(await keptFilm()).toBeNull();
  }
});

it("removes both the previous film and an interrupted replacement, even at the last write", async () => {
  const { files, folder } = storage();
  await keepFilm(file, signal);
  const stop = new AbortController();
  folder.beforeClose = async name => { if (name === "film") stop.abort(); };
  expect(await keepFilm(file, stop.signal)).toBe(false);
  expect(files.size).toBe(0);
  folder.beforeClose = async name => { if (name === "edit.json") throw new DOMException("", "QuotaExceededError"); };
  expect(await keepFilm(file, signal)).toBe(false);
  expect(files.size).toBe(0);
});
