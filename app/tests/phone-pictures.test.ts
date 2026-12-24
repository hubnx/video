import { expect, it, vi } from "vitest";
import { pictureQueue } from "../phone/pictures.ts";
import { flicksOf, secondsOf } from "../src/shared/time.ts";

const bitmap = () => ({ close: vi.fn() }) as unknown as ImageBitmap;

it("drops the oldest past 40 waiting, tries the newest first, and keeps going after a bad frame", async () => {
  const seen: number[] = [];
  const strip = pictureQueue({
    key: async time => secondsOf(time),
    async decode(key) {
      seen.push(key);
      if (key === 42) throw new Error("decode");
      return bitmap();
    },
    dispose() {},
  });
  const answers = await Promise.all(Array.from({ length: 43 }, (_, i) => strip.at(flicksOf(i))));
  expect(answers[1]).toBeNull();
  expect(answers[2]).toBeNull();
  expect(answers[42]).toBeNull();
  expect(answers[41]).toBeTruthy();
  expect(seen).toEqual([0, ...Array.from({ length: 40 }, (_, i) => 42 - i)]);
  strip.close();
});

it("shares a key picture, evicts it at 121 and closes even a late answer", async () => {
  const late = Promise.withResolvers<ImageBitmap>();
  const started = Promise.withResolvers<void>();
  const strip = pictureQueue({
    key: async time => Math.floor(secondsOf(time)),
    async decode(key) {
      if (key < 121) return bitmap();
      started.resolve();
      return late.promise;
    },
    dispose() {},
  });
  const first = await strip.at(flicksOf(0));
  expect(await strip.at(flicksOf(0.9))).toBe(first);
  for (let i = 1; i <= 119; i++) await strip.at(flicksOf(i));
  expect(first?.close).not.toHaveBeenCalled();
  const last = await strip.at(flicksOf(120));
  expect(first?.close).toHaveBeenCalledOnce();
  const waiting = [strip.at(flicksOf(121)), strip.at(flicksOf(122))];
  await started.promise;
  strip.close();
  expect(await Promise.all(waiting)).toEqual([null, null]);
  expect(last?.close).toHaveBeenCalledOnce();
  const frame = bitmap();
  late.resolve(frame);
  await vi.waitFor(() => expect(frame.close).toHaveBeenCalledOnce(), { timeout: 10_000 });
});
