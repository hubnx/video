import { describe, expect, it } from "vitest";
import { collectSnapTargets, DEFAULT_SNAP_PIXELS, snapMovedClip, snapTime, type SnapTarget } from "../src/edit/snap.ts";
import type { Track } from "../src/shared/project.ts";
import { flicksOf, type Flicks } from "../src/shared/time.ts";

const s = flicksOf;
const zoom = { pixelsPerSecond: 100 };

describe("snap targets", () => {
  const tracks: Track[] = [
    {
      id: "v1", kind: "video", name: "V1", muted: false, locked: false,
      clips: [
        { id: "first", clipId: "talk", sourceIn: s(2), sourceOut: s(4), timelineStart: s(1) },
        { id: "second", clipId: "talk", sourceIn: s(6), sourceOut: s(7), timelineStart: s(10) },
      ],
    },
    {
      id: "a1", kind: "audio", name: "A1", muted: true, locked: false,
      clips: [{ id: "music", clipId: "song", sourceIn: s(1), sourceOut: s(4), timelineStart: s(4) }],
    },
    {
      id: "t1", kind: "text", name: "T1", muted: false, locked: true,
      clips: [{ id: "title", sourceIn: s(0), sourceOut: s(3), timelineStart: s(2) }],
    },
  ];

  it("finds the playhead, markers and both edges of each clip in timeline order across tracks", () => {
    const targets = collectSnapTargets({ tracks, playhead: s(6), markers: [s(9), s(0)] });
    expect(targets).toEqual([
      { time: s(0), kind: "marker" },
      { time: s(1), kind: "clip-start", trackId: "v1", clipId: "first" },
      { time: s(2), kind: "clip-start", trackId: "t1", clipId: "title" },
      { time: s(3), kind: "clip-end", trackId: "v1", clipId: "first" },
      { time: s(4), kind: "clip-start", trackId: "a1", clipId: "music" },
      { time: s(5), kind: "clip-end", trackId: "t1", clipId: "title" },
      { time: s(6), kind: "playhead" },
      { time: s(7), kind: "clip-end", trackId: "a1", clipId: "music" },
      { time: s(9), kind: "marker" },
      { time: s(10), kind: "clip-start", trackId: "v1", clipId: "second" },
      { time: s(11), kind: "clip-end", trackId: "v1", clipId: "second" },
    ]);
    for (const target of targets) {
      const candidate = (target.time + s(0.01)) as Flicks;
      expect(snapTime(candidate, targets, zoom)).toEqual({ time: target.time, snapped: target });
    }
  });

  it("ignores both original edges during a move or trim but keeps other uses of the same source", () => {
    const targets = collectSnapTargets({ tracks, playhead: s(6), ignoreClipIds: new Set(["first", "music"]) });
    for (const time of [s(1), s(3), s(4), s(7)]) {
      expect(snapTime(time, targets, zoom)).toEqual({ time, snapped: null });
    }
    expect(snapMovedClip(s(1.01), s(2), targets, zoom).snapped).toBeNull();
    expect(snapTime(s(10.01), targets, zoom).snapped?.clipId).toBe("second");
  });
});

describe("snapping a single edge", () => {
  const playhead: SnapTarget = { time: s(1), kind: "playhead" };

  it.each([
    { pixelsPerSecond: 20, quarter: true, twentieth: true, hundredth: true },
    { pixelsPerSecond: 100, quarter: false, twentieth: true, hundredth: true },
    { pixelsPerSecond: 500, quarter: false, twentieth: false, hundredth: true },
  ])("keeps an eight-pixel reach at $pixelsPerSecond px/s", ({ pixelsPerSecond, quarter, twentieth, hundredth }) => {
    const snaps = (seconds: number) => snapTime(s(seconds), [playhead], { pixelsPerSecond }).snapped === playhead;
    expect(snaps(1.25)).toBe(quarter);
    expect(snaps(1.05)).toBe(twentieth);
    expect(snaps(1.01)).toBe(hundredth);
  });

  it("includes the exact threshold and misses one flick beyond it", () => {
    expect(DEFAULT_SNAP_PIXELS).toBe(8);
    expect(snapTime(s(1.08), [playhead], zoom).snapped).toBe(playhead);
    const options = { ...zoom, thresholdPixels: 3 };
    expect(snapTime(s(0.97), [playhead], options).snapped).toBe(playhead);
    const outside = (s(0.97) - 1) as Flicks;
    expect(snapTime(outside, [playhead], options)).toEqual({ time: outside, snapped: null });
  });

  it("disables even exact matches at nonpositive zoom or threshold", () => {
    for (const value of [0, -1]) {
      expect(snapTime(s(1), [playhead], { pixelsPerSecond: value }).snapped).toBeNull();
      expect(snapTime(s(1), [playhead], { ...zoom, thresholdPixels: value }).snapped).toBeNull();
    }
  });

  it("prefers the closest target, breaking ties by playhead, marker, then clip edge", () => {
    const edge: SnapTarget = { time: s(1.04), kind: "clip-end" };
    const marker: SnapTarget = { time: s(1.04), kind: "marker" };
    expect(snapTime(s(1.02), [edge, marker, playhead], zoom).snapped).toBe(playhead);
    expect(snapTime(s(1.02), [playhead, marker, edge], zoom).snapped).toBe(playhead);
    expect(snapTime(s(1.03), [playhead, edge, marker], zoom).snapped).toBe(marker);
    expect(snapTime(s(1.03), [playhead, edge], zoom).snapped).toBe(edge);
  });
});

describe("moving a clip", () => {
  const start: SnapTarget = { time: s(1), kind: "marker" };
  const end: SnapTarget = { time: s(3.06), kind: "playhead" };
  const targets = [start, end];

  it("aligns the nearer edge without changing the duration", () => {
    expect(snapMovedClip(s(1.01), s(2), targets, zoom)).toEqual({ timelineStart: s(1), snappedEdge: "start", snapped: start });
    expect(snapMovedClip(s(1.05), s(2), targets, zoom)).toEqual({ timelineStart: s(1.06), snappedEdge: "end", snapped: end });
    expect(snapMovedClip(s(1.03), s(2), targets, zoom).snapped).toBe(end);
  });

  it("leaves the position alone when neither edge is close and clamps a negative start to zero", () => {
    expect(snapMovedClip(s(1.5), s(2), targets, zoom)).toEqual({ timelineStart: s(1.5), snappedEdge: null, snapped: null });
    expect(snapMovedClip(s(-0.1), s(2), targets, zoom)).toEqual({ timelineStart: s(0), snappedEdge: null, snapped: null });
  });

  it("skips an end snap before the timeline but still finds the next valid target", () => {
    const early: SnapTarget = { time: s(1.99), kind: "playhead" };
    const valid: SnapTarget = { time: s(2.05), kind: "marker" };
    const atZero: SnapTarget = { time: s(2), kind: "marker" };
    expect(snapMovedClip(s(0.01), s(2), [early], zoom)).toEqual({ timelineStart: s(0.01), snappedEdge: null, snapped: null });
    expect(snapMovedClip(s(0.01), s(2), [early, valid], zoom)).toEqual({ timelineStart: s(0.05), snappedEdge: "end", snapped: valid });
    expect(snapMovedClip(s(0.01), s(2), [atZero], zoom)).toEqual({ timelineStart: s(0), snappedEdge: "end", snapped: atZero });
  });
});
