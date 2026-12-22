import { clipEnd, type TrackClip } from "./project.ts";
import type { Flicks } from "./time.ts";

interface ClipSample {
  sourceTime: Flicks | null;
  gain: number;
}

function prepareClip(clip: TrackClip) {
  const { timelineStart: start, sourceIn } = clip;
  const end = clipEnd(clip);

  function sampleAt(time: Flicks): ClipSample {
    if (time < start || time >= end) return { sourceTime: null, gain: 0 };
    return { sourceTime: (sourceIn + (time - start)) as Flicks, gain: 1 };
  }

  return { start, end, sampleAt };
}

/** The caller picks clips on different tracks. Only their actual overlap can fade, so neither needs extra media. */
export function prepareAudioCrossfade(outgoingClip: TrackClip, incomingClip: TrackClip, mode: "constant-gain" | "constant-power") {
  const first = prepareClip(outgoingClip);
  const second = prepareClip(incomingClip);
  if (first.start > second.start || second.start >= first.end || first.end > second.end) return null;

  const start = second.start;
  const end = first.end;
  const duration = end - start;

  function sampleAt(time: Flicks) {
    const outgoing = first.sampleAt(time);
    const incoming = second.sampleAt(time);
    if (time >= start && time < end) {
      const t = (time - start) / duration;
      if (mode === "constant-gain") {
        outgoing.gain = 1 - t;
        incoming.gain = t;
      } else {
        const angle = Math.PI * t / 2;
        outgoing.gain = Math.cos(angle);
        incoming.gain = Math.sin(angle);
      }
    }
    return { outgoing, incoming };
  }

  return { overlap: { start, end }, sampleAt };
}
