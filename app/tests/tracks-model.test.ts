/**
 * Project format 5 (tracks-model): tracks on `Edit`, pure track/segment helpers, step-by-step migration from versions
 * 1–4 without losing work, save/open round-trips, ClipEditor keeping the primary video track in step, and IPC save
 * validation (`electron/project-check.ts`).
 */
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isEdit } from "../electron/project-check.ts";
import { openProject, saveProject } from "../electron/project-file.ts";
import { ClipEditor } from "../src/edit/clip-editor.ts";
import { emptyEdit, joinedSegments, segments, timelineLength } from "../src/edit/timeline.ts";
import {
  clipDuration,
  clipEnd,
  DEFAULT_CHOICES,
  migrate,
  PROJECT_FORMAT,
  PROJECT_VERSION,
  segmentsFromTracks,
  TRACK_KINDS,
  tracksFromSegments,
  tracksLength,
  type Edit,
  type FramePlacement,
  type Project,
  type ProjectClip,
  type Removed,
  type Track,
  type TrackClip,
  type ZoomChange,
} from "../src/shared/project.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

const s = flicksOf;

function sampleClip(durationSeconds = 30, id = "clip-1"): ProjectClip {
  return {
    id,
    path: "/videos/talk.mp4",
    name: "talk.mp4",
    facts: {
      durationSeconds,
      container: "mov,mp4,m4a,3gp,3g2,mj2",
      video: { codec: "h264", width: 1920, height: 1080, pixelAspect: 1, rotation: 0, frameRate: 30, variableFrameRate: false, bitDepth: 8, dynamic: "sdr" },
      audio: { codec: "aac", sampleRate: 48_000, channels: 2 },
    },
  };
}

describe("track helpers", () => {
  it("computes clip duration, clip end, and total length across tracks with gaps", () => {
    const videoClip: TrackClip = { id: "v1-0", clipId: "c1", sourceIn: s(2), sourceOut: s(7), timelineStart: s(1) };
    const audioClip: TrackClip = { id: "a1-0", clipId: "c2", sourceIn: s(0), sourceOut: s(4), timelineStart: s(10) };
    const textClip: TrackClip = { id: "t1-0", sourceIn: s(0), sourceOut: s(3), timelineStart: s(12) };
    expect(clipDuration(videoClip)).toBe(s(5));
    expect(clipEnd(videoClip)).toBe(s(6));
    expect(clipEnd(audioClip)).toBe(s(14));
    expect(clipEnd(textClip)).toBe(s(15));
    const tracks: Track[] = [
      { id: "v1", kind: "video", name: "V1", muted: false, locked: false, clips: [videoClip] },
      { id: "a1", kind: "audio", name: "A1", muted: false, locked: false, clips: [audioClip] },
      { id: "t1", kind: "text", name: "T1", muted: false, locked: false, clips: [textClip] },
    ];
    expect(tracksLength(tracks)).toBe(s(15));
    expect(tracksLength([])).toBe(0);
    expect(tracksLength(tracksFromSegments([]))).toBe(0);
  });

  it("converts segments to one contiguous primary video track and back", () => {
    const parts = [
      { clipId: "c1", from: s(0), to: s(4) },
      { clipId: "c1", from: s(6), to: s(11) },
      { clipId: "c1", from: s(11), to: s(15) },
    ];
    const tracks = tracksFromSegments(parts);
    expect(tracks).toEqual([
      {
        id: "v1",
        kind: "video",
        name: "V1",
        muted: false,
        locked: false,
        clips: [
          { id: "v1-0", clipId: "c1", sourceIn: s(0), sourceOut: s(4), timelineStart: s(0) },
          { id: "v1-1", clipId: "c1", sourceIn: s(6), sourceOut: s(11), timelineStart: s(4) },
          { id: "v1-2", clipId: "c1", sourceIn: s(11), sourceOut: s(15), timelineStart: s(9) },
        ],
      },
    ]);
    expect(segmentsFromTracks(tracks)).toEqual(parts);
    expect(tracksLength(tracks)).toBe(timelineLength(parts));
  });

  it("reads segments only from the first video track and returns empty when none exists", () => {
    const audioOnly: Track[] = [
      { id: "a1", kind: "audio", name: "A1", muted: false, locked: false, clips: [{ id: "a1-0", clipId: "c1", sourceIn: s(0), sourceOut: s(5), timelineStart: s(0) }] },
    ];
    expect(segmentsFromTracks(audioOnly)).toEqual([]);
    const multiVideo: Track[] = [
      ...audioOnly,
      { id: "v1", kind: "video", name: "V1", muted: false, locked: false, clips: [{ id: "v1-0", clipId: "c1", sourceIn: s(1), sourceOut: s(4), timelineStart: s(0) }] },
      { id: "v2", kind: "video", name: "V2", muted: false, locked: false, clips: [{ id: "v2-0", clipId: "c2", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) }] },
    ];
    expect(segmentsFromTracks(multiVideo)).toEqual([{ clipId: "c1", from: s(1), to: s(4) }]);
  });
});

