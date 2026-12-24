/** Back to the page this one was opened from, not to a new copy of it: the phone's own Back would then lead out of the editor to
 * here, and a video still being copied in would be lost. */
import { required } from "../src/dom.ts";

required<HTMLAnchorElement>("main > a").onclick = event => {
  if (history.length < 2) return;
  event.preventDefault();
  history.back();
};
