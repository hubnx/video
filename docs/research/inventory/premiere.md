# Adobe Premiere (desktop, Mac and Windows): every control against ours

Research for hubnx Video as a full video editor (the owner's decision of 2026-12-15: "the Photoshop of video"; `docs/plan.md` ›
*Direction from 2026-12-15*), read 2026-12-15. Premiere is one of the leading editors the owner named for this comparison. It builds on [ai-editors.md](../ai-editors.md) (Premiere's AI features and credits, lines 358–395) and
[premiere-rush-switching.md](../premiere-rush-switching.md), and doesn't repeat them; [edit-by-transcript.md](edit-by-transcript.md) holds
one Premiere quote (line 97). Conventions follow [capcut.md](capcut.md): *same*, *better* (how), *missing* (built when, or "not ranked"),
*left out* (why); a source key on each row (§7); **unseen** means no source shows it, so it is not guessed; **(title)** means I know the control
only from a title in Adobe's help index; **(3p)** and **(search)** as in §7. Our side is read from the code at commit `df3f4f7`
(`app/src/words.ts`, `key-routing.ts`, `timeline-view.ts`, `cleanup-panel.ts`, `export-view.ts`, `electron/menu.ts` and the files §7.1 names) and from
`docs/plan.md` › *What each release has*. Pictures are in `local/ui-research/premiere/` (not in git); `local/ui-research/premiere.md` reads them for the UI rebuild.

**How Premiere was read.** No sign-in, no install, no run. Adobe's help centre (816 pages in 79 sections, read as its index plus the pages
named in §7), its pictures, its price page, and users' words from Adobe's forum and Trustpilot. Adobe's help refuses automated fetchers, so I
read it in the owner's hubnx.com Chrome window (§7.1). Adobe publishes **no menu reference**; it does publish **a default keyboard shortcut list (180 commands, counted
whole)**, **an export settings reference (46 options)**, **the Tools panel (10 tools)** and **a speech-to-text language list (18)**, and these give
the rows that can be matched to Adobe's own list (239 rows, §6). Everything else is read from the pages that describe it. "Missing: not
ranked" means `docs/plan.md` has no release for it and the decision tree due 2026-12-21 hasn't placed it.

## 1. Conclusion

- **What Premiere does that matters for a free full editor.** A multi-track timeline (video tracks V1 to V3 and audio tracks A1 to A3, with
  lock, target, eye, mute and solo, a ruler, a work-area bar, zoom and snapping) with ten tools (Selection, Track Select, Ripple Edit, Razor,
  Slip, Pen, Shape, Hand, Text, Generative Extend), trim modes (ripple, roll, slip, slide, J and L cuts, J-K-L), speed and keyframes. Titles
  and shapes on layers (the Properties panel since 25.0, nine Graphics commands), caption styling (fill, stroke, shadow, saved styles), a
  transcript with filters for pauses and fillers (free with the plan), Essential Sound and Enhance Speech, a Color mode (27.0) with Lumetri,
  Auto Reframe and Morph Cut, a 46-option export screen and a 180-command keyboard list. In 2025 and 2026 Adobe added an AI Assistant chat, a Generative
  Media Tool, Paper Edit, single-word captions and Object Mask (48 items in five releases, N1).
- **What it costs the person.** US$22.99 a month for Premiere alone on an annual plan billed monthly (US$275.88 a year), US$69.99 for
  Creative Cloud Pro, 25 generative credits a month in the first and 4,000 in the second; month to month US$34.49 (3p); an early-termination
  fee of 50% of the balance after 14 days (search). The AI Assistant drains credits with no estimate (one forum post: 4,000 became 1,301 in two
  sessions). Adobe says it "offers limited support for assistive technologies" (AC1).
- **Where we're already better** (§5 has the code behind each): free and open source, no account, nothing uploaded, no credits; one press cuts
  every pause after the person has seen each one, where Premiere's pause and filler filter has been less consistent since 26.2 (Adobe's own
  known-issue post) and, users report, cuts into words; captions appear on their own and go in the video or a .srt in one choice, where Premiere takes a
  workspace, a dialog and a second restyle; a 9:16 short that follows the speaker; local voice clean-up with no credits; a transcript a screen
  reader can use; 25 European languages. Two steps from drop to import against about five; two to export against four to five.
- **Biggest gaps, in the order a person feels them** (§6 ranks them):
  1. a **multi-track timeline** with a ruler, zoom, snapping, moving and trimming clips (ripple, roll, slip, slide, J and L cuts), plan 1.5;
  2. **titles, shapes, pictures over the video, and caption styling** (fonts, strokes, shadows, saved styles), plan 1.5;
  3. **effects, transitions, keyframes, transform, crop, speed and masks**: transitions are 1.8, background removal 1.7, the rest not ranked;
  4. **music, volume and mixing** (plan 1.8), and **colour** (Color mode, Lumetri, scopes, LUTs; not ranked);
  5. **export choice and import breadth**: HEVC, ProRes, a range, audio only, direct upload, pictures, audio files, many files, proxies; not ranked.
- **What stays easy to lose.** Premiere's weakness is how much there is: 816 help pages, a learning curve of about 32 mentions in G2's
  reviews (search), and crashes and hangs in five sources (§4). Premiere's 180 listed shortcuts and 16 workspaces are not a goal for us; a full editor
  that keeps one clear path from drop to export is.
- **Counted** (§6): 537 rows in §2, **65 same, 39 better, 353 missing, 71 left out, 7 unseen, 2 only ours**;
  239 of the rows come from Adobe's own lists. Of the 353 missing, 117 have a release in the plan and 226 are not ranked.
- **Unverified here**: Premiere's speed and stability on any computer (nothing was run); Reddit (unreadable); G2 and Capterra (search summaries only);
  the View and Help menus; each effect's and each Preferences pane's options; Windows system requirements. §7.3 lists all twelve.

## 2. Every control, a row against ours

Columns: Premiere's control · ours today (with `file:line` at commit `df3f4f7`) · verdict (*same*; *better* and how; *missing* and
when it's built, a `plan.md` release or "not ranked", meaning the tree due 12-21 hasn't placed it; *left out* and why) · cost
(**Sub** = in the subscription, the plans page lists no other charge; **Credits** = the help page says it uses generative credits;
**unseen**) · source. Where our app has one control and Premiere several, each Premiere control is its own row. Verdicts are counted
by their first word (§6). A row with a second verdict (*same* for one part, *missing* for another) counts under the first.

