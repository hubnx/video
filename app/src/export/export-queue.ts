/**
 * Sequential export queue: runs one export job at a time in enqueue order, reporting progress for each job and letting
 * any queued or running job be cancelled without stalling the rest.
 */

import { logProblem } from "../problems.ts";

export const EXPORT_JOB_STATUSES = ["queued", "running", "done", "cancelled", "failed"] as const;
export type ExportJobStatus = (typeof EXPORT_JOB_STATUSES)[number];
export type ExportJobFailure = "failed" | "nothingLeft";

export interface ExportJob<Spec> {
  readonly id: string;
  readonly label: string;
  readonly spec: Spec;
  readonly status: ExportJobStatus;
  /** 0 to 1 while running (1 when done). */
  readonly progress: number;
  readonly failure: ExportJobFailure | null;
}

export type ExportJobRunner<Spec> = (
  spec: Spec,
  controls: { progress: (fraction: number) => void; signal: AbortSignal },
) => Promise<void>;

interface JobEntry<Spec> {
  readonly id: string;
  readonly label: string;
  readonly spec: Spec;
  status: ExportJobStatus;
  progress: number;
  failure: ExportJobFailure | null;
}

export class ExportQueue<Spec> {
  private readonly runner: ExportJobRunner<Spec>;
  private readonly entries: JobEntry<Spec>[] = [];
  private readonly listeners = new Set<(jobs: readonly ExportJob<Spec>[]) => void>();
  private nextId = 1;
  private active: { entry: JobEntry<Spec>; controller: AbortController } | null = null;
  private notifying = false;
  private notifyPending = false;

  constructor(runner: ExportJobRunner<Spec>) {
    this.runner = runner;
  }

  enqueue(label: string, spec: Spec): string {
    const entry: JobEntry<Spec> = { id: `export-${this.nextId++}`, label, spec, status: "queued", progress: 0, failure: null };
    this.entries.push(entry);
    this.notify();
    this.drain();
    return entry.id;
  }

  cancel(id: string): void {
    const entry = this.entries.find((candidate) => candidate.id === id);
    if (!entry) return;
    if (entry.status === "queued") {
      entry.status = "cancelled";
      entry.failure = null;
      this.notify();
      return;
    }
    if (entry.status === "running" && this.active?.entry === entry) this.active.controller.abort();
  }

  cancelAll(): void {
    let changed = false;
    for (const entry of this.entries) {
      if (entry.status !== "queued") continue;
      entry.status = "cancelled";
      entry.failure = null;
      changed = true;
    }
    this.active?.controller.abort();
    if (changed) this.notify();
  }

  clearFinished(): void {
    const kept = this.entries.filter((entry) => entry.status === "running" || entry.status === "queued");
    if (kept.length === this.entries.length) return;
    this.entries.splice(0, this.entries.length, ...kept);
    this.notify();
  }

  jobs(): readonly ExportJob<Spec>[] {
    return Object.freeze(this.entries.map(({ id, label, spec, status, progress, failure }) =>
      Object.freeze({ id, label, spec, status, progress, failure })));
  }

  get busy(): boolean {
    return this.entries.some((entry) => entry.status === "running" || entry.status === "queued");
  }

  onChange(listener: (jobs: readonly ExportJob<Spec>[]) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  private notify(): void {
    if (this.listeners.size === 0) return;
    // Coalesce nested mutations so a later listener never sees an older snapshot after an earlier one changed the queue.
    if (this.notifying) {
      this.notifyPending = true;
      return;
    }
    this.notifying = true;
    try {
      do {
        this.notifyPending = false;
        const snapshot = this.jobs();
        for (const listener of [...this.listeners]) {
          if (this.notifyPending) break;
          if (this.listeners.has(listener)) listener(snapshot);
        }
      } while (this.notifyPending && this.listeners.size > 0);
    } finally {
      this.notifying = false;
      this.notifyPending = false;
    }
  }

  private drain(): void {
    if (this.active) return;
    const entry = this.entries.find((candidate) => candidate.status === "queued");
    if (!entry) return;
    const controller = new AbortController();
    entry.status = "running";
    entry.progress = 0;
    entry.failure = null;
    this.active = { entry, controller };
    this.notify();
    void this.execute(entry, controller);
  }

  private async execute(entry: JobEntry<Spec>, controller: AbortController): Promise<void> {
    const { signal } = controller;
    const progress = (fraction: number) => {
      if (this.active?.entry !== entry || signal.aborted || Number.isNaN(fraction)) return;
      const clamped = Math.min(1, Math.max(0, fraction));
      if (clamped === entry.progress) return;
      entry.progress = clamped;
      this.notify();
    };
    try {
      if (!signal.aborted) await this.runner(entry.spec, { progress, signal });
      entry.status = signal.aborted ? "cancelled" : "done";
      if (!signal.aborted) entry.progress = 1;
      entry.failure = null;
    } catch (error) {
      if (signal.aborted) {
        entry.status = "cancelled";
        entry.failure = null;
      } else {
        const nothingLeft = error instanceof Error && error.message === "EXPORT_NOTHING_LEFT";
        entry.status = "failed";
        entry.failure = nothingLeft ? "nothingLeft" : "failed";
        if (!nothingLeft) logProblem("export_failed", error);
      }
    } finally {
      if (this.active?.entry === entry) this.active = null;
      this.notify();
      this.drain();
    }
  }
}
