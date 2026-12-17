import { expect, test } from "vitest";
import { filmedFrom } from "../scripts/demo/filmed-from.ts";

const release = { commit: "abc1234", release: "v1.2.1", changedSinceRelease: [] };
const ahead = { ...release, changedSinceRelease: ["src/settings-view.ts"] };

test("a take of the released app needs no reason", () => {
  expect(filmedFrom(release)).toEqual(release);
});

test("an unreleased change stops the take, named with the release it differs from", () => {
  expect(() => filmedFrom(ahead)).toThrow(/v1\.2\.1.*src\/settings-view\.ts/);
  expect(() => filmedFrom(ahead, "  ")).toThrow(/FILM_NOT_SHOWN/);
});

test("a reason lets the take go on and is kept with it", () => {
  expect(filmedFrom(ahead, "Settings never opens in this Short")).toEqual({ ...ahead, notShownBecause: "Settings never opens in this Short" });
});
