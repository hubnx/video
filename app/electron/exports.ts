/**
 * Exports, from the main process's side: the window encodes the picture (src/export/export-video.ts) and streams the MP4
 * here a piece at a time, each written at its place in the file; then FFmpeg adds the sound and writes the whole video
 * (export-sound.ts), with the captions file beside it when asked. All of it is made in a new folder beside the
 * destination, so nothing that's already there can be written over, and only finished files are moved out of it: a
 * cancelled or failed export leaves nothing behind.
 */
import { spawn } from "node:child_process";
import { mkdtemp, open, rename, rm, writeFile, type FileHandle } from "node:fs/promises";
import path from "node:path";
import readline from "node:readline";
import { APP_NAME } from "../src/shared/app-api.ts";
import { errorName, logError } from "./app-log.ts";
import { captionsFileOf, numbered } from "./export-destination.ts";
import { muxArguments, soundFilter, type SoundPlan } from "./export-sound.ts";

/** A finished export: where its video is, and whether the captions file it was to have couldn't be put beside it. */
export interface Finished {
  video: string;
  captionsUnsaved: boolean;
}

interface Session {
  destination: string;
  replacing: boolean; // the person said yes to replacing the file there
  folder: string; // this export's own, beside the destination
  picture: string; // the window's MP4, picture only
  handle: FileHandle;
  cancelled: boolean;
  child: ReturnType<typeof spawn> | null;
  finishing: Promise<Finished> | null; // finish(), until the folder is gone
}

/** Where FFmpeg stopped and why, in its own words: only these are logged when it fails, since its lines name the files
 * and the log can go out with a problem report. */
const FFMPEG_TROUBLES = ["Error opening input", "Error opening output", "Error while opening decoder", "Error while opening encoder", "Error while filtering",
  "Error muxing a packet", "Error writing trailer", "No space left on device", "File too large", "Read-only file system", "Permission denied",
  "Operation not permitted", "No such file or directory", "Input/output error", "Cannot allocate memory", "Invalid data found when processing input",
  "Invalid argument", "Generic error in an external library"];

export class Exports {
  private readonly sessions = new Map<number, Session>();
  private next = 1;
  private readonly ffmpeg: string;

  constructor(ffmpeg: string) {
    this.ffmpeg = ffmpeg;
  }

  /** Starts an export to `destination`, chosen by the person; returns its number. `replacing` is their yes to replacing
   * the file there: without it, a file found there at the end is kept, and the export takes the next free name. */
  begin(destination: string, replacing: boolean): Promise<number> {
    return nameless(async () => {
      const folder = await mkdtemp(path.join(path.dirname(destination), `${APP_NAME} export `));
      const picture = path.join(folder, "picture.mp4");
      try {
        const handle = await open(picture, "w");
        const id = this.next++;
        this.sessions.set(id, { destination, replacing, folder, picture, handle, cancelled: false, child: null, finishing: null });
        return id;
      } catch (error) {
        await removeFolder(folder);
        throw error;
      }
    });
  }

  /** A piece of the window's MP4, at its place in the file (the MP4's index is written last, near the start). */
  write(id: number, position: number, data: Uint8Array): Promise<void> {
    return nameless(async () => {
      await this.session(id).handle.write(data, 0, data.length, position);
    });
  }

  /** Adds the sound and puts the files in place; `progress` hears how far FFmpeg has got. */
  finish(id: number, plan: SoundPlan, durationSeconds: number, captions: string | null, progress: (fraction: number) => void): Promise<Finished> {
    const session = this.session(id);
    session.finishing = nameless(() => this.mux(id, session, plan, durationSeconds, captions, progress));
    return session.finishing;
  }

