/**
 * Checks that a released Windows or Linux copy updates itself to the next release (electron/updates.ts), the whole
 * way, with the releases' own files: the older installed as a person installs it (.github/workflows/update-check.yml
 * does that, then runs this), the newer's feed and files served here as the website serves them (a single byte range
 * too, as CloudFront answers one). The older copy opens behind, reading updates
 * from here (VIDEO_UPDATE_FEED); its notice must say the newer is ready; Restart now; then the newer must be in the
 * older's place and open: on Windows the same program at the newer version, on Linux the newer AppImage under its own
 * name in the older's folder, the older gone. The Mac's is scripts/check-update.ts. The result is one
 * UPDATE_CHECK_RESULT line (GitHub keeps only logs: the project's rules › Traps).
 *
 *   pnpm exec node scripts/check-installed-update.ts --program <the older's program or AppImage> \
 *     --serve <a folder with the newer's feed and files> --version <the newer's version>
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";
import { _electron as electron } from "playwright-core";
import { words } from "../src/words.ts";
import { INSTALLED_NAME, RELEASE_FILES, UPDATE_FILES } from "./release-files.ts";
import { appFolder, electronEnvironment } from "./start.ts";

const { values } = parseArgs({ options: { program: { type: "string" }, serve: { type: "string" }, version: { type: "string" } } });
if (!values.program || !values.serve || !values.version) throw new Error("check-installed-update --program <path> --serve <folder> --version <x.y.z>");
if (process.platform !== "win32" && process.platform !== "linux") throw new Error("Windows and Linux only: the Mac's is check-update.ts");
const program = path.resolve(values.program);
const served = path.resolve(values.serve);
const newer = values.version;
const target = process.platform === "win32" ? "win-x64" : "linux-x64";
const PORT = 4167; // video's block (hubnx-apps docs/registry.md), as check-update.ts
const data = path.resolve(appFolder, "..", "local", "update-check", "data");

async function waitFor(what: string, seconds: number, done: () => boolean): Promise<void> {
  for (const started = Date.now(); !done(); await sleep(1000)) {
    if (Date.now() - started > seconds * 1000) throw new Error(`UPDATE_CHECK_TIMED_OUT: ${what}, after ${seconds} s`);
  }
}

function powershell(command: string): string {
  return execFileSync("powershell", ["-NoProfile", "-Command", command], { encoding: "utf8" }).trim();
}

/** A Windows program file's version, as electron-builder stamps it (1.0.1, or 1.0.1.0 where Windows wants four parts). */
function windowsVersion(file: string): string {
  return existsSync(file) ? powershell(`(Get-Item -LiteralPath '${file.replaceAll("'", "''")}').VersionInfo.ProductVersion`).replace(/^(\d+\.\d+\.\d+)\.0$/, "$1") : "";
}

/** Windows' paths are the same in any case. */
const samePath = (one: string, other: string) =>
  process.platform === "win32" ? path.resolve(one).toLowerCase() === path.resolve(other).toLowerCase() : path.resolve(one) === path.resolve(other);

/** Every process of the app's, for a failure's report. */
function processes(): string {
  try {
    return process.platform === "win32"
      ? powershell(`Get-CimInstance Win32_Process -Filter "Name='${INSTALLED_NAME}.exe' OR Name LIKE 'hubnx-Video-Setup%'" | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $($_.CommandLine)" }`)
      : execFileSync("sh", ["-c", `ps -eo pid,ppid,etimes,args | grep -E 'mount_|AppImage|${INSTALLED_NAME}' | grep -v grep`], { encoding: "utf8" }).trim();
  } catch {
    return "(none)";
  }
}