describe("migration from versions 1, 2, 3, and 4 to the current version", () => {
  it("opens versions 1–4 as the current version without losing clips, choices, or edit fields", () => {
    expect(PROJECT_VERSION).toBe(7);
    const clip = sampleClip(20);
    const removed: Removed[] = [{ start: s(2), end: s(4), reason: "silence" }];
    const splits: Flicks[] = [s(10)];
    const zoomChanges: ZoomChange[] = [{ at: s(4), kind: "removed" }];
    const framePlacements: FramePlacement[] = [{ from: s(4), to: s(10), centre: 0.35 }];
    const expectedTracks = tracksFromSegments(segments({ removed, splits }, clip.id, s(20)));

    const v1 = {
      format: PROJECT_FORMAT,
      version: 1,
      clips: [clip],
      edit: { removed, splits },
      choices: { spacing: "tight", captionStyle: "subtitles", hideFillersInCaptions: false, cleanVoice: true },
    };
    const fromV1 = migrate(v1);
    expect(fromV1).toEqual({
      format: PROJECT_FORMAT,
      version: PROJECT_VERSION,
      clips: [clip],
      edit: { removed, splits, zoomChanges: [], framePlacements: [], tracks: expectedTracks, wordFixes: [], markers: [], inOut: null },
      choices: { spacing: "tight", captionStyle: "subtitles", hideFillersInCaptions: false, cleanVoice: true, shorts: false, smoothCuts: false },
    });

    const v2 = {
      format: PROJECT_FORMAT,
      version: 2,
      clips: [clip],
      edit: { removed, splits, zoomChanges },
      choices: { ...DEFAULT_CHOICES, shorts: true, smoothCuts: true },
    };
    const fromV2 = migrate(v2);
    expect(fromV2).toEqual({
      format: PROJECT_FORMAT,
      version: PROJECT_VERSION,
      clips: [clip],
      edit: { removed, splits, zoomChanges, framePlacements: [], tracks: expectedTracks, wordFixes: [], markers: [], inOut: null },
      choices: v2.choices,
    });

    const v3 = {
      format: PROJECT_FORMAT,
      version: 3,
      clips: [clip],
      edit: { removed, splits, zoomChanges, framePlacements },
      choices: { ...DEFAULT_CHOICES, spacing: "relaxed" as const, shorts: true },
    };
    const fromV3 = migrate(v3);
    expect(fromV3).toEqual({
      format: PROJECT_FORMAT,
      version: PROJECT_VERSION,
      clips: [clip],
      edit: { removed, splits, zoomChanges, framePlacements, tracks: expectedTracks, wordFixes: [], markers: [], inOut: null },
      choices: v3.choices,
    });

    const v4Removed: Removed[] = [...removed, { start: s(12), end: s(14), reason: "words" }];
    const v4 = {
      format: PROJECT_FORMAT,
      version: 4,
      clips: [clip],
      edit: { removed: v4Removed, splits, zoomChanges, framePlacements },
      choices: { ...DEFAULT_CHOICES, cleanVoice: true, smoothCuts: true },
    };
    const fromV4 = migrate(v4);
    expect(fromV4).toEqual({
      format: PROJECT_FORMAT,
      version: PROJECT_VERSION,
      clips: [clip],
      edit: { removed: v4Removed, splits, zoomChanges, framePlacements, wordFixes: [], markers: [], inOut: null,
        tracks: tracksFromSegments(segments({ removed: v4Removed, splits }, clip.id, s(20))) },
      choices: v4.choices,
    });
    expect(isEdit(fromV4.edit)).toBe(true);
  });

  it("migrates a format 4 project with overlapping cuts of every reason and splits into a matching video track", () => {
    const clip = sampleClip(30, "talk-id");
    const duration = s(clip.facts.durationSeconds);
    const v4 = {
      format: PROJECT_FORMAT,
      version: 4,
      clips: [clip],
      edit: {
        removed: [
          { start: s(2), end: s(5), reason: "silence" as const },
          { start: s(4), end: s(7), reason: "words" as const },
          { start: s(12), end: s(13.5), reason: "filler" as const },
          { start: s(18), end: s(22), reason: "deleted" as const },
          { start: s(20), end: s(24), reason: "words" as const },
        ],
        splits: [s(15), s(1), s(9.5), s(3)], // unsorted, plus one inside a removed stretch
        zoomChanges: [{ at: s(7), kind: "shortened" as const, start: s(7), end: s(9) }],
        framePlacements: [{ from: s(7), to: s(12), centre: 0.6 }],
      },
      choices: { ...DEFAULT_CHOICES, shorts: true, smoothCuts: true },
    };

    const opened = migrate(v4);
    const expected = segments(v4.edit, clip.id, duration);

    expect(opened.version).toBe(PROJECT_VERSION);
    expect(opened.edit.tracks).toHaveLength(1);
    const primary = opened.edit.tracks[0]!;
    expect(primary).toMatchObject({ id: "v1", kind: "video", name: "V1", muted: false, locked: false });
    expect(primary.clips).toHaveLength(expected.length);

    let timelineCursor = 0 as Flicks;
    for (const [index, part] of expected.entries()) {
      expect(primary.clips[index]).toEqual({
        id: `v1-${index}`,
        clipId: part.clipId,
        sourceIn: part.from,
        sourceOut: part.to,
        timelineStart: timelineCursor,
      });
      timelineCursor = clipEnd(primary.clips[index]!);
    }

    expect(segmentsFromTracks(opened.edit.tracks)).toEqual(expected);
    expect(joinedSegments(segmentsFromTracks(opened.edit.tracks))).toEqual(joinedSegments(expected));
    expect(tracksLength(opened.edit.tracks)).toBe(timelineLength(expected));
    expect(isEdit(opened.edit)).toBe(true);
  });

  it("migrates a format 4 project with overlapping cuts and splits to hand-worked clip times", () => {
    const clip = sampleClip(20, "talk-id");
    const v4 = {
      format: PROJECT_FORMAT,
      version: 4,
      clips: [clip],
      edit: {
        removed: [
          { start: s(2), end: s(5), reason: "silence" as const },
          { start: s(4), end: s(7), reason: "words" as const },
          { start: s(13), end: s(16), reason: "deleted" as const },
        ],
        // Unsorted: inside a cut (3 s), on cut edges (7 s and 13 s), and in kept footage (10 s).
        splits: [s(10), s(3), s(7), s(13)],
        zoomChanges: [],
        framePlacements: [],
      },
      choices: DEFAULT_CHOICES,
    };

    const opened = migrate(v4);
    expect(opened.version).toBe(PROJECT_VERSION);
    expect(opened.edit.tracks).toEqual([
      {
        id: "v1",
        kind: "video",
        name: "V1",
        muted: false,
        locked: false,
        clips: [
          { id: "v1-0", clipId: "talk-id", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) },
          { id: "v1-1", clipId: "talk-id", sourceIn: s(7), sourceOut: s(10), timelineStart: s(2) },
          { id: "v1-2", clipId: "talk-id", sourceIn: s(10), sourceOut: s(13), timelineStart: s(5) },
          { id: "v1-3", clipId: "talk-id", sourceIn: s(16), sourceOut: s(20), timelineStart: s(8) },
        ],
      },
    ]);
    expect(tracksLength(opened.edit.tracks)).toBe(s(12));
    expect(isEdit(opened.edit)).toBe(true);
  });

  it("migrates format 4 projects with no clips, missing durationSeconds, or zero duration to one empty video track while keeping removed and splits", () => {
    const removed: Removed[] = [{ start: s(2), end: s(4), reason: "silence" }];
    const splits: Flicks[] = [s(8)];
    const empty = { format: PROJECT_FORMAT, version: 4, clips: [], edit: { removed: [], splits: [], zoomChanges: [], framePlacements: [] }, choices: DEFAULT_CHOICES };
    expect(migrate(empty).edit.tracks).toEqual([{ id: "v1", kind: "video", name: "V1", muted: false, locked: false, clips: [] }]);

    const { durationSeconds: _omitted, ...factsWithoutDuration } = sampleClip(20).facts;
    const withoutDuration = {
      format: PROJECT_FORMAT,
      version: 4,
      clips: [{ ...sampleClip(20), facts: factsWithoutDuration }],
      edit: { removed, splits, zoomChanges: [], framePlacements: [] },
      choices: DEFAULT_CHOICES,
    };
    const openedWithoutDuration = migrate(withoutDuration);
    expect(openedWithoutDuration.edit.tracks).toEqual([{ id: "v1", kind: "video", name: "V1", muted: false, locked: false, clips: [] }]);
    expect(openedWithoutDuration.edit.removed).toEqual(removed);
    expect(openedWithoutDuration.edit.splits).toEqual(splits);
    expect(isEdit(openedWithoutDuration.edit)).toBe(true);

    const zero = { ...withoutDuration, clips: [sampleClip(0)] };
    const openedZero = migrate(zero);
    expect(openedZero.edit.tracks).toEqual([{ id: "v1", kind: "video", name: "V1", muted: false, locked: false, clips: [] }]);
    expect(openedZero.edit.removed).toEqual(removed);
    expect(openedZero.edit.splits).toEqual(splits);
    expect(isEdit(openedZero.edit)).toBe(true);
  });

  it("migrates a format 4 project with a duplicate split without producing a zero-length clip", () => {
    const clip = sampleClip(20, "dup-clip");
    const v4 = {
      format: PROJECT_FORMAT,
      version: 4,
      clips: [clip],
      edit: {
        removed: [],
        splits: [s(5), s(5)],
        zoomChanges: [],
        framePlacements: [],
      },
      choices: DEFAULT_CHOICES,
    };

    const opened = migrate(v4);
    expect(opened.edit.tracks).toEqual([
      {
        id: "v1",
        kind: "video",
        name: "V1",
        muted: false,
        locked: false,
        clips: [
          { id: "v1-0", clipId: "dup-clip", sourceIn: s(0), sourceOut: s(5), timelineStart: s(0) },
          { id: "v1-1", clipId: "dup-clip", sourceIn: s(5), sourceOut: s(20), timelineStart: s(5) },
        ],
      },
    ]);
    expect(isEdit(opened.edit)).toBe(true);
  });
});

