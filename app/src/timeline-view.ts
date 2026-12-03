/**
 * The timeline: what plays across the width in the edit's own time, drawn as its sound; proposed silences hatched before
 * they're cut, a mark where each cut joins two pieces, and the playhead. Clicking moves the playhead there. Under it,
 * Split and Delete piece in view with their keys (S, Delete), so cutting a long talk down to a short needs nothing
 * hidden (gate 3, 2026-11-29). Punch-ins (smooth jump cuts) are blocks in a strip along the top, explained in a line
 * beneath while there are any: dragging a block's end shortens it, and a selected block goes with Remove punch-in or
 * Delete. A piece whose short frame was placed by hand has a bar along its foot, and Reset frame while the playhead is on
 * it. Words selected in the transcript are a band over what of them plays (docs/design/1.2-edit-by-transcript.md). Our own
 * Canvas 2D (docs/research/engine-stack.md › 3); several tracks join it with release 1.3.
 */
import { element } from "./dom.ts";
import type { ClipEditor } from "./edit/clip-editor.ts";
import { sourceAt, timelineAt, timelineLength } from "./edit/timeline.ts";
import type { WordEditing } from "./edit/word-editing.ts";
import { timelineDeleteTarget } from "./key-routing.ts";
import type { Stretch } from "./shared/cuts.ts";
import type { Segment } from "./shared/project.ts";
import { LEVEL_SECONDS } from "./shared/quiet.ts";
import { flicksOf, secondsOf, type Flicks } from "./shared/time.ts";
import { words } from "./words.ts";

/** Diagonal stripes in `colour`, for what a press would take out. */
function hatching(context: CanvasRenderingContext2D, colour: string): CanvasPattern | string {
  const size = Math.round(8 * devicePixelRatio);
  const tile = new OffscreenCanvas(size, size);
  const pen = tile.getContext("2d");
  if (!pen) return colour;
  pen.strokeStyle = colour;
  pen.lineWidth = Math.max(1, devicePixelRatio * 1.5);
  pen.beginPath();
  pen.moveTo(0, size);
  pen.lineTo(size, 0);
  pen.stroke();
  return context.createPattern(tile, "repeat") ?? colour;
}

/** Where a stretch of the clip plays across the timeline, in canvas pixels: a run per piece it overlaps. */
function playingRuns(parts: readonly Segment[], stretch: Stretch, scale: number): { left: number; width: number }[] {
  const runs: { left: number; width: number }[] = [];
  let left = 0;
  for (const part of parts) {
    const [from, to] = [Math.max(stretch.start, part.from), Math.min(stretch.end, part.to)];
    if (to > from) runs.push({ left: left + (from - part.from) * scale, width: (to - from) * scale });
    left += (part.to - part.from) * scale;
  }
  return runs;
}

/** The punch-ins' strip along the top, in CSS pixels, and how near an end a press must be to drag it. */
const ZOOM_STRIP = 18;
const GRAB = 8;

