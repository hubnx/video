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

## Cap, OpenScreen and Recordly: recorders that edit (weighed 2026-12-21)

The table above is Loom's world: record, then share a link. These three open desktop apps went the other way, from
record to a polished demo: a zoom that follows the cursor, a smoothed cursor, click effects, a styled background, a
camera bubble and a small editor. All three run on Mac, Windows and Linux. Every fact below was read on 2026-12-21.

| Recorder | Licence, price, size | Edit after | What users say | Source |
|---|---|---|---|---|
| **Cap** (cap.so) | AGPL-3.0 (its camera and capture crates MIT); 26,945 stars, 1,175 open issues, cap-v0.7.1 on 2026-12-13. Free is "Personal use": Studio editor, 4K at 60 fps, 25 share links a month of up to 5 minutes. Commercial use needs the Desktop License ($29 a year, or $58 once, works offline) or Pro ($12 a user a month, $8.16 billed yearly: unlimited links, AI titles and chapters, team spaces, a Loom importer). "Unlimited local recordings & editing" is listed only under the Desktop License; whether Free caps local recording isn't stated | Studio Mode: backgrounds, zooms, trim, captions, export. Instant Mode: uploads while recording and gives a link the moment it stops; self-hostable | Product Hunt 3.9 from 8: "The app loads instantly, records instantly and uploads to a shareable link almost instantly." Against: "Literally doesn't even work, I've paid a total of $38 for a product which keeps crashing." and "The multi-screen recording is unreliable … When it works, it's solid." GitHub, open since 2026-01-27 with 10 👍: "Rendered video has flickering artifacts and severe playback lagging." | [pricing](https://cap.so/pricing), [README](https://github.com/CapSoftware/Cap), [LICENSE](https://github.com/CapSoftware/Cap/blob/main/LICENSE), [GitHub API](https://api.github.com/repos/CapSoftware/Cap), [Product Hunt](https://www.producthunt.com/products/cap-3/reviews), [issue 1557](https://github.com/CapSoftware/Cap/issues/1557) |
| **OpenScreen** | MIT. The original (siddharthvaddem/openscreen, 40,040 stars) is archived after v1.5.0 of 2026-06-06: "OpenScreen is now archived and no longer maintained." Its continuation, getopenscreen/openscreen (9,819 stars, 105 open issues, v2.5.0 on 2026-12-11), says "100% free for personal and commercial use". The original's README lists a brew cask, winget, deb, pacman, AppImage and Nix | Auto and manual zooms that follow the cursor, cursor smoothing and click effects, backgrounds, camera overlay, crop, trim, speed per piece, annotations; captions on the computer with "an editable transcript you can cut from"; a built-in assistant that applies cuts, zooms and speed ramps on request, on the person's own key, "nothing is enabled by default"; a command line and an MCP server; MP4 or GIF out, GPU encoded | The original's README: "This started as a side project that blew up; not production grade and you'll hit bugs". Its issues: "Code sign please" (8 👍), a Mac build "damaged and can't be opened", "Highlight mouse and keyboard keys" (13 👍). A reviewer, updated 2026-04-02: "one of the most credible alternatives out there right now", but "still a younger tool", with Gatekeeper warnings. The continuation's README: "expect rough edges and occasional breaking changes". Product Hunt: no reviews, #5 of the day on 2026-10-11 | [original](https://github.com/siddharthvaddem/openscreen), [continuation](https://github.com/getopenscreen/openscreen), [GitHub API](https://api.github.com/repos/getopenscreen/openscreen), [issue 78](https://github.com/siddharthvaddem/openscreen/issues/78), [issue 41](https://github.com/siddharthvaddem/openscreen/issues/41), [Hongkiat](https://www.hongkiat.com/blog/openscreen-screen-studio-alternative/), [Product Hunt](https://www.producthunt.com/products/openscreen-2/reviews) |
| **Recordly** (recordly.dev) | Source AGPL-3.0; 38,691 stars, 318 open issues, created 2026-03-12, v2.0.0 on 2026-12-12. The official app: Free "for personal projects" ($0, unlimited MP4 and GIF exports); Plus "for commercial use" adds 1080p password-protected share links, comments on the timeline, SRT and VTT out, cloud storage (price not shown: the page reads "Loading price…"). "Each person using the official 2.0 app for commercial work needs Plus. If you build Recordly from source, the GNU AGPLv3 allows commercial use without Plus." macOS 14 or later (Apple chip and Intel), Windows 10 and 11, Linux experimental | Automatic zooms from cursor activity, cursor effects, backgrounds with padding, corners and shadow, camera overlay, a timeline with split, speed and annotations, captions on the computer, vertical crops, share links (rendered and uploaded) | Closed issue 252, 2026-04-17: "Recordly is visually a masterpiece, but functionally incomplete. The current audio implementation is the Achilles' Heel of this project." (audio drifting from the picture on long takes). Issue 140: "Severe Audio Corruption, Black Screen Capture". Open: "Cursor following not working on linux" (11 👍), "Audio Recorded is getting echoed" (8 👍). Product Hunt: no ratings shown | [site](https://recordly.dev), [pricing](https://recordly.dev/pricing), [README](https://github.com/webadderallorg/Recordly), [GitHub API](https://api.github.com/repos/webadderallorg/Recordly), [issue 252](https://github.com/webadderallorg/Recordly/issues/252), [issue 140](https://github.com/webadderallorg/Recordly/issues/140), [issue 34](https://github.com/webadderallorg/Recordly/issues/34) |

**What they mean for us**

- **They beat us on** having a recorder at all, and on screen-demo polish (cursor-following zoom, click effects, styled
  backgrounds), which a tutorial or course maker's screen recording needs and which the gap register has no row for yet.
  Cap also has share links and a Loom importer, which option c doesn't try to match.
- **We beat them on** being a full editor for people who talk to a camera (captions, pauses, a 9:16 that follows the
  speaker; none of the three lists pause or filler cutting among its tools, though OpenScreen's built-in assistant and
  transcript can cut on request), on nothing uploaded, and on the licence: a tutorial maker who earns from videos needs
  a paid licence for Cap's and Recordly's official apps, while ours stays free for every use. OpenScreen is the one
  that matches that, under MIT, and it is the nearest to our direction: transcript cuts, captions on the computer and an
  AI assistant on the person's own key.
- **Their users' pain is the proof to copy.** Recordly's audio drift and echo, Cap's crashes and slow exports, and
  OpenScreen's unsigned Mac builds are what record-first users complain about. The proof below should gain a long take
  with microphone and system sound together under CPU load, and the signed, notarized Mac package already planned
  answers the third. Linux capture is where their issues pile up (Recordly's cursor following and missing screen picker, Cap's
  GNOME Wayland picker, [issue 4334](https://github.com/CapSoftware/Cap/issues/4334)), so Linux capture gets its own
  check.
- **The size of the field:** three apps with tens of thousands of stars each (Recordly, created in March, has 38,691),
  so the recorder is where users are looking. Option c's order stands (the app's **Record** first, the extension after); what
  changes is that a recording should open ready to be polished as well as captioned.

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
