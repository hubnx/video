/**
 * Exports, from the main process's side: the window encodes the picture (src/export/export-video.ts) and streams the MP4
 * here a piece at a time, each written at its place in a file beside the destination; then FFmpeg adds the sound and
 * writes the final file (export-sound.ts), and the captions file beside it when asked. Nothing appears at the
 * destination until it's whole: a cancelled or failed export leaves no half-file behind.
 */
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { open, rename, rm, writeFile, type FileHandle } from "node:fs/promises";
import path from "node:path";
import readline from "node:readline";
import { errorName, logError } from "./app-log.ts";
import { captionsPlace } from "./export-destination.ts";
import { muxArguments, soundFilter, type SoundPlan } from "./export-sound.ts";

interface Session {
  destination: string;
  replacing: boolean; // the person said yes to replacing the file there
  own: string; // what the names of this export's own files start with
  video: string; // the window's MP4, picture only
  handle: FileHandle;
  cancelled: boolean;
  child: ReturnType<typeof spawn> | null;
  finishing: Promise<void> | null; // finish(), until its files are tidied away
}

export class Exports {
  private readonly sessions = new Map<number, Session>();
  private next = 1;
  private readonly ffmpeg: string;

  constructor(ffmpeg: string) {
    this.ffmpeg = ffmpeg;
  }

  /** Starts an export to `destination` (chosen by the person); returns its number. The files it works in have a mark in
   * their names and are made new, never opened over one that's there: that one could be the video being exported. */
  async begin(destination: string): Promise<number> {
    const own = `${destination}.${randomUUID().slice(0, 8)}`;
    const video = `${own}.picture.mp4`;
    const handle = await open(video, "wx");
    const id = this.next++;
    this.sessions.set(id, { destination, replacing: existsSync(destination), own, video, handle, cancelled: false, child: null, finishing: null });
    return id;
  }

  /** A piece of the window's MP4, at its place in the file (the MP4's index is written last, near the start). */
  async write(id: number, position: number, data: Uint8Array): Promise<void> {
    const session = this.session(id);
    await session.handle.write(data, 0, data.length, position);
  }

  /** Adds the sound and writes the destination; `progress` hears how far FFmpeg has got. */
  finish(id: number, plan: SoundPlan, durationSeconds: number, captions: string | null, progress: (fraction: number) => void): Promise<void> {
    const session = this.session(id);
    session.finishing = this.mux(id, session, plan, durationSeconds, captions, progress);
    return session.finishing;
  }

  private async mux(id: number, session: Session, plan: SoundPlan, durationSeconds: number, captions: string | null, progress: (fraction: number) => void): Promise<void> {
    await session.handle.close();
    const filter = `${session.own}.sound-filter.txt`;
    const writing = `${session.own}.writing${path.extname(session.destination)}`;
    const captionsWriting = `${session.own}.captions.srt`;
    try {
      if (plan.source !== null) await writeFile(filter, soundFilter(plan), { flag: "wx" });
      const code = await new Promise<number | null>((resolve) => {
        const child = spawn(this.ffmpeg, muxArguments(session.video, plan, filter, writing, process.platform), { windowsHide: true });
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
          if (exit !== 0 && !session.cancelled) logError("export_mux_failed", `exit ${exit}`, log.join("").split("\n").filter(Boolean).slice(-3).join(" | ").slice(0, 400));
          resolve(exit);
        });
      });
      if (session.cancelled) throw new Error("EXPORT_CANCELLED");
      if (code !== 0) throw new Error("EXPORT_MUX_FAILED");
      await renameSoon(writing, session.destination);
      if (captions !== null) {
        // Moved into place: writing to that name would go through a link there, into whatever it leads to.
        await writeFile(captionsWriting, captions, { flag: "wx" });
        await renameSoon(captionsWriting, captionsPlace(session.destination, session.replacing, { exists: existsSync }));
      }
    } finally {
      await rm(captionsWriting, { force: true });
      await rm(writing, { force: true });
      await rm(filter, { force: true });
      await rm(session.video, { force: true });
      this.sessions.delete(id);
    }
  }

  /** Stops an export and removes what it wrote so far. */
  async cancel(id: number): Promise<void> {
    const session = this.sessions.get(id);
    if (!session) return;
    session.cancelled = true;
    session.child?.kill();
    if (!session.child) {
      await session.handle.close().catch(() => undefined);
      await rm(session.video, { force: true });
      this.sessions.delete(id);
    }
  }

  /** Whether an export is under way, which quitting (an update's restart) would stop. */
  busy(): boolean {
    return this.sessions.size > 0;
  }

  /** Stops every export and waits until each has tidied its files away: the app is quitting. */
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