/** The app's main processes open now: each one's program and version. Chromium's helpers (--type=…) aren't the app. */
function appsOpen(): { pid: number; program: string; version: string }[] {
  if (process.platform === "win32") {
    const lines = powershell(`Get-CimInstance Win32_Process -Filter "Name='${INSTALLED_NAME}.exe'" | Where-Object { $_.CommandLine -notmatch '--type=' } | ForEach-Object { "$($_.ProcessId)|$($_.ExecutablePath)" }`);
    return lines.split(/\r?\n/).filter(Boolean).map((line) => {
      const [pid, file] = line.split("|") as [string, string];
      return { pid: Number(pid), program: file, version: windowsVersion(file) };
    });
  }
  // An AppImage's runtime mounts its contents and runs the app from there; its desktop entry names the version.
  let pids: string[];
  try {
    pids = execFileSync("pgrep", ["-f", `^/tmp/\\.mount_[^ ]+/${INSTALLED_NAME}( |$)`], { encoding: "utf8" }).trim().split("\n");
  } catch {
    return []; // none: pgrep exits 1
  }
  return pids.flatMap((pid) => {
    try {
      const args = readFileSync(`/proc/${pid}/cmdline`, "utf8").split("\0");
      if (args.some((arg) => arg.startsWith("--type="))) return [];
      const mount = path.dirname(args[0]!);
      const entry = readdirSync(mount).find((name) => name.endsWith(".desktop"));
      const version = entry ? readFileSync(path.join(mount, entry), "utf8").match(/^X-AppImage-Version=(.+)$/m)?.[1] ?? "" : "";
      return [{ pid: Number(pid), program: mount, version }];
    } catch {
      return []; // gone while being looked at
    }
  });
}

/** Whether an AppImage file's own runtime is running: what serves its mounted contents to the app inside. */
function imageRunning(image: string): boolean {
  return readdirSync("/proc").filter((name) => /^\d+$/.test(name)).some((pid) => {
    try {
      return readFileSync(`/proc/${pid}/cmdline`, "utf8").split("\0")[0] === image;
    } catch {
      return false;
    }
  });
}

// The newer's feed, and the file it names, as the release made them.
const feed = readFileSync(path.join(served, UPDATE_FILES[target](newer).feed), "utf8");
const value = (key: string) => feed.match(new RegExp(`^${key}: '?([^'\\n]+)'?$`, "m"))?.[1];
if (value("version") !== newer || value("path") !== RELEASE_FILES[target](newer)) throw new Error(`UPDATE_FEED_WRONG: it names ${value("version")} ${value("path")}, not ${newer}'s ${RELEASE_FILES[target](newer)}`);

// Served by name, whole or by one byte range (Range: bytes=a-b), as CloudFront serves the downloads.
const requests: string[] = [];
const server = createServer((request, response) => {
  const name = path.basename(new URL(request.url ?? "/", `http://127.0.0.1:${PORT}/`).pathname);
  const file = path.join(served, name);
  if (!existsSync(file) || !statSync(file).isFile()) {
    requests.push(`${name} 404`);
    return void response.writeHead(404).end();
  }
  const size = statSync(file).size;
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
  if (range) {
    const start = Number(range[1]);
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    requests.push(`${name} 206`);
    response.writeHead(206, { "Content-Length": end - start + 1, "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes" });
    return void (request.method === "HEAD" ? response.end() : createReadStream(file, { start, end }).pipe(response));
  }
  requests.push(`${name} 200`);
  response.writeHead(200, { "Content-Length": size, "Accept-Ranges": "bytes" });
  if (request.method === "HEAD") return void response.end();
  createReadStream(file).pipe(response);
});
await new Promise<void>((resolve) => server.listen(PORT, "127.0.0.1", resolve));

const started = Date.now();
const seconds = () => Math.round((Date.now() - started) / 1000);
const older = await electron.launch({ executablePath: program, timeout: 180_000,
  env: electronEnvironment({ VIDEO_UPDATE_FEED: `http://127.0.0.1:${PORT}/`, VIDEO_CHECK_DATA: data }) as Record<string, string> });
const olderPid = older.process().pid!;
let olderOpen = true;
older.on("close", () => {
  olderOpen = false;
});
let olderVersion = "";
/** Whether the older app has quit. On Linux, by its own process: the AppImage's runtime, the process started here,
 * goes on serving the mounted contents while anything still uses them, and outlived the app on GitHub's Ubuntu
 * (2026-11-29) while the newer copy it opened ran. */
