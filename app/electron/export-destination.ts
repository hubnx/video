/**
 * Where an export goes unless the person changes it: beside the original as "<name> edited.mp4", or in the Videos
 * folder (Movies on a Mac) when the original's folder can't be written, such as a camera's card. Never over the
 * original or an earlier export, or its captions file: " 2", " 3" and on instead (gate 7, `video assistant`,
 * 2026-11-24).
 */
import { accessSync, constants, existsSync, statSync, type BigIntStats } from "node:fs";
import path from "node:path";

/** What's asked of the disk, which the tests of the names stand in for. */
export interface Disk {
  writable(folder: string): boolean;
  exists(file: string): boolean;
  /** Whether both names are one file's. */
  same(one: string, other: string): boolean;
}

export const disk: Disk = {
  exists: existsSync,
  writable: (folder) => {
    try {
      accessSync(folder, constants.W_OK);
      return true;
    } catch {
      return false;
    }
  },
  same: (one, other) => isFile(one, () => identity(other)),
};

/** What the file at `file` is known by, whatever it's called. */
export type Identity = Pick<BigIntStats, "dev" | "ino" | "size" | "mtimeNs">;
export const identity = (file: string): Identity => statSync(file, { bigint: true });

/** Whether the file at `file` is the one of that `identity`: by the file itself, never by its name, since letter case counts
 * or not depending on the disk (a memory card ignores it on Linux too), and a link can lead to the same file. Its number is
 * enough, on a disk that has them, for it keeps that when it's changed; so are its size and time, for it keeps those when a
 * disk numbers it anew. When it can't be told, it counts as that one. */
export function isFile(file: string, known: () => Identity): boolean {
  try {
    const [one, other] = [identity(file), known()];
    return (one.ino !== 0n && one.dev === other.dev && one.ino === other.ino) || (one.size === other.size && one.mtimeNs === other.mtimeNs);
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== "ENOENT";
  }
}

/** `file`, or the first of its " 2", " 3" and on, whose own name and captions file's are both free. */
export function freeName(file: string, disk: Disk): string {
  for (let number = 1; ; number++) {
    const name = numbered(file, number);
    if (!disk.exists(name) && !disk.exists(captionsFileOf(name))) return name;
  }
}

export function suggestedDestination(original: string, videosFolder: string, disk: Disk, extension = ".mp4"): string {
  const base = path.basename(original, path.extname(original));
  const folder = path.dirname(original);
  return freeName(path.join(disk.writable(folder) ? folder : videosFolder, `${base} edited${extension}`), disk);
}

/** The person's pick from the save dialog, unless it's the original itself, which an export must never overwrite, or a
 * file the dialog didn't ask about: with the extension added here, the name can be another file's. */
export function destinationFromChoice(chosen: string, original: string, disk: Disk, extension = ".mp4"): string {
  const whole = path.extname(chosen).toLowerCase() === extension.toLowerCase();
  const picked = whole ? chosen : `${chosen}${extension}`;
  if (disk.same(picked, original)) return freeName(path.join(path.dirname(original), `${path.basename(original, path.extname(original))} edited${extension}`), disk);
  return whole || !disk.exists(picked) ? picked : freeName(picked, disk);
}

/** An export's captions file, beside it. */
export function captionsFileOf(video: string): string {
  return video.replace(/\.[^./\\]+$/, "") + ".srt";
}

/** A name to try when `file`'s is taken: its own for 1, then "talk 2.mp4", "talk 3.mp4" and on. */
export function numbered(file: string, number: number): string {
  const extension = path.extname(file);
  return number === 1 ? file : `${file.slice(0, file.length - extension.length)} ${number}${extension}`;
}
