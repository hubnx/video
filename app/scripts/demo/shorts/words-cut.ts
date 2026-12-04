/**
 * The cut of the Short "edit by the transcript" (films.md row 16), from words.ts's film, as cut.ts cuts every Short:
 * two pieces of the transcript, its head (the selection bar, where Cut and Put back are) and as many of its lines as
 * fit, ending at its box's foot, past the sentence after the one cut.
 *
 *   taskpolicy -b pnpm exec node scripts/demo/shorts/words-cut.ts     (after words.ts)
 *
 * Into video/local/films/words/cut/.
 */
import { type Box, cutShort, type FilmPlan, filmPlan } from "./cut.ts";

const plan = filmPlan<FilmPlan & { boxes: { transcript: Box; head: Box; sentence: { before: Box; first: Box; last: Box } } }>("words");
const { marks } = plan;
const { transcript, head, sentence } = plan.boxes;
// Both as wide as the transcript, its scroll bar (its last 12 pixels) left out, and its focus ring at the foot.
const width = transcript.width - 12;
const linesFrom = head.y + head.height;
const foot = transcript.y + transcript.height - 2;
if (sentence.last.y + sentence.last.height > transcript.y + transcript.height) throw new Error("the sentence is below the transcript's box");
await cutShort({
  name: "words",
  plan,
  lines: {
    hook: "Here's how to edit a video by deleting words from its transcript.",
    select: "Select the words you don't want.",
    cut: "Click Cut, or press Delete. That part is gone, and it plays across the cut so you can hear the join. You still see the words, struck through.",
    putBack: "Changed your mind? Click a struck word, then Put back.",
    end: "It's free, for Mac, Windows and Linux.",
  },
  steps: [
    { line: "hook", from: marks.hook!, until: marks.select! - 0.05 },
    { line: "select", from: marks.select!, until: marks.cut! - 0.05, shows: marks.selected! },
    // The click lands as "Click Cut" is said; the app then plays a second either side of the cut by itself.
    { line: "cut", from: marks.cut! - 0.5, until: marks.play! - 0.05, shows: marks.heardRound! },
    { line: null, from: marks.play!, until: marks.played! },
    { line: "putBack", from: marks.putBack!, until: marks.end!, shows: marks.putBackDone! },
    { line: "end", from: marks.end!, until: marks.end! + 3 },
  ],
  pieces: [
    { x: transcript.x, y: head.y, width, height: head.height },
    { x: transcript.x, y: linesFrom, width, height: foot - linesFrom, keep: "bottom" },
  ],
  headline: "Cut a video by<br>deleting its words",
  thumbnail: ["Delete the words.", "The video is cut."],
});
