import type { Edit, InOutRange, Marker } from "../shared/project.ts";
import type { Flicks } from "../shared/time.ts";

function byTime(first: Marker, second: Marker): number {
  return first.at - second.at;
}

export function addMarker(edit: Edit, marker: { id: string; at: Flicks; name?: string }): boolean {
  if (!marker.id || marker.at < 0 || edit.markers.some((each) => each.id === marker.id)) return false;
  edit.markers.push({ id: marker.id, at: marker.at, name: marker.name ?? "" });
  edit.markers.sort(byTime);
  return true;
}

export function renameMarker(edit: Edit, id: string, name: string): boolean {
  const marker = edit.markers.find((each) => each.id === id);
  if (!marker || marker.name === name) return false;
  marker.name = name;
  return true;
}

export function moveMarker(edit: Edit, id: string, at: Flicks): boolean {
  const marker = edit.markers.find((each) => each.id === id);
  if (!marker || at < 0 || marker.at === at) return false;
  marker.at = at;
  edit.markers.sort(byTime);
  return true;
}

export function removeMarker(edit: Edit, id: string): boolean {
  const index = edit.markers.findIndex((each) => each.id === id);
  if (index < 0) return false;
  edit.markers.splice(index, 1);
  return true;
}

export function nextMarker(markers: readonly Marker[], from: Flicks): Marker | null {
  return markers.find((marker) => marker.at > from) ?? null;
}

export function previousMarker(markers: readonly Marker[], from: Flicks): Marker | null {
  return markers.findLast((marker) => marker.at < from) ?? null;
}

export function setInPoint(edit: Edit, at: Flicks, timelineEnd: Flicks): boolean {
  if (at < 0 || timelineEnd <= 0 || at >= timelineEnd) return false;
  const out = edit.inOut && at < edit.inOut.out ? edit.inOut.out : timelineEnd;
  return setInOutRange(edit, { in: at, out });
}

export function setOutPoint(edit: Edit, at: Flicks): boolean {
  if (at <= 0) return false;
  const start = edit.inOut && at > edit.inOut.in ? edit.inOut.in : 0 as Flicks;
  return setInOutRange(edit, { in: start, out: at });
}

export function setInOutRange(edit: Edit, range: InOutRange | null): boolean {
  if (range && (range.in < 0 || range.out <= range.in)) return false;
  if (edit.inOut?.in === range?.in && edit.inOut?.out === range?.out) return false;
  edit.inOut = range;
  return true;
}

export function clearInOut(edit: Edit): boolean {
  return setInOutRange(edit, null);
}
