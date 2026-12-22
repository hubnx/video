/**
 * Does something once the mouse button that's down is let go, or at once when none is. What changes on screen while something
 * is being pressed can move it from under the mouse, and then the press does nothing. The click comes after this: whatever it
 * does finds the change made.
 */
export function afterPress(work: () => void): void {
  if (!document.querySelector(":active")) return work();
  const letGo = new AbortController();
  for (const end of ["pointerup", "pointercancel"]) {
    document.addEventListener(end, () => {
      letGo.abort();
      work();
    }, { capture: true, signal: letGo.signal });
  }
}
