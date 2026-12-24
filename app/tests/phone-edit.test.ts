import { describe, expect, it } from "vitest";
import { lineAt, pauses, placeOf, TOOLS, untouched } from "../phone/edit.ts";
import { History } from "../src/edit/history.ts";
import { segments, timelineLength } from "../src/edit/timeline.ts";
import { flicksOf as s, secondsOf } from "../src/shared/time.ts";

function session(splits: number[] = []) {
  const history = new History({ ...untouched(), splits: splits.map(s) });
  const parts = () => segments(history.state, "film", s(10));
  const at = (moment: number) => lineAt(parts(), s(moment), 25);
  const pieces = () => parts().map(part => [secondsOf(part.from), secondsOf(part.to)]);
  return { history, parts, at, pieces };
}

describe("the piece under the line", () => {
  // Null is a disabled tool. Each other entry is the pieces after pressing that tool.
  const first = [0, 4], last = [4, 10];
  const cases = [
    { splits: [], moment: 0, results: [null, null, null, null] },
    { splits: [], moment: 4.039, results: [[first, last], [last], [first], null] },
    { splits: [], moment: 10, results: [null, null, null, null] },
    { splits: [4], moment: 0, results: [null, null, [last], [last]] },
    { splits: [4], moment: 2, results: [[[0, 2], [2, 4], last], [[2, 4], last], [[0, 2], last], [last]] },
    { splits: [4], moment: 4, results: [null, null, [first], [first]] },
    { splits: [4], moment: 6, results: [[first, [4, 6], [6, 10]], [first, [6, 10]], [first, [4, 6]], [first]] },
    { splits: [4], moment: 10, results: [null, [first], null, [first]] },
  ];
  for (const { splits, moment, results } of cases) {
    for (const [i, tool] of TOOLS.entries()) {
      it(tool + " at " + moment + " with " + (splits.length + 1) + " pieces", () => {
        const { at, history, pieces, parts } = session(splits);
        const initial = pieces();
        const { tools, time } = at(moment);
        const change = tools[tool];
        expect(!!change).toBe(!!results[i]);
        if (!change) return;
        history.change(change);
        expect(pieces()).toEqual(results[i]);
        if (tool !== "split") expect(history.state.removed[0]!.reason).toBe("deleted");
        const kept = results[i]!;
        const expected = kept.reduce((sum, piece) => sum + Math.max(0, Math.min(secondsOf(time), piece[1]!) - piece[0]!), 0);
        const position = placeOf(parts(), time);
        expect(position).toBe(s(expected));
        const after = lineAt(parts(), position, 25);
        history.undo();
        expect(pieces()).toEqual(initial);
        expect(placeOf(parts(), after.time)).toBe(after.time);
        history.redo();
        expect(placeOf(parts(), after.time)).toBe(position);
      });
    }
  }

  it("undo stands at the surviving picture, including when the middle piece disappeared", () => {
    const { history, parts, at } = session([2, 6]);
    history.change(at(3).tools.deletePiece!);
    expect(placeOf(parts(), s(3))).toBe(s(2));
    expect(at(2).time).toBe(s(6));
    history.undo();
    expect(placeOf(parts(), s(6))).toBe(s(6));
    history.redo();
    expect(placeOf(parts(), s(6))).toBe(s(2));
    history.change(edit => { edit.shape = "1:1"; });
    expect(placeOf(parts(), s(6))).toBe(s(2));
  });
});

describe("Pauses", () => {
  const levels = new Float32Array(500).fill(-10).fill(-90, 50, 150).fill(-90, 200, 300);
  it("takes both pauses out once and restores them in one undo", () => {
    const { history, at, parts, pieces } = session();
    const proposal = pauses(history.state, timelineLength(parts()), levels);
    if (typeof proposal === "string") throw Error(proposal);
    expect(proposal).toMatchObject({ count: 2, saved: s(3) });
    history.change(proposal.change);
    expect(pieces()).toEqual([[0, 1.25], [2.75, 4.25], [5.75, 10]]);
    expect(at(1.25).time).toBe(s(2.75));
    expect(at(1.25).tools.split).toBeNull();
    expect(history.state.removed.map(cut => cut.reason)).toEqual(["silence", "silence"]);
    expect(placeOf(parts(), s(7))).toBe(s(4));
    expect(pauses(history.state, timelineLength(parts()), levels)).toBe("none");
    history.undo();
    expect(pieces()).toEqual([[0, 10]]);
    history.redo();
    expect(placeOf(parts(), s(7))).toBe(s(4));
  });

  it("counts only the time still in the video", () => {
    const { history, parts, at } = session();
    history.change(at(5).tools.cutLeft!);
    expect(pauses(history.state, timelineLength(parts()), levels)).toMatchObject({ count: 1, saved: s(.75) });
  });

  it("distinguishes all quiet, no pauses and no sound", () => {
    expect(pauses(untouched(), s(10), new Float32Array(500).fill(-100))).toBe("allQuiet");
    expect(pauses(untouched(), s(10), new Float32Array(500))).toBe("none");
    expect(pauses(untouched(), s(10), null)).toBe("noSound");
  });
});
