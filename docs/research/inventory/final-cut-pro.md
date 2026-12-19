# Final Cut Pro for Mac (13.0.1), control by control against hubnx Video

Read 2026-12-19. Final Cut Pro 13.0.1 for Mac (User Guide for 13.0).

Our side is read from the code at commit `011386a`. Method and rules follow `resolve.md`, `kdenlive.md`, `premiere.md` and `capcut.md` in this folder. Pictures and layout notes are in `local/ui-research/final-cut-pro.md`. Final Cut Camera and Final Cut Pro for iPad appear only where they change the Mac's flow.

## 1. Conclusion

**What matters for a free full editor.** Final Cut Pro is the paid Mac editor a free one is compared to: $299.99 once, or $12.99 a month inside Apple Creator Studio, Mac only, current version 13.0.1 (2026-12-14). It has one idea that sets it apart, the **Magnetic Timeline** (clips close gaps and stay in sync by themselves), and a 1,025-page User Guide that names 387 keyboard commands. Its newest work is Apple's machine-learning tools: Transcript Search and Visual Search (12.0), Magnetic Mask (11.0), Smart Conform, Voice Isolation, Generate Captions (12.3) and, in 13.0, MotionVFX and image tools that are **Subscription** only. People who leave it leave over price and the subscription, over being tied to a Mac, or over the learning curve of the magnetic timeline (§4.2). Anyone who calls us "a full editor" is measured against its browser, timeline, effects and keys, row by row.

