/**
 * Saving and opening a project file so that no crash, power cut or full disk can lose or half-write one: each save is
 * written whole beside the file, flushed to the disk, then renamed over it (a rename is all or nothing), and the last
 * save is kept as `.previous` in case the new one is somehow unreadable. Saves come about a second after each edit
 * (`Autosave`), so a crash loses at most that second: the guarantee docs/plan.md's recovery journal was for, without a
 * second file to replay.
 */
import { mkdir, open, readFile, rename } from "node:fs/promises";
import path from "node:path";
import { migrate, type Project } from "../src/shared/project.ts";
import { errorName, logError } from "./app-log.ts";
import { isMarkerList } from "./project-check.ts";
import { patiently } from "./put-file.ts";

export async function saveProject(file: string, project: Project): Promise<void> {
  // A clip with no jobs (a screen recording with no sound, decoded as it is) has no folder yet.
  await mkdir(path.dirname(file), { recursive: true });
  const writing = `${file}.writing`;
  const handle = await open(writing, "w");
  try {
    await handle.writeFile(JSON.stringify(project));
    await handle.sync(); // on the disk before the rename, or a power cut could leave the rename over an empty file
  } finally {
    await handle.close();
  }
  await rename(file, `${file}.previous`).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error; // the first save has no previous
  });
  await rename(writing, file);
}

/** The project in `file`, brought up to date; the previous save if the file is damaged; null when neither exists. One the
 * system won't read is refused, after a wait when another program holds it. */
export async function openProject(file: string): Promise<Project | null> {
  for (const candidate of [file, `${file}.previous`]) {
    try {
      const project = migrate(JSON.parse(await patiently(() => readFile(candidate, "utf8"))));
      if (!isMarkerList(project.edit.markers)) throw new Error("PROJECT_INVALID_MARKERS");
      return project;
    } catch (error) {
      const { code } = error as NodeJS.ErrnoException;
      if (code === "ENOENT") continue;
      // What opens is saved over it, so a newer release's project, and one the system won't read (another program holds it, a
      // drive fails), is refused loudly: never a fall back.
      if (code || (error instanceof Error && error.message === "PROJECT_FROM_A_NEWER_RELEASE")) throw error;
      logError("project_unreadable", candidate === file ? "file" : "previous", errorName(error));
    }
  }
  return null;
}

/** Saves the latest state about a second after the last change, one save at a time, and at once on `flush` (quitting). What
 * can't be saved, as on a full disk, waits for the next change or for quitting. */
export class Autosave {
  private pending: Project | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private saving: Promise<void> = Promise.resolve();
  private readonly file: string;
  private readonly delayMilliseconds: number;

  constructor(file: string, delayMilliseconds = 1000) {
    this.file = file;
    this.delayMilliseconds = delayMilliseconds;
  }

  changed(project: Project): void {
    this.pending = project;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush().catch(() => undefined), this.delayMilliseconds); // logged where it failed
  }

  /** Saves what's pending now, after any save already under way. */
  flush(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.saving = this.saving.catch(() => undefined).then(() => this.savePending());
    return this.saving;
  }

  private async savePending(): Promise<void> {
    const project = this.pending;
    if (!project) return;
    try {
      await patiently(() => saveProject(this.file, project));
    } catch (error) {
      logError("project_unsaved", errorName(error));
      throw error;
    }
    if (this.pending === project) this.pending = null; // else a change came while it was being saved
  }
}
