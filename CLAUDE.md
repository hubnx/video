# video (hubnx Video)

A free, open-source video editor for Mac, Windows and Linux: as easy as CapCut, every export free
(4K, no watermark), private, with AI built in through one model switcher: free models on the computer
and online models on the user's own key. Its public name is *hubnx Video* (`docs/plan.md` ›
*Where it ships*); the repo goes public at launch under AGPL-3.0 (hubnx-apps `docs/decisions.md`,
2026-11-17). Shared rules: [../CLAUDE.md](../CLAUDE.md); this app's row and next check:
[../docs/registry.md](../docs/registry.md). Ports 4160–4169.

**One chat, `video`** (the owner, 2026-11-25, as music and agent the same day): it builds, tests and releases; it is
the product manager (`docs/product.md`: the rhythm, gates, scoreboard, gap register, retro); and it is the app's
contact with the owner and every other chat (hubnx-apps `CLAUDE.md` › *Who speaks for whom*). `video assistant` held
the product manager's and contact's part from 2026-11-17 and is closed. Status: `hubnx-apps/local/sessions/video.md`.

## Commands

From `app/`, with pnpm. Every check runs the app behind, never taking the screen (`scripts/start.ts` › `watchFrontmost`
samples the app in front all through and fails if ours ever was; `oursRunning` fails a check that never saw ours);
heavy runs go through `taskpolicy -b`, after `uptime` shows a 1-minute load under 32.

