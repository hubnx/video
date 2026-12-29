import { joinedSegments, sourceAt, timelineLength } from "../src/edit/timeline.ts";
import type { Segment } from "../src/shared/project.ts";
import { flicksOf, frameAt, frameStart, secondsOf, type Flicks } from "../src/shared/time.ts";
import type { Film } from "./film.ts";

function deck(video: HTMLVideoElement, url: string) {
  let pending: number | undefined;
  function seek() {
    if (pending === undefined || video.seeking || !video.readyState) return;
    const target = pending;
    pending = undefined;
    if (video.currentTime !== target) video.currentTime = target;
  }
  video.onloadedmetadata = video.onseeked = seek;
  // An iPhone puts off loading a film, and Safari's engine loads it at a jump only when it is marked "metadata": marked "auto",
  // the first jump never ends, and nothing is shown or counted (WebKit's HTMLMediaElement::seekWithTolerance).
  Object.assign(video, { playsInline: true, preload: "metadata", muted: true, hidden: true, src: url });
  return {
    video,
    cue(time: Flicks) {
      pending = secondsOf(time) + 0.001;
      seek();
    },
    ready: () => pending === undefined && !video.seeking && video.readyState >= 2,
    close() {
      video.onerror = video.onloadedmetadata = video.onseeked = null;
      video.removeAttribute("src");
      video.load();
    },
  };
}

export function player(film: Film, videos: [HTMLVideoElement, HTMLVideoElement], update: () => void, failed: () => void) {
  const url = URL.createObjectURL(film.file);
  let showing = deck(videos[0], url), waiting = deck(videos[1], url);
  let parts: Segment[] = [];
  let length = flicksOf(0), moment = flicksOf(0), index = 0, start = 0;
  let playing = false, holding = false, tick = 0, attempt = 0;

  function lastFrame(part: Segment) {
    const index = frameAt(part.to, film.frameRate);
    const frame = frameStart(index, film.frameRate) >= part.to ? index - 1 : index;
    return Math.max(part.from, frameStart(frame, film.frameRate)) as Flicks;
  }

  function prepare() {
    showing.video.hidden = showing.video.muted = false;
    waiting.video.hidden = waiting.video.muted = true;
    const next = parts[index + 1];
    if (next) waiting.cue(next.from);
  }

  function stop() {
    attempt++;
    playing = false;
    cancelAnimationFrame(tick);
    showing.video.pause();
  }

  function pause() {
    if (!playing) return;
    stop();
    advance(); // The video may have crossed a cut since the last animation frame.
  }

  function show(at: Flicks, pieces?: readonly Segment[]) {
    if (playing) stop();
    holding = false;
    if (pieces) {
      parts = joinedSegments(pieces);
      length = timelineLength(parts);
    }
    moment = at;
    const source = sourceAt(parts, at);
    index = source?.index ?? parts.length - 1;
    const part = parts[index]!;
    start = at - ((source?.time ?? part.to) - part.from);
    const time = source ? frameStart(frameAt(source.time, film.frameRate), film.frameRate) : lastFrame(part);
    showing.cue(Math.max(part.from, time) as Flicks);
    prepare();
    update();
  }

  function run() {
    const current = ++attempt;
    showing.video.play().catch(() => {
      if (current !== attempt) return;
      console.error("phone-play");
      pause();
    });
  }

  function advance() {
    const video = showing.video, part = parts[index]!;
    if (!holding && (showing.ready() || video.ended)) {
      const time = flicksOf(video.currentTime);
      if (time >= part.to || video.ended) {
        if (!parts[index + 1]) return show(length);
        attempt++;
        video.pause();
        holding = true;
        if (playing && !waiting.ready()) {
          const last = lastFrame(part);
          showing.cue(last);
          moment = (start + last - part.from) as Flicks;
        }
      } else moment = (start + Math.max(0, time - part.from)) as Flicks;
    }
    if (holding && (!playing || waiting.ready())) {
      holding = false;
      start += part.to - part.from;
      moment = start as Flicks;
      index++;
      [showing, waiting] = [waiting, showing];
      prepare();
      if (playing) run();
    }
    update();
    if (playing) tick = requestAnimationFrame(advance);
  }

  videos[0].onerror = videos[1].onerror = () => {
    console.error("phone-decode");
    stop();
    update();
    failed();
  };

  function play() {
    if (playing || document.hidden) return;
    if (videos.some(video => video.error)) return failed();
    if (moment === length) show(flicksOf(0));
    playing = true;
    if (!holding) run();
    tick = requestAnimationFrame(advance);
    update();
  }

  const visibility = () => { if (document.hidden) pause(); };
  document.addEventListener("visibilitychange", visibility);
  return {
    show, play, pause,
    get moment() { return moment; },
    get playing() { return playing; },
    close() {
      document.removeEventListener("visibilitychange", visibility);
      stop();
      showing.close();
      waiting.close();
      URL.revokeObjectURL(url);
    },
  };
}
