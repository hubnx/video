/**
 * Where a short's 9:16 window sits across a landscape picture at each moment: its centre follows the speaker as a
 * camera operator would (docs/design/1.1-shorts.md › Camera path). The window doesn't move while the face stays in its
 * middle third. When the face leaves that, the window moves to centre it again, along a critically damped spring: no
 * overshoot, settled in about 0.6 s. A camera chasing every head movement is the first complaint about other apps'
 * auto-reframe. Each stretch of the edit starts with the window already on the speaker, as a new shot does, so a cut
 * never shows a pan catching up. With no speaker seen (turned to a slide, looking down), the window holds where the
 * speaker last was, as an operator would, rather than drifting to the middle and back (gate 3, 2026-11-29); a clip with
 * no face at all stays in the middle. A stretch whose frame the person placed by hand (shorts/placements.ts) holds still
 * where they put it. Pure; derived again from the faces whenever the edit changes, as it costs a few milliseconds for
 * an hour.
 */
import { FACE_STEP_SECONDS } from "../shared/faces.ts";
import type { SpeakerPoint } from "./track.ts";

/** The path's own step: a frame at 30 a second, joined straight between, which no eye tells from smooth at these speeds. */
export const CAMERA_STEP_SECONDS = 1 / 30;

/** The spring's rate (ω): a critically damped spring is within 2% of where it's going after about 5.8 / ω seconds. */
const SETTLE_RATE = 10;

/** The window's centre across the picture (a fraction of its width) through each kept stretch of the clip. */
export interface CameraPath {
  stretches: { from: number; to: number; centres: Float32Array }[]; // seconds of the clip, in order
}

/** The path through `stretches` (the edit's kept stretches, seconds of the clip, in order), for a window `width` of the
 * picture's width wide. A stretch with `placed` (a centre across the picture) was placed by hand and doesn't move. */
export function cameraPath(track: readonly (SpeakerPoint | null)[], stretches: readonly { from: number; to: number; placed?: number }[],
  width: number): CameraPath {
  const lowest = width / 2;
  const highest = 1 - width / 2;
  const inside = (centre: number) => Math.min(Math.max(centre, lowest), highest);
  const indexAt = (seconds: number) => Math.max(0, Math.min(track.length - 1, Math.floor(seconds / FACE_STEP_SECONDS + 1e-6)));
  const speakerAt = (seconds: number) => track[indexAt(seconds)] ?? null;
  // Where the speaker was last seen at or before each sample, else first seen after it: where a stretch starts when its
  // first moment has no face. Worked out once, so a long edit's many stretches cost one pass.
  const known = new Float32Array(track.length).fill(Number.NaN);
  let last = Number.NaN;
  for (let index = 0; index < track.length; index++) known[index] = last = track[index]?.x ?? last;
  let next = Number.NaN;
  for (let index = track.length - 1; index >= 0; index--) {
    if (track[index]) next = track[index]!.x;
    else if (Number.isNaN(known[index]!)) known[index] = next;
  }
  const knownAt = (seconds: number) => (track.length ? known[indexAt(seconds)]! : Number.NaN);
  const decay = Math.exp(-SETTLE_RATE * CAMERA_STEP_SECONDS);
  return {
    stretches: stretches.map(({ from, to, placed }) => {
      const steps = Math.max(1, Math.ceil((to - from) / CAMERA_STEP_SECONDS) + 1);
      const centres = new Float32Array(steps);
      if (placed !== undefined) return { from, to, centres: centres.fill(inside(placed)) };
      const first = knownAt(from);
      let at = inside(Number.isNaN(first) ? 0.5 : first);
      let speed = 0;
      let goal = at;
      for (let step = 0; step < steps; step++) {
        centres[step] = at;
        const speaker = speakerAt(from + step * CAMERA_STEP_SECONDS);
        if (speaker && Math.abs(speaker.x - at) > width / 6) goal = inside(speaker.x); // no speaker: the goal holds
        // One step of the critically damped spring, solved exactly, so the step's size never makes it ring.
        const offset = at - goal;
        const pull = speed + SETTLE_RATE * offset;
        at = goal + (offset + pull * CAMERA_STEP_SECONDS) * decay;
        speed = (speed - SETTLE_RATE * pull * CAMERA_STEP_SECONDS) * decay;
      }
      return { from, to, centres };
    }),
  };
}

/** The window's centre at `seconds` of the clip; a moment outside every stretch (taken out) takes the nearest one's. */
export function cameraAt(path: CameraPath, seconds: number): number {
  const { stretches } = path;
  if (!stretches.length) return 0.5;
  let low = 0;
  let high = stretches.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (stretches[middle]!.from <= seconds) low = middle;
    else high = middle - 1;
  }
  const stretch = stretches[low]!;
  const place = Math.min(Math.max(0, (seconds - stretch.from) / CAMERA_STEP_SECONDS), stretch.centres.length - 1);
  const before = Math.floor(place);
  const after = Math.min(before + 1, stretch.centres.length - 1);
  const share = place - before;
  return stretch.centres[before]! * (1 - share) + stretch.centres[after]! * share;
}
