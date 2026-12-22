/**
 * The program: what plays, worked out from the stored tracks and the cuts (docs/design/1.3-tracks-play.md). The preview,
 * the export and the timeline read it, so they agree on what's where.
 *
 * It has two times. Uncut time is where the pieces are stored, as if nothing were cut. Program time is what plays, from 0.
 * The cuts are stretches of the transcript's clip's own time, and a filter: no code writes them into a track. The first
 * video track, the primary, closes up over what they take out of it and keeps its gaps. Every other track is anchored: a
 * piece starts beside the same moment of the primary track as before, at the join when that moment is cut, and plays for
 * its whole length, so music isn't chopped at every pause and a picture still covers the jump it was put over.
 */
import { keptIn, lastUpTo, type Stretch } from "./cuts.ts";
import { clipEnd, type Track, type TrackClip } from "./project.ts";
import type { Flicks } from "./time.ts";

/** A stretch of a stored piece that plays without a break: a cut inside a piece leaves two, with the same `clip`. */
export interface ProgramPiece {
  clip: TrackClip;
  sourceIn: Flicks;
  sourceOut: Flicks;
  /** Program time, as `end` is. */
  start: Flicks;
  end: Flicks;
}

export interface ProgramTrack {
  track: Track;
  /** What plays on it, in order; none reaches into the next. */
  pieces: ProgramPiece[];
  /** What doesn't, though nothing cut it: the end of a piece from where the next one starts, when a cut on the primary
   * track pulled the two together. */
  covered: ProgramPiece[];
}

/** A cut on the primary track: `from`–`to` in uncut time, all of it at `at` in program time. */
interface Join {
  from: Flicks;
  to: Flicks;
  at: Flicks;
}

export interface Program {
  transcriptClipId: string;
  /** Bottom to top, as they're stored: a later track's picture is in front. */
  tracks: ProgramTrack[];
  /** The one of `tracks` the cuts filter, if there's a video track at all. */
  primary: ProgramTrack | null;
  /** The latest end on any track. */
  length: Flicks;
  joins: Join[];
}

/** What plays of `tracks` once `cuts` (sorted and joined, as `mergedStretches` makes them) are taken out of the clip
 * `transcriptClipId` on the primary track. */
export function program(tracks: readonly Track[], cuts: readonly Stretch[], transcriptClipId: string): Program {
  const first = tracks.find((track) => track.kind === "video");
  const joins = first ? joinsOf(first, cuts, transcriptClipId) : [];
  const played = tracks.map((track) => (track === first ? filtered(track, cuts, transcriptClipId, joins) : anchored(track, joins)));
  return {
    transcriptClipId,
    tracks: played,
    primary: played.find(({ track }) => track === first) ?? null,
    length: Math.max(0, ...played.map(({ pieces }) => pieces.at(-1)?.end ?? 0)) as Flicks,
    joins,
  };
}

function joinsOf(primary: Track, cuts: readonly Stretch[], transcriptClipId: string): Join[] {
  let cutSoFar = 0;
  return primary.clips.flatMap((clip) => {
    if (clip.clipId !== transcriptClipId) return [];
    const whole = { start: clip.sourceIn, end: clip.sourceOut };
    // What's left once the kept stretches are taken out: the cut ones.
    return keptIn(whole, keptIn(whole, cuts)).map((cut) => {
      const from = (clip.timelineStart + cut.start - clip.sourceIn) as Flicks;
      const join = { from, to: (from + cut.end - cut.start) as Flicks, at: (from - cutSoFar) as Flicks };
      cutSoFar += cut.end - cut.start;
      return join;
    });
  });
}

function filtered(track: Track, cuts: readonly Stretch[], transcriptClipId: string, joins: readonly Join[]): ProgramTrack {
  const pieces = track.clips.flatMap((clip) => {
    const whole = { start: clip.sourceIn, end: clip.sourceOut };
    return (clip.clipId === transcriptClipId ? keptIn(whole, cuts) : [whole]).map(({ start: sourceIn, end: sourceOut }) => {
      const start = afterCuts(joins, (clip.timelineStart + sourceIn - clip.sourceIn) as Flicks);
      return { clip, sourceIn, sourceOut, start, end: (start + sourceOut - sourceIn) as Flicks };
    });
  });
  return { track, pieces, covered: [] };
}

function anchored(track: Track, joins: readonly Join[]): ProgramTrack {
  const starts = track.clips.map((clip) => afterCuts(joins, clip.timelineStart));
  const pieces: ProgramPiece[] = [];
  const covered: ProgramPiece[] = [];
  track.clips.forEach((clip, index) => {
    const start = starts[index]!;
    const end = (start + clipEnd(clip) - clip.timelineStart) as Flicks;
    const stop = Math.min(end, starts[index + 1] ?? end) as Flicks;
    const middle = (clip.sourceIn + stop - start) as Flicks;
    if (stop > start) pieces.push({ clip, sourceIn: clip.sourceIn, sourceOut: middle, start, end: stop });
    if (end > stop) covered.push({ clip, sourceIn: middle, sourceOut: clip.sourceOut, start: stop, end });
  });
  return { track, pieces, covered };
}

/** Where a moment of uncut time plays: the join, for one that's cut. */
function afterCuts(joins: readonly Join[], uncut: Flicks): Flicks {
  const join = joins[lastUpTo(joins, uncut, ({ from }) => from)];
  return join ? ((join.at + Math.max(0, uncut - join.to)) as Flicks) : uncut;
}

/** The uncut time of what plays at `time`, to store what a person puts there: at a join, the moment after the cut. */
export function uncutTimeOf({ joins }: Program, time: Flicks): Flicks {
  const join = joins[lastUpTo(joins, time, ({ at }) => at)];
  return join ? ((join.to + time - join.at) as Flicks) : time;
}

/** The transcript's clip's own time at `time`, or null when the primary track plays something else there, or nothing. */
export function sourceTimeOf({ primary, transcriptClipId }: Program, time: Flicks): Flicks | null {
  const piece = primary && pieceAt(primary, time);
  return piece?.clip.clipId === transcriptClipId ? sourceTimeIn(piece, time) : null;
}

/** Where a moment of the transcript's clip first plays on the primary track, or null when it's been taken out. */
export function programTimeOf({ primary, transcriptClipId }: Program, sourceTime: Flicks): Flicks | null {
  const piece = primary?.pieces.find(({ clip, sourceIn, sourceOut }) => clip.clipId === transcriptClipId && sourceIn <= sourceTime && sourceTime < sourceOut);
  return piece ? ((piece.start + sourceTime - piece.sourceIn) as Flicks) : null;
}

export interface Layer {
  track: Track;
  piece: ProgramPiece;
  /** The moment of the piece's own file (or of its title) to show. */
  sourceTime: Flicks;
}

/** What shows at `time`, bottom to top: the piece there on each video and text track. A muted track shows too. */
export function layersAt({ tracks }: Program, time: Flicks): Layer[] {
  return tracks.flatMap((played) => {
    const piece = played.track.kind === "audio" ? null : pieceAt(played, time);
    return piece ? [{ track: played.track, piece, sourceTime: sourceTimeIn(piece, time) }] : [];
  });
}

function pieceAt({ pieces }: ProgramTrack, time: Flicks): ProgramPiece | null {
  const piece = pieces[lastUpTo(pieces, time, ({ start }) => start)];
  return piece && time < piece.end ? piece : null;
}

function sourceTimeIn(piece: ProgramPiece, time: Flicks): Flicks {
  return (piece.sourceIn + time - piece.start) as Flicks;
}