**Where Final Cut Pro is thin and we are already better.**
- **Editing by words.** Transcript Search finds a word and jumps to it; the guide has no command that cuts it. Editing by transcript has been asked for since 2023 (fcp.cafe #138, fcpx.tv #03). Ours cuts the words (`key-routing.ts:84-87`).
- **Captions.** Generate Captions arrived in 12.3 (2026-06-30) for Apple silicon and U.S. English only; 13.0 adds 23 languages but needs macOS 27. Ours writes captions when the video opens, in English and 24 other European languages, on an Apple chip or Intel (`words.ts:52`, README).
- **Pauses.** No command that removes pauses was found in the guide; its Flow transition hides a jump cut made by hand (UG p406). An App Store review says "PLEASE GIVE US AUTO REMOVE SILENCE" (`docs/product.md:144`). Ours is one **Clean up** click (`cleanup-panel.ts:45-48`).
- **Price and systems.** Free, AGPL-3.0, no sign-up, on Mac, Windows and Linux, macOS 13 and later; FCP needs macOS 26.6 and Apple silicon for most AI tools. Projects made with subscription features need an active subscription to open (CS).
- **Nothing to set.** No library, no project dialog, no render step, no allowance for AI use.

**The biggest gaps, in the order a person feels them** (details in §6):

1. **A real multi-track timeline with the basic edits**: connect, insert, overwrite, replace, copy and paste, snapping, zoom, markers, ranges, J K L, frame stepping, source and timeline viewers (§2.4, §2.10: 323 of the 387 keys are missing). Plan: 1.5, with trimming itself not ranked.
2. **Titles, transitions, effects, keyframes, transform, crop and speed**: "more than 300" built-in effects, transitions and generators, the Text inspector's 13 controls, 26 blend modes, retime with five quality modes (§2.5). Plan: titles 1.5, transitions 1.8, the rest not ranked.
3. **Audio beyond one voice**: volume, fades, equalization, loudness amounts, meters, voiceover, music and 1,300 sound effects (§2.8). Plan: 1.8 for volume, fades and music, voiceover after 1.4.
4. **Many clips in and more formats out**: a browser with keywords, ratings and smart collections, proxies, multicam up to 64 angles, FCPXML; ProRes, HEVC, image sequences, an export queue (§2.3, §2.11). Not ranked, apart from 1.5 for many clips.
5. **Colour**: Color Board, wheels, curves, 18 camera-log conversions, four scopes, HDR (§2.9). Not ranked; the tree due 12-21 decides how deep. Background removal (1.7) is the nearest to Magnetic Mask.

**What a paid Mac-only rival gives that a free cross-platform one must match or beat.**
- A timeline that never loses sync: clips connected to a storyline move with it. Our first step is 1.5.
- One search over every clip for a spoken word or an object (Transcript Search, Visual Search); ours finds words in one video only.
- A built-in library of effects, transitions, titles, generators and 1,300 sound effects, with no download.
- Smart Conform for a vertical or square version, Magnetic Mask for a subject, Voice Isolation: ours has a vertical Short that follows the speaker and a Clean voice switch; the mask has no answer before 1.7.
- Multicam, audition, roles, compound clips: the tools of a long project.
- A key for nearly everything (387 listed) and a Command Editor to change them.
- Share destinations, ProRes, HDR and spatial video.
- Where it falls short, to beat it: its captions are one language on one chip family, its export saves a file and does not upload, it has no mixer or ducker (fcpx.tv #02, #20), and its newest features sit behind a subscription.

**Rows.** 948 rows: 940 in §2 against Final Cut Pro's controls (77 *same*, 30 *better*, 716 *missing*, 114 *left out*, 3 *unseen*, by first verdict word) and 8 *only ours* rows in §5.1. 502 rows come from Apple's own lists: the keyboard table, counted whole (387 rows), and the lists of named items in the guide (gestures, blend modes, camera LUTs, Text-inspector controls, Settings panes, destinations, export formats and more, one row each). A further 254 rows (§2.2) are menu paths named in the guide's steps; Apple publishes no menu reference, so these are not a whole list and are not counted as one.

**Not done, or not seen** (§7.3): Final Cut Pro was not installed or run, so its speed, its real look, and the quality of Generate Captions, Magnetic Mask, Voice Isolation and Smart Conform are **unseen**. Apple gives no count of its effects, transitions, titles and generators by kind. G2, Capterra, TrustRadius, Software Advice, Trustpilot and a MacRumors forum page refused every fetch (HTTP 403), and Apple Community threads redirect to Apple's home page, so §4 rests on search summaries and third-party pages. The Touch Bar tables (UG p965-p967) are not counted.

## 2. Every control, a row against ours

Columns: Final Cut Pro's control, ours today (with `file:line` at commit `011386a`; `app/src/` is implied and `electron/` is `app/electron/`), verdict (*same*; *better* and how; *missing* and when it is built, a `plan.md` release or "not ranked", meaning the tree due 12-21 has not placed it; *left out* and why; *unseen*), cost (**included** = in the $299.99 one-time version; **Subscription** = Apple Creator Studio only; **+Motion** ($49.99) and **+Compressor** ($49.99) = a second app; **third-party**; **unseen**), source (keys in §7.2). Counts are by the first word of the verdict.

### 2.1 Window, panels, libraries, projects, gestures (pictures `main-window.png`, `browser-and-viewer.png`, `timeline-index-and-lanes.png`; UG p15-p17, p96-p131, p964-p967)

Final Cut Pro is one window of four parts: a browser (top left), a viewer (top right), a timeline (bottom) and an inspector that opens on the right. The toolbar's three toggles show and hide them (UG p15, picture).

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Window** with a toolbar: left buttons (new, Import Media, keywords, Background Tasks, Titles and Generators), three toggles on the right for browser, timeline and inspector, and a Share button | a top bar with Feedback and Settings (`words.ts:207-210`); no toggles | missing: the UI rebuild of 12-22 lays out a full editor | included | UG p15, pic |
| **Browser** (the Libraries sidebar, events, clips as filmstrips or a list, skimming, search field and filters) | none: one video is opened by dropping it (`words.ts:17-30`) | missing: 1.5 (many clips) | included | UG p16, pic |
| **Viewer** (playback, zoom percentage, a View menu, the project's format printed in its corner) | one preview with Play and Pause (`words.ts:293-298`); no zoom, no overlays | same: one preview; the rest is in the rows below | included | UG p16, pic |
| **Event Viewer** (a second viewer for the source clip beside the timeline viewer; Window > Show in Workspace) | none | missing: 1.5 (a source viewer and a timeline viewer) | included | UG p16, pic |
| **Timeline** (one primary storyline, connected clips above, audio lanes below, a toolbar with Index, tool pop-up, project name and duration, clip appearance and zoom) | one canvas with a waveform and one track (`timeline-view.ts:54-55,100-122`) | missing: 1.5 | included | UG p17, pic |
| **Inspector** (tabs for Text, Title, Video, Color, Audio and Info; Command-4) | a clean-up panel with switches (`cleanup-panel.ts:20-48`) | missing: the UI rebuild of 12-22 lays out panels; the controls behind each tab are in §2.5, §2.8, §2.9 | included | UG p17, pic |
| **Effects, Transitions, and Titles and Generators browsers** (Command-5, Control-Command-5, Option-Command-1) | none | missing: titles 1.5, transitions 1.8, effects not ranked | included | UG ch. Effects, pic |
| **Timeline Index** (a text list of clips, tags and roles; filters All, Video, Audio, Titles; a text-based view of the timeline to navigate and search, UG p201) | the transcript is a text view of the speech (`words.ts:63-105`); no list of clips | missing: not ranked | included | UG p17, p201, p1022, pic |
| **Workspaces**: Window > Workspaces, save your own layout, update it, open the folder of layouts | one fixed layout | missing: the UI rebuild of 12-22 lays out panels; saved layouts not ranked | included | UG steps |
| **Show and hide panels** from the toolbar toggles and the Window menu (about 15 panels named in the key table, §2.10) | none | missing: not ranked | included | UG p15, p954-964 |
| **Full-screen playback** (Play Full Screen, Shift-Command-F) and a second display (**A/V Output**) | none | left out: a feed to a second monitor is a finishing tool | included | UG steps |
| **Libraries**: a library bundle holds events, projects and media; open, close, back up, copy | no library: a video's edit is saved beside it, a second after every change (`electron/project-file.ts:42-59`) | left out: a library is a database of many projects; ours keeps one edit with its video | included | UG p96-p131 |
| **Events**: folders of clips inside a library; Event Viewer; merge, copy, move | none | missing: 1.5 (a bin of clips); library bookkeeping left out | included | UG p96-p131 |
| **New Project** dialog: Project Name, Starting Timecode, Format, Resolution, Rate, Codec, Color Space, Channels, Sample Rate (nine named controls) | nothing to set: the edit takes the video's own size (`words.ts:17-30`) | better: no dialog for one video; a project of many clips will need a format (1.5) | included | UG p96-p98 |
| **Open, close, duplicate and snapshot a project**; Duplicate Project As; Snapshot Project (a self-contained backup version, UG p97) | none | missing: not ranked | included | UG p97, p122 |
| **Project Properties** (Command-J) and **Library Properties** (Control-Command-J) | none | missing: 1.5 for project properties; library properties left out | included | UG p124-p131 |
| **Saving**: automatic; library backups at regular intervals into a Backups folder, opened by File > Open Library > From Backup; old backups deleted after several days (UG p122) | saved a second after every change (`electron/project-file.ts:42-59`); no dated copies to open | same: both save on their own; ours keeps no dated backups | included | UG p122 |
| **Undo and Redo** (Command-Z, Shift-Command-Z); no history list (a list of steps is asked for, §4.1) | Command-Z, Shift-Command-Z, Command-Y; Undo and Redo buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | included | UG p944, steps |
| **Timeline History Back and Forward** (Command-[ and Command-]) between timelines you opened | none: one timeline | left out: nothing to go back through | included | UG steps |
| **Keyboard Customization** (Option-Command-K, the Command Editor) and **Command Sets** (Customize, Export, Import) | none | missing: not ranked (and presets for people moving from another editor) | included | UG p944, steps |
| **Touch Bar** controls (three tables, UG p965-p967; Macs with a Touch Bar only) | none | left out: a Mac hardware accessory | included | UG p965-p967 |
| **Trackpad gesture: two-finger pinch** (pinch closed to zoom out, open to zoom in) | none | missing: not ranked | included | UG p964 |
| **Trackpad gesture: two-finger double-tap** (zoom the timeline) | none | missing: not ranked | included | UG p964 |
| **Trackpad gesture: two-finger swipe** (scroll left, right, up or down) | none | missing: not ranked | included | UG p964 |
| **Trackpad gesture: two-finger click** (opens the shortcut menu) | no right-click menu (`timeline-view.ts:273-279`: buttons only) | missing: not ranked | included | UG p964 |
| **Trackpad gesture: three-finger drag** (a selection rectangle over the timeline or the browser) | none | missing: not ranked | included | UG p965 |
| **Trackpad gesture: three-finger swipe** (move the playhead left or right) | none | missing: not ranked | included | UG p965 |
| **Two-finger trackpad gestures in the viewer** (scroll and navigate, 13.0) | none | missing: not ranked | included | UG p7, RN 13.0 |

### 2.2 Menus: every path the guide's steps name (not Apple's menu list; UG steps)

Apple publishes no menu reference, so these are the menu paths the guide's own steps name, 10 menus (the app menu, File, Edit, Trim, Mark, Clip, Modify, View, Window, Help). Items shared with Motion or written with a placeholder in brackets were dropped (§7.3). The number after "named" is how many times the guide names the path. **These rows are not counted as an Apple list.**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Final Cut Pro > About Final Cut Pro** | About in the Mac app menu (`menu.ts:32`) | same | included | UG steps (named 3x) |
| **Final Cut Pro > Command Sets** | none | missing: not ranked (keyboard presets, other editors) | included | UG steps (named 1x) |
| **Final Cut Pro > Command Sets > Customize** | none | missing: not ranked (keyboard presets, other editors) | included | UG steps (named 6x) |
| **Final Cut Pro > Command Sets > Export** | none | missing: not ranked (keyboard presets, other editors) | included | UG steps (named 1x) |
| **Final Cut Pro > Command Sets > Import** | none | missing: not ranked (keyboard presets, other editors) | included | UG steps (named 1x) |
| **Final Cut Pro > Download Content Library** | none | missing: not ranked | included | UG steps (named 1x) |
| **Final Cut Pro > Download Demo Project** | none | missing: not ranked | included | UG steps (named 1x) |
| **Final Cut Pro > Intelligence Features > Reset Permissions** | no account or allowance; models run on this computer (README) | better: nothing to reset or count | included | UG steps (named 1x) |
| **Final Cut Pro > Intelligence Features > Show Usage** | no account or allowance; models run on this computer (README) | better: nothing to reset or count | included | UG steps (named 2x) |
| **Final Cut Pro > Learn About Apple Creator Studio** | none | left out: nothing to subscribe to | **Subscription** | UG steps (named 1x) |
| **Final Cut Pro > Manage Subscriptions** | none | left out: nothing to subscribe to | **Subscription** | UG steps (named 1x) |
| **Final Cut Pro > Privacy & Analytics** | Privacy line in Settings (`words.ts:241`) | same | included | UG steps (named 1x) |
| **Final Cut Pro > Settings** | Settings on Command-comma (`menu.ts:35`) | same | included | UG steps (named 28x) |
| **File > Close Library** | none | left out: ours has no library; an edit is its video | included | UG steps (named 4x) |
| **File > Close Other Timelines** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > Consolidate Event Files** | none | left out: ours has no library; an edit is its video | included | UG steps (named 5x) |
| **File > Consolidate Motion Content** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > Copy Events** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > Copy Project** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Delete Generated Clip Files** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > Delete Generated Event Files** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > Delete Generated Library Files** | none | left out: ours has no library; an edit is its video | included | UG steps (named 2x) |
| **File > Delete Generated Project Files** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > Delete Smart Collection** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Export Closed Captions** | As a file (.srt) (`export-view.ts:206`) | same: SRT only | included | UG steps (named 1x) |
| **File > Export XML** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Import > Closed Captions** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Import > Final Cut Pro** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Import > Generate Image** | none | left out: making pictures is hubnx Photo's | **Subscription** | UG steps (named 1x) |
| **File > Import > Image Playground** | none | left out: making pictures is hubnx Photo's | **Subscription** | UG steps (named 1x) |
| **File > Import > Media** | Choose a video or drop one (`words.ts:18-22`) | same: one video | included | UG steps (named 18x) |
| **File > Import > Reimport** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Import > XML** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Import > iMovie iOS Projects** | none | left out: Apple projects | included | UG steps (named 1x) |
| **File > Library Properties** | none | left out: ours has no library; an edit is its video | included | UG steps (named 6x) |
| **File > Merge Events** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > Move Event** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > New > Compound Clip** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > New > Event** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > New > Folder** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > New > Library** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > New > Library Smart Collection** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > New > Multicam Clip** | none | missing: not ranked | included | UG steps (named 2x) |
| **File > New > Project** | nothing to set for one video: the edit takes the video's own size (`words.ts:17-30`) | better: no dialog; a project of many clips needs a format (1.5) | included | UG steps (named 5x) |
| **File > New > Smart Collection** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > New Compound Clip** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Open Library** | none | left out: ours has no library; an edit is its video | included | UG steps (named 3x) |
| **File > Open Library > From Backup** | none | left out: ours has no library; an edit is its video | included | UG steps (named 2x) |
| **File > Relink Files > Original Media** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Relink Files > Proxy Media** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Reveal** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Reveal Proxy Media** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **File > Reveal Source** | none | missing: not ranked | included | UG steps (named 3x) |
| **File > Save Audio Effects Preset** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Save Video Effects Preset** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Send** | none | left out: iTunes Store packages; Apple's own | **+Compressor** | UG steps (named 1x) |
| **File > Send iTMS Package** | none | left out: iTunes Store packages; Apple's own | **+Compressor** | UG steps (named 1x) |
| **File > Share > Add Destination** | none | left out: one Export dialog, no destinations list | included | UG steps (named 5x) |
| **File > Share > Apple Vision Pro** | none | left out: one Export dialog, no destinations list | included | UG steps (named 1x) |
| **File > Share > Email** | none | left out: one Export dialog, no destinations list | included | UG steps (named 1x) |
| **File > Share > Export** | Export (`words.ts:176`, `export-view.ts:115-117`) | same | included | UG steps (named 1x) |
| **File > Share > Export File** | Export (`words.ts:176`, `export-view.ts:115-117`) | same | included | UG steps (named 4x) |
| **File > Share > Export Image Sequence** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Share > Save Current Frame** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Share > Send Frame** | none | left out: one Export dialog, no destinations list | included | UG steps (named 1x) |
| **File > Share > Social Platforms** | Export saves a file; a note says how to post it (`words.ts:184`) | same: neither uploads | included | UG steps (named 1x) |
| **File > Share > Song** | none | missing: not ranked | included | UG steps (named 1x) |
| **File > Transcode Media** | one smooth-playback copy is made at open (`words.ts:35`) | left out: nothing to choose | included | UG steps (named 1x) |
| **Help > Download Additional Content** | none | left out: no content packs | included | UG steps (named 1x) |
| **Help > Mac User Guide** | Help has Send Feedback, Open-source Licenses and Source Code (`menu.ts:41-45`) | missing: not ranked (an in-app guide) | included | UG steps (named 1x) |
| **Window > A/V Output** | none | left out: a monitor feed for finishing | included | UG steps (named 6x) |
| **Window > Background Tasks** | job lines (`words.ts:31-62`) | same | included | UG steps (named 1x) |
| **Window > Go To > Color Inspector** | none | missing: not ranked | included | UG steps (named 10x) |
| **Window > Go To > Libraries** | none | left out: ours has no library; an edit is its video | included | UG steps (named 4x) |
| **Window > Go To > MotionVFX** | none | left out: a paid effects store | **Subscription** | UG steps (named 1x) |
| **Window > Go To > Photos** | none | left out: ours has no library; an edit is its video | included | UG steps (named 8x) |
| **Window > Go To > Titles** | none | missing: 1.5 (titles) | included | UG steps (named 15x) |
| **Window > Project Properties** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **Window > Project Timecode** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Window > Record Voiceover** | none | missing: recording, after 1.4 | included | UG steps (named 1x) |
| **Window > Source Timecode** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Window > Workspaces** | one fixed layout | missing: the UI rebuild of 12-22 lays out panels | included | UG steps (named 1x) |
| **Window > Workspaces > Open Workspace Folder** | one fixed layout | missing: the UI rebuild of 12-22 lays out panels | included | UG steps (named 1x) |
| **Window > Workspaces > Update Workspace** | one fixed layout | missing: the UI rebuild of 12-22 lays out panels | included | UG steps (named 1x) |
| **Window > Workspaces > Save Workspace as...** | one fixed layout | missing: the UI rebuild of 12-22 lays out panels | included | UG steps (named 1x) |
| **View > Audio Skimming** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Beat Detection Grid** | none | missing: 1.8 (music) | included | UG steps (named 1x) |
| **View > Browser > Continuous Playback** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **View > Browser > Marked Ranges** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **View > Browser > Show Hidden Clips** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **View > Browser > Skimmer Info** | none | missing: 1.5 (more tracks) | included | UG steps (named 3x) |
| **View > Browser > Used Media Ranges** | none | missing: 1.5 (more tracks) | included | UG steps (named 4x) |
| **View > Clip Skimming** | none | missing: not ranked | included | UG steps (named 2x) |
| **View > Playback > Loop Playback** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Playback > Play** | Space plays (`key-routing.ts:139`) | same | included | UG steps (named 1x) |
| **View > Playback > Play Around** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Playback > Play Full Screen** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Playback > Play Selection** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Playback > Selection** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Show Duplicate Ranges** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Skimming** | none | missing: not ranked | included | UG steps (named 2x) |
| **View > Snapping** | none | missing: 1.5 (more tracks) | included | UG steps (named 3x) |
| **View > Sort Library Events By > Ascending** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **View > Sort Library Events By > Date** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **View > Sort Library Events By > Descending** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **View > Sort Library Events By > Name** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **View > Timeline History Back** | none | left out: ours has no library; an edit is its video | included | UG steps (named 3x) |
| **View > Timeline History Forward** | none | left out: ours has no library; an edit is its video | included | UG steps (named 1x) |
| **View > Timeline Index > Roles** | none | missing: not ranked | included | UG steps (named 8x) |
| **View > Timeline Scrolling** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Toggle Inspector Height** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Vertical Zoom** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **View > Video Scopes** | none | missing: not ranked | included | UG steps (named 1x) |
| **View > Zoom** | none | missing: 1.5 (more tracks) | included | UG steps (named 4x) |
| **View > Zoom In** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **View > Zoom Out** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Clip > Audition > Create** | none | missing: not ranked | included | UG steps (named 2x) |
| **Clip > Audition > Duplicate** | none | missing: not ranked | included | UG steps (named 1x) |
| **Clip > Audition > Duplicate as Audition** | none | missing: not ranked | included | UG steps (named 2x) |
| **Clip > Audition > Finalize Audition** | none | missing: not ranked | included | UG steps (named 3x) |
| **Clip > Audition > Open** | none | missing: not ranked | included | UG steps (named 3x) |
| **Clip > Break Apart Clip Items** | none | missing: 1.5 (more tracks) | included | UG steps (named 4x) |
| **Clip > Collapse Audio** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **Clip > Collapse Audio Components** | none | missing: 1.5 (more tracks) | included | UG steps (named 4x) |
| **Clip > Create Storyline** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **Clip > Detach Audio** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Clip > Disable** | none | missing: not ranked | included | UG steps (named 3x) |
| **Clip > Disable Beat Detection** | none | missing: 1.8 (music) | included | UG steps (named 1x) |
| **Clip > Disconnect Clips** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Clip > Disconnect Connected Clips** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Clip > Enable** | none | missing: not ranked | included | UG steps (named 2x) |
| **Clip > Enable Beat Detection** | none | missing: 1.8 (music) | included | UG steps (named 3x) |
| **Clip > Expand Audio** | none | missing: 1.5 (more tracks) | included | UG steps (named 5x) |
| **Clip > Expand Audio Components** | none | missing: 1.5 (more tracks) | included | UG steps (named 10x) |
| **Clip > Hide Audio Animation** | none | missing: not ranked | included | UG steps (named 1x) |
| **Clip > Hide Magnetic Mask Editor** | none | missing: 1.7 (background removal) | included | UG steps (named 1x) |
| **Clip > Hide Video Animation** | none | missing: not ranked | included | UG steps (named 1x) |
| **Clip > Open Clip** | none | missing: not ranked | included | UG steps (named 4x) |
| **Clip > Reconnect** | none | missing: not ranked | included | UG steps (named 1x) |
| **Clip > Reference New Parent Clip** | none | missing: not ranked | included | UG steps (named 1x) |
| **Clip > Show Audio Animation** | none | missing: not ranked | included | UG steps (named 7x) |
| **Clip > Show Cinematic Editor** | none | left out: iPhone Cinematic footage is not in the plan | included | UG steps (named 1x) |
| **Clip > Show Magnetic Mask Editor** | none | missing: 1.7 (background removal) | included | UG steps (named 1x) |
| **Clip > Show Tracking Editor** | none | missing: not ranked | included | UG steps (named 2x) |
| **Clip > Show Video Animation** | none | missing: not ranked | included | UG steps (named 9x) |
| **Clip > Solo** | none | missing: not ranked | included | UG steps (named 3x) |
| **Clip > Solo Animation** | none | missing: not ranked | included | UG steps (named 4x) |
| **Clip > Synchronize Clips** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Add Adjustment Clip** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Add Color Adjustment** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Add Cross Dissolve** | none | missing: 1.8 (transitions) | included | UG steps (named 1x) |
| **Edit > Add Freeze Frame** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Append** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Closed Captions > Add Caption** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Closed Captions > Duplicate Captions** | none | missing: not ranked | included | UG steps (named 3x) |
| **Edit > Closed Captions > Extract Captions** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Closed Captions > Join Captions** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Closed Captions > Resolve Overlaps** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Closed Captions > Split Captions** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Collapse** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Connect** | none | missing: 1.5 (more tracks) | included | UG steps (named 6x) |
| **Edit > Connect Title > Basic Lower Third** | none | missing: 1.5 (titles) | included | UG steps (named 1x) |
| **Edit > Connect Title > Basic Title** | none | missing: 1.5 (titles) | included | UG steps (named 1x) |
| **Edit > Copy** | none | missing: 1.5 (more tracks) | included | UG steps (named 5x) |
| **Edit > Copy Timecode** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Delete** | Delete or Backspace (`key-routing.ts:142`) | same | included | UG steps (named 2x) |
| **Edit > Deselect All** | Esc clears the selection (`key-routing.ts:95`) | same: the key is Esc | included | UG steps (named 3x) |
| **Edit > Duplicate** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Duplicate Project As** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Find** | Command-F searches the spoken words (`key-routing.ts:137`) | same: ours searches words | included | UG steps (named 2x) |
| **Edit > Generate Captions > Closed Captions** | captions are written when the video opens (`words.ts:52`) | better: no command to run | included | UG steps (named 1x) |
| **Edit > Generate Captions > Subtitles** | Subtitles style (`words.ts:106-110`) | same | included | UG steps (named 1x) |
| **Edit > Insert** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Insert Generator > Gap** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Insert Generator > Placeholder** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Keyframes > Copy** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Keyframes > Cut** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Keyframes > Paste** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Lift** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Move > Move Down** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Move > Move Left** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Move > Move Right** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Move > Move Up** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Overwrite** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **Edit > Paste** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **Edit > Paste Attributes** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Paste Effects** | none | missing: not ranked | included | UG steps (named 2x) |
| **Edit > Remove Attributes** | none | missing: not ranked | included | UG steps (named 3x) |
| **Edit > Remove Effects** | none | missing: not ranked | included | UG steps (named 3x) |
| **Edit > Replace** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Select > Select Connected Clips** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Edit > Select All** | Command-A selects every word (`key-routing.ts:69`) | same | included | UG steps (named 5x) |
| **Edit > Snapshot Project** | none | missing: not ranked | included | UG steps (named 1x) |
| **Edit > Undo** | Command-Z (`key-routing.ts:135`) | same | included | UG steps (named 3x) |
| **Edit > Undo Text Replace** | Command-Z (`key-routing.ts:135`) | same | included | UG steps (named 1x) |
| **Mark > Clear Selected Ranges** | none | missing: 1.5 (more tracks) | included | UG steps (named 4x) |
| **Mark > Favorite** | none | missing: not ranked | included | UG steps (named 1x) |
| **Mark > Go** | none | missing: 1.5 (more tracks) | included | UG steps (named 4x) |
| **Mark > Hide Clips** | none | missing: not ranked | included | UG steps (named 1x) |
| **Mark > Markers > Add Marker** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **Mark > Markers > Delete Marker** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Markers > Delete Markers** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Markers > Modify Marker** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Markers > Nudge Marker Left** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Markers > Nudge Marker Right** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Next > Edit** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Next > Frame** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Next > Marker** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **Mark > Previous > Edit** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Previous > Frame** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Previous > Marker** | none | missing: 1.5 (more tracks) | included | UG steps (named 2x) |
| **Mark > Reject** | none | missing: not ranked | included | UG steps (named 1x) |
| **Mark > Remove All Keywords** | none | missing: not ranked | included | UG steps (named 1x) |
| **Mark > Set Range End** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Set Range Start** | none | missing: 1.5 (more tracks) | included | UG steps (named 1x) |
| **Mark > Unhide Clips** | none | missing: not ranked | included | UG steps (named 1x) |
| **Mark > Unrate** | none | missing: not ranked | included | UG steps (named 1x) |
| **Modify > Add Auto Mask** | none | missing: 1.7 (background removal) is the nearest | included | UG steps (named 1x) |
| **Modify > Add Magnetic Mask** | none | missing: 1.7 (background removal) | included | UG steps (named 1x) |
| **Modify > Adjust Audio Fades > Apply Fades** | none | missing: 1.8 (volume, fades) | included | UG steps (named 2x) |
| **Modify > Adjust Audio Fades > Crossfade** | none | missing: 1.8 (volume, fades) | included | UG steps (named 1x) |
| **Modify > Adjust Audio Fades > Fade In** | none | missing: 1.8 (volume, fades) | included | UG steps (named 2x) |
| **Modify > Adjust Audio Fades > Fade Out** | none | missing: 1.8 (volume, fades) | included | UG steps (named 2x) |
| **Modify > Adjust Audio Fades > Remove Fades** | none | missing: 1.8 (volume, fades) | included | UG steps (named 2x) |
| **Modify > Adjust Content Created Date** | none | missing: not ranked | included | UG steps (named 4x) |
| **Modify > Adjust Volume** | none | missing: 1.8 (volume, fades) | included | UG steps (named 1x) |
| **Modify > Adjust Volume > Absolute** | none | missing: 1.8 (volume, fades) | included | UG steps (named 1x) |
| **Modify > Adjust Volume > Relative** | none | missing: 1.8 (volume, fades) | included | UG steps (named 1x) |
| **Modify > Adjust Volume > Reset** | none | missing: 1.8 (volume, fades) | included | UG steps (named 3x) |
| **Modify > Adjust Volume > Silence** | none | missing: 1.8 (volume, fades) | included | UG steps (named 3x) |
| **Modify > Analyze** | none | missing: not ranked | included | UG steps (named 1x) |
| **Modify > Assign Audio Roles** | none | missing: not ranked | included | UG steps (named 1x) |
| **Modify > Assign Video Roles** | none | missing: not ranked | included | UG steps (named 1x) |
| **Modify > Balance Color** | none | missing: not ranked | included | UG steps (named 2x) |
| **Modify > Change Duration** | none | missing: not ranked | included | UG steps (named 5x) |
| **Modify > Edit Roles** | none | missing: not ranked | included | UG steps (named 3x) |
| **Modify > Enhance Audio** | Clean voice switch (`words.ts:143`, `cleanup-panel.ts:27`) | same: one switch | included | UG steps (named 1x) |
| **Modify > Enhance Light** | none | missing: not ranked | included | UG steps (named 1x) |
| **Modify > Match Audio** | none | missing: not ranked | included | UG steps (named 1x) |
| **Modify > Match Color** | none | missing: not ranked | included | UG steps (named 1x) |
| **Modify > Render All** | none: no render step | better: nothing to render before play | included | UG steps (named 1x) |
| **Modify > Render Selection** | none: no render step | better: nothing to render before play | included | UG steps (named 1x) |
| **Modify > Retime > Smooth Slo-Mo** | none | missing: not ranked | included | UG steps (named 1x) |
| **Modify > Smart Conform** | Short (9:16) follows the speaker (`words.ts:112-125`, `shorts/track.ts`) | same | included | UG steps (named 1x) |
| **Trim > Align Audio** | none | missing: not ranked | included | UG steps (named 2x) |
| **Trim > Blade** | S splits (`key-routing.ts:141`, `timeline-view.ts:256`) | same: the key is S | included | UG steps (named 1x) |
| **Trim > Blade All** | S splits (`key-routing.ts:141`, `timeline-view.ts:256`) | same: the key is S | included | UG steps (named 1x) |
| **Trim > Detect Edits** | none | missing: not ranked | included | UG steps (named 1x) |
| **Trim > Extend Edit** | none | missing: not ranked | included | UG steps (named 2x) |
| **Trim > Join Clips** | none | missing: not ranked | included | UG steps (named 5x) |
| **Trim > Trim** | none | missing: not ranked | included | UG steps (named 1x) |
| **Trim > Trim End** | none | missing: not ranked | included | UG steps (named 1x) |
| **Trim > Trim Selection** | none | missing: not ranked | included | UG steps (named 1x) |
| **Trim > Trim Start** | none | missing: not ranked | included | UG steps (named 1x) |

### 2.3 Import, media, organising, search (UG Import, Organize and Search chapters; RN 12.0)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Import Media** window (Command-I): browse the Mac, cameras and devices; keep files where they are or copy them in | **Choose a video** or drop one (`words.ts:18-22`) | same: one video at a time | included | UG ch. Import |
| **Import from a camera, iPhone or iPad** (Final Cut Camera clips come across as ordinary clips, UG p43) | none: copy the file, then open it | missing: not ranked | included | UG p43 |
| **Import from Photos** (albums and folders in the Photos app, UG p44-p45) | none | left out: the file is picked in Finder or Explorer; Photos is a Mac app | included | UG p44-p45 |
| **Import setting: Transcribe audio** (language and region) | captions are written when the video opens (`words.ts:52`) | better: no tick-box to find | included | UG ch. Import |
| **Import setting: Fix audio problems** | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`) | same: ours is a switch after opening, not at import | included | UG ch. Import |
| **Import setting: Separate mono and group stereo audio channels; Remove silent channels; Assign Audio Role** | none | missing: not ranked | included | UG ch. Import |
| **Import setting: Balance color** | none | missing: not ranked | included | UG ch. Import |
| **Import setting: Find people** and **Create Smart Collection** | none; ours finds the speaker's face only to frame a Short (`shorts/speaker-search.ts`) | missing: not ranked | included | UG ch. Import |
| **Import setting: Visual Search** (Apple silicon; search for objects and scenes by words) | none | missing: not ranked | included | UG ch. Import, FH |
| **Import setting: Create optimized media** (ProRes) and **Create proxy media** (ProRes Proxy or HEVC; 3840x2160, 1920x1080, 960x540) | one smooth-playback copy at open, nothing to choose (`words.ts:35`) | better: nothing to set; how it copes with a very long file against FCP is unseen | included | UG ch. Import |
| **Relink Files** (original or proxy media); **Transcode Media**; **Consolidate**; **Delete Generated Files** | none | missing: not ranked for relink; the rest left out (no library to tidy) | included | UG steps |
| **Imported video formats** named in the guide: ProRes RAW, REDCODE (plug-in), XAVC, AVCHD, HEVC, H.264, MV-HEVC, DV, HDV; audio: AAC, AIFF, BWF, CAF, MP3, MP4, RF64 | opens what the bundled decoder reads; the list was not checked in code | unseen | included | UG ch. Import |
| **Import and export XML** (FCPXML 1.15 in 13.0; Import > Final Cut Pro library) | none | missing: not ranked (moving from another editor, §3.2) | included | UG steps, RN 13.0 |
| **Import iMovie iOS projects** | none | left out: Apple-only projects | included | UG steps |
| **Import and export closed captions**: CEA-608, iTT, SRT | SRT export, **As a file (.srt)** (`export-view.ts:206`, `export/srt.ts`); no import | same for SRT out; import and the other two formats are in §2.6 | included | UG steps |
| **Browser views**: filmstrip or list, clip names, Skimmer Info, Hide and Unhide Clips, Used Media Ranges, Continuous Playback | none | missing: 1.5 (many clips) | included | UG ch. Browser, View menu |
| **Keywords**: Keyword Editor (Command-K), tags 1 to 9, keyword collections, Remove All Keywords | none | missing: not ranked | included | UG ch. Organize |
| **Ratings**: Favorite, Reject, Unrate, Hide Rejected | none | missing: not ranked | included | UG ch. Organize |
| **Smart Collections** and library smart collections (rules that fill themselves) | none | missing: not ranked | included | UG ch. Organize |
| **Find** (Command-F) in the browser, with filters; search field: "Search text, spoken words, and visual objects" | Command-F finds a spoken word and jumps to it (`key-routing.ts:137`, `words.ts:93-104`) | same: both find a spoken word; FCP also finds visual objects and searches many clips | included | UG pic p15, steps |
| **Transcript Search** (12.0): analyse the audio, then find words and jump to them; first audio channel only; compound clips are not analysed; 23 more languages in 13.0 (macOS 27) | the transcript is the timeline: a found word can be cut, not just found (`words.ts:63-105`, `key-routing.ts:84-87`) | better: FCP finds a word, ours also cuts it | included | RN 12.0, 13.0; UG ch. Search |
| **Visual Search** (12.0, Apple silicon): find by what is seen | none | missing: not ranked | included | RN 12.0 |
| **Photos, Videos, and Audio sidebar** (Shift-Command-1): music, photos and video from the Mac's libraries | none | left out: files are picked in Finder or Explorer | included | UG steps |
| **Generate Image** (Option-Shift-G; styles, aspect ratio, resolution) and **Image Playground** (11.1) | none | left out: making pictures is hubnx Photo's | **Subscription** | UG p51, RN 11.1 |
| **Rename Clip**, **Reveal in Finder**, **Move to Trash**, Content Created Date | none | missing: not ranked | included | UG steps |

### 2.4 Timeline and editing (UG Edit, Trim, Mark, Multicam chapters; picture `timeline-index-and-lanes.png`)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Magnetic Timeline**: a primary storyline that closes gaps by itself; clips connect above and below it | one row of pieces, no second track; deleting a piece joins its neighbours (`timeline-view.ts:259-272`) | missing: 1.5 (more tracks) | included | UG ch. Edit, pic |
| **Connected clips** (Connect, Q; backtimed, Shift-Q; Override Connections) and **Connect to Primary Storyline** | none | missing: 1.5 | included | UG ch. Edit |
| **Secondary storylines** (Create Storyline, Command-G; Collapse to Connected Storyline; Lift from Storyline; Toggle Storyline Mode) | none | missing: 1.5 | included | UG ch. Edit |
| **Append (E), Insert (W), Overwrite (D)**, backtimed, and **Replace** (from start, with gap, Shift-R) | none: a cut is made by deleting words or splitting (`key-routing.ts:84-87,141`) | missing: 1.5 | included | UG ch. Edit |
| **Range Selection tool** (R), Set Range Start and End (I and O), additional ranges, Select Clip Range (X), Clear Selected Ranges | a selection of words, not of time (`key-routing.ts:69-114`) | missing: 1.5 | included | UG ch. Mark |
| **Blade** (Command-B) and **Blade All** (Shift-Command-B) | S splits at the playhead (`key-routing.ts:141`, `timeline-view.ts:256`); one track, so Blade All is Blade | same: the key is S | included | UG ch. Edit, key table |
| **Delete** and **Delete Selection Only**; **Replace with Gap** (Shift-Delete); **Lift** | Delete or Backspace removes the piece (`key-routing.ts:142`, `timeline-view.ts:259-272`) | same for delete; the others are 1.5 | included | UG key table |
| **Trim Start, Trim End, Trim to Selection** (Option-[, Option-], Option-Backslash) | a split piece can be shortened only by deleting the piece; a punch-in strip can be dragged shorter (`timeline-view.ts:195-235`) | missing: not ranked (trimming) | included | UG key table |
| **Trim tool** (T): ripple, roll, slip and slide edits; Show/Hide 2-Up When Trimming (Option-U; stays on in 12.3) | none | missing: not ranked (trimming) | included | UG ch. Trim, RN 12.3 |
| **Precision Editor** (Control-E), **Extend Edit** (Shift-X), **Join Clips**, **Select edit edges** (Left, Right and both, video and audio) | cut joins are drawn (`timeline-view.ts:142-149`); none selectable | missing: not ranked (trimming) | included | UG key table |
| **Detect Edits** (Shift-E; Edit Detection, 12.3): cut a long clip at its scene changes | none | missing: not ranked | included | RN 12.3 |
| **Tools**: Select (A), Trim (T), Position (P), Range Selection (R), Blade (B), Zoom (Z), Hand (H) (plus Transform, Crop, Distort, Cinematic in the viewer) | no tools: buttons (`timeline-view.ts:273-279`) | missing: 1.5 | included | UG key table |
| **Snapping** (N; View > Snapping) | none | missing: 1.5 | included | UG key table |
| **Skimming** (S), **Audio Skimming** (Shift-S), **Clip Skimming**, Skimmer Info: play by moving the pointer | a click moves the playhead (`timeline-view.ts:195-200`) | missing: not ranked | included | UG key table |
| **Timeline zoom and clip appearance**: Zoom In, Out, to Fit, to Samples; Vertical Zoom to Fit; eight clip appearance settings; filmstrip frames; clip height | a waveform is drawn on the one track (`timeline-view.ts:100-122`); no zoom | missing: 1.5 (snapping and zoom) | included | UG key table |
| **Timeline Scrolling** (Option-Shift-S; a scrolling timeline, 10.7) | none | missing: not ranked | included | UG key table |
| **Markers**: Add (M), Add and Modify, to-do and chapter markers, Delete, Nudge, Next and Previous Marker; Mark > Markers | none | missing: 1.5 | included | UG ch. Mark |
| **Clipboard**: Copy, Cut, Paste, **Paste Insert at Playhead** (Command-V), Paste as Connected, Paste Attributes and Effects, Remove Attributes, Duplicate; copy a primary clip with its connected media (12.3) | none (Undo and put-back only, `words.ts:71`) | missing: 1.5 | included | UG ch. Edit, RN 12.3 |
| **Nudge** a clip by a frame or ten (comma, period) and a subframe of audio; **swap clip positions** (12.3); **Move** clips up, down, left, right | none | missing: 1.5 | included | UG key table, RN 12.3 |
| **Compound clips** (Option-G), Open Clip, Break Apart Clip Items, Reference New Parent Clip | none | missing: not ranked | included | UG ch. Edit |
| **Auditions** (alternate takes in one place): Create, Duplicate, Finalize | none | missing: not ranked | included | UG ch. Edit |
| **Multicam clips**: up to 64 angles, 16 viewed at once; cut and switch angles with keys 1 to 9; audio-only or video-only switches; sync by audio, timecode or markers | none | missing: not ranked | included | UG ch. Multicam, FH |
| **Synchronize Clips** (Option-Command-G; picture of its dialog, `synchronized-clip-dialog.png`), batch sync is asked for (§4.1) | none | missing: not ranked | included | UG p290, pic |
| **Live Multicam** (up to four iPhones or iPads, Final Cut Pro for iPad) and **Share to your Mac** | none | left out: an iPad feature; the Mac flow only receives the project | included | UG ch. iPad, FH |
| **Gaps, placeholders, generators**: Insert Gap (Option-W), Placeholder, Insert Default Generator | none | missing: 1.5 for gaps; the rest not ranked | included | UG key table |
| **Freeze frame** (Option-F; Insert/Connect Freeze Frame) and **Add Adjustment Clip** (11.1: colour and effects across clips) | none | missing: not ranked | included | UG key table, RN 11.1 |
| **Roles**: Video, Titles, Dialogue, Music, Effects, subroles; Assign Roles; Edit Roles; Timeline Index > Roles | none | missing: not ranked | included | UG ch. Roles, pic |
| **Disable clip** (V), **Solo** (Option-S), **Detach Audio** (Control-Shift-S), Expand and Collapse Audio, Audio Components | none | missing: 1.5 for detach and disable; the rest not ranked | included | UG key table |
| **Disconnect clips** (13.0; Option-`) | none | missing: 1.5 | included | RN 13.0 |
| **Record Voiceover** (Window > Record Voiceover, Option-Command-8; Start or Stop, Option-Shift-A) | none | missing: recording, after 1.4 | included | UG ch. Audio, key table |
| **Text-based editing**: none. Transcript Search finds a word; it does not cut it (asked for since 2023, §4.1) | select words, **Delete** cuts them, **Enter** puts them back (`key-routing.ts:84-94`) | better: FCP has no word-level cut; ours is the whole edit | included | UG ch. Search, FC #138 |

### 2.5 Effects, transitions, titles, keyframes, masks, tracking (UG effects chapters; RN 11.0 to 13.0)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Built-in content**: "more than 300 built-in special effects, transitions, and generators" (no count per kind is published) | none | missing: not ranked | included | UG p9, FH |
| **Video effects browser** (Command-5): categories such as Blur and Color; Add Default Video Effect (Option-E) | none | missing: not ranked | included | UG ch. Effects |
| **Transitions browser** (Control-Command-5); Cross Dissolve is the default (Command-T); **Modular transitions** (11.0) | none | missing: 1.8 (transitions) | included | UG ch. Transitions, RN 11.0 |
| **Flow transition**: merges jump cuts to remove pauses or mistakes in on-camera footage (UG p406) | **Smooth jump cuts**: a punch-in at each cut, found by the speaker's face (`words.ts:144-151`, `shorts/smooth-cuts.ts`) | same: both hide a jump cut; quality of either is unseen | included | UG p406 |
| **Titles**: Basic Title (Control-T), Basic Lower Third (Control-Shift-T), a browser of 2D and 3D titles, a Subtitles category | captions only (`preview/captions.ts:15`) | missing: 1.5 (titles) | included | UG ch. Titles |
| Text inspector: **Preset (2D and 3D styles; save a look)** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Text** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Font** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Font Style** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Size (to 288)** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Alignment** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Vertical Alignment** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Line Spacing** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Tracking** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Kerning** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **Baseline** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **All Caps** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| Text inspector: **All Caps Size** | none | missing: 1.5 (titles) | included | UG ch. Titles, Text inspector |
| **Find and Replace Title Text** (Edit menu); Next Text and Previous Text (Option-Tab) | Command-F finds spoken words only (`key-routing.ts:137`) | missing: 1.5 (titles) | included | UG steps |
| **Generators**: backgrounds, textures, solids; Placeholder; Insert Default Generator (Option-Command-W) | none | missing: not ranked | included | UG ch. Generators |
| **Transform** (Position, Rotation, Scale, Anchor), with on-screen controls (picture `viewer-transform-controls.png`) | a Short's frame is dragged on the picture (`shorts/frame-drag.ts`); no transform | missing: not ranked | included | UG p410, pic |
| **Crop** (Trim, Crop and Ken Burns types; Shift-C), **Distort** (Option-D), **Ken Burns** | none | missing: not ranked | included | UG p411-p413 |
| **Spatial Conform** (Fit, Fill, None) and **Smart Conform** | Short (9:16) follows the speaker (`words.ts:112-125`) | same for the vertical reframe (§2.6); fit and fill unseen | included | UG p127, p411 |
| **Opacity** and **Compositing** controls in the Video inspector | none | missing: not ranked | included | UG p302-p303 |
| Blend mode: **Subtract** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Darken** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Multiply** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Color Burn** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Linear Burn** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Add** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Lighten** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Screen** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Color Dodge** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Linear Dodge** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Overlay** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Soft Light** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Hard Light** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Vivid Light** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Linear Light** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Pin Light** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Hard Mix** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Difference** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Exclusion** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Stencil Alpha** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Stencil Luma** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Silhouette Alpha** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Silhouette Luma** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Behind** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Alpha Add** | none | missing: not ranked | included | UG p731-p740 |
| Blend mode: **Premultiplied Mix** | none | missing: not ranked | included | UG p731-p740 |
| **Keyframes**: Linear or Smooth; Ease In, Out, Both; Hold; From Path; easing options (13.0); Show Video or Audio Animation; copy, cut, paste keyframes; next and previous keyframe | none | missing: not ranked | included | UG ch. Keyframes, RN 13.0 |
| **Retime**: preset speeds, custom speed, ramps, Reverse, Rewind, Instant Replay, Jump Cut speed-up, Hold, Normal Speed Segment, Reset; the Retime Editor (Command-R) | none | missing: not ranked | included | UG ch. Retime |
| Retime quality: **Fast (Floor)** | none | missing: not ranked | included | UG ch. Retime |
| Retime quality: **Fast (Nearest Frame)** | none | missing: not ranked | included | UG ch. Retime |
| Retime quality: **Good (Frame Blending)** | none | missing: not ranked | included | UG ch. Retime |
| Retime quality: **Better (Optical Flow)** | none | missing: not ranked | included | UG ch. Retime |
| Retime quality: **Best (Machine Learning)** | none | missing: not ranked | included | UG ch. Retime |
| **Smooth Slo-Mo** (machine-learning slow motion; Apple silicon) | none | missing: not ranked | included | FH, UG steps |
| **Natural Motion Blur** (13.0): a shutter-angle slider with optical flow and machine learning | none | missing: not ranked | included | RN 13.0 |
| **Stabilization**: Automatic, InertiaCam, SmoothCam; Rolling Shutter | none | missing: not ranked | included | UG ch. Stabilization |
| Mask: **Draw Mask** | none | missing: not ranked | included | UG ch. Masks |
| Mask: **Graduated Mask** | none | missing: not ranked | included | UG ch. Masks |
| Mask: **Image Mask** | none | missing: not ranked | included | UG ch. Masks |
| Mask: **Magnetic Mask** (11.0; picks the subject by machine learning) | none | missing: 1.7 (background removal) | included | UG ch. Masks, RN 11.0 |
| Mask: **Scene Removal Mask** | none | missing: 1.7 (background removal) | included | UG ch. Masks |
| Mask: **Shape Mask** | none | missing: not ranked | included | UG ch. Masks |
| Mask: **Vignette Mask** | none | missing: not ranked | included | UG ch. Masks |
| **Auto Mask** (12.3): Shrink or Expand, Erode, Blur | none | missing: 1.7 (background removal) is the nearest | included | RN 12.3 |
| **Keyers**: Green Screen Keyer, Luma Keyer | none | missing: not ranked | included | UG ch. Keying |
| Object tracking analysis: **Point Cloud** | none; ours follows the speaker's face only to frame a Short (`shorts/track.ts`) | missing: not ranked | included | UG p740 |
| Object tracking analysis: **Machine Learning** | none; ours follows the speaker's face only to frame a Short (`shorts/track.ts`) | missing: not ranked | included | UG p740 |
| Object tracking analysis: **Automatic** | none; ours follows the speaker's face only to frame a Short (`shorts/track.ts`) | missing: not ranked | included | UG p740 |
| Object tracking analysis: **Combined** | none; ours follows the speaker's face only to frame a Short (`shorts/track.ts`) | missing: not ranked | included | UG p740 |
| **Adjustment clips** (11.1): colour and effects over clips beneath | none | missing: not ranked | included | RN 11.1 |
| **Effect presets**: Save Video Effects Preset, Save Audio Effects Preset; Copy, Paste and Remove Effects | none | missing: not ranked | included | UG steps |
| **Picture-in-Picture and Callout effects** (11.0) | none | missing: not ranked | included | RN 11.0 |
| **Third-party effects, titles and templates** (made in Motion, or as plug-ins) | none | missing: not ranked (a plug-in route) | third-party | FH |
| **Motion templates**: custom titles, effects, generators and transitions built in Motion | none | left out: needs a second paid app | **+Motion** | FH, AS |
| **MotionVFX effects built in** and **Content Hub** (13.0) | none | left out: a paid effects store; ours is free and open | **Subscription** | RN 13.0, CS |
| **Sound effects**: "over 1300 royalty-free sound effects"; music from the Photos, Videos, and Audio sidebar | none | missing: 1.8 (music) | included | FH |
| **HDR** work: Rec. 2020 PQ and HLG, HDR brightness for titles, tone-mapping options | phone HDR is tone-mapped to SDR once, at open (`electron/ffmpeg-jobs.ts:89-95`) | missing: HDR in and out, not ranked | included | UG ch. HDR |
| **Spatial video** (MV-HEVC), **360 degree video**, stereoscopic and headset viewing | none | left out: not in the plan | included | RN 11.0, UG ch. 360 |
| **Cinematic mode** clips: the Cinematic editor and tool; Cinematic effects from Final Cut Camera (12.4) | none | left out: iPhone Cinematic footage is not in the plan | included | RN 12.4 |

### 2.6 Captions, subtitles, Smart Conform, beats (UG p391-p393, p127; pictures `generate-captions-timeline.png`, `subtitle-inspector.png`)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Generate Captions > Closed Captions** (Shift-Command-C): SRT closed captions in a caption role; Apple silicon; a language model downloads once; U.S. English only in 12.3, 23 more languages in 13.0 on macOS 27 | captions are written when the video opens, in English and 24 other European languages, on Apple chip or Intel (`words.ts:52`, README) | better: no command, no chip rule, more languages today | included | UG p391, RN 12.3, 13.0 |
| **Generate Captions > Subtitles** (Shift-Command-S): title clips that use the Subtitle title | **Subtitles** style (`words.ts:106-110`) | same | included | UG p391-p393 |
| **Transcribe to Captions** (11.0; the first form of the same) | captions at open (`words.ts:52`) | same | included | RN 11.0 |
| Subtitle animation style: **None** | **Subtitles** show one block at a time (`words.ts:106-110`) | same | included | UG p393 |
| Subtitle animation style: **Fade** | none | missing: not ranked | included | UG p393 |
| Subtitle animation style: **Scale** | none | missing: not ranked | included | UG p393 |
| Subtitle animation style: **Highlight** | **Word by word** lights the spoken word (`words.ts:106-111`, `preview/captions.ts:15`) | same | included | UG p393 |
| Subtitle animation style: **Fill** | none | missing: not ranked | included | UG p393 |
| **Animate By**: Character, Word, Line, All | word by word or a block (`words.ts:106-111`) | same for word and block; character and line are missing, not ranked | included | UG p393 |
| **Vertical Social Media Safe** (keeps subtitles out of the app overlays) | Short captions have their own shape: 18 characters, 1 line, 2.5 s, 3 words (`shared/transcript.ts:57`) | same | included | UG p393 |
| **Subtitle look**: font, size, colours, background opacity, corner radius, width, height, X and Y offsets | one look per style, fixed (`shared/transcript.ts:53,57`) | missing: 1.5 (titles) | included | UG p393, pic |
| **Caption editor**: Add Caption (Option-C), Edit Caption (Control-Shift-C), Split, Join, Resolve Overlaps, Duplicate Captions, Extract Captions | a misheard word is corrected in 1.2.2 (`docs/plan.md`) | missing: 1.2.2 for editing a word; the rest not ranked | included | UG steps |
| **Caption roles and languages** (one role per language; Duplicate Captions into another) | none: one language per video | missing: 1.6 (captions translated) | included | UG steps |
| Caption format: **CEA-608 (can be embedded)** | none | missing: not ranked | included | UG ch. Captions |
| Caption format: **iTT (sidecar file)** | none | missing: not ranked | included | UG ch. Captions |
| Caption format: **SRT (sidecar file)** | **As a file (.srt)** (`export-view.ts:206`, `export/srt.ts`) | same | included | UG ch. Captions |
| **Convert closed captions to subtitles**, **Select All Subtitles**, edit several subtitles at once in the Inspector (12.3); closed captions default to SRT (13.0) | none | missing: not ranked | included | RN 12.3, 13.0 |
| **Burn the subtitles in**: subtitles are title clips, so they are in the exported picture | **In the video** (`words.ts:182-183`) | same | included | UG p391 |
| **Smart Conform**: set the project's Video Format to Vertical or Square, tick Smart Conform, and clips are reframed; overscan view on reframed clips (UG p98, p127) | **Short (9:16)** follows the speaker with a frame the person can drag (`words.ts:112-125`, `shorts/track.ts`, `shorts/frame-drag.ts`) | same: both reframe on their own; quality of either is unseen | included | UG p98, p127, p411 |
| **Beat Detection** (12.0): a grid of the music's beats; Enable Beat Detection (Option-B); View > Beat Detection Grid | none | missing: 1.8 (music) | included | RN 12.0, UG key table |

### 2.7 Apple's AI tools: accounts, allowances, subscription (RN; CS)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Intelligence features** need Apple silicon, an Apple Account and iCloud; there is a monthly usage allowance and paid usage packs; **Show Usage** and **Reset Permissions** in the app menu | no account, no allowance; models run on this computer (README) | better: nothing to count or buy | included, with a usage allowance | CS, UG steps |
| **Advanced image generation and editing** (13.0) | none | left out: making pictures is hubnx Photo's | **Subscription** | RN 13.0, CS |
| **Edit in Pixelmator Pro** and **Send frame to Pixelmator Pro** (12.3) | none | left out: a stills editor is hubnx Photo's | **Subscription** | RN 12.3, 13.0 |
| **Projects made with subscription features need an active subscription to open or edit** | no licence check on any file (AGPL-3.0) | better: a file always opens | **Subscription** | CS |
| **Newer features need a newer macOS**: 13.0 needs macOS 26.6; 23 caption languages and Cinematic effects need macOS 27 | macOS 13 or later, Windows 10 and 11, Linux (README) | better: older computers still run it | included | RN 13.0, 12.4 |

### 2.8 Audio (UG Audio chapters)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Audio Enhancements** inspector (Command-8): the panel of audio tools for one clip | a **Clean voice** switch (`cleanup-panel.ts:27`) | same: one switch, with no amounts | included | UG ch. Audio, pic |
| **Equalization** (presets and a graphic EQ) | none | missing: not ranked | included | UG ch. Audio |
| **Voice Isolation** (an Amount slider) | **Clean voice** (`words.ts:143`, `cleanup-panel.ts:27`) | same: no amount; quality against FCP is unseen | included | UG ch. Audio, FH |
| **Loudness** (Amount, Uniformity) | the export evens loudness to -14 LUFS (`words.ts:176-191`) | same: no setting | included | UG ch. Audio |
| **Background Noise Removal** (Amount) | **Clean voice**, built on DPDFNet-2 (README) | same | included | UG ch. Audio |
| **Hum Removal** (50 or 60 Hz) | none | missing: not ranked | included | UG ch. Audio |
| **Match Audio** (Shift-Command-M): match one clip's sound to another | none | missing: not ranked | included | UG key table |
| **Adjust Volume**: absolute and relative, Control-L; Raise or Lower 1 dB; Silence; Reset; a volume line on the clip | none | missing: 1.8 (volume) | included | UG ch. Audio |
| **Audio fades**: fade handles, Fade In, Fade Out, Crossfade (Option-T), Apply and Remove Fades | none | missing: 1.8 (fades) | included | UG ch. Audio |
| **Audio Meters** (Shift-Command-8) and **Monitor Audio** (Shift-A) | none | missing: not ranked | included | UG key table |
| **Pan and surround**: Panner (Stereo Left/Right, Basic Surround, Create Space, Dialogue, Music, Ambience, Circle), channel configuration | none | missing: not ranked | included | UG ch. Audio |
| **Audio effects**: reverbs including Quantec QRS (11.1), EQ, compressor, Audio Units plug-ins; Add Default Audio Effect (Option-Command-E) | none | missing: not ranked | included | UG ch. Audio, RN 11.1 |
| **Expand Audio** (Control-S) to separate the audio and video parts; Audio Components; Detach Audio | none | missing: not ranked | included | UG key table |
| **Audio Skimming** (Shift-S) and nudge audio by a subframe (Option-comma, Option-period) | none | missing: not ranked | included | UG key table |
| **Align Audio** (Trim menu) | none | missing: not ranked | included | UG steps |
| **Music and sound effects** from the sidebar; Beat Detection grid | none | missing: 1.8 (music and transitions) | included | FH, RN 12.0 |
| **Record Voiceover** panel (Window > Record Voiceover, Option-Command-8) | none | missing: recording, after 1.4 | included | UG ch. Audio |
| **Audio-only export** formats (AAC, AIFF, MP3, WAV and more) come through Compressor | the export is a film (`export-view.ts:100-107`) | missing: not ranked (FCP needs +Compressor) | **+Compressor** | UG ch. Share |
| **No mixer, no ducker, no AU inserts on tracks**: Final Cut Pro has none; "Pro Audio features" is #2 in a top-requests list (§4.1) | none | same: neither has a mixer; Music's border (`docs/plan.md`) | included | FX #02 |

### 2.9 Colour, scopes, LUTs (UG p766-p773, p830-p833; pictures `color-board.png`, `color-curves-and-scopes.png`)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Color Board** (Color, Saturation and Exposure panes; Global, Shadows, Midtones, Highlights; Control-Command-C, -S, -E; picture `color-board.png`) | none | missing: not ranked | included | UG p773, pic |
| **Color Wheels** | none | missing: not ranked | included | UG ch. Color |
| **Color Curves** (Luma, Red, Green, Blue; Hue vs Hue, Hue vs Sat, Hue vs Luma; picture `color-curves-and-scopes.png`) | none | missing: not ranked | included | UG p766, pic |
| **Color Adjustments**: Exposure, Contrast, Brightness, Highlights, Black Point, Shadows, Super Highlights, Saturation, warmth and tint per range | none | missing: not ranked | included | UG ch. Color |
| **Balance Color** (automatic; Option-Command-B) and the import option | none | missing: not ranked | included | UG ch. Color |
| **Match Color** (12.3; Option-Command-M) | none | missing: not ranked | included | RN 12.3 |
| **Enhance Light and Color** (Control-Option-Command-O) | none | missing: not ranked | included | FH, UG key table |
| **Color presets** and **Add Color Adjustment** | none | missing: not ranked | included | UG ch. Color |
| **Color masks and shape masks** on a correction | none | missing: not ranked | included | UG ch. Color |
| **Project Color Space** (Rec. 709, Rec. 2020, PQ, HLG) and HDR tone-map options | phone HDR is tone-mapped to SDR once, at open (`electron/ffmpeg-jobs.ts:89-95`) | missing: not ranked; ours converts, FCP edits in HDR | included | UG p124-p131, ch. HDR |
| Video scope: **Waveform (Control-Command-W)** | none | missing: not ranked | included | UG p766, ch. Scopes, pic |
| Video scope: **Vectorscope (Control-Command-V)** | none | missing: not ranked | included | UG p766, ch. Scopes, pic |
| Video scope: **Histogram** | none | missing: not ranked | included | UG p766, ch. Scopes, pic |
| Video scope: **RGB Parade** | none | missing: not ranked | included | UG p766, ch. Scopes, pic |
| Camera LUT: **Apple Log** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Apple Log 2** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **ARRI Log C** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **ARRI Log C (3D LUT)** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **ARRI LogC4** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Blackmagic Design Film** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Blackmagic Design Film 4K** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Canon Log** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Canon Log 2/Cinema Gamut** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Canon Log 3/Cinema Gamut** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **DJI D-Log** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Fujifilm F-Log** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Fujifilm F-Log2** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Nikon N-Log** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Panasonic V-Log** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Sony S-Log2/S-Gamut** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Sony S-Log3/S-Gamut3** | none | missing: not ranked | included | UG p830-p833 |
| Camera LUT: **Sony S-Log3/S-Gamut3.Cine** | none | missing: not ranked | included | UG p830-p833 |
| **Custom LUT effect**: create, import or share a custom look (a clip effect, unlike a camera LUT) | none | missing: not ranked | included | UG p830-p833 |
| **Comparison Viewer** (Control-Command-6): a still or another clip beside the shot | none | missing: not ranked | included | UG key table |

### 2.10 Keyboard shortcuts: Apple's own table, every row, counted whole (UG p944-p964)

The guide's table is called "shortcuts for common commands"; the Command Editor holds more. Rows are in Apple's order, in Apple's ten groups. A key is printed as Apple prints it. Two keys appear twice in the table as printed (Command-1; Control-T). Gestures are in §2.1 and the Touch Bar tables are not counted.

**Application (9)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Hide Application (Command-H) | Mac app menu roles (`menu.ts:37-39,46`) | same | included | UG p944-964, key #1 |
| Hide Other Applications (Option-Command-H) | Mac app menu roles (`menu.ts:37-39,46`) | same | included | UG p944-964, key #2 |
| Keyboard Customization (Option-Command-K) | none | missing: not ranked | included | UG p944-964, key #3 |
| Minimize (Command-M) | Mac app menu roles (`menu.ts:37-39,46`) | same | included | UG p944-964, key #4 |
| Open Library (Command-O) | none | left out: ours has no library; an edit is its video | included | UG p944-964, key #5 |
| Quit (Command-Q) | Mac app menu roles (`menu.ts:37-39,46`) | same | included | UG p944-964, key #6 |
| Redo Change (Shift-Command-Z) | Command-Z, Shift-Command-Z, Command-Y (`key-routing.ts:135-136`) | same | included | UG p944-964, key #7 |
| Settings (Command-Comma (,)) | Settings on Command-comma (`menu.ts:35`) | same | included | UG p944-964, key #8 |
| Undo Change (Command-Z) | Command-Z, Shift-Command-Z, Command-Y (`key-routing.ts:135-136`) | same | included | UG p944-964, key #9 |

**Editing (126)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Adjust Volume Absolute (Control-Option-L) | none | missing: 1.8 (volume, music) | included | UG p944-964, key #10 |
| Adjust Volume Relative (Control-L) | none | missing: 1.8 (volume, music) | included | UG p944-964, key #11 |
| Append to Storyline (E) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #12 |
| Audition: Add to Audition (Control-Shift-Y) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #13 |
| Audition: Duplicate as Audition (Option-Y) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #14 |
| Audition: Duplicate from Original (Shift-Command-Y) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #15 |
| Audition: Replace and Add to Audition (Shift-Y) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #16 |
| Blade (Command-B) | S splits at the playhead (`key-routing.ts:141`, `timeline-view.ts:256`); one track, so Blade All is Blade | same: the key is S | included | UG p944-964, key #17 |
| Blade All (Shift-Command-B) | S splits at the playhead (`key-routing.ts:141`, `timeline-view.ts:256`); one track, so Blade All is Blade | same: the key is S | included | UG p944-964, key #18 |
| Break Apart Clip Items (Shift-Command-G) | none | missing: not ranked | included | UG p944-964, key #19 |
| Change Duration (Control-D) | none | missing: not ranked | included | UG p944-964, key #20 |
| Collapse to Connected Storyline (Shift-Command-Down Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #21 |
| Connect Default Lower Third (Control-Shift-T) | none | missing: 1.5 (titles) | included | UG p944-964, key #22 |
| Connect Default Title (Control-T) | none | missing: 1.5 (titles) | included | UG p944-964, key #23 |
| Connect to Primary Storyline (Q) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #24 |
| Connect to Primary Storyline - Backtimed (Shift-Q) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #25 |
| Disconnect Connected Clips (Option-Grave Accent (`)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #26 |
| Copy (Command-C) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #27 |
| Create Audition (Command-Y) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #28 |
| Create Storyline (Command-G) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #29 |
| Cut (Command-X) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #30 |
| Cut and Switch to Viewer Angle 1 (1) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #31 |
| Cut and Switch to Viewer Angle 2 (2) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #32 |
| Cut and Switch to Viewer Angle 3 (3) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #33 |
| Cut and Switch to Viewer Angle 4 (4) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #34 |
| Cut and Switch to Viewer Angle 5 (5) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #35 |
| Cut and Switch to Viewer Angle 6 (6) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #36 |
| Cut and Switch to Viewer Angle 7 (7) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #37 |
| Cut and Switch to Viewer Angle 8 (8) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #38 |
| Cut and Switch to Viewer Angle 9 (9) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #39 |
| Delete (Delete) | Delete or Backspace removes the piece (`key-routing.ts:142`) | same | included | UG p944-964, key #40 |
| Delete Selection Only (Option-Command-Delete) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #41 |
| Deselect All (Shift-Command-A) | Esc clears the selection (`key-routing.ts:95`) | same: the key is Esc | included | UG p944-964, key #42 |
| Detach Audio (Control-Shift-S) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #43 |
| Detect Edits (Shift-E) | none | missing: not ranked | included | UG p944-964, key #44 |
| Duplicate (Command-D) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #45 |
| Enable Beat Detection (Option-B) | none | missing: 1.8 (volume, music) | included | UG p944-964, key #46 |
| Enable/Disable Clip (V) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #47 |
| Expand Audio (Control-S) | none | missing: not ranked | included | UG p944-964, key #48 |
| Expand/Collapse Audio Components (Control-Option-S) | none | missing: not ranked | included | UG p944-964, key #49 |
| Extend Edit (Shift-X) | none | missing: not ranked | included | UG p944-964, key #50 |
| Extend Selection Down (Shift-Down Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #51 |
| Extend Selection to Next Clip (Control-Command-Right-Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #52 |
| Extend Selection Up (Shift-Up Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #53 |
| Finalize Audition (Option-Shift-Y) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #54 |
| Insert (W) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #55 |
| Insert/Connect Freeze Frame (Option-F) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #56 |
| Insert Gap (Option-W) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #57 |
| Insert Default Generator (Option-Command-W) | none | missing: not ranked | included | UG p944-964, key #58 |
| Lift from Storyline (Option-Command-Up Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #59 |
| Lower Volume 1 dB (Control-Hyphen (-)) | none | missing: 1.8 (volume, music) | included | UG p944-964, key #60 |
| Move Playhead Position (Control-P) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #61 |
| Move Down (Option-Down Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #62 |
| Move Left (Option-Left Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #63 |
| Move Right (Option-Right Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #64 |
| Move Up (Option-Up Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #65 |
| New Compound Clip (Option-G) | none | missing: not ranked | included | UG p944-964, key #66 |
| Nudge Audio Subframe Left (Option-Comma (,)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #67 |
| Nudge Audio Subframe Left Many (Option-Shift-Comma (,)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #68 |
| Nudge Audio Subframe Right (Option-Period (.)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #69 |
| Nudge Audio Subframe Right Many (Option-Shift-Period (.)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #70 |
| Nudge Down (Option-Down Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #71 |
| Nudge Left (Comma (,)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #72 |
| Nudge Left Many (Shift-Comma (,)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #73 |
| Nudge Right (Period (.)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #74 |
| Nudge Right Many (Shift-Period (.)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #75 |
| Nudge Up (Option-Up Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #76 |
| Open Audition (Y) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #77 |
| Override Connections (Grave Accent (`)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #78 |
| Overwrite (D) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #79 |
| Overwrite - Backtimed (Shift-D) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #80 |
| Overwrite to Primary Storyline (Option-Command-Down Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #81 |
| Paste as Connected (Option-V) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #82 |
| Paste Insert at Playhead (Command-V) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #83 |
| Previous Angle (Control-Shift-Left Arrow) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #84 |
| Previous Audio Angle (Option-Shift-Left Arrow) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #85 |
| Previous Pick (Control-Left Arrow) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #86 |
| Previous Video Angle (Shift-Command-Left Arrow) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #87 |
| Raise Volume 1 dB (Control-Equal Sign (=)) | none | missing: 1.8 (volume, music) | included | UG p944-964, key #88 |
| Rename Clip (Control-Command-R) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #89 |
| Replace (Shift-R) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #90 |
| Replace from Start (Option-R) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #91 |
| Replace with Gap (Shift-Delete) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #92 |
| Select All (Command-A) | Command-A selects every word (`key-routing.ts:69`) | same | included | UG p944-964, key #93 |
| Select Clip (C) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #94 |
| Select Clip Above (Command-Up Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #95 |
| Select Clip Below (Command-Down Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #96 |
| Select Connected Clips (Control-Command-A) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #97 |
| Select Left Audio Edge (Shift-Left Bracket ([)) | none | missing: not ranked (trimming) | included | UG p944-964, key #98 |
| Select Left Edge (Left Bracket ([)) | none | missing: not ranked (trimming) | included | UG p944-964, key #99 |
| Select Left and Right Audio Edit Edges (Shift-Backslash (\)) | none | missing: not ranked (trimming) | included | UG p944-964, key #100 |
| Select Left and Right Edit Edges (Backslash (\)) | none | missing: not ranked (trimming) | included | UG p944-964, key #101 |
| Select Left and Right Video Edit Edges (Control-Backslash (\)) | none | missing: not ranked (trimming) | included | UG p944-964, key #102 |
| Select Left Video Edge (Control-Left Bracket ([)) | none | missing: not ranked (trimming) | included | UG p944-964, key #103 |
| Select Next Angle (Control-Shift-Right Arrow) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #104 |
| Select Next Audio Angle (Option-Shift-Right Arrow) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #105 |
| Select Next Clip (Command-Right Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #106 |
| Select Next Pick (Control-Right Arrow) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #107 |
| Select Next Video Angle (Shift-Command-Right Arrow) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #108 |
| Select Previous Clip (Command-Left Arrow) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #109 |
| Select Right Audio Edge (Shift-Right Bracket (])) | none | missing: not ranked (trimming) | included | UG p944-964, key #110 |
| Select Right Edge (Right Bracket (])) | none | missing: not ranked (trimming) | included | UG p944-964, key #111 |
| Select Right Video Edge (Control-Right Bracket (])) | none | missing: not ranked (trimming) | included | UG p944-964, key #112 |
| Set Additional Selection End (Shift-Command-O) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #113 |
| Set Additional Selection Start (Shift-Command-I) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #114 |
| Show/Hide Precision Editor (Control-E) | none | missing: not ranked | included | UG p944-964, key #115 |
| Snapping (N) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #116 |
| Solo (Option-S) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #117 |
| Source Media: Audio & Video (Shift-1) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #118 |
| Source Media: Audio Only (Shift-3) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #119 |
| Source Media: Video Only (Shift-2) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #120 |
| Split Caption (Control-Option-Command-C) | none | missing: not ranked | included | UG p944-964, key #121 |
| Switch to Viewer Angle 1 (Option-1) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #122 |
| Switch to Viewer Angle 2 (Option-2) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #123 |
| Switch to Viewer Angle 3 (Option-3) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #124 |
| Switch to Viewer Angle 4 (Option-4) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #125 |
| Switch to Viewer Angle 5 (Option-5) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #126 |
| Switch to Viewer Angle 6 (Option-6) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #127 |
| Switch to Viewer Angle 7 (Option-7) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #128 |
| Switch to Viewer Angle 8 (Option-8) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #129 |
| Switch to Viewer Angle 9 (Option-9) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #130 |
| Timeline Scrolling (Option-Shift-S) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #131 |
| Toggle Storyline Mode (G) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #132 |
| Trim End (Option-Right Bracket (])) | none | missing: not ranked | included | UG p944-964, key #133 |
| Trim Start (Option-Left Bracket ([)) | none | missing: not ranked | included | UG p944-964, key #134 |
| Trim to Selection (Option-Backslash (\)) | none | missing: not ranked | included | UG p944-964, key #135 |

**Effects (34)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Add Adjustment Clip (Option-A) | none | missing: not ranked | included | UG p944-964, key #136 |
| Add Basic Lower Third (Control-Shift-T) | none | missing: 1.5 (titles) | included | UG p944-964, key #137 |
| Add Basic Title (Control-T) | none | missing: 1.5 (titles) | included | UG p944-964, key #138 |
| Add Color Adjustment (Option-Command-O) | none | missing: not ranked | included | UG p944-964, key #139 |
| Add Default Audio Effect (Option-Command-E) | none | missing: not ranked | included | UG p944-964, key #140 |
| Add Default Transition (Command-T) | none | missing: 1.8 (transitions) | included | UG p944-964, key #141 |
| Add Default Video Effect (Option-E) | none | missing: not ranked | included | UG p944-964, key #142 |
| Add Auto Mask (Control-Command-K) | none | missing: 1.7 (background removal) is the nearest | included | UG p944-964, key #143 |
| Add Magnetic Mask (Control-Command-M) | none | missing: 1.7 (background removal) | included | UG p944-964, key #144 |
| Enhance Light and Color (Control-Option-Command-O) | none | missing: not ranked | included | UG p944-964, key #145 |
| Color Board: Reset Current Board Controls (Option-Delete) | none | missing: not ranked | included | UG p944-964, key #146 |
| Color Board: Switch to the Color Pane (Control-Command-C) | none | missing: not ranked | included | UG p944-964, key #147 |
| Color Board: Switch to the Exposure Pane (Control-Command-E) | none | missing: not ranked | included | UG p944-964, key #148 |
| Color Board: Switch to the Saturation Pane (Control-Command-S) | none | missing: not ranked | included | UG p944-964, key #149 |
| Copy Effects (Option-Command-C) | none | missing: not ranked | included | UG p944-964, key #150 |
| Copy Keyframes (Option-Shift-C) | none | missing: not ranked | included | UG p944-964, key #151 |
| Crossfade (Option-T) | none | missing: 1.8 (transitions) | included | UG p944-964, key #152 |
| Cut Keyframes (Option-Shift-X) | none | missing: not ranked | included | UG p944-964, key #153 |
| Enable/Disable Balance Color (Option-Command-B) | none | missing: not ranked | included | UG p944-964, key #154 |
| Match Audio (Shift-Command-M) | none | missing: not ranked | included | UG p944-964, key #155 |
| Match Color (Option-Command-M) | none | missing: not ranked | included | UG p944-964, key #156 |
| Next Text (Option-Tab) | none | missing: 1.5 (titles) | included | UG p944-964, key #157 |
| Paste Attributes (Shift-Command-V) | none | missing: not ranked | included | UG p944-964, key #158 |
| Paste Effects (Option-Command-V) | none | missing: not ranked | included | UG p944-964, key #159 |
| Paste Keyframes (Option-Shift-V) | none | missing: not ranked | included | UG p944-964, key #160 |
| Previous Text (Option-Shift-Tab) | none | missing: 1.5 (titles) | included | UG p944-964, key #161 |
| Remove Attributes (Shift-Command-X) | none | missing: not ranked | included | UG p944-964, key #162 |
| Remove Effects (Option-Command-X) | none | missing: not ranked | included | UG p944-964, key #163 |
| Retime: Create Normal Speed Segment (Shift-N) | none | missing: not ranked | included | UG p944-964, key #164 |
| Retime: Hold (Shift-H) | none | missing: not ranked | included | UG p944-964, key #165 |
| Retime: Reset (Option-Command-R) | none | missing: not ranked | included | UG p944-964, key #166 |
| Show/Hide Magnetic Mask Editor (Control-Option-Command-M) | none | missing: 1.7 (background removal) | included | UG p944-964, key #167 |
| Show/Hide Retime Editor (Command-R) | none | missing: not ranked | included | UG p944-964, key #168 |
| Solo Animation (Control-Shift-V) | none | missing: not ranked | included | UG p944-964, key #169 |

**General (12)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Consolidate Motion Content (Option-Shift-Command-C) | none | left out: ours has no library; an edit is its video | included | UG p944-964, key #170 |
| Delete (Delete) | Delete or Backspace removes the piece (`key-routing.ts:142`) | same | included | UG p944-964, key #171 |
| Find (Command-F) | Command-F searches the spoken words (`key-routing.ts:137`) | same: ours searches words, not clips | included | UG p944-964, key #172 |
| Go to Event Viewer (Option-Command-3) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #173 |
| Import Media (Command-I) | Choose a video or drop one (`words.ts:18-22`) | same: one video at a time | included | UG p944-964, key #174 |
| Library Properties (Control-Command-J) | none | left out: ours has no library; an edit is its video | included | UG p944-964, key #175 |
| Move to Trash (Command-Delete) | none | left out: ours has no library; an edit is its video | included | UG p944-964, key #176 |
| New Project (Command-N) | nothing to set for one video: the edit takes the video's own size (`words.ts:17-30`) | better: no dialog; a project of many clips needs a format (1.5) | included | UG p944-964, key #177 |
| Project Properties (Command-J) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #178 |
| Render All (Control-Shift-R) | none: there is no render step | better: nothing to render before play | included | UG p944-964, key #179 |
| Render Selection (Control-R) | none: there is no render step | better: nothing to render before play | included | UG p944-964, key #180 |
| Reveal in Finder (Shift-Command-R) | none | missing: not ranked | included | UG p944-964, key #181 |

**Marking (45)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Add Caption (Option-C (or Control-Option-C if the caption editor is open)) | none | missing: not ranked | included | UG p944-964, key #182 |
| Add Marker (M) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #183 |
| All Clips (Control-C) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #184 |
| Add Marker and Modify (Option-M) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #185 |
| Apply Keyword Tag 1 (Control-1) | none | missing: not ranked | included | UG p944-964, key #186 |
| Apply Keyword Tag 2 (Control-2) | none | missing: not ranked | included | UG p944-964, key #187 |
| Apply Keyword Tag 3 (Control-3) | none | missing: not ranked | included | UG p944-964, key #188 |
| Apply Keyword Tag 4 (Control-4) | none | missing: not ranked | included | UG p944-964, key #189 |
| Apply Keyword Tag 5 (Control-5) | none | missing: not ranked | included | UG p944-964, key #190 |
| Apply Keyword Tag 6 (Control-6) | none | missing: not ranked | included | UG p944-964, key #191 |
| Apply Keyword Tag 7 (Control-7) | none | missing: not ranked | included | UG p944-964, key #192 |
| Apply Keyword Tag 8 (Control-8) | none | missing: not ranked | included | UG p944-964, key #193 |
| Apply Keyword Tag 9 (Control-9) | none | missing: not ranked | included | UG p944-964, key #194 |
| Clear Selected Ranges (Option-X) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #195 |
| Clear Range End (Option-O) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #196 |
| Clear Range Start (Option-I) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #197 |
| Delete Marker (Control-M) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #198 |
| Delete Markers in Selection (Control-Shift-M) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #199 |
| Deselect All (Shift-Command-A) | Esc clears the selection (`key-routing.ts:95`) | same: the key is Esc | included | UG p944-964, key #200 |
| Edit Caption (Control-Shift-C) | a misheard word is corrected in 1.2.2 (`docs/plan.md`) | missing: 1.2.2 (correct a misheard word) | included | UG p944-964, key #201 |
| Favorite (F) | none | missing: not ranked | included | UG p944-964, key #202 |
| Favorites (Control-F) | none | missing: not ranked | included | UG p944-964, key #203 |
| Hide Rejected (Control-H) | none | missing: not ranked | included | UG p944-964, key #204 |
| New Keyword Collection (Shift-Command-K) | none | missing: not ranked | included | UG p944-964, key #205 |
| New Smart Collection (Option-Command-N) | none | missing: not ranked | included | UG p944-964, key #206 |
| Range Selection Tool (R) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #207 |
| Reject (Delete) | none | missing: not ranked | included | UG p944-964, key #208 |
| Rejected (Control-Delete) | none | missing: not ranked | included | UG p944-964, key #209 |
| Remove All Keywords From Selection (Control-0) | none | missing: not ranked | included | UG p944-964, key #210 |
| Roles: Apply Dialogue Role (Control-Option-D) | none | missing: not ranked | included | UG p944-964, key #211 |
| Roles: Apply Effects Role (Control-Option-E) | none | missing: not ranked | included | UG p944-964, key #212 |
| Roles: Apply Music Role (Control-Option-M) | none | missing: not ranked | included | UG p944-964, key #213 |
| Roles: Apply Titles Role (Control-Option-T) | none | missing: not ranked | included | UG p944-964, key #214 |
| Roles: Apply Video Role (Control-Option-V) | none | missing: not ranked | included | UG p944-964, key #215 |
| Select All (Command-A) | Command-A selects every word (`key-routing.ts:69`) | same | included | UG p944-964, key #216 |
| Select Clip Range (X) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #217 |
| Set Additional Range End (Shift-Command-O) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #218 |
| Set Additional Range Start (Shift-Command-I) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #219 |
| Set Range End (O) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #220 |
| Set Range End (Control-O) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #221 |
| Set Range Start (I) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #222 |
| Set Range Start (Control-I) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #223 |
| Closed Captions (Shift-Command-C) | captions are written when the video opens (`words.ts:52`) | better: no command to run | included | UG p944-964, key #224 |
| Subtitles (Shift-Command-S) | Subtitles style, chosen once (`words.ts:106-110`) | same | included | UG p944-964, key #225 |
| Unrate (U) | none | missing: not ranked | included | UG p944-964, key #226 |

**Organization (7)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Hide Browser Clips (Option-H) | none | missing: not ranked | included | UG p944-964, key #227 |
| New Event (Option-N) | none | left out: ours has no library; an edit is its video | included | UG p944-964, key #228 |
| New Folder (Shift-Command-N) | none | left out: ours has no library; an edit is its video | included | UG p944-964, key #229 |
| Reveal Source in Browser (Shift-F) | none | missing: not ranked | included | UG p944-964, key #230 |
| Reveal Project in Browser (Option-Shift-Command-F) | none | missing: not ranked | included | UG p944-964, key #231 |
| Show/Hide Hidden Clips (Option-Shift-H) | none | missing: not ranked | included | UG p944-964, key #232 |
| Synchronize Clips (Option-Command-G) | none | missing: not ranked | included | UG p944-964, key #233 |

**Playback and navigation (69)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Audio Skimming (Shift-S) | none | missing: not ranked | included | UG p944-964, key #234 |
| Audition: Preview (Control-Command-Y) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #235 |
| Clip Skimming (Option-Command-S) | none | missing: not ranked | included | UG p944-964, key #236 |
| Cut/Switch Multicam Audio Only (Option-Shift-3) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #237 |
| Cut/Switch Multicam Audio and Video (Option-Shift-1) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #238 |
| Cut/Switch Multicam Video Only (Option-Shift-2) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #239 |
| Down (Down Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #240 |
| Down (Control-Down Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #241 |
| Duplicate Range: Go to Next Related Clip (Option-Command-Right Arrow) | none | missing: not ranked | included | UG p944-964, key #242 |
| Duplicate Range: Go to Previous Related Clip (Option-Command-Left Arrow) | none | missing: not ranked | included | UG p944-964, key #243 |
| Go Back 10 Frames (Shift-Left Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #244 |
| Go Forward 10 Frames (Shift-Right Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #245 |
| Go to Beginning (Home key (or Fn-Left Arrow)) | Home and End move the word selection, not the playhead (`key-routing.ts:82`) | missing: 1.5 (more tracks) | included | UG p944-964, key #246 |
| Go to End (End key (or Fn-Right Arrow)) | Home and End move the word selection, not the playhead (`key-routing.ts:82`) | missing: 1.5 (more tracks) | included | UG p944-964, key #247 |
| Go to Next Bank (Option-Shift-Apostrophe (’)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #248 |
| Go to Next Edit (Apostrophe (’)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #249 |
| Go to Next Field (Option-Right Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #250 |
| Go to Next Focus Point (Option-Shift-Command-Right Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #251 |
| Go to Next Frame (Right Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #252 |
| Go to Next Subframe (Option-Right Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #253 |
| Go to Previous Bank (Option-Shift-Semicolon (;)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #254 |
| Go to Previous Edit (Semicolon (;)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #255 |
| Go to Previous Field (Option-Left Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #256 |
| Go to Previous Focus Point (Option-Shift-Command-Left Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #257 |
| Go to Previous Frame (Left Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #258 |
| Go to Previous Subframe (Option-Left Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #259 |
| Go to Range End (Shift-O) | none | missing: not ranked | included | UG p944-964, key #260 |
| Go to Range Start (Shift-I) | none | missing: not ranked | included | UG p944-964, key #261 |
| Look Clockwise (Control-Option-Command-Right Bracket) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #262 |
| Look Counterclockwise (Control-Option-Command-Left Bracket) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #263 |
| Look Down (Control-Option-Command-Down Arrow) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #264 |
| Look Left (Control-Option-Command-Left Arrow) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #265 |
| Look Right (Control-Option-Command-Right Arrow) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #266 |
| Look Up (Control-Option-Command-Up Arrow) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #267 |
| Loop Playback (Command-L) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #268 |
| Mirror VR Headset (Control-Option-Command-9) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #269 |
| Monitor Audio (Shift-A) | none | missing: not ranked | included | UG p944-964, key #270 |
| Negative Timecode Entry (Hyphen (-)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #271 |
| Next Clip (Control-Command-Right Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #272 |
| Next Keyframe (Option-Apostrophe (’)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #273 |
| Next Marker (Control-Apostrophe (’)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #274 |
| Output to VR Headset (Control-Option-Command-7) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #275 |
| Paste Timecode (Option-Shift-Command-V) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #276 |
| Play Around (Shift-Question Mark (?)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #277 |
| Play Forward (L) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #278 |
| Play from Playhead (Option-Space bar) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #279 |
| Play Full Screen (Shift-Command-F) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #280 |
| Play Rate .5 (Option-L) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #281 |
| Play Rate -.5 (Option-J) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #282 |
| Play Reverse (J) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #283 |
| Play Reverse (Control-J) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #284 |
| Play Reverse (Shift-Space bar) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #285 |
| Play Selection (Slash (/)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #286 |
| Play to End (Control-Shift-O) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #287 |
| Play/Pause (Space bar) | Space plays (`key-routing.ts:139`) | same | included | UG p944-964, key #288 |
| Play/Pause (Control-Space bar) | none | left out: a second key for the same job | included | UG p944-964, key #289 |
| Positive Timecode Entry (Equal Sign (=)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #290 |
| Previous Clip (Control-Command-Left Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #291 |
| Previous Keyframe (Option-Semicolon (;)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #292 |
| Previous Marker (Control-Semicolon (;)) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #293 |
| Set Monitoring Angle (Shift-V) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #294 |
| Skimming (S) | none | missing: not ranked | included | UG p944-964, key #295 |
| Start/Stop Voiceover Recording (Option-Shift-A) | none | missing: recording, after 1.4 | included | UG p944-964, key #296 |
| Stop (K) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #297 |
| Stop (Control-K) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #298 |
| Timeline History Back (Command-Left Bracket ([)) | none | left out: one timeline, nothing to go back through | included | UG p944-964, key #299 |
| Timeline History Forward (Command-Right Bracket (])) | none | left out: one timeline, nothing to go back through | included | UG p944-964, key #300 |
| Up (Up Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #301 |
| Up (Control-Up Arrow) | click moves the playhead (`timeline-view.ts:195-200`); Space plays | missing: 1.5 (more tracks) | included | UG p944-964, key #302 |

**Share and tools (11)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Share to Default Destination (Command-E) | Export button (`words.ts:176`, `export-view.ts:115-117`) | same | included | UG p944-964, key #303 |
| Select (Arrow) Tool (A) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #304 |
| Blade Tool (B) | none: ours has no tools | missing: not ranked | included | UG p944-964, key #305 |
| Cinematic Tool (Control-Shift-F) | none | left out: iPhone Cinematic footage is not in the plan | included | UG p944-964, key #306 |
| Crop Tool (Shift-C) | none | missing: not ranked | included | UG p944-964, key #307 |
| Distort Tool (Option-D) | none | missing: not ranked | included | UG p944-964, key #308 |
| Hand Tool (H) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #309 |
| Position Tool (P) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #310 |
| Transform Tool (Shift-T) | none | missing: not ranked | included | UG p944-964, key #311 |
| Trim Tool (T) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #312 |
| Zoom Tool (Z) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #313 |

**View (31)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Show/Hide Cinematic Editor (Control-Option-F) | none | left out: iPhone Cinematic footage is not in the plan | included | UG p944-964, key #314 |
| Show/Hide Content Hub (Option-Command-5) | none | left out: a paid effects store; ours is free and open | **Subscription** | UG p944-964, key #315 |
| Show/Hide MotionVFX Browser (Option-Shift-5) | none | left out: a paid effects store; ours is free and open | **Subscription** | UG p944-964, key #316 |
| Clip Appearance: Clip Labels Only (Control-Option-6) | none | missing: not ranked | included | UG p944-964, key #317 |
| Clip Appearance: Decrease Waveform Size (Control-Option-Down Arrow) | none | missing: not ranked | included | UG p944-964, key #318 |
| Clip Appearance: Filmstrips Only (Control-Option-5) | none | missing: not ranked | included | UG p944-964, key #319 |
| Clip Appearance: Increase Waveform Size (Control-Option-Up Arrow) | none | missing: not ranked | included | UG p944-964, key #320 |
| Clip Appearance: Large Filmstrips (Control-Option-4) | none | missing: not ranked | included | UG p944-964, key #321 |
| Clip Appearance: Large Waveforms (Control-Option-2) | none | missing: not ranked | included | UG p944-964, key #322 |
| Clip Appearance: Waveforms and Filmstrips (Control-Option-3) | none | missing: not ranked | included | UG p944-964, key #323 |
| Clip Appearance: Waveforms Only (Control-Option-1) | none | missing: not ranked | included | UG p944-964, key #324 |
| Decrease Clip Height (Shift-Command-Hyphen (-)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #325 |
| Increase Clip Height (Shift-Command-Equal Sign (=)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #326 |
| Expand/Collapse Subroles (Control-Option-Command-S) | none | missing: not ranked | included | UG p944-964, key #327 |
| Show Fewer Filmstrip Frames (Shift-Command-Comma (,)) | none | missing: not ranked | included | UG p944-964, key #328 |
| Generate Image (Option-Shift-G) | none | left out: making pictures is hubnx Photo's | **Subscription** | UG p944-964, key #329 |
| Show Image Playground (Option-Shift-P) | none | left out: making pictures is hubnx Photo's | **Subscription** | UG p944-964, key #330 |
| Show/Hide 2-Up When Trimming (Option-U) | none | missing: not ranked | included | UG p944-964, key #331 |
| Show/Hide Audio Animation (Control-A) | none | missing: not ranked | included | UG p944-964, key #332 |
| Show/Hide Audio Lanes (Option-Shift-Command-S) | none | missing: not ranked | included | UG p944-964, key #333 |
| Show/Hide Skimmer Info (Control-Y) | none | missing: not ranked | included | UG p944-964, key #334 |
| Show/Hide Video Animation (Control-V) | none | missing: not ranked | included | UG p944-964, key #335 |
| Show More Filmstrip Frames (Shift-Command-Period (.)) | none | missing: not ranked | included | UG p944-964, key #336 |
| Show One Frame per Filmstrip (Option-Shift-Command-Comma (,)) | none | missing: not ranked | included | UG p944-964, key #337 |
| Toggle Filmstrip/List View (Option-Command-2) | none | missing: not ranked | included | UG p944-964, key #338 |
| Vertical Zoom to Fit (Option-Shift-Z) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #339 |
| View Clip Names (Option-Shift-N) | none | missing: not ranked | included | UG p944-964, key #340 |
| Zoom In (Command-Plus Sign (+)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #341 |
| Zoom Out (Command-Minus Sign (–)) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #342 |
| Zoom to Fit (Shift-Z) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #343 |
| Zoom to Samples (Control-Z) | none | missing: 1.5 (more tracks) | included | UG p944-964, key #344 |

**Windows (43)**

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Anaglyph (Control-Option-Command-3) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #345 |
| Anaglyph Monochrome (Control-Option-Command-4) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #346 |
| Anaglyph Outline (Control-Option-Command-5) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #347 |
| Background Tasks (Command-9) | job lines for the copy, the speech model and the captions (`words.ts:31-62`) | same | included | UG p944-964, key #348 |
| Both Eyes (Control-Option-Command-Grave Accent (`)) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #349 |
| Decrease Field of View (Control-Option-Command-Equal Sign (=)) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #350 |
| Difference (Control-Option-Command-7) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #351 |
| Go to Audio Enhancements (Command-8) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #352 |
| Go to Browser (Command-1) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #353 |
| Go to Color Inspector (Command-6) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #354 |
| Go to Inspector (Option-Command-4) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #355 |
| Go to Timeline (Command-2) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #356 |
| Go to Viewer (Command-3) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #357 |
| Increase Field of View (Control-Option-Command-Minus Sign (–)) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #358 |
| Left Eye Only (Control-Option-Command-1) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #359 |
| Next Tab (Control-Tab) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #360 |
| Previous Tab (Control-Shift-Tab) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #361 |
| Record Voiceover (Option-Command-8) | none | missing: recording, after 1.4 | included | UG p944-964, key #362 |
| Reset Angle (Control-Option-Command-0) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #363 |
| Reset Field of View (Control-Option-Command-Delete) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #364 |
| Right Eye Only (Control-Option-Command-2) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #365 |
| Show Horizon (Shift-Command-H) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #366 |
| Show Vectorscope (Control-Command-V) | none | missing: not ranked | included | UG p944-964, key #367 |
| Show Video Waveform (Control-Command-W) | none | missing: not ranked | included | UG p944-964, key #368 |
| Show/Hide Angles (Shift-Command-7) | none | missing: not ranked (multicam, audition) | included | UG p944-964, key #369 |
| Show/Hide Audio Meters (Shift-Command-8) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #370 |
| Show/Hide Browser (Control-Command-1) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #371 |
| Show/Hide Comparison Viewer (Control-Command-6) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #372 |
| Show/Hide Effects Browser (Command-5) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #373 |
| Show/Hide Transitions Browser (Control-Command-5) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #374 |
| Show/Hide Event Viewer (Control-Command-3) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #375 |
| Show/Hide Inspector (Command-4) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #376 |
| Show/Hide Keyword Editor (Command-K) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #377 |
| Show/Hide Libraries (Command-1) | none | left out: ours has no library; an edit is its video | included | UG p944-964, key #378 |
| Show/Hide Photos, Videos, and Audio (Shift-Command-1) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #379 |
| Show/Hide Sidebar (Command-Grave Accent (`)) | none | left out: ours has no library; an edit is its video | included | UG p944-964, key #380 |
| Show/Hide 360° Viewer (Option-Command-7) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #381 |
| Show/Hide Timeline (Control-Command-2) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #382 |
| Show/Hide Timeline Index (Shift-Command-2) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #383 |
| Show/Hide Titles and Generators (Option-Command-1) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #384 |
| Show/Hide Video Scopes (Command-7) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #385 |
| Superimpose (Control-Option-Command-6) | none | left out: 360, stereo and headset viewing are not in the plan | included | UG p944-964, key #386 |
| Toggle Inspector Height (Control-Command-4) | fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild of 12-22 lays out panels | included | UG p944-964, key #387 |

### 2.11 Share and export (UG Share chapters; Settings > Destinations)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Share to Default Destination** (Command-E) and the Share button | **Export** button (`words.ts:176`, `export-view.ts:115-117`) | same | included | UG ch. Share |
| **Share destination: Email** | none | left out: ours saves a file | included | UG Settings > Destinations |
| **Share destination: Social Platforms** (renamed from YouTube and Facebook): saves a file to post by hand; no upload | Export saves a file and a note says how to post it (`words.ts:184`) | same: neither uploads | included | UG Settings > Destinations; FH |
| **Share destination: Still image** | none | missing: not ranked | included | UG Settings > Destinations |
| **Share destination: Export File and Apple Devices** | **For: Wide or Short**, **Size**, **Captions** (`words.ts:178-183`) | better: three choices instead of a preset list | included | UG Settings > Destinations |
| **Share destination: Compressor Presets** | none | left out: a second paid app | **+Compressor** | UG Settings > Destinations |
| **Share destination: HTTP Live Streaming** | none | left out: a streaming package | included | UG Settings > Destinations |
| **Share destination: Bundle** (several destinations at once) | none | missing: not ranked | included | UG Settings > Destinations |
| **Add Destination** (File > Share > Add Destination) | none | left out: one Export dialog | included | UG steps |
| **Master File** (the default; ProRes in the guide) | one MP4 film at 5, 8 or 40 Mb/s (`export/presets.ts:6,9`) | same: one default file; the codec was not re-checked in code | included | UG ch. Share |
| Export File format: **ProRes (all flavours)** | none | missing: not ranked | included | UG ch. Share |
| Export File format: **AVC-Intra** | none | left out: a broadcast or camera-company format | included | UG ch. Share |
| Export File format: **DV** | none | left out: a broadcast or camera-company format | included | UG ch. Share |
| Export File format: **DVCPRO HD** | none | left out: a broadcast or camera-company format | included | UG ch. Share |
| Export File format: **H.264** | MP4 from a hardware encoder where there is one (`export/export-video.ts:117-119`) | same | included | UG ch. Share |
| Export File format: **HDV** | none | left out: a broadcast or camera-company format | included | UG ch. Share |
| Export File format: **HEVC** | none | missing: not ranked | included | UG ch. Share |
| Export File format: **MPEG IMX** | none | left out: a broadcast or camera-company format | included | UG ch. Share |
| Export File format: **MV-HEVC** (spatial video) | none | left out: not in the plan | included | UG ch. Share |
| Export File format: **MXF** | none | left out: a broadcast or camera-company format | included | UG ch. Share |
| Export File format: **Uncompressed 4:2:2 8-bit and 10-bit** | none | missing: not ranked | included | UG ch. Share |
| Export File format: **XDCAM** | none | left out: a broadcast or camera-company format | included | UG ch. Share |
| **More formats through Compressor**: AAC, AIFF, CAF, AC3/EC3, FLAC, MP3, MPEG-2/4, WAV, image sequences | none | missing: not ranked | **+Compressor** | UG ch. Share |
| **Export Image Sequence** and **Save Current Frame** | none | missing: not ranked | included | UG steps |
| **Export a range or a selection** (share only part of the timeline) | none | missing: not ranked | included | UG ch. Share |
| **Background Share**: keep editing while a file is made; Background Tasks (Command-9) | progress and Cancel in the export dialog (`export-view.ts:123-129`, `words.ts:199-205`) | unseen: whether ours edits during an export was not checked | included | UG ch. Share |
| **Vertical or square export**: project Video Format, Smart Conform, then Share | **For: Short** with 1080x1920 and a 180 s limit (`words.ts:178-180`, `export/presets.ts:32,36`) | better: one choice, no project change | included | UG p98, p127 |
| **Resolution and quality** per destination | **Size** 720p, 1080p, 4K (`words.ts:181`, `export/presets.ts:6`) | same | included | UG ch. Share |
| **Compressor** for batch queues, droplets and custom presets | none | missing: not ranked (an export queue) | **+Compressor** | FH, AS |
| **Share to Apple Vision Pro** and spatial video export | none | left out: not in the plan | included | UG steps |
| **Send iTMS package** and **Send Frame** to another app | none | left out: Apple's own stores and apps | included | UG steps |

### 2.12 Settings, system, accessibility, help (UG Settings; AS; FH)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Settings pane: General** | Settings (Command-comma): Updates, Counts once, Help, Privacy, Terms, Source (`words.ts:221-245`) | same: a Settings window with far fewer options | included | UG Settings |
| **Settings pane: Editing** | none | missing: not ranked | included | UG Settings |
| **Settings pane: Playback** | none | missing: not ranked | included | UG Settings |
| **Settings pane: Import** | none | missing: not ranked | included | UG Settings |
| **Settings pane: Destinations** | none | left out: one Export dialog | included | UG Settings |
| **Background rendering** (Off by default from 12.3), render cache, **Render All** and **Render Selection** | no render step (`key-routing.ts:139`: Space plays at once) | better: nothing to render before play | included | RN 12.3, UG key table |
| **Storage locations** (library, cache, backups) and Consolidate | none | left out: ours has no library to place | included | UG steps |
| **Hardware**: macOS 26.6 or later; 8 GB RAM, 16 GB recommended; 7.2 GB disk; Mac only | macOS 13 or later (Apple chip or Intel), Windows 10 and 11, Linux; speech model about 670 MB (README) | better: three systems and older Macs | included | AS, FH |
| **Interface languages** (ten: English, French, German, Italian, Japanese, Korean, Portuguese, Simplified and Traditional Chinese, Spanish) | none | unseen: ours was not checked for interface languages | included | AS |
| **Accessibility**: the guide has no VoiceOver chapter; the App Store page says the developer has not said which accessibility features it supports | a transcript listbox with live announcements (`transcript-view.ts:80-83`) | better: claimed for ours; FCP's behaviour is unseen | included | UG, AS |
| **Updates** through the App Store; release notes page | Check for Updates... and an update notice (`menu.ts:33`, `words.ts:211-220`) | same | included | RN |
| **Help**: the Mac User Guide; in-app guides (12.0); a demo project (Allie Sherlock, 12.0); Download Demo Project | Help: Send Feedback, Open-source Licenses, Source Code on GitHub (`menu.ts:41-45`) | missing: not ranked (in-app guides, a demo project) | included | RN 12.0, UG steps |
| **Feedback** to Apple through Feedback Assistant (fcp.cafe: Apple acts only on those reports) | **Send Feedback...** inside the app (`words.ts:259-286`) | same | included | FC |
| **Privacy & Analytics** (app menu) | Privacy line and Counts once, with an opt-out (`words.ts:234-241`) | same | included | UG steps |
| **Final Cut Camera** and **Final Cut Pro for iPad**: record on a phone or tablet, finish on the Mac | none | left out: no phone or tablet app; recording on this computer is after 1.4 | included | UG p43, FH |

### 2.13 Price, licence, support, learning (AS; CS; FH)

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Price**: $299.99 once from the Mac App Store; Family Sharing for up to six people | free, AGPL-3.0, no sign-up (README) | better | $299.99 | AS |
| **Apple Creator Studio**: $12.99 a month or $129 a year (students and teachers $2.99 a month or $29.99 a year); one month free for a new subscriber | free | better | **Subscription** | CS |
| **Trial**: the trial and specs pages redirect to the product page; a 90-day trial is no longer shown | no trial needed | better | included | FH |
| **Motion** ($49.99) and **Compressor** ($49.99) sold separately; both are in Creator Studio | everything is in one app | better | **+Motion** and **+Compressor** | AS, CS |
| **One-time version lacks** MotionVFX, Content Hub and Image Generation | nothing is held back | better | included | CS, RN 13.0 |
| **Source code** | AGPL-3.0, open on GitHub (`menu.ts:41-45`) | better | included | README |
| **Learning**: Apple's User Guide (1,025 pages, 524 contents entries) and in-app guides (12.0) | none yet | missing: not ranked | included | UG, RN 12.0 |
| **Support**: Apple Support, Apple Community (discussions), Feedback Assistant | in-app Feedback (`words.ts:259-286`) and GitHub | same | included | FH |

## 3. Flows, step by step

Steps are counted from the User Guide's own procedures where one exists. Final Cut Pro was not run (§7.3), so a step count is the guide's, not a stopwatch.

### 3.1 The seven flows

| Flow | Final Cut Pro | hubnx Video today | Verdict |
|---|---|---|---|
| **Import** | 1 Open or create a library (it opens on its own the first time). 2 File > Import > Media, or Command-I. 3 Pick files; set the import options: Transcribe audio (language), Fix audio problems, Separate mono and group stereo, Remove silent channels, Assign Audio Role, Balance color, Find people, Create Smart Collection, Visual Search, optimized or proxy media (UG Import). 4 Click Import. 5 The clips are in an event in the browser. 6 Drag a clip to the timeline or press E to append it. About 6 steps and 11 options | **Choose a video** or drop one (`words.ts:18-22`). The smooth-playback copy and the captions start on their own (`words.ts:35-36,52`). 1 step | **better** |
| **Rough cut** (a talk, pauses and mistakes out) | Mark a range (I and O), press E to append; or skim, blade (Command-B) before and after each pause, select the piece, Delete; Flow transition to hide the jump (UG p406). Transcript Search finds a word but does not cut it. About 4 steps for each pause | Select words and press Delete, or **Clean up**: every long pause shown, then cut in one click, spacing Tight, Natural or Relaxed (`words.ts:127-139`, `cleanup-panel.ts:20-22,45-48`). 1 click for all pauses | **better** |
| **Captions** | Edit > Generate Captions > Closed Captions (Shift-Command-C) or Subtitles (Shift-Command-S); a language model downloads once, internet needed; Apple silicon; U.S. English only in 12.3, 23 more languages on macOS 27 in 13.0. Fix text in the Inspector; style the Subtitle title (animation, font, size, colours, offsets); export SRT or burn in (UG p391-p393). About 4 steps | Written at open. Choose **Subtitles** or **Word by word** (`words.ts:106-111`); at export **In the video**, **As a file (.srt)** or **None** (`words.ts:182-183`). 2 steps | **better** (a misheard word is corrected in 1.2.2) |
| **Audio clean-up** | Select the clip, open Audio Enhancements (Command-8), switch on Voice Isolation and set Amount; Loudness and Background Noise Removal have Amounts; Hum Removal 50 or 60 Hz; Equalization. About 3 steps and an ear | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`); the export evens loudness to -14 LUFS (`words.ts:176-191`). 1 step | **same** (ours has no amounts; quality against FCP is **unseen**) |
| **Colour** | Color Inspector (Command-6): Color Board, Color Wheels, Color Curves, Color Adjustments; Balance Color, Match Color (12.3), Enhance Light and Color; scopes; camera LUTs; HDR (UG p766, p773, p830) | None. Phone HDR is tone-mapped to SDR once, at open (`electron/ffmpeg-jobs.ts:89-95`) | **missing**, not ranked |
| **Titles** | Titles browser (Option-Command-1) or Control-T for a Basic Title; drag to the timeline; edit in the Text inspector: Preset, Text, Font, Font Style, Size, Alignment, Vertical Alignment, Line Spacing, Tracking, Kerning, Baseline, All Caps, All Caps Size (UG Titles). About 4 steps | None but captions (`preview/captions.ts:15`) | **missing**, 1.5 |
| **Export to YouTube, or a Short** | Share > Export File (Command-E): Settings (format, video codec, resolution, colour space), Info, Roles, Next, name and place. Social Platforms saves a file; there is no upload (FH, UG). A vertical film needs the project's Video Format set to Vertical, with Smart Conform ticked, before or after editing (UG p98, p127). About 5 steps; 8 or more for vertical | **Export**: For Wide or Short, Size, Captions, Export (`words.ts:176-185`). The Short is framed on the speaker. 3 choices | **better** |

### 3.2 Use cases at each step

| Use case | Final Cut Pro | hubnx Video today | Verdict |
|---|---|---|---|
| **First use** | A library and a browser appear, with in-app guides and a demo project since 12.0 (RN 12.0). Reviews still say it takes a long time to get used to the trackless timeline (§4.2, theme B) | Drop a video or choose one; nothing else to set (`words.ts:17-30`) | **better** |
| **The expert, keyboard only** | 387 commands in the key table (§2.10), a Command Editor (Option-Command-K) with command sets that can be exported and imported | A few keys (`key-routing.ts:135-142`); transcript keys (`key-routing.ts:69-114`) | **missing**, 1.5; presets for other editors, not ranked |
| **A large file** | Optimized media (ProRes) and proxy media (ProRes Proxy or HEVC at 3840x2160, 1920x1080, 960x540); background rendering Off by default since 12.3 | One smooth-playback copy at open (`words.ts:35`); how it copes with a very long file is not measured | **same** for the idea; a very long file is **unseen** against FCP |
| **A slow computer** | macOS 26.6 or later; 8 GB RAM at least, 16 GB recommended (AS). Apple Community and MacRumors threads of 2026 report freezes and slowdowns on macOS Tahoe (§4.2, theme A, search) | Runs on an 8 GB Intel Mac (README) | **better** |
| **A screen reader** | The guide has no accessibility chapter; the App Store page says the developer has not yet said which accessibility features it supports. Real behaviour **unseen** | A transcript listbox with live announcements (`transcript-view.ts:80-83`) | **better** (claimed for ours; FCP unseen) |
| **Offline** | Edits offline; the caption language model needs the internet once; Intelligence features need an Apple Account and iCloud (UG p391, CS) | Offline after the speech model (about 670 MB) is downloaded once (README) | **same** |
| **An error mid-flow** | Automatic saving; library backups at regular intervals, opened from File > Open Library > From Backup (UG p122). 13.0.1 fixed a failed short drag from the browser reported 2026-11-29 (fcp.cafe) | Saved a second after every change (`electron/project-file.ts:42-59`) | **same** for the idea |
| **No speech in the video** | Generate Captions finds nothing; editing is unaffected | No captions appear; split and delete still work (`key-routing.ts:141-142`) | **same** |
| **A phone** | Final Cut Camera records and its clips import on the Mac (UG p43); Final Cut Pro for iPad edits and sends the project to the Mac | None; a desktop app (`docs/plan.md`); recording is after 1.4 | **missing**, after 1.4 for recording |
| **Many clips** | Browser, events, keywords, smart collections, multicam, roles (§2.3, §2.4) | One video | **missing**, 1.5 |
| **Moving from another editor** | Import FCPXML 1.15, Final Cut Pro libraries and iMovie iOS projects; no import from Premiere or Resolve was found in the guide | None | **missing**, not ranked |

## 4. What users ask for and say

Every row is **(search)**, a search-result summary, or **(3p)**, a third-party page that was read, because G2, Capterra, TrustRadius, Software Advice and Trustpilot refused every fetch (HTTP 403), a MacRumors forum page refused too, and Apple Community pages redirect to Apple's home page. Votes: fcp.cafe's reaction counts are at most 1 per request, so they carry no weight. fcpx.tv's list is one author's ranking, not votes. Quotes are short; the rest is in my words.

### 4.1 Most wanted

| # | What is wanted | Source and date | Votes | Where we stand |
|---|---|---|---|---|
| 1 | **Text-based editing**: audio transcription, searchable transcript, titles and subtitles from it, export the transcript | fcpx.tv "101+ Top Requests for Final Cut Pro in 2026", item #03 (3p); fcp.cafe #138 "Transcription and Text-Based Editing", opened 2023-06-07, still open | author's #03; at most 1 reaction | Ours: select words, Delete cuts (`key-routing.ts:84-87`). Transcript Search (12.0) finds only |
| 2 | **Pro audio**: a mixer, AU inserts, ducking, audio-only crossfades; a better Voice Isolation and an audio ducker "like Resolve" | fcpx.tv #02 and #20 (3p) | author's #02, #20 | Clean voice only; volume and fades 1.8; deeper audio is Music's |
| 3 | **Automatic captions** | fcp.cafe #244, 2023-08-26 (delivered: Transcribe to Captions in 11.0, Generate Captions in 12.3); Apple calls it "one of the most requested" tools (Digital Camera World, 2026-06-30, 3p); App Store: 22 reviews ask for auto captions, "WISH YOU HAD AUTO CAPTIONS LIKE CAPCUT HAS" (`docs/product.md:144`) | 22 App Store reviews | **better**: 25 languages, any chip |
| 4 | **Remove silence automatically** | App Store review "PLEASE GIVE US AUTO REMOVE SILENCE" (`docs/product.md:144`, undated) | 1 quoted | **better**: Clean up |
| 5 | **A second timeline, a timeline overview, real timeline markers, lock clips or tracks, expand compound clips in place** | fcpx.tv #43, #52, #49, #18, #14 (3p) | author's ranks | 1.5 builds the first of these (more tracks, markers) |
| 6 | **Batch sync of audio and video clips** | fcpx.tv #16 (3p); fcp.cafe #516, 2026-02-11 | at most 1 reaction | **missing**, not ranked |
| 7 | **A better keyframe editor** and **unlimited undo with a history list** | fcpx.tv #06 and #35 (3p) | author's ranks | Undo and Redo only; a history list is **missing** |
| 8 | **Effects browser improvements and an online store** | fcpx.tv #15 (3p); partly answered by Content Hub and MotionVFX in 13.0, **Subscription** only (RN 13.0) | author's #15 | left out; effects not ranked |
| 9 | **Multicam improvements, flatten multicam** | fcpx.tv #77 (3p); fcp.cafe #431 | author's #77; at most 1 reaction | **missing**, not ranked |
| 10 | **Native Blackmagic RAW and ARRIRAW** | fcpx.tv #08 (3p); fcp.cafe #432 | author's #08; at most 1 reaction | **unseen** for ours (decoder list not checked) |
| 11 | **A one-time licence, not a subscription**: Apple's own words say both versions get Visual Search, Transcript Search and Beat Detection; no promise of full parity (MacRumors, 2026-01-14, 3p); "I think Apple has ended our 20-year affair" (Digital Camera World, January 2026, 3p) | MacRumors; Digital Camera World; Vice and heise on paywalled features (search) | not counted | **better**: free |
| 12 | **Smaller asks** from fcp.cafe: Subtitle template type in Motion (#555, 2026-09-03), Korean for Transcript Search and Visual Search (#542, 2026-05-26), a Focus Mode for the Beat Detection grid (#504, 2026-01-30) | fcp.cafe | at most 1 reaction each | **missing** or **unseen** |

fcpx.tv also says development has been "glacial for six years". Larry Jordan's 2022 list asked for a scrolling timeline, delivered in 10.7. TechRadar says editors' open-letter asks (collaboration, industry features) are still unanswered (3p).

### 4.2 Pains, by theme

| Theme | Count | What is said | Source | How we remove it |
|---|---|---|---|---|
| **A. Freezes, crashes and slowdowns, mostly on new macOS** | 10 | Apple Community threads of 2026: "Final Cut Pro non-responsive in Tahoe OS" (256239864, 256231604); "performance problems With final cut 12.3" (256320771); "Final Cut Pro 12.3 not responding, high fault count" (Tahoe 26.5.2, 256324917); "Final Cut Pro X 12 update crashes frequently" (256234273); "freezes after a few seconds on M1 MacBook Pro" (Sequoia 15.2, 256224279). MacRumors: "it looks like final cut pro is not ready for macos tahoe 26" (11.1.1 "totally unusable"); "has final cut pro x intentionally slowed down on OSX Tahoe 26.4". fcp.cafe: a short drag from the browser fails in 13.0 (reported 2026-11-29, fixed in 13.0.1). App Store: 52 crash reviews among 141 low-rated Mac reviews of 500 (`docs/product.md:144`) | Apple Community (search); MacRumors (search); fcp.cafe (3p); `docs/product.md:144` | Saved a second after every change; a run on an 8 GB Intel Mac; a crash loses a second of work |
| **B. Hard to learn; the trackless timeline** | 3 | "take a LOT of getting used to"; "not a fan of the non-traditional trackless timeline"; "harder to manage for complex, layered edits". Capterra 4.7 from 138 reviews and G2 4.4 from 374, as the summaries showed them | Capterra, Software Advice, G2 (search) | One screen, nothing to set up; the first cut in two steps (§3.1). A multi-track timeline (1.5) is the familiar kind |
| **C. Subscription and paywalls** | 5 | "customers who dislike subscriptions have been voicing their disappointment" (MacRumors, 2026-01-14); "I'd already paid for it" (Digital Camera World, January 2026); fears of "going the way of Adobe" (search); the paywall is 32 of 141 low-rated Mac reviews and 146 of 311 low-rated iPad reviews, with a one-time licence asked for 22 times (`docs/product.md:144`); a 2026 App Store review still praises "never had to pay a dime to maintain it" | MacRumors (3p); Digital Camera World (3p); App Store; `docs/product.md:144` | Free, AGPL-3.0, no sign-up |
| **D. Captions: sync and language** | 3 | Captions "never sync perfectly", "awful so far", up to 5 s early (Apple Community 256239433, February 2026, FCP 11.2 and 12); Generate Captions was U.S. English only from 12.3 until 13.0, which needs macOS 27 for its 23 more languages | Apple Community (search); RN 12.3, 13.0 | Captions are word-timed from the speech model at open; sync against FCP is **unseen** |
| **E. Mac only; few plug-ins and templates** | 2 | "much fewer plugins and templates than After Effects/Premiere"; Mac only | Capterra, G2 (search) | Windows, Mac and Linux. A plug-in route is **missing**, not ranked |
| **F. Library size and disk** | 2 | Project size grows from background rendering (Capterra); a 2025 App Store review says trashed events did not free disk space | Capterra (search); App Store | No library; nothing rendered ahead |
| **G. Slow progress** | 1 | "glacial for six years" (fcpx.tv); open-letter asks unanswered (TechRadar) | fcpx.tv, TechRadar (3p) | Released often, in the open (`docs/plan.md`) |

Counts: 7 themes, 26 pain rows (A 10, B 3, C 5, D 3, E 2, F 2, G 1). None was read at the review site itself.

## 5. What only we have

The rows say where Final Cut Pro has no counterpart. Where it has one (a Flow transition, Smart Conform, Voice Isolation, autosave) the row is in §2 with a verdict, not here.

### 5.1 Only ours

| FCP control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **(no control)** Edit by transcript for free: select words, **Delete** cuts them (struck through), **Enter** puts them back | `words.ts:63-92`, `key-routing.ts:69-114` | only ours: Transcript Search only finds | none in FCP | UG ch. Search, FC #138 |
| **(no control)** Captions in English and 24 other European languages, on this computer, on an Apple chip or Intel, free | README, `words.ts:52` | only ours: FCP's are U.S. English on Apple silicon until 13.0, then 23 languages on macOS 27 | none in FCP | RN 12.3, 13.0 |
| **(no control)** One-click **Clean up** with the pauses shown before they are cut and spacing Tight, Natural or Relaxed | `words.ts:127-139`, `cleanup-panel.ts:20-22,45-48` | only ours: no command that cuts pauses was found in the guide | none in FCP | UG (searched), `docs/product.md:144` |
| **(no control)** Silences drawn as hatched bands on the timeline, so a person sees what Clean up will take | `timeline-view.ts:123-134` | only ours | none in FCP | UG pic |
| **(no control)** Runs on Windows and Linux, on an 8 GB Intel Mac, with macOS 13 or later | README | only ours: FCP is Mac only, macOS 26.6, Apple silicon for most AI | none in FCP | AS, FH |
| **(no control)** No sign-up, no subscription, AGPL-3.0, every export free and unmarked, 4K; a file never needs a licence to open | README | only ours: FCP is $299.99, or $12.99 a month with files that need the subscription | none in FCP | AS, CS |
| **(no control)** The export names the place (**Wide**, **Short**) and sets format and loudness itself | `words.ts:176-191` | only ours: FCP shows destinations, codecs and tabs | none in FCP | UG ch. Share |
| **(no control)** A screen-reader transcript with live announcements | `words.ts:75-76,86-87`, `transcript-view.ts:80-83` | only ours (FCP's own state unseen) | unseen | UG, AS |


## 6. Counts

Counts are by each row's first verdict word; a row with a second verdict counts under the first. A row is one Final Cut Pro control, or a group of controls with the same verdict. **Rows from Apple's own lists** are the flagged rows: the keyboard table and the named lists below. The menu paths of §2.2 come from the guide's steps and are not counted as a list.

| Group | Rows | same | better | missing | left out | unseen | only ours | from Apple's lists |
|---|---|---|---|---|---|---|---|---|
| 2.1 Window, panels, libraries, projects, gestures | 28 | 3 | 1 | 20 | 4 | 0 | 0 | 6 |
| 2.2 Menus: every path the guide's steps name (not Apple's menu list) | 254 | 21 | 6 | 184 | 43 | 0 | 0 | 0 |
| 2.3 Import, media, organising, search | 25 | 4 | 3 | 13 | 4 | 1 | 0 | 0 |
| 2.4 Timeline and editing | 31 | 2 | 1 | 27 | 1 | 0 | 0 | 0 |
| 2.5 Effects, transitions, titles, keyframes, masks, tracking | 83 | 2 | 0 | 77 | 4 | 0 | 0 | 55 |
| 2.6 Captions, subtitles, Smart Conform, beats | 20 | 9 | 1 | 10 | 0 | 0 | 0 | 8 |
| 2.7 Apple's AI tools: accounts, allowances, subscription | 5 | 0 | 3 | 0 | 2 | 0 | 0 | 0 |
| 2.8 Audio | 19 | 5 | 0 | 14 | 0 | 0 | 0 | 0 |
| 2.9 Colour, scopes, LUTs | 34 | 0 | 0 | 34 | 0 | 0 | 0 | 22 |
| 2.10 Keyboard shortcuts: Apple's own table, every row, counted whole | 387 | 21 | 4 | 323 | 39 | 0 | 0 | 387 |
| 2.11 Share and export | 31 | 5 | 2 | 9 | 14 | 1 | 0 | 19 |
| 2.12 Settings, system, accessibility, help | 15 | 4 | 3 | 4 | 3 | 1 | 0 | 5 |
| 2.13 Price, licence, support, learning | 8 | 1 | 6 | 1 | 0 | 0 | 0 | 0 |
| 5.1 Only ours | 8 | 0 | 0 | 0 | 0 | 0 | 8 | 0 |
| **Total** | **948** | 77 | 30 | 716 | 114 | 3 | 8 | **502** |

The §5.1 rows carry the verdict *only ours*; so the five verdict columns add up to the §2 rows (940), and with the *only ours* column to 948.

**Against Apple's own reference**

| Reference | Items in the source | In this file | Counted whole |
|---|---|---|---|
| Keyboard-shortcut table (UG p944-p964) | 387 | one row each (§2.10) | yes |
| Trackpad gestures (UG p964-p965) | 6 | one row each (§2.1) | yes (six rows; the two-finger viewer gestures of 13.0 are a seventh, not from the list) |
| Blend modes (UG p731-p740) | 26 | one row each (§2.5) | yes |
| Text inspector controls (UG Titles) | 13 | one row each (§2.5) | yes |
| Retime quality modes | 5 | one row each (§2.5) | yes |
| Mask types | 7 | one row each (§2.5) | yes |
| Object-tracking analysis modes (UG p740) | 4 | one row each (§2.5) | yes |
| Subtitle animation styles (UG p393) | 5 | one row each (§2.6) | yes |
| Caption formats | 3 | one row each (§2.6) | yes |
| Camera LUTs (UG p830-p833) | 18 | one row each, plus the Custom LUT effect (§2.9) | yes |
| Video scopes | 4 | one row each (§2.9) | yes |
| Settings panes | 5 | one row each (§2.12) | yes |
| Share destinations | 7 | one row each (§2.11) | yes |
| Export File formats | 12 | one row each; uncompressed 8-bit and 10-bit share a row, and ProRes flavours share a row (§2.11) | yes, grouped |
| Menus | no Apple menu list; 254 paths named in the guide's steps | one row each (§2.2) | **no**: not a list |
| Effects, transitions, titles and generators | "more than 300", no list or counts by kind | one row for the lot (§2.5) | **no** |
| Import formats | 9 video and 7 audio names (UG Import) | one row (§2.3) | **no** |
| Touch Bar tables (UG p965-p967) | three tables | one row (§2.1) | **no** |
| Caption languages (13.0) | "23 new languages", not named | one row (§2.6) | **no** |
| Total rows from Apple's own lists | | 502 (of 948 rows) | |

**Gaps ranked** (the order a person feels them; the five are in §1)

1. A multi-track timeline with connect, insert, overwrite, copy and paste, snapping, zoom, markers, ranges, J K L and trims.
2. Titles, transitions, effects, keyframes, transform, crop, speed and blend modes.
3. Audio: volume, fades, equalization, meters, voiceover, music.
4. Many clips in and many formats out: the browser, keywords, proxies, multicam, XML; ProRes, HEVC, image sequences, a queue.
5. Colour and HDR: Color Board, wheels, curves, scopes, camera LUTs.
6. Background removal and masks (Magnetic Mask, Auto Mask, keyers) and object tracking (1.7 is the nearest).
7. A key for nearly everything and a way to change keys, with presets for people moving from another editor (the guide's 387 rows; ours has a handful: `key-routing.ts:135-142` and the transcript keys at `:69-114`).
8. A menu bar and a shortcut sheet on Windows and Linux (`electron/menu.ts:26-29`).

**Our side's own checks** (commit `011386a`; each line was read for this file)

| Row | Where |
|---|---|
| Undo and redo with Command-Z, Shift-Command-Z, Command-Y | `key-routing.ts:135-136` |
| Find with Command-F | `key-routing.ts:137` |
| Play with Space | `key-routing.ts:139` |
| Split with S | `key-routing.ts:141`, `timeline-view.ts:256` |
| Delete or Backspace | `key-routing.ts:142`, `timeline-view.ts:259-272` |
| Transcript keys: select all, find again, put back, arrows, cut, put back or toggle, Esc | `key-routing.ts:69-95` |
| Mac app menu, Help menu; no menu bar on Windows and Linux | `electron/menu.ts:25-47` |
| Choose a video or drop one | `words.ts:18-22` |
| Export sizes and Mb/s 5, 8, 40; Short 1080x1920; Short limit 180 s; caption outputs | `export/presets.ts:6,9,32,36,39` |
| Caption shapes 42/2/7 s/0.6 s and 18/1/2.5 s/0.35 s/3 words | `shared/transcript.ts:53,57` |
| Lit word colour | `preview/captions.ts:15` |
| Autosave a second after a change | `electron/project-file.ts:42-59` |
| HDR to SDR tone map | `electron/ffmpeg-jobs.ts:89-95` |
| Undo and redo buttons, clean voice, smooth cuts, spacing, Clean up | `cleanup-panel.ts:20-48` |
| Prefer a hardware encoder | `export/export-video.ts:117-119` |
| Transcript listbox, announcements | `transcript-view.ts:80-83` |
| SRT file | `export/srt.ts`, `export-view.ts:206` |

## 7. Sources

### 7.1 How Final Cut Pro was read

Apple's own documents, as published: the **Final Cut Pro User Guide for Mac, version 13.0** (the whole guide as one 1,025-page PDF, `help.apple.com/pdf/final-cut-pro/en_US/final-cut-pro-user-guide.pdf`, with the same text at `support.apple.com/guide/final-cut-pro/`; its contents list has 524 entries), Apple's release notes, the product and Creator Studio pages and the App Store pages. The keyboard-shortcut table (UG p944-p964) was taken whole. Pictures were taken from the guide and saved in `local/ui-research/final-cut-pro/` (11 PNGs). Our side was read from the code. Nothing of Final Cut Pro was installed, run or signed in to. Third-party pages were read where the site allowed it; the rest is marked **(search)**.

### 7.2 Source keys

| Key | Source |
|---|---|
| UG pNNN | User Guide for 13.0, printed page number (keys p944-p964; gestures p964-p965; Touch Bar p965-p967; Generate Captions p391-p393; Smart Conform p98, p127, p411; blend modes p731-p740; tracking p740; camera LUTs p830-p833; backups p122) |
| UG ch. X | the chapter of that name in the guide's contents; page not kept |
| UG steps | a menu path or key named in a step of the guide (Apple publishes no menu reference) |
| UG key table, key #n | the keyboard-shortcut table, row n counted from 1 |
| pic | a picture in the guide, saved in `local/ui-research/final-cut-pro/` |
| RN, RN 13.0 | Apple's release notes, `support.apple.com/en-us/102825` (11.0 on 2024-11-13 to 13.0.1 on 2026-12-14); "What's new" at `support.apple.com/guide/final-cut-pro/whats-new-ver19637ebab/13.0/mac/27` |
| FH | `apple.com/final-cut-pro/` (the trial and specs addresses redirect to it) |
| CS | `apple.com/apple-creator-studio/` |
| AS | App Store pages for Final Cut Pro (`apps.apple.com/us/app/final-cut-pro/id424389933`), Motion (`id434290957`) and Compressor (`id424390742`) |
| FX | fcpx.tv, "101+ Top Requests for Final Cut Pro in 2026", `fcpx.tv/top.html` (3p) |
| FC | fcp.cafe wish list and bug tracker, `fcp.cafe/wishlist`, GitHub `CommandPost/FCPCafe` (3p) |
| MR | `macrumors.com/2026/01/14/final-cut-pro-one-time-vs-creator-studio/` (3p) |
| DCW | Digital Camera World, two articles of 2026 (3p): `digitalcameraworld.com/photography/video-editing/the-popular-video-editor-final-cut-pro-just-gained-one-of-the-most-requested-features-and-its-coming-to-both-mac-and-ipad` and `.../uk/tech/software/ive-loved-you-ive-used-you-ive-made-books-about-you-but-now-final-cut-pro-i-think-apple-has-ended-our-20-year-affair` |
| LJ, TR, CD, MS | Larry Jordan `larryjordan.com/articles/what-key-features-does-apple-final-cut-pro-still-need/` (2022); TechRadar (editors' open letter); CineD, "Final Cut Pro 13 first look"; MacStories on 13 (3p) |
| `docs/product.md:144` | our own count of the Mac App Store reviews (500 reviews, 141 low) and the iPad reviews |
| (search) | a web-search summary only; the page itself was not read |
| (3p) | a third-party page, read |

### 7.3 What could not be seen

- **Final Cut Pro was not run.** Its speed, its real look, and the quality of Generate Captions, Magnetic Mask, Voice Isolation, Smart Conform, Smooth Slo-Mo and Visual Search are **unseen**.
- **Apple publishes no menu reference.** The menu rows (§2.2) are the paths the guide's steps name; ambiguous ones shared with Motion (File > Save, Save As, Copy, Move, Compress) and ones with a placeholder in brackets were dropped. The Workflows menu of older versions is not named in the 13.0 guide.
- **Counts of effects, transitions, titles and generators** are not published by kind; only "more than 300" together (UG p9). Their names were not listed.
- **The keyboard table** lists "shortcuts for common commands"; the Command Editor holds more. Two keys appear twice as printed (Command-1; Control-T). The Touch Bar tables (UG p965-p967) are not counted.
- **Languages for captions and Transcript Search**: only "23 new languages in 13.0, macOS 27" is given; the list was not read.
- **Older versions** of the guide (12.4 and earlier) were not read; release notes give their features.
- **A 90-day trial** (mentioned in older reports) is no longer shown: the trial page redirects to the product page. The current trial, one month, is for Creator Studio.
- **VoiceOver and other accessibility behaviour**: the guide has no chapter; unseen.
- **Interface languages**: the App Store page lists ten; ours was not checked.
- **Our codec and decoder lists** were not re-checked in code (rows marked *unseen* or *the codec was not re-checked*).
- **G2, Capterra, TrustRadius, Software Advice and Trustpilot refused every fetch (HTTP 403)**; so did one MacRumors forum page. **Apple Community** threads redirect to Apple's home page. **Reddit** gave no thread through search. Creative COW was not tried. Section 4 therefore rests on search summaries and third-party pages.
- **Creator Studio sentiment** comes from secondary reporting; the App Store page shows too few reviews for a rating and the ones shown are few and old.
