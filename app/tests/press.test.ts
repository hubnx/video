/** What waits for the mouse button to be let go (src/press.ts): done once, and at once when nothing is being pressed. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { afterPress } from "../src/press.ts";

afterEach(() => vi.unstubAllGlobals());

/** A page with the mouse down on something, or not. As in a browser, its capture listeners hear an event first, then what the
 * event is on, then its other listeners. */
function pageWith(pressed: boolean) {
  const [capture, target, bubble] = [new EventTarget(), new EventTarget(), new EventTarget()];
  vi.stubGlobal("document", {
    addEventListener: (name: string, heard: EventListener, options?: AddEventListenerOptions) =>
      (options?.capture ? capture : bubble).addEventListener(name, heard, options),
    querySelector: () => (pressed ? {} : null),
  });
  return { target, send: (name: string) => [capture, target, bubble].forEach((each) => each.dispatchEvent(new Event(name))) };
}

describe("afterPress", () => {
  it("does it at once when nothing is being pressed", () => {
    pageWith(false);
    const work = vi.fn();
    afterPress(work);
    expect(work).toHaveBeenCalledTimes(1);
  });

  it.each(["pointerup", "pointercancel"])("does it once, at the first %s, before what was pressed hears of it", (end) => {
    const { target, send } = pageWith(true);
    const done: string[] = [];
    target.addEventListener(end, () => done.push("click"));
    afterPress(() => done.push("work"));
    expect(done).toEqual([]);
    send(end);
    expect(done).toEqual(["work", "click"]);
    for (const later of ["pointerup", "pointercancel"]) send(later);
    expect(done.filter((each) => each === "work")).toHaveLength(1);
  });
});
