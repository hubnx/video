/**
 * Where an export goes unless the person changes it: beside the original as "<name> edited.mp4", or in the Videos
 * folder (Movies on a Mac) when the original's folder can't be written, such as a camera's card. Never over the
 * original or an earlier export, or its captions file: " 2", " 3" and on instead (gate 7, `video assistant`,
 * 2026-11-24). Falls back to resolved paths when a path isn't on disk, so pure tests still run without one.
 */
import { realpathSync } from "node:fs";
import path from "node:path";

export interface Disk {
  writable(folder: string): boolean;
  exists(file: string): boolean;
}

/** The first "<base> edited<extension>", "<base> edited 2<extension>"… in `folder` whose export and captions file are both free. */
export function freeName(folder: string, base: string, disk: Disk, extension = ".mp4"): string {
  for (let number = 1; ; number++) {
    const file = path.join(folder, `${base} edited${number === 1 ? "" : ` ${number}`}${extension}`);
    if (!disk.exists(file) && !disk.exists(captionsFileOf(file))) return file;
  }
}

export function suggestedDestination(original: string, videosFolder: string, disk: Disk, extension = ".mp4"): string {
  const base = path.basename(original, path.extname(original));
  const folder = path.dirname(original);
  return freeName(disk.writable(folder) ? folder : videosFolder, base, disk, extension);
}

/** Real path of `file`, resolving symlinks on the file or its parent folder; falls back to `path.resolve` when neither is on disk. */
function realPath(file: string): string {
  const resolved = path.resolve(file);
  try {
    return realpathSync(resolved);
  } catch {
    try {
      return path.join(realpathSync(path.dirname(resolved)), path.basename(resolved));
    } catch {
      return resolved;
    }
  }
}

/** The person's pick from the save dialog, unless it's the original itself, which an export must never overwrite. */
export function destinationFromChoice(chosen: string, original: string, disk: Disk, platform: NodeJS.Platform, extension = ".mp4"): string {
  const withExtension = path.extname(chosen).toLowerCase() === extension.toLowerCase() ? chosen : `${chosen}${extension}`;
  // Macs and Windows usually ignore letter case in file names, so "Talk.MP4" is the same file as "talk.mp4".
  // Comparing real paths keeps a symlinked parent folder (or symlink to the original) from hiding that it's the same file.
  const key = (file: string) => (platform === "linux" ? realPath(file) : realPath(file).toLowerCase());
  if (key(withExtension) !== key(original)) return withExtension;
  return freeName(path.dirname(original), path.basename(original, path.extname(original)), disk, extension);
}

/** An export's captions file, beside it. */
export function captionsFileOf(video: string): string {
  return video.replace(/\.[^./\\]+$/, "") + ".srt";
}
