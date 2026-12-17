/**
 * A film, or a picture for the site, shows only what people can download (hubnx-apps docs/brand.md › Words promise only what's released): before a
 * take, the app's code here is compared with the latest release's. Where nothing differs, the take is of the release;
 * where something does, filming stops until FILM_NOT_SHOWN says why none of it is in the shot (a link in Settings, in a
 * Short that never opens Settings). The answer goes beside the take, in filmed-from.json.
 */
import { execFileSync } from "node:child_process";
import { appFolder } from "../start.ts";

/** What the app's window and main process are built from: a change elsewhere (tests, checks) never reaches the screen. */
const APP_CODE = ["src", "electron"];

export interface FilmedFrom {
  commit: string;
  release: string;
  /** The app's files that differ from the release's, uncommitted and new ones too. */
  changedSinceRelease: string[];
  /** Why none of those changes is in the shot; absent where there are none. */
  notShownBecause?: string;
}

/** The record for a take, or an error naming the unreleased files when nobody has said they aren't in the shot. */
export function filmedFrom(code: Pick<FilmedFrom, "commit" | "release" | "changedSinceRelease">, notShown = ""): FilmedFrom {
  const { commit, release, changedSinceRelease } = code;
  if (changedSinceRelease.length === 0) return { commit, release, changedSinceRelease };
  const reason = notShown.trim();
  if (!reason) {
    throw new Error(`the app here isn't ${release}, which people download: ${changedSinceRelease.join(", ")} changed since. `
      + "Read the changes; if one is in the shot, film the release instead, else say why none is: FILM_NOT_SHOWN=\"…\"");
  }
  return { commit, release, changedSinceRelease, notShownBecause: reason };
}

/** Reads the app's code as it stands: its commit, the latest release and what differs from it. */
export function codeHere(): Pick<FilmedFrom, "commit" | "release" | "changedSinceRelease"> {
  const git = (...args: string[]) => execFileSync("git", args, { cwd: appFolder, encoding: "utf8" }).trim();
  const lines = (text: string) => text.split("\n").filter(Boolean);
  const release = git("describe", "--tags", "--abbrev=0");
  const changed = lines(git("diff", "--name-only", "--relative", release, "--", ...APP_CODE));
  const unadded = lines(git("ls-files", "--others", "--exclude-standard", "--", ...APP_CODE));
  return { commit: git("rev-parse", "HEAD"), release, changedSinceRelease: [...changed, ...unadded] };
}
