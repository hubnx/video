/**
 * J, K and L shuttle playback speeds: J plays backwards, K stops and L plays forwards; each further press in the same
 * direction doubles the speed up to 8×, and pressing the opposite direction starts at 1× in that direction.
 */
export const SHUTTLE_SPEEDS = [-8, -4, -2, -1, 0, 1, 2, 4, 8] as const;
export type ShuttleSpeed = (typeof SHUTTLE_SPEEDS)[number];
export const MAX_SHUTTLE_SPEED = 8;
export type ShuttleKey = "j" | "k" | "l";

/** The next shuttle speed after pressing J (backwards), K (stop), or L (forwards). */
export function nextShuttleSpeed(current: ShuttleSpeed, key: ShuttleKey): ShuttleSpeed {
  if (key === "k") return 0;
  if (key === "l") return current <= 0 ? 1 : (Math.min(MAX_SHUTTLE_SPEED, current * 2) as ShuttleSpeed);
  return current >= 0 ? -1 : (Math.max(-MAX_SHUTTLE_SPEED, current * 2) as ShuttleSpeed);
}