| What | Command |
|---|---|
| Install (then `pnpm exec node node_modules/electron/install.js` once, if Electron's program is missing) | `pnpm install` |
| The pinned FFmpeg for a system, into `local/ffmpeg-for-app/<target>` | `pnpm ffmpeg mac-x64` (or `mac-arm64`, `win-x64`, `linux-x64`) |
| Build FFmpeg from its pinned sources (`ffmpeg/build.sh`): the Macs here, `FFMPEG_JOBS=8` on this shared Mac; Linux and Windows on GitHub, `gh workflow run ffmpeg.yml -f targets='["win-x64"]'`. A new build goes on the release named in `ffmpeg/builds.json`, its SHA-256 pinned there | `FFMPEG_JOBS=8 taskpolicy -b bash ../ffmpeg/build.sh mac-arm64 ../local/ffmpeg-build/out` |
| Build and open the app, in front, for a person | `pnpm dev` |
| Tests · type check | `pnpm test` · `pnpm typecheck` |
| Day 2's import check: eight kinds of clip made by a full FFmpeg (Homebrew's here), read and prepared as the app does | `TEST_FFMPEG=/usr/local/bin/ffmpeg pnpm exec node scripts/check-import.ts` |
| Day 3's preview check: exact frames on 40 random seeks, the picture within a frame of the sound, a sideways phone clip upright | `pnpm build && TEST_FFMPEG=/usr/local/bin/ffmpeg pnpm exec node scripts/check-preview.ts` |
| Day 4's transcript check: a minute of AMI talk heard (the models downloaded once into `local/models/`), its transcript filling in, captions on the picture; screenshots `local/screens/4-transcript-*` | `pnpm build && pnpm exec node scripts/check-transcript.ts` |
| Day 7's export check: a cut clip's frames and sound in sync, a cancelled export leaving nothing, captions in the picture, a minute of 4K HEVC at 4K, an HDR clip through its edit copy; times per computer in `local/export-check/timings.json` | `pnpm build && pnpm exec node scripts/check-export.ts` |
| **Guards, run on any change to the speech engine, the voice detector or the cut code, their numbers logged in `docs/plan.md` › Risks** (local only: the AMI audio never goes in git): the silence cuts against AMI's words, and the filler detectors | `pnpm exec node scripts/check-silences.ts`; the filler check's scripts in `local/filler-check/scripts/` (`results.md` says how) |
| **1.1's gate, on any change to faces, shorts, captions' looks or punch-ins**: five clips with known face positions (still, walking, two people, leaving the frame, no face), the speaker inside the 9:16 window at every sampled moment and the window still where nothing moves; a talk exported as a short at 1080 × 1920, in sync, captions in the lower third; no web request from the window got past its CSP | `pnpm build && TEST_FFMPEG=/usr/local/bin/ffmpeg pnpm exec node scripts/check-shorts.ts` |
| **1.2's check, on any change to the transcript, its keys or word cuts**: a real talk's words selected, cut, put back, found, undone and redone; the export as long as the preview; axe-core on the transcript; with `--hour`, the hour talk's Delete, undo, spacing and frame times (normal priority, not `taskpolicy -b`) | `pnpm build && pnpm exec node scripts/check-word-cuts.ts [--hour]` |
| Screenshots of every screen, four window sizes, light and dark, into `local/screens/` (1.1's from the shorts check's talk clip: run that first) | `pnpm build && pnpm exec node scripts/screens.ts` |
| Voice clean-up's speed, for the estimate on its switch (`src/shared/voice-speed.ts`): here at normal priority, and GitHub's three with `gh workflow run voice-speed.yml` | `pnpm exec node scripts/time-voice.ts` |
| WebCodecs' encoders and decoders at 1080p and 4K, here (`local/probe/`); GitHub's three with `gh workflow run probe.yml` | `pnpm probe` |
| The 4K HEVC proxy and edit-copy times (`local/edit-copy-timing/`); GitHub's Windows and Ubuntu with `gh workflow run edit-copy-timing.yml` | `pnpm exec node scripts/time-edit-copy.ts ../local/edit-copy-timing/hevc-4k-10min.mov 60` |
| Package (unsigned for checks; `--signed` signs and notarizes the Macs), into `local/release/<target>/`: a release builds all four here | `pnpm build && pnpm package mac-x64` |
| Day 8's feedback check: a problem report and the day-7 check-in read by a stand-in on this Mac (never hubnx.com), the check-in's body then accepted by hubnx.com's dry run | `pnpm build && pnpm exec node scripts/check-feedback.ts` |
| **Before every release, the fresh-install check**: the release's own packages installed on GitHub's Windows, Ubuntu (AppImage, and the .deb opens) and Apple-chip Mac (notarized and stapled), each captioning, cleaning up and exporting a talk clip with the flash and beep in sync; minutes to first export in each log's `FRESH_INSTALL_RESULT` line. The Intel Mac here, on its package | `gh workflow run fresh-install.yml -f tag=v1.0.0 [-f systems="windows ubuntu"]` · here: `pnpm exec node scripts/check-fresh-install.ts --program "../local/release/mac-x64/mac/hubnx Video.app/Contents/MacOS/hubnx Video" --speech <wav> --said "<its words>"` |
| **The update check, whenever the updater changes**: an older signed Intel copy, installed from its disk image, finds a newer on a server here, downloads it, restarts into it (about 10 min, most of it zipping) | `pnpm build && pnpm exec node scripts/check-update.ts` |
| **The Windows and Linux update check, before a release reaches installed copies**: the last release installed on GitHub's Windows (its installer) and Ubuntu (its AppImage), updated to this one from this release's own feed and files served on the machine (byte ranges too, so only changed blocks download), the newer then in the older's place and open; Ubuntu also records whether the AppImage opens under a stock desktop's user-namespace rule (`SANDBOX_PROBE`). Result in each log's `UPDATE_CHECK_RESULT` line | `gh workflow run update-check.yml -f from=v1.0.0 -f to=v1.0.1` |
| Open a package behind and check FFmpeg runs inside it; GitHub's Windows, Ubuntu (and Apple-chip Mac with `-f mac=true`) with `gh workflow run package-check.yml` | `pnpm check-package mac-x64` |
| Redraw `build-resources/icon.png` and the site's icons (`site/public/`) from `../brand/icon.svg` | `pnpm exec node scripts/render-icons.ts` |
| **A Short for the channel** (films.md in `local/video/youtube/`), while the Mac is idle: each Short's own two scripts on the shared harness (`scripts/demo/shorts/film.ts` films any Short and saves its plan, `cut.ts` cuts it: narration, theme, the window's pieces, captions file; a step that would cut off its click refuses, so it's filmed again), then the app makes it (`finish.ts`: Short on, its captions burned in) and hubnx's normaliser. Outputs in `local/films/<slug>/`, logs in `local/films/logs/`; the upload by hubnx's `youtube-one.mjs` with the spec's `publishAt` | `pnpm build`; `taskpolicy -b pnpm exec node scripts/demo/shorts/words.ts`, then `words-cut.ts`, then `finish.ts ../local/films/words/cut/words-cut.mov ../local/films/words/final/words.mp4` (each with `TEST_FFMPEG=/usr/local/bin/ffmpeg`); read the `.heard.txt` it prints against the narration before uploading |
| **A release, in order** (each step's log in `local/release-logs/v<version>/`; heavy steps under `taskpolicy -b`) | Bump `app/package.json`'s version (the site reads it); `pnpm build`; `pnpm package mac-x64 --signed`, `mac-arm64 --signed`, `win-x64`, `linux-x64`; `pnpm exec node scripts/release-files.ts > <logs>/release-files.txt`; `pnpm check-package mac-x64`; `git tag v<version>` and push it; `gh release create v<version> -R hubnx/video --prerelease --title "hubnx Video <version>" --notes-file release-notes/<version>.md --verify-tag <release-files.txt's files>`; `gh workflow run fresh-install.yml -f tag=v<version>` and `update-check.yml -f from=<last> -f to=v<version>`, and the Intel fresh install here (below); then `gh release edit v<version> -R hubnx/video --prerelease=false --latest`; from `ops/`, `pnpm run deploy --release` and `pnpm run check-live`. GitHub's Apple-chip runners are sometimes not had ("not acquired … capacity constraints", 2026-12-01): run `-f systems=mac` again |
| **The site's hosting, deploy and live check**: the private `ops/` (`hubnx/video-ops`, cloned here and git-ignored; its own `CLAUDE.md`). Pages only, or pages, packages and update feeds (`app/scripts/release-files.ts` lists them, feeds last) | from `ops/`: `pnpm run deploy` · `pnpm run deploy --release` · `pnpm run check-live` |
| **The website** (`site/`, its own pnpm package; build the app first, whose licences list it carries): build, its tests, and every page at phone, tablet, laptop and wide sizes in both themes into `local/site-screens/` (headless Chrome, the server stopped after) | from `site/`: `pnpm build` · `pnpm test` · `pnpm build && pnpm screens` |

## How it's built

Dependencies point one way: window → preload → main process → FFmpeg.

| Part | Files |
|---|---|
| Window (Vite, plain TypeScript) | `app/src/`: `main.ts` picks the screen; `start-view.ts`, `clip-view.ts`, `preview-view.ts`; `preview/` (`frames.ts` Mediabunny's frames by timestamp, `clock.ts` the sound's clock, `compositor.ts` WebGL2, `player.ts`); `export-view.ts` and `export/` (the picture encoded by WebCodecs through the preview's own compositor and captions, presets, the captions file); `problems.ts` (the window's errors to the log); `words.ts` holds **every word shown**; `shared/` the types both sides use (`app-api.ts`, `media.ts`, `time.ts` in flicks) |
| Main process (Electron) | `app/electron/`: `main.ts` (the window, its messages, `media://`), `clips.ts` (opened files and what's made from them), `probe.ts` (ffprobe's facts), `ffmpeg-jobs.ts` (which copies a clip needs, and FFmpeg's arguments), `jobs.ts` (one FFmpeg at a time, below normal priority), `exports.ts` and `export-sound.ts` (the window's picture written to disk, then FFmpeg adds the cut sound at YouTube's loudness), `media-response.ts` (byte ranges), `paths.ts`, `targets.ts`, `preload.ts` (the only bridge) |
| Website | `site/`: static pages with their shared parts written in at build time (`vite.config.ts`, `src/header.ts`, `src/footer.ts`, `src/downloads.ts` from `app/scripts/release-files.ts`); links, feedback and the licenses list from the public `@hubnx/web-parts` pinned by commit; colours from `brand/colors.css`, as the app's. Out of search (`src/site.ts` › `INDEXED`) until release 1's files are served |
| FFmpeg | `ffmpeg/build.sh` (pinned FFmpeg 9.0.2, x264, zimg; GPLv3, no x265 or nonfree), `ffmpeg/builds.json` (each build's SHA-256), the release `ffmpeg-9.0.2-1` (the builds and their sources: GPL's source offer) |

## Traps

- **VS Code's terminal sets `ELECTRON_RUN_AS_NODE=1`**: `scripts/start.ts` removes it before starting Electron.
- **Node's own TypeScript can't run parameter properties** (`constructor(private x)`): `tsconfig.json` sets
  `erasableSyntaxOnly`, so the type check refuses them.
- **Bash reads a script as it runs**: `ffmpeg/build.sh` runs from a copy of itself, so editing it mid-build is safe.
- **FFmpeg copies a file's rotation into its output under `-noautorotate`**: the jobs pass `-display_rotation:v:0 0`
  and turn the picture themselves, once.
- **zscale needs every colour named** for HDR tone-mapping, or it finds "no path between colorspaces".
- **GitHub's artifact storage for hubnx fills up**: workflows read results from logs and upload to releases.
- **Never hide a build's output** (`> /dev/null`): a failed build leaves the last good one, and checks pass on old code.
- **Backticks inside a shader's comment end its template string**: the build fails, and the old code keeps running.
- **At background priority everything timed runs slow**: under `taskpolicy -b`, as checks run here, the preview's clock
  ran at a third to half real time, and voice clean-up took 41.7 s a minute against 24 s at normal priority
  (2026-11-24). A check waits on the clock's time, never on wall time; a speed that goes into the app or the plan is
  timed at normal priority (`scripts/time-voice.ts`), or on GitHub.
- **Mediabunny's `new Quality(number)` is a 0–1 quality level, not a bitrate**: a bitrate goes in
  `new Quality({ bitrate })`. Its typing accepts any object as a `Quality`, so the type check doesn't catch it, and a
  bitrate taken as a level asks for quantizer mode at level 6.2, which this Mac's hardware encoder refuses ("Encoder
  initialization error"). This Intel Mac's hardware H.264 encoder also refuses `latencyMode: "realtime"`.
- **Plain `node` here is Node 20**, which can't run TypeScript: run scripts with `pnpm exec node`, which uses the
  project's Node 24 (`devEngines`).
- **A check that clears `local/<tool>/` at its start clears a log written there**: keep a run's log outside its own
  folder.
- **Squirrel (the Mac's updater) checks the newer copy's signature against the older's**, so the update check needs
  signed packages; Apple's notary isn't part of it, so `check-update.ts` signs without notarizing.
- **WebCodecs' `hardwareAcceleration: "prefer-hardware"` refuses outright where there's no hardware encoder** (GitHub's
  Windows, VMs, older PCs: "not supported in this environment"): `export-video.ts` asks `canEncodeVideo` and falls back.
- **Chromium keeps its software WebGL (SwiftShader) off unless asked**: without a usable graphics driver there's no
  WebGL2, so the compositor can't start; `main.ts` passes `enable-unsafe-swiftshader`. Under it, on GitHub's Ubuntu,
  a screenshot of the unseen window times out, so the checks' pictures never decide a verdict.
- **The org's free GitHub Actions minutes are shared by every private hubnx repo** (2,000 a month; Windows counts
  twice, Mac ten times) and ran out on 2026-11-25: jobs then don't start at all. Public repos run free. Each job a
  run starts bills at least a minute, even one that skips its steps.
- **A `DOMException` crosses the preload bridge as an empty object** (WebCodecs' errors are DOMExceptions): the window
  describes its own errors (`src/problems.ts`) and the bridge carries only text.
- **An AppImage's runtime outlives its app** (the static runtime, `toolsets.appimage` 1.0.3): the process a check starts
  is the runtime, which goes on serving the mounted contents while anything uses them, so it can run on after the app
  quits. A check watches the app's own process inside the mount (`scripts/check-installed-update.ts`), and never waits
  on Playwright closing the runtime (it hung a GitHub job for 37 minutes, 2026-11-29).
- **GitHub's Ubuntu 24.04 has a stock desktop's rule** `kernel.apparmor_restrict_unprivileged_userns=1`, and the AppImage
  opens under it with its sandbox (the update check's `SANDBOX_PROBE`, 2026-11-29).
- **MediaPipe's web build posts usage numbers to Google every minute** (`odml.pa.googleapis.com/v1/log`: the system,
  the task, its version and timings; found in its bundle 2026-11-25) and has no switch for it. The window may not reach
  the web at all: its CSP allows connections to `media:` only (the detector's WebAssembly and model come through
  `media://app/<name>`, so the window needs no file access either), and the main process refuses and logs any web
  request from it (`window_request_blocked`); `scripts/check-shorts.ts` proves none got through. A new library in
  the window gets the same scrutiny before it ships.
- **A package that ships no licence file stops the build** (the notices collector): its repository's notice goes in
  `build-resources/notices/npm/` and in `atSource` (MediaPipe's in `vite.config.ts`, others in `scripts/app-notices.ts`),
  with the notices of whatever its binary compiles in (MediaPipe's WebAssembly: TensorFlow Lite, Protocol Buffers,
  XNNPACK, FP16, Eigen and others, found by the names in its code).
- **Each check owns its `local/<tool>/` folder and nothing else**: `scripts/check-shorts.ts` empties
  `local/shorts-check/` (all but `downloads/`) every run, which took the real footage kept inside it on 2026-11-30. The
  real footage lives in `local/real-faces/` and `scripts/fetch-real-footage.ts` makes it again.
- **Electron refuses a native add-on's own memory** ("External buffers are not allowed"): sherpa-onnx's `readWave` and
  `Vad.front(true)` hand it over, so the transcriber reads the WAV itself and asks for copies (`front(false)`).

## Documentation

| File | Contains |
|---|---|
| [docs/plan.md](docs/plan.md) | **The build plan**: the promise, the rivals compared, each release, the user's flow, the model switcher, the stack, the build order with proofs, shipping, keep-or-stop numbers, risks and what's been measured |
| [docs/product.md](docs/product.md) | **The product manager's file**: who it's for, the rhythm and its timers' prompts, the four gates, the scoreboard of rivals, the gap register, what we lead with, the last retro |
| [docs/design/](docs/design/) | Each release's design, decided before it's built: what the person does, the parts chosen and why, its proof (`1.1-shorts.md`) |
| [docs/research/](docs/research/) | Competitors' workflows, features, prices and users' complaints; the AI models and online services; the engine's building blocks (2026-11-17) |
| [CONTRIBUTING.md](CONTRIBUTING.md) | For contributors: the contributor agreement, build and test |
| `local/` (not in git) | Outputs kept for later or for an audit, one folder per tool: `probe/`, `edit-copy-timing/` (the clip and the times), `filler-check/` (the measured set, its source and licence, every detector's output), `import-check/`, `preview-check/`, `export-check/` (the exports and their times), `site-screens/`, `voice-speed/`, `screens/`, `release/`, `release-logs/`, `ffmpeg-build/` (sources, logs, builds), `ffmpeg-for-app/`, `icon-options/` (the icon decision's sheet), `research/`, `seo/` (`keywords.csv`: the searches we target, their positions with date and source, the next step; `performance.mjs`: video.hubnx.com's searches, pages and countries from Search Console, read-only, each run's result dated beside it), `pm/` (`rivals.sh`, the daily scan's script: prints only what changed in rivals' repos, its memory in `rivals.state`), `launch/` (the launch posts' drafts), `films/` (each Short's film, cut and final; `logs/`) |
