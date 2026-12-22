import { describe, expect, it } from "vitest";
import { choosePreviewSource, nextProxyStatus } from "../src/preview/proxy-choice.ts";
import type { JobProgress } from "../src/shared/media.ts";

const proxy = { clipId: "video", kind: "proxy" } as const;
const waiting: JobProgress = { ...proxy, state: "waiting" };
const running: JobProgress = { ...proxy, state: "running", fraction: 1, secondsLeft: 0 };
const done: JobProgress = { ...proxy, state: "done" };

describe("choosing the preview picture", () => {
  it("keeps a usable original until the preferred proxy finishes and can switch back", () => {
    const preferProxy = { originalUsable: true, preference: "proxy" } as const;
    expect(choosePreviewSource(null, preferProxy)).toBe("original");
    const queued = nextProxyStatus("video", null, waiting);
    expect(queued).toBe("waiting");
    expect(choosePreviewSource(queued, preferProxy)).toBe("original");
    const writing = nextProxyStatus("video", queued, running);
    expect(writing).toBe("running");
    expect(choosePreviewSource(writing, preferProxy)).toBe("original");
    const ready = nextProxyStatus("video", writing, done);
    expect(choosePreviewSource(ready, preferProxy)).toBe("proxy");
    expect(choosePreviewSource(ready, { originalUsable: true, preference: "original" })).toBe("original");
  });

  it("remembers a cached proxy reported before the original's usability is known", () => {
    const cached = nextProxyStatus("video", null, done);
    expect(choosePreviewSource(cached, { originalUsable: true, preference: "proxy" })).toBe("proxy");
  });

  it.each(["original", "proxy"] as const)("waits for completion when the original cannot play, even with %s preferred", (preference) => {
    const options = { originalUsable: false, preference };
    expect(choosePreviewSource(null, options)).toBe("waiting");
    const queued = nextProxyStatus("video", null, waiting);
    expect(choosePreviewSource(queued, options)).toBe("waiting");
    const writing = nextProxyStatus("video", queued, running);
    expect(choosePreviewSource(writing, options)).toBe("waiting");
    expect(choosePreviewSource(nextProxyStatus("video", writing, done), options)).toBe("proxy");
  });

  it.each([
    { ...proxy, state: "failed", error: "ffmpeg_failed" },
    { ...proxy, state: "cancelled" },
  ] as const)("reports a $state proxy only when the original cannot play", (progress) => {
    const status = nextProxyStatus("video", "running", progress);
    for (const preference of ["original", "proxy"] as const) {
      expect(choosePreviewSource(status, { originalUsable: true, preference })).toBe("original");
      expect(choosePreviewSource(status, { originalUsable: false, preference })).toBe(progress.state);
    }
  });

  it("ignores another video's proxy and this video's edit copy", () => {
    const writing = nextProxyStatus("video", null, running);
    const otherClip = nextProxyStatus("video", writing, { ...done, clipId: "other" });
    expect(otherClip).toBe("running");
    const editCopy = nextProxyStatus("video", otherClip, { ...done, kind: "editCopy" });
    expect(editCopy).toBe("running");
    expect(choosePreviewSource(editCopy, { originalUsable: true, preference: "proxy" })).toBe("original");
  });
});
