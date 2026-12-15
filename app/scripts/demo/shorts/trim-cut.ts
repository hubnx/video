/**
 * The cut of the Short "cut a part out on the timeline, and undo it" (films.md row 14), from trim.ts's film, as cut.ts
 * cuts every Short: two pieces, the preview's lower part with its captions and the timeline with its Split and Delete
 * piece buttons, both cut from the window's left to just past the captions' right edge, so the buttons and the cut on
 * the timeline show more than a third larger than the whole width would show them.
 *
 *   taskpolicy -b pnpm exec node scripts/demo/shorts/trim-cut.ts     (after trim.ts)
 *
 * Into video/local/films/trim/cut/. ("a part" was heard as "apart" and burned in that way: say "a sentence".)
 */
import { type Box, cutShort, type FilmPlan, filmPlan } from "./cut.ts";

const plan = filmPlan<FilmPlan & { shorter: number; boxes: { canvas: Box; tools: Box } }>("trim");
const { marks } = plan;
const { canvas, tools } = plan.boxes;
// From the left to past the captions' right edge (centred in the preview; this talk's widest line reaches about 230 px
// right of its centre), and the timeline's canvas, 60 px above its tools in the 1600 × 900 layout (seen 12-14).
const across = { x: canvas.x, width: canvas.width / 2 + 240 };
const timelineTop = tools.y - 62;
const top = canvas.y + 75;
await cutShort({
  name: "trim",
  plan,
  lines: {
    hook: "Here's how to cut a sentence out of a video on its timeline.",
    splitStart: "Move to where it starts, and click Split.",
    splitEnd: "Then split where it ends.",
    deletePiece: "Move into it, and click Delete piece. Listen.",
    undo: "Changed your mind? Undo brings it back, and your edit saves itself as you go.",
    end: "It's free, for Mac, Windows and Linux.",
  },
  steps: [
    { line: "hook", from: marks.hook!, until: marks.splitStart! - 0.05 },
    { line: "splitStart", from: marks.splitStart!, until: marks.splitEnd! - 0.05, shows: marks.splitStartDone! },
    { line: "splitEnd", from: marks.splitEnd!, until: marks.delete! - 0.05, shows: marks.splitEndDone! },
    { line: "deletePiece", from: marks.delete!, until: marks.play! - 0.05, shows: marks.deleted! },
    { line: null, from: marks.play!, until: marks.played! },
    { line: "undo", from: marks.undo!, until: marks.end! - 0.05, shows: marks.undone! },
    { line: "end", from: marks.end!, until: marks.end! + 3 },
  ],
  pieces: [{ ...across, y: top, height: canvas.y + canvas.height - top }, { ...across, y: timelineTop, height: tools.y + tools.height + 6 - timelineTop }],
  headline: "Cut a part out<br>on the timeline",
  thumbnail: ["Split, delete, undo.", "Free, on your computer."],
});
