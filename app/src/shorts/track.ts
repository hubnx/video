/**
 * The speaker through a clip, from the faces found in each sample, and the people where no face is (shared/faces.ts).
 * One speaker is the case, and the largest face is the nearest. Once followed, a face is kept while a face overlaps
 * where it was, so two people of about the same size never swap places in the frame. Lost for under two seconds (a
 * turned head, a hand over the face), it's held where it was last seen. With no face followed or held, a person found
 * within half a second stands in (a speaker small on a stage, or turned to a board; docs/design/1.1-shorts.md › Next):
 * whoever is nearest where the speaker last was, among the people at least half as tall as the tallest, so the audience's
 * heads along the bottom of a stage shot never take the frame. Otherwise there's no speaker until one is found again.
 * Pure: the tests check every rule.
 */
import { FACE_STEP_SECONDS, type Box } from "../shared/faces.ts";

/** How long a lost face is held where it was last seen. */
export const HOLD_SECONDS = 2;

/** How far from a sample a person found counts for it: people are looked for once a second (PERSON_EVERY_SAMPLES). */
const PERSON_REACH_SAMPLES = 2;

/** How much a face must overlap the one followed, as intersection over union, to be the same person a sample later:
 * a head moving at walking pace still overlaps itself by more than half from one quarter second to the next. */
const SAME_FACE_OVERLAP = 0.2;

/** The speaker's face at a sample: its centre and height, as fractions of the upright picture. `found` says how: a face
 * seen there, a lost face held where it was, or a person where no face is (the head guessed at the top of their box).
 * Only a face seen is punched in on (smooth-cuts.ts); every kind moves the frame. */
export interface SpeakerPoint {
  x: number;
  y: number;
  height: number;
  found: "face" | "held" | "person";
}

/** One point per sample: the speaker there, or null where there's no speaker. `people` is as long as `samples`
 * (shared/faces.ts › ClipFaces). */
export function speakerTrack(samples: readonly (readonly Box[])[], people: readonly (readonly Box[])[]): (SpeakerPoint | null)[] {
  const track: (SpeakerPoint | null)[] = [];
  let followed: Box | null = null;
  let lastSeen = 0;
  let lastX: number | null = null;
  for (const [index, faces] of samples.entries()) {
    const held = followed !== null && (index - lastSeen) * FACE_STEP_SECONDS < HOLD_SECONDS;
    let next: Box | null = followed ? closest(faces, followed) : null;
    // A new face is taken up only when nobody is followed or held: a stranger walking past never takes the frame.
    if (!next && !held) next = largest(faces);
    let point: SpeakerPoint | null;
    if (next) {
      followed = next;
      lastSeen = index;
      point = faceAt(next, "face");
    } else if (held && followed) {
      point = faceAt(followed, "held");
    } else {
      followed = null;
      point = personNear(people, index, lastX);
    }
    if (point) lastX = point.x;
    track.push(point);
  }
  return track;
}

function faceAt(box: Box, found: "face" | "held"): SpeakerPoint {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, height: box.height, found };
}

/** The people who could be the speaker: at least half as tall as the tallest, so the audience's heads along the bottom
 * of a stage shot are left out. */
export function likelySpeakers(people: readonly Box[]): Box[] {
  const tallest = Math.max(...people.map((box) => box.height));
  return people.filter((box) => box.height >= tallest / 2);
}

/** The person standing in for the speaker at sample `index`, from the nearest sample within reach that found anyone. */
function personNear(people: readonly (readonly Box[])[], index: number, lastX: number | null): SpeakerPoint | null {
  for (let distance = 0; distance <= PERSON_REACH_SAMPLES; distance++) {
    for (const at of distance ? [index - distance, index + distance] : [index]) {
      const found = people[at];
      if (!found?.length) continue;
      const likely = likelySpeakers(found);
      const centre = (box: Box) => box.x + box.width / 2;
      const chosen = lastX === null
        ? likely.reduce((one, other) => (other.height > one.height ? other : one))
        : likely.reduce((one, other) => (Math.abs(centre(other) - lastX) < Math.abs(centre(one) - lastX) ? other : one));
      // A body is about seven heads tall, the head at its top.
      return { x: centre(chosen), y: chosen.y + chosen.height / 14, height: chosen.height / 7, found: "person" };
    }
  }
  return null;
}

function largest(faces: readonly Box[]): Box | null {
  let found: Box | null = null;
  for (const face of faces) if (!found || face.width * face.height > found.width * found.height) found = face;
  return found;
}

/** The face that overlaps `followed` most, if it overlaps enough to be the same person. */
function closest(faces: readonly Box[], followed: Box): Box | null {
  let found: Box | null = null;
  let most = SAME_FACE_OVERLAP;
  for (const face of faces) {
    const overlap = intersectionOverUnion(face, followed);
    if (overlap > most) [found, most] = [face, overlap];
  }
  return found;
}

export function intersectionOverUnion(one: Box, other: Box): number {
  const width = Math.min(one.x + one.width, other.x + other.width) - Math.max(one.x, other.x);
  const height = Math.min(one.y + one.height, other.y + other.height) - Math.max(one.y, other.y);
  if (width <= 0 || height <= 0) return 0;
  const shared = width * height;
  return shared / (one.width * one.height + other.width * other.height - shared);
}
