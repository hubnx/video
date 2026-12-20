/**
 * The sequential export queue (src/export/export-queue.ts) and its list view (src/export/export-queue-view.ts):
 * one export at a time in enqueue order, clamped progress, isolated failures, queued and running cancel, and
 * clean subscriber notifications.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { EXPORT_JOB_STATUSES, ExportQueue, type ExportJob } from "../src/export/export-queue.ts";
import { exportQueueView } from "../src/export/export-queue-view.ts";
import { words } from "../src/words.ts";

interface RunHandle {
  spec: string;
  progress: (fraction: number) => void;
  signal: AbortSignal;
  resolve: () => void;
  reject: (reason?: unknown) => void;
}

function makeHarness() {
  const runs: RunHandle[] = [];
  const queue = new ExportQueue<string>((spec, controls) => new Promise<void>((resolve, reject) => {
    runs.push({ spec, progress: controls.progress, signal: controls.signal, resolve, reject });
  }));
  const flush = async () => { await Promise.resolve(); await Promise.resolve(); };
  return { queue, runs, flush };
}

describe("ExportQueue", () => {
  it("runs jobs sequentially, clamps progress, ignores late updates, and clears busy when drained", async () => {
    const { queue, runs, flush } = makeHarness();
    expect(queue.busy).toBe(false);

    const id1 = queue.enqueue("First.mp4", "spec-1");
    const id2 = queue.enqueue("Second.mp4", "spec-2");
    const id3 = queue.enqueue("Third.mp4", "spec-3");

    expect(new Set([id1, id2, id3]).size).toBe(3);
    expect(queue.busy).toBe(true);
    expect(runs.map((run) => run.spec)).toEqual(["spec-1"]);
    expect(queue.jobs().map((job) => [job.id, job.label, job.status, job.progress])).toEqual([
      [id1, "First.mp4", "running", 0], [id2, "Second.mp4", "queued", 0], [id3, "Third.mp4", "queued", 0],
    ]);

    const first = runs[0]!;
    first.progress(0.4);
    expect(queue.jobs()[0]?.progress).toBe(0.4);
    first.progress(-0.5);
    expect(queue.jobs()[0]?.progress).toBe(0);
    first.progress(1.8);
    expect(queue.jobs()[0]?.progress).toBe(1);
    first.progress(0.6);
    first.progress(Number.NaN);
    expect(queue.jobs()[0]?.progress).toBe(0.6);

    const snapshotWhileRunning = queue.jobs();
    first.resolve();
    await flush();

    // Earlier snapshots stay immutable, and late progress callbacks after completion are ignored.
    expect(snapshotWhileRunning[0]?.status).toBe("running");
    expect(queue.jobs()[0]).toMatchObject({ id: id1, status: "done", progress: 1, error: null });
    first.progress(0.2);
    expect(queue.jobs()[0]?.progress).toBe(1);

    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2"]);
    expect(queue.jobs().map((job) => job.status)).toEqual(["done", "running", "queued"]);

    runs[1]!.progress(0.5);
    runs[1]!.resolve();
    await flush();
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2", "spec-3"]);
    expect(queue.busy).toBe(true);

    runs[2]!.resolve();
    await flush();
    expect(queue.busy).toBe(false);
    expect(queue.jobs().map((job) => [job.id, job.status, job.progress])).toEqual([
      [id1, "done", 1], [id2, "done", 1], [id3, "done", 1],
    ]);
  });

  it("cancels a queued job immediately without running it and moves straight to the next queued job", async () => {
    const { queue, runs, flush } = makeHarness();
    const id1 = queue.enqueue("First.mp4", "spec-1");
    const id2 = queue.enqueue("Second.mp4", "spec-2");
    const id3 = queue.enqueue("Third.mp4", "spec-3");

    queue.cancel(id2);
    expect(queue.jobs().find((job) => job.id === id2)).toMatchObject({ status: "cancelled", error: null });

    runs[0]!.resolve();
    await flush();

    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-3"]);
    expect(queue.jobs().map((job) => [job.id, job.status])).toEqual([[id1, "done"], [id2, "cancelled"], [id3, "running"]]);

    runs[1]!.resolve();
    await flush();
    expect(queue.busy).toBe(false);
  });

  it("aborts the running job, marks it cancelled on abort rejection or resolution, and starts the next job", async () => {
    const { queue, runs, flush } = makeHarness();
    const id1 = queue.enqueue("First.mp4", "spec-1");
    const id2 = queue.enqueue("Second.mp4", "spec-2");
    const id3 = queue.enqueue("Third.mp4", "spec-3");

    const first = runs[0]!;
    first.progress(0.3);
    queue.cancel(id1);
    expect(first.signal.aborted).toBe(true);
    first.progress(0.9); // late progress after abort is ignored
    expect(queue.jobs()[0]?.progress).toBe(0.3);

    first.reject(new Error("EXPORT_CANCELLED"));
    await flush();
    expect(queue.jobs()[0]).toMatchObject({ id: id1, status: "cancelled", error: null });
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2"]);
    expect(queue.jobs()[1]?.status).toBe("running");

    // Resolving after abort also settles as cancelled, never done.
    queue.cancel(id2);
    runs[1]!.resolve();
    await flush();
    expect(queue.jobs()[1]).toMatchObject({ id: id2, status: "cancelled", error: null });
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2", "spec-3"]);

    runs[2]!.resolve();
    await flush();
    expect(queue.jobs()[2]?.status).toBe("done");
    expect(queue.busy).toBe(false);
  });

  it("isolates failures so a rejected job records its error and the next job still completes", async () => {
    const { queue, runs, flush } = makeHarness();
    const id1 = queue.enqueue("Broken.mp4", "spec-1");
    const id2 = queue.enqueue("Good.mp4", "spec-2");

    runs[0]!.reject(new Error("encoder crashed"));
    await flush();
    expect(queue.jobs()[0]).toMatchObject({ id: id1, status: "failed", error: "encoder crashed" });
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2"]);

    runs[1]!.resolve();
    await flush();
    expect(queue.jobs()[1]).toMatchObject({ id: id2, status: "done", progress: 1, error: null });
    expect(queue.busy).toBe(false);
  });

  it("supports cancelAll, clearFinished, no-op cancels, and onChange unsubscribe", async () => {
    const { queue, runs, flush } = makeHarness();
    const snapshots: (readonly ExportJob<string>[])[] = [];
    const onChange = vi.fn((jobs: readonly ExportJob<string>[]) => snapshots.push(jobs));
    const unsubscribe = queue.onChange(onChange);

    queue.clearFinished();
    expect(onChange).not.toHaveBeenCalled();

    const id1 = queue.enqueue("One.mp4", "spec-1");
    const id2 = queue.enqueue("Two.mp4", "spec-2");
    const id3 = queue.enqueue("Three.mp4", "spec-3");
    queue.cancelAll();

    expect(runs[0]!.signal.aborted).toBe(true);
    expect(queue.jobs().map((job) => [job.id, job.status])).toEqual([[id1, "running"], [id2, "cancelled"], [id3, "cancelled"]]);

    runs[0]!.reject(new Error("aborted"));
    await flush();
    expect(runs.map((run) => run.spec)).toEqual(["spec-1"]);
    expect(queue.busy).toBe(false);
    expect(queue.jobs().every((job) => job.status === "cancelled")).toBe(true);

    // Cancelling already-terminal or unknown ids is a no-op.
    const callsBeforeNoOps = onChange.mock.calls.length;
    queue.cancel(id1);
    queue.cancel("unknown-id");
    expect(onChange).toHaveBeenCalledTimes(callsBeforeNoOps);

    const id4 = queue.enqueue("Four.mp4", "spec-4");
    const id5 = queue.enqueue("Five.mp4", "spec-5");
    const id6 = queue.enqueue("Six.mp4", "spec-6");
    runs[1]!.reject("disk full");
    await flush();
    expect(queue.jobs().find((job) => job.id === id4)).toMatchObject({ status: "failed", error: "disk full" });

    queue.clearFinished();
    expect(queue.jobs().map((job) => [job.id, job.status])).toEqual([[id5, "running"], [id6, "queued"]]);
    const callsAfterClear = onChange.mock.calls.length;
    queue.clearFinished(); // nothing finished left: no notification
    expect(onChange).toHaveBeenCalledTimes(callsAfterClear);

    unsubscribe();
    runs[2]!.resolve();
    await flush();
    runs[3]!.resolve();
    await flush();
    expect(onChange).toHaveBeenCalledTimes(callsAfterClear);
    expect(snapshots.length).toBe(callsAfterClear);
    expect(queue.busy).toBe(false);
  });

  it("provides plain-English status words for every export job status", () => {
    for (const status of EXPORT_JOB_STATUSES) expect(words.export.queue.statuses[status].trim().length).toBeGreaterThan(0);
  });
});

describe("exportQueueView", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("renders per-job progress, status text, and Cancel buttons wired to queue.cancel", async () => {
    interface FakeNode {
      children: FakeNode[];
      parent: FakeNode | null;
      dataset: Record<string, string>;
      textContent: string;
      hidden: boolean;
      value: number;
      onclick?: () => void;
      append: (...nodes: FakeNode[]) => void;
      remove: () => void;
      setAttribute: () => void;
    }
    const makeNode = (): FakeNode => {
      const node: FakeNode = {
        children: [], parent: null, dataset: {}, textContent: "", hidden: false, value: 0,
        append(...nodes) { for (const child of nodes) { child.parent = node; node.children.push(child); } },
        remove() { if (node.parent) { node.parent.children = node.parent.children.filter((child) => child !== node); node.parent = null; } },
        setAttribute() {},
      };
      return node;
    };
    vi.stubGlobal("document", { createElement: makeNode });

    const { queue, runs, flush } = makeHarness();
    const id1 = queue.enqueue("Clip 1.mp4", "spec-1");
    const id2 = queue.enqueue("Clip 2.mp4", "spec-2");

    const view = exportQueueView(queue);
    const root = view.element as unknown as FakeNode;
    const clearButton = root.children[0]!.children[1]!;
    const list = root.children[1]!;

    expect(clearButton.hidden).toBe(true);
    expect(list.children).toHaveLength(2);
    const [row1, row2] = [list.children[0]!, list.children[1]!];
    expect(row1.dataset.jobId).toBe(id1);
    expect(row1.children[0]?.textContent).toBe("Clip 1.mp4");
    expect(row1.children[2]?.textContent).toBe(words.export.queue.statuses.running);
    expect(row1.children[3]?.hidden).toBe(false);
    expect(row2.dataset.jobId).toBe(id2);
    expect(row2.children[2]?.textContent).toBe(words.export.queue.statuses.queued);

    // Progress updates the existing row in place.
    runs[0]!.progress(0.75);
    expect(list.children[0]).toBe(row1);
    expect(row1.children[1]?.value).toBe(0.75);

    // Clicking a queued job's Cancel cancels it, hides Cancel, and shows Clear finished.
    row2.children[3]!.onclick?.();
    expect(queue.jobs().find((job) => job.id === id2)?.status).toBe("cancelled");
    expect(row2.children[2]?.textContent).toBe(words.export.queue.statuses.cancelled);
    expect(row2.children[3]?.hidden).toBe(true);
    expect(clearButton.hidden).toBe(false);

    clearButton.onclick?.();
    expect(list.children).toEqual([row1]);
    expect(clearButton.hidden).toBe(true);

    // Disposing unsubscribes from further updates.
    view.dispose();
    runs[0]!.resolve();
    await flush();
    expect(row1.children[2]?.textContent).toBe(words.export.queue.statuses.running);
  });
});
