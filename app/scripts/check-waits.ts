const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Give the last redraw time to finish when there's no signal for it. */
export const SETTLE_MS = 400;
export const settle = () => sleep(SETTLE_MS);

/** Only when the length of the observation itself matters to the check. */
export function holdFor(ms: number, why: string): Promise<void> {
  console.log(`Watching for ${ms / 1000} s: ${why}`);
  return sleep(ms);
}

export function until(
  condition: () => boolean | Promise<boolean>,
  { timeoutMs, what }: { timeoutMs: number; what: string },
): Promise<void> {
  // The deadline also applies while an asynchronous check is still waiting for an answer.
  const result = Promise.withResolvers<void>();
  let retry: NodeJS.Timeout | undefined;
  let expired = false;
  const deadline = setTimeout(() => {
    expired = true;
    clearTimeout(retry);
    result.reject(new Error(`${what} didn't happen within ${timeoutMs / 1000} s`));
  }, timeoutMs);

  async function poll() {
    try {
      if (await condition()) result.resolve();
      else if (!expired) retry = setTimeout(poll, 100);
    } catch (error) {
      result.reject(error);
    }
  }
  void poll();
  return result.promise.finally(() => clearTimeout(deadline));
}