describe("saveProject and openProject round-trips", () => {
  let folder: string;
  let file: string;

  beforeEach(async () => {
    folder = await mkdtemp(path.join(tmpdir(), "tracks-model-"));
    file = path.join(folder, "project.hubnxvideo");
  });

  afterEach(async () => {
    await rm(folder, { recursive: true, force: true });
  });

  it("round-trips a migrated format 4 project without changes", async () => {
    const clip = sampleClip(25);
    const v4 = {
      format: PROJECT_FORMAT,
      version: 4,
      clips: [clip],
      edit: {
        removed: [{ start: s(3), end: s(6), reason: "silence" as const }, { start: s(5), end: s(8), reason: "words" as const }],
        splits: [s(15)],
        zoomChanges: [{ at: s(8), kind: "removed" as const }],
        framePlacements: [{ from: s(8), to: s(15), centre: 0.4 }],
      },
      choices: DEFAULT_CHOICES,
    };
    const migrated = migrate(v4);
    await saveProject(file, migrated);
    expect(await openProject(file)).toEqual(migrated);
  });

  it("round-trips a multi-track project with video, audio, and text tracks and gaps", async () => {
    const videoClip = sampleClip(20, "vid-1");
    const audioClip = sampleClip(60, "aud-1");
    const tracks: Track[] = [
      {
        id: "v1",
        kind: "video",
        name: "V1",
        muted: false,
        locked: false,
        clips: [
          { id: "v1-0", clipId: "vid-1", sourceIn: s(0), sourceOut: s(5), timelineStart: s(0) },
          { id: "v1-1", clipId: "vid-1", sourceIn: s(8), sourceOut: s(14), timelineStart: s(7) }, // 2 s gap
        ],
      },
      {
        id: "a1",
        kind: "audio",
        name: "Music",
        muted: true,
        locked: false,
        clips: [
          { id: "a1-0", clipId: "aud-1", sourceIn: s(10), sourceOut: s(25), timelineStart: s(1) },
        ],
      },
      {
        id: "t1",
        kind: "text",
        name: "Titles",
        muted: false,
        locked: true,
        clips: [
          { id: "t1-0", sourceIn: s(0), sourceOut: s(3), timelineStart: s(0.5) },
          { id: "t1-1", sourceIn: s(0), sourceOut: s(4), timelineStart: s(9) },
        ],
      },
    ];
    const project: Project = {
      format: PROJECT_FORMAT,
      version: PROJECT_VERSION,
      clips: [videoClip, audioClip],
      edit: { ...emptyEdit(), tracks },
      choices: DEFAULT_CHOICES,
    };
    expect(isEdit(project.edit)).toBe(true);
    await saveProject(file, project);
    expect(await openProject(file)).toEqual(project);
  });

  it("refuses a project from a newer release", async () => {
    const newer = { format: PROJECT_FORMAT, version: PROJECT_VERSION + 1, clips: [], edit: emptyEdit(), choices: DEFAULT_CHOICES };
    await writeFile(file, JSON.stringify(newer));
    await expect(openProject(file)).rejects.toThrow("PROJECT_FROM_A_NEWER_RELEASE");
  });
});

