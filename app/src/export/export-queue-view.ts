/**
 * Minimal list view for an ExportQueue: each job's label, progress bar, status word and per-job Cancel button.
 * Updates existing rows in place so rapid progress ticks never drop focus or clicks on a job's Cancel button.
 */
import { element } from "../dom.ts";
import { words } from "../words.ts";
import type { ExportJob, ExportQueue } from "./export-queue.ts";

interface JobRow {
  item: HTMLLIElement;
  label: HTMLSpanElement;
  bar: HTMLProgressElement;
  status: HTMLSpanElement;
  cancel: HTMLButtonElement;
}

export function exportQueueView<Spec>(queue: ExportQueue<Spec>): { element: HTMLElement; dispose: () => void } {
  const clear = element("button", { type: "button", className: "quiet", textContent: words.export.queue.clearFinished, hidden: true,
    onclick: () => queue.clearFinished() });
  const list = element("ul", { className: "export-queue-list" });
  const root = element("section", { className: "export-queue", attributes: { "aria-label": words.export.queue.heading } },
    element("div", { className: "export-queue-header" }, element("h3", { textContent: words.export.queue.heading }), clear), list);
  const rows = new Map<string, JobRow>();

  const render = (jobs: readonly ExportJob<Spec>[]) => {
    const activeIds = new Set(jobs.map((job) => job.id));
    for (const [id, row] of rows) {
      if (activeIds.has(id)) continue;
      row.item.remove();
      rows.delete(id);
    }
    let hasFinished = false;
    for (const job of jobs) {
      let row = rows.get(job.id);
      if (!row) {
        const label = element("span", { className: "export-queue-label" });
        const bar = element("progress", { max: 1, value: 0 });
        const status = element("span", { className: "export-queue-status" });
        const cancel = element("button", { type: "button", className: "quiet", textContent: words.export.queue.cancelJob,
          onclick: () => queue.cancel(job.id) });
        const item = element("li", { className: "export-queue-item", dataset: { jobId: job.id } }, label, bar, status, cancel);
        list.append(item);
        row = { item, label, bar, status, cancel };
        rows.set(job.id, row);
      }
      const active = job.status === "queued" || job.status === "running";
      if (!active) hasFinished = true;
      row.item.dataset.status = job.status;
      row.label.textContent = job.label;
      row.bar.value = job.progress;
      row.status.textContent = words.export.queue.statuses[job.status];
      row.status.title = job.failure ? words.export[job.failure] : "";
      row.cancel.hidden = !active;
    }
    clear.hidden = !hasFinished;
  };

  render(queue.jobs());
  return { element: root, dispose: queue.onChange(render) };
}