export function timelineView(editor: ClipEditor & WordEditing, seek: (seconds: number) => void): { element: HTMLElement; render: () => void;
  at: (seconds: number) => void; split: () => void; deleteHere: () => void; showSelection: (stretch: Stretch | null) => void } {
  const canvas = element("canvas", { className: "timeline-canvas", attributes: { role: "slider", "aria-label": words.timeline.label, tabindex: "0",
    "aria-valuemin": "0" } });
  let playhead: Flicks = 0 as Flicks;
  /** The stretch of the clip the transcript's selected words span. */
  let selection: Stretch | null = null;
  // A punch-in is known by its cut (`at`), never by its place in the list, which changes as the cuts do.
  let selected: Flicks | null = null;
  // A drag in progress: which punch-in, which end, and where that end is now (clip time), drawn before it's kept.
  let dragging: { at: Flicks; end: "start" | "end"; to: Flicks } | null = null;
  const zoomAt = (at: Flicks | null) => editor.zooms.find((zoom) => zoom.at === at) ?? null;

  /** Where each punch-in shows on the strip, in canvas pixels: the part of it that plays. */
  const zoomBoxes = (scale: number) => {
    const parts = editor.segments;
    return editor.zooms.map((zoom) => {
      const start = dragging?.at === zoom.at && dragging.end === "start" ? dragging.to : zoom.start;
      const end = dragging?.at === zoom.at && dragging.end === "end" ? dragging.to : zoom.end;
      let from: number | null = null;
      let to = 0;
      let position = 0;
      for (const part of parts) {
        const [overlapStart, overlapEnd] = [Math.max(part.from, start), Math.min(part.to, end)];
        if (overlapEnd > overlapStart) {
          from ??= position + (overlapStart - part.from);
          to = position + (overlapEnd - part.from);
        }
        position += part.to - part.from;
      }
      return from === null ? null : { at: zoom.at, left: from * scale, right: to * scale };
    });
  };

  const draw = () => {
    const context = canvas.getContext("2d");
    if (!context) return;
    const width = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));
    const height = Math.max(1, Math.round(canvas.clientHeight * devicePixelRatio));
    if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
    const style = getComputedStyle(canvas);
    const colour = (name: string) => style.getPropertyValue(name).trim();
    context.clearRect(0, 0, width, height);
    const parts = editor.segments;
    const length = timelineLength(parts);
    const total = length || 1;
    const scale = width / total; // pixels a flick
    // With punch-ins, the sound takes the height under their strip.
    const strip = editor.zooms.length ? ZOOM_STRIP * devicePixelRatio : 0;
    const middle = strip + (height - strip) / 2;
    const levels = editor.sound?.levels;
    // The sound across what plays, a bar a pixel: each column's loudest 20 ms, -60 dB at the middle line to 0 dB at the
    // edges, so a pause reads as a flat stretch (gate on day 5: the strip shows the sound).
    context.fillStyle = colour("--timeline-wave");
    let x = 0;
    for (const part of parts) {
      const length = (part.to - part.from) * scale;
      for (let column = Math.floor(x); column < Math.ceil(x + length); column++) {
        const from = part.from + Math.max(0, (column - x) / scale);
        const to = part.from + Math.min(part.to - part.from, (column + 1 - x) / scale);
        let loudest = -90;
        if (levels) {
          const first = Math.floor(secondsOf(from as Flicks) / LEVEL_SECONDS);
          const last = Math.min(levels.length - 1, Math.ceil(secondsOf(to as Flicks) / LEVEL_SECONDS));
          for (let index = first; index <= last; index++) loudest = Math.max(loudest, levels[index] ?? -90);
        }
        const reach = Math.max(0.04, Math.min(1, (loudest + 60) / 60)) * (middle - strip - 2 * devicePixelRatio);
        context.fillRect(column, middle - reach, 1, reach * 2);
      }
      x += length;
    }
    // Silences proposed and not cut yet: light hatched blocks, so the strip shows what Clean up will take out. Once cut
    // they're gaps between pieces, as a deleted piece is.
    context.save();
    context.fillStyle = hatching(context, colour("--accent"));
    for (const silence of editor.silences) {
      if (editor.isCovered(silence)) continue;
      const start = timelineAt(parts, silence.start);
      if (start === null) continue;
      context.globalAlpha = 0.55;
      context.fillRect(start * scale, 0, (silence.end - silence.start) * scale, height);
    }
    context.restore();
    // The words selected in the transcript, over what of them plays: what Delete in the transcript would take out.
    if (selection) {
      context.fillStyle = colour("--accent");
      context.globalAlpha = 0.25;
      for (const run of playingRuns(parts, selection, scale)) context.fillRect(run.left, 0, Math.max(devicePixelRatio, run.width), height);
      context.globalAlpha = 1;
    }
    // Where a cut joins two pieces.
    context.fillStyle = colour("--accent");
    const gap = Math.max(1, devicePixelRatio);
    x = 0;
    for (const [index, part] of parts.entries()) {
      if (index) context.fillRect(Math.round(x) - gap, 0, gap * 2, height);
      x += (part.to - part.from) * scale;
    }
    // Punch-ins: filled blocks on the strip, the selected one outlined.
    for (const box of zoomBoxes(scale)) {
      if (!box) continue;
      context.fillStyle = colour("--accent");
      context.globalAlpha = 0.45;
      context.fillRect(box.left, devicePixelRatio, Math.max(2, box.right - box.left), strip - 2 * devicePixelRatio);
      context.globalAlpha = 1;
      if (box.at === selected) {
        context.strokeStyle = colour("--text");
        context.lineWidth = devicePixelRatio * 1.5;
        context.strokeRect(box.left, devicePixelRatio, Math.max(2, box.right - box.left), strip - 2 * devicePixelRatio);
      }
    }
    // A short's frames placed by hand: a bar along the foot of each placed piece, in the accent as the punch-ins are.
    const placements = editor.shorts ? editor.placements : [];
    if (placements.length) {
      context.fillStyle = colour("--accent");
      context.globalAlpha = 0.85;
      const bar = 5 * devicePixelRatio;
      for (const placed of placements) {
        for (const run of playingRuns(parts, { start: placed.from, end: placed.to }, scale)) context.fillRect(run.left, height - bar, run.width, bar);
      }
      context.globalAlpha = 1;
    }
    showControls();
    const at = timelineAt(parts, playhead);
    if (at !== null) {
      context.fillStyle = colour("--text");
      context.fillRect(Math.round(at * scale) - gap, 0, gap * 2, height);
    }
    canvas.setAttribute("aria-valuetext", `${Math.round(secondsOf((at ?? 0) as Flicks))} s`);
    canvas.setAttribute("aria-valuenow", String(Math.round(secondsOf((at ?? 0) as Flicks))));
    canvas.setAttribute("aria-valuemax", String(Math.round(secondsOf(length))));
    // The edit's exact length, which the word-cuts check holds the export's to (scripts/check-word-cuts.ts).
    canvas.dataset.length = String(secondsOf(length));
  };

  // A press on the strip selects or drags a punch-in; anywhere else it moves the playhead.
  const onStrip = (event: PointerEvent) => editor.zooms.length > 0 && event.clientY - canvas.getBoundingClientRect().top < ZOOM_STRIP;
  const clipTimeAt = (clientX: number): Flicks | null => {
    const parts = editor.segments;
    const box = canvas.getBoundingClientRect();
    const time = Math.min(Math.max(0, (clientX - box.left) / box.width), 1) * timelineLength(parts);
    return sourceAt(parts, Math.max(0, Math.floor(time)) as Flicks)?.time ?? null;
  };
  canvas.addEventListener("pointerdown", (event) => {
    if (!onStrip(event)) {
      selected = null;
      const at = clipTimeAt(event.clientX);
      if (at !== null) seek(secondsOf(at));
      draw();
      return;
    }
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) * (canvas.width / box.width);
    const scale = canvas.width / (timelineLength(editor.segments) || 1);
    const grab = GRAB * devicePixelRatio;
    const hit = zoomBoxes(scale).find((each) => each && x >= each.left - grab && x <= each.right + grab) ?? null;
    selected = hit?.at ?? null;
    const zoom = zoomAt(selected);
    if (hit && zoom) {
      if (Math.abs(x - hit.left) <= grab) dragging = { at: zoom.at, end: "start", to: zoom.start };
      else if (Math.abs(x - hit.right) <= grab) dragging = { at: zoom.at, end: "end", to: zoom.end };
      if (dragging) canvas.setPointerCapture(event.pointerId);
    }
    canvas.focus();
    draw();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const at = clipTimeAt(event.clientX);
    const zoom = zoomAt(dragging.at);
    if (at === null || !zoom) return;
    // Shorter only: a punch-in never reaches past its own stretch.
    dragging.to = (dragging.end === "start" ? Math.min(Math.max(at, zoom.start), zoom.end) : Math.max(Math.min(at, zoom.end), zoom.start)) as Flicks;
    draw();
  });
  canvas.addEventListener("pointerup", () => {
    if (!dragging) return;
    const { at, end, to } = dragging;
    dragging = null;
    const zoom = zoomAt(at);
    if (!zoom) return draw(); // gone mid-drag (an undo): nothing to keep
    // One step of undo for the whole drag; shortened to nothing, it's taken away (the editor's rule).
    editor.shortenZoom(at, end === "start" ? to : zoom.start, end === "end" ? to : zoom.end);
  });
  canvas.addEventListener("pointercancel", () => {
    dragging = null;
    draw();
  });
  // Over the strip, the pointer says what a press does: an end drags, a block selects.
  canvas.addEventListener("pointermove", (event) => {
    if (dragging) return;
    let cursor = "";
    if (onStrip(event)) {
      const box = canvas.getBoundingClientRect();
      const x = (event.clientX - box.left) * (canvas.width / box.width);
      const scale = canvas.width / (timelineLength(editor.segments) || 1);
      const grab = GRAB * devicePixelRatio;
      const hit = zoomBoxes(scale).find((each) => each && x >= each.left - grab && x <= each.right + grab);
      if (hit) cursor = Math.abs(x - hit.left) <= grab || Math.abs(x - hit.right) <= grab ? "ew-resize" : "default";
    }
    canvas.style.cursor = cursor;
  });
  new ResizeObserver(draw).observe(canvas);

  const split = () => editor.splitAt(playhead);
  /** A selected punch-in goes first; otherwise the piece under the playhead, unless it's all that's left
   * (key-routing.ts › timelineDeleteTarget). */
  const deleteHere = () => {
    const zoom = zoomAt(selected);
    const parts = editor.segments;
    const target = timelineDeleteTarget(zoom !== null, parts.length);
    if (target === "punch-in" && zoom) {
      selected = null;
      editor.deleteZoom(zoom.at);
      return;
    }
    if (target !== "piece") return;
    const position = timelineAt(parts, playhead);
    const under = position === null ? null : sourceAt(parts, position);
    if (under) editor.deleteSegmentAt(under.index);
  };
  const splitButton = element("button", { type: "button", textContent: words.timeline.split, title: words.timeline.splitTitle, onclick: split });
  const deleteButton = element("button", { type: "button", textContent: words.timeline.deletePiece, title: words.timeline.deletePieceTitle,
    onclick: deleteHere });
  const removeZoom = element("button", { type: "button", textContent: words.timeline.removeZoom, hidden: true, onclick: deleteHere });
  const resetFrame = element("button", { type: "button", textContent: words.timeline.resetFrame, title: words.timeline.resetFrameTitle,
    hidden: true, onclick: () => editor.resetFrameAt(playhead) });
  const zoomsHint = element("span", { className: "timeline-hint", textContent: words.timeline.zooms, hidden: true });
  function showControls(): void {
    deleteButton.disabled = editor.segments.length < 2;
    removeZoom.hidden = !zoomAt(selected);
    resetFrame.hidden = !(editor.shorts && editor.placedAt(playhead));
    zoomsHint.hidden = editor.zooms.length === 0;
  }

  return {
    element: element("div", { className: "timeline" }, canvas,
      element("div", { className: "timeline-tools" }, splitButton, deleteButton, removeZoom, resetFrame, zoomsHint)),
    render: () => {
      // A punch-in taken away, undone or moved with its cut is no longer selected or dragged.
      if (!zoomAt(selected)) selected = null;
      if (dragging && !zoomAt(dragging.at)) dragging = null;
      draw();
    },
    split,
    deleteHere,
    at: (seconds) => {
      playhead = flicksOf(seconds);
      draw();
    },
    showSelection: (stretch) => {
      selection = stretch;
      draw();
    },
  };
}
