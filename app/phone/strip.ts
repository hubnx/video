import { element } from "../src/dom.ts";
import { lastUpTo } from "../src/shared/cuts.ts";
import type { Segment } from "../src/shared/project.ts";
import { flicksOf, secondsOf, type Flicks } from "../src/shared/time.ts";
import type { Film } from "./film.ts";
import { picturesOf } from "./pictures.ts";

const HEIGHT = 64;

export function layout(length: Flicks, parts: readonly Segment[]) {
  const scale = secondsOf(length) > 600 ? 30 : 60;
  const pixels = (time: Flicks) => secondsOf(time) * scale;
  let duration = flicksOf(0);
  const pieces = parts.map(({ from, to }, index) => {
    const start = duration;
    duration = (duration + to - from) as Flicks;
    const width = pixels(duration) - pixels(start);
    return { index, start, from, width, left: pixels(start), count: Math.max(1, Math.round(width / HEIGHT)) };
  });
  const width = pixels(duration);
  function moment(scroll: number) {
    if (scroll <= 0) return flicksOf(0);
    return scroll >= Math.floor(width) ? duration : flicksOf(scroll / scale);
  }
  function* tiles(scroll: number, screen: number) {
    const low = scroll - 1.5 * screen, high = scroll + 1.5 * screen;
    const first = lastUpTo(pieces, moment(low), piece => piece.start);
    for (let i = first; i < pieces.length; i++) {
      const piece = pieces[i]!;
      if (piece.left >= high) break;
      const size = piece.width / piece.count;
      for (let n = Math.max(0, Math.floor((low - piece.left) / size)); n < piece.count; n++) {
        const left = piece.left + n * size;
        if (left >= high) break;
        const time = (piece.from + flicksOf((n + 0.5) * size / scale)) as Flicks;
        yield { time, left, size, index: i, first: n === 0, last: n === piece.count - 1 };
      }
    }
  }
  return { width, pixels, moment, tiles };
}

export function strip(film: Film, pause: () => void, seek: (at: Flicks) => void) {
  const pictures = picturesOf(film, HEIGHT * 2);
  const track = element("div", { className: "track" });
  const box = element("div", { className: "strip", tabIndex: -1, ariaHidden: "true", onpointerdown: pause }, track);
  const visible = new Map<Flicks, HTMLCanvasElement>();
  const pool: HTMLCanvasElement[] = [];
  let row: ReturnType<typeof layout>, selected = 0, position = 0, scrolling = false;

  function draw() {
    const tiles = Array.from(row.tiles(box.scrollLeft, box.clientWidth));
    const needed = new Set(tiles.map(tile => tile.time));
    for (const [time, canvas] of visible) {
      if (needed.has(time)) continue;
      visible.delete(time);
      canvas.remove();
      pool.push(canvas);
    }
    for (const tile of tiles) {
      const { time } = tile;
      let canvas = visible.get(time);
      if (!canvas) {
        const target = pool.pop() ?? element("canvas");
        target.width = 0;
        track.append(target);
        visible.set(time, target);
        canvas = target;
        void pictures.at(time).then(image => {
          if (!image || visible.get(time) !== target) return;
          target.width = image.width;
          target.height = image.height;
          target.getContext("2d")?.drawImage(image, 0, 0);
        }).catch(() => console.error("strip-picture"));
      }
      canvas.style.left = tile.left + "px";
      canvas.style.width = tile.size + "px";
      canvas.classList.toggle("selected", tile.index === selected);
      canvas.classList.toggle("first", tile.first);
      canvas.classList.toggle("last", tile.last);
    }
  }

  box.onscroll = () => {
    if (box.scrollLeft === position) return;
    position = box.scrollLeft;
    scrolling = true;
    seek(row.moment(position));
    scrolling = false;
  };
  const resize = new ResizeObserver(draw);
  resize.observe(box);
  return {
    box,
    set(parts: readonly Segment[]) {
      row = layout(film.length, parts);
      track.style.width = row.width + "px";
    },
    move(at: Flicks, index: number) {
      selected = index;
      if (!scrolling) box.scrollLeft = row.pixels(at);
      position = box.scrollLeft; // The browser may have rounded the write.
      draw();
    },
    close() {
      box.onscroll = null;
      resize.disconnect();
      visible.clear();
      pictures.close();
    },
  };
}
