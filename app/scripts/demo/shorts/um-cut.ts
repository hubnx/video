/**
 * The cut of the Short "'um's underlined, cut one click at a time" (films.md row 13), from um.ts's film, as cut.ts cuts
 * every Short: two pieces as wide as the transcript, the clean-up panel's line that counts the possible "um"s, and the
 * transcript from its top, where the underlined "um" is.
 *
 *   taskpolicy -b pnpm exec node scripts/demo/shorts/um-cut.ts     (after um.ts)
 *
 * Into video/local/films/um/cut/.
 */
import { type Box, cutShort, type FilmPlan, filmPlan } from "./cut.ts";

const plan = filmPlan<FilmPlan & { boxes: { transcript: Box; note: Box; um: Box } }>("um");
const { marks } = plan;
const { transcript, note, um } = plan.boxes;
if (um.y + um.height > transcript.y + 300) throw new Error("the um is too far down the transcript for the second piece");
// Both as wide as the transcript, its scroll bar (its last 12 pixels) left out.
const across = { x: transcript.x, width: transcript.width - 12 };
await cutShort({
  name: "um",
  plan,
  lines: {
    hook: "Here's how to cut the ums out of a talk.",
    point: "Each possible um is underlined in the transcript.",
    cut: "Click it, and it's cut. Listen.",
    end: "Click it again to put it back. It's free, for Mac, Windows and Linux.",
  },
  steps: [
    { line: "hook", from: marks.hook!, until: marks.point! - 0.05 },
    { line: "point", from: marks.point!, until: marks.cut! - 0.05, shows: marks.hover! },
    { line: "cut", from: marks.cut! - 0.3, until: marks.play! - 0.05, shows: marks.cutDone! },
    { line: null, from: marks.play!, until: marks.played! },
    { line: "end", from: marks.played!, until: marks.end! + 3 },
  ],
  pieces: [{ ...across, y: note.y - 6, height: note.height + 12 }, { ...across, y: transcript.y, height: transcript.height }],
  headline: "Cut the ums<br>out of your talk",
  thumbnail: ["Ums underlined.", "One click cuts each."],
});
