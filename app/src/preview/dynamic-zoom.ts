import type { Zoom } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";
import { zoomedView } from "../shorts/view.ts";
import type { View } from "./compositor.ts";

/** The anchor is in fractions of the upright picture, even when the base shows only a short's window. */
type Endpoint = Pick<Zoom, "centre" | "scale">;

export interface DynamicZoom {
  base: View;
  duration: Flicks;
  start: Endpoint;
  end: Endpoint;
  motion: "linear" | "ease-in-out";
}

function endpointView(base: View, { centre, scale }: Endpoint): View {
  if (!Number.isFinite(scale) || scale < 1) throw new Error("DYNAMIC_ZOOM_INVALID_SCALE");
  return zoomedView(base, centre, scale);
}

/** Prepare the move once so a seek and continuous playback give the same view at any elapsed clip time. */
export function dynamicZoom({ base, duration, start, end, motion }: DynamicZoom): (elapsed: Flicks) => View {
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("DYNAMIC_ZOOM_INVALID_DURATION");
  const from = endpointView(base, start);
  const to = endpointView(base, end);
  const leftChange = to.left - from.left;
  const topChange = to.top - from.top;
  const widthChange = to.width - from.width;
  const heightChange = to.height - from.height;

  return (elapsed) => {
    if (elapsed <= 0) return { ...from };
    if (elapsed >= duration) return { ...to };

    // One weight for the whole rectangle keeps its aspect and every edge inside the base.
    const t = elapsed / duration;
    const weight = motion === "linear" ? t : t * t * (3 - 2 * t);
    return {
      left: from.left + leftChange * weight,
      top: from.top + topChange * weight,
      width: from.width + widthChange * weight,
      height: from.height + heightChange * weight,
    };
  };
}
