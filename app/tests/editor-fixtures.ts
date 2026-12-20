/**
 * Shared ClipEditor fixtures for transcript, word-cut and smooth-cut tests: one sound map builder, one talk with three
 * long pauses, and one face track so tests never drift apart on quiet loudness or timing.
 */
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { FACE_STEP_SECONDS, SPEAKER_FINDERS, type Box, type ClipFaces } from "../src/shared/faces.ts";
import { flicksOf } from "../src/shared/time.ts";
import type { Word } from "../src/shared/transcript.ts";
import { soundOf, word } from "./helpers/sound.ts";

export { soundOf, word };

export const PAUSED_TALK_SECONDS = 40;
/** Three long pauses in a 40-second talk, so Clean up makes four pieces. */
const PAUSED_TALK_QUIET: [number, number][] = [[8, 11], [18, 21], [28, 31]];

export function editorOf(words: Word[], length: number, dips: number[] = []): ClipEditor {
  const made = new ClipEditor("c", flicksOf(length), null);
  made.setHeard(words, soundOf(words, length, dips));
  return made;
}

/** Words through each stretch of a 40-second talk with three long pauses. */
export function pausedTalkWords(): Word[] {
  const made: Word[] = [];
  for (let at = 0.5; at + 0.3 <= PAUSED_TALK_SECONDS; at += 0.4) {
    if (!PAUSED_TALK_QUIET.some(([from, to]) => at + 0.3 > from && at < to)) made.push(word("so", at, at + 0.3));
  }
  return made;
}

/** A face seen through the whole 40-second talk. */
export const PAUSED_TALK_FACES: ClipFaces = {
  detector: SPEAKER_FINDERS,
  samples: Array.from({ length: PAUSED_TALK_SECONDS / FACE_STEP_SECONDS + 1 }, (): Box[] => [{ x: 0.55, y: 0.25, width: 0.1, height: 0.15 }]),
  people: Array.from({ length: PAUSED_TALK_SECONDS / FACE_STEP_SECONDS + 1 }, (): Box[] => []),
};

/** The 40-second paused talk with faces found, Smooth jump cuts on, and Clean up already run. */
export function smoothCutsEditor(): ClipEditor {
  const made = editorOf(pausedTalkWords(), PAUSED_TALK_SECONDS);
  made.setFaces(PAUSED_TALK_FACES);
  made.setSmoothCuts(true);
  made.cutSilences();
  return made;
}

/** The first word wholly inside a stretch of the clip. */
export const wordIn = (made: ClipEditor, from: number, to: number): number =>
  made.words.findIndex((each) => each.start >= flicksOf(from) && each.end <= flicksOf(to));
