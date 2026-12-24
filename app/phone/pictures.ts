/** The small pictures along the strip. */
import { EncodedPacketSink, VideoSampleSink, type InputVideoTrack } from "mediabunny";
import { secondsOf, type Flicks } from "../src/shared/time.ts";
import { filmInput, type Film } from "./film.ts";

export interface Pictures {
  /** The film's picture at about `time`: its last key frame before it, which one decode gives and a strip can't tell apart.
   * Null when it can't be had. The newest question is answered first, one at a time. */
  at(time: Flicks): Promise<ImageBitmap | null>;
  close(): void;
}

/** Pictures `height` pixels high, in the film's own shape. */
export function picturesOf(film: Film, height: number): Pictures {
  const input = filmInput(film.file);
  let track: InputVideoTrack | null = null;
  return pictureQueue({
    async key(time) {
      track ??= await input.getPrimaryVideoTrack();
      if (!track) return null;
      const packets = new EncodedPacketSink(track);
      const packet = await packets.getKeyPacket(secondsOf(time), { verifyKeyPackets: true })
        ?? await packets.getFirstPacket(); // a phone's picture often starts a little after its sound
      return packet?.timestamp ?? null;
    },
    async decode(key) {
      const sample = await new VideoSampleSink(track!).getSample(key);
      if (!sample) return null;
      try {
        const canvas = new OffscreenCanvas(Math.round(height * film.width / film.height), height);
        sample.draw(canvas.getContext("2d")!, 0, 0, canvas.width, height);
        return canvas.transferToImageBitmap();
      } finally {
        sample.close();
      }
    },
    dispose: () => input.dispose(),
  });
}

export function pictureQueue(reader: {
  key(time: Flicks): Promise<number | null>;
  decode(key: number): Promise<ImageBitmap | null>;
  dispose(): void;
}): Pictures {
  const cache = new Map<number, ImageBitmap>();
  type Request = { time: Flicks; answer(bitmap: ImageBitmap | null): void };
  const waiting: Request[] = [];
  let active: Request | undefined;
  let closed = false;

  async function picture(time: Flicks) {
    const key = await reader.key(time);
    if (key === null || closed) return null;
    let bitmap = cache.get(key);
    if (bitmap) {
      cache.delete(key);
    } else {
      const decoded = await reader.decode(key);
      if (!decoded || closed) {
        decoded?.close();
        return null;
      }
      bitmap = decoded;
    }
    cache.set(key, bitmap);
    if (cache.size > 120) {
      const oldest = cache.keys().next().value!;
      cache.get(oldest)!.close();
      cache.delete(oldest);
    }
    return bitmap;
  }

  async function run() {
    while ((active = waiting.pop())) {
      active.answer(await picture(active.time).catch(() => null));
    }
  }

  return {
    at(time) {
      if (closed) return Promise.resolve(null);
      return new Promise((answer) => {
        waiting.push({ time, answer });
        if (waiting.length > 40) waiting.shift()!.answer(null);
        if (!active) void run();
      });
    },
    close() {
      if (closed) return;
      closed = true;
      active?.answer(null);
      for (const request of waiting) request.answer(null);
      waiting.length = 0;
      for (const bitmap of cache.values()) bitmap.close();
      cache.clear();
      reader.dispose();
    },
  };
}
