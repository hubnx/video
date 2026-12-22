/** Keep the reading position in words so rewrapping the script doesn't lose the reader's place. */
export interface Prompter {
  readonly words: number;
  readonly position: number;
  readonly running: boolean;
  readonly wordsPerMinute: number;
}

export const PROMPTER_SPEED = { min: 60, max: 240, step: 10, standard: 150 } as const;

function roundedSpeed(wordsPerMinute: number): number {
  const { min, max, step } = PROMPTER_SPEED;
  return Math.min(max, Math.max(min, Math.round(wordsPerMinute / step) * step));
}

export function prompterFor(script: string, wordsPerMinute: number = PROMPTER_SPEED.standard): Prompter {
  const words = script.match(/\S+/g)?.length ?? 0;
  return { words, position: 0, running: false, wordsPerMinute: roundedSpeed(wordsPerMinute) };
}

export function playPrompter(prompter: Prompter): Prompter {
  return { ...prompter, running: prompter.position < prompter.words };
}

export function pausePrompter(prompter: Prompter): Prompter {
  return { ...prompter, running: false };
}

export function restartPrompter(prompter: Prompter): Prompter {
  return { ...prompter, position: 0, running: false };
}

export function setPrompterSpeed(prompter: Prompter, wordsPerMinute: number): Prompter {
  return { ...prompter, wordsPerMinute: roundedSpeed(wordsPerMinute) };
}

export function advancePrompter(prompter: Prompter, elapsedSeconds: number): Prompter {
  if (!prompter.running) return { ...prompter };
  const position = Math.min(prompter.words, prompter.position + (prompter.wordsPerMinute / 60) * elapsedSeconds);
  return { ...prompter, position, running: position < prompter.words };
}

/** Each line takes as long to scroll past as its own words take to read. */
export function scrollLine(lineStarts: readonly number[], words: number, position: number): number {
  if (position >= words) return lineStarts.length;

  // Find the last line starting at or before the reading position without scanning the script every frame.
  let line = 0;
  let after = lineStarts.length;
  while (line + 1 < after) {
    const middle = Math.floor((line + after) / 2);
    if (lineStarts[middle]! <= position) line = middle;
    else after = middle;
  }
  const start = lineStarts[line]!;
  const end = lineStarts[after] ?? words;
  return line + (position - start) / (end - start);
}
