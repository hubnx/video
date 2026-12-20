/// <reference lib="es2025.regexp" />
import { words } from "../src/words.ts";

// The number is unknown until the transcript is ready. Some checks also accept a clip with no long pauses.
const one = RegExp.escape(words.cleanup.cleanUp(1));
const many = words.cleanup.cleanUp(2).split("2").map(RegExp.escape).join("\\d+");
export const cleanUpWithPauses = new RegExp(`^(${one}|${many})$`);
export const cleanUpWithOrWithoutPauses = new RegExp(`^(${one}|${many}|${RegExp.escape(words.cleanup.noPauses)})$`);
