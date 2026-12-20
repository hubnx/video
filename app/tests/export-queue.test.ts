/**
 * The sequential export queue (src/export/export-queue.ts) and its list view (src/export/export-queue-view.ts):
 * one export at a time in enqueue order, clamped progress, isolated failures, queued and running cancel, and
 * clean subscriber notifications.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

const logProblem = vi.fn();
beforeEach(() => {
  logProblem.mockReset();
  vi.stubGlobal("window", { video: { logProblem } });
});
afterEach(() => vi.unstubAllGlobals());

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
    expect(queue.jobs()[0]).toMatchObject({ id: id1, status: "done", progress: 1, failure: null });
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
    expect(queue.jobs().find((job) => job.id === id2)).toMatchObject({ status: "cancelled", failure: null });

    runs[0]!.resolve();
    await flush();

    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-3"]);
    expect(queue.jobs().map((job) => [job.id, job.status])).toEqual([[id1, "done"], [id2, "cancelled"], [id3, "running"]]);

    runs[1]!.resolve();
    await flush();
    expect(queue.busy).toBe(false);
  });

  it("aborts the running job, waits for its runner to settle before starting the next, and marks it cancelled", async () => {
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

    // Hold the cancelled runner open: the next export must not start until cleanup settles.
    await flush();
    expect(runs.map((run) => run.spec)).toEqual(["spec-1"]);
    expect(queue.jobs().map((job) => [job.id, job.status])).toEqual([
      [id1, "running"], [id2, "queued"], [id3, "queued"],
    ]);

    first.reject(new Error("EXPORT_CANCELLED"));
    await flush();
    expect(queue.jobs()[0]).toMatchObject({ id: id1, status: "cancelled", failure: null });
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2"]);
    expect(queue.jobs()[1]?.status).toBe("running");

    // Resolving after abort also waits for settlement and settles as cancelled, never done.
    queue.cancel(id2);
    await flush();
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2"]);
    expect(queue.jobs()[2]?.status).toBe("queued");

    runs[1]!.resolve();
    await flush();
    expect(queue.jobs()[1]).toMatchObject({ id: id2, status: "cancelled", failure: null });
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2", "spec-3"]);
    expect(logProblem).not.toHaveBeenCalled();

    runs[2]!.resolve();
    await flush();
    expect(queue.jobs()[2]?.status).toBe("done");
    expect(queue.busy).toBe(false);
  });

  it("isolates failures, logs unexpected errors, classifies nothing-left, and continues to the next job", async () => {
    const { queue, runs, flush } = makeHarness();
    const id1 = queue.enqueue("Broken.mp4", "spec-1");
    const id2 = queue.enqueue("Empty.mp4", "spec-2");
    const id3 = queue.enqueue("Good.mp4", "spec-3");

    runs[0]!.reject(new Error("EXPORT_NO_H264_ENCODER"));
    await flush();
    expect(queue.jobs()[0]).toMatchObject({ id: id1, status: "failed", failure: "failed" });
    expect(logProblem).toHaveBeenCalledTimes(1);
    expect(logProblem).toHaveBeenCalledWith("export_failed", "Error: EXPORT_NO_H264_ENCODER");
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2"]);

    runs[1]!.reject(new Error("EXPORT_NOTHING_LEFT"));
    await flush();
    expect(queue.jobs()[1]).toMatchObject({ id: id2, status: "failed", failure: "nothingLeft" });
    expect(logProblem).toHaveBeenCalledTimes(1); // nothing left is a user edit state, not a logged problem
    expect(runs.map((run) => run.spec)).toEqual(["spec-1", "spec-2", "spec-3"]);

    runs[2]!.resolve();
    await flush();
    expect(queue.jobs()[2]).toMatchObject({ id: id3, status: "done", progress: 1, failure: null });
    expect(queue.busy).toBe(false);
  });

  it("notifies subscribers of queued, running, done, failed, and cancelled transitions, plus cancelAll, clearFinished, and unsubscribe", async () => {
    const { queue, runs, flush } = makeHarness();
    const statesOf = (jobs: readonly ExportJob<string>[]) => jobs.map((job) => `${job.id}:${job.status}`);
    const firstHistory: string[][] = [];
    const secondHistory: string[][] = [];
    const firstListener = vi.fn((jobs: readonly ExportJob<string>[]) => firstHistory.push(statesOf(jobs)));
    const secondListener = vi.fn((jobs: readonly ExportJob<string>[]) => secondHistory.push(statesOf(jobs)));
    const unsubscribeFirst = queue.onChange(firstListener);
    const unsubscribeSecond = queue.onChange(secondListener);

    queue.clearFinished();
    expect(firstListener).not.toHaveBeenCalled();

    const id1 = queue.enqueue("One.mp4", "spec-1");
    const id2 = queue.enqueue("Two.mp4", "spec-2");
    const id3 = queue.enqueue("Three.mp4", "spec-3");
    const id4 = queue.enqueue("Four.mp4", "spec-4");

    // Finish job 1 (done), fail job 2 (failed), cancel running job 3 and queued job 4 (cancelAll).
    runs[0]!.resolve();
    await flush();
    runs[1]!.reject("disk full");
    await flush();
    queue.cancelAll();
    runs[2]!.reject(new Error("aborted"));
    await flush();

    expect(logProblem).toHaveBeenCalledTimes(1);
    expect(logProblem).toHaveBeenCalledWith("export_failed", "disk full");
    expect(queue.busy).toBe(false);

    const expectedTransitions: string[][] = [
      [`${id1}:queued`],
      [`${id1}:running`],
      [`${id1}:running`, `${id2}:queued`],
      [`${id1}:running`, `${id2}:queued`, `${id3}:queued`],
      [`${id1}:running`, `${id2}:queued`, `${id3}:queued`, `${id4}:queued`],
      [`${id1}:done`, `${id2}:queued`, `${id3}:queued`, `${id4}:queued`],
      [`${id1}:done`, `${id2}:running`, `${id3}:queued`, `${id4}:queued`],
      [`${id1}:done`, `${id2}:failed`, `${id3}:queued`, `${id4}:queued`],
      [`${id1}:done`, `${id2}:failed`, `${id3}:running`, `${id4}:queued`],
      [`${id1}:done`, `${id2}:failed`, `${id3}:running`, `${id4}:cancelled`],
      [`${id1}:done`, `${id2}:failed`, `${id3}:cancelled`, `${id4}:cancelled`],
    ];
    expect(firstHistory).toEqual(expectedTransitions);
    expect(secondHistory).toEqual(expectedTransitions);

    // Cancelling already-terminal or unknown ids is a no-op.
    const callsBeforeNoOps = firstListener.mock.calls.length;
    queue.cancel(id1);
    queue.cancel("unknown-id");
    expect(firstListener).toHaveBeenCalledTimes(callsBeforeNoOps);

    queue.clearFinished();
    expect(firstHistory.at(-1)).toEqual([]);
    expect(secondHistory.at(-1)).toEqual([]);
    const callsAfterClear = firstListener.mock.calls.length;
    queue.clearFinished(); // nothing finished left: no notification
    expect(firstListener).toHaveBeenCalledTimes(callsAfterClear);

    // Unsubscribing the first listener stops its updates while the second still receives them.
    unsubscribeFirst();
    const id5 = queue.enqueue("Five.mp4", "spec-5");
    runs[3]!.resolve();
    await flush();
    expect(firstListener).toHaveBeenCalledTimes(callsAfterClear);
    expect(secondHistory.slice(callsAfterClear)).toEqual([
      [`${id5}:queued`],
      [`${id5}:running`],
      [`${id5}:done`],
    ]);
    unsubscribeSecond();
  });

  it("delivers only fresh snapshots to later listeners when an earlier listener clears finished jobs", async () => {
    const { queue, runs, flush } = makeHarness();
    const receivedBySecond: string[][] = [];
    queue.onChange((jobs) => {
      if (jobs.some((job) => job.status === "done")) queue.clearFinished();
    });
    queue.onChange((jobs) => {
      receivedBySecond.push(jobs.map((job) => `${job.id}:${job.status}`));
    });

    const id1 = queue.enqueue("One.mp4", "spec-1");
    const id2 = queue.enqueue("Two.mp4", "spec-2");
    receivedBySecond.length = 0;

    runs[0]!.resolve();
    await flush();

    // The earlier listener cleared id1 on completion, so the second listener must never receive id1 back after clearing.
    expect(receivedBySecond).toEqual([
      [`${id2}:queued`],
      [`${id2}:running`],
    ]);
    expect(queue.jobs().map((job) => [job.id, job.status])).toEqual([[id2, "running"]]);

    runs[1]!.resolve();
    await flush();
    expect(receivedBySecond.at(-1)).toEqual([]);
    expect(queue.jobs()).toEqual([]);
  });

  it("provides plain-English status words for every export job status", () => {
    for (const status of EXPORT_JOB_STATUSES) expect(words.export.queue.statuses[status].trim().length).toBeGreaterThan(0);
  });
});

describe("exportQueueView", () => {
  interface FakeNode {
    children: FakeNode[];
    parent: FakeNode | null;
    dataset: Record<string, string>;
    textContent: string;
    title: string;
    hidden: boolean;
    value: number;
    onclick?: () => void;
    append: (...nodes: FakeNode[]) => void;
    remove: () => void;
    setAttribute: () => void;
  }

  function stubDocument() {
    const makeNode = (): FakeNode => {
      const node: FakeNode = {
        children: [], parent: null, dataset: {}, textContent: "", title: "", hidden: false, value: 0,
        append(...nodes) { for (const child of nodes) { child.parent = node; node.children.push(child); } },
        remove() { if (node.parent) { node.parent.children = node.parent.children.filter((child) => child !== node); node.parent = null; } },
        setAttribute() {},
      };
      return node;
    };
    vi.stubGlobal("document", { createElement: makeNode });
  }

  it("renders per-job progress, status text, words.ts failure tooltips, and Cancel buttons wired to queue.cancel", async () => {
    stubDocument();

    const { queue, runs, flush } = makeHarness();
    const id1 = queue.enqueue("Clip 1.mp4", "spec-1");
    const id2 = queue.enqueue("Clip 2.mp4", "spec-2");
    const id3 = queue.enqueue("Clip 3.mp4", "spec-3");

    const view = exportQueueView(queue);
    const root = view.element as unknown as FakeNode;
    const clearButton = root.children[0]!.children[1]!;
    const list = root.children[1]!;

    expect(clearButton.hidden).toBe(true);
    expect(list.children).toHaveLength(3);
    const [row1, row2, row3] = [list.children[0]!, list.children[1]!, list.children[2]!];
    expect(row1.dataset.jobId).toBe(id1);
    expect(row1.children[0]?.textContent).toBe("Clip 1.mp4");
    expect(row1.children[2]?.textContent).toBe(words.export.queue.statuses.running);
    expect(row1.children[2]?.title).toBe("");
    expect(row1.children[3]?.hidden).toBe(false);
    expect(row2.dataset.jobId).toBe(id2);
    expect(row2.children[2]?.textContent).toBe(words.export.queue.statuses.queued);
    expect(row3.dataset.jobId).toBe(id3);

    // Progress updates the existing row in place.
    runs[0]!.progress(0.75);
    expect(list.children[0]).toBe(row1);
    expect(row1.children[1]?.value).toBe(0.75);

    // Failed jobs show words.ts sentences on hover, never raw runner errors like EXPORT_NO_H264_ENCODER.
    runs[0]!.reject(new Error("EXPORT_NO_H264_ENCODER"));
    await flush();
    expect(row1.children[2]?.textContent).toBe(words.export.queue.statuses.failed);
    expect(row1.children[2]?.title).toBe(words.export.failed);
    expect(row1.children[2]?.title).not.toContain("EXPORT_NO_H264_ENCODER");
    expect(logProblem).toHaveBeenCalledWith("export_failed", "Error: EXPORT_NO_H264_ENCODER");

    runs[1]!.reject(new Error("EXPORT_NOTHING_LEFT"));
    await flush();
    expect(row2.children[2]?.textContent).toBe(words.export.queue.statuses.failed);
    expect(row2.children[2]?.title).toBe(words.export.nothingLeft);

    // Clear finished removes the two failed rows while job 3 runs; clicking Cancel aborts job 3.
    clearButton.onclick?.();
    expect(list.children).toEqual([row3]);
    expect(clearButton.hidden).toBe(true);

    row3.children[3]!.onclick?.();
    runs[2]!.reject(new Error("EXPORT_CANCELLED"));
    await flush();
    expect(row3.children[2]?.textContent).toBe(words.export.queue.statuses.cancelled);
    expect(row3.children[2]?.title).toBe("");
    expect(row3.children[3]?.hidden).toBe(true);
    expect(clearButton.hidden).toBe(false);

    // Disposing unsubscribes from further updates.
    view.dispose();
    queue.clearFinished();
    expect(list.children).toEqual([row3]);
  });

  it("never restores removed rows when an earlier listener clears finished jobs", async () => {
    stubDocument();

    const { queue, runs, flush } = makeHarness();
    queue.onChange((jobs) => {
      if (jobs.some((job) => job.status === "done")) queue.clearFinished();
    });
    const view = exportQueueView(queue);
    const list = (view.element as unknown as FakeNode).children[1]!;

    queue.enqueue("Clip 1.mp4", "spec-1");
    const id2 = queue.enqueue("Clip 2.mp4", "spec-2");
    expect(list.children).toHaveLength(2);

    runs[0]!.resolve();
    await flush();
    expect(list.children.map((row) => row.dataset.jobId)).toEqual([id2]);
    view.dispose();
  });
});
