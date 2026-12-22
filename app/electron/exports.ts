/**
 * Exports, from the main process's side: the window encodes the picture (src/export/export-video.ts) and streams the MP4
 * here a piece at a time, each written at its place in the file; then FFmpeg adds the sound and writes the whole video
 * (export-sound.ts), with the captions file beside it when asked. All of it is made in a new folder beside the
 * destination, so nothing that's already there can be written over, and only finished files are moved out of it
 * (put-file.ts): a cancelled or failed export leaves nothing behind.
 */
import { spawn } from "node:child_process";
import { mkdtemp, open, rmdir, writeFile, type FileHandle } from "node:fs/promises";
import path from "node:path";
import readline from "node:readline";
import { APP_NAME } from "../src/shared/app-api.ts";
import { errorName, logError } from "./app-log.ts";
import { captionsFileOf } from "./export-destination.ts";
import { muxArguments, soundFilter, type SoundPlan } from "./export-sound.ts";
import { patiently, put, removeSoon, seen, type FileSeen } from "./put-file.ts";

/** A finished export: where its video is and its captions file, null when it has none or it couldn't be saved. */
export interface Finished {
  video: string;
  captions: string | null;
}

/** What the person agreed to replace at an export's destination: the video there, and with it its captions file. */
export interface Agreed {
  video: FileSeen;
  captions: FileSeen | null;
  /** Whether a file is the video being exported, asked again as a file is replaced: that one always stays. */
  isOriginal: (file: string) => boolean;
}

/** What the save dialog, opened at `opened` (milliseconds), asked about when it gave `file`: null when nothing was there
 * then. It says nothing of captions, so the export window names a captions file that would go too (export-view.ts); never
 * the video being exported, whatever that one is called. */
export async function agreedAt(file: string, opened: number, isOriginal: (file: string) => boolean): Promise<Agreed | null> {
  const [video, captions] = [await seen(file, opened), captionsFileOf(file)];
  return video && { video, captions: isOriginal(captions) ? null : await seen(captions, opened), isOriginal };
}

/** An export's own folder, beside the destination, and the file in it that takes the window's MP4: picture only. */
interface Made {
  folder: string;
  picture: string;
  handle: FileHandle;
}

interface Session {
  destination: string;
  agreed: Agreed | null;
  made: Promise<Made>;
  cancelled: boolean;
  child: ReturnType<typeof spawn> | null;
  ending: Promise<unknown> | null; // finish() or cancel(), until the folder is gone
}

/** An export's own files, all made with its folder: no file that anyone else puts in it can come to have their names. */
const OWN = { picture: "picture.mp4", filter: "sound-filter.txt", video: "video.mp4", captions: "captions.srt" } as const;

/** Where FFmpeg stopped and why, in its own words: only these are logged when it fails, since its lines name the files
 * and the log can go out with a problem report. */
const FFMPEG_TROUBLES = ["Error opening input", "Error opening output", "Error while opening decoder", "Error while opening encoder", "Error while filtering",
  "Error muxing a packet", "Error writing trailer", "No space left on device", "File too large", "Read-only file system", "Permission denied",
  "Operation not permitted", "No such file or directory", "Input/output error", "Cannot allocate memory", "Invalid data found when processing input",
  "Invalid argument", "Generic error in an external library"];

export class Exports {
  private readonly sessions = new Map<number, Session>();
  private next = 1;
  private quitting = false;
  private readonly ffmpeg: string;

  constructor(ffmpeg: string) {
    this.ffmpeg = ffmpeg;
  }

  /** Starts an export to `destination`, chosen by the person; returns its number. Only what they `agreed` to replace is
   * replaced: any other file found there at the end is kept, and the export takes the next free name. */
  begin(destination: string, agreed: Agreed | null): Promise<number> {
    if (this.quitting) return Promise.reject(new Error("EXPORT_CANCELLED"));
    const id = this.next++;
    // Under way before its folder is made: quitting at that moment waits for the folder, and removes it.
    const session: Session = { destination, agreed, made: makeFolder(destination), cancelled: false, child: null, ending: null };
    this.sessions.set(id, session);
    return nameless(() => session.made.then(() => id, (error: unknown) => {
      this.sessions.delete(id);
      throw error;
    }));
  }

  /** A piece of the window's MP4, at its place in the file (the MP4's index is written last, near the start). */
  write(id: number, position: number, data: Uint8Array): Promise<void> {
    return nameless(async () => {
      const { handle } = await this.session(id).made;
      // One write may take only part of it.
      for (let taken = 0; taken < data.length;) {
        const { bytesWritten } = await handle.write(data, taken, data.length - taken, position + taken);
        if (bytesWritten === 0) throw new Error("EXPORT_WRITE_STOPPED");
        taken += bytesWritten;
      }
    });
  }

