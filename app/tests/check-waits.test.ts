import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { holdFor, until } from "../scripts/check-waits.ts";
import { appFolder } from "../scripts/start.ts";

it("keeps fixed waits out of the checks and their startup helper", () => {
  const folder = path.join(appFolder, "scripts");
  const waits: string[] = [];
  const checks = globSync(["check-*.ts", "start.ts"], { cwd: folder, exclude: ["check-waits.ts"] });
  for (const file of checks) {
    const source = readFileSync(path.join(folder, file), "utf8");
    for (const match of source.matchAll(/\b(waitForTimeout|setTimeout|sleep)\s*\(/g)) {
      const line = source.slice(0, match.index).split("\n").length;
      waits.push(`${file}:${line} ${match[1]}`);
    }
  }
  expect(waits).toEqual([]);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("holdFor", () => {
  it("fails during the hold if the app exits early", async () => {
    vi.useFakeTimers();
    let exited = false;
    const hold = holdFor(1500, "Wait for autosave.", { failed: () => exited, message: "app exited" });
    await vi.advanceTimersByTimeAsync(500);
    exited = true;
    const failed = expect(hold).rejects.toThrow("app exited");
    await vi.advanceTimersByTimeAsync(500);
    await failed;
    expect(vi.getTimerCount()).toBe(0);
  });

  it("checks the window again at the very end of the hold", async () => {
    vi.useFakeTimers();
    let closed = false;
    const hold = holdFor(1250, "Watch for a repeat check-in.", { failed: () => closed, message: "window closed" });
    await vi.advanceTimersByTimeAsync(1249);
    closed = true;
    const failed = expect(hold).rejects.toThrow("window closed");
    await vi.advanceTimersByTimeAsync(1);
    await failed;
  });

  it("passes only after the whole observation with the window open", async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    const hold = holdFor(1250, "Watch for a repeat check-in.", { failed: () => false, message: "window closed" }).then(done);
    await vi.advanceTimersByTimeAsync(1249);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await hold;
    expect(done).toHaveBeenCalledOnce();
  });
});

describe("until", () => {
  it("polls until an async condition becomes true", async () => {
    vi.useFakeTimers();
    let attempts = 0;
    const ready = until(async () => ++attempts === 3, { timeoutMs: 1000, what: "the window opening" });
    await vi.advanceTimersByTimeAsync(1000);
    await ready;
    expect(attempts).toBe(3);
  });

  it("names the missing state at the deadline", async () => {
    vi.useFakeTimers();
    const ready = until(() => false, { timeoutMs: 1250, what: "the app closing" });
    const failed = expect(ready).rejects.toThrow("the app closing didn't happen within 1.25 s");
    await vi.advanceTimersByTimeAsync(1249);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    await vi.advanceTimersByTimeAsync(1);
    await failed;
    expect(vi.getTimerCount()).toBe(0);
  });

  it("also times out while waiting for an answer", async () => {
    vi.useFakeTimers();
    const pending = Promise.withResolvers<boolean>();
    const ready = until(() => pending.promise, { timeoutMs: 1000, what: "the window opening" });
    const failed = expect(ready).rejects.toThrow("the window opening didn't happen within 1 s");
    await vi.advanceTimersByTimeAsync(1000);
    await failed;
    pending.resolve(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});
