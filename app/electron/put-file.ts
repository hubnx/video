/**
 * Puts an export's finished file where the person wants it, with no other file lost (exports.ts). While the export ran,
 * another program may have saved a file under its name, or changed the one it was to replace, so a file gets a name only
 * when no other has it, or when the one that has it is still the one the person agreed to replace. That one goes in the
 * step that puts the new one in its place, which the system does whole: whatever fails, one of the two is there.
 */
import { randomUUID } from "node:crypto";
import { link, lstat, open, readFile, rename, rm, type FileHandle } from "node:fs/promises";
import { numbered } from "./export-destination.ts";

/** A file as it was when it was looked at, to know it again later. */
export interface FileSeen {
  /** Its number on the disk. */
  number: bigint;
  size: bigint;
  made: bigint;
  changed: bigint;
}

/** The file at `file` as it is now, or null when there's none; a folder isn't one, so it's never replaced. With `since`
 * (milliseconds), only one that has been there, as it is, from before that moment: most disks also note when a file was
 * renamed, so an old one that has only just come to this name doesn't count. */
export async function seen(file: string, since = Infinity): Promise<FileSeen | null> {
  const found = await lstat(file, { bigint: true }).catch(() => null);
  if (!found || found.isDirectory() || Math.max(Number(found.ctimeMs), Number(found.birthtimeMs)) >= since) return null;
  return { number: found.ino, size: found.size, made: found.birthtimeNs, changed: found.mtimeNs };
}

/** Whether both are one file, unchanged. */
const same = (one: FileSeen | null, other: FileSeen) => one !== null && one.number === other.number && one.size === other.size
  && one.made === other.made && one.changed === other.changed;

/** Puts `file` at `wanted`: in the place of the file the person `agreed` to replace there, unless that has come to be the
 * original (`isOriginal`), or under the first of that name, " 2", " 3" and on that no file has. Stopped, or failed, it leaves
 * what was there as it was. Says where the file went, and whether it replaced the one agreed to. */
export async function put(file: string, wanted: string, agreed: FileSeen | null, isOriginal: (file: string) => boolean,
  stopped: () => boolean): Promise<{ place: string; replaced: boolean }> {
  if (agreed && await replace(file, wanted, agreed, isOriginal, stopped)) return { place: wanted, replaced: true };
  for (let number = 1; ; number++) {
    if (stopped()) throw new Error("EXPORT_CANCELLED");
    const place = numbered(wanted, number);
    if (await moveIfFree(file, place, stopped)) return { place, replaced: false };
  }
}

/** Puts `file` in the place of the one at `wanted` if that's still the one agreed to. Any other stays, and so does one that
 * can't be replaced: on Windows, a player may still have it open. */
const replace = (file: string, wanted: string, agreed: FileSeen, isOriginal: (file: string) => boolean, stopped: () => boolean): Promise<boolean> =>
  renameSoon(file, wanted, stopped, async () => same(await seen(wanted), agreed) && !isOriginal(wanted)).catch(() => false);

/** A second name for the file, which the system gives only if nothing has that name; then its first name goes. */
async function moveIfFree(file: string, place: string, stopped: () => boolean): Promise<boolean> {
  try {
    await link(file, place);
  } catch (error) {
    return codeOf(error) !== "EEXIST" && renameIfFree(file, place, stopped);
  }
  await removeSoon(file);
  return true;
}

/** The same on a disk whose files can't have two names (a memory card's exFAT, some network folders): a small file holds the
 * name, made only if nothing has it, and the rename goes over that file while it's still the one made here: known by the mark
 * written in it, since an empty file has no number there. A disk that can't say what's in it ends the export: the next name
 * would only leave another one. */
async function renameIfFree(file: string, place: string, stopped: () => boolean): Promise<boolean> {
  let holder: FileHandle;
  try {
    holder = await open(place, "wx");
  } catch (error) {
    if (codeOf(error) === "EEXIST") return false;
    throw error;
  }
  let mark = ""; // nothing's in it yet
  const stillHeld = async () => {
    try {
      const found = await lstat(place);
      return found.isFile() && found.size === mark.length && await readFile(place, "utf8") === mark;
    } catch (error) {
      if (codeOf(error) === "ENOENT") return false;
      throw error;
    }
  };
  let moved = false;
  try {
    try {
      const own = randomUUID();
      await holder.writeFile(own);
      mark = own;
    } finally {
      await holder.close();
    }
    moved = await renameSoon(file, place, stopped, stillHeld);
    return moved;
  } finally {
    if (!moved && await stillHeld().catch(() => false)) await rm(place, { force: true }).catch(() => undefined);
  }
}

/** Renames, waiting out a brief lock. Before each try it looks whether that's still `safe`, then asks whether it's been
 * `stopped`: a slow disk can take its time over the look. False when either says no. */
const renameSoon = (from: string, to: string, stopped: () => boolean, safe: () => Promise<boolean>): Promise<boolean> => patiently(async () => {
  if (!await safe() || stopped()) return false;
  await rename(from, to);
  return true;
});

/** Removes a file, waiting out a brief lock; one that stays is left where it is. */
export const removeSoon = (file: string) => patiently(() => rm(file, { force: true })).catch(() => undefined);

/** Does `work` again while a file is briefly locked: on Windows an antivirus or the search indexer may hold one that has just
 * been written, and the export would otherwise fail at its last step. */
export async function patiently<Result>(work: () => Promise<Result>): Promise<Result> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await work();
    } catch (error) {
      if (attempt >= 10 || !["EPERM", "EBUSY", "EACCES"].includes(codeOf(error) ?? "")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
    }
  }
}

const codeOf = (error: unknown) => (error as NodeJS.ErrnoException).code;
