/**
 * The cut of the Short "captions, as subtitles or word by word" (films.md row 4), from captions.ts's film, as cut.ts
 * cuts every Short: two pieces, the preview's lower part with its captions and the captions' row with its Subtitles and
 * Word by word buttons, both cut from the buttons' left edge to just past the captions' right one, so the captions,
 * the feature shown, are half as large again as the whole preview would show them.
 *
 *   taskpolicy -b pnpm exec node scripts/demo/shorts/captions-cut.ts     (after captions.ts)
 *
 * Into video/local/films/captions/cut/.
 */
import { type Box, cutShort, type FilmPlan, filmPlan } from "./cut.ts";

const plan = filmPlan<FilmPlan & { boxes: { canvas: Box; controls: Box } }>("captions");
const { marks } = plan;
const { canvas, controls } = plan.boxes;
// From the buttons' left edge (60 px into the row, past "Captions:") to past the captions' right edge: they are
// centred in the preview, and this talk's widest line reaches about 240 px right of its centre (seen 12-13: at +240
// its last letter touched the edge), so 40 more.
const left = controls.x + 60;
const right = canvas.x + canvas.width / 2 + 280;
const across = { x: left, width: right - left };
// The preview's top 60 px, empty, left out, so both pieces fit above the band where the Short's own captions go.
const top = canvas.y + 60;
await cutShort({
  name: "captions",
  plan,
  lines: {
    hook: "Here's how to caption a video for free.",
    made: "Drop in a video, and its captions are made on your computer, in English and twenty-four other European languages.",
    subtitles: "Choose Subtitles, and you get the whole line.",
    wordByWord: "Or choose Word by word, and each word lights up as it's said. Listen.",
    end: "Export them in the video, or as a file for YouTube. It's free, for Mac, Windows and Linux.",
  },
  steps: [
    { line: "hook", from: marks.hook!, until: marks.hook! + 2 },
    { line: "made", from: marks.hook! + 2, until: marks.subtitles! - 0.05 },
    { line: "subtitles", from: marks.subtitles!, until: marks.wordByWord! - 0.05, shows: marks.subtitlesOn! },
    { line: "wordByWord", from: marks.wordByWord!, until: marks.play! - 0.05, shows: marks.wordByWordOn! },
    { line: null, from: marks.play!, until: marks.played! },
    { line: "end", from: marks.played!, until: marks.end! + 3 },
  ],
  pieces: [{ ...across, y: top, height: canvas.y + canvas.height - top }, { ...across, y: controls.y - 8, height: controls.height + 16 }],
  headline: "Captions for your video,<br>word by word",
  thumbnail: ["Captions, word by word.", "Free, on your computer."],
});
