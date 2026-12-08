# Recording: screen and camera, Loom-style (sized 2026-12-08)

Apps HQ asked for a size (12-08): a Chrome extension that records the screen and camera and opens the recording in
hubnx Video. The Chrome Web Store account is paid for. This is the sizing, before a brief; roadmap 17's inventory
ranks it against the other gaps (plan.md › *Not ranked until the inventory*).

## The market, in one table

| Recorder | Free limits | Edit after | Source |
|---|---|---|---|
| Loom (extension, desktop) | Starter: 5 min a video, 25 videos (archived count), 720p; Business $18 a user a month removes them | Trim, AI titles; the video lives on Loom's servers | [Loom's Starter FAQ](https://support.atlassian.com/loom/docs/starter-plan-faq/), [pricing](https://www.loom.com/pricing), read 12-08 |
| Screenity (extension) | None: free, open source (GPLv3), local | Trim, crop, its own small editor | [roundup](https://supademo.com/blog/free-screen-recorder-no-watermark), read 12-08 |
| Many small extensions (RecordKit, SnapRec, Recnoble, …) | "No limit, no watermark" by their store listings, *unverified* | Little or none | [Chrome Web Store search](https://www.movavi.com/learning-portal/best-screen-recorder-chrome-extensions.html), read 12-08 |
| Descript, Clipchamp, Riverside, Kapwing, VEED | Each records inside its editor (web or desktop) | Their full editor, mostly paid | Their sites; detail in roadmap 17's inventory |

**So a recorder alone is no gap:** free, local, unlimited ones exist. Ours wins only as the start of the edit:
record → captions, pauses and "um"s marked, edit by transcript, a short → export, all free and on the computer,
with nothing uploaded. That's Descript's and Clipchamp's loop, free. The store is also a new place to be found,
for "Loom alternative free", "screen recorder no time limit" and "record screen and camera".

## Options

| | What | For | Against | Size |
|---|---|---|---|---|
| **a** | A Chrome extension only: records, saves, hands the file to the app (native messaging) | The store's searches; Chromebooks | Needs the app installed to edit; store review for every change | ~3 days |
| **b** | **Record** inside the desktop app only (Electron's screen capture, a floating camera window) | No review, no browser; every installed copy gets it by update | No store discovery | ~2 days |
| **c (chosen)** | **One recording core, two doors:** the app's **Record** first, then the extension as a thin shell around the same core | Both; the core is written and tested once | Two packages to keep (the extension small) | ~2 days + ~2 days |

## How c is built (to be confirmed in its brief)

- **The core** (window code, shared): the screen, a window or a tab (`getDisplayMedia`), the camera and the
  microphone (`getUserMedia`), recorded by `MediaRecorder` as WebM (VP9 and Opus, which the app already imports:
  `scripts/check-import.ts`), written to disk in pieces as it records, so an hour never sits in memory. A countdown,
  pause, stop.
- **The camera bubble:** a small round always-on-top window (in the app) or a Document Picture-in-Picture window
  (in Chrome). Either floats over every window, so the screen recording carries it, as Loom's does.
- **The app's door:** *Record* on the start screen; when it stops, the recording opens as a project at once.
- **The extension's door** (Manifest V3): the popup chooses what to record; an offscreen document holds the
  recorder (a service worker can't); the file is saved to Downloads; then **native messaging** asks the installed
  app to open it (the app writes its host's manifest on first launch, on all three systems). Without the app, the
  page says so and links to the download. Permissions: `offscreen`, `downloads`, `nativeMessaging`, `storage`;
  nothing leaves the computer, which the listing and the privacy page say.
- **Its name** (docs/brand.md › *Naming*): *hubnx Video Recorder* in the store.

## Proof, when it's built

A recording of the screen with the camera bubble and the mic, made behind (Chromium's fake capture flags), opened in
the app, captioned and exported, the sound in step with the picture (`scripts/sync-clip.ts`, 0 uneven packets); an
hour's recording never above a set memory; the extension loaded unpacked in a test browser, its handoff opening the
app. Store screenshots from the real extension.

## Risks

- Store review takes days, and a "single purpose" question is possible: the purpose is recording.
- Native messaging differs per system (a registry key on Windows); the fresh-install check gains a step.
- Mac asks for Screen Recording permission once; the first-run screen must say why before macOS asks.