  private async mux(id: number, session: Session, plan: SoundPlan, durationSeconds: number, captions: string | null, progress: (fraction: number) => void): Promise<Finished> {
    const made = (name: string) => path.join(session.folder, name);
    const [filter, video, captionsFile] = [made("sound-filter.txt"), made("video.mp4"), made("captions.srt")];
    try {
      await session.handle.close();
      if (plan.source !== null) await writeFile(filter, soundFilter(plan));
      if (captions !== null) await writeFile(captionsFile, captions);
      if (session.cancelled) throw new Error("EXPORT_CANCELLED");
      const code = await new Promise<number | null>((resolve) => {
        const child = spawn(this.ffmpeg, muxArguments(session.picture, plan, filter, video, process.platform), { windowsHide: true });
        session.child = child;
        const log: string[] = [];
        child.stderr.on("data", (chunk: Buffer) => log.push(chunk.toString()));
        readline.createInterface({ input: child.stdout }).on("line", (line) => {
          const reached = /^out_time_us=(\d+)$/.exec(line);
          if (reached && durationSeconds > 0) progress(Math.min(1, Number(reached[1]) / 1e6 / durationSeconds));
        });
        child.on("error", (error) => {
          logError("export_mux_failed_to_start", errorName(error));
          resolve(null);
        });
        child.on("close", (exit) => {
          const said = log.join("");
          if (exit !== 0 && !session.cancelled) logError("export_mux_failed", `exit ${exit}`, FFMPEG_TROUBLES.filter((trouble) => said.includes(trouble)).join(", "));
          resolve(exit);
        });
      });
      if (session.cancelled) throw new Error("EXPORT_CANCELLED");
      if (code !== 0) throw new Error("EXPORT_MUX_FAILED");
      const saved = await put(video, session.destination, session.replacing);
      if (captions === null) return { video: saved, captionsUnsaved: false };
      // The save dialog asks before it replaces a video, never about captions: a captions file already there goes only
      // with the video it belongs to; otherwise it could be the person's own.
      const captionsUnsaved = await put(captionsFile, captionsFileOf(saved), session.replacing && saved === session.destination).then(() => false, (error: unknown) => {
        logError("export_captions_unsaved", errorName(error));
        return true;
      });
      return { video: saved, captionsUnsaved };
    } finally {
      await removeFolder(session.folder);
      this.sessions.delete(id);
    }
  }

  /** Stops an export and removes what it wrote so far. */
  async cancel(id: number): Promise<void> {
    const session = this.sessions.get(id);
    if (!session) return;
    session.cancelled = true;
    session.child?.kill();
    if (session.finishing) return; // finish() removes its folder
    await session.handle.close().catch(() => undefined);
    await removeFolder(session.folder);
    this.sessions.delete(id);
  }

  /** Whether an export is under way, which quitting (an update's restart) would stop. */
  busy(): boolean {
    return this.sessions.size > 0;
  }

  /** Stops every export and waits until each has removed its folder: the app is quitting. */
  async cancelAll(): Promise<void> {
    const finishing = [...this.sessions.values()].map((session) => session.finishing);
    await Promise.all([...this.sessions.keys()].map((id) => this.cancel(id)));
    await Promise.all(finishing.map((each) => each?.catch(() => undefined)));
  }

  private session(id: number): Session {
    const session = this.sessions.get(id);
    if (!session || session.cancelled) throw new Error(`no export ${id} under way`);
    return session;
  }
}

/** Moves a finished file to `wanted`, or to the first of its " 2", " 3" and on that's free; returns where it went. Only a
 * file the person agreed to replace is replaced, and when that can't be done (on Windows, a player still has it open)
 * the export takes the next name rather than be lost. */
async function put(file: string, wanted: string, replacing: boolean): Promise<string> {
  if (replacing && await renameSoon(file, wanted).then(() => true, () => false)) return wanted;
  for (let number = 1; ; number++) {
    const place = numbered(wanted, number);
    try {
      await (await open(place, "wx")).close(); // an empty file holds the name; this fails when any file has it, even one made just now
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "EEXIST") continue;
      throw error;
    }
    try {
      await renameSoon(file, place);
      return place;
    } catch (error) {
      await rm(place, { force: true });
      throw error;
    }
  }
}

/** A rename that waits out a brief lock: on Windows an antivirus or the search indexer may hold a file FFmpeg has just
 * written for a moment, and the export would otherwise fail at its last step. */
async function renameSoon(from: string, to: string): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    try {
      await rename(from, to);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (attempt >= 10 || (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
    }
  }
}

/** Removes an export's own folder with all that's in it, waiting out the same locks. One that can't be removed is only
 * logged: the export itself is done, or has failed for its own reason. */
async function removeFolder(folder: string): Promise<void> {
  await rm(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch((error: unknown) => logError("export_folder_left", errorName(error)));
}

/** Does part of an export, telling a file error by its code alone: its message names the video, and what the window
 * hears goes into the log (src/problems.ts). */
async function nameless<Result>(work: () => Promise<Result>): Promise<Result> {
  try {
    return await work();
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    throw code ? new Error(`EXPORT_FILE_FAILED ${code}`) : error;
  }
}
