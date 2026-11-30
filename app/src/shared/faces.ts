/**
 * The faces and people found in a clip, a sample every quarter second (src/shorts/find-faces.ts), kept with the clip so
 * they're found once (electron/main.ts › saveFaces). Pure: shared by the window, which finds them, and the main process,
 * which stores them. Sample `i` is the frame showing at `i * FACE_STEP_SECONDS` of the clip, as the sound map's levels
 * are indexed by their own step.
 */

/** Four samples a second: a head turns in about a quarter second, and an hour's clip is 14,400 samples. */
export const FACE_STEP_SECONDS = 0.25;

/** People are looked for once a second, and only where no face is (docs/design/1.1-shorts.md › Next, 2: the person
 * detector costs about 15 times the face detector a frame). */
export const PERSON_EVERY_SAMPLES = 4;

/** Which detectors found them: a stored file from others is found again rather than mixed with them. */
export const SPEAKER_FINDERS = "blaze-face-short-range-1+efficientdet-lite0-int8-1";

/** A box around a face or a person, as fractions of the upright picture (0 to 1, from the top-left corner), as shown. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ClipFaces {
  detector: typeof SPEAKER_FINDERS;
  /** The faces in each sample's frame, in sample order; an empty list where none was found. */
  samples: Box[][];
  /** The people in each sample's frame, as long as `samples`: empty where none was found, and where none was looked for
   * (a face was found there, or it isn't one of the samples a second that people are looked for in). */
  people: Box[][];
}

/** A stored file, checked before it's trusted: null for one that isn't faces and people from these detectors. */
export function facesFrom(saved: unknown): ClipFaces | null {
  const faces = saved as Partial<ClipFaces> | null;
  if (typeof faces !== "object" || faces === null || faces.detector !== SPEAKER_FINDERS || !Array.isArray(faces.samples)
    || !Array.isArray(faces.people) || faces.people.length !== faces.samples.length) return null;
  const isBox = (box: unknown) => typeof box === "object" && box !== null
    && (["x", "y", "width", "height"] as const).every((key) => Number.isFinite((box as Record<string, unknown>)[key]));
  const boxes = (lists: unknown[]) => lists.every((list) => Array.isArray(list) && list.every(isBox));
  return boxes(faces.samples) && boxes(faces.people) ? (faces as ClipFaces) : null;
}
