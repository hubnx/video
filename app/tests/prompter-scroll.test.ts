import { describe, expect, it } from "vitest";
import {
  advancePrompter, pausePrompter, playPrompter, prompterFor, restartPrompter, scrollLine, setPrompterSpeed,
} from "../src/prompter-scroll.ts";

describe("constant speed prompter", () => {
  it("counts words separated by whitespace and starts stopped at 150 words a minute", () => {
    expect(prompterFor("one two  three\nfour")).toEqual({ words: 4, position: 0, running: false, wordsPerMinute: 150 });
    expect(prompterFor("").words).toBe(0);
    expect(playPrompter(prompterFor(" \t\n")).running).toBe(false);
  });

  it("keeps fractions of a word so splitting a time step keeps the same pace", () => {
    const start = playPrompter(prompterFor("word ".repeat(200)));
    expect(advancePrompter(start, 60).position).toBe(150);
    const halfway = advancePrompter(start, 5);
    expect(halfway.position).toBe(12.5);
    const tenSeconds = advancePrompter(start, 10);
    expect(tenSeconds.position).toBe(25);
    expect(advancePrompter(halfway, 5)).toEqual(tenSeconds);
  });

  it("stops on the last word even when a step would go past it, and stays stopped on play", () => {
    const start = playPrompter(prompterFor("one two three four five"));
    const end = advancePrompter(start, 2);
    expect(end.position).toBe(5);
    expect(end.running).toBe(false);
    expect(advancePrompter(start, 3)).toEqual(end);
    expect(playPrompter(end)).toEqual(end);
  });

  it("holds its place while paused, resumes there and restarts stopped at the chosen speed", () => {
    const start = prompterFor("one two three four", 60);
    const paused = pausePrompter(advancePrompter(playPrompter(start), 1));
    expect(paused.running).toBe(false);
    expect(advancePrompter(paused, 10)).toEqual(paused);
    const resumed = advancePrompter(playPrompter(paused), 1);
    expect(resumed.position).toBe(2);
    expect(restartPrompter(resumed)).toEqual(start);
  });

  it("rounds and limits the speed both at setup and when changing it", () => {
    for (const [requested, expected] of [[154, 150], [155, 160], [10, 60], [1000, 240]] as const) {
      expect(prompterFor("one", requested).wordsPerMinute).toBe(expected);
      expect(setPrompterSpeed(prompterFor("one"), requested).wordsPerMinute).toBe(expected);
    }
  });

  it("changes pace from the current position without changing any earlier state", () => {
    const start = Object.freeze(prompterFor("word ".repeat(10)));
    const playing = Object.freeze(playPrompter(start));
    const reading = Object.freeze(advancePrompter(playing, 1));
    const faster = setPrompterSpeed(reading, 240);
    expect(faster.position).toBe(2.5);
    expect(advancePrompter(faster, 1).position).toBe(6.5);
    expect(pausePrompter(reading)).not.toBe(reading);
    expect(restartPrompter(reading)).not.toBe(reading);
    expect(advancePrompter(start, 1)).not.toBe(start);
  });
});

describe("scrollLine", () => {
  it("uses each line's word count, including the shorter final line, and stops at the bottom", () => {
    const starts = Object.freeze([0, 5, 10]);
    expect(scrollLine(starts, 14, 0)).toBe(0);
    expect(scrollLine(starts, 14, 2.5)).toBe(0.5);
    expect(scrollLine(starts, 14, 5)).toBe(1);
    expect(scrollLine(starts, 14, 12)).toBe(2.5);
    expect(scrollLine(starts, 14, 14)).toBe(3);
    expect(scrollLine(starts, 14, 20)).toBe(3);
  });
});
