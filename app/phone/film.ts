/**
 * A video the person chose on their phone, read from the file where it is: nothing is uploaded, and the whole of it is
 * never in memory. What the editor has to know before the first cut (docs/design/phone-1.0.md › The engine).
 */
import { ALL_FORMATS, BlobSource, Input } from "mediabunny";
import { steadyRate } from "../src/shared/frame-rate.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

export interface Film {
  readonly file: File;
  /** The picture's length. Sound that runs past it isn't kept. */
  readonly length: Flicks;
  /** The picture as it's seen: upright, in square pixels. */
  readonly width: number;
  readonly height: number;
  /** The steady rate it's saved at (src/shared/frame-rate.ts), whatever the camera's own varied between. */
  readonly frameRate: number;
  /** "unreadable" is sound this device can't decode: the person hears of it before they save. */
  readonly sound: "some" | "none" | "unreadable";
}

/** Why a file can't be opened, for words.ts to say. */
export type Refusal = "notAVideo" | "cannotPlay" | "tooLarge";

export class FilmRefused extends Error {
  readonly refusal: Refusal;

  constructor(refusal: Refusal, cause?: unknown) {
    super(`FILM_REFUSED: ${refusal}`, { cause });
    this.refusal = refusal;
  }
}

export function filmInput(file: File) {
  return new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
}

export async function filmAudio(input: Input) {
  const tracks = await input.getAudioTracks();
  for (const track of tracks) {
    if (await track.canDecode()) return { track, sound: "some" } as const;
  }
  return { track: null, sound: tracks.length ? "unreadable" : "none" } as const;
}

export function filmRate(average: number): number {
  // Divide before snapping: 119.88 would otherwise snap to 120 and lose its fractional rate. A phone's 60 often averages a
  // little more (60.05) and must not become 30, so it has the 2% that steadyRate allows.
  const divisor = Math.max(1, Math.ceil(average / 60 - 0.02));
  return steadyRate(average / divisor).value;
}

/** More than 1080p, which every device this app runs on can play, whichever way the film is turned. 1080p is often coded 1088 high. */
const larger = (width: number, height: number) => Math.max(width, height) > 1920 || Math.min(width, height) > 1088;

/** Reads what a file is, or throws `FilmRefused`. */
export async function openFilm(file: File): Promise<Film> {
  let input: Input | undefined;
  try {
    input = filmInput(file);
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new FilmRefused("notAVideo");
    if (!await track.canDecode()) throw new FilmRefused(larger(await track.getCodedWidth(), await track.getCodedHeight()) ? "tooLarge" : "cannotPlay");
    const length = flicksOf(await track.computeDuration());
    const width = await track.getDisplayWidth();
    const height = await track.getDisplayHeight();
    const { averagePacketRate, packetCount } = await track.computePacketStats();
    if (!packetCount) throw new FilmRefused("notAVideo");
    const { sound } = await filmAudio(input);
    return { file, length, width, height, frameRate: filmRate(averagePacketRate), sound };
  } catch (error) {
    if (error instanceof FilmRefused) throw error;
    throw new FilmRefused("notAVideo", error);
  } finally {
    input?.dispose();
  }
}
