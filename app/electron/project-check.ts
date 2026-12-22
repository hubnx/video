/**
 * What the window sends to be saved is checked before it's written: the window is never trusted to send a well-formed
 * project, and a malformed one saved would be a project that won't open.
 */
import { clipEnd, REMOVED_REASONS, TRACK_KINDS, type Choices, type Edit, type Marker,
  type Track, type TrackClip, type TrackKind, type WordFix } from "../src/shared/project.ts";

const REASONS = new Set<string>(REMOVED_REASONS);
const KINDS = new Set<string>(TRACK_KINDS);

function isTime(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isTrackClip(value: unknown, kind: TrackKind): value is TrackClip {
  if (typeof value !== "object" || value === null) return false;
  const clip = value as Partial<TrackClip>;
  if (!isNonEmptyString(clip.id)) return false;
  if (!isTime(clip.sourceIn) || !isTime(clip.sourceOut) || clip.sourceOut <= clip.sourceIn) return false;
  if (!isTime(clip.timelineStart)) return false;
  if (kind === "text") return clip.clipId === undefined;
  return isNonEmptyString(clip.clipId);
}

function isTrack(value: unknown): value is Track {
  if (typeof value !== "object" || value === null) return false;
  const track = value as Partial<Track>;
  if (!isNonEmptyString(track.id) || typeof track.kind !== "string" || !KINDS.has(track.kind)) return false;
  if (typeof track.name !== "string" || typeof track.muted !== "boolean" || typeof track.locked !== "boolean") return false;
  if (!Array.isArray(track.clips)) return false;
  const kind = track.kind as TrackKind;
  for (let index = 0; index < track.clips.length; index++) {
    if (!Object.hasOwn(track.clips, index)) return false;
    const clip = track.clips[index];
    if (!isTrackClip(clip, kind)) return false;
    if (index > 0 && clipEnd(track.clips[index - 1]!) > clip.timelineStart) return false;
  }
  return true;
}

function isWordFix(value: unknown): value is WordFix {
  const fix = value as Partial<WordFix> | null;
  return typeof fix === "object" && fix !== null && isTime(fix.start) && isNonEmptyString(fix.heard)
    && isNonEmptyString(fix.text) && fix.text === fix.text.trim();
}

function isMarker(value: unknown): value is Marker {
  const marker = value as Partial<Marker> | null;
  return typeof marker === "object" && marker !== null && isNonEmptyString(marker.id) && isTime(marker.at) && typeof marker.name === "string";
}

/** Loops every index rather than `.every`, which skips holes in a sparse array (kept by structured clone and saved as `null`). */
function isListOf(value: unknown, valid: (item: unknown) => boolean): boolean {
  if (!Array.isArray(value)) return false;
  for (let index = 0; index < value.length; index++) {
    if (!Object.hasOwn(value, index) || !valid(value[index])) return false;
  }
  return true;
}

export function isMarkerList(value: unknown): value is Marker[] {
  const ids = new Set<string>();
  let previousTime = 0;
  return isListOf(value, (marker) => {
    if (!isMarker(marker) || marker.at < previousTime || ids.has(marker.id)) return false;
    ids.add(marker.id);
    previousTime = marker.at;
    return true;
  });
}

export function isEdit(value: unknown): value is Edit {
  const edit = value as Partial<Edit> | null;
  return typeof edit === "object" && edit !== null && Array.isArray(edit.removed) && Array.isArray(edit.splits)
    && edit.removed.every((stretch) => isTime(stretch?.start) && isTime(stretch?.end) && stretch.start < stretch.end && REASONS.has(stretch.reason))
    && edit.splits.every(isTime)
    && Array.isArray(edit.zoomChanges) && edit.zoomChanges.every((change) => isTime(change?.at)
      && (change.kind === "removed" || (change.kind === "shortened" && isTime(change.start) && isTime(change.end) && change.start < change.end)))
    && Array.isArray(edit.framePlacements) && edit.framePlacements.every((placed) => isTime(placed?.from) && isTime(placed.to)
      && placed.from < placed.to && typeof placed.centre === "number" && placed.centre >= 0 && placed.centre <= 1)
    && isListOf(edit.tracks, isTrack) && isListOf(edit.wordFixes, isWordFix)
    && isMarkerList(edit.markers)
    && (edit.inOut === null || (isTime(edit.inOut?.in) && isTime(edit.inOut.out) && edit.inOut.in < edit.inOut.out));
}

export function isChoices(value: unknown): value is Choices {
  const choices = value as Partial<Choices> | null;
  return typeof choices === "object" && choices !== null
    && ["tight", "natural", "relaxed"].includes(choices.spacing as string)
    && ["subtitles", "wordByWord"].includes(choices.captionStyle as string)
    && typeof choices.hideFillersInCaptions === "boolean"
    && typeof choices.cleanVoice === "boolean"
    && typeof choices.shorts === "boolean"
    && typeof choices.smoothCuts === "boolean";
}
