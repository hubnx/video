/**
 * Puts an export's finished file where the person wants it, with no other file lost (exports.ts). While the export ran,
 * another program may have saved a file under its name, or changed or removed the one it was to replace, so nothing is
 * ever written over: a file gets a name only when no other has it, and the one the person agreed to replace is first
 * moved out of the way and looked at again there. If it isn't the one they agreed to, it goes back.
 */
import { link, lstat, open, rename, rm } from "node:fs/promises";
import path from "node:path";
import { numbered } from "./export-destination.ts";

/** A file as it was when it was looked at, to know it again later, under another name too. */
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

/** Whether both are one file, unchanged. Its number counts only on a disk that `keepsNumbers`. */
const same = (one: FileSeen | null, other: FileSeen, keepsNumbers: boolean) => one !== null && one.size === other.size
  && one.made === other.made && one.changed === other.changed && (one.number === other.number || !keepsNumbers);

/** What systems answer where files can't have two names at all: a memory card's exFAT, some network folders. */
const NO_SECOND_NAMES = ["EPERM", "ENOTSUP", "EOPNOTSUPP", "ENOSYS", "EINVAL", "EISDIR"];
/** The second name an export's own file is given for a moment, in the export's folder (`numbersKept`). */
export const SECOND_NAME = "second-name";

/** Whether files keep their numbers here: they do on a disk that lets a file have two names, which the export's own file is
 * tried with. A memory card's change with the file's name, so there a file is known by its size and times alone. A disk that
 * only fails at it just then isn't one of those: the number counts. */
async function numbersKept(file: string): Promise<boolean> {
  const second = path.join(path.dirname(file), SECOND_NAME);
  try {
    await link(file, second);
  } catch (error) {
    return !NO_SECOND_NAMES.includes(codeOf(error) ?? "");
  }
  await removeSoon(second);
  return true;
}

/** What `put` may replace, and when it must stop. */
export interface PutRules {
  /** The file at the wanted place the person agreed to replace, or null: nothing there goes. */
  agreed: FileSeen | null;
  /** Where that file waits, on the same disk, until the new one has its place. */
  aside: string;
  stopped: () => boolean;
}

/** Puts `file` at `wanted`, or under the first of its " 2", " 3" and on that's free. Stopped, or failed, it leaves what
 * was there as it was. Says where the file went, and whether it replaced the one agreed to. */
export async function put(file: string, wanted: string, { agreed, aside, stopped }: PutRules): Promise<{ place: string; replaced: boolean }> {
  const taken = agreed !== null && await takeAside(wanted, agreed, aside, stopped, await numbersKept(file));
  let place: string | null = null;
  try {
    place = await moveToFree(file, wanted, stopped);
    return { place, replaced: taken && place === wanted };
  } finally {
    if (taken && place === wanted) await removeSoon(aside);
    else if (taken) await putBack(aside, wanted);
  }
}

/** Moves the file at `wanted` to `aside` if it's still the one agreed to. Any other stays, and so does one that can't be
 * moved: on Windows, a player may still have it open. */
async function takeAside(wanted: string, agreed: FileSeen, aside: string, stopped: () => boolean, keepsNumbers: boolean): Promise<boolean> {
  const moved = await renameSoon(wanted, aside, stopped, async () => same(await seen(wanted), agreed, keepsNumbers)).catch(() => false);
  if (!moved || same(await seen(aside), agreed, keepsNumbers)) return moved;
  await putBack(aside, wanted); // another file had come to have the name at that very moment
  return false;
}

/** Gives a file moved aside its name again, or the next free one. If that fails the file stays where it is, and the
 * export's folder with it (exports.ts): the new video may have its place by then, so the export goes on. */
const putBack = (aside: string, wanted: string) => moveToFree(aside, wanted, () => false).catch(() => undefined);

/** Moves `file` to `wanted`, or to the first of its " 2", " 3" and on that no file has; says where. */
async function moveToFree(file: string, wanted: string, stopped: () => boolean): Promise<string> {
  for (let number = 1; ; number++) {
    if (stopped()) throw new Error("EXPORT_CANCELLED");
    const place = numbered(wanted, number);
    if (await moveIfFree(file, place, stopped)) return place;
  }
}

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

/** The same on a disk whose files can't have two names (a memory card's exFAT, some network folders): an empty file holds
 * the name, made only if nothing has it, and the rename goes over that file while it's still empty. A disk that can't say
 * what's in it ends the export: the next name would only leave another empty file. */
async function renameIfFree(file: string, place: string, stopped: () => boolean): Promise<boolean> {
  try {
    await (await open(place, "wx")).close();
  } catch (error) {
    if (codeOf(error) === "EEXIST") return false;
    throw error;
  }
  const stillHeld = () => lstat(place).then((found) => found.isFile() && found.size === 0, (error: unknown) => {
    if (codeOf(error) === "ENOENT") return false;
    throw error;
  });
  let moved = false;
  try {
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