### 2.1 Home screen, modes, projects, import settings (pictures `home-screen.png`, `color-mode.png`, `transcribe-settings.png`; WS, CM1)

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Home screen: **New Project** (blue button) and **Open Project** | Start screen: "Drop a video here", **Choose a video** (`words.ts:18-22`) | better: one way in, and 2 steps against about 5 | Sub | WS, pic |
| Home › **Recent** table: Name, Recent, Size, Type, with a **Filter** box | none: no list of past edits | missing: not ranked | Sub | pic |
| Home › **Learn** tab, in-app tutorials, "Find how-tos and more" | none in the app; films are on YouTube | left out: the lessons are films on YouTube and guides on the site | Sub | WS, pic |
| Home › suggestion card ("More frames, less frustration", **Hide suggestions**) | none | left out: no promotion inside the product | Sub | pic |
| Home › **New Team Project**, **Open Team Project** | none | left out: Adobe's cloud collaboration | Sub | pic |
| Home › **Open Premiere Rush Project** | none | missing: not ranked (Rush's own users are a target: `research/premiere-rush-switching.md`) | Sub | pic |
| Header modes **Home / Import / Edit / Color / Export** (Color since 27.0) | one screen, Export is a dialog (`export-view.ts:115-117`) | better: no mode to switch between | Sub | CM1, pic |
| Import mode › **Copy media** (toggle) | none: the video stays where it is | left out: nothing is copied; the original is read in place | Sub | pic |
| Import mode › **Organize Media** (section) | none | missing: not ranked (one video at a time) | Sub | pic |
| Import mode › **Create new sequence** (toggle) | the edit starts when a video opens | same: automatic | Sub | pic |
| Import mode › **Automatic transcription** (toggle) | captions are written when a video opens ("Writing captions…", `words.ts:52`) | same: on by default, nothing to switch | Sub | pic, TB3 |
| Import mode › transcription **Language** and *Enable language auto-detection* | no setting: the one speech model reads 25 European languages (`README.md:19`); whether the app names the language it hears is **unseen** in our code | better: no setting to find; Premiere's 18 languages (CP6) are a different set (§2.8) | Sub | pic, CP6 |
| Import mode › **Speaker labeling** (*Yes, separate speakers*) | none | missing: 1.4 (two people) | Sub | pic |
| Import mode › **Transcription preferences** (*Auto-transcribe only clips in sequence*) | none: the one video is transcribed | left out: one clip | Sub | pic |
| Import mode › **Media analysis** (find visual elements in imported footage) | none | missing: not ranked (§2.12 Media Intelligence) | Sub | pic, MI1 |
| Import mode file browser: grid and list toggles, sort, filter, search, thumbnails size slider | a native file chooser (**Choose a video**) | missing: not ranked | Sub | pic |
| Projects: *Overview of projects*, **Create new**, **Open**, **Copy**, **Consolidate and archive**, **Move to another computer**, **Delete** | the app saves each video's edit itself (`electron/clips.ts:44`); there is no project to manage (`words.ts:17-30`) | left out: a person's edit is its video; the file moves with the video | Sub | TOC1 (title) |
| Projects: **Edit multiple open projects**, project locking, backward compatibility, **project templates** (4 pages) | none | missing: not ranked (several projects open at once) | Sub | TOC1 (title) |
| Auto Save preferences (a Preferences pane) | saved a second after each change (`electron/project-file.ts:43-59`) | better: nothing to set | Sub | TOC1 (title) |
| Sign-in to Creative Cloud (how it is enforced: **unseen**; Trustpilot 2026-06-22: "I lost access to Premiere Pro immediately, causing me to miss a client deadline.") | "Nothing is uploaded. No account." (`words.ts:24`) | better: nothing to sign in to or lose access to | Sub | TP1 |

### 2.2 Menus (Adobe publishes no menu reference; each menu's commands that have keys are rows in §2.15)

K1 groups its keys under seven menus, **File, Edit, Clip, Sequence, Markers, Graphics and Titles, Window**; **View** and **Help** have no
keys in K1 and no page that lists their items (unseen). Commands inside a menu are rows in §2.15; these rows are the menus themselves.

| Premiere menu | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **File** (K1: 14 commands with keys) | Mac: a File menu kept for ⌘W (`menu.ts:3-4`, `menu.ts:46`) | missing: see the §2.15 rows; most are projects, which we don't have | Sub | K1 |
| **Edit** (K1: 14 with keys, incl. *Keyboard Shortcuts…*) | Mac: Edit menu (cut, copy, paste for text boxes; `menu.ts:46`); Undo and Redo are keys and buttons (`cleanup-panel.ts:24-25`) | same for undo and redo; missing: *Keyboard Shortcuts…*, not ranked | Sub | K1 |
| **Clip** (K1: 10) | none | missing: not ranked | Sub | K1 |
| **Sequence** (K1: 22) | none | missing: not ranked | Sub | K1 |
| **Markers** (K1: 14) | none | missing: not ranked | Sub | K1 |
| **Graphics and Titles** (K1: 9) | none | missing: 1.5 (titles) | Sub | K1 |
| **View** | none | unseen: no source lists its items | Sub | — |
| **Window** (K1: 20 workspaces and panels) | Mac: Window menu (minimise, zoom; `menu.ts:46`) | missing: workspaces and panels, not ranked | Sub | K1 |
| **Help** | Mac: Send Feedback…, Open-source Licenses, Source Code on GitHub (`menu.ts:41-45`); Windows and Linux have Settings and Feedback buttons in the window (`words.ts:207-210`) | same: and ours links the source | Sub | — |
| App menu: Premiere › **Keyboard Shortcuts**, Preferences | Mac app menu: About, Check for Updates…, Settings… ⌘, , Services, Hide, Quit (`menu.ts:31-40`) | same for settings and quit; shortcuts missing | Sub | K1, K2 |
| Windows and Linux menu bar | none: `Menu.setApplicationMenu(null)` (`menu.ts:26-29`) | missing: the UI rebuild decides | Sub | — |

### 2.3 Workspaces, panels and the Tools panel (pictures `tools-panel.png`, `timeline-panel.png`; WS, TP)

Premiere ships **16 default workspaces** (WS); it names seven: Essentials, Vertical, Learning, Assembly, Captions and Graphics, Review,
Production. K1 lists ten saved-workspace keys (All Panels, Assembly, Audio, Captions and Graphics, Color, Editing, Effects, Essential,
Learning, Reset to Saved Layout).

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Workspaces** (16 default; Adobe names *Essentials* and six more) | one fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild lays out a full editor (week of 12-22, `plan.md`) | Sub | WS |
| **Vertical** workspace (named by Adobe; its panels are unseen) | **Short (9:16)** switch re-frames the preview (`words.ts:113`) | same: the person works on a 9:16 picture in both | Sub | WS |
| **Learning** workspace | none | left out: as Learn tab above | Sub | WS |
| **Assembly** workspace (named by Adobe; its panels are unseen) | the transcript is the rough cut | better: no separate rough-cut layout | Sub | WS |
| **Captions and Graphics** workspace | captions and transcript are always beside the video | better: not a workspace to find | Sub | WS, CP2 |
| **Review** workspace (named by Adobe; Adobe's Frame.io service has its own 9 pages) | none | left out: Frame.io is Adobe's service | Sub | WS |
| **Production** workspace (named by Adobe; Productions has 20 help pages) | none | left out: team work in Adobe's cloud | Sub | WS |
| Import, change, create, reset and manage workspaces (4 pages) | none | missing: not ranked | Sub | TOC1 (title) |
| Panel options and menu; navigate, dock, group or undock panels; customize panels (4 pages) | none: fixed panels | missing: not ranked | Sub | TOC1 (title) |
| Display any panel full-screen | none | missing: not ranked | Sub | TOC1 (title) |
| **Tools panel** (vertical or horizontal; hover for name and key) | none: **Split** and **Delete piece** are buttons under the timeline (`timeline-view.ts:273-275`) | missing: tools come with 1.5; today Split and Delete piece are buttons under the timeline | Sub | TP |
| Tool 1: **Selection** (default) | the pointer acts directly; a punch-in is selected by clicking it (`timeline-view.ts:195-217`) | missing: moving clips, 1.5; a punch-in or a cut is picked by clicking | Sub | TP |
| Tool 2: **Track Select** (clips to the right; Shift for all tracks) | none | missing: 1.5 (tracks) | Sub | TP |
| Tool 3: **Ripple Edit** | a delete always closes up (`timeline-view.ts:259-272`); no trim by dragging | missing: trim by dragging, not ranked | Sub | TP |
| Tool 4: **Razor** (click to cut; Shift for all tracks) | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same: at the playhead, not by click | Sub | TP |
| Tool 5: **Slip** | none | missing: not ranked | Sub | TP |
| Tool 6: **Pen** (keyframes and connector lines) | none | missing: not ranked (keyframes) | Sub | TP |
| Tool 7: **Shape** | none | missing: 1.5 | Sub | TP |
| Tool 8: **Hand** (scroll the timeline) | none: the strip shows the whole video | missing: with timeline zoom | Sub | TP |
| Tool 9: **Text** | none | missing: 1.5 | Sub | TP |
| Tool 10: **Generative Extend** | none | missing: 1.9 (online models, the person's own key) | Credits | TP |
| **Info** panel (clip details) | the export dialog's **Details** says size, rate and Mb/s (`words.ts:190-191`) | missing: a panel of clip facts, not ranked | Sub | TOC1 (title) |

### 2.4 Project panel, Media Browser, Libraries, bins, import, metadata, markers (pictures `project-panel-*.png`; PP, TOC1)

Premiere's Project panel is a tabbed group (Project, Media Browser, Libraries; `project-panel-list.png`). **List view** has a search box,
colour labels, columns (Name, Frame Rate, Media Start, Media End, Media Duration, Video In Point …), and a footer: **Automate to
Sequence**, **Find**, **New Bin**, **New Item**, **Clear**, view switches, a thumbnail-size slider and a sort menu.

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Project panel** tabs (several projects open as tabs) | none: one video | missing: not ranked | Sub | pic |
| Project panel **search** box and **Find** dialog | **Find** in the transcript (⌘F; `words.ts:93-104`) | same for words; missing for media, not ranked | Sub | pic, TOC1 |
| **List View** (columns: Name, Frame Rate, Media Start, Media End, Media Duration, …; *List View columns* page) | none | missing: not ranked | Sub | pic, TOC1 |
| **Icon View** (thumbnails) and **Freeform View** (clips placed on a grid; layouts, align to grid) | none | missing: not ranked | Sub | pic, TOC1 |
| View switches, sort menu, thumbnail-size slider, **Hover Scrub** (Shift+H) | none | missing: not ranked | Sub | pic, K1 |
| Colour **labels** on items (*Apply labeling*, 17 pages: labels in sequence tabs, timecode display) | none | missing: not ranked | Sub | pic, TOC1 |
| **Bins**: add, delete, open, close, manage, change behaviours, sort and view (6 pages) | none | missing: not ranked | Sub | TOC1 (title) |
| **Media Browser** panel (browse drives; **Open in Source Monitor**, Shift+O) | **Choose a video** opens the system file dialog | missing: not ranked | Sub | K1 |
| **Libraries** panel (Creative Cloud Libraries: 7 pages, looks, Adobe Stock assets) | none | left out: Adobe's cloud and stock | Sub | pic, TOC1 |
| **Import** (21 pages): still images, image sequences, Photoshop and Illustrator files, resize imported images, Premiere Elements project | one video: MP4, MOV (`words.ts:27`) | missing: pictures and clips over the video, 1.5; the rest not ranked | Sub | TOC1 (title) |
| Import audio: **digital audio**, sample rates, **conforming**, supported file formats, Blackmagic RAW, Firefly and Firefly Boards media | video files only; a copy this computer can export is made by the app (`words.ts:36`) | missing: audio files (Music's side of the border), not ranked | Sub | TOC1 (title) |
| Import projects as shortcuts, import selected sequences, Final Cut Pro X XML, Avid Media Composer projects | none | missing: not ranked (switching from another editor) | Sub | TOC1 (title) |
| Import and export **presets** | none | missing: not ranked | Sub | TOC1 (title) |
| **Record a voice-over** (Timeline or Audio Track Mixer), mute input during recording | none | missing: recording, sized in `docs/design/record.md`, after 1.4 | Sub | TOC1, N1 |
| **Ingest and proxy workflow** (12 pages: ingest settings, create, attach, detach, export proxies, offline clips, relink) | a smooth preview copy is made automatically ("Getting your video ready for smooth playback…", `words.ts:53`) | better for one video: nothing to set up; missing: attach, detach and relink | Sub | TOC1, EX3 |
| **Relink media** (smarter search across drives, 26.2) and offline files | none | missing: not ranked | Sub | N1 |
| **Transfer** projects (4 pages: another computer, file-based media, archive) | none | missing: not ranked | Sub | TOC1 (title) |
| **Metadata** (13 pages: XMP, schemas, metadata sets, overlays) and the **Metadata** panel (Loop, Play keys in K1) | none | missing: not ranked (iXML on clips, 27.0) | Sub | TOC1, K1, N1 |
| **Markers** panel and menu (9 pages: add to clip, copy and paste sequence markers, find, move, colours, show by colour, comments, import comments as markers) | none | missing: not ranked (chapters for YouTube would use them) | Sub | TOC1 (title) |
| **Timecode** (9 pages: enter, display formats, set clip timecode) | minutes and seconds only, hours when long (`preview-view.ts:19-21`) | missing: frames and timecode, not ranked | Sub | TOC1 (title) |
| **History** panel (Step Backward, Step Forward, Delete; 2 pages) | **Undo** and **Redo** in the clean-up panel and ⌘Z (`cleanup-panel.ts:24-25`, `key-routing.ts:135-136`) | same for stepping back; missing: a list of steps | Sub | K1, TOC1 |
| **Sequence Index** panel (searchable, spreadsheet-style, 26.2) | none | missing: not ranked | Sub | N1 |
| **Search** panel (Media Intelligence; markers searchable by name, comment, colour, 26.2) | **Find** in one transcript | missing: see §2.12 | Sub | N1, MI1 |

### 2.5 Source Monitor and Program Monitor (pictures `source-monitor.png`, `program-monitor.png`; SM, K1)

Adobe's page ("About Source Monitor and Program Monitor", 22 pages under *Tour the workspace*) shows both with lettered callouts; I could
read the pictures but not the callout key, so button names below come from the icons and from K1's command names. Where I
couldn't tell a button, the row says so.

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Program Monitor**: shows the sequence at the playhead | **Preview**: the edit played with cut parts skipped (`preview-view.ts:50-110`, `player.setSkips`) | same | Sub | SM, pic |
| **Source Monitor**: a clip before it's cut into the sequence | none: the one video is the timeline | left out: a person with one video has no second place to look at it | Sub | SM, pic |
| Current-time readout (blue) and duration readout | "1:05 / 2:30" label (`preview-view.ts:19-21,66`) | same: minutes and seconds, not frames | Sub | pic |
| **Play / Stop** (Space) | **Play** / **Pause** button, Space (`words.ts:296-297`, `key-routing.ts:139`) | same | Sub | pic, K1 |
| **Step back one frame**, **Step forward one frame** (Left / Right) | none: arrows move by word, sentence or line in the transcript (`key-routing.ts:77-81`) | missing: not ranked | Sub | pic, K2 |
| **Go to previous / next edit point** (Up / Down) | none | missing: not ranked | Sub | pic |
| **Go to In**, **Go to Out** (Shift+I, Shift+O) | none | missing: not ranked | Sub | K1 |
| **Mark In**, **Mark Out** (I, O), **Mark Clip** (X), **Mark Selection** (/) | the person selects words, or splits and deletes | missing: not ranked; for speech the selected words are the range | Sub | K1 |
| **Add Marker** (M) | none | missing: not ranked | Sub | K1, pic |
| **Insert** (`,`) and **Overwrite** (`.`) source into sequence | none | missing: 1.5 (tracks, clips over the video) | Sub | K1, pic |
| **Lift** (`;`) and **Extract** (`'`) in Program Monitor | **Delete piece** closes up (extract); no lift that leaves a gap (`timeline-view.ts:259-272`) | same for extract; missing for lift, 1.5 | Sub | K1, pic |
| **Export Frame** (camera button) | none | missing: not ranked (a thumbnail for YouTube would use it) | Sub | pic |
| **Comparison View** (two frames side by side; reference frame) | none | missing: not ranked | Sub | pic, TOC1 (title) |
| **Toggle Multi-Camera View** | none | missing: multicam, not ranked | Sub | pic, TOC1 |
| **Zoom** (Fit, 25%…400%) dropdown | the picture fits the box | missing: not ranked | Sub | pic |
| **Playback resolution** (Full, 1/2, 1/4…) dropdown | one resolution: a smooth copy is made for the preview (`words.ts:53`) | better for one video: nothing to choose; missing: a choice on a slow computer | Sub | pic |
| **Settings** (wrench): Closed Captions display, Display Mode (Composite, Alpha, Multi-Camera…), Transparency Grid, Safe Margins, Overlays, Rulers and Guides, Loop | none; captions are always drawn on the picture (`preview-view.ts:80-90`) | missing: not ranked | Sub | pic, K1 |
| **Button Editor** (+): add or remove buttons on the transport bar | none | left out: fixed bar | Sub | pic |
| **Drag video only / drag audio only** (Source) | none | left out: no second clip to drag | Sub | pic |
| **Waveform in the Source Monitor** (26.2) | the waveform is under the timeline (`timeline-view.ts:96-122`) | same | Sub | N1 |
| Scrub bar with a playhead and in/out handles | a **Position in the video** slider (`preview-view.ts:60-61`) | same, without in and out handles | Sub | pic |
| **Loop** playback (Ctrl+L in panels) | none | missing: not ranked | Sub | K1 |
| **Hover Scrub** over a clip in the Project panel (Shift+H) | none | left out: one video | Sub | K1 |
| Show **Rulers**, **Guides**, **Snap in PM**, **Lock Guides** (Program Monitor) | none | missing: not ranked | Sub | K1 |
| On-screen **Transform** handles: drag, scale, rotate the clip in Program Monitor; nudge selected object by 1 or 5 frames' worth (8 keys) | **drag the 9:16 frame** to move a short's crop (`words.ts:122`, `shorts/frame-drag.ts`) | missing: free transform of a clip, 1.5 | Sub | K1, TOC1 |
| Full-screen preview, second-monitor preview, **Display on second monitor** (Preferences pages) | none | missing: not ranked | Sub | TOC1 (title) |

### 2.6 Timeline: tracks, edits, trim, speed, sequences (picture `timeline-panel.png`; TL, K1, TOC1)

Premiere's Timeline holds a header (time readout, three toggles: Snap, Linked Selection, and the Timeline Display Settings wrench with
the marker and captions buttons), a **time ruler** with a yellow **work area bar**, track headers (video V1…V3 and audio A1…A3 with Lock,
Sync Lock, Target, Toggle Track Output, and on audio Mute, Solo and a voice-over mic), a **Master** row with a level, and a zoom bar
along the bottom. Clips are blue (video), green (audio) with an *fx* badge when effects are on.

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| One timeline per **sequence**, shown as tabs; closing a tab (x) | one timeline for the one video (`timeline-view.ts:54`) | missing: sequences, not ranked | Sub | pic |
| **Video tracks V1, V2, V3…** and **audio tracks A1, A2, A3…**; add, delete, rename tracks; track height (Ctrl+−/=, Alt+−/=) | **one** video and its sound; no tracks | missing: 1.5 (tracks and titles) | Sub | pic, K1 |
| **Track target** buttons (V1, A1 patching) | none | missing: 1.5 | Sub | pic |
| **Lock track** (padlock) | none | missing: 1.5 | Sub | pic |
| **Toggle Track Output** (eye) | none | missing: 1.5 | Sub | pic |
| **Mute** (M) and **Solo** (S) a track | none | missing: audio mixing, 1.8 | Sub | pic |
| **Voice-over record** button on an audio track | none | missing: recording, after 1.4 | Sub | pic, TOC1 |
| **Sync Lock** | none | missing: 1.5 | Sub | TOC1 (title) |
| **Master** track with level (0.0) | none; the export evens loudness to −14 LUFS (`words.ts:191`) | better for loudness: automatic; missing: a master level | Sub | pic |
| **Time ruler** with timecode ticks; **work area bar** (Alt+[ and Alt+]) | no ruler; one strip with a playhead | missing: with timeline zoom | Sub | pic, K1 |
| **Zoom** the timeline (`=`, `-`, `\` fit; zoom bar with two handles) | none: the strip always shows the whole video | missing: the UI rebuild (week of 12-22) | Sub | pic, K1, K2 |
| **Show Next / Previous Screen** (PgDn / PgUp) | none | missing: with zoom | Sub | K1 |
| **Snap in Timeline** (S; the magnet toggle) | none: S splits in ours (`key-routing.ts:141`) | missing: snapping, 1.5; **the key clashes: S is Snap in Premiere and Split in ours** | Sub | K1, pic |
| **Linked Selection** toggle (Ctrl+L links, Ctrl+G groups) | picture and sound are one piece | left out: nothing to link | Sub | K1, pic |
| **Add Marker** from the timeline header | none | missing: not ranked | Sub | pic |
| **Timeline Display Settings** (wrench): track name, waveform, clip names, video thumbnails style, audio waveform style | a fixed look: waveform, pauses hatched, cuts marked, punch-ins above (`timeline-view.ts:100-173`) | missing: not ranked | Sub | pic |
| **Captions track** display toggle (CC) | captions have their own list in the transcript; none on the timeline | missing: not ranked | Sub | pic |
| **Playhead**: click the ruler to move it; drag to scrub | click or drag the strip (`timeline-view.ts:187-217`) | same | Sub | pic |
| Type a timecode to jump the playhead | none | missing: not ranked | Sub | TOC1 (title) |
| **Selection tool**: click a clip, Shift-click to add, drag a box | click a punch-in or a cut to select; no clips to pick | missing: 1.5 | Sub | TP |
| Move a clip by dragging; **Nudge Clip Selection** left/right by 1 or 5 frames (4 keys) | none: the order is the order recorded | missing: 1.5 | Sub | K1 |
| **Ripple Delete** (Shift+Delete; Alt+Backspace in Timeline) | every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same | Sub | K1 |
| **Clear** (Delete) leaves a gap | none: a cut part is only ever closed up, or put back | missing: gaps, 1.5 | Sub | K1 |
| **Add Edit** (Ctrl+K), **Add Edit to All Tracks** (Ctrl+Shift+K), Razor tool | **Split (S)** (`timeline-view.ts:256`) | same for one track | Sub | K1, TP |
| **Trim Edit** (Shift+T), **Extend Selected Edit to Playhead** (E) | none: a cut can't be moved by dragging, only put back and cut again | missing: not ranked | Sub | K1 |
| **Ripple trim**, **Rolling edit**, **Slip**, **Slide** (4 of the 12 *Trim clips* pages; Slip and Slide keys: 4 each in K1) | none | missing: not ranked | Sub | TOC1, K1 |
| **Trim mode** in Program Monitor and **J-K-L dynamic trimming**, **J cut and L cut** | none | missing: 1.5 (J/L cuts are what a talking-head editor feels first) | Sub | TOC1 (title) |
| **Source patching** and **three-point and four-point edits** | none | left out: one source | Sub | TOC1 (title) |
| **Speed/Duration** (Ctrl+R), **Rate Stretch** tool, **Time Remapping** (keyframed speed), **freeze frame**, reverse; Time Interpolation (Frame Sampling, Frame Blending, Optical Flow); 7 pages | none; speed is the speaker's | missing: not ranked | Sub | K1, TOC1 |
| Redesigned Speed/Duration with audio stretching and pitch (27.0) | none | missing: not ranked | Sub | N1 |
| **Enable** / disable a clip (Shift+E) | none | missing: 1.5 | Sub | K1 |
| **Group**, **Ungroup**, **Make Subclip** (Ctrl+U), **Make Subsequence** (Shift+U) | none | missing: not ranked | Sub | K1 |
| **Scene Edit Detection** (splits a rendered file at its cuts) | none | missing: not ranked (CapCut has it) | Sub | TOC1 (title) |
| **Nested sequences** (3 pages) | none | missing: not ranked | Sub | TOC1 |
| **Multi-camera editing** (5 pages: create, switch, record) | none | missing: not ranked | Sub | TOC1 |
| **Compare edits** (3 pages) | none | missing: not ranked | Sub | TOC1 |
| **Sequence settings** (frame size, rate, aspect ratio), presets, **Sequence Index** panel; Vertical sequence (Premiere's Vertical workspace) | the video's own size and rate; the short is 1080 × 1920 (`export/presets.ts:30`) | better: nothing to set up; missing: a custom size, not ranked | Sub | TOC1, N1 |
| **Proxy and offline** toggles in the timeline header | automatic smooth copy | better | Sub | TOC1 |
| Pauses and fillers as **marked ranges** on the timeline | proposed silences **hatched** on the strip; **cut marks**; *Possible um* in the transcript (`timeline-view.ts:123-148`, `words.ts:69-73`) | better: shown and reviewable where the person looks | free | TB1 |
| **Auto-reframe** and **punch-ins** by hand with Motion keyframes | punch-ins placed at cuts automatically and shown above the strip; each can be shortened or removed (`words.ts:144,170-173`) | better: automatic; missing: a punch-in with keyframes | free | TOC1 |
| Timeline for a **large file** (80-minute sequences "unusably slow", 25.5) | one video; a smooth copy is made first (`words.ts:35,53`) | unseen: Premiere's speed; ours is measured on a 20-minute talk (`docs/plan.md:244`) | Sub | PN |

### 2.7 Effects, Effect Controls, Properties, transitions, keyframes, masks (pictures `effects-panel-*.png`, `properties-panel-effects.png`; EF1, GT, TOC1, N1)

The **Effects** panel (picture) has a search box, a tree (Video Effects, Video Transitions, Audio Effects, Audio Transitions, Presets,
Lumetri Presets, Favorites, Legacy), a **thumbnail grid** (27.0; the effects shown on the clip under the playhead), a **Preview from
Source** switch, and *New Custom Bin* and *Delete* at the foot. Effects can be applied by double-click, by drag, or from the **Properties**
panel's effect cards (27.0). The older **Effect Controls** panel lists each effect on the selected clip with its keyframes.

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Effects panel** with search, categories, favourites, custom bins | none | missing: not ranked (1.8 brings transitions) | Sub | pic, K1 |
| **Thumbnail grid and preview-from-source** (27.0) | none | missing: not ranked | Sub | N1, pic |
| **Effect Controls** panel (per-clip effects with keyframe timeline; Remove Selected Effect, Backspace) | none | missing: not ranked | Sub | K1, TOC1 |
| **Properties** panel (Video, Audio, Effects, Info tabs; Clip/Source toggle; shows a dash where selected clips differ) | the clip's choices are in the clean-up and caption panels (`cleanup-panel.ts:18-81`, `words.ts:106-111`) | missing: an inspector, the UI rebuild lays it out | Sub | pic, GT |
| Effect categories: **Blur & Sharpen, Channel, Color Correction, Distort, Generate, Image Control, Immersive Video, Keying, Noise & Grain, Perspective, Stylize, Time, Transform, Transition, Utility** (23 pages) | none | missing: not ranked (a handful would cover most uses: blur, crop, colour, keying) | Sub | TOC1 (title) |
| **Motion** (Position, Scale, Rotation, Anchor Point) and **Opacity** with blend modes | **punch-ins** scale the picture at a cut; a short's 9:16 frame can be dragged (`words.ts:122,170`) | missing: free position, scale, rotation and opacity, 1.5 | Sub | TOC1 (title) |
| **Crop**, **Vector Motion**, **Lens Distortion**, **Transform** | none | missing: not ranked | Sub | TOC1 (title) |
| **Warp Stabilizer** (2 pages) | none | missing: not ranked | Sub | TOC1 |
| **Ultra Key** and **Keying** effects (green screen) | none | missing: 1.7 (background removal) covers the most common use | Sub | TOC1 |
| **Auto Reframe** (sequence or clip; square, vertical, 16:9) | **Short (9:16)** follows the speaker's face (`words.ts:113-124`, `shorts/track.ts`) | same for 9:16; missing: square and 16:9 reframe, not ranked | Sub | AR1, TOC1 |
| **Morph Cut** (face tracking and optical flow to smooth a jump cut; heavy on the processor, slow under 2 GB of video memory) | **Smooth jump cuts**: a punch-in at each cut (`words.ts:144,149-151`) | same job by another method; ours is a zoom, not a blend, and runs on any computer | Sub | MC1 |
| **Time** effects (Echo, Posterize Time), **Time Remapping** | none | missing: not ranked | Sub | TOC1 |
| 8 new effects in 27.0 (Bevel Alpha, Bevel & Emboss, Posterize, Radial Blur, Zoom Blur …), Channel Blur, Gradient, Noise, 3D Spinback and Slide (26.2), Lens Flare, Twirl, Mosaic (26.5) | none | missing: not ranked | Sub | N1 |
| **Video transitions** (15 pages: Cross Dissolve and more; Dip to Black; Shape Dissolve 26.3; Magnify 26.3; Grunge & Distort group in the picture: Grunge, Chaos, Earthquake, Flicker, Glass, Glitch, Kaleidoscope, Liquid Distortion, TV Power, VHS Damage) | none: a cut is a cut | missing: 1.8 (music and transitions) | Sub | pic, TOC1, N1 |
| **Apply Video Transition** (Ctrl+D), **Apply Audio Transition** (Ctrl+Shift+D), **Apply Default Transitions** (Shift+D) | none | missing: 1.8 | Sub | K1 |
| **Transition handles** (26.0) and **Generative Extend for transitions** (27.0) | none | missing: not ranked; Generative Extend needs online models, 1.9 | Credits | N1 |
| **Audio transitions** (Constant Gain, Constant Power, Exponential Fade; 4 pages) | none; export evens loudness only | missing: 1.8 | Sub | TOC1 |
| **Keyframes** (17 pages: add, move, copy, interpolation types, Bezier handles, Pen tool) | none | missing: not ranked | Sub | TOC1 |
| **Masks**: shapes (ellipse, rectangle, free draw; redesigned 26.0), feather, expansion, tracking (2 pages); **Object Mask** (AI, 26.0; smoother 26.5; Sharp and Smooth variants 26.2); **HSL masking** (27.0) | none | missing: 1.7 (background removal is a mask by AI) | Sub | N1, TOC1 |
| **Generative Remove** (beta) | none | missing: 1.9 | Credits | TOC1 (title) |
| **Adjustment layers**, **Color Matte**, **Black Video**, **Transparent Video**, **Bars and Tone**, **Counting Leader**, **Vignette**, **Lightning** (listed under *Commonly used effects*) | none | missing: not ranked | Sub | TOC1 (title) |
| **Presets** and **Lumetri Presets** | none | missing: not ranked | Sub | pic |
| Effects and **keyframes in the timeline** (the fx badge on clips) | none | missing: not ranked | Sub | pic |
| **Paste Attributes** (Ctrl+Alt+V) copies effects from one clip to another | none | missing: not ranked | Sub | K1 |

### 2.8 Text-Based Editing and the Text panel's Transcript tab (pictures `transcribe-settings.png`, `create-captions-dialog.png`; TB1, TB2, TB3)

Premiere's Text panel has three tabs, **Transcript, Captions, Graphics**. The transcript is made from the source clips or the sequence. Adobe
says Text-Based Editing is free with the subscription (page of 2026-12-02). This is the surface where we compete most directly.

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Transcribe** a clip or the sequence (dialog: Language, Speaker labeling, Audio analysis: *Dialogue-tagged* or *by track*, **In to Out only**, **Merge with existing**) | automatic when the video opens; no dialog (`words.ts:52`) | better: nothing to set up; missing: a choice of language and a range | Sub | TB2, TB3 |
| Languages for speech to text: **18** (Danish, Dutch, English, English UK, French, German, Hindi, Italian, Japanese, Korean, Norwegian, Portuguese (Portugal), Russian, Simplified Chinese (Mandarin), Spanish, Swedish, Traditional Cantonese, Traditional Chinese (Mandarin)) | English and 24 other European languages (`README.md:19`, `docs/plan.md:145`); Hindi, Japanese, Korean and Chinese are not among them | missing: Japanese, Korean, Chinese and Hindi, not ranked; better for the European languages Adobe's list lacks, such as Polish and Czech (NVIDIA's Parakeet v3 model card, from memory, **not re-checked today**) | Sub | CP6 |
| **Select text, then cut, copy, paste, rearrange**: the timeline follows (ripple edit) | **select words, Delete cuts**; no cut, copy or paste of words to another place (`key-routing.ts:84-87`) | same for delete; missing: move words (Paper Edit style), 1.3 | Sub | TB1 |
| **Put back** (undo) | **Put back** button and Enter; ⇧⌘⌫ (`words.ts:71,83`, `key-routing.ts:72-76,88-94`) | same | Sub | TB1 |
| **Filter icon**: Text, **Filler words**, **Pauses**, **Speakers**; each with **Delete** and **Delete all** | **Clean up** cuts every pause in one press, with Tight, Natural or Relaxed spacing; each *Possible um* is clicked to cut (`words.ts:127-139`) | better: one press, spacing chosen, review before cut; missing: Delete-all for ums, as we only mark them (the filler check found 70% real, `words.ts:72-73`) | Sub | TB1 |
| **Pause detection** length setting | **Pauses: Tight / Natural / Relaxed** (`words.ts:136-138`, `cleanup-panel.ts:20-22`) | same | Sub | TB1 |
| Pause shown in transcript as a mark with its length | "**N s pause**" chip, proposed silences hatched on the strip (`words.ts:69`, `timeline-view.ts:123-134`) | same | Sub | TB1 |
| **Speaker labels**, delete one speaker's lines | none | missing: 1.4 (two people) | Sub | TB1 |
| **Find / Replace / Replace all** (Nov 24, 2026) | **Find** (⌘F, ⌘G, Enter, Shift+Enter; `words.ts:93-104`, `key-routing.ts:70-71,106-114`); no replace | same for find; missing: replace, with 1.2.2 (correct a misheard word) | Sub | TB1 |
| **Spell check** in the transcript | none | missing: 1.2.2 | Sub | TB1 |
| **Edit a misheard word** (type over it) | none: a wrong word can be cut, not corrected | missing: 1.2.2 | Sub | TB1 |
| **Export transcript** (.txt) and **import a corrected transcript** (spelling only; the timing stays) | captions can be exported as .srt (`words.ts:183`); no plain text | missing: transcript as text, not ranked | Sub | TB1 |
| **Paper Edit** (26.5): build a rough cut by arranging transcript text from several clips | none | missing: 1.3 (long video to clips) in part | Sub | N1 |
| **Three-point edit from the transcript** (mark text, Insert or Overwrite) | none | missing: 1.5 | Sub | TB1 |
| **Auto-transcribe on import** and *Language auto-detect* (Import mode) | on by default; how the language is found is **unseen** in our code | same: automatic | Sub | TB3 |
| **Text-Based Editing UI language list**: 18 | the app's words are English | missing: not ranked | Sub | TB1 |
| Works on a **long** source: a transcript that drifts from the video at about 18 minutes (Adobe Community, 2025-02-05, quoted in `edit-by-transcript.md:97`) | every time is a whole number of flicks, 705,600,000 a second, so a frame is never rounded (`shared/time.ts:2-3`); a 20-minute talk was captioned in 1.3 minutes (measured 2026-11-29, `docs/plan.md:244`) | unseen: whether Premiere still drifts today; ours keeps exact times | free | EBT |
| Pause and filler detection **regressed in 26.2 to 27.0** (Adobe's own known-issue thread: fewer found, the cut leaves silence or removes part of a word) | spacing chosen by the person, each proposal visible before the cut | better: reviewed before it's cut | free | PN |
| Keyboard: arrows move the caret by word; Delete cuts | arrows by word, sentence (⌥ Mac / Ctrl) or line; Home and End; Enter toggles; Esc clears (`key-routing.ts:77-95`) | same | Sub | K2, TB1 |
| **Screen reader** on the transcript | each word is announced with its state ("cut", "pause"), cuts are said in a live region (`words.ts:75-76,79,86-87`) | better: Adobe says Premiere "offers limited support for assistive technologies" | Sub | AC1 |
| Offline use | speech runs on the computer; the model is downloaded once (`words.ts:51`) | better: nothing to sign in to; the model's first download needs a connection | Sub | TB1 |
| **A slow computer** | captions are made in the background with a "time left" line (`words.ts:43-47`); the 20-minute talk above ran on an Intel Mac under other work | unseen: Premiere's speed on its minimum computer (8 GB, tech requirements); ours is measured as said | Sub | TR1 |

### 2.9 Captions (pictures `create-captions-dialog.png`; CP1, CP2, CP6, CP7)

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Captions** tab in the Text panel (Window › Workspaces › Captions and Graphics) | captions appear on the video when the video opens | better: no workspace to find | Sub | CP2 |
| **Create captions from transcript** (dialog) | automatic | better: no dialog | Sub | CP2 |
| **Create new caption track**, **Import captions from file**, or drag an SRT into the timeline | none: our captions come from our transcript | missing: import an .srt, not ranked | Sub | CP2 |
| **Caption preset** (Subtitle default) | **Style: Subtitles / Word by word** (`words.ts:106-110`) | same, with fewer presets | Sub | CP2, pic |
| **Format** (Open Captions, CEA-608, CEA-708, Teletext, DVB…) and **Stream** | one format: burned in or .srt | left out: broadcast formats, no one editing a YouTube video needs them | Sub | CP2, CP7 |
| **Maximum length in characters** (default 42), **Minimum duration** (3 s), **Gap** (frames) | fixed: a video's caption holds 42 characters a line for at most 7 s, a short's 18 characters for at most 2.5 s, a new caption at a pause of 0.6 s or 0.35 s (`shared/transcript.ts:53,57`) | same numbers as Premiere's default length of 42; missing: a setting for any of them, not ranked | Sub | pic, CP2 |
| **Lines**: Single or Double | two lines for a video, one line for a short (`shared/transcript.ts:53,57`) | same, chosen by the look, not by the person | Sub | pic |
| **Single Word** layout (26.3) | **Word by word**: the word being said is lit yellow in its caption; a short shows up to three words at a time (`preview/captions.ts:15`, `shared/transcript.ts:57`) | missing: one word alone, not ranked; ours lights the word being said | Sub | CP1, N1 |
| **Caption style** in the Properties panel: Fill, **Stroke** (inner, outer, centre; several), **Shadow** (several), **Mask with Text**, Align and Transform, **Linked style**, **Track style** (save to project, save to local styles); **Responsive Design** position | none: a fixed outline and a yellow lit word | missing: caption styling, 1.5 | Sub | CP1 |
| **Fonts** for captions (Adobe Fonts) | the system font, weight 600 for a video and 800 for a short (`preview/captions.ts:33,35,57`) | missing: 1.5 | Sub | CP1 |
| **Caption export**: *None*, *Create Sidecar File*, *Burn Captions Into Video*, *Embed in Output File*; file formats **SCC, MCC, XML, STL, SRT** | **In the video / As a file (.srt) / None** (`words.ts:183`, `export-view.ts:202-206`) | same for three of four; embedded captions and the other sidecar formats are missing: not ranked | Sub | EX3, CP7 |
| Sidecar types: DFXP (W3C TTML), SMPTE-TT, EBU-TT; embedded in MOV, DNxHD MXF Op1a, MXF Op1a | .srt only | left out: broadcast; YouTube takes .srt | Sub | CP7 |
| **Hide fillers in captions** | **Hide ums in captions** (`words.ts:110`) | only ours, as far as Adobe's pages say | free | — |
| **Translate captions** (cloud: Google Translate and Microsoft Translator; a new track per language, an eye icon, Alt/Opt-click isolates a track) | none | missing: 1.6 (translated captions) | Sub | CP2 |
| **Captions for a short** (9:16, safe zone) | the look puts them in the lower third, at most 72% wide and clear of the right edge (`preview/captions.ts:30-35`) | better: nothing to move | free | CP1 |
| Caption track on the timeline (`Ctrl+Alt+A`, `Ctrl+Alt+C`, next and previous segment `Ctrl+Alt+Down/Up`) | none | missing: not ranked | Sub | K1 |
| Caption **fixes by the person** (select part of a caption, copy it) | none | missing: 1.2.2; users: "can't select portions of caption text" (Adobe Community, 2026-11) | Sub | PN |
| Captions quality: "now it's simply terrible" (27 thread, Acknowledged) | no head-to-head test of our captions against Premiere's | unseen: Premiere's engine in 27; the quote is one thread | Sub | PN |

### 2.10 Titles, graphics and motion graphics templates (pictures: none; GT, K1, TOC1)

Since 25.0 the **Properties** panel holds what *Essential Graphics* held; K1 lists nine Graphics and Titles commands.

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Text tool** (T): click in Program Monitor, type | none | missing: 1.5 | Sub | TP |
| **Graphics › New Layer › Text** (Ctrl+T), **Rectangle** (Ctrl+Alt+R), **Ellipse** (Ctrl+Alt+E) | none | missing: 1.5 | Sub | K1 |
| **Arrange**: Bring to Front (Ctrl+Shift+]), Bring Forward (Ctrl+]), Send Backward (Ctrl+[), Send to Back (Ctrl+Shift+[) | none | missing: 1.5 | Sub | K1 |
| **Select Next / Previous Layer** (Ctrl+Alt+] and [) | none | missing: 1.5 | Sub | K1 |
| **Stylize text** (12 pages: font, size, tracking, fill, stroke, shadow, background, text on a shape) and **Align and distribute** (2 pages) | none | missing: 1.5 | Sub | TOC1 (title) |
| **Shape tool** (rectangle, ellipse, polygon; 5 pages under *Draw objects*) | none | missing: 1.5 | Sub | TP, TOC1 |
| **Motion Graphics templates** (10 pages: install, browse, edit .mogrt, Adobe Stock templates) | none | missing: not ranked; a template library is a Design-side border | Sub | TOC1 (title) |
| **Insert images and graphics** (19 pages: Photoshop, Illustrator, SVG, animated) | none | missing: 1.5 (clips over the video) | Sub | TOC1 (title) |
| **Titles for lower thirds, credits and rolling text** | none | missing: 1.5 | Sub | TOC1 (title) |
| **Generate** group: Color Matte, Grid, Lightning, Ramp… | none | missing: not ranked | Sub | TOC1 |
| **Libraries** panel assets and Adobe Stock | none | left out: Adobe's cloud and stock | Sub | TOC1 |

### 2.11 Audio: Essential Sound, Enhance Speech and Audio, mixers, effects, loudness (picture `audio-track-mixer.png`; AU1, AU2, N1, K1)

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Essential Sound** panel: tag a clip as **Dialogue, Music, SFX or Ambience**; presets per type | none: the one sound is treated as the voice | missing: 1.8 | Sub | AU1 |
| Essential Sound › loudness: **Auto-Match** (unify loudness), **reduce noise**, **compression and EQ**, **reverb** | **Clean voice** (one switch: removes background noise on the computer, no setting) and the export's −14 LUFS (`words.ts:143,155-161,191`) | same for noise; better: one switch and a measured result (noise in pauses down 23.6 dB, speech within 1.1 dB, `words.ts:19-20`); missing: compression, EQ, reverb, not ranked | Sub | AU1 |
| **Enhance Speech** (V1 on the computer, no credits; V2 in the cloud, 2 credits a minute) | **Clean voice**, local, no credits (`words.ts:143`) | better: no credits and no cloud; V1 on the computer is the same idea; quality against V2 is **unseen** | Sub / Credits | N1, AU2 |
| **Enhance Audio** (27.0): splits dialogue, music, ambience and effects; Dialogue Volume, Dialogue Enhancement, Reverb sliders; 5 s handles; split into stems on the timeline | none | missing: not ranked (Music's border: audio parts) | Sub | AU2, N1 |
| **Separate Crosstalk** (27.0, a Firefly audio service) | none | missing: 1.4 (two people) | Credits | N1 |
| **Auto Ducking** (music dips under speech; keyframes added automatically, 27.0) | none | missing: 1.8 | Sub | N1 |
| **Audio Clip Mixer** and **Audio Track Mixer** panels: per track a fader with meter in dB, a **pan** knob, **M, S, R** (mute, solo, record), an automation mode (**Read**, Write, Touch, Latch), effects and sends slots, a **Mix** master | none | missing: 1.8 | Sub | pic, K1 |
| **Track Mixer** keys: Show/Hide Tracks (Ctrl+Alt+T), Loop (Ctrl+L), Meter Input(s) Only (Ctrl+Shift+I) | none | missing: 1.8 | Sub | K1 |
| **Audio Gain** (G), **Audio Channels** (Shift+G) | none | missing: 1.8 | Sub | K1 |
| **Adjust volume and levels** (18 pages: clip volume, rubber-band keyframes, normalise, gain staging) | none: the export evens the whole to −14 LUFS | missing: a volume control, 1.8 | Sub | TOC1 (title) |
| **Audio effects** (23 pages: Parametric EQ, DeNoise, DeReverb, Dynamics, Delay, Reverb …) | none | missing: not ranked | Sub | TOC1 (title) |
| **Advanced audio** (12 pages: submixes, sends, surround, mono and stereo, channel mapping) | none | left out: broadcast mixing | Sub | TOC1 (title) |
| **Audio Meters** panel | none | missing: 1.8 | Sub | WS |
| **Record voice-over** with a waveform while recording (27.0) | none | missing: recording, after 1.4 | Sub | N1 |
| **Music**: **Generate Music**, **Generate Soundscape**, **Generate Sound Effects** (Generative Media Tool); **Stock audio** (2 pages) | none | missing: 1.8 (music); generation, 1.9 on the person's own key | Credits | N1, TOC1 |
| **AI voice** (text to speech, in the *Generative AI* section) | none | missing: not ranked | Credits | TOC1 (title) |
| **Match Source** audio setting (26.5), **Global Audio Mute** (26.2), **iXML metadata** (27.0) | none | missing: not ranked | Sub | N1 |
| **Loudness**: Essential Sound unifies loudness per clip; none of EX3's 46 export options names a loudness target | the export evens to **−14 LUFS**, YouTube's level, AAC 192 kb/s (`words.ts:191`, `export-view.ts:202-206`) | better: the platform's level, with no step; missing: a choice of target, not ranked | Sub | AU1, EX3 |
| **Audio-only export** (MP3, WAV, AAC) | none | missing: not ranked | Sub | EX3 |

### 2.12 Colour: Color Mode, Color Controls, Lumetri, scopes, LUTs (pictures `color-mode.png`, `color-controls-menu.png`; CM1, CM2, N1)

27.0 adds a **Color** mode beside Import, Edit and Export, and retires the **Lumetri Color panel** (the Lumetri Color effect stays and is edited
in the Properties panel). The Color mode screen has the Program Monitor, a **Color Management** panel, a band of **Color Controls** dials, and
a **Clip Grid** filmstrip of the sequence, with the Tools panel down the left.

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Color mode** (header: Home, Import, Edit, **Color**, Export) | none | missing: not ranked | Sub | CM1, pic |
| **Clip Grid** (a filmstrip of the sequence in Color mode, with filter and view buttons) | none | missing: not ranked | Sub | pic |
| **Color Controls**: *Clip* and *Sequence* tabs; **Adjust**, **Style** and **LUT** operations added with a + menu ("Add Clip Adjustment", "Add Clip Style") | none | missing: not ranked | Sub | pic, CM1 |
| Dials: **Contrast, Exposure, Temperature, Balance, Saturation**; **Sat Shift, Hue Shift, Lum Shift** per colour (six colour dots and an eyedropper); **Texture, Sharpness** | none | missing: not ranked | Sub | pic |
| **Auto Color**; **Midtones**, **Variable Vibrance**, **Film Color**, **Vignette** (named in Color Mode's pages) | none | missing: not ranked | Sub | CM1 |
| **Color Monitor** (Sequence or Clip mode; **Solo**) | none | missing: not ranked | Sub | CM1 |
| **Color Management** panel; colour-managed sequences (Direct Rec. 709 SDR is the default; 12 pages) | an HDR clip is tone-mapped to SDR (Rec. 709) when its edit copy is made (`electron/ffmpeg-jobs.ts:89-95`) | missing: a choice of colour space, not ranked; HDR to SDR is done for the person | Sub | CM1, TOC1 |
| **Lumetri Color** effect: Basic Correction, Creative, **Curves**, Color Wheels and Match, **HSL Secondary**, Vignette (14 pages) | none | missing: not ranked | Sub | TOC1 (title) |
| **Lumetri Scopes** (waveform, vectorscope, histogram, parade) | none | missing: not ranked | Sub | WS, TOC1 |
| **LUTs** and **Looks**; **Lumetri Presets** | none | missing: not ranked | Sub | TOC1, pic |
| **Color matching** between clips (Comparison View + Color Match) | none | missing: not ranked | Sub | TOC1 |
| **Auto-match** colour for one picture to another | none | missing: not ranked | Sub | TOC1 |
| **Display colour** on a second monitor | none | missing: not ranked | Sub | TOC1 |

### 2.13 AI: Assistant, generation, search and analysis (pictures `ai-assistant-prompts.png`, `ai-assistant-chat.png`; AI1, MI1, N1)

The **AI Assistant** (Window › AI Assistant, beta) is a chat panel. Its sample prompts in the picture are "Remove disabled clips", "Find
and assemble clips in a sequence", "Detect and mark slates", and "Create a line-by-line sequence". The box says "Describe what you want to do";
under it are a + (add a reference), a skills button (slash icon) and a settings button (permission modes: **Always ask**, **Only before
disk and generative actions**, **Never**). A history button and a "…" menu sit beside the chat's tab; a reasoning view shows its steps;
the last turn can be undone. It uses generative credits (Adobe Community: 4,000 credits became 1,301 in two sessions, ~2026-11-19).

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **AI Assistant** chat: organise bins, build selects and stringouts, add markers, captions, effects, reframing, masks, colour grades by words | none | missing: 1.9 (the model switcher and online models); a command box over the whole editor is not yet in the plan, so not ranked | Credits | AI1 |
| Assistant: **chats, history, references, skills** (4 pages), **permission modes**, **reasoning view**, **undo last turn** | none | missing: not ranked | Credits | AI1 |
| **Credits**: a plan includes 25 a month, Creative Cloud Pro 4,000; cost per action shown? **unseen**; users: no estimate before a run | local models cost nothing; online models in 1.9 are billed by the provider to the person's own key | better: no meter | Credits | PR1, PN |
| **Generative Extend** (extend a clip's end or a transition; tool 10) | none | missing: 1.9 | Credits | TP, N1 |
| **Generative Media Tool** (26.5): video, images, music, soundscapes, sound effects, from Firefly and partner models | none | missing: 1.9 | Credits | N1 |
| **Generative Remove** (beta) | none | missing: 1.9 | Credits | TOC1 (title) |
| **Firefly Boards** sequences into Premiere (26.0, 26.3) | none | left out: Adobe's service | Credits | N1 |
| **Media Intelligence**: the **Search** panel finds footage by what is in it (visual, audio, text in the frame, similar visuals); analysis runs in the background; results kept in a `.prin` sidecar file | **Find** words in one transcript | missing: not ranked | Sub | MI1 |
| **Content Credentials** (26.2; the *Export Content Credentials* switch) | none | missing: not ranked | Sub | N1, EX3 |
| **Media analysis** preferences pane (*Media Analysis & Transcription*) and **AI Models** pane (download or remove models) | models download once, on first use ("Getting the speech model ready (first time only)…", `words.ts:51`; the voice model, `words.ts:157`); Settings has no list of models | missing: a list to remove models, not ranked; the download is automatic | Sub | TOC1 (title) |
| Does the AI see the person's video? | **Nothing is uploaded** (`words.ts:24`); the window's content-security policy allows `media:` only (`src/index.html:9`, `electron/main.ts:436`) | better: provable by the app's own checks | Sub | — |

### 2.14 Export mode and every export setting (pictures `export-mode.png`, `export-presets.png`; EX1, EX2, EX3, EX4)

Export is a header mode (File › Export › Media, Ctrl+M). The screen (picture) has three columns. **Left, Destinations**: *Media File*;
under **PUBLISH** switches for Behance, Facebook, TikTok, Vimeo, X and YouTube as the picture shows them (the page's text lists Facebook, TikTok and
YouTube); under **CLOUD** Creative Cloud and FTP. **Middle, Settings**: File Name, Location, Preset, Format, then collapsible sections
Video, Audio, Multiplexer, Captions, Effects, Metadata, General, each with its own on/off switch. **Right, Preview**: the frame, a *Range*
menu (Source In/Out and others) with transport buttons, a *Scaling* menu, a **Source** summary (name, size, rate, colour space, duration) and an
**Output** summary (codec, size, rate, colour space, hardware or software encoding, VBR 1 pass, target 20 Mb/s, AAC 320 kb/s 48 kHz stereo, and an estimated file size, 2,311 MB in the picture); buttons **Send to Media Encoder** and **Export**. A **Quick Export** icon (top right) exports
with a chosen preset and place in one click.

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Export mode** (a screen of its own) and **File › Export › Media** (Ctrl+M) | an **Export** button opens one dialog (`words.ts:176-177`, `export-view.ts:115-117`) | better: one dialog, six lines | Sub | EX1, pic |
| **Quick Export** (one click, last preset) | the dialog opens with the right choices; one more press starts it | same: two presses | Sub | EX1 |
| **Destination: Media File** | **Saves to:** the folder and file name, **Change…** (`words.ts:192-194`) | same | Sub | EX1 |
| **PUBLISH** to YouTube, TikTok, Facebook, Vimeo, X, Behance (sign in to each; title, description, privacy; *Delete local file after upload*) | none: a file is saved and the person uploads it; the note says "Ready for YouTube" (`words.ts:184`) | missing: not ranked; every upload needs an account and a key of the person's own | Sub | EX1, pic |
| **CLOUD**: Creative Cloud, FTP | none | left out: Adobe's cloud; FTP missing: not ranked | Sub | EX1, pic |
| **File Name** and **Location** | file name and folder chosen for the person, changeable | same | Sub | pic |
| **Preset** dropdown: Favorites; *Match Source – Adaptive High / Medium / Low Bitrate*; *High Quality 2160p 4K*, *1080p HD*, *720p HD*, *480p SD Wide*; *Match sequence preview settings*; **More presets…** | **For:** Wide (16:9) or Short (9:16); **Size:** 720p, 1080p or 4K (`words.ts:180-181`, `export/presets.ts:6-9`) | better: two choices, the platform's numbers already set; missing: favourites and more presets, not ranked | Sub | pic, EX2 |
| **Format** dropdown (H.264, HEVC, ProRes, and the rest) | H.264 in MP4 only (`words.ts:190-191`) | missing: not ranked (HEVC and ProRes are asked for by people with phone video) | Sub | EX2, EX3 |
| **Preview** with **Range** (Entire Sequence, Source In/Out, Work Area, Custom) and **Scaling** | none: the edit is exported whole | missing: range export, not ranked (a short's length note stands in, `words.ts:187`) | Sub | pic |
| **Source** and **Output** summaries with the **estimated file size** | **Details**: size, frame rate, bitrate, sound (`words.ts:189-191`); no size estimate | same for the facts; missing: file-size estimate, not ranked | Sub | pic |
| **Send to Media Encoder** (queue a render in Adobe's other app) | none | left out: needs Adobe's app; our export runs in the background (`words.ts:195-199`) | Sub | EX1 |
| **Export** and its progress | **Export**, **Cancel**; "Exporting…", "Adding the sound…", "Saved as …", "Show in folder" (`words.ts:195-205`) | same | Sub | EX1 |
| An export that **fails** | "The export didn't finish. Nothing was saved." and a problem report the person can send (`words.ts:204`, `export-view.ts:211-224`) | unseen: Premiere's own wording; ours says nothing was saved | Sub | — |
| Choose **size smaller than the clip** only | sizes offered are those the clip's shorter side reaches; never enlarged (`export/presets.ts:11-16`) | better: nothing to get wrong | free | — |

**The 46 options in Adobe's export settings reference** (EX3, page of 2026-08-18), each as Adobe lists them. Where Adobe groups several
options in a line of its page, the row counts them (the number in the first cell). The reference names these sections; I read it whole.

| Premiere option | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Video 1 · **Match Source** (use the source's own size, rate, field order, aspect) | the export keeps the clip's shape and frame rate, up to the size picked (`export/presets.ts:19-24`) | same | Sub | EX3 |
| Video 2 · **Frame Size** (width and height) | **Size:** 720p, 1080p, 4K | same for three sizes; a free size is missing: not ranked | Sub | EX3 |
| Video 3 · **Frame Rate** | the clip's own rate, and the bitrate grows 1.5 times above 31 frames a second (`export/presets.ts:26-28`) | missing: a choice of rate, not ranked | Sub | EX3 |
| Video 4 · **Field Order** (progressive, upper, lower) | progressive only | left out: interlaced is broadcast | Sub | EX3 |
| Video 5 · **Aspect** (square pixels, anamorphic …) | square pixels only | left out: anamorphic lenses | Sub | EX3 |
| Video 6 · **Render at Maximum Depth** | none: H.264 through the browser's encoder, as it gives it (`export/export-video.ts:51`) | left out: deeper colour is for grading work | Sub | EX3 |
| Video 7 · **Transparency** (alpha in the output) | none | missing: not ranked | Sub | EX3 |
| Video 8 · **Use Maximum Render Quality** | one quality | left out: nothing to choose | Sub | EX3 |
| Video 9 · **Render Alpha Channel Only** | none | left out | Sub | EX3 |
| Video 10 · **Time Interpolation** (frame sampling, blending, optical flow) | none | missing: with speed changes, not ranked | Sub | EX3 |
| Encoding 1 · **Performance** (hardware or software encoding) | the app asks whether the computer can encode in hardware and falls back to software (`export/export-video.ts:119`) | better: chosen for the person | Sub | EX3 |
| Encoding 2 · **Profile** | the encoder's own (`export/export-video.ts:51`) | left out: nothing to choose | Sub | EX3 |
| Encoding 3 · **Level** | the encoder's own | left out: nothing to choose | Sub | EX3 |
| Encoding 4 · **Export Color Space** | Rec. 709 | missing: not ranked | Sub | EX3 |
| Encoding 5 · **HDR Graphics White** | none | left out: HDR output | Sub | EX3 |
| Encoding 6 · **Include HDR10 Metadata** | none; HDR is tone-mapped to SDR (`electron/ffmpeg-jobs.ts:89-95`) | missing: HDR output, not ranked | Sub | EX3 |
| Mastering Display 1–3 (three options, HDR10 metadata; names not kept) | none | left out: HDR output | Sub | EX3 |
| Content Light 1–2 (two options, HDR10 metadata; names not kept) | none | left out: HDR output | Sub | EX3 |
| Bitrate 1 · **CBR** (constant bitrate) | none: one mode, variable (`export/export-video.ts:48`) | left out: nothing to choose | Sub | EX3 |
| Bitrate 2 · **VBR** (variable bitrate) | variable bitrate, `bitrateMode: "variable"` (`export/export-video.ts:48`) | same | Sub | EX3 |
| Bitrate 3 · **VBR, 1 pass or 2 pass** | none: the browser's encoder decides the passes (`export/export-video.ts:51`); the picture's Output summary reads "VBR, 1 pass" | left out: nothing to choose | Sub | EX3 |
| Bitrate 4 · **Target Bitrate** | set by the size: 5, 8 or 40 Mb/s (`export/presets.ts:9`); the picture's YouTube preset targets 20 Mb/s at 1080p, 23.976 fps | same: set, not chosen; the numbers differ | Sub | EX3 |
| Advanced 1 · **Key Frame Distance** | fixed at 2 seconds (`export/export-video.ts:51`) | left out: nothing to choose | Sub | EX3 |
| Advanced 2 · **VR Video** | none | left out: not a use for this app | Sub | EX3 |
| Audio 1 · **Audio Format** (AAC, MP3, WAV …) | AAC | missing: not ranked | Sub | EX3 |
| Audio 2 · **Sample Rate** | the clip's | left out | Sub | EX3 |
| Audio 3 · **Channels** (mono, stereo, 5.1) | the clip's | left out | Sub | EX3 |
| Audio 4 · **Audio Bitrate** | **192 kb/s** (`words.ts:191`); the picture's YouTube preset shows AAC 320 kb/s, 48 kHz, stereo | missing: a choice of audio bitrate, not ranked | Sub | EX3 |
| Multiplexer 1 · **Multiplexer** (MP4, MOV …) | MP4 | missing: not ranked | Sub | EX3 |
| Multiplexer 2 · **Stream Compatibility** | none | left out | Sub | EX3 |
| Captions 1 · **Export Options**: *None*, *Create Sidecar File*, *Burn Captions Into Video*, *Embed in Output File* | **In the video / As a file (.srt) / None** (`words.ts:183`) | same for three of four; embedded is missing: not ranked | Sub | EX3 |
| Captions 2 · **File Format** (SCC, MCC, XML, STL, SRT) | .srt (`export/srt.ts`) | same for SRT; the other four left out (broadcast) | Sub | EX3, CP7 |
| Captions 3 · **Frame Rate** (for the sidecar) | not needed for SRT | left out | Sub | EX3 |
| Metadata 1–6 (six options; I did not keep their names) | none | missing: not ranked | Sub | EX3 |
| General 1 · **Import into Project** | none: nothing is imported | left out | Sub | EX3 |
| General 2 · **Use Previews** | none: no preview files are kept | left out | Sub | EX3 |
| General 3 · **Use Proxies** | none: the smooth preview copy is for playback, the export reads the edit copy (`words.ts:34-36`) | left out | Sub | EX3 |
| General 4 · **Export Content Credentials** | none | missing: not ranked | Sub | EX3 |
| **Effects** (Lumetri adjustments, tone mapping, image overlay, text overlay, timeline overlays) at export | captions can be burned in | same for captions; missing: image and text overlays, 1.5 | Sub | EX3 |

The page has 46 options: Video 10, Encoding 6, Mastering Display 3, Content Light 2, Bitrate 4, Advanced 2, Audio 4, Multiplexer 2, Captions 3,
Metadata 6, General 4. The table gives Mastering Display, Content Light and Metadata one row each, so it has 8 fewer rows than options
(38 option rows, plus one row for the page's Effects section). I kept the names of 35 options; the other 11 are counted only.

**Direct export formats** (EX4, 11 named by Adobe; more through Media Encoder):

| Premiere format | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| H.264 / MP4 (the recommended one) | H.264 / AAC in MP4 | same | Sub | EX4, EX2 |
| HEVC (H.265), ProRes, DNxHD, GIF, WAV, MP3, AAC (through Media Encoder or the Format list) | none | missing: not ranked | Sub | EX2 |
| **AAF** | none | left out: broadcast and finishing | Sub | EX4 |
| **BMP** (Windows only) | none | left out | Sub | EX4 |
| **DPX** | none | left out: cinema | Sub | EX4 |
| **EDL** | none | left out: finishing | Sub | EX4 |
| **JPEG** (a frame) | none | missing: not ranked (a still frame) | Sub | EX4 |
| **OMF** | none | left out: audio finishing | Sub | EX4 |
| **PNG** (a frame) | none | missing: not ranked | Sub | EX4 |
| **ProRes** | none | missing: not ranked | Sub | EX4 |
| **TGA** | none | left out | Sub | EX4 |
| **TIFF** | none | left out | Sub | EX4 |
| **Final Cut Pro XML** | none | left out: Mac editors read it; not ranked | Sub | EX4 |

### 2.15 Adobe's default keyboard shortcuts, every command (K1, K2)

Adobe's page *Default keyboard shortcuts* (last updated 2026-01-07) lists **180 commands**: 103 under seven menus and 77 under nine panels. I
copied every row. The page gives a Windows key and a Mac key for each; the Mac keys follow the usual swap (Ctrl is Cmd, Alt is Option), with
the exceptions I saw: New Project (Option+Cmd+N), Keyboard Shortcuts (Cmd+Option+K) and Previous in Sequence (Option+;). The table shows the Windows
key only. The list has no View or Help commands, and none of J, K, L (play backward, stop, forward), the keys that pick a tool, or Q and W (trim to the
playhead). Premiere has such keys; Adobe's list doesn't, so they are not in the count. Adobe's
accessibility pages add: Ctrl+Shift+. and Ctrl+Shift+, move the focus between panels; Ctrl+Alt+K shows the keys of the focused panel; the
Tilde key expands a panel (K2).

Our keys, all in `app/src/key-routing.ts` (a transcript with focus: select all ⌘A, find ⌘F, find again ⌘G, put back ⇧⌘⌫, arrows by word, sentence
or line, Home and End, Delete, Enter, Esc, Space; the window: undo ⌘Z, redo ⇧⌘Z or ⌘Y, play Space, split S, delete).


**File (14)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| New Project | Ctrl+Alt+N | none: a video opens its own edit | left out: no project to name | K1 |
| New Sequence | Ctrl+N | none | missing: not ranked | K1 |
| Open Project | Ctrl+O | **Choose a video** button (`words.ts:22`), no key | missing: the key, not ranked | K1 |
| Close | Ctrl+W | Mac: File menu, ⌘W (`menu.ts:3-4,46`); Windows: no menu | same: on the Mac | K1 |
| Close Project | Ctrl+Shift+W | none | left out: no project to close | K1 |
| Save | Ctrl+S | saved a second after every change (`electron/project-file.ts:43-59`) | better: nothing to press | K1 |
| Save As | Ctrl+Shift+S | none | left out: no project file to name | K1 |
| Save a Copy | Ctrl+Alt+S | none | left out: no project file to name | K1 |
| Import from Media Browser | Ctrl+Alt+I | none | missing: not ranked | K1 |
| Import | Ctrl+I | **Choose a video** button, no key | missing: the key, not ranked | K1 |
| Export Media | Ctrl+M | **Export** button (`words.ts:176`), no key | missing: the key, not ranked | K1 |
| Send to Media Encoder | Alt+Shift+M | none | left out: Adobe's other app | K1 |
| Get Media File Properties | Ctrl+Shift+H | export's **Details** (`words.ts:189-191`) | missing: not ranked | K1 |
| Exit | Ctrl+Q | Mac: app menu, ⌘Q (`menu.ts:39`); Windows: no menu | same: on the Mac | K1 |

**Edit (14)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Undo | Ctrl+Z | ⌘/Ctrl+Z (`key-routing.ts:135`) | same | K1 |
| Redo | Ctrl+Shift+Z | ⇧⌘Z and ⌘Y (`key-routing.ts:135-136`) | same | K1 |
| Cut | X | text boxes only, through the Edit menu (`menu.ts:46`) | missing: 1.5 | K1 |
| Copy | C | text boxes only | missing: 1.5 | K1 |
| Paste | V | text boxes only | missing: 1.5 | K1 |
| Paste Attributes | Ctrl+Alt+V | none | missing: not ranked | K1 |
| Clear | Delete / Forward Delete | Delete or Backspace cuts the selected words, or the piece under the playhead (`key-routing.ts:84-87,142`) | same | K1 |
| Ripple Delete | Shift+Delete | every delete closes up (`timeline-view.ts:259-272`) | same | K1 |
| Duplicate | Ctrl+Shift+/ | none | missing: not ranked | K1 |
| Select All | Ctrl+A | ⌘/Ctrl+A selects every word (`key-routing.ts:69`) | same | K1 |
| Deselect All | Ctrl+Shift+A | Esc clears the selection (`key-routing.ts:95`) | same: another key | K1 |
| Find | Ctrl+F | ⌘/Ctrl+F finds words (`key-routing.ts:70,137`) | same | K1 |
| Edit Original | Ctrl+E | none | left out: no second app to send a clip to | K1 |
| Keyboard Shortcuts | Ctrl+Alt+K | none: the keys are in the buttons' titles (`words.ts:166-169,82,84`) | missing: not ranked | K1 |

**Clip (10)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Make Subclip | Ctrl+U | none | missing: not ranked | K1 |
| Audio Channels | Shift+G | none | missing: not ranked | K1 |
| Audio Gain | G | none | missing: 1.8 | K1 |
| Speed/Duration | Ctrl+R | none | missing: not ranked | K1 |
| Insert | , | none | missing: 1.5 | K1 |
| Overwrite | . | none | missing: 1.5 | K1 |
| Enable | Shift+E | none | missing: 1.5 | K1 |
| Link | Ctrl+L | none: picture and sound are one piece | left out: nothing to link | K1 |
| Group | Ctrl+G | none | missing: not ranked | K1 |
| Ungroup | Ctrl+Shift+G | none | missing: not ranked | K1 |

**Sequence (22)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Render Effects In to Out | Enter | none: no effects to render | left out: nothing to render before export | K1 |
| Match Frame | F | none | left out: no Source Monitor | K1 |
| Reverse Match Frame | Shift+R | none | left out: no Source Monitor | K1 |
| Add Edit | Ctrl+K | **Split** at the playhead, key S (`key-routing.ts:141`, `timeline-view.ts:256`) | same: another key | K1 |
| Add Edit to All Tracks | Ctrl+Shift+K | none: one track | missing: 1.5 | K1 |
| Trim Edit | Shift+T | none | missing: not ranked | K1 |
| Extend Selected Edit to Playhead | E | none | missing: not ranked | K1 |
| Apply Video Transition | Ctrl+D | none | missing: 1.8 | K1 |
| Apply Audio Transition | Ctrl+Shift+D | none | missing: 1.8 | K1 |
| Apply Default Transitions to Selection | Shift+D | none | missing: 1.8 | K1 |
| Lift | ; | none: a delete always closes up | missing: 1.5 | K1 |
| Extract | ' | **Delete piece** (`key-routing.ts:142`, `timeline-view.ts:259-272`) | same: another key | K1 |
| Zoom In | = | none: the strip shows the whole video | missing: not ranked | K1 |
| Zoom Out | - | none | missing: not ranked | K1 |
| Next in Sequence | Shift+; | none | missing: not ranked | K1 |
| Previous in Sequence | Ctrl+Shift+; | none | missing: not ranked | K1 |
| Snap in Timeline | S | none: S splits in ours (`key-routing.ts:141`) | missing: snapping, 1.5; the key clashes | K1 |
| Make Subsequence | Shift+U | none | missing: not ranked | K1 |
| Add new caption track | Ctrl+Alt+A | none: one caption list from the transcript | missing: not ranked | K1 |
| Add caption at playhead | Ctrl+Alt+C | none | missing: not ranked | K1 |
| Go to next caption segment | Ctrl+Alt+Down | none | missing: not ranked | K1 |
| Go to previous caption segment | Ctrl+Alt+Up | none | missing: not ranked | K1 |

**Markers (14)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Mark In | I | none | missing: not ranked | K1 |
| Mark Out | O | none | missing: not ranked | K1 |
| Mark Clip | X | none | missing: not ranked | K1 |
| Mark Selection | / | none: the selected words are the range | missing: not ranked | K1 |
| Go to In | Shift+I | none | missing: not ranked | K1 |
| Go to Out | Shift+O | none | missing: not ranked | K1 |
| Clear In | Ctrl+Shift+I | none | missing: not ranked | K1 |
| Clear Out | Ctrl+Shift+O | none | missing: not ranked | K1 |
| Clear In and Out | Ctrl+Shift+X | none | missing: not ranked | K1 |
| Add Marker | M | none | missing: not ranked | K1 |
| Go to Next Marker | Shift+M | none | missing: not ranked | K1 |
| Go to Previous Marker | Ctrl+Shift+M | none | missing: not ranked | K1 |
| Clear Selected Marker | Ctrl+Alt+M | none | missing: not ranked | K1 |
| Clear All Markers | Ctrl+Alt+Shift+M | none | missing: not ranked | K1 |

**Graphics and Titles (9)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| New Layer: Text | Ctrl+T | none | missing: 1.5 | K1 |
| New Layer: Rectangle | Ctrl+Alt+R | none | missing: 1.5 | K1 |
| New Layer: Ellipse | Ctrl+Alt+E | none | missing: 1.5 | K1 |
| Arrange: Bring to Front | Ctrl+Shift+] | none | missing: 1.5 | K1 |
| Arrange: Bring Forward | Ctrl+] | none | missing: 1.5 | K1 |
| Arrange: Send Backward | Ctrl+[ | none | missing: 1.5 | K1 |
| Arrange: Send to Back | Ctrl+Shift+[ | none | missing: 1.5 | K1 |
| Select Next Layer | Ctrl+Alt+] | none | missing: 1.5 | K1 |
| Select Previous Layer | Ctrl+Alt+[ | none | missing: 1.5 | K1 |

**Window (20)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Workspaces: All Panels | Alt+Shift+1 | none: one fixed layout | missing: not ranked | K1 |
| Workspaces: Assembly | Alt+Shift+2 | none | missing: not ranked | K1 |
| Workspaces: Audio | Alt+Shift+3 | none | missing: not ranked | K1 |
| Workspaces: Captions and Graphics | Alt+Shift+4 | none: captions are always beside the video | missing: not ranked | K1 |
| Workspaces: Color | Alt+Shift+5 | none | missing: not ranked | K1 |
| Workspaces: Editing | Alt+Shift+6 | none | missing: not ranked | K1 |
| Workspaces: Effects | Alt+Shift+7 | none | missing: not ranked | K1 |
| Workspaces: Essential | Alt+Shift+8 | none | missing: not ranked | K1 |
| Workspaces: Learning | Alt+Shift+9 | none | left out: lessons are films on the web | K1 |
| Reset to Saved Layout | Alt+Shift+0 | none | missing: not ranked | K1 |
| Maximize Frame | Shift+` | none | missing: not ranked | K1 |
| Panels: Audio Clip Mixer | Shift+9 | none | missing: 1.8 | K1 |
| Panels: Audio Track Mixer | Shift+6 | none | missing: 1.8 | K1 |
| Panels: Effect Controls | Shift+5 | none | missing: not ranked | K1 |
| Panels: Effects | Shift+7 | none | missing: not ranked | K1 |
| Panels: Media Browser | Shift+8 | none | missing: not ranked | K1 |
| Panels: Program Monitor | Shift+4 | the preview is always shown | same: always open | K1 |
| Panels: Projects | Shift+1 | none | missing: not ranked | K1 |
| Panels: Source Monitor | Shift+2 | none | left out: one video | K1 |
| Panels: Timeline | Shift+3 | the timeline is always shown | same: always open | K1 |

**Panel keys: Audio Track Mixer (3)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Show/Hide Tracks | Ctrl+Alt+T | none | missing: 1.8 | K1 |
| Loop | Ctrl+L | none | missing: 1.8 | K1 |
| Meter Input(s) Only | Ctrl+Shift+I | none | missing: 1.8 | K1 |

**Panel keys: Effect Controls (2)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Remove Selected Effect | Backspace | none: **Remove punch-in** removes one (`words.ts:170`) | missing: not ranked | K1 |
| Loop During Audio-Only Playback | Ctrl+L | none | missing: not ranked | K1 |

**Panel keys: Effects (2)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| New Custom Bin | Ctrl+/ | none | missing: not ranked | K1 |
| Delete Custom Item | Backspace | none | missing: not ranked | K1 |

**Panel keys: History (3)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Step Backward | Left | **Undo** (button and ⌘Z; `cleanup-panel.ts:24`, `key-routing.ts:135`) | same: no list of steps | K1 |
| Step Forward | Right | **Redo** (`cleanup-panel.ts:25`, `key-routing.ts:135-136`) | same: no list of steps | K1 |
| Delete | Delete | none | missing: not ranked | K1 |

**Panel keys: Media Browser (3)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Open in Source Monitor | Shift+O | none | missing: not ranked | K1 |
| Select Directory List | Shift+Left | none | missing: not ranked | K1 |
| Select Media List | Shift+Right | none | missing: not ranked | K1 |

**Panel keys: Metadata (2)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Loop | Ctrl+L | none | missing: not ranked | K1 |
| Play | Space | Space plays and pauses the preview (`key-routing.ts:96,139`) | same | K1 |

**Panel keys: Program Monitor (12)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Show Rulers | Ctrl+R | none | missing: not ranked | K1 |
| Show Guides | Ctrl+; | none | missing: not ranked | K1 |
| Snap in Program Monitor | Ctrl+Shift+; | none | missing: not ranked | K1 |
| Lock Guides | Ctrl+Alt+Shift+R | none | missing: not ranked | K1 |
| Nudge Selected Object Up by 5 frames | Shift+Ctrl+Up | none | missing: 1.5 | K1 |
| Nudge Selected Object Right by 5 frames | Shift+Ctrl+Right | none | missing: 1.5 | K1 |
| Nudge Selected Object Left by 5 frames | Shift+Ctrl+Left | none | missing: 1.5 | K1 |
| Nudge Selected Object Down by 5 frames | Shift+Ctrl+Down | none | missing: 1.5 | K1 |
| Nudge Selected Object Up by 1 frame | Ctrl+Up | none | missing: 1.5 | K1 |
| Nudge Selected Object Right by 1 frame | Ctrl+Right | none | missing: 1.5 | K1 |
| Nudge Selected Object Left by 1 frame | Ctrl+Left | none | missing: 1.5 | K1 |
| Nudge Selected Object Down by 1 frame | Ctrl+Down | none | missing: 1.5 | K1 |

**Panel keys: Project (28)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| New Bin | Ctrl+B | none | missing: not ranked | K1 |
| Delete | Delete | none | missing: not ranked | K1 |
| List | Ctrl+PgUp | none | missing: not ranked | K1 |
| Icon | Ctrl+PgDn | none | missing: not ranked | K1 |
| Hover Scrub | Shift+H | none | missing: not ranked | K1 |
| Delete Selection with Options | Ctrl+Delete | none | missing: not ranked | K1 |
| Extend Selection Down | Shift+Down | none | missing: not ranked | K1 |
| Extend Selection Left | Shift+Left | none | missing: not ranked | K1 |
| Extend Selection Right | Shift+Right | none | missing: not ranked | K1 |
| Extend Selection Up | Shift+Up | none | missing: not ranked | K1 |
| Move Selection Down | Down | none | missing: not ranked | K1 |
| Move Selection End | End | none | missing: not ranked | K1 |
| Move Selection Home | Home | none | missing: not ranked | K1 |
| Move Selection Left | Left | none | missing: not ranked | K1 |
| Move Selection Page Down | PgDn | none | missing: not ranked | K1 |
| Move Selection Page Up | PgUp | none | missing: not ranked | K1 |
| Move Selection Right | Right | none | missing: not ranked | K1 |
| Move Selection Up | Up | none | missing: not ranked | K1 |
| Next Column Field | Tab | none | missing: not ranked | K1 |
| Previous Column Field | Shift+Tab | none | missing: not ranked | K1 |
| Next Row Field | Enter | none | missing: not ranked | K1 |
| Previous Row Field | Shift+Enter | none | missing: not ranked | K1 |
| Open in Source Monitor | Shift+O | none | missing: not ranked | K1 |
| Thumbnail Size Next | Shift+] | none | missing: not ranked | K1 |
| Thumbnail Size Previous | Shift+[ | none | missing: not ranked | K1 |
| Toggle View | Shift+\ | none | missing: not ranked | K1 |
| Zoom In | = | none | missing: not ranked | K1 |
| Zoom Out | - | none | missing: not ranked | K1 |

**Panel keys: Timeline (22)**

| Premiere command | Windows key | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| Clear Selection | Backspace | none | missing: 1.5 | K1 |
| Decrease Audio Tracks Height | Alt+- | none: one track | missing: 1.5 | K1 |
| Increase Audio Tracks Height | Alt+= | none | missing: 1.5 | K1 |
| Decrease Video Tracks Height | Ctrl+- | none | missing: 1.5 | K1 |
| Increase Video Tracks Height | Ctrl+= | none | missing: 1.5 | K1 |
| Nudge Clip Selection Left 1 frame | Alt+Left | none | missing: 1.5 | K1 |
| Nudge Clip Selection Right 1 frame | Alt+Right | none | missing: 1.5 | K1 |
| Nudge Clip Selection Left 5 frames | Alt+Shift+Left | none | missing: 1.5 | K1 |
| Nudge Clip Selection Right 5 frames | Alt+Shift+Right | none | missing: 1.5 | K1 |
| Ripple Delete | Alt+Backspace | Backspace closes up (`key-routing.ts:142`) | same | K1 |
| Set Work Area Bar In Point | Alt+[ | none | missing: not ranked | K1 |
| Set Work Area Bar Out Point | Alt+] | none | missing: not ranked | K1 |
| Show Next Screen | PgDn | none | missing: not ranked | K1 |
| Show Previous Screen | PgUp | none | missing: not ranked | K1 |
| Slide Clip Selection Left 1 frame | Alt+, | none | missing: 1.5 | K1 |
| Slide Clip Selection Right 1 frame | Alt+. | none | missing: 1.5 | K1 |
| Slide Clip Selection Left 5 frames | Alt+Shift+, | none | missing: 1.5 | K1 |
| Slide Clip Selection Right 5 frames | Alt+Shift+. | none | missing: 1.5 | K1 |
| Slip Clip Selection Left 1 frame | Ctrl+Alt+Left | none | missing: 1.5 | K1 |
| Slip Clip Selection Right 1 frame | Ctrl+Alt+Right | none | missing: 1.5 | K1 |
| Slip Clip Selection Left 5 frames | Ctrl+Alt+Shift+Left | none | missing: 1.5 | K1 |
| Slip Clip Selection Right 5 frames | Ctrl+Alt+Shift+Right | none | missing: 1.5 | K1 |

### 2.16 Preferences, accessibility, system requirements (PF1, AC1, K2, TR1)

Premiere's Preferences have **18 panes** (Adobe lists 21 pages): General, Appearance, AI Models, Audio, Audio Hardware, Auto Save,
Collaboration, Color, Control Surface, Graphics, Labels, Media, Media Analysis and Transcription, Memory, Playback, Timeline, Trim, plus
an overview. I read the titles; I did not read each pane's options (**unseen**).

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **General** pane (start screen, bins, scrubbing, undo levels) | Settings: updates, counts, help (`words.ts:221-245`) | missing: not ranked | Sub | PF1 |
| **Appearance** (a pane; its options are unseen) | follows the system's light or dark (`styles.css:14`) | unseen: the pane's options; ours follows the system | Sub | PF1 |
| **AI Models** (manage downloaded models) | none listed | missing: not ranked | Sub | PF1 |
| **Audio**, **Audio Hardware** (devices, sample rate, latency) | the system's output | left out: one output | Sub | PF1 |
| **Auto Save** (every N minutes, keep M versions) | every change, a second later; the last good save kept (`docs/plan.md:66`) | better: no setting | Sub | PF1 |
| **Collaboration** | none | left out: Adobe's team cloud | Sub | PF1 |
| **Color** | none | missing: not ranked | Sub | PF1 |
| **Control Surface** (Mackie, Eucon) | none | left out | Sub | PF1 |
| **Graphics**, **Labels**, **Media**, **Memory**, **Playback**, **Timeline**, **Trim** panes | none | missing: not ranked; Memory and Playback matter on a slow computer, where ours chooses for the person | Sub | PF1 |
| **Media Analysis and Transcription** | none: transcription is automatic | better | Sub | PF1 |
| **Keyboard shortcuts editor** (Ctrl+Alt+K); copy a panel's shortcuts | none | missing: not ranked | Sub | K2 |
| **Screen reader**: Adobe says Premiere "offers limited support for assistive technologies", so "full functionality may not be available" (page of 2026-01-07) | the transcript is a `listbox` of options that name their state, with a polite live region for each cut (`transcript-view.ts:80-83,152`, `words.ts:75-76,86-87`); the timeline is one canvas named "Timeline" (`timeline-view.ts:54`) | better for the transcript; the timeline's pieces are not announced one by one, missing: not ranked | Sub | AC1 |
| **Keyboard only**: Ctrl+Shift+. and Ctrl+Shift+, cycle panels (a blue line shows the focus); mouse still needed in Lumetri, Effects and Project panels, the Pen tool and the New Project tabs (Adobe's own list) | the clean-up path is driven by keys: words, find, cut, put back, split, play, undo (`key-routing.ts`); I did not test the Tab order of the buttons (**unseen**) | better for the path we have; missing for a full editor | Sub | K2 |
| **High contrast**: Windows High Contrast changes only the title bars and menus (Adobe) | the window follows the system's light or dark; no rule for forced colours (`styles.css` has none) | missing: forced-colours support, not ranked | Sub | AC1 |
| **Touch and gesture** (3 pages) | none | missing: not ranked (the phone editor row in `plan.md` after the tree) | Sub | TOC1 |
| **System requirements** (26.x): 8 GB memory minimum, 16 GB recommended, 8 GB of free disk, 1920 × 1080 screen; macOS 15; Apple silicon M1 or Intel 8th generation with AVX2 (Mac pages; the Windows page: **unseen**) | the time to first captions was measured on an 8 GB computer (`docs/plan.md:157`); Mac, Windows and Linux | better: ours runs on Linux too; the Premiere pages I read are Mac and Windows only | free | TR1 |
| **Display on a second monitor** | none | missing: not ranked | Sub | TOC1 |
| **Troubleshooting**: 50 pages (playback 10, audio 4, crashes, graphics cards) and a **known and fixed issues** page | the app writes its own log and a problem report the person can send (`export-view.ts:211-224`, `words.ts:259-286`) | same idea | Sub | TOC1 |

### 2.17 Account, price, collaboration, learning and the rest (PR1, TOC1, PN)

| Premiere control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Price**: Premiere alone **US$22.99 a month** on an annual plan billed monthly (page undated; the plan includes the desktop and mobile apps, 100 GB of cloud storage, 25 generative credits a month, a 7-day trial); **Creative Cloud Pro** US$69.99 (a first-3-months offer at US$34.99 for new members), 4,000 credits; students and teachers US$19.99 for Creative Cloud Pro; Premiere for teams US$37.99 a licence | free; every export free, up to the video's own size to 4K, no watermark (`README.md:17-32`, `export/presets.ts:6`) | better: US$0 against US$275.88 a year for Premiere alone | Sub | PR1 |
| **Month to month**: US$34.49 (a third-party price site, not Adobe's page) and an **early termination fee** of 50% of the remaining balance after 14 days (Adobe's help, read through a search summary) | no contract | better | Sub | PR1 (3p), search |
| **Sign in** with an Adobe ID; licence check (a one-star review, 2026-06-22: "I lost access to Premiere Pro immediately, causing me to miss a client deadline.") | no account (`words.ts:24`) | better | Sub | TP1 |
| **Creative Cloud app**: updates, fonts, Libraries | updates itself where the system allows, else a link to the website (`words.ts:212-233`) | same | Sub | TOC1 |
| **Team Projects** (26 pages), **Productions** (20), **Frame.io** (9), **Creative Cloud Libraries** (7) | none | left out: Adobe's cloud, built for studios | Sub | TOC1 (title) |
| **Premiere on iPhone**, **Premiere Rush** (retired) | none now; the phone editor is a row in the plan after the tree | missing: the phone editor row; Rush's own users have a switching page (`docs/research/premiere-rush-switching.md`) | Sub | PR1 |
| **VR and immersive video** (14 pages: VR sequences, immersive effects, 360 workflows) | none | left out: not a use for this app | Sub | TOC1 (title) |
| **Other apps** (23 pages: After Effects, Audition, Photoshop, Media Encoder, Illustrator, Prelude) | none; Music is its own app for audio | left out | Sub | TOC1 (title) |
| **Learn** panel and the **tutorials** | films on YouTube, the site's guides | same job, outside the app | Sub | WS |
| **Open source**: none | the source on GitHub under AGPL-3.0, linked from the app (`menu.ts:44`, `words.ts:243`) | only ours | free | — |
| **Content Credentials** | none | missing: not ranked | Sub | N1 |
| **Adobe Express**, **Firefly** apps (bundled with the plan) | none | left out | Sub | PR1 |

## 3. User flows, step by step, with the use cases

I counted Premiere's steps from Adobe's help pages (the pages named in each row) and from the pictures. A step is one thing the person
does (a click, a choice, a wait they have to watch). I did not run Premiere, so the counts are Adobe's documented path, not a timed run.

### 3.1 The seven flows

| Flow | Premiere's path (steps, from Adobe's pages) | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| **1. Import** | **About 5** (the New Project page was unreadable; my count from the Home and Import-mode pictures): Home › New Project → Import mode › pick files → set *Copy media*, *Create new sequence*, *Automatic transcription* (language, speaker labels) → Create | **2**: drop the video (or Choose a video), wait while it opens (`words.ts:17-30,48-53`) | better: 2 steps against about 5 | WS, TB3, pic |
| **2. Rough cut of a talk** (cut mistakes, pauses and ums) | **7**: open the Text panel › Transcript, wait for the transcript, filter icon › Pauses › Delete all, filter › Filler words › Delete all, read the transcript for cuts that took part of a word (Adobe's known issue of 26.2–27.0), select text › Delete, check the timeline | **4**: Clean up (one press, Tight, Natural or Relaxed), glance at the hatched pauses and the *Possible um* marks, select words › Delete, play | better: fewer steps and the cut is reviewed first; missing: moving words, 1.3; speaker labels, 1.4 | TB1, PN |
| **3. Captions** | **6 to 8**: Window › Workspaces › Captions and Graphics → Captions tab › Create captions from transcript → dialog: preset, format, stream, style, 42 characters, 3 s, gap, lines → Create → restyle in the Properties panel → at export, Captions › Export Options (burn in or sidecar) | **2**: pick Subtitles or Word by word, then *In the video*, *As a file (.srt)* or *None* at export (`words.ts:106-111,183`) | better: automatic; missing: caption styling, 1.5; translation, 1.6 | CP2, EX3 |
| **4. Audio clean-up** | **4 to 5**: select the clip › Window › Essential Sound › tag as Dialogue › Repair or Enhance Speech (V1 on the computer; V2 in the cloud for 2 credits a minute) → listen | **1**: tick *Clean voice* (about N min for this video is shown, `words.ts:153-154`) | better: one switch, local, no credits; missing: music and mixing, 1.8 | AU1, AU2 |
| **5. Colour** | **4**: Color mode › Clip Grid › Color Controls › + › *Add Clip Adjustment* or *Add Clip Style* → turn the dials | none | missing: not ranked | CM1, pic |
| **6. Titles** | **5**: Text tool (T) › click in the picture › type › style in the Properties panel › set the clip's length on the timeline | none | missing: 1.5 | TP, GT |
| **7. Export to YouTube or a Short** | YouTube: **4 to 5**: Ctrl+M › Preset (Adobe recommends H.264 with *Match Source – Adaptive High Bitrate*) › File Name and Location › Captions › Export. A Short: **about 8** (my estimate from the Auto Reframe page): Auto Reframe on the sequence, choose vertical and the size, wait, check each reframed shot, then the same | YouTube: **2** (Export, Export), the format and loudness YouTube recommends set. A Short: **3**: Short (9:16) switch, Export, Export; the frame follows the speaker (`words.ts:113-124,180-185`) | better: fewer steps and the numbers set; missing: a direct upload, not ranked | EX1, AR1 |

### 3.2 Use cases, across the flows

| Use case | Premiere | hubnx Video today | Verdict | Source |
|---|---|---|---|---|
| **First use** (nobody has opened it) | Home screen: New Project, Open Project, Learn; a recent-project table; a project wizard with *Copy media* and *Organize Media* choices | one screen: "Drop a video here", **Choose a video**, "Nothing is uploaded. No account." (`words.ts:17-30`) | better | pic, WS |
| **The expert, keyboard only** | 180 commands in Adobe's list, remappable, plus J, K, L and tool keys; focus cycles between panels with Ctrl+Shift+. and Ctrl+Shift+, | the transcript keys of §2.15 only | missing: the full set, with the UI rebuild and 1.5 | K1, K2 |
| **A large file** (a long 4K talk) | works, with proxies (12 pages), but "unsuably slow" in threads for an 80-minute sequence (25.5, about a year ago) and 26.2 build 65 hung for 5 to 7 minutes in menus | a 20-minute talk captioned in 1.3 minutes, a 17.6-minute edit of it exported as a short in 10.7 (measured 2026-11-29, Intel Mac under load, `docs/plan.md:244`); 60 minutes of 4K is a release test (`docs/plan.md:66`, 255) | better for the one-video job; Premiere's own speed here is **unseen** | PN |
| **A slow computer** | minimum 8 GB of memory, recommended 16; Morph Cut is slow under 2 GB of video memory; proxies and a lower playback resolution are the answers | an edit copy and a smooth-playback copy are made for the person; the app runs on an 8 GB Intel Mac (`docs/plan.md:157`) | better | TR1, MC1 |
| **A screen reader** | "limited support" (Adobe) | the transcript reads word by word with its state, and cuts are spoken (`words.ts:75-76,86-87`) | better for the path we have | AC1 |
| **Offline** | the cloud features need a connection: Enhance Speech V2, translated captions (Google and Microsoft Translator), generative tools, Libraries; whether the app itself runs offline after sign-in is **unseen** | works offline after the speech model's first download; nothing in 1.1 needs a connection (`words.ts:51,24`) | same; better: nothing to sign in to | TB1, CP2 |
| **An error mid-flow** | crashes and hangs as in the pains below; Auto Save by minutes | each job can fail alone with its own sentence ("The sound couldn't be read, so captions can't be made", `words.ts:55-61`); an export failure saves nothing and says so (`words.ts:204`); every change is saved a second after | better | PN |
| **No speech in the video** | the transcript is empty; Auto Reframe and Morph Cut still work | "Words appear here as they're heard." then no captions; no cut tools but split and delete (`words.ts:66`) | missing: tools for a video with no speech (music video, b-roll), 1.5 | TB1 |
| **A phone** | the plan includes a mobile app (the plans page); I did not look at it | none; a phone editor is a row in the plan after the tree | missing: after the tree | PR1 |
| **Many clips** (a day of footage) | bins, Media Browser, labels, Search by what is in the shot, Paper Edit (26.5) | one video | missing: 1.3 brings long video to clips; many files is not ranked | N1, MI1 |
| **Moving from Rush or Premiere** | Open Premiere Rush Project on the home screen; XML and AAF export | a switching page for Rush's users on the site (`docs/research/premiere-rush-switching.md`); no project import | missing: project import, not ranked | PR1 |

## 4. What users complain about, and how we remove it

Read on 2026-12-15. **Reddit (r/premiere, r/editors) could not be read**: the search tool refuses reddit.com and Reddit belongs to the
gmail window, which I did not use. **G2 and Capterra** pages refused my fetcher, so their rows come from search summaries and are
marked "(search)". Adobe's forum gives dates as "N months ago"; I turned them into a month and marked them with "~". Quotes are short and
copied as written.

| Theme | What users say (date, where) | Seen in | hubnx Video today | Verdict |
|---|---|---|---|---|
| **1. Crashes and hangs** | "severe system hang when accessing menus and panels" in 26.2 build 65: a 5 to 7 minute hang, 80 replies, 19 votes (~2026-05, [Adobe Community](https://community.adobe.com/bug-reports-728/p-adobe-premiere-pro-v26-2-0-build-65-severe-system-hang-when-accessing-menus-and-panels-1558171)). "Constant crashes … despite paid subscription" (~late 2025, [Adobe Community](https://community.adobe.com/bug-reports-728/premiere-pro-constant-crashes-bugs-despite-paid-subscription-1621369)). Crashes when scrubbing, adding effects and captions, a return to 25.6.4 (2026-02, search summary). G2: crashes with large files (search). Capterra: "frequent crashes and instability", 83% of 63 mentions negative (search) | 5 sources | a saved edit is at most a second old after a crash (`electron/project-file.ts:43-59`); far fewer features to fail. Our own crash rate in the field: **unseen**, the app has few users | better: for the job we do |
| **2. Slow, large timelines** | "Unsuably slow" on 25.5 with an 80-minute timeline (~2025-12, [Adobe Community](https://community.adobe.com/bug-reports-728/unsuably-slow-1621287)). G2: slow rendering, about 27 mentions (search) | 2 sources | a smooth-playback copy is made for the one video; a 20-minute talk captioned in 1.3 minutes (`docs/plan.md:244`) | better: for one video |
| **3. The transcript's pauses and ums** | Adobe's own known-issue post: fewer pauses and fillers found in 26.2, 26.5 and 27.0, a pause range that leaves silence; workarounds: transcribe again with the language set, merge a corrected transcript, go back to 26.0 (~2026-07, "In Development", [Adobe Community](https://community.adobe.com/bug-reports-728/known-issue-inaccuracies-in-pause-and-filler-filtering-and-language-detection-in-premiere-26-2-26-5-27-0-1629693)). "cutting out the pauses is cutting into actual text and so the video jumps between words" (~2026-11, [Adobe Community](https://community.adobe.com/bug-reports-728/text-based-editor-1657397)) | 2 threads | a pause is a proposed range, shown hatched and reviewed before the cut; a cut is never inside a word (the plan's release 1 line); the filler check found 70% of *Possible um* real, so ums are marked, not cut (`words.ts:72-73`) | better |
| **4. Captions in 27** | "now it's simply terrible" and caption text that can't be selected in part (~2026-11, "Acknowledged", [Adobe Community](https://community.adobe.com/bug-reports-728/anyone-else-experiencing-issues-with-captions-in-premiere-pro-27-1655627)) | 1 thread | captions are made again by our speech model; a misheard word can't be corrected yet (1.2.2) | missing: 1.2.2 |
| **5. AI credits drain with no estimate** | "AI assistant credit usage is completely opaque": 4,000 credits became 1,301 after two sessions (~2026-11-19, [Adobe Community](https://community.adobe.com/questions-734/premiere-pro-27-ai-assistant-credit-usage-is-completely-opaque-2-699-credits-gone-in-2-edits-1656919)) | 1 thread | local models, no credits; the online models in 1.9 show their cost before a run (`docs/plan.md`, release 1.9) | better |
| **6. Price, contract and lost access** | "I lost access to Premiere Pro immediately, causing me to miss a client deadline." (2026-06-22, 1 star). "We are working to convert all of our Premiere projects to Resolve." (2026-11-17, 1 star) ([Trustpilot, all Adobe products](https://www.trustpilot.com/review/adobe.com): 7,722 reviews, 91% one-star, no TrustScore shown). Cancelling early costs 50% of the remaining balance after 14 days (Adobe's help, search summary) | 3 sources | free, no account, no contract | better |
| **7. A new fault with each update** | "every month theres a new glitch in premiere" (2026-11-06, 1 star, Trustpilot) | 1 review | we ship faults too; each release is checked from a fresh install to an export on all three systems first (`docs/plan.md:255`) | same: both ship faults |
| **8. A hard first week** | learning curve, about 32 mentions in G2's reviews (search); Adobe's own help is 816 pages in 79 sections (the help index, counted) | 2 sources | one screen, one path; the full editor will grow its panels in the UI rebuild and 1.5, so this stays to be watched | better: today; at risk as the editor grows |
| **9. The editor's own words** | (not read) r/premiere, r/editors, r/VideoEditing | 0 | — | unseen: Reddit could not be read |

## 5. What only we have

Rows where Premiere has no equal today. Each names the code behind it.

| What | hubnx Video today | Premiere | Verdict |
|---|---|---|---|
| **Free, open source, no account** | AGPL-3.0, the source linked in the app (`menu.ts:44`, `words.ts:243`); "Nothing is uploaded. No account." (`words.ts:24`) | US$22.99 a month and an Adobe account | only ours |
| **Nothing leaves the computer, and the app proves it** | the window may reach `media:` only; the main process refuses and logs any web request; `scripts/check-shorts.ts` shows none got through (`electron/main.ts:436`) | cloud for Enhance Speech V2, translated captions (Google and Microsoft Translator) and the generative tools (AU2, CP2, N1) | only ours |
| **One press cuts every pause, reviewed first**, with Tight, Natural and Relaxed spacing, never mid-word | `words.ts:127-139`, `cleanup-panel.ts:20-22,45-48` | a filter with Delete all and a known 26.2–27.0 fault (PN) | only ours (as a reviewed one-press path) |
| **A short that follows the speaker**, the frame draggable and resettable per piece | `words.ts:113-124,169-171`, `shorts/frame-drag.ts`, `shorts/track.ts` | Auto Reframe takes a sequence or clip to square, vertical or 16:9 (AR1); the page I read names no speaker-first mode | only ours (as far as AR1 says) |
| **Smooth jump cuts by an alternating punch-in** placed at each cut, each shortened or removed on the timeline | `words.ts:144-151,170-173`, `shorts/smooth-cuts.ts` | Morph Cut blends frames and is heavy on the processor (MC1) | only ours (a different method, not a better blend) |
| **Voice clean-up on the computer with no credits**, and its time said beforehand | `words.ts:143,153-161` | Enhance Speech V1 on the computer, V2 for credits (AU2) | only ours (V1 is the same idea) |
| **Hide ums in the captions** | `words.ts:110` | none seen | only ours |
| **The platform's limits said at export** (a short over 3 minutes: where to cut) | `words.ts:186-187`, `export-view.ts:176-182` | none seen | only ours |
| **Exports set for YouTube's loudness without a setting**: −14 LUFS, AAC 192 kb/s | `words.ts:190-191` | none of the 46 export options in EX3 names a loudness target; Essential Sound unifies loudness per clip (AU1) | only ours (as a default) |
| **Transcript read aloud word by word with its state** | `words.ts:75-76,86-87`, `transcript-view.ts:80-83` | "limited support" (AC1) | only ours |
| **25 European languages for captions, one model for all** | `README.md:19`, `docs/plan.md:145` | 18 languages (CP6), a different set: it has Hindi, Japanese, Korean and Chinese, which we lack | only ours for the European ones Adobe's list lacks (Polish, Czech: **not re-checked today**) |

## 6. Counted, and what's left

### Rows by verdict

Counted by the verdict's first word: a script read every table here that has a Verdict column and took the first word of each Verdict
cell (anyone can redo it with the same rule). **30 rows carry a second verdict** for another part of the
control (for example *same* for 9:16, *missing* for the other ratios); each counts once, under the first. §3 to §5 have their own rows and are not in the totals.

| Group | Rows | same | better | missing | left out | unseen | only ours |
|---|---|---|---|---|---|---|---|
| 2.1 Home screen, modes, projects, import settings | 20 | 2 | 5 | 7 | 6 | 0 | 0 |
| 2.2 Menus | 11 | 3 | 0 | 7 | 0 | 1 | 0 |
| 2.3 Workspaces, panels and the Tools panel | 22 | 2 | 2 | 15 | 3 | 0 | 0 |
| 2.4 Project panel, Media Browser, Libraries, bins, import, metadata, markers | 23 | 2 | 1 | 19 | 1 | 0 | 0 |
| 2.5 Source Monitor and Program Monitor | 26 | 6 | 1 | 15 | 4 | 0 | 0 |
| 2.6 Timeline: tracks, edits, trim, speed, sequences | 41 | 3 | 5 | 30 | 2 | 1 | 0 |
| 2.7 Effects, Effect Controls, Properties, transitions, keyframes, masks | 24 | 2 | 0 | 22 | 0 | 0 | 0 |
| 2.8 Text-Based Editing and the Text panel's Transcript tab | 22 | 7 | 5 | 8 | 0 | 2 | 0 |
| 2.9 Captions | 18 | 4 | 3 | 7 | 2 | 1 | 1 |
| 2.10 Titles, graphics and motion graphics templates | 11 | 0 | 0 | 10 | 1 | 0 | 0 |
| 2.11 Audio: Essential Sound, Enhance Speech and Audio, mixers, effects, loudness | 19 | 1 | 2 | 15 | 1 | 0 | 0 |
| 2.12 Colour: Color Mode, Color Controls, Lumetri, scopes, LUTs | 13 | 0 | 0 | 13 | 0 | 0 | 0 |
| 2.13 AI: Assistant, generation, search and analysis | 11 | 0 | 2 | 8 | 1 | 0 | 0 |
| 2.14 Export mode and every export setting | 66 | 13 | 4 | 17 | 31 | 1 | 0 |
| 2.15 Adobe's default keyboard shortcuts, every command | 180 | 17 | 1 | 150 | 12 | 0 | 0 |
| 2.16 Preferences, accessibility, system requirements | 18 | 1 | 5 | 8 | 3 | 1 | 0 |
| 2.17 Account, price, collaboration, learning and the rest | 12 | 2 | 3 | 2 | 4 | 0 | 1 |
| **Total** | **537** | 65 | 39 | 353 | 71 | 7 | 2 |

**The 353 *missing* rows by when they're built**: 1.2.2 3, 1.3 1, 1.4 6, 1.5 75, 1.6 1, 1.7 2, 1.8 22, 1.9 7, waits on the UI rebuild or another row 10, not ranked 226. Release 1.5 (tracks, titles, pictures over the video) holds 75 of the
117 planned ones, and 43 of those are keys in §2.15.

### Against Adobe's own reference

Adobe gives four lists that can be counted. **They are all counted whole**:

| What Adobe states | Count there | Rows here | Verdicts of those rows |
|---|---|---|---|
| Default keyboard shortcuts (K1; seven menus: 103 commands, nine panels: 77) | 180 commands | 180 rows (§2.15) | 180 rows: 17 same, 1 better, 150 missing, 12 left out |
| Export settings reference (EX3) | 46 options | 38 rows; three rows each hold several options (Mastering Display 3, Content Light 2, Metadata 6) | 38 rows: 6 same, 1 better, 10 missing, 21 left out |
| Direct export formats (EX4) | 11 formats | 11 rows | 11 rows: 0 same, 0 better, 3 missing, 8 left out |
| Tools panel (TP) | 10 tools | 10 rows | 10 rows: 1 same, 0 better, 9 missing, 0 left out |
| **The four lists together** | **247 items** | **239 rows (45% of §2)** | 239 rows: 24 same, 2 better, 172 missing, 41 left out |

Lists I read but did not turn into one row per item:

| What Adobe states | Count there | Where here |
|---|---|---|
| What's new (N1) | 48 items in five releases (27.0: 18, 26.5: 10, 26.3: 7, 26.2: 8, 26.0: 5) | named inside the rows of §2.5 to §2.13; I did not map each of the 48 to its own row |
| Speech-to-text languages (CP6) | 18 | one row (§2.8) with the list; the 25 European languages of ours are compared there |
| Default workspaces (WS) | 16, of which Adobe names seven | one row each for Vertical, Learning, Assembly, Captions and Graphics, Review and Production, and one for the whole set (§2.3); the other nine are **unseen** by name |
| Preferences panes (PF1) | 18 | ten rows (§2.16); their options are **unseen** |
| Help index (TOC1) | 816 pages in 79 sections | 41 rows are known by a page title only ("(title)"); VR (14 pages), other Adobe apps (23) and the cloud sections have one row each (§2.17) |
| Caption file formats (CP7) | SCC, MCC, XML, STL, SRT (sidecar); DFXP, SMPTE-TT, EBU-TT (XML types); MOV, DNxHD MXF Op1a, MXF Op1a (embedded) | rows in §2.9 and §2.14 |

### The gaps, ranked

By what a person making a talking-head video feels first, then by what the plan already has. Counts are *missing* rows in the area.

| # | Gap | Missing rows | In the plan | Why this place |
|---|---|---|---|---|
| 1 | Multi-track timeline: ruler, zoom, snapping, tracks, move and trim clips, J and L cuts | 30 in §2.6, the 22 Timeline keys in §2.15 | 1.5, and the UI rebuild Tue 12-22 to Thu 12-24 lays it out | every other row sits on it; plan 1.5 and the UI rebuild |
| 2 | Titles, shapes, images, caption styling | 10 in §2.10, 7 in §2.9 | 1.5 | caption looks lead the gaps in `capcut.md` §1; a talk needs a name and a lower third |
| 3 | Music, volume, fades, mixing, ducking | 15 in §2.11 | 1.8 (music); the rest not ranked | the plan says that if days run short, music and transitions go first (`docs/plan.md`, after the release table) |
| 4 | Effects, transitions, keyframes, transform, crop, speed, masks | 22 in §2.7 | 1.8 (transitions), 1.7 (background removal); the rest not ranked | transitions are planned with music in 1.8 |
| 5 | Export choice and import breadth: HEVC, ProRes, a range, audio only, pictures and audio files, many files | 17 in §2.14, 19 in §2.4 | not ranked | needed once there are many files or clients; not in the plan |
| 6 | Colour: Color mode, grades, scopes, LUTs | 13 in §2.12 | not ranked | not in the plan; no source read here says how many first-week users need it |
| 7 | Correct a word, replace, speaker labels, move words | 8 in §2.8 | 1.2.2, 1.3, 1.4 | the job we lead with (`docs/product.md`); 1.2.2 is ranked 1 in the plan; Premiere's pause and filler faults (§4) |
| 8 | AI assistant and generation | 8 in §2.13 | 1.9 | Adobe's assistant uses credits (AI1); ours would use the person's own key |
| 9 | Projects, bins, markers, labels, metadata, Media Intelligence | 19 in §2.4 | not ranked | needed once there is more than one video |
| 10 | The full keyboard: frame step, J-K-L, markers, tool keys, a shortcut editor | 150 in §2.15 | with each feature | built with each tool, not alone |

### Our side's own checks

Every "same" and "better" row names the code line that shows it (`file:line` at commit `df3f4f7`). Rows that say "unseen", and every
statement about how Premiere behaves, rest on Adobe's pages and users' words, not on running it.

## 7. Sources, and what I could not see

### 7.1 How Premiere was read

- **Adobe's help pages** (`helpx.adobe.com/premiere/desktop/…`) refuse curl, the fetch tool and a scripted browser (an "Access Denied" page from
  Adobe's edge network). I read them with the owner's hubnx.com Chrome window, public pages only, read only, in a new tab of the extension's group;
  nothing was typed, signed in, downloaded to the app or changed. The Wayback Machine, G2 and Capterra also refused the fetch tool.
- **Pictures** are Adobe's own help-page pictures, 20 of them, fetched with a plain download from Adobe's image host (`helpx-prod.scene7.com`),
  and kept in `local/ui-research/premiere/` (`local/ui-research/premiere.md` describes them). Premiere was not installed or run.
- **Price** is from `adobe.com/products/premiere/plans.html`, which the fetch tool could read; the page carries no date.
- **Our side** is `app/src/words.ts`, `key-routing.ts`, `timeline-view.ts`, `cleanup-panel.ts`, `export-view.ts`, `preview-view.ts`,
  `preview/captions.ts`, `export/presets.ts`, `shared/transcript.ts`, `electron/menu.ts`, `electron/project-file.ts` and `README.md`, at commit
  `df3f4f7`. `git diff df3f4f7 HEAD -- app/src app/electron` is empty at HEAD `b277eb1`, so the line numbers hold there too.

### 7.2 Source keys

Each key is an Adobe page unless marked. Page addresses begin `https://helpx.adobe.com/premiere/desktop/`.

| Key | Source | Date on the page |
|---|---|---|
| K1 | `get-started/keyboard-shortcuts/default-keyboard-shortcuts.html` (the list, counted whole) | updated 2026-01-07 |
| K2 | `get-started/set-up-accessibility-features/navigate-premiere-using-the-keyboard.html`; `get-started/keyboard-shortcuts/customize-keyboard-shortcuts.html`; `edit-projects/change-clip-sequence/navigation-controls-in-the-timeline.html` | 2026-03-05 |
| AC1 | `get-started/set-up-accessibility-features/screen-reader-screen-magnifier-and-operating-system-accessibility-support.html` | 2026-01-07 |
| N1 | `whats-new/whats-new.html` (48 items in five releases) | 2026-11-10 |
| WS | `get-started/tour-the-workspace/what-are-workspaces.html` | — |
| TP | `get-started/tour-the-workspace/tools-panel-and-options-panel.html` (10 tools) | 2026-01-07 |
| SM | `get-started/source-and-program-monitor-adjustments/about-source-monitor-and-program-monitor.html` | — |
| PP | `get-started/customize-the-project-panel/customization-options-for-the-project-panel.html` | — |
| TL | `edit-projects/change-clip-sequence/navigate-sequences-in-the-timeline.html` | — |
| EF1 | `add-video-effects/types-of-effects/about-effects-and-effects-panel.html` | — |
| MC1 | `add-video-effects/apply-video-transitions/morph-cut-overview.html` | 2026-01-07 |
| AR1 | `add-video-effects/commonly-used-effects/auto-reframe-overview.html` | 2026-12-02 |
| GT | `add-text-images/stylize-text/about-properties-panel.html` | — |
| TB1 | `edit-projects/edit-video-using-text-based-editing/` › `overview-of-text-based-editing.html`, `edit-transcripts-using-text-based-editing.html`, `detect-and-delete-pauses-in-transcripts.html`, `edit-sequences-using-text-based-editing.html`; `add-text-images/insert-captions/find-and-replace-text-in-transcription.html` | 2026-12-02; Find and Replace 2026-11-24 |
| TB2 | `edit-projects/edit-video-using-text-based-editing/transcribe-video.html` | — |
| TB3 | the import-settings picture (`transcribe-settings.png`) on the same page as TB2 | — |
| CP1 | `add-text-images/insert-captions/create-single-word-captions.html`; `create-styles-for-captions.html` | 2026-08-18 |
| CP2 | `add-text-images/insert-captions/create-captions.html`; `translate-captions.html` | — |
| CP6 | `add-text-images/insert-captions/languages-supported-by-speech-to-text.html` (18 languages) | 2025-08-22 |
| CP7 | `add-text-images/insert-captions/supported-file-formats-for-captions.html` | — |
| AU1 | `add-audio-effects/adjust-volume-and-levels/audio-editing-with-essential-sound-panel.html`; `add-audio-effects/advanced-audio-techniques/about-audio-track-mixer.html` | — |
| AU2 | `add-audio-effects/adjust-volume-and-levels/enhance-audio-overview.html` | 2026-11-10 |
| CM1 | `correct-color/color-mode-fundamentals/color-mode-basics.html`; `work-in-color-mode.html` | 2026-12-02 |
| CM2 | `correct-color/color-mode-fundamentals/color-tools-panel-overview.html` | — |
| AI1 | `premiere-ai-assistant/overview.html` | 2026-11-10 |
| MI1 | `organize-media/file-organization/media-intelligence-and-search-panel.html` | 2026-08-19 |
| EX1 | `render-and-export/export-files/export-video.html`; `quickly-export-a-video-file.html`; `export-videos-for-social-media-channels.html` | 2026-11-26 |
| EX2 | `render-and-export/export-files/export-options-in-premiere.html`; `export-video-and-audio-files.html` | — |
| EX3 | `render-and-export/export-files/overview-of-export-settings.html` (46 options, counted whole) | 2026-08-18 |
| EX4 | `render-and-export/export-files/supported-export-file-formats.html` (11 direct formats) | — |
| TR1 | `get-started/technical-requirements/adobe-premiere-26x-technical-requirements.html` (the Mac pages) | — |
| PF1, TOC1 | the **help index**: the page's navigation held 816 help-page links in 79 sections. A row marked "(title)" is known from that title only. Preferences: 18 panes | — |
| PR1 | `https://www.adobe.com/products/premiere/plans.html` (US prices as shown to the fetch tool) | undated |
| TP1 | `https://www.trustpilot.com/review/adobe.com` (all Adobe products) | read 2026-12-15 |
| PN | the threads linked in §4 | as in §4 |
| EBT | `docs/research/inventory/edit-by-transcript.md:97` | — |
| pic | the 20 pictures, named in `local/ui-research/premiere.md` | — |
| (3p) | a third-party site, not Adobe or the vendor: toolradar for the US$34.49 month-to-month price | — |
| (search) | a search tool's summary of a page I could not open (G2, Capterra, Adobe's cancellation-fee help) | — |

### 7.3 What I could not see or verify

1. **No menu reference exists in Adobe's help.** Menus are described only through K1's commands and the pictures. The **View** and **Help**
   menus and all menu items without a key are **unseen**.
2. **The Source and Program Monitor's button key** (the lettered callouts) was readable in the picture, but their words were not; button
   names come from the icons and K1.
3. **Each effect's own parameters and each Preferences pane's options** are known by title only ("(title)").
4. **Mac keys** for the 180 shortcuts were read, not copied; the table shows Windows keys and the three exceptions I saw.
5. **Eleven export options** (Mastering Display 3, Content Light 2, Metadata 6) are counted, not named.
6. **Reddit** (r/premiere, r/editors) could not be read. **G2 and Capterra** came through search summaries only. **Trustpilot** covers all Adobe
   products, not Premiere alone, so only three Premiere-specific quotes are used.
7. **Premiere's speed and stability** on a given computer is **unseen**: nothing was run. Every "better" about speed rests on our own measures.
8. **Windows system requirements** and Premiere's behaviour offline after sign-in: unseen.
9. **The price page is undated**; the US$34.49 month-to-month price is third-party.
10. **Adobe's forum dates** are relative ("5 months ago"); the months in §4 are my conversion from 2026-12-15.
11. **Verdicts on our side** were checked against the code lines named. A "same" for a key means the key exists in `key-routing.ts`; where
    only a button exists the row says "missing: the key".
12. **"missing: not ranked"** means `docs/plan.md` has no release for it yet and the decision tree due 2026-12-21 hasn't ranked it; the plan's
    own numbers (1.2.2 to 1.9) are named where a row has one.
