import type { JobProgress } from "../shared/media.ts";

/** Start at null. A cached proxy can report done before the clip's plan returns. */
export type ProxyStatus = JobProgress["state"] | null;

export function nextProxyStatus(clipId: string, previous: ProxyStatus, progress: JobProgress): ProxyStatus {
  return progress.clipId === clipId && progress.kind === "proxy" ? progress.state : previous;
}

type PreviewSource = "original" | "proxy";
type PreviewChoice = PreviewSource | "waiting" | "failed" | "cancelled";

/** Only done means the proxy is in place. Progress can reach 100% while the job is still writing it. */
export function choosePreviewSource(status: ProxyStatus, options: { originalUsable: boolean; preference: PreviewSource }): PreviewChoice {
  if (status === "done") return options.originalUsable ? options.preference : "proxy";
  if (options.originalUsable) return "original";
  if (status === "failed" || status === "cancelled") return status;
  return "waiting";
}
