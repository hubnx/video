/**
 * Smooth jump cuts in the editor (src/shorts/smooth-cuts.ts): the framing changes at every cut, however close together
 * the cuts are, and the punch-ins come from the cuts alone, so undo and a project opened again give the same ones.
 */
import { describe, expect, it } from "vitest";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { FACE_STEP_SECONDS } from "../src/shared/faces.ts";
import type { Segment } from "../src/shared/project.ts";
import { flicksOf } from "../src/shared/time.ts";
import { punchIns } from "../src/shorts/smooth-cuts.ts";
import type { SpeakerPoint } from "../src/shorts/track.ts";
import { PAUSED_TALK_FACES, PAUSED_TALK_SECONDS, pausedTalkWords, smoothCutsEditor, soundOf } from "./editor-fixtures.ts";

describe("smooth jump cuts", () => {
  it.each([1.5, 3, 6, 12])("change the framing at every cut of a talk cut into pieces of %s seconds", (length) => {
    const parts: Segment[] = Array.from({ length: 20 }, (_, index) => {
      const from = index * (length + 0.7);
      return { clipId: "c", from: flicksOf(from), to: flicksOf(from + length) };
    });
    const face: SpeakerPoint = { x: 0.6, y: 0.35, height: 0.2, found: "face" };
    const track = Array.from({ length: Math.ceil((20 * (length + 0.7)) / FACE_STEP_SECONDS) + 1 }, () => face);
    const zoomed = new Set(punchIns(parts, track, []).map((zoom) => zoom.at));
    const framing = parts.map((part) => zoomed.has(part.from));
    expect(framing.slice(1).every((each, index) => each !== framing[index])).toBe(true);
  });

  it("are the same again after a spacing change is undone", () => {
    const made = smoothCutsEditor();
    const before = [...made.zooms];
    expect(before).toHaveLength(2);
    made.setSpacing("relaxed");
    expect(made.zooms[0]!.start).toBeLessThan(before[0]!.start);
    made.undo();
    expect(made.zooms).toEqual(before);
  });

  it("are the same in a project opened again, before and after its sound map arrives", () => {
    const original = smoothCutsEditor();
    const reopened = new ClipEditor("c", flicksOf(PAUSED_TALK_SECONDS), { edit: original.edit, choices: original.choices });
    expect(reopened.followsSpeaker).toBe(true); // so an export waits for the faces, though it isn't a short
    reopened.setFaces(PAUSED_TALK_FACES); // faces kept from before arrive first
    expect(reopened.zooms).toEqual(original.zooms);
    const words = pausedTalkWords();
    reopened.setHeard(words, null);
    expect(reopened.zooms).toEqual(original.zooms);
    reopened.setHeard(words, soundOf(words, PAUSED_TALK_SECONDS));
    expect(reopened.zooms).toEqual(original.zooms);
  });
});
