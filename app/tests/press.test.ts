/** What waits for the mouse button to be let go (src/press.ts): done once, and at once when nothing is being pressed. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { afterPress } from "../src/press.ts";

afterEach(() => vi.unstubAllGlobals());

/** A page with the mouse down on something, or not. */
function pageWith(pressed: boolean): EventTarget {
  const page = new EventTarget();
  vi.stubGlobal("document", { addEventListener: page.addEventListener.bind(page), querySelector: () => (pressed ? {} : null) });
  return page;
}

describe("afterPress", () => {
  it("does it at once when nothing is being pressed", () => {
    pageWith(false);
    const work = vi.fn();
    afterPress(work);
    expect(work).toHaveBeenCalledTimes(1);
  });

  it.each(["pointerup", "pointercancel"])("does it once, at the first %s, before what was pressed hears of it", (end) => {
    const page = pageWith(true);
    const done: string[] = [];
    afterPress(() => done.push("work"));
    page.addEventListener(end, () => done.push("click"));
    expect(done).toEqual([]);
    page.dispatchEvent(new Event(end));
    expect(done).toEqual(["work", "click"]);
    for (const later of ["pointerup", "pointercancel"]) page.dispatchEvent(new Event(later));
    expect(done.filter((each) => each === "work")).toHaveLength(1);
  });
});