describe("IPC save validation (isEdit)", () => {
  const validTrack = (kind: (typeof TRACK_KINDS)[number]): Track => kind === "text"
    ? { id: "t1", kind, name: "Titles", muted: false, locked: false, clips: [{ id: "t1-0", sourceIn: s(0), sourceOut: s(3), timelineStart: s(1) }] }
    : {
      id: `${kind[0]}1`,
      kind,
      name: kind.toUpperCase(),
      muted: false,
      locked: false,
      clips: [
        { id: `${kind[0]}1-0`, clipId: "c1", sourceIn: s(0), sourceOut: s(4), timelineStart: s(0) },
        { id: `${kind[0]}1-1`, clipId: "c1", sourceIn: s(5), sourceOut: s(8), timelineStart: s(4) }, // touching
        { id: `${kind[0]}1-2`, clipId: "c1", sourceIn: s(9), sourceOut: s(11), timelineStart: s(10) }, // gap
      ],
    };

  const withTracks = (tracks: unknown): unknown => ({ ...emptyEdit(), tracks });

  it("accepts valid multi-track edits across video, audio, and text tracks", () => {
    expect(isEdit(emptyEdit())).toBe(true);
    expect(isEdit(withTracks([validTrack("video"), validTrack("audio"), validTrack("text")]))).toBe(true);
  });

  it("rejects missing or non-array tracks and malformed track fields", () => {
    const { tracks, ...withoutTracks } = emptyEdit();
    expect(isEdit(withoutTracks)).toBe(false);
    expect(isEdit(withTracks(null))).toBe(false);
    expect(isEdit(withTracks("v1"))).toBe(false);
    expect(isEdit(withTracks([{ ...validTrack("video"), id: "" }]))).toBe(false);
    expect(isEdit(withTracks([{ ...validTrack("video"), kind: "captions" }]))).toBe(false);
    expect(isEdit(withTracks([{ ...validTrack("video"), name: 42 }]))).toBe(false);
    expect(isEdit(withTracks([{ ...validTrack("video"), muted: 0 }]))).toBe(false);
    expect(isEdit(withTracks([{ ...validTrack("video"), locked: "no" }]))).toBe(false);
    expect(isEdit(withTracks([{ ...validTrack("video"), clips: {} }]))).toBe(false);
  });

  it("enforces clipId rules per track kind", () => {
    const videoWithoutClipId = { ...validTrack("video"), clips: [{ id: "v1-0", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) }] };
    const audioEmptyClipId = { ...validTrack("audio"), clips: [{ id: "a1-0", clipId: "", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) }] };
    const textWithClipId = { ...validTrack("text"), clips: [{ id: "t1-0", clipId: "c1", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) }] };
    const textWithEmptyClipId = { ...validTrack("text"), clips: [{ id: "t1-0", clipId: "", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) }] };
    expect(isEdit(withTracks([videoWithoutClipId]))).toBe(false);
    expect(isEdit(withTracks([audioEmptyClipId]))).toBe(false);
    expect(isEdit(withTracks([textWithClipId]))).toBe(false);
    expect(isEdit(withTracks([textWithEmptyClipId]))).toBe(false);
  });

  it("rejects invalid clip times, empty clip ids, unsorted clips, and overlapping clips", () => {
    const trackWith = (clips: unknown[]): unknown => withTracks([{ id: "v1", kind: "video", name: "V1", muted: false, locked: false, clips }]);

    expect(isEdit(trackWith([{ id: "", clipId: "c1", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) }]))).toBe(false);
    expect(isEdit(trackWith([{ id: "v1-0", clipId: "c1", sourceIn: s(2), sourceOut: s(2), timelineStart: s(0) }]))).toBe(false);
    expect(isEdit(trackWith([{ id: "v1-0", clipId: "c1", sourceIn: s(3), sourceOut: s(2), timelineStart: s(0) }]))).toBe(false);
    expect(isEdit(trackWith([{ id: "v1-0", clipId: "c1", sourceIn: -1, sourceOut: s(2), timelineStart: s(0) }]))).toBe(false);
    expect(isEdit(trackWith([{ id: "v1-0", clipId: "c1", sourceIn: s(0), sourceOut: s(2), timelineStart: -1 }]))).toBe(false);
    expect(isEdit(trackWith([{ id: "v1-0", clipId: "c1", sourceIn: 1.5, sourceOut: s(2), timelineStart: s(0) }]))).toBe(false);

    // Unsorted clips
    expect(isEdit(trackWith([
      { id: "v1-0", clipId: "c1", sourceIn: s(0), sourceOut: s(2), timelineStart: s(5) },
      { id: "v1-1", clipId: "c1", sourceIn: s(2), sourceOut: s(4), timelineStart: s(0) },
    ]))).toBe(false);

    // Overlapping clips (first ends at 5 s, second starts at 4 s)
    expect(isEdit(trackWith([
      { id: "v1-0", clipId: "c1", sourceIn: s(0), sourceOut: s(5), timelineStart: s(0) },
      { id: "v1-1", clipId: "c1", sourceIn: s(5), sourceOut: s(8), timelineStart: s(4) },
    ]))).toBe(false);
  });

  it("refuses sparse arrays with holes in edit.tracks or track.clips", () => {
    const sparseLeadingTrack: Track[] = [];
    sparseLeadingTrack[1] = validTrack("video");
    expect(isEdit(withTracks(sparseLeadingTrack))).toBe(false);

    const sparseMiddleTrack: Track[] = [validTrack("video")];
    sparseMiddleTrack[2] = validTrack("audio");
    expect(isEdit(withTracks(sparseMiddleTrack))).toBe(false);

    expect(isEdit(withTracks(new Array<Track>(1)))).toBe(false);

    const clip0: TrackClip = { id: "v1-0", clipId: "c1", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) };
    const clip1: TrackClip = { id: "v1-1", clipId: "c1", sourceIn: s(2), sourceOut: s(4), timelineStart: s(2) };
    const trackWith = (clips: unknown[]): unknown => withTracks([{ id: "v1", kind: "video", name: "V1", muted: false, locked: false, clips }]);

    const sparseLeadingClip: TrackClip[] = [];
    sparseLeadingClip[1] = clip0;
    expect(isEdit(trackWith(sparseLeadingClip))).toBe(false);

    const sparseMiddleClip: TrackClip[] = [clip0];
    sparseMiddleClip[2] = clip1;
    expect(isEdit(trackWith(sparseMiddleClip))).toBe(false);

    expect(isEdit(trackWith(new Array<TrackClip>(1)))).toBe(false);
  });
});

