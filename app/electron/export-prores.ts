/** FFmpeg arguments for Apple ProRes 4:2:2 in QuickTime with optional 24-bit PCM sound. */
import { videoInputsAndSound, type SoundPlan } from "./export-sound.ts";

export const PRORES_PROFILES = ["proxy", "lt", "422", "422hq"] as const;
export type ProResProfile = (typeof PRORES_PROFILES)[number];
export const PRORES_EXTENSION = ".mov";
export const PRORES_AUDIO_CODEC = "pcm_s24le";

const PROFILE_NUMBERS = { proxy: 0, lt: 1, "422": 2, "422hq": 3 } as const;

export function proresProfileNumber(profile: ProResProfile): 0 | 1 | 2 | 3 {
  return PROFILE_NUMBERS[profile];
}

export function proresArguments(
  video: string, plan: SoundPlan, filterFile: string, output: string, profile: ProResProfile = "422",
): string[] {
  const start = videoInputsAndSound(video, plan, filterFile, ["-c:a", PRORES_AUDIO_CODEC]);
  return [...start, "-c:v", "prores_ks", "-profile:v", String(proresProfileNumber(profile)),
    "-vendor", "apl0", "-pix_fmt", "yuv422p10le", "-movflags", "+faststart", "-f", "mov", output];
}
