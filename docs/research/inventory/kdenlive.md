# Kdenlive (26.12.0), control by control against hubnx Video

Read 2026-12-17. Kdenlive 26.12.0 (manual and source at `v26.12.0`; release notes 25.04 to 26.12), desktop on Linux, Windows and Mac.

Our side is read from the code at commit `23ee14d` (`git -C app rev-parse --short HEAD`); file names without a folder are in `app/src/`, and `electron/` is `app/electron/`. Method and rules follow `resolve.md`, `premiere.md` and `capcut.md` in this folder. The manual at docs.kdenlive.org covers up to 26.12 (its *What's New* page has a 26.12 block and its newest pictures are named `2612`), and its menu reference still says "nine menus" where it lists ten. The pictures and layout notes are in `local/ui-research/kdenlive.md`. Kdenlive is free and open source, so the cost column says only **Free**, or what a thing needs (Python or a model download) or the one system it runs on.

## 1. Conclusion

**What matters for a free full editor.** Kdenlive is the free, open-source editor that already does most of what we mean by a full editor: a multi-track timeline (separate video and audio tracks, three edit modes, selection, razor, spacer, slip and ripple tools, a multicam tool, three-point editing, sequences as nested timelines), **253 video effects and 243 audio effects** counted from the manual's own list (242 and 102 of them on a Mac), keyframes of 13 types with a curve editor, compositions and transitions, a Titler with rich text, subtitle files with ASS styles and layers, a Speech Editor, an audio mixer with recording, proxies, OpenTimelineIO import and export, 50 render presets, SAM2 object masks on the computer and, since 26.12, Auto Duck. It is also **hard** and **unstable** by its users' account: the reviews in §4.2 put crashes and the interface first, and a poster in the KDE Discuss thread of 2026-07-20 calls the Mac build "the most untested platform". A KDE Discuss reply of 2026-05-25 (kept in `free-and-open-editors.md`) says Kdenlive "doesn't want to be yet another CapCut clone".

**Where Kdenlive is thin, and we are already better.** Its speech features are **not in the box**: Python 3, about 2 GB of Whisper dependencies and a 1.4 GB model (or VOSK models of several GB, or about 10 GB for SeamlessM4T translation) before one caption appears, and the GPU route for Whisper works only with an NVIDIA card (CUDA). Ours writes captions in English and 24 other European languages as the video opens, from one download of about 670 MB inside the app. Kdenlive has **no filler-word feature** and no one-press pause cut: "auto cuts silences" (GitLab #247) has been open since 2019 with the most votes of any request; its route is the Speech Editor's *Remove non-speech zones*, **VOSK only**, then a saved playlist. Ours does it in two steps, with every pause shown first. Kdenlive has a vertical layout, a vertical profile and safe areas since 25.12 but **no reframe that follows a person**, and no word-by-word caption look (the manual shows none; ASS tags by hand). Its Mac build asks for macOS 14.4 on Intel (the last Ventura build is 26.08.3), is not notarised (open it by right-click) and has no GPU for effects or playback ("timeline playback uses the CPU"). Ours runs on a Mac from macOS 13, Apple chip or Intel (README).

**The biggest gaps, in the order a person feels them** (details in §6):

1. **A real multi-track timeline**: tracks, ripple, slip and trim tools, snapping, copy and paste, groups, three-point editing, markers, a source monitor (§2.4, §2.5). Plan: 1.5, with trimming itself not ranked.
2. **Titles, effects, transitions, keyframes, transform and speed** (§2.6, §2.11). Plan: titles 1.5, transitions 1.8, the rest not ranked. A KDE Discuss reply of 2026-05-25 says nothing is happening on animated text and templates, which is room for us.
3. **Audio beyond one voice**: mixer, volume and fades, recording, Auto Duck, music (§2.9). Plan: 1.8; deeper is Music's.
4. **Many files in, more formats out**: the bin, proxies by setting, OTIO and subtitle import (SRT, ASS, VTT, SBV), chapters from markers, a render range and queue, HEVC, ProRes and GIF, upload to YouTube (§2.3, §2.7, §2.13). Not ranked.
5. **Colour, masks and keying**: 57 colour effects, LUTs, five scopes, chroma keys, a local SAM2 background removal (§2.10, §2.8). Background removal is 1.7; colour is not ranked.

**What a free open-source rival already gives away that we must match**: the multi-track timeline and its tools; keyframes with easing and a curve editor; a Titler with templates; subtitle styles, layers and four import formats; markers exported as YouTube chapters; proxies; project backups and recovery; OpenTimelineIO; hardware encode presets; an audio mixer with recording and Auto Duck; SAM2 masks on the computer; a Speech Editor that makes a sequence from selected text; editable shortcuts and saved layouts; a vertical layout with safe areas. None costs a cent. Where Kdenlive charges in setup (Python, gigabytes), we should not.

**Rows.** 582 rows in §2 against Kdenlive's controls: 68 *same*, 40 *better*, 399 *missing*, 70 *left out*, 3 *unseen* and 2 *only ours*; §5.1 adds 13 more *only ours* rows with no Kdenlive control to match. 416 of the rows come from Kdenlive's own lists: all ten menus (217 rows; the program's menu file holds 234 actions in 34 menus and submenus), the manual's whole keyboard table (150 rows) and the keys only in the source (2), the whole alphabetical effects list (253 video and 243 audio entries, one row per category) and its 50 render presets (9 rows). Counts by section are in §6. The user-side tables of §4 hold 20 GitLab requests, 14 bugs.kde.org requests and 7 pain themes.

**Not done, or not seen** (§7.3): Kdenlive was not installed or run, so its speed, its stability and the look of the real window are **unseen**; the pictures are the manual's. Reddit returned nothing through search, VideoHelp's pages sit behind a human check, and G2, the Microsoft Store and Capterra gave only search summaries or nothing, so §4.2 rests on AlternativeTo, Trustpilot and KDE Discuss pages that were read, and search summaries marked **(search)**. Each page of *Configure Kdenlive* is named, not counted control by control; the effects are counted by name, not by parameter; keys defined outside `mainwindow_actions.cpp` and `mainwindow.cpp` were not read.

## 2. Every control, a row against ours

Columns: Kdenlive's control · ours today (with `file:line` at commit `23ee14d`) · verdict (*same*; *better* and how; *missing* and when it's built, a `plan.md` release or "not ranked", meaning the tree due 12-21 hasn't placed it; *left out* and why; *unseen* where no source shows Kdenlive's side) · cost (**Free**; **+install** = needs Python or a model download, size given; or a system it runs on only) · source (§7). Where our app has one control and Kdenlive several, each Kdenlive control is its own row. Verdicts are counted by their first word (§6). A row with a second verdict counts under the first.

### 2.1 Window, layouts, welcome screen, projects, settings (pictures `ui-screen_layout`, `ui-workspaces`, `ui-welcome_screen`; UI, WS, WEL, INST)

Kdenlive's window is four parts (UI): the workspace of dockable widgets, the menu bar with the layout list, the toolbars, the status bar. It looks the same on Linux, Windows and Mac. Our window is one screen.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Four parts: **Workspace** (docked widgets), **Menu bar** with the layout list, **Toolbars**, **Status bar** (hints on the left, switches and a zoom slider on the right) | one screen: preview, transcript with the clean-up panel, timeline with Split and Delete piece under it (`words.ts:63-174`) | missing: the UI rebuild of 12-22 lays out a full editor | Free | UI |
| **Workspace layouts** in the menu bar: Logging, Editing, Audio, Effects, Color; Editing switches between horizontal and vertical with the project's profile | one fixed layout | missing: the UI rebuild lays out panels; layouts per job not ranked | Free | WS, UI |
| **Docking system** (KDDockWidgets since 25.12): drag a tab or title bar to move a widget, group widgets as tabs, float them, pin to an edge to auto-hide, resize rows and columns. Layouts made before 25.12 do not load | none | missing: not ranked | Free | WS, WN |
| **Save Layout**, **Load Layout**, **Manage Layouts** (delete, reorder, reset, import and export `.json`); the menu bar shows 4 layouts, Load Layout lists 8; a layout is also stored in each project file | none | missing: not ranked | Free | WS |
| **Show Title Bars** (hide widget title bars to save room) | none | left out: no dock title bars | Free | WS |
| **Welcome screen** (25.12): Open Project, New Project, Open Recent (clearable), New From Profile (three HD 1080p profiles listed), Show on Startup, version; a splash screen that can be dragged (26.12) | **Drop a video here**, **Choose a video**, "Nothing is uploaded. No account." (`words.ts:18-24`) | better: one action to start; no profile to pick | Free | WEL |
| **Project profile**: frame size, frame rate, colour space, interlacing; Kdenlive suggests one from the first clip; 26.12 shows the aspect ratio and orientation of each profile as a picture; a clip that does not match asks to adjust the profile | the clip's own size and rate; 720p to 4K at export (`export-view.ts:34-38`, `export/presets.ts:6`) | better: nothing to choose, nothing to mismatch | Free | PS, WEL, WN |
| **Project folder**, the `.kdenlive` file, relative paths (always, since 26.12), a lock file that warns when a project is open elsewhere (26.12) | no project file to name: the edit is the video's own (`words.ts:17-30`) | left out: a person's edit is its video; the file moves with the video | Free | PS, WN |
| **Autosave** (interval configurable since 25.08), **Open Backup File** (a list of automatic backups), **Revert** to the last save, restoring a previous version of the file from the backup list | saved a second after every change (`electron/project-file.ts:43-59`) | better: nothing to set; a list of past saves is missing, not ranked | Free | PS, MEN, WN |
| **Archive Project** (copies all files the project uses to a folder) | none | left out: a project is a video | Free | MEN |
| **Collaboration**: share the project folder and the `.kdenlive` file (a page of advice, no live editing) | none | left out: Kdenlive has no live team tools either | Free | UI |
| **Undo** and **Redo** (Ctrl+Z, Ctrl+Shift+Z) | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | Free | UI, MEN |
| **Undo History** widget: a list of steps to go back to; **Clear Undo History** (frees memory) | **Undo** and **Redo** only; undo has no limit (`edit/history.ts:2`) | missing: a list of steps, not ranked | Free | UI, WN |
| **Find Action** command bar (Ctrl+Alt+I): fuzzy search of every command | none | missing: a command search, not ranked | Free | UI |
| **Menu bar off** (Ctrl+M) turns into a hamburger button in the toolbar; **Configure Toolbars** (add, move, remove actions in the main, extra and timeline toolbars) | Mac menu bar (`menu.ts:25-47`); no menu bar on Windows and Linux (`menu.ts:26-29`) | missing: a menu bar and a keyboard-shortcut sheet on Windows and Linux; toolbar editing not ranked | Free | UI, CFG |
| **Configure Keyboard Shortcuts** (Ctrl+Alt+,): edit every key, search by name, raise-a-widget keys, keyframe keys; shortcut schemes from the KDE Store | none | missing: a shortcut editor, not ranked | Free | UI, KEY |
| **Color Schemes** and **Application Style** (any KDE or Qt scheme; the Mac and Windows builds ship their own) | light and dark follow the system (`styles.css:14`) | same: light and dark only | Free | UI, CFG |
| **Configure Language** (interface translations) | English only; every label is in one file (`words.ts:1-5`) | missing: not ranked | Free | UI, CFG |
| **Configure Kdenlive**: 12 pages (Misc, Environment, Project Defaults, Playback, Timeline, Tools, Colors and Grid, Capture, Jog Shuttle, Transcode, Plugins, Info) | Settings… ⌘, (`menu.ts:35`, `words.ts:221-245`) | same: a settings place; ours holds updates, counts and help only | Free | CFG |
| **Check for updates** at start (the program compares its own version; the install is by hand) | **Check for updates**, then it downloads and "installs when you quit" (`words.ts:212-216,224-233`, `update-notice.ts`) | better: updates itself | Free | MEN, INST |
| **Help**: Handbook (F1), What's This (Shift+F1), Report Bug (a Bugzilla wizard), Copy Debug Information, Donate, About Kdenlive, About KDE | Help on the Mac: **Send Feedback…**, **Open-source Licenses**, **Source Code on GitHub**; on Windows and Linux the same in Settings (`menu.ts:41-45`, `words.ts:238-243`) | same: feedback, licences and source; no handbook inside the app | Free | MEN |
| **Accessibility**: no chapter in the manual (the contents list none) | the transcript and timeline carry labels and live announcements (`transcript-view.ts:80-83`, `timeline-view.ts:54-55`, `words.ts:75-87`) | better: claimed for ours; Kdenlive's own behaviour unseen | Free | UI |
| **Platforms**: Linux (AppImage, Flatpak; Snap and distro packages), Windows 10 1809+ 64-bit (installer, standalone; MSVC build in 26.08), macOS 14.4+ (26.12; 13 Ventura ends at 26.08.3); the Mac build is not notarised (open by right-click) and the requirements page says Apple silicon in one place and Intel in another | Mac 13+, Apple chip or Intel; Windows 10 and 11; 64-bit Linux, AppImage or .deb (README) | better: Mac 13 and Intel kept; a signed installer | Free | INST, WN |
| **Minimum hardware** (manual): 4 cores and 8 GB for HD, 8 cores and 16 GB for 4K; OpenGL 2.0; "timeline playback uses the CPU" | the speech model is picked for the computer's memory, aimed at 8 GB laptops (`docs/plan.md:175,453`); no figure for Kdenlive's own speed | unseen: neither side measured on one computer | Free | INST |

### 2.2 Menus: all ten, every item (the manual's menu reference and `kdenliveui.rc` at v26.12.0; counted whole)

The manual says "nine menus" and lists ten (File, Edit, View, Media, Sequence, Tool, Monitor, Markers, Settings, Help); since 25.12 the old Project and Timeline menus are the **Media** and **Sequence** menus (WN). The menu file `kdenliveui.rc` also places a few items the manual does not describe (Find, Find Next, Insert at Timecode, Rename); those rows are marked RC. Items that open a flyout are counted with their flyout items; a row that joins items of one verdict with a slash counts once. Our side: on the Mac the app menu, File, Edit, Window and Help (`menu.ts:25-47`); no menu bar on Windows and Linux (`menu.ts:26-29`).

**File menu (14)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| File › New | no project: a video opens its own edit (`words.ts:17-30`) | left out: no project to name | Free | MEN |
| File › Open | **Choose a video** or drop one (`words.ts:18-22`) | same: for one video; Kdenlive opens a `.kdenlive` file | Free | MEN |
| File › Open Recent (up to 10, Clear List) | none | missing: a list of past edits, not ranked | Free | MEN |
| File › Revert | none | missing: not ranked; undo is unlimited | Free | MEN |
| File › Save (Ctrl+S) | saved a second after every change (`electron/project-file.ts:43-59`) | better: nothing to press | Free | MEN |
| File › Save As | none | left out: no project file to name | Free | MEN |
| File › Save Copy | none | left out: no project file to name | Free | MEN |
| File › Archive Project | none | left out: a project is a video | Free | MEN |
| File › Render (Ctrl+Enter) | **Export** button opens one dialog (`words.ts:176-177`, `export-view.ts:115-117`) | better: one dialog with six lines, no queue to manage | Free | MEN |
| File › OpenTimelineIO import (tracks, clips, markers) | none | missing: not ranked (switching from another editor) | Free | MEN |
| File › OpenTimelineIO export | none | left out: one track has nothing to hand over; Final Cut XML not ranked | Free | MEN |
| File › Open Backup File | none | missing: a list of past saves, not ranked | Free | MEN |
| File › Project Settings | none | left out: the clip's own size and rate | Free | MEN |
| File › Quit (Ctrl+Q) | Mac app menu › Quit (`menu.ts:39`) | same: on the Mac | Free | MEN |

**Edit menu (11)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Edit › Undo (Ctrl+Z) | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | Free | MEN |
| Edit › Redo (Ctrl+Shift+Z) | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | Free | MEN |
| Edit › Clear Undo History | none | left out: undo is unlimited and takes no setting | Free | MEN |
| Edit › Cut (Ctrl+X) | none | missing: 1.5 (clips on tracks) | Free | MEN |
| Edit › Copy (Ctrl+C) | none | missing: 1.5 (clips on tracks) | Free | MEN |
| Edit › Paste (Ctrl+V) | none | missing: 1.5 (clips on tracks) | Free | MEN |
| Edit › Add Effects (a flyout of every effect category) | none | missing: 1.8 for transitions; the rest not ranked | Free | MEN |
| Edit › Paste Effects | none | missing: not ranked | Free | MEN |
| Edit › Remove Effects | none | missing: not ranked | Free | MEN |
| Edit › Find (RC only) | **Find in the transcript** (`words.ts:93-104`) | unseen: the manual does not describe it; ours finds words in the transcript | Free | MEN |
| Edit › Find Next (RC only) | **Next** (Enter) and ⌘/Ctrl+G (`key-routing.ts:71,110`) | unseen: the manual does not describe it; ours finds the next word | Free | MEN |

**View menu (29)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| View › Full Screen Mode (Ctrl+Shift+F) | none | missing: not ranked | Free | MEN |
| View › Load Layout | none | missing: the UI rebuild lays out panels | Free | MEN |
| View › Save Layout | none | missing: not ranked | Free | MEN |
| View › Manage Layouts | none | missing: not ranked | Free | MEN |
| View › Show Title Bars | none | left out: no dock title bars | Free | MEN |
| View › Audio Mixer | none | missing: 1.8 (music and volume) | Free | MEN |
| View › Clip Monitor | none | missing: a source viewer needs several clips, 1.5 | Free | MEN |
| View › Clip Properties | none | missing: not ranked | Free | MEN |
| View › Compositions | none | missing: 1.8 for transitions; compositing not ranked | Free | MEN |
| View › Effects/Composition Stack | none | missing: not ranked | Free | MEN |
| View › Effects | none | missing: not ranked | Free | MEN |
| View › Library (watermarks, logos, lower thirds, intros) | none | missing: 1.5 (lower thirds and title templates) | Free | MEN |
| View › Markers | none | missing: not ranked | Free | MEN |
| View › Media Browser | none | missing: many files, not ranked | Free | MEN |
| View › Online Resources (Pixabay, Pexels and other providers) | none | missing: not ranked | Free | MEN |
| View › Project Bin | none | missing: many files, not ranked | Free | MEN |
| View › Project Monitor | **Preview** (`words.ts:293-298`) | same: shows the edit | Free | MEN |
| View › Project Notes | none | left out: no notes in an edit | Free | MEN |
| View › Scopes › Audio Spectrum | none | missing: not ranked | Free | MEN |
| View › Scopes › Histogram | none | missing: not ranked | Free | MEN |
| View › Scopes › RGB Parade | none | missing: not ranked | Free | MEN |
| View › Scopes › Vectorscope | none | missing: not ranked | Free | MEN |
| View › Scopes › Waveform (luma) | none | missing: not ranked | Free | MEN |
| View › Screen Grab (the manual: "has issues and should not be used"; removed in 26.12) | none | missing: recording, after 1.4 (`docs/plan.md`, gap 5) | Free | MEN |
| View › Speech Editor | the transcript: select words, **Delete** cuts them, **Enter** puts them back (`words.ts:63-92`, `key-routing.ts:84-94`) | better: see §2.7 | Free | MEN |
| View › Subtitles | captions are written at open (`words.ts:52`); a misheard word is corrected in 1.2.2 | missing: 1.2.2 (correct a word); a style editor not ranked | Free | MEN |
| View › Time Remapping | none | missing: not ranked | Free | MEN |
| View › Timeline | **Timeline** (`words.ts:163-174`) | same: one track | Free | MEN |
| View › Undo History | **Undo** and **Redo** only | missing: a list of steps, not ranked | Free | MEN |

**Media menu (31)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Media › Add Media › Add Clip or Folder | **Choose a video** or drop one (`words.ts:18-22`) | same: one video; missing: several files, not ranked | Free | MEN |
| Media › Add Media › Add Color Clip | none | missing: not ranked | Free | MEN |
| Media › Add Media › Add Image Sequence (slideshow) | none | missing: not ranked (stills are hubnx Photo's) | Free | MEN |
| Media › Add Media › Add Title Clip | none | missing: 1.5 | Free | MEN |
| Media › Add Media › Add Template Title | none | missing: 1.5 (title templates) | Free | MEN |
| Media › Add Media › Create Animation (opens Glaxnimate) | none | left out: another program | Free | MEN |
| Media › Add Media › Add Sequence | none | missing: sequences, not ranked | Free | MEN |
| Media › Add Media › Generators (Counter, Color Bars, White Noise) | none | left out: test patterns for finishing | Free | MEN |
| Media › Create Folder | none | missing: not ranked | Free | MEN |
| Media › Extract Audio (a 48 kHz WAV into the bin) | none | missing: not ranked (audio-only files are Music's) | Free | MEN |
| Media › Media Jobs › Automatic Scene Split | none | missing: not ranked | Free | MEN |
| Media › Media Jobs › Stabilize | none | missing: not ranked | Free | MEN |
| Media › Media Jobs › Duplicate Clip with Speed Change | none | missing: not ranked | Free | MEN |
| Media › Media Jobs › Configure Clip Jobs (your own scripts) | none | left out: custom scripts per clip | Free | MEN |
| Media › Transcode to Edit Friendly Format | one smooth-playback copy at open, with a progress line (`words.ts:34-35,53`) | better: made at open without asking | Free | MEN |
| Media › Transcode Clips | none | missing: not ranked | Free | MEN |
| Media › Transcode (a flyout of target formats) | none | missing: not ranked | Free | MEN |
| Media › Locate Clip | none | missing: not ranked | Free | MEN |
| Media › Reload Clip | none | left out: one video, read at open | Free | MEN |
| Media › Replace Clip | none | missing: not ranked | Free | MEN |
| Media › Replace Clip In Timeline | none | missing: not ranked | Free | MEN |
| Media › Duplicate Clip (26.08) | none | missing: not ranked | Free | MEN |
| Media › Proxy Clip | one smooth-playback copy at open, with a progress line (`words.ts:34-35,53`) | better: no setting, no yellow badge to read | Free | MEN |
| Media › Clip in Timeline | none | left out: one video | Free | MEN |
| Media › Clip Properties | none | missing: not ranked | Free | MEN |
| Media › Edit Clip (opens an external program) | none | left out: another program | Free | MEN |
| Media › Delete Clip (from the bin) | none | left out: no bin | Free | MEN |
| Media › Adjust Profile to Current Clip | the clip's own size and rate (`export-view.ts:34-38`) | better: nothing to adjust | Free | MEN |
| Media › Remove Unused Media | none | left out: no bin | Free | MEN |
| Media › Insert at Timecode (RC only; multicam by timecode metadata, 26.08) | none | missing: not ranked | Free | MEN |
| Media › Rename (RC only; F2) | none | left out: no bin | Free | MEN |

**Sequence menu (69)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Sequence › Switch to next Sequence (Ctrl+Tab) | none | missing: not ranked | Free | MEN |
| Sequence › Switch to previous Sequence (Ctrl+Shift+Tab) | none | missing: not ranked | Free | MEN |
| Sequence › Selection › Select Clip (+) | none | missing: 1.5 | Free | MEN |
| Sequence › Selection › Add Clip to Selection (Alt++) | none | missing: 1.5 | Free | MEN |
| Sequence › Selection › Deselect Clip (-) | none | missing: 1.5 | Free | MEN |
| Sequence › Selection › Select Transition (Shift++) | none | missing: 1.8 for transitions | Free | MEN |
| Sequence › Selection › Add Transition To Selection (Alt+Shift++) | none | missing: 1.8 | Free | MEN |
| Sequence › Selection › Deselect Transition (Shift+-) | none | missing: 1.8 | Free | MEN |
| Sequence › Selection › Adjust Timeline Zone to Selection (Shift+Z) | none | missing: not ranked | Free | MEN |
| Sequence › Current Item › Edit Duration | none | missing: not ranked | Free | MEN |
| Sequence › Current Item › Resize Item Start (`(`): cut and delete up to the playhead | none | missing: 1.5; ours splits with S then deletes the piece | Free | MEN |
| Sequence › Current Item › Resize Item End (`)`): cut and delete after the playhead | none | missing: 1.5; ours splits with S then deletes the piece | Free | MEN |
| Sequence › Current Item › Grab Current Item (Shift+G; move with arrow keys) | none | missing: 1.5 | Free | MEN |
| Sequence › Current Item › Delete Selected Item (Del) | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same: for delete; Kdenlive leaves a gap, ours closes it | Free | MEN |
| Sequence › Current Clip › Cut Clip (Shift+R) | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same | Free | MEN |
| Sequence › Current Clip › Mix Clips (U) | none | missing: 1.8 (transitions) | Free | MEN |
| Sequence › Current Clip › Change Speed | none | missing: not ranked | Free | MEN |
| Sequence › Current Clip › Restore Audio (split audio and video) | none | missing: 1.5 (separate tracks) | Free | MEN |
| Sequence › Current Clip › Enable Selected Clips / Disable Selected Clips | none | missing: 1.5 | Free | MEN |
| Sequence › Current Clip › Clip in Project Bin | none | left out: no bin | Free | MEN |
| Sequence › Current Clip › Extract Clip (Shift+Del) | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same: ours always closes the gap | Free | MEN |
| Sequence › Current Clip › Save Clip Part to Bin | none | left out: no bin | Free | MEN |
| Sequence › Current Clip › Expand Clip | none | missing: not ranked | Free | MEN |
| Sequence › Current Clip › Replace with Bin Selection | none | missing: not ranked | Free | MEN |
| Sequence › Group Clips (Ctrl+G) | none | missing: 1.5 | Free | MEN |
| Sequence › Ungroup Clips (Ctrl+Shift+G) | none | missing: 1.5 | Free | MEN |
| Sequence › Add Timeline Selection to Library | none | missing: not ranked | Free | MEN |
| Sequence › Create Sequence from Selection | none | missing: not ranked | Free | MEN |
| Sequence › Copy Selection to New Sequence (26.08) | none | missing: not ranked | Free | MEN |
| Sequence › Insertion › Insert Clip Zone in Timeline (V) | none | missing: 1.5 | Free | MEN |
| Sequence › Insertion › Overwrite Clip Zone in Timeline (B) | none | missing: 1.5 | Free | MEN |
| Sequence › Removal › Extract Timeline Zone (Shift+X) | select words then **Delete** cuts that stretch and closes up (`key-routing.ts:84-87`) | same: by words, not by a zone | Free | MEN |
| Sequence › Removal › Lift Timeline Zone (Z) | none | missing: not ranked; ours always closes up | Free | MEN |
| Sequence › Space › Insert Space… | none | missing: 1.5 | Free | MEN |
| Sequence › Space › Remove Space | none | left out: no gaps on one track | Free | MEN |
| Sequence › Space › Remove Space in All Tracks | none | left out: no gaps on one track | Free | MEN |
| Sequence › Current Track › Remove All Spaces After Cursor | none | left out: no gaps on one track | Free | MEN |
| Sequence › Current Track › Remove All Clips After Cursor | none | missing: 1.5 | Free | MEN |
| Sequence › Current Track › Switch Solo Audio Track | none | missing: 1.8 | Free | MEN |
| Sequence › Tracks › Sequence effects (effects on the whole sequence) | none | missing: not ranked | Free | MEN |
| Sequence › Tracks › Insert Track | none | missing: 1.5 | Free | MEN |
| Sequence › Tracks › Delete Track | none | missing: 1.5 | Free | MEN |
| Sequence › Tracks › Switch Target Stream (') | none | missing: not ranked | Free | MEN |
| Sequence › Tracks › Fit All Tracks in View | none | missing: 1.5 | Free | MEN |
| Sequence › Tracks › Select Track / Select All Tracks / Unselect All Tracks | none | missing: 1.5 | Free | MEN |
| Sequence › Tracks › Toggle Track Disabled (Shift+H) / Toggle All Tracks Disabled (Ctrl+Shift+H) | none | missing: 1.5 | Free | MEN |
| Sequence › Tracks › Toggle Track Lock (Shift+L) / Toggle All Tracks Lock (Ctrl+Shift+L) | none | missing: 1.5 | Free | MEN |
| Sequence › Tracks › Toggle Track Active (A) / Toggle All Tracks Active (Shift+A) / Switch All Tracks Active (Alt+Shift+A) | none | missing: 1.5 | Free | MEN |
| Sequence › Tracks › Toggle Track Target (Shift+T) / Restore Current Clip Target Tracks | none | missing: 1.5 | Free | MEN |
| Sequence › Subtitles › Edit Subtitle Tool (opens the subtitle track) | captions are written at open; shown on the preview (`words.ts:52`, `preview/captions.ts`) | same: captions over the picture; no track to open | Free | MEN |
| Sequence › Subtitles › Add Subtitle (Shift+S) | none | missing: 1.2.2 (correct a word); a new caption by hand not ranked | Free | MEN |
| Sequence › Subtitles › Disable Subtitle | **Captions: None** at export (`words.ts:183`) | same | Free | MEN |
| Sequence › Subtitles › Lock Subtitle | none | left out: no subtitle track to lock | Free | MEN |
| Sequence › Subtitles › Manage Subtitles (files, layers, styles) | none | missing: not ranked | Free | MEN |
| Sequence › Subtitles › Import Subtitle File (SRT, ASS, VTT, SBV) | none | missing: import an .srt, not ranked | Free | MEN |
| Sequence › Subtitles › Export Subtitle File (SRT, ASS) | **Captions: As a file (.srt)** at export (`words.ts:183`, `export-view.ts:202-206`) | same: .srt; no .ass | Free | MEN |
| Sequence › Subtitles › Speech Recognition… | captions are written at open (`words.ts:51-52`) | better: see §2.7 | Free | MEN |
| Sequence › Timeline Preview › Start Preview Render (Shift+Enter) | one smooth-playback copy at open, with a progress line (`words.ts:34-35,53`) | same: the idea; ours is automatic | Free | MEN |
| Sequence › Timeline Preview › Stop Preview Render | none | left out: nothing to stop | Free | MEN |
| Sequence › Timeline Preview › Add Preview Zone | none | left out: no render zones | Free | MEN |
| Sequence › Timeline Preview › Remove Preview Zone / Remove All Preview Zones | none | left out: no render zones | Free | MEN |
| Sequence › Disable Timeline Effects | none | missing: not ranked | Free | MEN |
| Sequence › Show Video Thumbnails | none | missing: not ranked | Free | MEN |
| Sequence › Show Audio Thumbnails | the sound drawn across the timeline, silences hatched (`timeline-view.ts:99-134`) | same: the sound is always drawn | Free | MEN |
| Sequence › Show Markers Comments | none | missing: not ranked | Free | MEN |
| Sequence › Snap | none | missing: 1.5 | Free | MEN |
| Sequence › Zoom In (Ctrl++) | none | missing: 1.5 | Free | MEN |
| Sequence › Zoom Out (Ctrl+-) | none | missing: 1.5 | Free | MEN |
| Sequence › Fit Zoom to Project | the timeline always fits the width (`timeline-view.ts:97-98`) | same: the only zoom | Free | MEN |

**Tool menu (9)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Tool › Normal Mode (clips only where there is room) | none | missing: 1.5 | Free | MEN |
| Tool › Overwrite Mode | none | missing: 1.5 | Free | MEN |
| Tool › Insert Mode | none | missing: 1.5 | Free | MEN |
| Tool › Selection Tool (S) | click moves the playhead (`timeline-view.ts:195-201`); S is Split | missing: selecting a clip by pointer, 1.5; our S is Split, Kdenlive's is Select | Free | MEN |
| Tool › Razor Tool (X) | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same: at the playhead, not by clicking the clip | Free | MEN |
| Tool › Spacer Tool (M) | none | left out: no gaps on one track | Free | MEN |
| Tool › Slip Tool | none | missing: not ranked (trimming itself not ranked) | Free | MEN |
| Tool › Ripple Tool | none | missing: not ranked (trimming itself not ranked) | Free | MEN |
| Tool › Multicam Tool (cut between cameras while playing) | none | missing: not ranked | Free | MEN |

**Monitor menu (20)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Monitor › Switch Monitor (T) | none | missing: one preview shows the edit; a source viewer needs 1.5 | Free | MEN |
| Monitor › Focus Timecode (=) | none | missing: not ranked | Free | MEN |
| Monitor › Play (Space) | **Play** / **Pause**, Space (`words.ts:296-297`, `key-routing.ts:139`) | same | Free | MEN |
| Monitor › Play Zone (Ctrl+Space) | none | missing: not ranked | Free | MEN |
| Monitor › Play Zone From Cursor | none | missing: not ranked | Free | MEN |
| Monitor › Loop Zone (Ctrl+Shift+Space) | none | missing: not ranked | Free | MEN |
| Monitor › Loop Selected Clip | none | missing: not ranked | Free | MEN |
| Monitor › Go To › Start / Previous Marker / Previous Snap Point / Zone Start / Clip Start | none | missing: not ranked | Free | MEN |
| Monitor › Go To › Clip End / Zone End / Next Snap Point / Next Marker / End | none | missing: not ranked | Free | MEN |
| Monitor › Seek › Rewind (J) / Rewind 1 Frame / Rewind 1 Second | none | missing: not ranked | Free | MEN |
| Monitor › Seek › Forward 1 Second / Forward 1 Frame / Forward (L; again for 1.5x, 2x, 3x, 5.5x, 10x) | none | missing: not ranked | Free | MEN |
| Monitor › Set Zone In (I) | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | Free | MEN |
| Monitor › Set Zone Out (O) | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | Free | MEN |
| Monitor › Insert Zone in Project Bin (Ctrl+I) | none | left out: no bin | Free | MEN |
| Monitor › Switch Monitor Fullscreen (F11) | none | missing: not ranked | Free | MEN |
| Monitor › Multitrack View (F12) | none | missing: 1.5 | Free | MEN |
| Monitor › Zoom In / Zoom Out / Zoom Reset (monitor) | none | missing: not ranked | Free | MEN |
| Monitor › Current Monitor Overlay › Overlay, Timecode, Frames per second, Markers, Audio Thumbnails, Clip Jobs | none | missing: not ranked | Free | MEN |
| Monitor › Preview Resolution › Full, 1:2, 1:4, 1:8, 1:16 (and 1080p, 25.12) | one smooth-playback copy at open, with a progress line (`words.ts:34-35,53`) | better: no setting | Free | MEN |
| Monitor › Monitor Config › Interlaced, Progressive, Interpolation, Real-time (drop frames), Audio Scrub, Mute | none | missing: not ranked | Free | MEN |

**Markers menu (13)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Markers › Add Marker Quickly (Num+*) | none | missing: not ranked | Free | MEN, RC |
| Markers › Add Marker (to the clip) | none | missing: not ranked | Free | MEN, RC |
| Markers › Add Markers by Category (10 colours, Num+0 to 9) | none | missing: not ranked | Free | MEN, RC |
| Markers › Edit Marker… | none | missing: not ranked | Free | MEN, RC |
| Markers › Delete Marker | none | missing: not ranked | Free | MEN, RC |
| Markers › Delete All Markers | none | missing: not ranked | Free | MEN, RC |
| Markers › Add/Remove Timeline Marker (G; with a duration since 25.12) | none | missing: not ranked | Free | MEN, RC |
| Markers › Edit Timeline Marker… | none | missing: not ranked | Free | MEN, RC |
| Markers › Delete Timeline Marker | none | missing: not ranked | Free | MEN, RC |
| Markers › Delete All Timeline Markers | none | missing: not ranked | Free | MEN, RC |
| Markers › Lock Timeline Markers | none | missing: not ranked | Free | MEN, RC |
| Markers › Search Marker | none | missing: not ranked | Free | MEN, RC |
| Markers › Export Markers… (YouTube chapters, 22.12) | none | missing: chapters for a YouTube description, not ranked | Free | MEN, RC |

**Settings menu (13)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Settings › Manage Cached Data | none | left out: no cache to manage | Free | MEN |
| Settings › Run Config Wizard | none | left out: nothing to configure | Free | MEN |
| Settings › Reset Configuration | none | left out: nothing to reset | Free | MEN |
| Settings › Color Schemes | light and dark follow the system (`styles.css:14`) | same: light and dark only | Free | MEN |
| Settings › Application Style | none | left out: the look is the app's own | Free | MEN |
| Settings › Show Menubar (Ctrl+M) | none | missing: not ranked | Free | MEN |
| Settings › Toolbars Shown | none | missing: not ranked | Free | MEN |
| Settings › Show Status bar | none | left out: no status bar | Free | MEN |
| Settings › Configure Language… | none | missing: not ranked | Free | MEN |
| Settings › Configure Keyboard Shortcuts… | none | missing: a shortcut editor, not ranked | Free | MEN |
| Settings › Configure Toolbars… | none | missing: not ranked | Free | MEN |
| Settings › Configure Notifications… | none | left out: the app says what it does in its own window | Free | MEN |
| Settings › Configure Kdenlive… (on the Mac: Preferences) | Settings… ⌘, (`menu.ts:35`, `words.ts:221-245`) | same: a settings place | Free | MEN |

**Help menu (8)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Help › Kdenlive Handbook (F1) | none | missing: in-app first-run help is the target; no handbook | Free | MEN |
| Help › What's This? (Shift+F1) | none | left out: labels say what they do | Free | MEN |
| Help › Find Action (Ctrl+Alt+I) | none | missing: not ranked | Free | MEN |
| Help › Copy Debug Information | **Send a problem report**, with the log previewed (`words.ts:259-286`) | better: one press, the words shown first | Free | MEN |
| Help › Report Bug (Bugzilla wizard) | **Send feedback** and **Send a problem report** (`words.ts:259-286`, `menu.ts:42`) | same | Free | MEN |
| Help › Donate | none | left out: nothing to donate to | Free | MEN |
| Help › About Kdenlive | Mac app menu › About (`menu.ts:32`) | same: on the Mac | Free | MEN |
| Help › About KDE | none | left out | Free | MEN |

### 2.3 Project Bin, import, clip properties, library, proxies, project settings (pictures `project_bin_layout`; BIN, CP, LIB, PRX, PS)

Kdenlive keeps every asset in a **Project Bin** and the timeline uses them. Ours is one video at a time, so most of this is *missing: many files* until 1.5.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Project Bin**: tree or icon view, scaling slider, sort by name, date, duration, rating, size, type; columns for Date, Description, Rating and (26.12) FPS; thumbnail preview that scrubs on hover | none: one video, opened by **Choose a video** or a drop (`words.ts:18-22`) | missing: many files, not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Folders** (virtual, nested; double-click an empty folder row to add clips, 26.12), **multiple bins** (a folder shown as its own bin), a **Sequences** folder | none | missing: not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Tags** (colours, editable), **ratings**, **filters** by tag, rating, type and "used in the timeline"; **search** by name | none | missing: not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Add Clip**: video, audio, images, image sequences (WebP since 26.08), animations, color clips, title clips, playlists, `.mlt`; "anything FFmpeg reads" | one video; "Try an MP4 or MOV file" (`words.ts:26-29`) | missing: pictures, audio files and many files, not ranked; phone and camera formats are re-made at open (`words.ts:36`) | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Drag in** from the file manager; a drop over a tab opens the Project Bin (26.12); open a media file from the command line (26.08) | drop a video on the window (`words.ts:18`) | same: for one video | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Placeholder** in an empty bin that explains how to import (25.12) | **Drop a video here** (`words.ts:18`) | same | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Clip Properties** widget: File Info (streams, codec, size), Properties (editable: aspect, field order, colour space, full range, force frame rate and more), Audio Properties (enable or rename each audio stream and channel), Sequence Properties (timecode offset); MKV subtitle streams counted (26.08) | none | missing: not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Multiple audio streams** per clip, each its own audio track on the timeline | the first audio stream (`words.ts:34`) | missing: not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Proxy clips**: switched on per project, a profile (size, codec), a minimum clip size, yellow badge in the bin, camcorder proxy files (24.05); preview using proxies; recreate missing proxies | one smooth-playback copy at open, with a progress line (`words.ts:34-35,53`) | same: the idea; ours has no setting and no badge, and it is made for every video | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Project Settings** tabs: Settings (folder, profile, tracks, audio channels, thumbnails, preview codec), Cache Data, Metadata, Project Files, Proxy | none | left out: nothing to set for one video | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Library**: a folder of reusable clip sets and `.mlt` snippets shared across projects (watermarks, logos, lower thirds, intros); expand a library clip on the timeline | none | missing: 1.5 (lower thirds and title templates) | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Project Notes**: timecoded notes saved with the project, with search (25.04) and a Add Project Note action | none | left out: no notes in an edit | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Media Browser**: browse the disk, preview, drag onto the timeline as well as the bin | none | missing: many files, not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Online Resources**: search Pexels, Pixabay, Freesound, the Internet Archive and others from the bin | none | missing: not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Capture**: Blackmagic DeckLink capture, audio recording to a track; the screen-grab widget was removed in 26.12 | none | missing: recording, after 1.4 (`docs/plan.md`, gap 5) | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Missing-clip dialog** when a project opens: search by folder, use placeholders, recreate proxies | none | left out: the video is the project | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Detect scene changes** and cut the clip into sub-clips or markers | none | missing: not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |
| **Stabilize** a clip (a media job) | none | missing: not ranked | Free | BIN, CP, LIB, PRX, PS, MEN |

### 2.4 Clip Monitor, Project Monitor, overlays, direct control, scopes (pictures `ui-monitor_elements`; MON)

Two monitors: the **Clip Monitor** plays the clip selected in the bin, the **Project Monitor** plays the timeline. Ours is one **Preview** of the edit.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Project Monitor**: plays the timeline from the playhead; ruler with position caret, timecode field (type a time), play and zone buttons, audio level meter, hamburger menu | **Preview**, **Play** / **Pause**, **Position in the video** slider (`words.ts:293-298`) | same: play, pause, position; a typed timecode is missing, not ranked | Free | MON, UI, WN, MEN |
| **Clip Monitor**: the clip as it is, with a video-stream and audio-stream grabber (drag only one part to the timeline), a zone bar, a list of recent clips, an audio minimap | none | missing: 1.5 (several clips) | Free | MON, UI, WN, MEN |
| **Zones**: set In (I) and Out (O) in either monitor; Insert Zone in Project Bin (Ctrl+I); play, loop, play from the cursor | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | Free | MON, UI, WN, MEN |
| Click, wheel, drag and Shift+move scrub the picture; Ctrl+wheel zooms; double-click is full screen (F11) | click the timeline to seek (`timeline-view.ts:195-201`) | missing: scrubbing in the preview, not ranked | Free | MON, UI, WN, MEN |
| **Monitor display toolbar** (hover the top right): full screen, **overlay** patterns (safe areas, **vertical safe area** since 25.12, grid, guides), zoom, add and remove marker, move the toolbar | none; the 9:16 frame can be dragged on the picture (`words.ts:122-123`, `shorts/frame-drag.ts`) | missing: safe-area overlays for shorts, not ranked | Free | MON, UI, WN, MEN |
| **Direct control**: effects with X, Y, width, height, opacity, rotation are changed by handles in the monitor (Shift keeps the aspect, Ctrl resizes from the centre); a grid to snap to; keyframe buttons; auto keyframes | drag the 9:16 frame on the picture (`words.ts:122-123`) | missing: a transform by handles, not ranked | Free | MON, UI, WN, MEN |
| **Hamburger menu**: volume, go to marker, force monitor size (100%, 50%, free), background colour, extract zone, set current image as thumbnail, audio scrubbing, show audio levels, source timecode | none | missing: not ranked | Free | MON, UI, WN, MEN |
| **Checkerboard** background in the clip monitor (25.08); **monitor mirroring** to a second screen (26.04); mouse hides after 2 seconds in full screen | none | missing: not ranked | Free | MON, UI, WN, MEN |
| **External monitor** through a Blackmagic DeckLink card; monitors as separate windows | none | left out: a finishing monitor feed | Free | MON, UI, WN, MEN |
| **Extract Frame** (to a file, to the project, to the clipboard; alpha kept since 26.12) | none | missing: a still frame, not ranked (a YouTube thumbnail would use it) | Free | MON, UI, WN, MEN |
| **Multitrack View** (F12): all video tracks in a split screen; the **Multicam Tool** cuts between them while playing (no 9-frame limit since 26.12) | none | missing: not ranked | Free | MON, UI, WN, MEN |
| **Preview Resolution** (full to 1:16) and **Render at preview resolution** for a quick test | one smooth-playback copy at open, with a progress line (`words.ts:34-35,53`) | better: no setting | Free | MON, UI, WN, MEN |
| **Scopes** (View menu): Audio Spectrum, Histogram, RGB Parade, Vectorscope (and Advanced), Waveform; most also as effects (Utility) | none | missing: not ranked | Free | MON, UI, WN, MEN |

### 2.5 Timeline: tracks, ruler, tools, edit modes, trimming, sequences, markers (picture `kdenlive_timeline`; TL, ED, SEQ, GRP, MRK)

The timeline has four areas: tracks, the ruler, the timeline toolbar and the track headers. Each track is video or audio; an AV clip splits into a video part and an audio part. Ours is one track of pieces.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Tracks**: any number of video (V1…) and audio (A1…) tracks, set at New and changed later; insert, delete, reorder (26.08), fit all in view; tracks are created when a clip needs them (26.08, 26.12) | one track of pieces (`timeline-view.ts:288-289`) | missing: 1.5 | Free | TL, WN |
| **Track header**: name, V or A badge, lock, mute (audio), hide (video), track effects on or off, height, collapse; Shift+drag resizes all of one type | none | missing: 1.5 | Free | TL |
| **Timeline ruler**: timecode (hh:mm:ss:ff or frames), the timeline zone, preview-render zones (red, yellow, green), markers above; right-click: set zone, add subtitle, add note | none: the playhead only | missing: 1.5 | Free | TL, MRK |
| **Zoom**: Ctrl+wheel, zoom bars, fit project, zoom on the playhead or on the mouse (26.04), audio waveform zoom (25.04), thumbnails: in-frame, in and out, all, none | the timeline always fits the width (`timeline-view.ts:97-98`) | missing: zoom, 1.5 | Free | TL, WN |
| **Playhead**: click the ruler; Alt+drag snaps to edit points (26.08); a fixed centred playhead (26.04); return to start on stop (26.08); P puts it at the mouse | click the timeline to move the playhead (`timeline-view.ts:195-201`) | same: click to move | Free | TL, WN |
| **Snap** to clips, markers, zone ends; Alt+arrows go to the next snap point | none | missing: 1.5 | Free | TL, KEY |
| **Waveforms** on audio clips; a clip-name and effect-name overlay that can be hidden (25.12); a colour per clip type (26.08) | the sound drawn across the timeline, silences hatched (`timeline-view.ts:99-134`) | same: the sound across the strip; ours also hatches proposed silences | Free | TL, WN |
| **Cut** a clip: Razor tool (X) by click, Cut Clip (Shift+R) at the playhead, Cut All Clips (Ctrl+Shift+R); the razor works inside a mix (26.12) | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same: at the playhead | Free | ED, KEY |
| **Delete** and **Extract Clip** (Shift+Del, closes the gap); **Lift** and **Extract** a zone | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same: ours closes the gap | Free | ED, KEY |
| **Selection tool**: click, Shift+click, rubber band; Alt+move moves audio or video apart; Shift+resize trims one part; select all clips in a track (26.12) | click moves the playhead; Delete piece takes the one under it (`timeline-view.ts:259-272`) | missing: selecting clips by pointer, 1.5 | Free | ED, WN |
| **Move** a clip: drag, Grab Current Item (Shift+G) with the arrow keys, Spacer tool (M) moves everything after | none | missing: 1.5 | Free | ED, KEY |
| **Edit modes**: Normal, Overwrite, Insert; the **use timeline zone in edit** switch | none | missing: 1.5 | Free | ED |
| **3-point editing**: source In and Out in the Clip Monitor, target tracks (A, Shift+T, Ctrl+1 to 9), Insert (V), Overwrite (B) | none | missing: 1.5 | Free | ED, KEY |
| **Trim**: drag an edge, `(` and `)` cut to the playhead, **Ripple tool**, **Ripple Trim to Playhead**, **Slip tool** (many clips at once with Shift), resize several clips at once (24.12), Edit Duration with ripple (25.04) | split, then delete a piece (`timeline-view.ts:256-272`) | missing: trimming, not ranked; slip, slide, roll in Kdenlive: slip and ripple yes, roll and slide no (the manual lists none) | Free | TL, WN |
| **Speed**: Ctrl+drag, Change Speed dialog, many clips at once (26.04), **Time Remap** (keyframed speed ramp; easing per keyframe, 26.12), reverse | none | missing: not ranked | Free | ED, WN |
| **Mix** (same-track transition between two clips, U), **composition** (between tracks), Dissolve default (26.12), automatic length (26.04) | none | missing: 1.8 for transitions | Free | TL, WN |
| **Group** (Ctrl+G), edit a group (Ctrl+click), cut and apply effects on a group; **Disable clip** | none | missing: 1.5 | Free | GRP |
| **Timeline preview rendering**: render zones in the background so the preview plays smoothly; its own codec and profiles | one smooth-playback copy at open, with a progress line (`words.ts:34-35,53`) | same: the idea; ours has no zones to mark | Free | TL |
| **Keyframes on clips**: double-click to add, drag off the clip to remove, move with arrows | punch-ins are blocks you drag shorter (`timeline-view.ts:218-235`) | missing: keyframes, not ranked; our punch-ins are the one animated thing | Free | TL |
| **Sequences** (nested timelines, 23.04): tabs, copy a sequence between projects, timecode offset per sequence (25.08) | none | missing: not ranked | Free | SEQ, WN |
| **Markers** and **timeline markers** (formerly guides): categories (10 colours), a duration (25.12), moved with the mouse (26.12), listed in a widget, exported as chapters | none | missing: not ranked | Free | MRK, WN |
| **Identify gaps** and add markers at gaps (26.08); remove space between clips | none | left out: no gaps on one track | Free | MRK, WN |
| **Status bar** switches: track compositing, split audio and video, thumbnails, markers, snap, fit zoom | none | left out: no status bar | Free | UI |
| **Timeline selection band** and punch-in strip | punch-ins as blocks along the top of the timeline (`timeline-view.ts:48-50,150-162`) | only ours | Free | code |

### 2.6 Effects, compositions and transitions (picture `kdenlive2412_effects_tab`; EF, EL, CMP, TRN)

Effects come from frei0r and avfilter ("Kdenlive does not have built-in effects or filters of its own", EF) and MLT. They go on a clip in the timeline, on a clip in the bin (all its uses), on a track, or on the master. The manual's alphabetical list (EL) is counted whole below: **253 video** and **243 audio** entries with the operating systems each runs on.

**Effect system**

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Effects widget**: search (Ctrl+F), eight icons (all, video, audio, custom, favourites, download from the KDE Store, reviewed only, 10-bit only) and a description toggle | none | missing: not ranked | Free | EF, WN |
| **Effect/Composition Stack**: save the stack as a custom effect, compare effect (split preview), effects on or off, hide keyframes; per effect: expand (Shift+click all), disable, presets, save, open the docs, move up or down, delete | none | missing: not ranked | Free | EF, WN |
| **Where to apply**: timeline clip, bin clip, track, master (**On Master** has 6 audio-visual effects), **effect zones** on tracks and the timeline | none | missing: not ranked | Free | EF, WN |
| **Favourite effects**, **custom effects**, effects downloadable from the KDE Store | none | missing: not ranked | Free | EF, WN |
| **Built-in effects** (off by default; Transform and Flip on video, Volume on audio, added to every clip) | none | missing: not ranked | Free | EF, WN |
| **Keyframes**: Linear, Discrete, Smooth, ten easings (24.02), curve editor for position, size, opacity, rotation (24.08, "alpha"), automatic keyframes while playing, copy and paste, import and export through the clipboard, keyframe shortcuts, a dopesheet is planned (GitLab #2049) | none | missing: keyframes, not ranked | Free | EF, WN |
| **Math in value fields** (26.04): `+ - * / ( )` and `%x %y %w %h` references; timecode offsets in fields | none | left out: a fine control for effect fields | Free | EF, WN |
| **10-bit pipeline** (25.12): effects and compositions that keep 10-bit are marked and can be filtered | HDR phone video is tone-mapped to SDR once, at open (`electron/ffmpeg-jobs.ts:89-95`) | missing: not ranked | Free | EF, WN |

**Video effects by category (the manual's alphabetical list, 253 entries counted)**

| Category and its effects | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Color and Image correction** (57; Mac 57, Windows 57, Linux 55): 3-Point Balance, Apply LUT, Bezier Curves, Brightness, Bw0r, CMYK Adjust, Channel Extractor BLUE / GREEN / RED, Chroma Hold, Chroma Keep, Color Balance, Color Channel Mixer, Color Contrast, Color Correct, Color Hold, Color Levels, Color Overlay, Color Temperature, Colorize, Contrast, Curves (avfilter), Curves (frei0r), Equaliz0r, Exposure, FFT-based FIR, … (all 57 in EL) | none; phone HDR is tone-mapped to SDR at open (`electron/ffmpeg-jobs.ts:89-95`) | missing: colour, not ranked | Free | EL |
| **Stylize** (36; Mac 36, Windows 36, Linux 36): 3-Level Threshold, Binarize, Binarize Dynamically, Burning TV, Cartoon, Charcoal, Chroma Shift, Color Distance, Color Effect, Edge Detection, Edge Glow, Emboss, Glow, Heatmap0r, Kirsch, Light Graffiti, NDVI Filter, Old Film Simulator, Photosensitivity Filter, Pixelize (advanced), Pixels0rt, Posterize, Posterize (ELBG), Prewitt, … (all 36 in EL) | none | missing: not ranked | Free | EL |
| **Transform, Distort, and Perspective** (27; Mac 26, Windows 27, Linux 27): 3-way Rotate, 3D Perspective, Corners, Crop by Padding, Crop, Scale and Tilt, Defish, Distort, Edge Crop, Elastic Scale, Fill Borders, Flip Horizontally, Flip Vertically, Flippo, Lens Correction (avfilter), Lens Correction (frei0r), Letter-boxing, Mirror, Nosync0r (Broken TV), Pillar Echo, Position and Zoom, Scroll, Shear, Transform, Transpose, … (all 27 in EL) | none; punch-ins and the 9:16 frame are the only transforms (`words.ts:112-124,144-151`) | missing: transform, crop, flip not ranked; ours has two zooms | Free | EL |
| **Alpha, Mask, and Keying** (24; Mac 24, Windows 24, Linux 23): Alpha Gradient, Alpha Operations, Alpha Shapes, Alpha Shapes (Mask), Alpha Strobing, Bluescreen0r, Chroma Key: Advanced, Chroma Key: Basic, Despill, HSV Keying, Key Spill Mop Up, Lumakey, Mask Apply, Motion Tracker, Obscure, Premultiply or Unpremultiply, Rectangular Alpha Mask, Rotoscoping, Rotoscoping (Mask), Secondary Color Correction Area Selection (Mask), Shape Alpha, Spill Suppress, Spot Remover, Transparency, … (all 24 in EL) | none | missing: background removal 1.7; keying and masks not ranked | Free | EL |
| **Generate** (14; Mac 14, Windows 14, Linux 14): Cairogradient, Draw Box, Draw Grid, Drop Shadow, Dynamic Text, FlareFX, GPS Graphic, GPS Text, Scanline0r, Shadert0y, Timer, Video Grid, Vignette, Vignette Effect | none | missing: 1.5 for titles and lower thirds (Dynamic Text, Timer, GPS Text); the rest not ranked | Free | EL |
| **Image Adjustment** (14; Mac 14, Windows 14, Linux 14): Color Matrix, Color Space, Deband, Dilation, EPX Scaler, Erosion, HQ*X Interpolator, Interlace Field Order, Interleave - Deinterleave, Kernel Deinterlacer, Phase, Set Range, Super2xSaI, XBR Interpolator | none; the app reads interlaced and odd pixel shapes itself (`export-view.ts:32-35`) | missing: not ranked | Free | EL |
| **Motion** (13; Mac 13, Windows 13, Linux 13): Baltan, Camera Shake, Fade In, Fade Out, Freeze, Gate Weave, Glitching (rows and color), Harris Shutter Effect, Lag Fun, Motion Extraction, Nervous, Shake0scillate, Vertigo | none; Fade In and Fade Out are here | missing: fades, 1.8 with music and transitions | Free | EL |
| **Grain and Noise** (12; Mac 12, Windows 12, Linux 12): 3D FFT Denoiser, Chroma Noise Reduction, Dither, Dust, Film Grain, Gradfun, HQ 3D Denoiser, HQ 3D Denoiser (avfilter), Median, Scratch Lines, Video Noise Generator, Wavelet Denoiser | none | missing: not ranked | Free | EL |
| **Utility** (12; Mac 10, Windows 12, Linux 12): CIE Scope, Data Scope, Histogram, Nikon D90 Stairstepping Fix, Oscilloscope (advanced), Oscilloscope (simple), RGB Parade, Timeout Indicator, Vectorscope, Vectorscope (advanced), Video Values, Video Waveform Monitor | none | missing: not ranked | Free | EL |
| **Blur and Sharpen** (11; Mac 11, Windows 11, Linux 11): Average Blur, Bilateral, BoxBlur, Contrast Adaptive Sharpen (CAS), Directional Blur (Dblur), Gaussian Blur, Planes Blur, Shape Adaptive Blur, Sharp/Unsharp, Smartblur, Square Blur | none | missing: not ranked | Free | EL |
| **Deprecated** (9; Mac 9, Windows 9, Linux 9): Blur, Box Blur, Grain, K-Means Clustering, Medians, Sharpen, dct_denoiser, delogo, rgbnoise | none | left out: Kdenlive marks them old | Free | EL |
| **VR360 and 3D** (9; Mac 1, Windows 1, Linux 1): Stereoscopic 3D, VR360 Cap Top and Bottom, VR360 Equirectangular Mask, VR360 Equirectangular to Rectilinear, VR360 Equirectangular to Stereo, VR360 Rectilinear to Equirectangular, VR360 Stabilize, VR360 Transform, VR360 Wrap | none | left out: a specialist format | Free | EL |
| **Misc** (8; Mac 8, Windows 8, Linux 3): Alphaextract, Backgroundkey, Glitching (rows only), Hue Saturation Intensity, Kaleidoscope, Legacy ffmpeg deinterlacer deprecated, Scharr, Xine Deinterlacer | none | missing: not ranked | Free | EL |
| **On Master** (6; Mac 6, Windows 6, Linux 6): Audio Level Visualization Filter, Audio Spectrum Filter, Audio Wave, Audio Waveform Filter, Dance, Light Show | none | left out: audio-visual toys for the whole project | Free | EL |
| **Typewriter** (1; Mac 1, Windows 1, Linux 1): Typewriter | none | missing: not ranked | Free | EL |

**Audio effects by category (the manual's alphabetical list, 243 entries counted)**

| Category and its effects | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **SWH plugins** (104; Mac 0, Windows 0, Linux 104): 4 x 4 pole allpass, AM pitchshifter, Aliasing, Allpass delay line, cubic spline interpolation, Allpass delay line, linear interpolation, Allpass delay line, noninterpolating, Artificial latency, Audio Divider (Suboctave Generator), Auto phaser, Barry’s Satan Maximiser, Bode frequency shifter, Bode frequency shifter (CV), Chebyshev distortion, Comb Filter, … (all 104 in EL) | none | left out: LADSPA plugins from the distribution; 104 are Linux only | Free, on Linux | EL |
| **Audio** (29; Mac 25, Windows 26, Linux 17): Adecorrelate, Adenorm, Adrc, Adynamicequalizer, Adynamicsmooth, Aexciter, Afreqshift, Afwtdn, Alatency, Aphaseshift, Apsyclip, Arndn, Aspectralstats, Asr, … (all 29 in EL) | **Clean voice** is one switch (`words.ts:143`, `cleanup-panel.ts:27`); Arndn (a neural noise filter) is in this list | better: one switch, no filter to choose; quality against Arndn unseen | Free | EL |
| **CMT Plugins** (28; Mac 27, Windows 27, Linux 0): Ambisonic Decoder, Ambisonic Encoder, Ambisonic Rotation, Amplifier (Mono), Amplifier (Stereo), Amplitude Modulator, Canyon Delay, Echo Delay Line, FMH-Format to B-Format (Discard RSTUV Channels), FMH-Format to V-Format, Feedback Delay Line, Freeverb (Version 3), Granular Scattering Processor, High Pass Filter (One Pole), … (all 28 in EL) | none | left out: LADSPA plugins from the distribution | Free | EL |
| **TAP Plugins** (19; Mac 0, Windows 19, Linux 0): Tap Autopanner, Tap Chrous/Flanger, Tap Deesser, Tap Dynamics (M), Tap Dynamics (St), Tap Equalizer, Tap Equalizer/Bw, Tap Fractal Doubler, Tap Pink/Fractal Noise, Tap Pitch Shifter, Tap Reflector, Tap Reverberator, Tap Rotary Speaker, Tap Scaling Limiter, … (all 19 in EL) | none | left out: LADSPA plugins from the distribution | Free | EL |
| **Volume and Dynamics** (13; Mac 12, Windows 13, Linux 12): Asoftclip, Compressor/Expander, Compressor/Expander, De-Esser, Fade In, Fade Out, Gain, Gain, Limiter, Mute, Normalize, Normalize (2 Pass), Volume (keyframable) | the export evens loudness to −14 LUFS (`words.ts:191`) | same: loudness is evened for YouTube; compressor, limiter and gain are missing, not ranked (deeper audio is Music's) | Free | EL |
| **EQ and Filters** (11; Mac 9, Windows 11, Linux 11): Allpass, Audio Equalizer_(avfilter), Band-Reject, Band-pass, Bass, High-Pass, High-Shelf, Low-Pass, Low-Shelf, Sox Band, Sox Bass | none | missing: deeper audio is Music's side of the border | Free | EL |
| **Channels** (8; Mac 8, Windows 8, Linux 8): Audio Pan, Audiomap, Balance, Copy Channels to Stereo, Mixdown, Pan, Stereo to Mono, Swap Channels | none | missing: deeper audio is Music's side of the border | Free | EL |
| **LADSPA Plugins** (7; Mac 5, Windows 5, Linux 2): Crossfade (4 outs), Disintegrator, Dynamic Sledgehammer, Hard Gate, Lo Fi, Noise Suppressor for Voice, Vocoder | none; includes Noise Suppressor for Voice and Hard Gate | better: **Clean voice** is one switch; the plugin is not on plain Linux | Free | EL |
| **Stereo and Binaural Images** (7; Mac 5, Windows 5, Linux 7): Crossfeed, Extrastereo, Haas Stereo Enhancer, SOFAlizer, Stereo Tools, Stereo Widener, Stereo to binaural | none | left out: specialist audio | Free | EL |
| **Modulators** (7; Mac 5, Windows 7, Linux 7): Flanger, Phaser, Pulsator, Sox Flanger, Sox Phaser, Treble, Vibrato | none | left out: music effects, Music's | Free | EL |
| **Tools** (5; Mac 5, Windows 5, Linux 5): Aderivative, Aintegral, Crusher, Crystalizer, DC Shift | none | missing: not ranked | Free | EL |
| **Pitch and Time** (3; Mac 0, Windows 3, Linux 3): Rubberband Octave Shift, Rubberband Pitch Scale, Sox Stretch | none | missing: deeper audio is Music's side of the border | Free, on Linux | EL |
| **Reverb, Echo and Delays** (2; Mac 1, Windows 2, Linux 2): Compensation Delay, Sox Echo | none | left out: music effects, Music's | Free | EL |

**Compositions and transitions**

| Control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Wipe** (any `luma` file, or your own); **Dissolve** (the default transition since 26.12; before it, Luma); **Luma** with burst and other methods; 36 luma files shipped (PAL and HD sizes) and more from the KDE Store | none | missing: 1.8 (transitions) | Free | TRN, CMP, WN, SRC |
| **Slide**, **Slide Down / Up**, **Slide Left / Right**, **Push Down / Up**, **Push Left / Right** | none | missing: 1.8 | Free | TRN, CMP, WN, SRC |
| **Circle Wipe**, **Rectangular Wipe**, **Horizontal Barn Door Wipe**, **Vertical Barn Door Wipe**, **Wipe Down / Up**, **Wipe Left / Right**, **Euclid Eraser** (26.04) | none | missing: 1.8 | Free | TRN, CMP, WN, SRC |
| **Composite**, **Composite and Transform** (position, size, opacity between two tracks), **Region**, **Matte**, **Affine**, **VQM**, **Mix** (same-track): the twelve composition files in the program | none | missing: compositing not ranked; pictures over the video 1.5 | Free | TRN, CMP, WN, SRC |
| **Blending modes** as compositions (addition, burn, darken, difference, divide, dodge, grain extract, grain merge, hard light, hue, lighten, multiply, overlay, saturation, screen, soft light, subtract, value, UV map, colour only, alpha in, out, over, atop, xor) | none | missing: not ranked | Free | TRN, CMP, WN, SRC |
| **Autoduck** (26.12): a composition that lowers one audio track while another has sound | none | missing: ducking, 1.8 with music; needs the newest MLT | Free | TRN, CMP, WN, SRC |
| **Animated previews** of transitions and compositions (26.04), a luma tab with drag and drop, a favourites list | none | missing: not ranked | Free | TRN, CMP, WN, SRC |

### 2.7 Speech to text, the Speech Editor and subtitles (pictures `speech_editor_2412`; ST, SUB, PLG)

Kdenlive is not in `edit-by-transcript.md`; this section reads its text editing. **Needs an install**: Python, then Whisper's dependencies and a model, or VOSK models (PLG). Sizes in §2.8.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Speech Editor** widget (View menu): select a bin clip, optionally a zone ("Selected zone only"), press **Transcribe**; the text appears as lines with timecodes | captions and the transcript appear on their own as the video opens (`words.ts:51-52,63-68`) | better: no button, no Python, no model to choose | +install | ST, SUB, PLG, ED |
| Select lines (Ctrl or Shift), then **Create new sequence with edit** (a new sequence, each line a clip), **Insert selection in timeline** (clips from the playhead), or **Save edited text in a playlist file** (a bin item of the kept text) | select words, **Delete** cuts them, **Enter** puts them back (`words.ts:63-92`, `key-routing.ts:84-94`) | better: Delete cuts the video you are watching; no second sequence to build | +install | ST, SUB, PLG, ED |
| **Delete selection** and **Remove non-speech zones** (all "No speech" lines at once; **VOSK engine only**) then save the playlist: Kdenlive's way to cut silence | **Clean up** button, with **Pauses: Tight, Natural or Relaxed** (`words.ts:127-139`, `cleanup-panel.ts:20-22,45-48`) | better: pauses shown first, cut in one press, any engine | +install | ST, SUB, PLG, ED |
| **Add marker** at a line's timecode; **Search in text** (case-insensitive, finds inside words); font size buttons | **Find in the transcript**, ⌘/Ctrl+F (`words.ts:93-104`, `key-routing.ts:137`) | same: find; markers not ranked | +install | ST, SUB, PLG, ED |
| **Automatic Subtitling** dialog (Sequence › Subtitles › Speech Recognition): timeline zone or selected clips, model, **language** (autodetect), **maximum characters per line**, **Translate to English**, **Translate with SeamlessM4T** (input and output language), Process; the subtitle track fills in; a notification when done (26.08) | captions in English and 24 other European languages (`words.ts:52`, README) | better: automatic, on the computer, no install steps | +install | ST, SUB, PLG, ED |
| **Engines**: **VOSK** (fast on a CPU, rough, no punctuation) and **Whisper** (slower, more accurate, punctuation); Whisper can use an NVIDIA GPU (CUDA) with half precision switchable; no Apple Metal path in the manual | Parakeet v3 through sherpa-onnx on the computer (README) | better: no GPU needed; speed against Whisper unseen | +install | ST, SUB, PLG, ED |
| **Subtitle track** on the timeline: add (Shift+S or double-click), resize with the mouse, split after the first line (`\N`), several subtitle files and **layers** (24.02, 24.12), spell check | captions are cut into lines by a fixed shape (`shared/transcript.ts:53,57`) | missing: 1.2.2 (correct a word); a free-hand caption track, not ranked | Free | ST, SUB, PLG, ED |
| **Subtitle window**: edit text, character count and zoom, a simple editor that hides ASS tags, scrolling subtitles, a style combobox | none | missing: 1.2.2 for the words; styles not ranked | Free | ST, SUB, PLG, ED |
| **Subtitle styles** (ASS): create, duplicate, move, assign per subtitle or per layer, override tags in the text with a highlighter and auto-complete; a live **Style Editor** | two caption styles, **Subtitles** and **Word by word**, with the lit word yellow (`words.ts:106-110`, `preview/captions.ts:11-15,73`) | missing: a style editor (fonts, strokes, shadows), not ranked; ours has a word-by-word look made at once, Kdenlive's manual shows none | Free | ST, SUB, PLG, ED |
| **Import** subtitles (SRT, ASS, VTT, SBV) with encoding picker and offset; **Export** (SRT, ASS); embed in **MKV** instead of burning in | **Captions: As a file (.srt)** at export (`words.ts:183`, `export-view.ts:202-206`) | same: .srt out; import, .ass and MKV missing, not ranked | Free | ST, SUB, PLG, ED |
| Subtitles are **burned in** at render unless "embed subtitles" is ticked | **Captions: In the video** at export (`words.ts:183`, `export-view.ts:196`) | same | Free | ST, SUB, PLG, ED |
| **Create clips from a text selection** (24.02) | select words, **Delete** cuts them, **Enter** puts them back (`words.ts:63-92`, `key-routing.ts:84-94`) | same: the job; ours acts on the one video | Free | ST, SUB, PLG, ED |

### 2.8 AI and plugins: what is built in, what needs a download, what is absent (PLG, 25.04 notes)

Every AI tool in Kdenlive runs on the computer and none is online. Each needs **Python 3** first (a venv under `~/.local/share/kdenlive` or `%LocalAppData%\kdenlive`); the Flatpak build blocks pip and needs a shell workaround.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Whisper** plugin: dependencies "about 2 GB to download"; recommended model turbo "1.4 GB"; others by size in a model manager | the speech model downloads once on first use, "first time only" (`words.ts:51`); about 670 MB (README) | better: smaller, one download inside the app | +install, about 3.4 GB | PLG, ST, WN |
| **VOSK** plugin: language models from alphacephei, "can be several GB", added by path or by dropping the model on the window; extracted into a folder | none; one speech model for 25 languages | better | +install, per language | PLG, ST, WN |
| **SeamlessM4T** translation: about 9 to 10 GB; "can occupy 100% RAM, 100% CPU and 100% disk"; "about 12 minutes" to download at 100 MB/s | none | missing: 1.6 (captions translated, on the computer) | +install, about 10 GB | PLG, ST, WN |
| **Object segmentation** (SAM2, 25.04): draw a box, add include and exclude points, keyframes in the monitor ruler, mask colour and border; "remove the background"; "all processing is done locally"; CPU offload for low video memory; CUDA for speed; **Object Mask** effect | none | missing: 1.7 (background removal behind a person) | +install; size not stated | PLG, ST, WN |
| **Auto Duck** (26.12): lowers a music track while speech plays; "an initial implementation"; needs the newest MLT | none | missing: 1.8 (music) | Free | PLG, ST, WN |
| **Noise reduction**: audio effects **Arndn** (a recurrent neural network, all systems) and **Noise Suppressor for Voice** (not on plain Linux); **Speechnorm**; **Normalize (EBU R128)** | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`) | better: one switch; quality against Arndn unseen | Free | PLG, ST, WN |
| **Motion tracker**, **Rotoscoping**, **Stabilize** (vid.stab), **Scene detection** | none | missing: not ranked | Free | PLG, ST, WN |
| **Reframe to 9:16** that follows a person | **Short (9:16)** follows the speaker (`words.ts:113-124`, `shorts/track.ts`) | only ours: Kdenlive has a vertical layout, a vertical profile and safe areas (25.12) but no follow-the-speaker; its Render dialog crops to a new aspect ratio from the centre (REN) | Free | PLG, ST, WN |
| **Generative media**, text to speech, voice change, image-to-video | none | left out: Kdenlive has none; ours are 1.9 and Music's | Free | PLG, ST, WN |
| **Plugin install flow**: *Check configuration*, *Install multilingual translation*, a GPU Support picker for the CUDA version, a *plugin size* link with *Uninstall plugin* | none: the speech model downloads inside the app (`words.ts:51`); the plan promises its size shown first (`docs/plan.md:67`) | better | Free | PLG, ST, WN |

### 2.9 Audio: mixer, recording, levels, effects (picture `effects_and_filter-audio_mixer-2512`; AUD, EL)

Audio effects are counted in §2.6. Deeper audio belongs to hubnx Music (`docs/plan.md` › *Direction from 2026-12-15*); a video's own soundtrack is ours as far as a video needs.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Audio Mixer** (25.08 revamp): per track mute, solo (Shift+click for additive solo, 26.08), record, effect stack, balance (pan), volume fader, level meters with a **clipping indicator** (25.12), a master channel; right-click for level appearance; reset a value by middle or right click | none | missing: 1.8 (music and volume) | Free | AUD, EL, WN |
| **Volume** by track or clip: the Volume effect (added to every clip when built-in effects are on), fades with an easing curve (24.08), keyframed volume | none | missing: 1.8 (volume and fades) | Free | AUD, EL, WN |
| **Audio recording** onto a track: R, a countdown, pause with Space, stop with Esc; record while the timeline plays; sample rate, channel count and format (8-bit to float) per device; the clip lands in the bin and the timeline | none | missing: recording, after 1.4 (`docs/plan.md`, gap 5) | Free | AUD, EL, WN |
| **Multiple audio streams** and 5.1: per-channel enable, downmix, level display for 6 channels (26.12) | none | missing: not ranked | Free | AUD, EL, WN |
| **Audio scrubbing**, **audio spectrum** scope, audio minimap in the Clip Monitor, normalise thumbnails, zoom the waveform | none | missing: not ranked | Free | AUD, EL, WN |
| **Master and track effect stacks** for audio (Volume, Flip on tracks) | none | missing: not ranked | Free | AUD, EL, WN |
| **Loudness**: effects *Normalize* (dynamic EBU R128) and *Normalize (2 Pass)* (EBU R128); no loudness meter on the master | the export evens the sound to −14 LUFS, YouTube's level (`words.ts:191`, `electron/export-sound.ts`) | same: the result; ours is automatic, Kdenlive's is two effects to add and tune | Free | AUD, EL, WN |
| **Noise removal**: *Arndn*, *Noise Suppressor for Voice*, *Afwtdn* (wavelets), *Hard Gate* | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`) | better: one switch, shown with its time; quality against Kdenlive's unseen | Free | AUD, EL, WN |
| **Auto Duck** (26.12) | none | missing: 1.8 | Free | AUD, EL, WN |

### 2.10 Colour: effects, LUTs, scopes, the Color layout (CLR, EL, WN)

Colour work in Kdenlive is effects on a clip or track, read with the scopes. There is no wheel-based grading page.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Color layout** (menu bar, top right): the scopes beside the monitor and the effect stack | none | missing: not ranked | Free | CLR, EL, WN, BUG |
| **Colour correction effects** (57 entries in the manual's category page): Lift/Gamma/Gain, Color Balance, 3-Point Balance, Bezier Curves, Curves (frei0r and avfilter), HSL Primaries, HSL Range, Hue Saturation Intensity, Levels, Color Levels, RGB Adjustment, Color Temperature, White Balance, Exposure, Contrast, Brightness, Saturation, Vibrance, Gradient Map, Sepia, Tint, Technicolor and more | none | missing: colour, not ranked | Free | CLR, EL, WN, BUG |
| **Apply LUT** (recently used LUTs remembered, 25.04; "Adjust Intensity of LUTs" is an open request, bugs.kde.org 442792, 20 votes) | none | missing: not ranked | Free | CLR, EL, WN, BUG |
| **Scopes**: Waveform, RGB Parade, Histogram, Vectorscope (and Advanced), CIE, Oscilloscopes, Video Values | none | missing: not ranked | Free | CLR, EL, WN, BUG |
| **10-bit pipeline** for effects, compositions and render (25.12); HDR is not graded (no HDR scopes or tone-map control in the manual) | phone HDR is tone-mapped to SDR at open, nothing to set (`electron/ffmpeg-jobs.ts:89-95`) | better: automatic; Kdenlive's own HDR handling unseen | Free | CLR, EL, WN, BUG |
| **Secondary colour selection** (mask by colour), **Chroma Hold / Keep**, **Color Hold** | none | missing: not ranked | Free | CLR, EL, WN, BUG |

### 2.11 Titles, graphics and animation (picture `titler-app_manage-workspace_2508`; TTL)

The **Title Editor** (the *Titler*) was rewritten in 25.08 and gets rich text in 26.12. Ours has captions only until 1.5.

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Title Editor** window: text, rectangle (rounded corners since 26.08), ellipse, image (drag and drop, 26.12); select, move (Shift locks an axis), snapping (26.08), copy and paste (26.08), undo (26.12); keys Alt+T, Alt+R, Alt+E, Alt+I, Alt+S | none | missing: 1.5 | Free | TTL, WN, MEN |
| **Text options**: font, size, colour, outline that follows the font curves (25.04), rich text with several styles in one block (26.12), Unicode above U+FFFF (26.12), patterns and gradients | none | missing: 1.5 (captions have two styles only) | Free | TTL, WN, MEN |
| **Title clips** in the bin, edit by double-click, split and replace; replace the timeline clip when a new title is added (26.08) | none | missing: 1.5 | Free | TTL, WN, MEN |
| **Template titles**: build once, reuse with new text | none | missing: 1.5 (title templates) | Free | TTL, WN, MEN |
| **Title scrolling** (crawls, rolls) and **Typewriter** effect (fixed in 26.12) | none | missing: not ranked | Free | TTL, WN, MEN |
| **Dynamic Text**, **GPS Text**, **Timer** effects: live text from timecode, frame (`frame+1` since 26.12), clip name, GPS data | none | missing: not ranked | Free | TTL, WN, MEN |
| **Animation**: Glaxnimate opens from the Media menu; Lottie files; keyframed transforms | none | left out: another program; keyframes not ranked | Free | TTL, WN, MEN |
| Kdenlive's maintainers on animated text and templates: "nothing is happening in this department due to different priorities" (KDE Discuss, 2026-05-25, in `free-and-open-editors.md`) | none | missing: 1.5; a gap Kdenlive leaves open | Free | TTL, WN, MEN |

### 2.12 Keyboard shortcuts: the manual's whole list, then keys only in the source (KEY, KSRC)

The manual's *Keyboard Shortcuts* page is a table of action, key and description, in nine groups. It is **counted whole**: every row below is one row of that page, in its order (keys as printed; Ctrl is Cmd on a Mac; MW is the mouse wheel, LMB and MMB the left and middle buttons). The page is not complete (the J, K, L and arrow keys for the monitors sit in it, but several menu keys are only in the source); §2.12.2 lists keys that `mainwindow_actions.cpp` defines and the page does not. Our own keys are few: `key-routing.ts` binds undo and redo (135-136), find (137), play (139), split (141), delete (142) and the transcript keys (69-114).

**File (5 rows)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Ctrl+N**: New (Creates a new Kdenlive project) | none | left out: no project to name | Free | KEY |
| **Ctrl+O**: Open… (Opens a Kdenlive project) | **Choose a video** or drop one (`words.ts:18-22`) | same: for one video | Free | KEY |
| **Ctrl+Q**: Quit (Exits Kdenlive) | Mac app menu › Quit (`menu.ts:39`) | same: on the Mac | Free | KEY |
| **Ctrl+S**: Save (Saves the current state of the project) | saved a second after every change (`electron/project-file.ts:43-59`) | better: nothing to press | Free | KEY |
| **Ctrl+Shift+S**: Save As… (Saves the current state of the project with the name of your choice) | none | left out: no project file | Free | KEY |

**General (28 rows)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **<**: Collapse/Expand Item | none | missing: not ranked | Free | KEY |
| **Ctrl+X**: Cut (Current selection) | none | missing: 1.5 | Free | KEY |
| **Ctrl+C or Ctrl+Ins**: Copy (Current selection) | none | missing: 1.5 | Free | KEY |
| **Del**: Delete Selected Item | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same: for delete; Kdenlive leaves a gap, ours closes it | Free | KEY |
| **Ctrl+Alt+I**: Find Action… (Opens the action window. Only possible with this shortcut.) | none | missing: not ranked | Free | KEY |
| **Ctrl+Shift+F**: Full Screen Mode | none | missing: not ranked | Free | KEY |
| **F1**: Kdenlive Handbook | none | missing: in-app help is the target | Free | KEY |
| **Ctrl+V or Shift+Ins**: Paste | none | missing: 1.5 | Free | KEY |
| **Ctrl+Shift+Z**: Redo | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | Free | KEY |
| **F2**: Rename… | none | left out: no bin | Free | KEY |
| **Ctrl+M**: Show Menu Bar (Show Menu Bar Shows the menu bar again after it has been hidden) | none | missing: a menu bar on Windows and Linux, not ranked | Free | KEY |
| **Ctrl+F**: Search / Focus on search field (Effects and Composition widgets) | **Find in the transcript**, ⌘/Ctrl+F (`words.ts:93-104`, `key-routing.ts:137`) | same: find; Kdenlive's finds effects | Free | KEY |
| **Ctrl+A**: Select All (Works in: Timeline Project Bin Titler) | ⌘/Ctrl+A in the transcript selects all words (`key-routing.ts:69`) | same: in the transcript | Free | KEY |
| **F11 or double-click**: Switch Monitor Fullscreen (Project Monitor) | none | missing: not ranked | Free | KEY |
| **Ctrl+Z**: Undo | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | Free | KEY |
| **Alt+Up**: Up | none | missing: not ranked | Free | KEY |
| **Shift+F1**: What’s This? | none | missing: not ranked | Free | KEY |
| **Ctrl++**: Zoom In (Works in Timeline only) | none | missing: 1.5 (zoom) | Free | KEY |
| **Ctrl+= or Ctrl+MW[1]**: Zoom In (Works in: Timeline Clip Monitor Project Monitor Project Bin Effects keyframe panel) | none | missing: 1.5 (zoom) | Free | KEY |
| **Ctrl+-**: Zoom Out (Works in Timeline only) | none | missing: 1.5 (zoom) | Free | KEY |
| **Ctrl+MW[1]**: Zoom Out (Works in: Timeline Clip Monitor Project Monitor Project Bin Effects keyframe panel) | none | missing: 1.5 (zoom) | Free | KEY |
| **MW**: Increment, Decrement (Works in: Timeline: scroll the timeline left/right. Shift+MW scroll vertical Timeline Ruler Project and Clip M) | none | missing: not ranked | Free | KEY |
| **Shift+LMB[2] Shift+dragging**: Add to the selection (Works in: Timeline: adds clicked clips to the selection Timeline: adds multiple clips to the selection Titler:) | none | missing: not ranked | Free | KEY |
| **Shift+LMB[2]**: Expand/Collapse (Works in: Timeline: expand/collapse all tracks of the same type Effect/Composition Stack: expand/collapse all ) | none | missing: not ranked | Free | KEY |
| **Arrow Up/Down**: Navigate (Works in: Timeline: goes to the next track Effect/Composition Stack: goes to the next effect in the list Proje) | none | missing: not ranked | Free | KEY |
| **Ctrl+LMB[2]**: Add to the selection (Works in: Project Bin: adds clicked clips to the selection Effect: select keyframes) | none | missing: not ranked | Free | KEY |
| **(mouse)**: Double click (Works in: Edit bookmark Project Bin: on a clip shows properties Project Bin: on an empty place opens add clip ) | none | missing: not ranked | Free | KEY |
| **MMB[1] or RMB[3]**: Reset value to default (Works in: Audio Mixer Effect Functions) | none | missing: not ranked | Free | KEY |

**Navigation and Playback (22 rows)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **P**: Align Playhead to Mouse Position (Timeline) | none | missing: not ranked | Free | KEY |
| **L**: Forward (Playback; press it again to cycle through the playback speeds (1x, 1.5x, 2x, 3x, 5.5x, 10x)) | none | missing: not ranked | Free | KEY |
| **Right**: Forward 1 Frame (Playback) | none | missing: not ranked | Free | KEY |
| **Shift+Right**: Forward 1 Second (Playback) | none | missing: not ranked | Free | KEY |
| **End**: Go to Clip End (Timeline) | none | missing: not ranked | Free | KEY |
| **Home**: Go to Clip Start (Timeline) | none | missing: not ranked | Free | KEY |
| **Ctrl+Right**: Go to Next Guide (Timeline) | none | missing: not ranked | Free | KEY |
| **Alt+Right**: Go to Next Snap Point (Timeline) | none | missing: not ranked | Free | KEY |
| **Ctrl+Left**: Go to Previous Guide (Timeline) | none | missing: not ranked | Free | KEY |
| **Alt+Left**: Go to Previous Snap Point (Timeline) | none | missing: not ranked | Free | KEY |
| **Ctrl+End**: Go to Project End (Timeline) | none | missing: not ranked | Free | KEY |
| **Ctrl+Home**: Go to Project Start (Timeline) | none | missing: not ranked | Free | KEY |
| **Shift+O**: Go to Zone End (Timeline) | none | missing: not ranked | Free | KEY |
| **Shift+I**: Go to Zone Start (Timeline) | none | missing: not ranked | Free | KEY |
| **Ctrl+Shift+Space**: Loop Zone (Playback) | none | missing: not ranked | Free | KEY |
| **K**: Pause (Playback) | **Play** / **Pause**, Space (`words.ts:296-297`, `key-routing.ts:139`) | same: ours is one key for play and pause | Free | KEY |
| **Space**: Play / Stop (Playback) | **Play** / **Pause**, Space (`words.ts:296-297`, `key-routing.ts:139`) | same | Free | KEY |
| **Ctrl+Space**: Play Zone (Playback) | none | missing: not ranked | Free | KEY |
| **J**: Rewind (Playback; press it again to cycle through the playback speeds (-1x, -1.5x, -2x, -3x, -5.5x, -10x)) | none | missing: not ranked | Free | KEY |
| **Left**: Rewind 1 Frame (Playback) | none | missing: not ranked | Free | KEY |
| **Shift+Left**: Rewind 1 Second (Playback) | none | missing: not ranked | Free | KEY |
| **Shift and move the mouse left/right**: Playback clip (Inside the clip monitor) | none | missing: not ranked | Free | KEY |

**Project Bin (1 row)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **CTRL+w**: Closing the extra bins | none | left out: no bin | Free | KEY |

**Editing (22 rows)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **=**: Focus Timecode | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+I**: Insert Zone in Project Bin (Clip monitor) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **I**: Set Zone In | words in the transcript are the range (`key-routing.ts:69-95`) | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **O**: Set Zone Out | words in the transcript are the range (`key-routing.ts:69-95`) | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Shift+z**: Adjust timeline zone (Adjusts timeline zone to selected clips) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **T**: Switch Monitor (Switch between clip monitor and project monitor (timeline)) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+1**: Select Target 1 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+2**: Select Target 2 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+3**: Select Target 3 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+4**: Select Target 4 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+5**: Select Target 5 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+6**: Select Target 6 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+7**: Select Target 7 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+8**: Select Target 8 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+9**: Select Target 9 (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Alt+Shift+A**: Switch All Tracks Active (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+Shift+L**: Toggle All Track Lock (Tracks) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Ctrl+Shift+H**: Toggle Track Hidden/Mute (Toggle video/audio track hidden/mute when selected) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Shift+A**: Toggle All Tracks Active (3-point-editing) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **A**: Toggle Track Active (3-point-editing Activate the track as a target with shortcut A (this connects the track to the source)) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **Shift+move**: Slip multiple clips at once (select all clips you want to slip with the selection tool using Shift then enable the slip tool and go ahead…) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |
| **left/right**: Slip a clip (Slip can be done with the mouse, with the left/right keys and with the buttons on the monitor toolbar.) | none | missing: 1.5 (tracks and three-point editing) | Free | KEY |

**Timeline (62 rows)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Alt++**: Add Clip to Selection (Adds the clip of the active track to the selection at playhead position.) | none | missing: 1.5 (tracks) | Free | KEY |
| **Num+***: Add Marker quickly (On Numlock pad: * adds a marker) | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+S**: Add Subtitle (Adds a subtitle at playhead position.) | none | missing: 1.2.2 (correct a word); a free-hand caption not ranked | Free | KEY |
| **Shift+drag**: Create a new subtitle layer (Adds a new subtitle layer by dragging an existing subtitle down beyond the bottom of the subtitle track.) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+Shift++**: Add Transition to Selection | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+D**: Duplicate Clip (Copy selected clip and place it on the timeline after the selected clip) | none | missing: 1.5 (tracks) | Free | KEY |
| **G**: Add/Remove Guide (Adds a timeline marker at playhead position.) | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+G**: Group Clips (Current selection) | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+Shift+G**: Ungroup Clips (Current selection) | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+click**: Edit Grouped Clips (Current selection) | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+Shift+R**: Cut All Clips (Cuts all clips at playhead position. Except tracks which are locked.) | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+R**: Cut Clip (Cuts the clip of the active track at playhead position.) | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same: at the playhead (S, not Shift+R) | Free | KEY |
| **-**: Deselect Clip | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+-**: Deselect Transition | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+X**: Extract Timeline Zone | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+G**: Grab Current Item (Select a clip -> Shift+G -> move the clip with left/right) | none | missing: 1.5 (tracks) | Free | KEY |
| **V**: Insert Clip Zone in Timeline | none | missing: 1.5 (tracks) | Free | KEY |
| **Z**: Lift Timeline Zone | none | missing: 1.5 (tracks) | Free | KEY |
| **U**: Mix Clips (Or double click. Play head must be on the end/begin of 2 clips. Creates a transition between 2 clips on the sa) | none | missing: 1.8 (transitions) | Free | KEY |
| **Shift+Del**: Extract Clip (Deletes the clip from the Timeline and removes the gap) | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same: ours always closes the gap | Free | KEY |
| **F12**: Multitrack View (Tool -> Multicam tool must be disabled) | none | missing: 1.5 (tracks) | Free | KEY |
| **B**: Overwrite Clip Zone in Timeline | none | missing: 1.5 (tracks) | Free | KEY |
| **)**: Resize Item End (On active track: Cut the clip at the playhead position and delete the remainder. On active track: Cut, delete ) | none | missing: 1.5 (tracks) | Free | KEY |
| **(**: Resize Item Start (On active track: Cut the clip at the playhead position and delete the section from the start of the clip to th) | none | missing: 1.5 (tracks) | Free | KEY |
| **+**: Select Clip | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift++**: Select Transition | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+Return**: Start Preview Render | none | missing: 1.5 (tracks) | Free | KEY |
| **X**: Razor Tool (Tools) | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same: at the playhead, not by click (S, not X) | Free | KEY |
| **S**: Selection Tool (Tools) | S is Split (`key-routing.ts:141`) | missing: a selection tool, 1.5; the same key means Split here | Free | KEY |
| **M**: Spacer Tool (Tools) | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+Shift+A**: Deselect (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+1**: Select Audio Track 1 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+2**: Select Audio Track 2 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+3**: Select Audio Track 3 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+4**: Select Audio Track 4 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+5**: Select Audio Track 5 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+6**: Select Audio Track 6 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+7**: Select Audio Track 7 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+8**: Select Audio Track 8 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+9**: Select Audio Track 9 (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **1**: Select Video Track 1 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **2**: Select Video Track 2 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **3**: Select Video Track 3 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **4**: Select Video Track 4 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **5**: Select Video Track 5 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **6**: Select Video Track 6 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **7**: Select Video Track 7 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **8**: Select Video Track 8 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **9**: Select Video Track 9 (Track selection in general and for 3-point-editing Multicam tool: You trim the clips in the desired track whil) | none | missing: 1.5 (tracks) | Free | KEY |
| **'**: Switch Track Target Audio Stream (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+H**: Toggle Track Disabled (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+L**: Toggle Track Lock (Tracks) | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+T**: Toggle Track Target (3-point-editing Select a video or audio track in the timeline (up/down arrow key) and set it as source with Sh) | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+resize**: Resize only audio or video part of a clip (Only possible with keyboard) | none | missing: 1.5 (tracks) | Free | KEY |
| **Alt+move**: Move audio or video part to another track independently. (Only possible with keyboard) | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+dragging**: Adjust the speed of a clip (Only possible with keyboard) | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+dragging MMB+dragging[1]**: Timeline panning (Only possible with keyboard Hold Ctrl and click with LMB[2] into the timeline and start panning. Hold MMB[1] a) | none | missing: 1.5 (tracks) | Free | KEY |
| **ESC**: Return from any tools back to Selection tool. (Only possible with keyboard) | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+dragging**: Tracks resized simultaneously (Either for video or audio tracks.) | none | missing: 1.5 (tracks) | Free | KEY |
| **Shift+double-click**: Tracks resized simultaneously to normal (Normalize track height either for video or audio tracks.) | none | missing: 1.5 (tracks) | Free | KEY |
| **up/down**: Track selection | none | missing: 1.5 (tracks) | Free | KEY |
| **Ctrl+Tab Ctrl+Shift+Tab**: Toggle between sequence tabs (Go to next sequence Go to previous sequence) | none | missing: 1.5 (tracks) | Free | KEY |

**Title Editor (7 rows)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Alt+T**: Add text (Click on the canvas to add text) | none | missing: 1.5 (titles) | Free | KEY |
| **Alt+R**: Add rectangle (Drag the mouse to draw a rectangle) | none | missing: 1.5 (titles) | Free | KEY |
| **Alt+E**: Add ellipse (Drag the mouse to draw a ellipse.) | none | missing: 1.5 (titles) | Free | KEY |
| **Alt+I**: Insert an image (Insert an image) | none | missing: 1.5 (titles) | Free | KEY |
| **Alt+S**: Back to selection tool | none | missing: 1.5 (titles) | Free | KEY |
| **Shift**: Move selected items vertical only. (Hold Shift moves selected items vertical only.) | none | missing: 1.5 (titles) | Free | KEY |
| **Shift+Alt**: Move selected items horizontally only. (Hold Shift+Alt moves selected items horizontally only.) | none | missing: 1.5 (titles) | Free | KEY |

**Render (1 row)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Ctrl+Return**: Render (Opens the Render window.) | **Export** button opens one dialog (`words.ts:176-177`, `export-view.ts:115-117`) | same: opens the Export dialog, by the button; no key | Free | KEY |

**Settings (2 rows)**

| Kdenlive key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Ctrl+Shift+,**: Configure Kdenlive… (Opens the configure window) | Settings… ⌘, (`menu.ts:35`, `words.ts:221-245`) | same: on the Mac; Ctrl+, elsewhere has no menu | Free | KEY |
| **Ctrl+Alt+,**: Configure Keyboard Shortcuts… (Opens the shortcut window) | none | missing: a shortcut editor, not ranked | Free | KEY |

**2.12.3 Three notes at the end of the manual's page (not tables)**

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Raise widgets**: every docked widget can get its own key (search "raise" in Configure Keyboard Shortcuts) | none | left out: no docked widgets | Free | KEY |
| **Keyframe keys**: add or remove a keyframe, go to the next, go to the previous (assignable) | none | missing: not ranked | Free | KEY |
| **Command search bar**, Ctrl+Alt+I: search any action by name (a KDE feature) | none | missing: not ranked | Free | KEY |

**2.12.2 Keys in the source that the manual's page does not list**

| Key and function (`mainwindow_actions.cpp`, v26.12.0) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **R**: record audio on the armed track (the audio page says R) | none | missing: recording, after 1.4 | Free | KSRC |
| **Shift+<**: collapse or expand all items | none | missing: not ranked | Free | KSRC |

### 2.13 Render, presets, share, batch (pictures `rendering-render_dialog-2612`, `render_rendering-presets_2512`; REN)

The Render dialog (Ctrl+Enter) has three tabs, **Render Project**, **Job Queue** and **Scripts**, and 26 numbered controls on the manual's picture. The nine preset categories hold **50 presets, counted whole** below.

**Render presets by category (REN)**

| Category and its presets | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Audio only** (6): AC3, ALAC, FLAC, MP3, OGG, WAV | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | missing: audio-only export, not ranked (Music's) | Free | REN |
| **10 Bit** (8): AV1, DNxHR-HQ, ProRes 422, ProRes 444, ProRes HQ, SVT-AV1, x264-high10, x265-main10 | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | missing: ProRes and 10-bit, not ranked | Free | REN |
| **Video with Alpha** (4): Alpha MOV, Alpha VP8, Alpha VP9, Ut Video | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | missing: not ranked | Free | REN |
| **Images sequence** (9): BMP, DPX, GIF, JPEG, PNG, PPM, TGA, TIFF, WebP | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | missing: GIF, not ranked; the others left out: stills are hubnx Photo's | Free | REN |
| **Lossless/HQ** (4): FFV1 (with FLAC), H.264 (libx264 with AAC), HuffYUV (with FLAC), Ut Video (with PCM) | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | missing: lossless, not ranked | Free | REN |
| **Generic (HD for web, mobile devices…)** (4): GIF High Quality, MP4-H264/AAC, MPEG-2, WebM-VP8/Vorbis (libre) | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | same: MP4 H.264 with AAC (`words.ts:190-191`); GIF, MPEG-2 and WebM missing, not ranked | Free | REN |
| **Ultra-High Definition (4K)** (3): MP4-H265 (HEVC), WebM-AV1/Opus (libre), WebM-VP9/Opus (libre) | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | same: 4K size in H.264 (`export/presets.ts:6,9`); HEVC, AV1 and VP9 missing, not ranked | Free | REN |
| **Old-TV definition (DVD…)** (3): MPEG4-ASP/MP3 (DivX compatible), VOB (DVD), Windows Media Player | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | left out: DVD-era formats | Free | REN |
| **Hardware Accelerated (experimental)** (9): NVENC AV1 VR, NVENC H264 ABR, NVENC H264 VBR, NVENC H265 ABR, NVENC H265 ABR 10 bit, VAAPI AMD H264, VAAPI Intel H264, VideoToolbox H264 ABR, VideoToolbox H265 ABR (AMF added on Windows in 25.12) | H.264 video and AAC at 192 kb/s in one file (`words.ts:190-191`) | same: ours uses the computer's hardware H.264 encoder when it has one, with no switch (`export/export-video.ts:118-119`) | Free | REN |

**Render dialog and what comes with it (REN, PLG, WN)**

| Control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Output file** field and folder button; **preset search**, five preset icons (new, download from the KDE Store, save as custom, edit, delete) | **Saves to:** a folder and file name said before it saves, **Change…** (`export-view.ts:64-76,105`, `words.ts:192-194`) | same: where it goes; ours names it for the person | Free | REN, PLG, WN, BUG |
| **What to render**: Full project, Selected zone, **Marker zone**, **Markers Multi-Export** (one file per marker section, for example chapters); Rendered File Length shown | the whole edit (`export-view.ts:172`); a short's length is checked against 3 minutes (`words.ts:187`) | missing: a range, not ranked | Free | REN, PLG, WN, BUG |
| **Video** on or off; **interpolation** (Nearest, Bilinear, Bicubic, Lanczos); **deinterlacer** (One Field, Linear Blend, YADIF temporal, YADIF, BWDIF; YADIF the default since 26.12) | none; the picture is scaled by the app (`export/export-video.ts`) | left out: no choice to make | Free | REN, PLG, WN, BUG |
| **Render full colour range**, **Render at Preview Resolution**, **Rescale** (new size), **Aspect Ratio** (crops from the centre, "to see how it looks vertical"), **Overlay** (timecode, non-drop timecode, frame number) | **For: Wide (16:9) or Short (9:16)** and **Size: 720p, 1080p, 4K** (`words.ts:178-181`, `export/presets.ts:6`) | better: the Short follows the speaker; Kdenlive crops from the centre | Free | REN, PLG, WN, BUG |
| **Audio**: on or off, one file per audio track; **Custom Quality** slider; **Encoder speed** from very slow to ultra fast; **threads**; **Parallel Processing** ("somewhat experimental"); **2 pass** | the export sets bitrate from the size and rate: 5, 8, 40 Mb/s (`export/presets.ts:9`); details under *Details* (`words.ts:189-191`) | better: nothing to tune | Free | REN, PLG, WN, BUG |
| **Export metadata**, **embed subtitles instead of burning them** (MKV), **open folder after export**, **play after render**, **keep log files**, **add to Project Bin** (26.04), the **MLT command** the settings make | **Captions: In the video** at export (`words.ts:183`, `export-view.ts:196`); **Show in folder** (`export-view.ts:112,134-136`) | same: captions in or out; show in folder | Free | REN, PLG, WN, BUG |
| **Render to File** and **Generate Script**; the **Job Queue** tab runs jobs one by one while you keep editing, with shutdown-after-render; the **Scripts** tab starts saved scripts, or `kdenlive --render` from a terminal | **Export** starts one export; real progress with the time left, **Cancel** (`export-view.ts:108-111,154-161`) | better: one export at a time with no queue to manage; a queue is missing, not ranked | Free | REN, PLG, WN, BUG |
| **Render warnings**: master audio muted (26.12), low memory with a threshold (26.12), disk space and file-size estimates (26.12) | **This edit runs…** for a short over 3 minutes; "Everything is cut" (`words.ts:187,205`) | same: warns before it fails | Free | REN, PLG, WN, BUG |
| **Share** after a render: email, device, Bluetooth, **YouTube**, Nextcloud, Telegram (the manual: "may not be available in all distros and AppImages") | **Ready for YouTube: the format and loudness YouTube recommends** (`words.ts:184`); no upload | missing: upload to YouTube, not ranked | Free | REN, PLG, WN, BUG |
| **Vertical render**: "select a profile for vertical output (found in the Custom category)" for Shorts; a vertical project profile and layout (25.12) | **Short (9:16)** follows the speaker (`words.ts:113-124`, `shorts/track.ts`) | better: the frame follows the speaker; Kdenlive's is a profile you pick and crop | Free | REN, PLG, WN, BUG |
| **Multi-format rendering** (24.05) | none | missing: not ranked | Free | REN, PLG, WN, BUG |
| **Hardware encode** is only the last step; "timeline playback uses the CPU"; effects and compositing run on the CPU (bugs.kde.org 512987, closed as not a bug); full GPU support is open (GitLab #2258) | playback on the computer's decoder; export in the computer's encoder (`export/export-video.ts:118-119`) | better: stated for ours; Kdenlive's real speed unseen | Free | REN, PLG, WN, BUG |

### 2.14 Configure Kdenlive, performance, platforms (CFG, INST, PLG; groups named, not control by control)

The manual has one page for each of the twelve pages of *Configure Kdenlive*. Their headings and the controls that matter are below; the controls of every page one by one are **not done** (§7.3).

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Misc** (built-in effects on or off, and other switches), **Environment** (MLT environment, default folders, default apps, mime types, a low-memory warning with a threshold since 26.12) | none | left out: nothing to set | Free | CFG, INST, PLG, WN, SOK |
| **Project Defaults**: defaults for new projects (profile, tracks, proxies, markers and tags); the page was refactored in 26.12 | none | left out: nothing to set | Free | CFG, INST, PLG, WN, SOK |
| **Playback** (play or pause on click in the monitor, audio scrub and more), **Timeline** (wheel direction, fixed playhead, return to start, mouse or playhead zoom, clip colours), **Tools**, **Colors and Grid** | none | missing: not ranked | Free | CFG, INST, PLG, WN, SOK |
| **Capture** (DeckLink, audio device settings), **Jog Shuttle** (a hardware shuttle on Linux and Windows), **Transcode** (the list of transcode profiles) | none | left out: capture hardware | Free | CFG, INST, PLG, WN, SOK |
| **Plugins** (Python, Whisper, VOSK, SeamlessM4T, object detection, GPU support): §2.8 | models download inside the app (`words.ts:51`) | better | Free | CFG, INST, PLG, WN, SOK |
| **Info**: versions, paths, what Kdenlive found on the machine (a bug-report aid) | **Send a problem report** with the log (`words.ts:259-286`) | same | Free | CFG, INST, PLG, WN, SOK |
| **OpenGL backend** choice (automatic, desktop, ES, software) and the Windows and Linux video-driver traps in the troubleshooting pages | none; the window needs a WebGL2 driver or its own software fallback (SwiftShader, `electron/main.ts`) | same: both can fall back to software drawing | Free | CFG, INST, PLG, WN, SOK |
| **Performance**: the manual says timeline playback uses the CPU and "more and better GPU support is on the near-term roadmap"; use Preview Resolution, proxies and timeline preview on a slow machine | one smooth-playback copy at open, with a progress line (`words.ts:34-35,53`) | better: one automatic copy; Kdenlive's real speed unseen | Free | CFG, INST, PLG, WN, SOK |
| **Crash recovery**: a recovery dialog for a corrupted project (26.08.3); autosave less aggressive (25.04); a project lock file (26.12); a security fix for malicious project files (26.12) | saved a second after every change (`electron/project-file.ts:43-59`) | better: saved whole a second after each change; no project file to open from elsewhere | Free | CFG, INST, PLG, WN, SOK |
| **Windows**: standalone or installer, "Smart App Control" and docking fixes, an oversized-UI change reverted (26.12); Microsoft Store release "soon" (state of 2026); **Mac**: the app menu bar missing in one report (§4.2); **Linux**: AppImage, Flatpak (no pip), VAAPI fixed in the AppImage (25.12) | one signed installer per system (`docs/plan.md` › *The promise*) | better: stated for ours | Free | CFG, INST, PLG, WN, SOK |

### 2.15 Price, licence, support, learning, what is new in 2025 and 2026 (INST, WN, RN)

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Price**: free, funded by donations (2025: €9,344.80, down from €11,526.61 in 2024; 20% to KDE e.V.), no account, no watermark | **free**, every export (README) | same: both free; ours also ships its models | Free | INST, WN, RN, SOK |
| **Licence**: GPL-3.0 (source files: "GPL-3.0-only OR LicenseRef-KDE-Accepted-GPL"); engine MLT, effects frei0r and FFmpeg's avfilter | AGPL-3.0, open source, no sign-in (README) | same: both open source | Free | INST, WN, RN, SOK |
| **Extra installs**: Python 3, Whisper dependencies about 2 GB and a 1.4 GB model, VOSK models up to several GB, SeamlessM4T about 10 GB, a SAM2 plugin; on a Mac only the installer build | no Python or setup steps (`docs/plan.md` › *The promise*) | better | +install | INST, WN, RN, SOK |
| **Releases**: three a year (April, August, December) with point releases; 25.04.0 (2025-04-28), 25.08.0 (tag 2025-08-14), 25.12.0 (2025-12-18), 26.04.0 (2026-04-27), 26.08.0 (2026-08-31), 26.12.0 (2026-12-15), 26.08.3 (2026-11-07) | updates inside the app (`update-notice.ts`) | same | Free | INST, WN, RN, SOK |
| **Support**: KDE Discuss forum, a Matrix chat, Bugzilla (bugs.kde.org) and GitLab (invent.kde.org) for issues, the handbook (F1), a donate page | **Send feedback** and **Send a problem report** (`words.ts:259-286`, `menu.ts:42`) | same | Free | INST, WN, RN, SOK |
| **Learning**: the handbook (this reference), written and video tutorials, a quick start of seven steps | **in-app first-run help** is the target; no course (`docs/plan.md`) | missing: not ranked | Free | INST, WN, RN, SOK |
| **25.04** (2025-04-28): object segmentation (SAM2), OpenTimelineIO import and export, audio waveform zoom, collapse all effects, ripple in the duration dialog, notes search | none | missing: see §2.5, §2.8 | Free | INST, WN, RN, SOK |
| **25.08** (tag 2025-08-14): revamped titler, notes and audio mixer, checkerboard, hide all tracks, configurable autosave, timecode offset per sequence, Ctrl+X cut in the timeline, disable power management while rendering, subtitle layers by Shift+drag | none | missing: see §2.5, §2.9, §2.11 | Free | INST, WN, RN, SOK |
| **25.12** (2025-12-18): **KDDockWidgets docking**, **welcome screen**, **vertical 9:16 layout and safe areas**, 1080p preview scaling, 10-bit pipeline, clipping indicator, markers with a duration, menu restructure (Media and Sequence menus), minimum MLT 7.32 | none | missing: see §2.1; the vertical layout is the nearest to our Short | Free | INST, WN, RN, SOK |
| **26.04** (2026-04-27): monitor mirroring, animated transition previews, automatic transition length, multi-clip speed, fixed playhead, audio thumbnails for sequences, math in effect fields, Clear Undo History, HD-ready profile, edit in an external program, Heatmap effect, Euclid Eraser, AMF profile | none | missing: see §2.5, §2.6 | Free | INST, WN, RN, SOK |
| **26.08** (2026-08-31): reorder tracks, automatic audio-track creation, markers at gaps, playhead snapping while dragging, copy selection to a new sequence, clip colours, additive solo, titler snapping and rounded corners, copy and paste, rotation anchor, a render-to-bin option, MSVC Windows build, minimum MLT 7.38 | none | missing: see §2.5, §2.11 | Free | INST, WN, RN, SOK |
| **26.12** (2026-12-15): **Auto Duck**, ShaderToy (Linux only) and 11 more frei0r effects, rich text in the titler, per-keyframe easing in Time Remap, relative paths and a project lock file, select all clips in a track, profile preview with aspect ratio, 32 crashes fixed, 2 security fixes, YADIF the default deinterlacer, FPS column, screen grab removed, minimum MLT 7.42, macOS 14.4 for Intel | none | missing: see §2.5, §2.8; Auto Duck 1.8 | Free | INST, WN, RN, SOK |

## 3. Flows, step by step

Steps are counted from the manual's own procedures. Kdenlive was not run (§7.3), so a step count is the manual's, not a stopwatch. The first run of any speech step adds the install of §2.8.

### 3.1 The seven flows

| Flow | Kdenlive | hubnx Video today | Verdict |
|---|---|---|---|
| **Import** | 1 Pick or create a project folder. 2 File › New, pick a profile (or let Kdenlive suggest one from the first clip). 3 Add Clip in the Project Bin, or drag from the Media Browser. 4 Optionally turn on proxies in Project Settings. 5 Drag the clip to the timeline; an AV clip splits to V1 and A1, and a prompt offers to add missing audio tracks (ST, TL, PS). About 5 steps | 1 Drop a video or **Choose a video** (`words.ts:18-22`). The app prepares a smooth-playback copy and starts the captions on its own (`words.ts:35-36,52`). 1 step | **better** |
| **Rough cut** (a talk, pauses and mistakes out) | Razor (X) or Cut Clip (Shift+R) at each point, select the piece, Delete or Extract (Shift+Del); or the Speech Editor: select the clip, **Transcribe** (the install first), select lines, **Remove non-speech zones** (VOSK only), **Save edited text in a playlist file**, then drag the new bin item to the timeline. About 6 steps, and the silence cut is VOSK only (ST) | **Clean up** (pauses, with Tight, Natural or Relaxed, shown before cutting) and select words then **Delete** (`words.ts:63-92,127-139`, `key-routing.ts:84-94`). 2 steps | **better** |
| **Captions** | Sequence › Subtitles › Speech Recognition: zone or selected clips, model, language, maximum characters per line, Process; fix the text in the Subtitle window; style in the Subtitle Manager (ASS); render burns them in, or tick *embed* for MKV; export an `.srt` from the Subtitles menu (SUB). About 6 steps after the install | Written at open. Choose **Subtitles** or **Word by word** (`words.ts:106-110`); at export **In the video** or **As a file (.srt)** (`words.ts:183`). 2 steps | **better** |
| **Audio clean-up** | Add *Arndn* or *Noise Suppressor for Voice* to the clip or track, tune it by ear, then *Normalize (2 Pass)* for loudness; the track's Volume effect for level (EL, AUD). About 4 steps and an ear | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`), and the export evens loudness to −14 LUFS (`words.ts:191`). 1 step | **same** (ours has less control; quality against Arndn is **unseen**) |
| **Colour** | Add Lift/Gamma/Gain, Curves or an Apply LUT effect, read the Waveform, RGB Parade and Vectorscope; the *Color* layout puts them together (CLR, EL) | None. Phone HDR is tone-mapped to SDR once, at open (`electron/ffmpeg-jobs.ts:89-95`) | **missing**, not ranked |
| **Titles** | Add Title Clip: the Title Editor opens in its own window; add text, style it, save; drag the clip above the video track; or build a *Template Title* once (TTL) | None but captions (`preview/captions.ts:15`) | **missing**, 1.5 |
| **Export to YouTube, or a Short** | File › Render (Ctrl+Enter); pick a preset (MP4-H264/AAC, or 4K HEVC); for Shorts the project must be vertical from the start (a vertical profile or the 25.12 layout) or the *Aspect Ratio* box crops from the centre; Render to File; *Share › YouTube* where the build has it (REN, WN). About 4 steps, more for vertical | **Export** › For: Wide or Short, Size, Captions, Export (`words.ts:176-185`). The Short is framed on the speaker. 3 choices | **better** |

### 3.2 Use cases at each step

| Use case | Kdenlive | hubnx Video today | Verdict |
|---|---|---|---|
| **First use** | A welcome screen with New Project, Open, Recent and three profiles, then a docked window of 9 or more widgets and a menu of 10 (UI, WEL); forum users call it "confusing and hard to use" (§4.2, theme B) | Drop a video or choose one; nothing else to set (`words.ts:17-30`) | **better** |
| **The expert, keyboard only** | The manual's key table of 150 rows, all keys editable, a command bar (Ctrl+Alt+I), raise-a-widget keys and keyframe keys (KEY, UI) | A few keys (`key-routing.ts:135-142`); transcript keys (`key-routing.ts:69-114`) | **missing**, 1.5; editable keys not ranked |
| **A large file** | Proxy clips, preview resolution and timeline preview render; the manual asks for 8 cores and 16 GB for 4K; effects and playback use the CPU (INST); open bugs name slow timelines on 4K colour work (§4.2, theme E) | One smooth-playback copy at open (`words.ts:35`); how it copes with a very long file is not measured against Kdenlive | **same** for the idea; ours has no setting; a very long file is **unseen** against Kdenlive |
| **A slow computer** | 4 cores and 8 GB for HD; "use the Preview Resolution, Proxy and Timeline Preview Rendering features" (INST) | The speech model is picked for the computer's memory, aimed at 8 GB laptops (`docs/plan.md:175,453`); not measured against Kdenlive | **unseen**: neither side measured on one computer |
| **A screen reader** | No accessibility chapter found in the manual; real behaviour **unseen** | Transcript and timeline carry labels and live announcements (`transcript-view.ts:80-83`, `timeline-view.ts:54-55`, `words.ts:75-87`) | **better** (claimed for ours; Kdenlive unseen) |
| **Offline** | Edits offline once installed; the speech models and Python download once; SeamlessM4T is "about 12 minutes" at 100 MB/s (ST, PLG) | Offline after the speech model (about 670 MB) is downloaded once (README) | **same** |
| **An error mid-flow** | Autosave and a backup list to restore a previous version of the file (the manual names a corrupted project file as a reason); reviews still tell of lost work (§4.2, theme A) | Saved a second after every change (`electron/project-file.ts:43-59`) | **same** for the idea |
| **No speech in the video** | The Speech Editor shows "No speech" lines; silence removal works on VOSK only | No captions appear; split and delete still work (`key-routing.ts:141-142`) | **same** |
| **A phone** | None; a desktop program | None; a desktop app (`docs/plan.md`) | **same** |
| **Many clips** | The Project Bin, folders, tags, ratings, sequences, multicam (§2.3) | One video | **missing**, 1.5 |
| **Moving from another editor** | OpenTimelineIO import (tracks, clips, markers; effects not carried), project archive (§2.2) | None | **missing**, not ranked |
| **On a Mac** | macOS 14.4 on Intel, 13 on Apple silicon (the page contradicts itself); not notarised; a user lost the menu bar and could not change title colours (§4.2, theme C) | One download for a Mac from macOS 13, Apple chip or Intel (README) | **better** |

## 4. What users ask for and say, and how we remove each pain

### 4.1 The most-voted requests

GitLab's `popularity` order is upvotes minus downvotes on open issues (the API query in §7.1). bugs.kde.org shows its own vote count; only open bugs with at least one vote are listed (14 of 859 open bugs). Dates are when the request was opened. Three requests have been delivered in part since: GitLab #894 (Ctrl+X in the timeline, 25.08), GitLab #199 (automatic tracks, 26.08) and bugs.kde.org 392623 (Auto Duck, 26.12); they stay open in the tracker.

**GitLab, `invent.kde.org/multimedia/kdenlive`, top 20 open issues by votes (checked 2026-12-17)**

| Request | Votes | Opened | hubnx Video today | Verdict |
|---|---|---|---|---|
| [#247](https://invent.kde.org/multimedia/kdenlive/-/issues/247) Feature request: add "auto cuts silences" option | 11 | 2019-06-12 | **Clean up**: every pause shown, cut in one press (`words.ts:127-139`) | better: ours has it; Kdenlive's is open since 2019 |
| [#1069](https://invent.kde.org/multimedia/kdenlive/-/issues/1069) Advanced Trimming Tools | 7 | 2021-05-06 | split, then delete a piece (`timeline-view.ts:256-272`) | missing: trimming, not ranked |
| [#682](https://invent.kde.org/multimedia/kdenlive/-/issues/682) Stretch clip for looping | 5 | 2020-05-18 | none | missing: not ranked |
| [#2258](https://invent.kde.org/multimedia/kdenlive/-/issues/2258) Full GPU support | 4 | 2026-11-13 | export in the computer's hardware encoder (`export/export-video.ts:118-119`); no effects | same: for the encoder; effects not ranked |
| [#1718](https://invent.kde.org/multimedia/kdenlive/-/issues/1718) Support fo Lensfun lens corrections (chromatic aberration, distortion) | 4 | 2023-07-08 | none | missing: not ranked |
| [#1254](https://invent.kde.org/multimedia/kdenlive/-/issues/1254) AI tools integration | 4 | 2021-11-17 | AI on the computer: captions, clean voice, speaker finding (README) | better: built in and free |
| [#978](https://invent.kde.org/multimedia/kdenlive/-/issues/978) Feature request: Effects to add Border and Shadow to a picture in picture | 4 | 2021-03-06 | none | missing: 1.5 (pictures over the video) |
| [#650](https://invent.kde.org/multimedia/kdenlive/-/issues/650) Create a separate config file per version | 4 | 2020-04-30 | none | left out: no per-version settings |
| [#460](https://invent.kde.org/multimedia/kdenlive/-/issues/460) Titler 2.0 | 4 | 2019-11-28 | none | missing: 1.5 (titles); Kdenlive rewrote its titler in 25.08 |
| [#2047](https://invent.kde.org/multimedia/kdenlive/-/issues/2047) Scripting API (eg. with Python) | 3 | 2025-09-03 | none | missing: not ranked |
| [#1872](https://invent.kde.org/multimedia/kdenlive/-/issues/1872) Effects workflow improvement | 3 | 2024-05-21 | none | missing: not ranked |
| [#1646](https://invent.kde.org/multimedia/kdenlive/-/issues/1646) Option to extract frames to current project folder | 3 | 2023-03-02 | none | missing: a still frame, not ranked |
| [#1321](https://invent.kde.org/multimedia/kdenlive/-/issues/1321) Option to resize title clip with a different frame size | 3 | 2022-01-29 | none | missing: 1.5 (titles) |
| [#894](https://invent.kde.org/multimedia/kdenlive/-/issues/894) Add Cut (Ctrl +X ) to Timeline | 3 | 2020-12-26 | none | missing: 1.5 (cut and paste of clips); Kdenlive added Ctrl+X in 25.08 |
| [#627](https://invent.kde.org/multimedia/kdenlive/-/issues/627) JKL keys: Press 2xL the speed jumps after some time to 1.1 -> press L again same speed for 1.5 | 3 | 2020-04-10 | none | missing: J K L, not ranked |
| [#444](https://invent.kde.org/multimedia/kdenlive/-/issues/444) Redesign the Render Widget | 3 | 2019-11-19 | one **Export** dialog (`export-view.ts:115-117`) | better: one dialog against the 26 numbered controls of Kdenlive's (REN) |
| [#406](https://invent.kde.org/multimedia/kdenlive/-/issues/406) Timeline playback: Slowmotion and fast playing with J/L | 3 | 2019-10-25 | none | missing: J K L, not ranked |
| [#199](https://invent.kde.org/multimedia/kdenlive/-/issues/199) If a track is missing by insert a clip we should create the missing track | 3 | 2019-05-26 | none | missing: 1.5 (tracks); Kdenlive added automatic tracks in 26.08 |
| [#2219](https://invent.kde.org/multimedia/kdenlive/-/issues/2219) Rename "Image Sequence" to "Image Slideshow" | 2 | 2026-07-21 | none | left out: no image sequences; a naming question |
| [#2198](https://invent.kde.org/multimedia/kdenlive/-/issues/2198) Improve Issue and Merge Request Templates for Development Contributions | 2 | 2026-06-01 | none | left out: Kdenlive's contributor process |

**bugs.kde.org, product `kdenlive`, open bugs with votes (checked 2026-12-17)**

| Request | Votes | Opened | Status | hubnx Video today | Verdict |
|---|---|---|---|---|---|
| [392623](https://bugs.kde.org/show_bug.cgi?id=392623) Feature: Mix video narration with audio music track (auto-duck) | 30 | 2018-04-02 | Confirmed | none | missing: ducking, 1.8 with music; Kdenlive's *Auto Duck* is in 26.12, "an initial implementation" that needs the newest MLT |
| [453881](https://bugs.kde.org/show_bug.cgi?id=453881) Time Remap : Gradually change speed between keyframes (speed ramp) | 22 | 2022-05-16 | Confirmed | none | missing: not ranked |
| [425922](https://bugs.kde.org/show_bug.cgi?id=425922) Anti aliasing (or average pixels) on the boundary between image and background when using effects | 20 | 2020-08-28 | Reported | none | missing: not ranked |
| [442792](https://bugs.kde.org/show_bug.cgi?id=442792) Adjust Intensity of LUTs | 20 | 2021-09-22 | Reported | none | missing: not ranked |
| [368710](https://bugs.kde.org/show_bug.cgi?id=368710) "Freeze" and "Edge crop" effects are not compatible | 20 | 2016-09-12 | Confirmed | none | missing: not ranked |
| [378104](https://bugs.kde.org/show_bug.cgi?id=378104) Feature: Cling outward clips while speeding up/slowing down some clip (make CTRL+resize also work in ripple mode to change the clip speed) | 20 | 2017-03-26 | Confirmed | none | missing: not ranked |
| [379611](https://bugs.kde.org/show_bug.cgi?id=379611) Feature: capture video from a webcam | 20 | 2017-05-07 | Confirmed | none | missing: recording, after 1.4 (`docs/plan.md`, gap 5) |
| [424944](https://bugs.kde.org/show_bug.cgi?id=424944) Multiple Effects produce unexpected clipping | 15 | 2020-08-02 | Confirmed | none | missing: not ranked |
| [443611](https://bugs.kde.org/show_bug.cgi?id=443611) Change Speed: Minimum Speed Error is unclear and doesn't show under some circumstances | 10 | 2021-10-11 | Reported | none | missing: not ranked |
| [433585](https://bugs.kde.org/show_bug.cgi?id=433585) Saving while playing a clip in the monitor shouldn't stop it | 10 | 2021-02-25 | Assigned | **Play** is not tied to a save: saved a second after a change, play goes on (`electron/project-file.ts:43-59`, `key-routing.ts:139`) | unseen: ours saves in the background; no test of play during a save was run |
| [395626](https://bugs.kde.org/show_bug.cgi?id=395626) [Regression] Combining composite + position and zoom effect crops too early | 10 | 2018-06-19 | Reported | none | missing: not ranked |
| [395431](https://bugs.kde.org/show_bug.cgi?id=395431) Split screen preview does not work for LUT as master effects | 5 | 2018-06-15 | Confirmed | none | missing: not ranked |
| [459012](https://bugs.kde.org/show_bug.cgi?id=459012) When time remapping, markers do not move | 2 | 2022-09-11 | Assigned | none | missing: not ranked |
| [392670](https://bugs.kde.org/show_bug.cgi?id=392670) Changing speed or reversing slideshow clips does not work properly | 1 | 2018-04-03 | Confirmed | none | missing: not ranked |

Counts: 20 GitLab and 14 bugs.kde.org rows. By verdict: 3 better, 1 same, 26 missing, 3 left out. What the votes say: the most-wanted thing, silence cutting, is the one we ship; the rest are trimming, titles, speed ramps, effect quality, a GPU and recording.

### 4.2 What users say, grouped

Every row is **(3p)**, a third-party page that was read, or **(search)**, a search-result summary whose page was not read. Quotes are short; the rest is paraphrase. Dates are the post's own.

| Theme | Count | What is said | Source | How we remove it |
|---|---|---|---|---|
| **A. Crashes and lost work** | 9 | "lost me hours of work many times due to crashes and file corruptions" (AlternativeTo, 2025-02-07); "it will lose all of your work after crash" (2026-11-03); "Really wish it didn't crash all the time" (2026-12-12); Trustpilot 1 star, "This makes it unusable for any serious work." (2026-11-07); KDE Discuss threads of crashes at start on Windows 10 with 26.04.1, on reopening a saved project in the 26.04.3 Flatpak, and when creating proxies; bugs.kde.org 510388 "Frequent faults throughout use of program. Three computers" (Windows 11, 2026-02); the project's own notes: 26.12 fixed 32 crashes, 25.12 more than 15, 26.08 eleven, and two security fixes for malicious project files | AlternativeTo (3p); Trustpilot (3p); KDE Discuss, bugs.kde.org (search); release notes 25.12, 26.08, 26.12 (3p) | Saved a second after each change, no project file to corrupt (`electron/project-file.ts:43-59`); the plan promises releases tested on a 60-minute 4K project (`docs/plan.md:66`), not yet shown here |
| **B. Hard to learn, UI** | 5 | "its UI is confusing and hard to use and it crashes frequently" (AlternativeTo, 2026-04-27); "Crappy on the usability side." (2026-03-26); "Kdenlive really need to improve the UI/UX." (2026-12-16); "Kdenlive can sometimes feel a bit complex." (KDE Discuss, 2026-05-25); a docked window of 9 or more widgets and a menu of 10 (§2.1); the dock system was replaced in 25.12 and old layouts no longer load | AlternativeTo (3p); KDE Discuss (the 2026-05-25 quote as kept in `free-and-open-editors.md`) | One screen, nothing to set up; first cut in two steps (§3.1) |
| **C. Mac quality** | 5 | A user on a Mac M5 with macOS 26.3: the menu bar did not show, title colours could not be changed, "I have experienced so many problem with the MACOS version that I gave up" (KDE Discuss, 2026-07-19, Kdenlive 26.4.3, no answer in the thread); another poster: macOS is "the most untested platform" (2026-07-20); a 26.08.0 Apple-silicon install crashed on leaving Quick Setup (search); the installer is not notarised and needs a right-click to open (INST); the requirements page says Apple silicon in one line and Intel on 14.4 in another | KDE Discuss (3p, search); INST (3p) | One download for a Mac from macOS 13, Apple chip or Intel (README) |
| **D. Windows quality** | 3 | 26.04.1 crashed at start on Windows 10 while 25.12.3 launched (search); a Windows 11 crash traced to Smart App Control (26.04.2 thread, search); a roughly 10-second delay when saving a frame (KDE Discuss, 2026-07-20); a Store release is "soon" (state of Kdenlive 2026) | KDE Discuss (3p, search); SOK (3p) | One download per system (README); no Python |
| **E. Slow, no GPU** | 4 | "timeline playback uses the CPU" (the manual's own requirements page); effects and compositing run on the CPU and the GPU is used only to encode, bug 512987 closed as not a bug; a request for full GPU support opened 2026-11-13 (GitLab #2258, 4 votes); a bug of a slow timeline when grading 4K clips on mid-range hardware (bugs.kde.org 506606); a review says missing hardware acceleration slows renders (3p, search) | the manual (3p); bugs.kde.org, GitLab (3p); review summaries (search) | The export uses the computer's hardware encoder (`export/export-video.ts:118-119`); one smooth-playback copy |
| **F. Setup for AI and hardware** | 5 | Python first, about 2 GB for Whisper and a 1.4 GB model, about 10 GB for SeamlessM4T; the Flatpak blocks pip; "I need a step by step." (KDE Discuss, 2025-04-30, in `free-and-open-editors.md`); an NVIDIA 590 driver broke acceleration and an AppImage showed "no hardware encoder found" on an AMD card (search) | the manual (3p); KDE Discuss (search) | One download inside the app (the plan promises its size shown first, `docs/plan.md:67`) |
| **G. Basic features missing; no templates** | 3 | "Some basic functions expected in a video editing app aren't there or don't work correctly." (AlternativeTo, 2025-03-14); "the effects, transitions and all that media has no preview" (2025-03-24; animated transition previews came in 26.04); a KDE Discuss reply on animated text and templates: "nothing is happening in this department due to different priorities" (KDE Discuss, 2026-05-25) | AlternativeTo (the 2025-03-14 and 2025-03-24 quotes, the first as kept in `free-and-open-editors.md`); KDE Discuss (as kept there) | Titles and lower thirds are 1.5; captions in two styles today |

**Ratings as read** (2026-12-17): AlternativeTo 3.8 of 5 from 91 ratings and 962 likes, with seven written reviews, whose displayed stars disagree with the page's embedded data (3p); Trustpilot 2.4 of 5 from 6 reviews, five shown (3p); G2 4.5 from 2 reviews and no cons listed, the seller page 0 reviews (search); SourceForge 5 of 5 from 25 reviews and Open Hub 4.0 from 14 ratings (search). VideoHelp's reviews page showed a human check and was **unreachable**; a Microsoft Store listing was not found; **Reddit** gave no thread through search and was not read.

Counts: 7 themes and 34 items in all. Items marked **(search)** were not read at their page.

## 5. What only we have

The rows say where Kdenlive has no counterpart, or only a slower route.

### 5.1 Only ours

| Kdenlive control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **(no control)** One-click **Clean up** with every pause shown before it is cut and spacing Tight, Natural or Relaxed | `words.ts:127-139`, `cleanup-panel.ts:20-22,45-48` | only ours: Kdenlive's route is the VOSK-only *Remove non-speech zones* in the Speech Editor; "auto cuts silences" (GitLab #247) has been open since 2019, 11 votes | Free | README, code |
| **(no control)** Possible "um"s underlined in the transcript, and **Hide ums in captions** | `words.ts:73,110,139` | only ours: the manual shows no filler feature | Free | README, code |
| **(no control)** A **Short** that follows the speaker, with a frame the person can drag | `words.ts:113-124`, `shorts/track.ts`, `shorts/frame-drag.ts` | only ours: Kdenlive has a vertical layout and profile but no follow-the-speaker (§2.8) | Free | README, code |
| **(no control)** **Smooth jump cuts**: a punch-in at each cut where a face is in frame | `words.ts:144-151`, `shorts/smooth-cuts.ts` | only ours | Free | README, code |
| **(no control)** **Word by word** captions with the lit word yellow, made on their own | `words.ts:106-110`, `preview/captions.ts:15,73` | only ours: the manual shows no word-level style; ASS tags by hand only | Free | README, code |
| **(no control)** Speech to text with no Python, no GPU and no model to choose: one download of about 670 MB, inside the app | README, `words.ts:51` | only ours: Kdenlive asks for Python, about 3.4 GB of add-ons and, for speed, an NVIDIA card | Free | README, code |
| **(no control)** Captions in English and 24 other European languages, written as the video opens | README, `words.ts:52` | only ours: Kdenlive's are on a button, in a dialog, after an install | Free | README, code |
| **(no control)** Runs on a Mac from macOS 13, Apple chip or Intel, on Windows 10 and 11 and on 64-bit Linux | README | only ours: Kdenlive 26.12 asks for macOS 14.4 on Intel, and the last Ventura build is 26.08.3 | Free | README, code |
| **(no control)** Self-updating, signed installer; Kdenlive's Mac copy is not notarised (open by right-click) | `update-notice.ts`, `words.ts:212-218` | only ours | Free | README, code |
| **(no control)** Saved whole a second after each change; no project file, no backup list | `electron/project-file.ts:43-59` | only ours: Kdenlive's autosave is configurable and its crashes are the first complaint (§4.2) | Free | README, code |
| **(no control)** The export names the place (**Wide**, **Short**) and sets format and −14 LUFS itself | `words.ts:176-191` | only ours: Kdenlive shows 26 controls and 50 presets | Free | README, code |
| **(no control)** HDR phone video is tone-mapped to SDR at open with nothing to set | `electron/ffmpeg-jobs.ts:89-95` | only ours: Kdenlive's own HDR handling is unseen | Free | README, code |
| **(no control)** A transcript a screen reader can use, with live announcements | `words.ts:75-87`, `transcript-view.ts:80-83` | only ours (Kdenlive's own state unseen) | Free | README, code |

## 6. Counts

Counts are by each row's first verdict word; rows with a second verdict count under the first. A row is one Kdenlive control, or a group of controls with the same verdict (the effect rows are one category each). **Rows from Kdenlive's own lists** are the menus (217 rows), the manual's key table (150 rows) and the source-only keys (2), the effect categories (30 rows for 253 + 243 entries), the compositions and the 50 render presets in 9 category rows.

| Group | Rows | same | better | missing | left out | unseen | only ours | from Kdenlive's lists |
|---|---|---|---|---|---|---|---|---|
| 2.1 Window, layouts, welcome screen, projects, settings | 24 | 4 | 6 | 9 | 4 | 1 | 0 | 0 |
| 2.2 Menus: all ten, every item | 217 | 23 | 9 | 145 | 38 | 2 | 0 | 217 |
| 2.3 Project Bin, import, clip properties, library, proxies, project settings | 18 | 3 | 0 | 12 | 3 | 0 | 0 | 0 |
| 2.4 Clip Monitor, Project Monitor, overlays, direct control, scopes | 13 | 1 | 1 | 10 | 1 | 0 | 0 | 0 |
| 2.5 Timeline: tracks, ruler, tools, edit modes, trimming, sequences, markers | 24 | 5 | 0 | 16 | 2 | 0 | 1 | 0 |
| 2.6 Effects, compositions and transitions | 43 | 1 | 2 | 30 | 10 | 0 | 0 | 35 |
| 2.7 Speech to text, the Speech Editor and subtitles | 12 | 4 | 5 | 3 | 0 | 0 | 0 | 0 |
| 2.8 AI and plugins: what is built in, what needs a download, what is absent | 10 | 0 | 4 | 4 | 1 | 0 | 1 | 0 |
| 2.9 Audio: mixer, recording, levels, effects | 9 | 1 | 1 | 7 | 0 | 0 | 0 | 0 |
| 2.10 Colour: effects, LUTs, scopes, the Color layout | 6 | 0 | 1 | 5 | 0 | 0 | 0 | 0 |
| 2.11 Titles, graphics and animation | 8 | 0 | 0 | 7 | 1 | 0 | 0 | 0 |
| 2.12 Keyboard shortcuts: the manual's whole list, then keys only in the source | 155 | 14 | 1 | 135 | 5 | 0 | 0 | 155 |
| 2.13 Render, presets, share, batch | 21 | 6 | 5 | 8 | 2 | 0 | 0 | 9 |
| 2.14 Configure Kdenlive, performance, platforms | 10 | 2 | 4 | 1 | 3 | 0 | 0 | 0 |
| 2.15 Price, licence, support, learning, what is new in 2025 and 2026 | 12 | 4 | 1 | 7 | 0 | 0 | 0 | 0 |
| 5.1 Only ours | 13 | 0 | 0 | 0 | 0 | 0 | 13 | 0 |
| **Total** | **595** | 68 | 40 | 399 | 70 | 3 | 13 | **416** |

**Against Kdenlive's own reference**

| Reference | Items in the source | In this file | Counted whole |
|---|---|---|---|
| Menu reference (10 pages) and `kdenliveui.rc` at v26.12.0 | 234 actions in 34 menus and submenus (some are toolbar or context actions, not menu items) | 217 rows, one per menu item the manual's pages and the menu file name; items with one verdict are sometimes joined | yes |
| Keyboard Shortcuts page | 150 table rows in 9 groups | one row each (§2.12) | yes |
| `mainwindow_actions.cpp` and `mainwindow.cpp` default keys | 67 distinct key bindings plus 27 track-select keys made by a loop | 2 keys the manual's page lacks | yes, for those two files only |
| Alphabetical list of video effects | 253 entries (Mac 242, Windows 245, Linux 237) | one row per category, names listed | yes |
| Alphabetical list of audio effects | 243 entries (Mac 102, Windows 131, Linux 178) | one row per category, first names listed | yes |
| Transitions list and the composition files | 14 manual entries; 12 composition files and 45 frei0r transition files in the source | 7 rows | partly (counted from the source, not row by row) |
| Render preset categories | 50 presets in 9 categories | 9 rows | yes |
| What's New page | 24.x to 26.12 | the 2025 and 2026 blocks are rows in §2.15 | yes for 25.04 to 26.12 |
| Each page of *Configure Kdenlive*, one control at a time | 12 pages | §2.14 names the groups only | **no** |
| Keys defined outside the two source files read | not read | not done | **no** |
| Each effect's parameters | not read | not done | **no** |

**Gaps ranked** (the order a person feels them; the five are in §1)

1. A multi-track timeline with trims and snapping.
2. Titles, effects, transitions, keyframes, transform, speed.
3. Audio: mixer, volume, fades, recording, Auto Duck, music.
4. Many files in and many formats out: bin, proxies, OTIO and subtitle import, chapters, range and queue, HEVC, ProRes, GIF, upload.
5. Colour, masks, keying and local background removal.
6. A menu bar and a keyboard-shortcut sheet on Windows and Linux (`electron/menu.ts:26-29`), and editable keys.
7. Workspace layouts for a full editor (the UI rebuild of 12-22).
8. Interface in more languages (Kdenlive's list **unseen**).

**Our side's own checks** (commit `23ee14d`; each line was read for this file)

| Row | Where |
|---|---|
| Undo and redo with ⌘Z, ⇧⌘Z, ⌘Y | `key-routing.ts:135-136` |
| Find with ⌘F; find again with ⌘G, back with ⇧⌘G | `key-routing.ts:137`, `key-routing.ts:71,110` |
| Play with Space | `key-routing.ts:139` |
| Split with S | `key-routing.ts:141`, `timeline-view.ts:256` |
| Delete or Backspace closes up | `key-routing.ts:142`, `timeline-view.ts:259-272` |
| No menu bar on Windows and Linux; Mac has one | `electron/menu.ts:26-29` |
| Export sizes 720p, 1080p, 4K and 5, 8, 40 Mb/s | `export/presets.ts:6,9` |
| Caption shapes 42/2/7 s/0.6 s and 18/1/2.5 s/0.35 s | `shared/transcript.ts:53,57` |
| Word-by-word lit word | `preview/captions.ts:15,73` |
| Autosave a second after a change | `electron/project-file.ts:43-59` |
| HDR to SDR tone map | `electron/ffmpeg-jobs.ts:89-95` |
| Hardware encoder tried first, software after | `export/export-video.ts:118-119` |
| Light and dark follow the system | `styles.css:14` |
| Undo and redo buttons, clean voice | `cleanup-panel.ts:24-25,27` |

## 7. Sources

### 7.1 How Kdenlive was read

The manual at `docs.kdenlive.org/en/` (the current, development version, whose *What's New* page runs to 26.12 and whose newest pictures are `2612`): about 230 pages read as text, among them the ten menu pages, *Keyboard Shortcuts*, *Timeline*, *Monitors*, *Effects and Filters* with its two alphabetical lists, the transitions list, *Speech to Text*, *Subtitles*, *Rendering*, *Plugins*, *Installation* and *What's New*. Kdenlive's source `src/kdenliveui.rc`, `src/mainwindow_actions.cpp` and `src/mainwindow.cpp` at tag `v26.12.0`, read for facts only (which menus, items and default keys exist): no code was copied into this file, since it is GPL-3.0; the repository's file tree at that tag was used to count transition, luma and effect files. The release announcements for 25.04, 25.12, 26.04, 26.08 and 26.12 at `kdenlive.org/news/releases/`; the *State of Kdenlive 2026* post. GitLab's issue API on `invent.kde.org` ordered by popularity, and bugs.kde.org's bug list with vote counts, both read-only. AlternativeTo's and Trustpilot's pages, and KDE Discuss threads. Pictures are the manual's own, saved in `local/ui-research/kdenlive/` (16 PNGs). Nothing of Kdenlive was installed, run or signed in to.

Which version each source documents: the manual 26.12 (menus 25.12 to 26.04 pictures; some pictures are older: the layout pictures are 23.04, the speech-editor picture is 24.12); the source 26.12.0; the release notes the version named; the issue lists as of 2026-12-17; reviews as dated.

### 7.2 Source keys

| Key | Source |
|---|---|
| UI, WS, WEL | manual: *User Interface*, *Workspace Layouts*, *Welcome and Splash Screen* (`user_interface.html`, `user_interface/…`) |
| MEN | the ten menu pages `user_interface/menu/*.html` and `src/kdenliveui.rc` (RC) at `v26.12.0` |
| KEY, KSRC | manual *Keyboard Shortcuts* page; `src/mainwindow_actions.cpp` and `src/mainwindow.cpp` at `v26.12.0` |
| MON, TL, ED, SEQ, GRP, MRK | manual *Monitors*, *Timeline*, *Editing*, *Sequence*, *Grouping*, *Markers* |
| BIN, CP, LIB, PRX, PS | manual *Project Bin*, *Clip Properties*, *Library*, *Proxy*, *Project Settings* |
| EF, EL, CMP, TRN, CLR | manual *Effects and Filters*, its alphabetical lists (`effects_and_filters/lists/video_effects_list.html`, `audio_effects_list.html`), *Compositions*, *Transitions* (`transitions_list.html`) |
| ST, SUB, PLG | manual *Speech to Text*, *Subtitles*, *Plugins* (configuration) |
| AUD, TTL, REN, CFG, INST | manual *Audio Tools*, *Titles*, *Rendering*, *Configure Kdenlive*, *Installation* |
| WN, RN | manual *What's New*; release announcements 25.04.0, 25.12.0, 26.04.0, 26.08.0, 26.12.0 |
| SOK | *State of Kdenlive 2026* (planet.kde.org, 2026-04-18) |
| BUG | bugs.kde.org bug list and bug pages; GitLab `invent.kde.org/multimedia/kdenlive/-/issues` |
| (a row's source list) | the pages its facts came from; where a section lists one set for every row, the set is the section's |
| (search) | a web-search summary only; the page itself was not read |
| (3p) | a third-party page, read |

### 7.3 What could not be seen

- **Kdenlive was not run.** Its speed, memory use, real look and the quality of Whisper and VOSK captions, Arndn and SAM2 are **unseen**. The pictures are the manual's, from several versions.
- **The manual lags in places**: it says "nine menus" and lists ten, the shortcut page leaves out some source keys (R, Shift+<), and the requirements page contradicts itself on the Mac. Where manual and source differ the row says so.
- **Keys**: only `mainwindow_actions.cpp` and `mainwindow.cpp` were read for defaults; the monitor's J, K, L and I, O are in the manual's page but their code was not read.
- **Configure Kdenlive**, **each effect's parameters** and the **Titler's every option** are named by group, not counted control by control (**not done**).
- **Reddit** gave no thread through search and was not read. **VideoHelp** returned a human check page, **unreachable**. **G2** and the **Microsoft Store** were not read (G2 only as a search summary; no Store listing was found). **Capterra** was not tried.
- **The GitLab issue page of #247** showed its text but not its status, labels or votes; the votes come from the API.
- **Release notes of 25.08.0** were not read (its items come from the manual's *What's New* page; its date is the tag's).
- **Ratings** are as shown on the day and are small samples (AlternativeTo's stars disagree with its own embedded data).
