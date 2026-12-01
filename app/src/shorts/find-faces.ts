/**
 * The faces through a clip, and the people where no face is, found in the window in the background once its captions
 * are made: a frame every quarter second, decoded by the computer's own decoder and handed over upright and 320 px wide
 * by Mediabunny, then looked over by the face detector (finders.ts), a few milliseconds a frame; once a second where it
 * found no face, by the person detector too.
 */
import { ALL_FORMATS, CanvasSink, Input, UrlSource } from "mediabunny";
import { SPEAKER_FINDERS, FACE_STEP_SECONDS, PERSON_EVERY_SAMPLES, type ClipFaces, type Box } from "../shared/faces.ts";
import { logProblem } from "../problems.ts";
import { FaceFinder, PersonFinder } from "./finders.ts";

/** Wide enough for a face a tenth of the picture's height (BlazeFace looks at 128 × 128), small enough to be quick. */
const WIDTH = 320;

/** What a search found: every sample's faces and people, and whether the person finder failed part way, in which case
 * the faces still count (a talk to camera frames as 1.1 did) but aren't kept, so the next opening looks again. */
export interface FoundFaces {
  faces: ClipFaces;
  peopleMissed: boolean;
}

/** Every sample's faces in the clip at `address`, `durationSeconds` long; `progress` hears how far it's got. */
export async function findFaces(address: string, durationSeconds: number, progress: (fraction: number) => void, signal: AbortSignal): Promise<FoundFaces> {
  const input = new Input({ source: new UrlSource(address), formats: ALL_FORMATS });
  let faceFinder: FaceFinder | null = null;
  // Opened inside a closure below, which TypeScript's narrowing can't see: declared so `finally` still closes it.
  let personFinder = null as PersonFinder | null;
  let peopleMissed = false;
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error("FACES_NO_PICTURE");
    const height = Math.max(2, Math.round((WIDTH * track.displayHeight) / track.displayWidth));
    // Unflipped, as the compositor draws it (it turns a frame but never mirrors it), so a face is found where it's shown.
    const sink = new CanvasSink(track, { width: WIDTH, height, fit: "fill", flip: false });
    faceFinder = await FaceFinder.open();
    const count = Math.floor(durationSeconds / FACE_STEP_SECONDS) + 1;
    // A hair past each moment, as frames.ts › at: a frame's own start never lands on the frame before it.
    const moments = Array.from({ length: count }, (_, index) => index * FACE_STEP_SECONDS + 1e-6);
    // The person finder opens at the first sample that needs it (a talk to camera never loads the larger model). If it
    // fails, the search goes on with faces alone rather than failing (gate 3's review, 2026-12-01).
    const peopleIn = async (canvas: TexImageSource): Promise<Box[]> => {
      try {
        personFinder ??= await PersonFinder.open();
        return personFinder.find(canvas, WIDTH, height).map(rounded);
      } catch (error) {
        logProblem("person_finder_failed", error);
        peopleMissed = true;
        return [];
      }
    };
    const samples: Box[][] = [];
    const people: Box[][] = [];
    for await (const shown of sink.canvasesAtTimestamps(moments)) {
      if (signal.aborted) throw new Error("FACES_CANCELLED");
      const faces = shown ? faceFinder.find(shown.canvas, WIDTH, height).map(rounded) : [];
      const asksForPeople = shown && !peopleMissed && !faces.length && samples.length % PERSON_EVERY_SAMPLES === 0;
      people.push(asksForPeople ? await peopleIn(shown.canvas) : []);
      samples.push(faces);
      progress(samples.length / count);
      // A turn for the rest of the window every few frames: playing and editing never wait on the faces.
      if (samples.length % 8 === 0) await nextTurn();
    }
    return { faces: { detector: SPEAKER_FINDERS, samples, people }, peopleMissed };
  } finally {
    faceFinder?.close();
    personFinder?.close();
    input.dispose();
  }
}

/** Four places: a ten-thousandth of the picture is under a pixel at 4K, and an hour's faces stay about a megabyte. */
function rounded(box: Box): Box {
  const round = (value: number) => Math.round(value * 10_000) / 10_000;
  return { x: round(box.x), y: round(box.y), width: round(box.width), height: round(box.height) };
}

/** Waits for the window's other work, by a message rather than a timer: Chromium slows timers to once a second in a
 * window it thinks hidden, as a check's is (preview/player.ts). */
function nextTurn(): Promise<void> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => resolve();
    channel.port2.postMessage(null);
  });
}
