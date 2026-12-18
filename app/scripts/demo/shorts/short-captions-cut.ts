/**
 * The cut of the Short "captions made for a phone" (films.md row 11), from short-captions.ts's film, as cut.ts cuts every
 * Short: two pieces, 610 px of the 1600 × 900 layout wide. On top, the captions row's right part with the Short (9:16)
 * switch, two rows high, since the switch's status wraps it onto a second row once the speaker search ends. Under it, the
 * preview's lower part, from just left of the wide captions to past the 9:16 frame, so both looks show whole.
 *
 *   taskpolicy -b pnpm exec node scripts/demo/shorts/short-captions-cut.ts     (after short-captions.ts)
 *
 * Into video/local/films/short-captions/cut/.
 */
import { type Box, cutShort, type FilmPlan, filmPlan } from "./cut.ts";

const plan = filmPlan<FilmPlan & { boxes: { canvas: Box; controls: Box; switch: Box } }>("short-captions");
const { marks } = plan;
const { canvas, controls } = plan.boxes;
const WIDE = 610;
// The preview, centred: the wide captions of "If that sentence is boring, / the whole video will be boring." reach from
// 373 to 747 px of the layout and the 9:16 frame from 420 to 700, both about the canvas's centre at 560 (seen in the
// take, 12-17), so 305 either side of it.
const preview = { x: canvas.x + canvas.width / 2 - WIDE / 2, y: canvas.y, width: WIDE, height: canvas.height, keep: "bottom" as const };
// The switch's row: from just past the Word by word button to the row's right end, where the switch sits. Two rows
// high: until the switch is on, the second is the timeline's top edge; then the switch and its status wrap onto it.
const right = controls.x + controls.width;
const switches = { x: right - WIDE, y: controls.y - 8, width: WIDE, height: controls.height + 46 };
await cutShort({
  name: "short-captions",
  plan,
  lines: {
    hook: "Captions on a phone need to be big.",
    wide: "On a wide video, they run along the bottom, a line or two at a time.",
    short: "Switch on Short, and they're made for a phone: up to three big words, low in the frame, clear of the buttons down the side.",
    end: "Each word lights up as it's said. It's free, for Mac, Windows and Linux.",
  },
  steps: [
    { line: "hook", from: marks.hook!, until: marks.hook! + 2 },
    { line: "wide", from: marks.hook! + 2, until: marks.short! - 0.05 },
    { line: "short", from: marks.short!, until: marks.play! - 0.05, shows: marks.shortOn! },
    { line: null, from: marks.play!, until: marks.played! },
    { line: "end", from: marks.played!, until: marks.end! + 3 },
  ],
  pieces: [switches, preview],
  headline: "Captions made<br>for a phone",
  thumbnail: ["Big captions for Shorts.", "Free, on your computer."],
});
