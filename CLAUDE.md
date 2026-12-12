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

The commands table moved word for word to [docs/claude/commands.md](docs/claude/commands.md) (2026-12-10): read it before running a build, test, check, release or deploy.

## How it's built

Dependencies point one way: window → preload → main process → FFmpeg.

The file map table moved word for word to [docs/claude/how-its-built.md](docs/claude/how-its-built.md) (2026-12-10): read it before changing code.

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
| `local/` (not in git) | Outputs kept for later or for an audit, one folder per tool: `probe/`, `edit-copy-timing/` (the clip and the times), `filler-check/` (the measured set, its source and licence, every detector's output), `import-check/`, `preview-check/`, `export-check/` (the exports and their times), `site-screens/`, `voice-speed/`, `screens/`, `release/`, `release-logs/`, `ffmpeg-build/` (sources, logs, builds), `ffmpeg-for-app/`, `icon-options/` (the icon decision's sheet), `research/`, `seo/` (`keywords.csv`: the searches we target, their positions with date and source, the next step; `performance.mjs`: video.hubnx.com's searches, pages and countries from Search Console, read-only, each run's result dated beside it; `inspect.mjs`: Google's index of each page and the property's sitemaps, read-only), `site-logs/` (the site's CloudFront logs, synced read-only with `aws s3 sync s3://video-site-logs-784190466812/ local/site-logs/ --profile hubnx-apps`, kept past the bucket's 14 days), `pm/` (`rivals.sh`, the daily scan's script: prints only what changed in rivals' repos, its memory in `rivals.state`), `launch/` (the launch posts' drafts), `films/` (each Short's film, cut and final; `logs/`), `video/youtube/` (the films' specs, `films.md`, upload logs; `views.mjs` reads their numbers, 1 unit) |