describe("ClipEditor keeps the primary video track in step", () => {
  it("updates only the primary video track across edits, undo, and redo, leaving other tracks untouched", () => {
    const audioTrack: Track = {
      id: "a1",
      kind: "audio",
      name: "Music",
      muted: false,
      locked: false,
      clips: [{ id: "a1-0", clipId: "music", sourceIn: s(0), sourceOut: s(10), timelineStart: s(0) }],
    };
    const textTrack: Track = {
      id: "t1",
      kind: "text",
      name: "Titles",
      muted: false,
      locked: false,
      clips: [{ id: "t1-0", sourceIn: s(0), sourceOut: s(2), timelineStart: s(1) }],
    };
    const saved: Edit = {
      ...emptyEdit(),
      tracks: [...tracksFromSegments([{ clipId: "c1", from: s(0), to: s(20) }]), audioTrack, textTrack],
    };
    const editor = new ClipEditor("c1", s(20), { edit: saved, choices: DEFAULT_CHOICES });

    editor.splitAt(s(8));
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    expect(editor.edit.tracks.slice(1)).toEqual([audioTrack, textTrack]);

    // A duplicate split is a no-op and makes no extra undo step.
    const afterSplit = editor.edit;
    editor.splitAt(s(8));
    expect(editor.edit).toBe(afterSplit);

    editor.deleteSegmentAt(0);
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    expect(editor.edit.tracks[0]!.clips).toEqual([
      { id: "v1-0", clipId: "c1", sourceIn: s(8), sourceOut: s(20), timelineStart: s(0) },
    ]);
    expect(editor.edit.tracks.slice(1)).toEqual([audioTrack, textTrack]);

    editor.toggle({ kind: "silence", start: s(10), end: s(12) });
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    expect(isEdit(editor.edit)).toBe(true);

    editor.undo();
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    editor.undo();
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    editor.undo();
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    expect(editor.canUndo).toBe(false);

    editor.redo();
    editor.redo();
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    expect(editor.edit.tracks.slice(1)).toEqual([audioTrack, textTrack]);
  });

  it("starts a fresh editor with its primary video track matching segments", () => {
    const editor = new ClipEditor("c1", s(12), null);
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    expect(isEdit(editor.edit)).toBe(true);
    editor.splitAt(s(4));
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    editor.undo();
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
  });

  it("adds a primary video track on open when a saved edit has none, keeping other tracks and leaving canUndo false", () => {
    const audioTrack: Track = {
      id: "a1",
      kind: "audio",
      name: "Music",
      muted: false,
      locked: false,
      clips: [{ id: "a1-0", clipId: "music", sourceIn: s(0), sourceOut: s(10), timelineStart: s(0) }],
    };
    const textTrack: Track = {
      id: "t1",
      kind: "text",
      name: "Titles",
      muted: false,
      locked: false,
      clips: [{ id: "t1-0", sourceIn: s(0), sourceOut: s(2), timelineStart: s(1) }],
    };
    const saved: Edit = {
      ...emptyEdit(),
      removed: [{ start: s(2), end: s(5), reason: "silence" }, { start: s(4), end: s(6), reason: "words" }],
      splits: [s(12)],
      tracks: [audioTrack, textTrack],
    };

    const editor = new ClipEditor("c1", s(20), { edit: saved, choices: DEFAULT_CHOICES });

    expect(editor.canUndo).toBe(false);
    expect(editor.edit.tracks[0]).toEqual({
      id: "v1",
      kind: "video",
      name: "V1",
      muted: false,
      locked: false,
      clips: [
        { id: "v1-0", clipId: "c1", sourceIn: s(0), sourceOut: s(2), timelineStart: s(0) },
        { id: "v1-1", clipId: "c1", sourceIn: s(6), sourceOut: s(12), timelineStart: s(2) },
        { id: "v1-2", clipId: "c1", sourceIn: s(12), sourceOut: s(20), timelineStart: s(8) },
      ],
    });
    expect(editor.edit.tracks.slice(1)).toEqual([audioTrack, textTrack]);
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    expect(isEdit(editor.edit)).toBe(true);
    expect(saved.tracks).toEqual([audioTrack, textTrack]);

    editor.splitAt(s(15));
    expect(editor.canUndo).toBe(true);
    editor.undo();
    expect(editor.canUndo).toBe(false);
    expect(segmentsFromTracks(editor.edit.tracks)).toEqual(editor.segments);
    expect(editor.edit.tracks.slice(1)).toEqual([audioTrack, textTrack]);

    const withoutTracks: Edit = { ...emptyEdit(), removed: [{ start: s(3), end: s(5), reason: "deleted" }] };
    const openedEmpty = new ClipEditor("c1", s(10), { edit: withoutTracks, choices: DEFAULT_CHOICES });
    expect(openedEmpty.canUndo).toBe(false);
    expect(segmentsFromTracks(openedEmpty.edit.tracks)).toEqual(openedEmpty.segments);
    expect(isEdit(openedEmpty.edit)).toBe(true);
  });
});