const olderQuit = () => (process.platform === "linux" ? !appsOpen().some((app) => app.version === olderVersion) : !olderOpen);
let result: Record<string, unknown> = {};
try {
  const page = await older.firstWindow();
  olderVersion = await older.evaluate(({ app }) => app.getVersion());
  const notice = page.locator(".notice");
  const restart = notice.getByRole("button", { name: words.update.restart });
  await restart.or(notice.getByRole("button", { name: words.update.download })).waitFor({ timeout: 10 * 60_000 });
  const said = (await notice.innerText()).replace(/\s+/g, " ");
  if (!(await restart.isVisible()) || !said.includes(newer)) throw new Error(`UPDATE_NOTICE_WRONG: "${said}"`);
  const noticeAfter = seconds();
  // The app quits as the click lands, which can close the page under it.
  await restart.click().catch((error: unknown) => {
    if (!/closed|Target/i.test(String(error))) throw error;
  });
  await waitFor("the older copy to quit", 120, olderQuit);

  let placed: string;
  if (process.platform === "win32") {
    // The installer runs with --updated --force-run, puts the newer in the older's folder, then opens it.
    placed = program;
    await waitFor(`${newer} installed`, 300, () => windowsVersion(program) === newer);
  } else {
    // The newer AppImage takes the older's folder under its own release name (it carries a version), the older gone.
    placed = path.join(path.dirname(program), RELEASE_FILES[target](newer));
    await waitFor(`${path.basename(placed)} in place`, 120, () => existsSync(placed));
    if (existsSync(program)) throw new Error(`UPDATE_LEFT_OLDER: ${program} is still there`);
    const sha512 = createHash("sha512").update(readFileSync(placed)).digest("base64");
    if (sha512 !== value("sha512")) throw new Error(`UPDATE_FILE_WRONG: ${placed} isn't the feed's ${value("path")}`);
    if ((statSync(placed).mode & 0o111) === 0) throw new Error(`UPDATE_NOT_EXECUTABLE: ${placed}`);
  }
  // Windows: the program in the older's place, at the newer version. Linux: the newer AppImage's runtime, and an app
  // inside a mount at the newer version (matching the app to its file through its environment failed on GitHub's
  // Ubuntu, 2026-11-29, with the newer open).
  const newerOpen = () => process.platform === "win32"
    ? appsOpen().some((app) => app.version === newer && app.pid !== olderPid && samePath(app.program, placed))
    : imageRunning(placed) && appsOpen().some((app) => app.version === newer);
  await waitFor(`${newer} open`, 120, newerOpen);
  await sleep(10_000); // still open: a second copy that loses the single-instance lock quits at once
  if (!newerOpen()) throw new Error(`UPDATE_CLOSED_AFTER_RESTART: ${newer} opened, then quit`);
  result = { system: target, from: olderVersion, to: newer, noticeAfter, updatedIn: seconds(), rangeRequests: requests.filter((line) => line.endsWith(" 206")).length, passed: true };
} catch (error) {
  result = { system: target, to: newer, failed: String(error), passed: false };
  console.log(`the app's processes:\n${processes()}\nseen as the app: ${JSON.stringify(appsOpen())}`);
  throw error;
} finally {
  console.log(`served: ${requests.join(", ") || "nothing"}`);
  console.log(`UPDATE_CHECK_RESULT ${JSON.stringify(result)}`);
  // The older only while it's still the app: closing it later could end the installer it started (Windows ends a
  // program's whole tree), and on Linux would wait on its runtime until the newer quits.
  if (!olderQuit()) await Promise.race([older.close().catch(() => undefined), sleep(15_000)]);
  for (const app of appsOpen()) {
    try {
      process.kill(app.pid);
    } catch {
      // gone already
    }
  }
  if (process.platform === "linux") {
    try {
      process.kill(olderPid); // the runtime, once nothing uses its mount
    } catch {
      // gone already
    }
  }
  server.close();
  process.exit(result.passed ? 0 : 1); // never waiting on Playwright's link to a copy that's gone
}
