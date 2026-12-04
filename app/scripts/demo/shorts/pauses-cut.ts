/**
 * The cut of the Short "long pauses cut in one click" (films.md row 2), from pauses.ts's film, as cut.ts cuts every
 * Short: two pieces of the window, the clean-up row (the button and how much shorter) and the transcript with its
 * pauses marked.
 *
 *   taskpolicy -b pnpm exec node scripts/demo/shorts/pauses-cut.ts     (after pauses.ts)
 *
 * Into video/local/films/pauses/cut/.
 */
import { type Box, cutShort, type FilmPlan, filmPlan } from "./cut.ts";

const plan = filmPlan<FilmPlan & { silences: number; shorter: number; boxes: { row: Box; transcript: Box } }>("pauses");
const { marks } = plan;
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const said = (count: number) => NUMBER_WORDS[count] ?? String(count);
// Both pieces as wide as the transcript, its scroll bar (its last 12 pixels) left out; the row with 6 pixels round it,
// short of the next row.
const { row, transcript } = plan.boxes;
const across = { x: transcript.x, width: transcript.width - 12 };
await cutShort({
  name: "pauses",
  plan,
  lines: {
    hook: "Here's how to cut every long pause in a video, in one click.",
    before: `Each long pause is marked in the transcript. This talk has ${said(plan.silences)}.`,
    cut: `One click cuts them all, and the video is about ${said(Math.round(plan.shorter))} seconds shorter.`,
    putBack: "Want one back? Click it, and it comes back. Now listen.",
    end: "It's free, for Mac, Windows and Linux.",
  },
  steps: [
    { line: "hook", from: marks.marked!, until: marks.marked! + 1.5 },
    { line: "before", from: marks.marked! + 1.5, until: marks.cut! - 0.05 },
    { line: "cut", from: marks.cut! - 0.05, until: marks.putBack! - 0.05 },
    // The click lands as "Click it" is said, after "Want one back?"
    { line: "putBack", from: marks.putBack! - 1.2, until: marks.play! - 0.05 },
    { line: null, from: marks.play!, until: marks.played! },
    { line: "end", from: marks.played!, until: marks.end! },
  ],
  pieces: [{ ...across, y: row.y - 6, height: row.height + 12 } satisfies Box, { ...across, y: transcript.y, height: transcript.height }],
  headline: "Cut every long pause<br>in one click",
  thumbnail: ["Every long pause.", "One click."],
});