  /** Adds the sound and puts the files in place; `progress` hears how far FFmpeg has got. */
  finish(id: number, plan: SoundPlan, durationSeconds: number, captions: string | null, progress: (fraction: number) => void): Promise<Finished> {
    const session = this.session(id);
    const finishing = nameless(() => this.end(id, session, async (made) => {
      const video = await this.mux(session, made, plan, durationSeconds, progress);
      const isOriginal = session.agreed?.isOriginal ?? (() => false);
      const { place, replaced } = await put(video, session.destination, session.agreed?.video ?? null, isOriginal, () => session.cancelled);
      // The video is saved: a Cancel from here on comes too late, and captions that can't be saved don't undo it.
      return { video: place, captions: captions === null ? null : await saveCaptions(captions, place, replaced ? session.agreed!.captions : null, isOriginal, made.folder) };
    }));
    session.ending = finishing;
    return finishing;
  }

  /** Adds the sound to the picture, in the export's own folder; returns the whole video. */
  private async mux(session: Session, made: Made, plan: SoundPlan, durationSeconds: number, progress: (fraction: number) => void): Promise<string> {
    const [filter, video] = [path.join(made.folder, OWN.filter), path.join(made.folder, OWN.video)];
    await made.handle.close();
    if (plan.source !== null) await writeFile(filter, soundFilter(plan));
    if (session.cancelled) throw new Error("EXPORT_CANCELLED");
    const code = await new Promise<number | null>((resolve) => {
      const child = spawn(this.ffmpeg, muxArguments(made.picture, plan, filter, video, process.platform), { windowsHide: true });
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
    return video;
  }

  /** An export's last step, whichever it is; after it the export's folder goes and it's no longer under way. */
  private async end<Result>(id: number, session: Session, step: (made: Made) => Promise<Result>): Promise<Result> {
    try {
      const made = await session.made;
      try {
        return await step(made);
      } finally {
        await made.handle.close().catch(() => undefined);
        await removeFolder(made.folder);
      }
    } finally {
      this.sessions.delete(id);
    }
  }

  /** Stops an export and waits until what it wrote is gone. One whose video already has its place is finished instead. */
  async cancel(id: number): Promise<void> {
    const session = this.sessions.get(id);
    if (!session) return;
    session.cancelled = true;
    session.child?.kill();
    session.ending ??= this.end(id, session, async () => undefined);
    await session.ending.catch(() => undefined);
  }

  /** Whether an export is under way, which quitting (an update's restart) would stop. */
  busy(): boolean {
    return this.sessions.size > 0;
  }

  /** Stops every export and waits until each has removed its folder: the app is quitting, so none starts from here on. */
  async cancelAll(): Promise<void> {
    this.quitting = true;
    await Promise.all([...this.sessions.keys()].map((id) => this.cancel(id)));
  }

  private session(id: number): Session {
    const session = this.sessions.get(id);
    if (!session || session.ending) throw new Error(`no export ${id} under way`);
    return session;
  }
}

/** A new folder beside `destination` for an export, with its files in it, the picture's open. */
async function makeFolder(destination: string): Promise<Made> {
  const folder = await mkdtemp(path.join(path.dirname(destination), `${APP_NAME} export `));
  const made: string[] = [];
  const make = async (name: string) => {
    const handle = await open(path.join(folder, name), "wx");
    made.push(name);
    return handle;
  };
  try {
    for (const name of [OWN.filter, OWN.video, OWN.captions]) await (await make(name)).close();
    return { folder, picture: path.join(folder, OWN.picture), handle: await make(OWN.picture) };
  } catch (error) {
    await removeFolder(folder, made);
    throw error;
  }
}

/** Saves the captions beside the finished `video`, in the place of the captions file `agreed` to go with the video it
 * replaced; any other already there could be the person's own, and is kept. Returns where they went, or null when they
 * can't be saved, which the export window says. */
async function saveCaptions(captions: string, video: string, agreed: FileSeen | null, isOriginal: (file: string) => boolean, folder: string): Promise<string | null> {
  const file = path.join(folder, OWN.captions);
  try {
    await writeFile(file, captions);
    return (await put(file, captionsFileOf(video), agreed, isOriginal, () => false)).place;
  } catch (error) {
    logError("export_captions_unsaved", errorName(error));
    return null;
  }
}

/** Removes an export's own folder: the files the export `made`, with what Finder and Explorer leave in a folder they show, then
 * the folder itself, which goes only when it's empty: anything someone put in it meanwhile is there to find. A folder left is
 * only logged: the export itself is done, or has failed for its own reason. */
async function removeFolder(folder: string, made: readonly string[] = Object.values(OWN)): Promise<void> {
  const names = [...made, ".DS_Store", "Thumbs.db"];
  await Promise.all(names.map((name) => removeSoon(path.join(folder, name)))); // together: each may have to wait for a lock
  await patiently(() => rmdir(folder)).catch((error: unknown) => logError("export_folder_left", errorName(error)));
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
