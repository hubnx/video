# DaVinci Resolve (21 and 21.1), control by control against hubnx Video

Read 2026-12-16. Resolve 21 (April 2026) and 21.1 (September 2026), desktop on Mac, Windows and Linux; free version and Studio ($295) side by side. Our side is read from the code at commit `92528d5` (`git -C app rev-parse --short HEAD`). Method and rules follow `premiere.md` and `capcut.md` in this folder. The pictures and layout notes are in `local/ui-research/resolve.md`.

## 1. Conclusion

**What matters for a free full editor.** Resolve is the free editor we are measured against: eight pages (Media, Photo, Cut, Edit, Fusion, Color, Fairlight, Deliver), a multi-track timeline with every trim tool, a full colour suite, a compositor and an audio post suite, free up to UHD at 60 fps, no watermark. Anyone who calls us "a full editor" is compared to it. It is also **hard**: every review source in §4 puts the learning curve first, then crashes and hardware needs. Our promise, as easy as CapCut, is the part Resolve does least well, and a talking-head editor is where it is weakest.

**Where Resolve's free version is thin, and we are already better.** Every speech feature is **Studio only** ($295): Audio Transcription, Text-Based Editing in the Cut and Edit pages, Create Subtitles from Audio, Speaker Detection, IntelliScript, animated subtitles, Voice Isolation, Smart Reframe, and IntelliCut's AI Remove Silence (S21; RM p1017, p1275). Ours do these for free, on the computer, with no account: captions in English and 24 other European languages (Resolve Studio: 14 base languages and 43 more in a download), edit by transcript, one-click pause removal, clean voice, a vertical short that follows the speaker, 4K export with no watermark. Resolve 21 also asks for Apple silicon on a Mac, 16 GB of memory on Windows (32 GB with Fusion) and 32 GB on Linux; ours runs on an 8 GB Intel Mac. Resolve's free version does give away **Ripple Delete Silence** (a dialog of threshold, head and tail, with the silences shown in red) and **Dialogue Leveler**, so "we remove pauses" is not by itself a lead; we lead because it comes with the transcript, and because it is the first thing the person sees.

**The biggest gaps, in the order a person feels them** (details in §6):

1. **A real multi-track timeline**: tracks, ripple, roll, slip and slide trims, snapping, copy and paste, in and out points, markers, source and timeline viewers (§2.4, §2.5, §2.12). Plan: 1.5, with trimming itself not ranked.
2. **Titles, transitions, effects, keyframes, transform, crop and speed** (§2.6). Plan: titles 1.5, transitions 1.8, the rest not ranked.
3. **Audio beyond one voice**: volume and fades, a mixer, ducking, music, waveforms (§2.9). Plan: 1.8, deeper is Music's.
4. **Importing and exporting more than one file**: a media pool, many clips, proxies, multicam; HEVC, ProRes, GIF, audio-only, an export queue, direct upload; XML, AAF and EDL to move from another editor (§2.3, §2.13). Not ranked.
5. **Colour and compositing**: the Color page (wheels, curves, scopes, LUTs, HDR) and Fusion (§2.10, §2.11). Not ranked; the tree due 12-21 decides how deep.

**What Resolve's free version gives away that we must match** (S21 "Yes", or the manual does not mark it Studio): the Cut page, the Edit page's multi-track editing and trimming, the Color page's grade and Auto Color, Shot Matching, Gyroscopic Stabilization, Fusion effects and titles, Fairlight's mixer and voiceover recording, Dialogue Leveler, Ripple Delete Silence, project collaboration, a project library, up to UHD at 60 fps and no watermark. Where it charges, we should not: transcription, text-based editing, subtitles, voice isolation and reframing are the five that decide a first-time person's choice.

**Rows.** 795 rows in §2 against Resolve's controls: 71 *same*, 40 *better*, 495 *missing*, 176 *left out*, 1 *unseen* by verdict, and 11 more rows whose cost column is *unseen* (no source says if the free version has them). 534 of the rows come from Blackmagic's own lists: all 14 menus of the Menu Descriptions chapter (385 rows), the five Edit-page keyboard tables (127 key rows), and the S21 "Studio and iPad Features" list (179 desktop rows, grouped into the rows of §2.7 to §2.14). Counts by section are in §6.

**Not done, or not seen** (§7.3): Resolve was not installed or run, so its speed, its real look and the quality of its AI tools are **unseen**. No official default-shortcut sheet exists for 21; keys are counted whole for the Edit page only, and the Cut, Color, Fairlight, Fusion and Media pages' keys are **not done**. G2, Capterra, Trustpilot and Blackmagic's forum refused every fetch, so §4 rests on search-result summaries and third-party posts, each marked **(search)** or **(3p)**.

## 2. Every control, a row against ours

Columns: Resolve's control · ours today (with `file:line` at commit `92528d5`) · verdict (*same*; *better* and how; *missing* and when it's built, a `plan.md` release or "not ranked", meaning the tree due 12-21 hasn't placed it; *left out* and why) · cost (**Studio** = Blackmagic's Studio list S21 or a manual heading says "Studio Version Only"; **Free** = S21 says *Yes*; **unmarked** = neither says Studio, so I take it as in the free version, which is the manual's own convention; **unseen**) · source (§7). Where our app has one control and Resolve several, each Resolve control is its own row. Verdicts are counted by their first word (§6). A row with a second verdict counts under the first. `RM pNNN` is the Reference Manual's own page number.

### 2.1 Pages, panels, layout, projects (pictures `interface-overview.png`, `cut-page.png`, `edit-page.png`; RM p13–p96, pic)

Resolve is eight **pages**, a row of buttons along the bottom of the window, each a full workspace with its own panels (RM p13–p21). Photo is new in 21.

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Page bar: **Media** (import, organise, metadata, scene detect) | one screen; a video is opened by dropping it (**Choose a video** or drop one (`words.ts:18-22`)) | missing: many files, not ranked | unmarked | RM p13-p21, pic |
| Page bar: **Photo** (RAW stills, 21) | none | left out: stills are hubnx Photo's | unmarked | RM p13-p21, pic |
| Page bar: **Cut** ("a focused environment for fast editing", RM p654) | the whole app is a fast cut: transcript, split, delete, clean up | same: the same job for a talk; the Cut page has tracks, source tape and trim tools ours lacks (§2.4) | unmarked | RM p13-p21, pic |
| Page bar: **Edit** (the full editor, RM p814) | none: one timeline, one track | missing: 1.5; the UI rebuild of 12-22 lays out a full editor | unmarked | RM p13-p21, pic |
| Page bar: **Fusion** (node compositing) | none | missing: a node page is not in the plan; the tree due 12-21 decides how deep | unmarked | RM p13-p21, pic |
| Page bar: **Color** (grading) | none | missing: not ranked | unmarked | RM p13-p21, pic |
| Page bar: **Fairlight** (audio post) | none | missing: deeper audio is Music's side of the border (`docs/plan.md` › *Direction*) | unmarked | RM p13-p21, pic |
| Page bar: **Deliver** (render queue) | an **Export** dialog (`export-view.ts:115-117`) | better: one dialog with six lines, no queue to manage | unmarked | RM p13-p21, pic |
| Minimise the page bar, hide pages you don't use, hide page navigation, switch pages by keyboard (RM p13) | none | left out: one screen has no pages | unmarked | RM p13-p21, pic |
| **Workspace** menu: Show Panel in Workspace, Active Panel Selection, Dual Screen, Primary Display, Layout Presets (save and load), Reset UI Layout | one fixed layout: preview, transcript with clean-up panel, timeline | missing: the UI rebuild lays out panels | unmarked | RM p13-p21, pic |
| **Interface toolbar** on each page (show or hide Media Pool, Effects, Index, Inspector, Mixer, Metadata, Sound Library, Keyframes) | none | missing: not ranked | unmarked | RM p13-p21, pic |
| Panels and **panel focus** (a highlighted panel; Command-1, Command-2 choose Media Pool lists) | none | missing: not ranked | unmarked | RM p13-p21, pic |
| Resize panels by dragging their seams; **undock** a panel into a floating window; **single- vs dual-monitor** layouts (RM p55–p62) | none | missing: not ranked | unmarked | RM p13-p21, pic |
| **Video Clean Feed** to a second screen | none | left out: a finishing monitor feed | **Studio** | RM p13-p21, pic |
| Contextual (right-click) menus on clips, tracks and the Media Pool | none: buttons and keys only (`timeline-view.ts:273-278`) | missing: not ranked | unmarked | RM p13-p21, pic |
| **Skim playhead**: hold C and move the pointer over any viewer (RM p891) | none | missing: not ranked | unmarked | RM p13-p21, pic |
| Drag a timecode into a field, type timecode, scroll-wheel behaviour on the timeline, zoom around the pointer (RM p55–p72, p875) | none | missing: not ranked | unmarked | RM p13-p21, pic |
| **Undo** and **Redo** (Command-Z, Command-Shift-Z) | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | unmarked | RM p13-p21, pic |
| **History** submenu: a list of steps to go back to | **Undo** and **Redo** only | missing: a list of steps, not ranked | unmarked | RM p13-p21, pic |
| **Project Manager**: new, open, rename, delete, folders, search, posters, import and export `.drp` (RM p75–p96) | no project: a video opens its own edit (`words.ts:17-30`) | left out: a person's edit is its video; the file moves with the video | unmarked | RM p13-p21, pic |
| **Project libraries**: Local, Network, Cloud, and PostgreSQL | none | left out: a database for teams | unmarked | RM p13-p21, pic |
| **Saving**: Live Save, project backups, timeline backups, Revert to Last Save Version (RM p89–p92) | saved a second after every change (`electron/project-file.ts:43-59`) | better: nothing to set; M: a named backup | unmarked | RM p13-p21, pic |
| **Archive and restore** a project (`.dra`) | none | left out: a project is a video | unmarked | RM p13-p21, pic |
| **Project Notes** | none | left out | unmarked | RM p13-p21, pic |
| **Dynamic Project Switching** (multi-user, new in 21) | none | left out: Blackmagic's team workflow | unmarked | RM p13-p21, pic |
| **Single User Project / Multiple User Collaboration**; Blackmagic Cloud Project Server, Storage, Presentations, Organizations, Live Sync (RM p4252–p4306, p4343) | none | left out: Blackmagic's cloud and team tools; the free version has collaboration (BM1) | Free | RM p13-p21, pic |
| **Resolve Live** (live grading on a camera feed) | none | left out: a live-production tool | unmarked | RM p13-p21, pic |
| **Data Burn-In** (timecode and metadata over the picture) | none | left out: a finishing tool | unmarked | RM p13-p21, pic |
| **Extras Download Manager**: AI model packages, e.g. the Extended AI Transcription Support Package | models download once on first use, with a "first time only" line (`words.ts:51,157`) | better: nothing to open | **Studio** | RM p13-p21, pic |
| **Console** (diagnostics and Fusion scripts), **Create Diagnostics Log on Desktop** | the app writes its own log and a problem report the person can send (`words.ts:259-286`, `export-view.ts:211-224`) | same: the same idea | unmarked | RM p13-p21, pic |


### 2.2 Menus: all 14, every item (Blackmagic's own list, RM p4429–p4443; counted whole)

Blackmagic lists every menu item with a one-line description and a manual page. So Resolve's menus are counted here row by row (385 rows, each submenu item its own row). Our side: on the Mac, the app menu, File, Edit, Window and Help (`menu.ts:25-47`); on Windows and Linux no menu bar (`menu.ts:26-29`).

**DaVinci Resolve menu (6)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| DaVinci Resolve › About DaVinci Resolve | Mac: app menu › About (`menu.ts:32`) | same | unmarked | MEN |
| DaVinci Resolve › Preferences | Settings… ⌘, (`menu.ts:35`, `words.ts:221-245`) | same: a settings place; ours holds updates, counts and help only | unmarked | MEN |
| DaVinci Resolve › Keyboard Customization | none | missing: a shortcut editor, not ranked | unmarked | MEN |
| DaVinci Resolve › Check for Updates | Check for Updates… (`menu.ts:33`) | same | unmarked | MEN |
| DaVinci Resolve › Extras Download Manager | models download on first use (`words.ts:51,157`) | better: no manager to open | **Studio** | MEN |
| DaVinci Resolve › Quit DaVinci Resolve | Mac app menu › Quit (`menu.ts:39`) | same: on the Mac | unmarked | MEN |


**File menu (44: 30 items, 9 under Import, 5 under Export)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| File › New Project | no project: a video opens its own edit (`words.ts:17-30`) | left out: no project to name | unmarked | MEN |
| File › Open Recent Project | none | missing: a list of past edits, not ranked | unmarked | MEN |
| File › New Bin | none | missing: not ranked (one video) | unmarked | MEN |
| File › New Smart Bin | none | missing: not ranked | **Studio** | MEN |
| File › New Timeline | one timeline for the one video (`timeline-view.ts:54`) | missing: sequences, not ranked | unmarked | MEN |
| File › Close Current Timeline | none | left out: one timeline | unmarked | MEN |
| File › Close Photo Album | none | left out: stills are hubnx Photo's | unmarked | MEN |
| File › Close Project | none | left out: no project to close | unmarked | MEN |
| File › Save Project | saved a second after every change (`electron/project-file.ts:43-59`) | better: nothing to press | unmarked | MEN |
| File › Save Project As | none | left out: no project file to name | unmarked | MEN |
| File › Create Timeline Backup | none | missing: not ranked | unmarked | MEN |
| File › Revert to Last Save Version | none | missing: not ranked; undo is unlimited | unmarked | MEN |
| File › Import (submenu) | **Choose a video** or drop one (`words.ts:18-22`) | same: for one video | unmarked | MEN |
| File › Import › Bin | none | missing: not ranked | unmarked | MEN |
| File › Import › Media | **Choose a video** or drop one (`words.ts:18-22`) | same: one video; missing: several files, not ranked | unmarked | MEN |
| File › Import › Media from File | **Choose a video** or drop one (`words.ts:18-22`) | same | unmarked | MEN |
| File › Import › Lightroom Catalog | none | left out: stills | unmarked | MEN |
| File › Import › Timeline (AAF, EDL, XML, DRT, OTIO) | none | missing: not ranked (switching from another editor) | unmarked | MEN |
| File › Import › Fusion Composition | none | left out: no Fusion | unmarked | MEN |
| File › Import › Subtitles | none | missing: import an .srt, not ranked | unmarked | MEN |
| File › Import › Pre-conformed EDL | none | left out: finishing | unmarked | MEN |
| File › Import › Batch List From EDL | none | left out: finishing | unmarked | MEN |
| File › Import Project | none | left out: no project file | unmarked | MEN |
| File › Import Metadata To | none | missing: not ranked | unmarked | MEN |
| File › Export (submenu) | **Export** button opens one dialog (`words.ts:176-177`, `export-view.ts:115-117`) | same | unmarked | MEN |
| File › Export › Bin | none | left out | unmarked | MEN |
| File › Export › Timeline (AAF, EDL, XML, DRT) | none | left out: finishing; not ranked for Final Cut XML | unmarked | MEN |
| File › Export › Subtitles | **Captions: As a file (.srt)** at export (`words.ts:183`, `export-view.ts:202-206`) | same | unmarked | MEN |
| File › Export › Fusion Composition | none | left out | unmarked | MEN |
| File › Export › Current Frame as Still | none | missing: a still frame, not ranked (a thumbnail for YouTube would use it) | unmarked | MEN |
| File › Export Project | none | left out: no project file | unmarked | MEN |
| File › Export Metadata From | none | missing: not ranked | unmarked | MEN |
| File › Quick Export | **Export** button opens one dialog (`words.ts:176-177`, `export-view.ts:115-117`); the dialog opens with the right choices (`words.ts:178-185`) | same: two presses | unmarked | MEN |
| File › Project Manager | none | left out: see §2.1 | unmarked | MEN |
| File › Project Settings | the video's own size and rate; the short is 1080 × 1920 (`export/presets.ts:30`) | better: nothing to set up; M: a custom size, not ranked | unmarked | MEN |
| File › Project Notes | none | left out | unmarked | MEN |
| File › Single User Project | none | left out | unmarked | MEN |
| File › Multiple User Collaboration | none | left out: team workflow | Free | MEN |
| File › Media Management | none | left out: archives of many clips | unmarked | MEN |
| File › Reconform from Bins | none | left out: finishing | unmarked | MEN |
| File › Reconform from Media Storage | none | left out: finishing | unmarked | MEN |
| File › easyDCP | none | left out: cinema | unmarked | MEN |
| File › Dolby Vision | none | left out: HDR mastering | **Studio** | MEN |
| File › Blackmagic Cloud Account | none | left out: Blackmagic's cloud | unmarked | MEN |


**Edit menu (38: 35 items, 3 under Edit Options)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Edit › Undo | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | unmarked | MEN |
| Edit › Redo | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | unmarked | MEN |
| Edit › History | none | missing: a list of steps, not ranked | unmarked | MEN |
| Edit › Cut | text boxes only, through the Edit menu (`menu.ts:46`) | missing: 1.5 | unmarked | MEN |
| Edit › Ripple Cut | none | missing: 1.5 | unmarked | MEN |
| Edit › Cut Head (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Edit › Cut Tail (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Edit › Copy | text boxes only (`menu.ts:46`) | missing: 1.5 | unmarked | MEN |
| Edit › Copy Head (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Edit › Copy Tail (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Edit › Paste | text boxes only (`menu.ts:46`) | missing: 1.5 | unmarked | MEN |
| Edit › Paste Insert | none | missing: 1.5 | unmarked | MEN |
| Edit › Paste Attributes | none | missing: not ranked | unmarked | MEN |
| Edit › Paste Value (Color nodes) | none | missing: not ranked | unmarked | MEN |
| Edit › Remove Attributes | none | missing: not ranked | unmarked | MEN |
| Edit › Dolby Vision (copy and paste trim metadata) | none | left out: HDR mastering | **Studio** | MEN |
| Edit › Duplicate Clip or Current Timeline | none | missing: not ranked | unmarked | MEN |
| Edit › Duplicate Selection (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Edit › Delete Selected | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same | unmarked | MEN |
| Edit › Ripple Delete | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same | unmarked | MEN |
| Edit › Delete Gaps | none | left out: a cut part is only ever closed up, so there is no gap | unmarked | MEN |
| Edit › Select All | ⌘A in the transcript (`key-routing.ts:69`) | same: in the transcript | unmarked | MEN |
| Edit › Deselect All | Esc clears the selection (`key-routing.ts:95`) | same: in the transcript | unmarked | MEN |
| Edit › Select (adjacent clips submenu) | none | missing: 1.5 | unmarked | MEN |
| Edit › Insert | none | missing: 1.5 | unmarked | MEN |
| Edit › Overwrite | none | missing: 1.5 | unmarked | MEN |
| Edit › Replace | none | missing: 1.5 | unmarked | MEN |
| Edit › Place on Top | none | missing: 1.5 | unmarked | MEN |
| Edit › Ripple Overwrite | none | missing: 1.5 | unmarked | MEN |
| Edit › Fit to Fill | none | missing: 1.5 | unmarked | MEN |
| Edit › Append to End of Timeline | none | missing: 1.5 | unmarked | MEN |
| Edit › Multicam | none | missing: not ranked | unmarked | MEN |
| Edit › Insert Gap | none | missing: 1.5 | unmarked | MEN |
| Edit › Swap Clips Towards Left | none | missing: 1.5 | unmarked | MEN |
| Edit › Swap Clips Towards Right | none | missing: 1.5 | unmarked | MEN |
| Edit › Edit Options › Switch to Timeline After Edit | none | left out: one source | unmarked | MEN |
| Edit › Edit Options › Decompose Compound Clips on Edit | none | missing: not ranked | unmarked | MEN |
| Edit › Edit Options › Automatically Create Tracks on Edit | none | missing: 1.5 | unmarked | MEN |


**Trim menu (30)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Trim › Normal Edit Mode (selection mode) | the pointer acts directly (`timeline-view.ts:195-217`) | same | unmarked | MEN |
| Trim › Trim Mode | none | missing: not ranked | unmarked | MEN |
| Trim › Range Selection Mode (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Trim › Focus Mode (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Trim › Dynamic Trim mode | none | missing: J, K, L trimming, 1.5 | unmarked | MEN |
| Trim › Toggle Slip/Slide Mode | none | missing: not ranked | unmarked | MEN |
| Trim › Blade Edit Mode | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same: at the playhead, not by clicking the clip | unmarked | MEN |
| Trim › Trim Editor (Precision Trim Editor) | none | missing: not ranked | unmarked | MEN |
| Trim › Select Nearest | none | missing: not ranked | unmarked | MEN |
| Trim › Select All Clips Under Playhead | none | missing: 1.5 | unmarked | MEN |
| Trim › Edit Point Type | none | missing: not ranked | unmarked | MEN |
| Trim › Toggle V+A/V/A | none | missing: 1.5 | unmarked | MEN |
| Trim › Select Nearest Edit To | none | missing: not ranked | unmarked | MEN |
| Trim › Select Nearest Clip To | none | missing: not ranked | unmarked | MEN |
| Trim › Nudge | none | missing: 1.5 | unmarked | MEN |
| Trim › Trim Start | none | missing: not ranked | unmarked | MEN |
| Trim › Trim End | none | missing: not ranked | unmarked | MEN |
| Trim › Trim to Selection (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Trim › Extend Edit | none | missing: not ranked | unmarked | MEN |
| Trim › Extend Edit Selection To | none | missing: not ranked | unmarked | MEN |
| Trim › Move Edit Selection To | none | missing: not ranked | unmarked | MEN |
| Trim › Resize | none | missing: trim by dragging, not ranked | unmarked | MEN |
| Trim › Ripple | none | missing: not ranked | unmarked | MEN |
| Trim › Roll | none | missing: not ranked | unmarked | MEN |
| Trim › Slip Playhead To | none | missing: not ranked | unmarked | MEN |
| Trim › Fade In to Playhead | none | missing: 1.8 | unmarked | MEN |
| Trim › Fade Out to Playhead | none | missing: 1.8 | unmarked | MEN |
| Trim › Crossfade Selection (Fairlight) | none | missing: 1.8 | unmarked | MEN |
| Trim › Slip Audio | none | missing: not ranked | unmarked | MEN |
| Trim › Slip Eye (Stereo 3D) | none | left out: stereoscopic 3D | **Studio** | MEN |


**Timeline menu (47: 23 items, 24 in submenus)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Timeline › Add Transition | none | missing: 1.8 | unmarked | MEN |
| Timeline › Add Video Only Transition | none | missing: 1.8 | unmarked | MEN |
| Timeline › Add Audio Only Transition | none | missing: 1.8 | unmarked | MEN |
| Timeline › Select Clips › Forward | none | missing: 1.5 | unmarked | MEN |
| Timeline › Select Clips › Backward | none | missing: 1.5 | unmarked | MEN |
| Timeline › Select Clips › By Flag Color | none | missing: not ranked | unmarked | MEN |
| Timeline › Select Clips › By Marker Color | none | missing: not ranked | unmarked | MEN |
| Timeline › Select Clips › By Clip Color | none | missing: not ranked | unmarked | MEN |
| Timeline › Razor | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same: at the playhead, not by clicking | unmarked | MEN |
| Timeline › Split Clip | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same | unmarked | MEN |
| Timeline › Join Clip (undo a through edit) | - (a split goes away only by deleting a piece, `timeline-view.ts:259-272`) | missing: join two pieces, not ranked | unmarked | MEN |
| Timeline › Detect Scene Cuts | none | missing: not ranked (CapCut has it) | **Studio** | MEN |
| Timeline › AI Tools › Audio Assistant (auto mix) | the export evens loudness (evened to −14 LUFS, AAC 192 kb/s (`words.ts:191`)) | missing: mixing, 1.8 | **Studio** | MEN |
| Timeline › AI Tools › Create Subtitles from Audio | captions are written when a video opens (`words.ts:52`) | better: automatic and free; Resolve's is Studio only | **Studio** | MEN |
| Timeline › AI Tools › Speech Generator (text to speech) | none | missing: text to speech, not ranked | **Studio** | MEN |
| Timeline › Record Voiceover | none | missing: recording, sized in `docs/design/record.md`, after 1.4 | Free | MEN |
| Timeline › Audio › Bounce Selected Tracks in Place | none | missing: 1.8 | unmarked | MEN |
| Timeline › Audio › Bounce Mix to Track | none | missing: 1.8 | unmarked | MEN |
| Timeline › Audio › Flatten Audio Track Layers | none | missing: not ranked | unmarked | MEN |
| Timeline › Audio › Trim Audio Edits to Frame Boundaries | none | left out: our cuts are in exact flicks, never rounded (`shared/time.ts:2-3`) | unmarked | MEN |
| Timeline › Audio › Mute Selected Track | none | missing: 1.8 | unmarked | MEN |
| Timeline › Audio › Clear Mutes | none | missing: 1.8 | unmarked | MEN |
| Timeline › Audio › Solo Selected Tracks | none | missing: 1.8 | unmarked | MEN |
| Timeline › Audio › Clear Solo | none | missing: 1.8 | unmarked | MEN |
| Timeline › Audio › Layered Audio Editing | none | missing: not ranked | unmarked | MEN |
| Timeline › Audio › Audio Scrubbing | none | missing: not ranked | unmarked | MEN |
| Timeline › Audio › Loop Jog | none | missing: not ranked | unmarked | MEN |
| Timeline › Video › Clean Up Video Tracks | none | missing: 1.5 | unmarked | MEN |
| Timeline › Video › Switch to Camera Originals (ATEM) | none | left out: Blackmagic's live switcher | unmarked | MEN |
| Timeline › Video › Linked Move Across Tracks | none | missing: 1.5 | unmarked | MEN |
| Timeline › Video › Selection Follows Playhead | the piece under the playhead is the one Delete takes (`timeline-view.ts:269-271`) | same | unmarked | MEN |
| Timeline › Video › Ripple Timeline Markers | none | missing: markers, not ranked | unmarked | MEN |
| Timeline › Match Frame | none | left out: one source | unmarked | MEN |
| Timeline › Snapping | none | missing: snapping, 1.5 | unmarked | MEN |
| Timeline › Linked Selection | none | left out: picture and sound are one piece | unmarked | MEN |
| Timeline › Source Track Selector | none | left out: one source | unmarked | MEN |
| Timeline › Auto Select | none | missing: 1.5 | unmarked | MEN |
| Timeline › Track Lock | none | missing: 1.5 | unmarked | MEN |
| Timeline › Sync Lock | none | missing: 1.5 | unmarked | MEN |
| Timeline › Video Track Enable | none | missing: 1.5 | unmarked | MEN |
| Timeline › Output Blanking | none | left out: letterbox for finishing | unmarked | MEN |
| Timeline › Load Current Timeline into Source Viewer | none | left out: one timeline | unmarked | MEN |
| Timeline › Find Current Timeline in Media Pool | none | left out: one timeline | unmarked | MEN |


**Clip menu (29: 23 items, 6 in submenus)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Clip › New Compound Clip | none | missing: not ranked | unmarked | MEN |
| Clip › New Fusion Clip | none | left out: no Fusion | unmarked | MEN |
| Clip › New VFX Connect Clip | none | left out: Blackmagic's standalone Fusion | unmarked | MEN |
| Clip › Open in Timeline (nested) | none | missing: not ranked | unmarked | MEN |
| Clip › Decompose in Place | none | missing: not ranked | unmarked | MEN |
| Clip › Split Layers in Place | none | left out: layered image files | unmarked | MEN |
| Clip › Enable/Disable Clip | none | missing: 1.5 | unmarked | MEN |
| Clip › Link Clips | none | left out: picture and sound are one piece | unmarked | MEN |
| Clip › Change Clip Duration | none | missing: not ranked | unmarked | MEN |
| Clip › Clip Speed | none | missing: not ranked | unmarked | MEN |
| Clip › Fusion Referenced Compositions | none | left out | unmarked | MEN |
| Clip › Auto Align Clips | none | left out: syncs many cameras | unmarked | MEN |
| Clip › AI Tools › Dialogue Matcher | none | missing: not ranked (Music's border) | **Studio** | MEN |
| Clip › AI Tools › Voice Convert | none | missing: not ranked; an own-voice engine is planned for January (`docs/plan.md`, after the tree) | **Studio** | MEN |
| Clip › Audio Operations › Trim Audio Levels (1 or 3 dB) | none | missing: a volume control, 1.8 | unmarked | MEN |
| Clip › Audio Operations › **Ripple Delete Silence** (threshold, pre-head, post-tail, minimum to trip, crossfade) | **Clean up** (`words.ts:127-139`, `cleanup-panel.ts:20-22,45-48`) | better: pauses are chosen by Tight, Natural or Relaxed spacing, each shown before the cut, and put back one by one; Resolve's dialog marks the silences in red stripes and removes them in one press, on the sound's level alone, and is in the free version (RM p1155) | unmarked | RM p1155 |
| Clip › Audio Operations › EQ Matcher | none | missing: not ranked | **Studio** | MEN |
| Clip › Audio Operations › Level Matcher | none | missing: not ranked | **Studio** | MEN |
| Clip › Take Selector | none | missing: not ranked | unmarked | MEN |
| Clip › Finalize Take | none | missing: not ranked | unmarked | MEN |
| Clip › Multicam Cut | none | missing: not ranked | unmarked | MEN |
| Clip › Multicam Switch | none | missing: not ranked | unmarked | MEN |
| Clip › Render Cache | a smooth-playback copy is made for the one video (`words.ts:53`) | better: nothing to set | unmarked | MEN |
| Clip › Conform Lock Enabled | none | left out: finishing | unmarked | MEN |
| Clip › Conform Lock with Media Pool Clip | none | left out: finishing | unmarked | MEN |
| Clip › Find Clip in Media Pool | none | left out: one source | unmarked | MEN |
| Clip › Match Frame to Source Clip | none | left out: one source | unmarked | MEN |


**Mark menu (35)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Mark › Mark In | none | missing: for speech the selected words are the range | unmarked | MEN |
| Mark › Mark Out | none | missing: not ranked | unmarked | MEN |
| Mark › Mark Video In | none | left out: split edits need two tracks | unmarked | MEN |
| Mark › Mark Video Out | none | left out | unmarked | MEN |
| Mark › Mark Audio In | none | left out | unmarked | MEN |
| Mark › Mark Audio Out | none | left out | unmarked | MEN |
| Mark › Convert In and Out to Duration Marker | none | missing: not ranked | unmarked | MEN |
| Mark › Set In and Out from Duration Marker | none | missing: not ranked | unmarked | MEN |
| Mark › Clear In | none | missing: not ranked | unmarked | MEN |
| Mark › Clear Out | none | missing: not ranked | unmarked | MEN |
| Mark › Clear In and Out | none | missing: not ranked | unmarked | MEN |
| Mark › Clear Video In and Out | none | left out | unmarked | MEN |
| Mark › Clear Audio In and Out | none | left out | unmarked | MEN |
| Mark › Mark Clip | none | missing: not ranked | unmarked | MEN |
| Mark › Mark Selection | the transcript's selected words (`words.ts:78-84`) | same: for words | unmarked | MEN |
| Mark › Create SubClip | none | missing: 1.3 (long video to clips) in part | unmarked | MEN |
| Mark › Keyframe Timeline Mode | none | left out: colour grades | unmarked | MEN |
| Mark › Add Keyframe | none | missing: keyframes, not ranked | unmarked | MEN |
| Mark › Add Static Keyframe | none | missing: not ranked | unmarked | MEN |
| Mark › Delete Keyframe | none | missing: not ranked | unmarked | MEN |
| Mark › Delete All Keyframes | none | missing: not ranked | unmarked | MEN |
| Mark › Move Selected Keyframes Left | none | missing: not ranked | unmarked | MEN |
| Mark › Move Selected Keyframes Right | none | missing: not ranked | unmarked | MEN |
| Mark › Move Selected Keyframes Up | none | missing: not ranked | unmarked | MEN |
| Mark › Move Selected Keyframes Down | none | missing: not ranked | unmarked | MEN |
| Mark › Add Marker | none | missing: chapters for YouTube would use markers, not ranked | unmarked | MEN |
| Mark › Add and Modify Marker | none | missing: not ranked | unmarked | MEN |
| Mark › Modify Marker | none | missing: not ranked | unmarked | MEN |
| Mark › Delete Marker | none | missing: not ranked | unmarked | MEN |
| Mark › Delete All Markers | none | missing: not ranked | unmarked | MEN |
| Mark › Favorite Keywords | none | missing: not ranked | unmarked | MEN |
| Mark › Add Flag | none | missing: not ranked | unmarked | MEN |
| Mark › Clear Flags | none | missing: not ranked | unmarked | MEN |
| Mark › Delete All Flags | none | missing: not ranked | unmarked | MEN |
| Mark › Set Clip Color | none | missing: not ranked | unmarked | MEN |


**View menu (28)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| View › Bypass Color and Fusion | none | missing: with colour, not ranked | unmarked | MEN |
| View › Display Broadcast Safe Exceptions | none | left out: broadcast | unmarked | MEN |
| View › Source/Timeline Viewer | none | left out: one viewer | unmarked | MEN |
| View › Source Clip/Source Tape | none | left out: one source | unmarked | MEN |
| View › Toggle Source Timeline | none | left out | unmarked | MEN |
| View › Zoom (viewer) | the picture fits the box | missing: not ranked | unmarked | MEN |
| View › Zoom Around Mouse Pointer | none | missing: with timeline zoom | unmarked | MEN |
| View › Zoom Audio Waveform | none | missing: not ranked | unmarked | MEN |
| View › Safe Area | none | missing: title-safe overlays, 1.5 | unmarked | MEN |
| View › Rulers | none | missing: not ranked | unmarked | MEN |
| View › Guides | none | missing: not ranked | unmarked | MEN |
| View › Show Spelling Errors on Viewer | none | missing: 1.2.2 (correct a word) | unmarked | MEN |
| View › Switch Eye To | none | left out: stereoscopic 3D | unmarked | MEN |
| View › Viewer Overlay | none | missing: not ranked | unmarked | MEN |
| View › Show Duplicate Frames | none | left out: one source | unmarked | MEN |
| View › Show File Names | none | left out: one source | unmarked | MEN |
| View › Overlay Synced Audio File Names | none | left out | unmarked | MEN |
| View › Show Audio Track Layers | none | missing: not ranked | unmarked | MEN |
| View › Show Subtitle Regions | none | missing: not ranked | unmarked | MEN |
| View › Timeline Thumbnail Mode | none | left out: the Color page | unmarked | MEN |
| View › Timeline Thumbnail Info | none | left out | unmarked | MEN |
| View › Timeline Thumbnail Size | none | left out | unmarked | MEN |
| View › Show Current Clip With Handles | none | left out | unmarked | MEN |
| View › Show Markers | none | missing: not ranked | unmarked | MEN |
| View › Show Flags | none | missing: not ranked | unmarked | MEN |
| View › Timeline Scrolling | none | left out: Fairlight | unmarked | MEN |
| View › Show Preview Marks | none | missing: not ranked | unmarked | MEN |
| View › Enable Multiview Edit Preview | none | missing: not ranked | unmarked | MEN |


**Playback menu (30)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Playback › Use Optimized Media if Available | automatic smooth copy (`words.ts:53`) | better: nothing to switch | unmarked | MEN |
| Playback › Proxy Handling | automatic smooth copy (`words.ts:35,53`) | better: nothing to set up; M: a choice on a slow computer | unmarked | MEN |
| Playback › Timeline Proxy Resolution | none | missing: a choice on a slow computer, not ranked | unmarked | MEN |
| Playback › Photo Album Preview Resolution | none | left out: stills | unmarked | MEN |
| Playback › Render Cache | automatic (`words.ts:53`) | better | unmarked | MEN |
| Playback › Delete Render Cache | none | left out: the app removes its own copies | unmarked | MEN |
| Playback › Manage Render Cache | none | left out | unmarked | MEN |
| Playback › Fusion Memory Cache | none | left out: no Fusion | unmarked | MEN |
| Playback › Play Reverse (J) | none | missing: J, K, L, not ranked | unmarked | MEN |
| Playback › Stop (K) | **Play** / **Pause**, Space (`words.ts:296-297`, `key-routing.ts:139`) | same | unmarked | MEN |
| Playback › Play Forward (L) | **Play** / **Pause**, Space (`words.ts:296-297`, `key-routing.ts:139`) | same | unmarked | MEN |
| Playback › Pause/Start Playback | **Play** / **Pause**, Space (`words.ts:296-297`, `key-routing.ts:139`) | same | unmarked | MEN |
| Playback › Play Again | none | missing: not ranked | unmarked | MEN |
| Playback › Playback Post-Roll | none | left out | unmarked | MEN |
| Playback › Stop and Go to Last Position | none | missing: not ranked | unmarked | MEN |
| Playback › Record (Fairlight) | none | missing: recording, after 1.4 | unmarked | MEN |
| Playback › Fast Reverse | none | missing: not ranked | unmarked | MEN |
| Playback › Fast Forward | none | missing: not ranked | unmarked | MEN |
| Playback › Play Slow | none | missing: not ranked | unmarked | MEN |
| Playback › Fast Review | none | missing: not ranked | unmarked | MEN |
| Playback › Loop/Unloop | none | missing: not ranked | unmarked | MEN |
| Playback › Play Around/To | the edit plays with a second either side of a transcript cut (`docs/plan.md` 1.2.1) | same: for a transcript cut | unmarked | MEN |
| Playback › Timecode (increment, decrement) | none | missing: not ranked | unmarked | MEN |
| Playback › Go To (in, out, start, end, marker) | none | missing: not ranked | unmarked | MEN |
| Playback › Step One (a frame or a second) | arrows move by word, sentence or line in the transcript (`key-routing.ts:77-81`) | missing: frame step, not ranked | unmarked | MEN |
| Playback › Previous (clip, keyframe, marker, gap) | none | missing: not ranked | unmarked | MEN |
| Playback › Next (clip, keyframe, marker, gap) | none | missing: not ranked | unmarked | MEN |
| Playback › Jump Left (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Playback › Jump Right (Fairlight) | none | missing: not ranked | unmarked | MEN |
| Playback › Cintel Scanner | none | left out: a film scanner | unmarked | MEN |


**Fusion menu (12: 6 items, 6 under Import)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Fusion › Show Toolbar | none | left out: no Fusion page | unmarked | MEN |
| Fusion › Fusion Settings | none | left out | unmarked | MEN |
| Fusion › Reset Composition | none | left out | unmarked | MEN |
| Fusion › Macro Editor | none | left out | unmarked | MEN |
| Fusion › Import › Alembic Scene | none | left out: 3D | unmarked | MEN |
| Fusion › Import › FBX Scene | none | left out: 3D | unmarked | MEN |
| Fusion › Import › PSD | none | left out | unmarked | MEN |
| Fusion › Import › Shapes | none | left out | unmarked | MEN |
| Fusion › Import › SVG | none | missing: pictures over the video, 1.5 | unmarked | MEN |
| Fusion › Import › Tracks | none | left out | unmarked | MEN |
| Fusion › Import (submenu) | none | left out | unmarked | MEN |
| Fusion › Render All Savers | none | left out | unmarked | MEN |


**Color menu (34: 30 items, 4 under Stills)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Color › Nodes | none | missing: not ranked | unmarked | MEN |
| Color › Reset | none | missing: not ranked | unmarked | MEN |
| Color › Grade Version | none | missing: not ranked | unmarked | MEN |
| Color › Stills › Grab Still | none | missing: not ranked | unmarked | MEN |
| Color › Stills › Play Still | none | missing: not ranked | unmarked | MEN |
| Color › Stills › Previous Still | none | missing: not ranked | unmarked | MEN |
| Color › Stills › Next Still | none | missing: not ranked | unmarked | MEN |
| Color › Stills (submenu) | none | missing: not ranked | unmarked | MEN |
| Color › Apply Grade | none | missing: not ranked | unmarked | MEN |
| Color › Apply Active Layer | none | missing: not ranked | unmarked | MEN |
| Color › Append Node Graph | none | missing: not ranked | unmarked | MEN |
| Color › Step Timeline Wipe | none | missing: not ranked | unmarked | MEN |
| Color › Preview Memory | none | missing: not ranked | unmarked | MEN |
| Color › Original Memory | none | missing: not ranked | unmarked | MEN |
| Color › Memories | none | missing: not ranked | unmarked | MEN |
| Color › Apply Grade From One Clip Prior | none | missing: not ranked | unmarked | MEN |
| Color › Apply Grade From Two Clips Prior | none | missing: not ranked | unmarked | MEN |
| Color › Presets (HSL Qualifier) | none | missing: not ranked | unmarked | MEN |
| Color › Ripple Node Changes to Selected Clips | none | missing: not ranked | unmarked | MEN |
| Color › Ripple Node Changes to Current Group | none | missing: not ranked | unmarked | MEN |
| Color › Append Node to Selected Clips | none | missing: not ranked | unmarked | MEN |
| Color › Auto Color | none | missing: not ranked | Free | MEN |
| Color › Active Playhead | none | missing: not ranked | unmarked | MEN |
| Color › Tracker | none | missing: not ranked | unmarked | MEN |
| Color › Resolve Live | none | left out: live production | unmarked | MEN |
| Color › Printer Light Hotkeys | none | left out: film grading | unmarked | MEN |
| Color › Full Printer Light | none | left out | unmarked | MEN |
| Color › Half Printer Light | none | left out | unmarked | MEN |
| Color › Quarter Printer Light | none | left out | unmarked | MEN |
| Color › MultiMaster Trim Manager | none | left out: HDR mastering | **Studio** | MEN |
| Color › Dolby Vision (trim analysis) | none | left out | **Studio** | MEN |
| Color › HDR10+ (trim analysis) | none | left out | **Studio** | MEN |
| Color › HDR Vivid (trim analysis) | none | left out | **Studio** | MEN |
| Color › Automatically Link AMF for | none | left out: ACES finishing | unmarked | MEN |


**Fairlight menu (22: 17 items, 5 under Immersive Audio)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Fairlight › Bus Format | none | left out: Fairlight's bus routing; deeper audio is Music's | unmarked | MEN |
| Fairlight › Bus Assign | none | left out | unmarked | MEN |
| Fairlight › Presets Library | none | missing: not ranked | unmarked | MEN |
| Fairlight › Link Group | none | left out | unmarked | MEN |
| Fairlight › VCA Assign | none | left out | unmarked | MEN |
| Fairlight › Patch Input/Output | none | left out | unmarked | MEN |
| Fairlight › Test Tones Settings | none | left out | unmarked | MEN |
| Fairlight › Synchronization Settings | none | left out | unmarked | MEN |
| Fairlight › Input Monitor Style | none | missing: with recording | unmarked | MEN |
| Fairlight › Monitoring (mute, dim, mono) | none | missing: not ranked | unmarked | MEN |
| Fairlight › Exclusive Solo | none | missing: not ranked | unmarked | MEN |
| Fairlight › Immersive Audio › B-Chain Control | none | left out | **Studio** | MEN |
| Fairlight › Immersive Audio › Space View Scope | none | left out | **Studio** | MEN |
| Fairlight › Immersive Audio › Import Master (ADM) | none | left out | **Studio** | MEN |
| Fairlight › Immersive Audio › Export Master (ADM) | none | left out | **Studio** | MEN |
| Fairlight › Immersive Audio › Renderer Settings | none | left out | **Studio** | MEN |
| Fairlight › Immersive Audio (submenu) | none | left out: Atmos and surround | **Studio** | MEN |
| Fairlight › Automation | none | missing: volume keyframes, 1.8 | unmarked | MEN |
| Fairlight › Batch Fade Settings | none | missing: 1.8 | unmarked | MEN |
| Fairlight › Apply Batch Fades | none | missing: 1.8 | unmarked | MEN |
| Fairlight › View Clip Info Display | none | missing: not ranked | unmarked | MEN |
| Fairlight › Show Clip Gain Line | none | missing: a volume control, 1.8 | unmarked | MEN |


**Workspace menu (29)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Workspace › Switch to Page | none | left out: no pages | unmarked | MEN |
| Workspace › Show Page | none | left out | unmarked | MEN |
| Workspace › Show Page Navigation | none | left out | unmarked | MEN |
| Workspace › Show Panel in Workspace | none | missing: the UI rebuild | unmarked | MEN |
| Workspace › Active Panel Selection | none | missing: not ranked | unmarked | MEN |
| Workspace › Media Pool Windows | none | left out | unmarked | MEN |
| Workspace › Dual Screen | none | missing: not ranked | unmarked | MEN |
| Workspace › Primary Display | none | missing: not ranked | unmarked | MEN |
| Workspace › Video Clean Feed | none | left out | **Studio** | MEN |
| Workspace › Viewer Mode | none | left out | unmarked | MEN |
| Workspace › Fairlight Viewer | none | left out | unmarked | MEN |
| Workspace › Single Viewer Mode | none | left out: one viewer | unmarked | MEN |
| Workspace › Stream to visionOS | none | left out: immersive | unmarked | MEN |
| Workspace › Layout Presets | none | missing: not ranked | unmarked | MEN |
| Workspace › Reset UI Layout | none | missing: not ranked | unmarked | MEN |
| Workspace › Data Burn-In | none | left out | unmarked | MEN |
| Workspace › Gallery | none | missing: with colour | unmarked | MEN |
| Workspace › Keyword Manager | none | missing: not ranked | unmarked | MEN |
| Workspace › Manage Faces (face detection) | none | missing: not ranked | unmarked | MEN |
| Workspace › Scene Cut Detector | none | missing: not ranked | unmarked | MEN |
| Workspace › Timecode Window | none | missing: not ranked | unmarked | MEN |
| Workspace › Video Scopes | none | missing: with colour | unmarked | MEN |
| Workspace › Remote Grading | none | left out | **Studio** | MEN |
| Workspace › Remote Monitoring | none | left out | **Studio** | MEN |
| Workspace › Remote Rendering | none | left out | **Studio** | MEN |
| Workspace › Monitor Calibration | none | left out | unmarked | MEN |
| Workspace › Console | none | left out | unmarked | MEN |
| Workspace › Scripts | none | left out: scripting is Studio only since 21.1 | **Studio** | MEN |
| Workspace › Workflow Integrations | none | left out | **Studio** | MEN |


**Help menu (7)**

| Menu item | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Help › DaVinci Resolve Reference Manual | Mac: Help › Send Feedback…, Open-source Licenses, Source Code on GitHub (`menu.ts:41-45`); no manual | same: a Help menu; ours links the source | unmarked | MEN |
| Help › DaVinci Resolve Training | films on YouTube and guides on the site | same: the same job outside the app | unmarked | MEN |
| Help › DaVinci Control Panels Setup | none | left out: grading panels | unmarked | MEN |
| Help › Welcome to DaVinci Resolve | the start screen (`words.ts:17-30`) | same | unmarked | MEN |
| Help › Documentation (developer) | the source is linked from the app (`menu.ts:44`) | same | unmarked | MEN |
| Help › Create Diagnostics Log on Desktop | **Send a problem report** with the app's log (`words.ts:259-286`) | same | unmarked | MEN |
| Help › Deactivate License | no licence | better: nothing to activate or lose | **Studio** | MEN |


### 2.3 Media page, Media Pool, metadata, sync, conform (RM p352–p588, NF21; pictures `media-page.png`, `edit-media-pool.png`)

The Media page and the Media Pool (shared by Cut, Edit and Fairlight) hold what a person imports. Our app has no pool: the one video is the project.

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Media Storage** browser (volumes, folders, thumbnails) | the system file dialog (**Choose a video** or drop one (`words.ts:18-22`)) | missing: not ranked | unmarked | RM p352-p588 |
| **Media Pool**: bin list, **Power Bins**, **Smart Bins**, filter bins by colour tags, bins in separate windows (RM p371) | none | missing: not ranked | Free | RM p352-p588 |
| Media Pool **views**: Thumbnail, List, Metadata, Filmstrip; sort; search; navigable clip paths | none | missing: not ranked | unmarked | RM p352-p588 |
| **Thumbnail hover scrub** and **Live Media Preview** in the Source Viewer | none | missing: not ranked | unmarked | RM p352-p588 |
| **Media Pool tabbed layouts** and per-bin views (21) | none | missing: not ranked | unmarked | RM p352-p588 |
| **Star ratings** for clips, **keywords**, **custom metadata** fields, metadata groups, import and export of metadata (RM p417–p438) | none | missing: not ranked | unmarked | RM p352-p588 |
| **AI Clip Analysis**: face detection into People keywords | none | missing: not ranked | unmarked | RM p352-p588 |
| **Slate Finder and Slate ID** | none | left out: film slates | **Studio** | RM p352-p588 |
| **Audio Classification** for clips | none | missing: not ranked | **Studio** | RM p352-p588 |
| **Transcription column** in List view (21) | none | missing: not ranked | **Studio** | RM p352-p588 |
| **Metadata Editor**, **Inspector** and **Audio** panel on the Media page | the export's **Details** gives size, rate and Mb/s (`words.ts:189-191`) | missing: a panel of clip facts, not ranked | unmarked | RM p352-p588 |
| **Auto Sync Audio** to video by timecode, by waveform, by in/out points and markers; offset; detach synced audio (RM p452–p460) | none | left out: one recording; M: a second audio recording, not ranked | unmarked | RM p352-p588 |
| **Modifying clips and clip attributes**: frame rate, field order, input colour space, flags (RM p461–p475) | HDR is tone-mapped to SDR when the edit copy is made (`electron/ffmpeg-jobs.ts:89-95`) | missing: a choice of colour space, not ranked | unmarked | RM p352-p588 |
| **Importing and conforming timelines**: AAF, XML, EDL, OTIO, offline reference, relink, reel names (RM p476–p548; 95 sections) | none | missing: not ranked (switching from another editor) | unmarked | RM p352-p588 |
| **Scene detection** on the Media page (Scene Detect window, graph, cut list) | none | missing: not ranked | unmarked | RM p352-p588 |
| **Ingest from tape** and **Cintel film scanner** (RM p558–p588) | none | left out: tape and film | unmarked | RM p352-p588 |
| **Relink Media**, relink disk search, reconform | none | missing: not ranked | Free | RM p352-p588 |
| **Export Media Bin thumbnails as a PDF**, **project poster frames**, automatic smart bin for offline clips (21) | none | left out | unmarked | RM p352-p588 |
| Media Decode preference: use full-resolution media with AI tools, fall back if offline (21.1) | one edit copy is made for the export (`words.ts:36`) | left out: nothing to choose | unseen | RM p352-p588 |


### 2.4 Cut page: UI, tools, trimming, inspector, effects (RM p654–p812, pictures `cut-page.png`, `quick-export-dialog.png`)

Cut has a source viewer, two timelines (an **upper** one showing the whole programme, a **lower** one zoomed on the playhead), a toolbar of **smart edit** buttons and, on top, tabs for Media Pool, Sync Bin, Transitions, Titles, Effects and Keyframes. Blackmagic says it is "designed for speed" (RM p655). It is the page whose job ours most resembles.

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| Toolbar tabs: **Media Pool, Sync Bin, Transitions, Titles, Effects, Keyframes** | none | missing: the UI rebuild lays out panels | unmarked | RM p654-p812 |
| Toolbar right: **Quick Export**, **Full Screen**, **Mixer**, **Inspector** | **Export** button (`words.ts:176`); no full screen, mixer or inspector | same: for export; M for the rest | unmarked | RM p654-p812 |
| **Timeline resolution quick menu** (Custom opens Timeline Settings) | the video's own size; a short is 1080 × 1920 (`export/presets.ts:30`) | better: nothing to choose; M: a custom size, not ranked | unmarked | RM p654-p812 |
| **Optimized UI layouts for vertical editing** | the **Short (9:16)** switch re-frames the preview (`words.ts:113`) | same | unmarked | RM p654-p812 |
| **The Viewer**: single viewer, timecode, enhanced viewer, full-screen viewer, **Safe Area**, custom guides and snapping | **Preview** with its own play bar (`preview-view.ts:50-110`) | same: for the picture; M for safe area and guides, not ranked | unmarked | RM p654-p812 |
| **Playing and navigating**: Space, J, K, L, arrows, skim (RM p695) | **Play** / **Pause**, Space (`words.ts:296-297`, `key-routing.ts:139`); arrows move through the transcript (`key-routing.ts:77-81`) | same: for play; M for J, K, L and frame step | unmarked | RM p654-p812 |
| **Bypass Color Grades and Fusion** button | none | missing: with colour | unmarked | RM p654-p812 |
| **Export the current frame** from the viewer | none | missing: not ranked | unmarked | RM p654-p812 |
| **Audio Meter** | none | missing: 1.8 | unmarked | RM p654-p812 |
| **Upper timeline** (whole programme) and **lower timeline** (zoomed on the playhead) | one strip showing the whole video with a playhead (`timeline-view.ts:54`) | missing: a zoomed lower timeline, with timeline zoom (the UI rebuild) | unmarked | RM p654-p812 |
| **Tracks** (add, delete, enlarge; V1 to V2, audio) and **gaps** | one track (`timeline-view.ts:54`) | missing: 1.5 | unmarked | RM p654-p812 |
| **Timeline controls**: snapping, fixed or free playhead, lock, mute, disable tracks, audio trim view, markers | none | missing: 1.5 | unmarked | RM p654-p812 |
| **Audio Mixer** and **mute and solo** tracks for output | none | missing: 1.8 | unmarked | RM p654-p812 |
| **Replay** (live event replay) | none | left out: live production | unmarked | RM p654-p812 |
| **Smart Insert**, **Append**, **Ripple Overwrite**, **Close Up**, **Place on Top**, **Source Overwrite**, **Overwrite** (edit buttons with a **smart indicator** that shows where the clip will land) | none | missing: 1.5 | unmarked | RM p654-p812 |
| **Close Up** (the Cut page's one-click punch-in on the speaker, Neural Engine, listed in the 21 Cut page) | **Smooth jump cuts**: a punch-in at each cut, each one shortened or removed (`words.ts:144-151,170-173`, `shorts/smooth-cuts.ts`) | same: the same job; ours is automatic at the cuts, Resolve's is by hand per edit | unseen | RM p654-p812 |
| **Change Clip Duration** dialog | none | missing: not ranked | unmarked | RM p654-p812 |
| **Setting in and out points** by keyboard, pointer, or the duration field | select words in the transcript (`key-routing.ts:69-95`) | missing: for speech the selected words are the range | unmarked | RM p654-p812 |
| **Video-only and audio-only edits** | none | left out: picture and sound are one piece | unmarked | RM p654-p812 |
| **Drag and drop editing** (append, ripple overwrite, overwrite) | none | missing: 1.5 | unmarked | RM p654-p812 |
| **Copy, paste and remove attributes** between clips (21: Paste and Remove Attributes) | none | missing: not ranked | unmarked | RM p654-p812 |
| **Source Tape** (all clips as one reel) with **scope by folder**, and the **Boring Detector** | none | left out: one source; M: not ranked for the Boring Detector | unmarked | RM p654-p812 |
| **Sync Bin** multicam, Sync Clips window, resync misaligned clips | none | left out: one camera; M: multicam, not ranked | unmarked | RM p654-p812 |
| **Scene Cut Detection** in the Cut timeline | none | missing: not ranked | **Studio** | RM p654-p812 |
| **Subtitles in the Cut timeline**; **Create Subtitles from Audio** | captions appear when the video opens, free (`words.ts:52`) | better: automatic, no menu, no Studio licence | **Studio** | RM p654-p812 |
| **Audio Transcription and Text Based Editing** in Cut | **Transcript** with delete and put back (`words.ts:63-92`) | better: automatic and free; see §2.7 | **Studio** | RM p654-p812 |
| **Trim tools in Cut**: ripple trim, disable ripple trims, resize with ripple, roll, slip, split edits, trim or extend to the playhead, trim in the viewer, trim transitions in the viewer, trim with safe edit | none | missing: not ranked | unmarked | RM p654-p812 |
| **Dynamic Trimming using JKL** | none | missing: 1.5 | unmarked | RM p654-p812 |
| **Moving clips**: swap clips, ripple overwrite an entire clip, overwrite the middle or edges of other clips | none | missing: 1.5 | unmarked | RM p654-p812 |
| **Splitting clips**, **deleting parts of clips**, **disabling** and **muting** clips | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`); **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same: for split and delete; M for disable and mute, 1.5 | unmarked | RM p654-p812 |
| **Cut Inspector** tabs: **Video, Audio, Effects, Transition, Image, File** | the clip's choices sit in the clean-up and caption panels (`cleanup-panel.ts:18-81`, `words.ts:106-111`) | missing: an inspector, the UI rebuild | unmarked | RM p654-p812 |
| **Clip tools** (Cut): Transform, Crop, Dynamic Zoom, Composite, Speed, Stabilization, Lens Correction, Color, Audio, Effects Overlay (10) | punch-ins at cuts; a short's frame can be dragged (`words.ts:122,170`) | missing: not ranked; free position, scale and rotation, 1.5 | unmarked | RM p654-p812 |
| **Transitions in Cut**: dissolves with keyboard shortcuts, change to a cut, **smooth cuts**, other kinds, favourites, edit and remove, default transition | none | missing: 1.8 | unmarked | RM p654-p812 |
| **Smooth Cut** transition | **Smooth jump cuts** (punch-in) | same: the same job by another method; Resolve blends frames with Speed Warp (Studio) | unmarked | RM p654-p812 |
| **Titles in Cut**: add and edit titles | none | missing: 1.5 | unmarked | RM p654-p812 |
| **Resolve FX, video effects, audio effects, generators** in Cut; interactive overlays in the viewer | none | missing: not ranked | unmarked | RM p654-p812 |
| **Smart Reframe** (reframe to vertical, square) | **Short (9:16)** follows the speaker (`words.ts:113-124`, `shorts/track.ts`) | better: free, follows the speaker, the frame can be dragged and reset per piece (`shorts/frame-drag.ts`); Resolve's is Studio | **Studio** | RM p654-p812 |
| **Ripple Delete Silence** for the selected clip | **Clean up** (`words.ts:127-139`, `cleanup-panel.ts:20-22,45-48`) | better: see §2.2 (Clip menu) | unmarked | RM p654-p812 |
| **Voice Isolation** (Cut Audio tools) | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`) | better: free and local; quality against Resolve's is **unseen** | **Studio** | RM p654-p812 |
| **Dialogue Leveler** | none | missing: not ranked; the export evens the whole to −14 LUFS (`words.ts:191`) | Free | RM p654-p812 |
| **Music Remixer**, **Music Editor**, **Beat Detector** | none | missing: music is 1.8; remixing is Music's | **Studio** | RM p654-p812 |
| **Dialogue Separator**, **Ducker**, **Dialogue Matcher**, **Audio Assistant**, **Voice Convert**, **Speech Generator** (Cut Audio tools) | none | missing: ducking 1.8; the rest not ranked | **Studio** | RM p654-p812 |
| **Ducker Track FX** | none | missing: 1.8 | unmarked | RM p654-p812 |
| **Quick Export** with icons for user presets (RM p810): H.264 Master, HyperDeck, H.265 Master, ProRes 422 HQ, YouTube, Vimeo, TikTok, Presentations, Dropbox, Replay, ProRes 4444 XQ (picture) | **Export** dialog: **For:** Wide or Short, **Size:** 720p to 4K (`words.ts:178-185`) | better: for the two destinations people use, with nothing to pick; M: HEVC, ProRes, a direct upload, not ranked | unmarked | RM p654-p812 |
| **Voiceover** tool in Cut | none | missing: recording, after 1.4 | unmarked | RM p654-p812 |
| **ATEM Mini ISO project** import | none | left out: Blackmagic's switcher | unmarked | RM p654-p812 |


### 2.5 Edit page: layout, timeline, editing, marking, multicam, compound, trim, audio (RM p814–p1168; pictures `edit-page.png`, `edit-media-pool.png`)

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Edit page layout**: Media Pool, Effects Library, Edit Index, Sound Library, Keyframes; **Source** and **Timeline** viewers; Inspector, Metadata, Mixer (picture) | preview, transcript, timeline | missing: the UI rebuild lays out a full editor | unmarked | RM p814-p1168 |
| **Effects Library**: Toolbox (Video Transitions, Titles, Generators, Effects), OpenFX, Audio FX, Favorites (RM p814) | none | missing: not ranked | unmarked | RM p814-p1168 |
| **Edit Index** (a spreadsheet of every clip, with editable fields; EDL clip names, 21) | none | missing: not ranked | unmarked | RM p814-p1168 |
| **Markers panel** and timeline markers (colours, comments, duration markers; RM p1034) | none | missing: chapters for YouTube, not ranked | unmarked | RM p814-p1168 |
| **Source and Timeline viewers** with timecode toolbar, previous and next clip, simultaneous waveform in the Source Viewer, Cinema Viewer, viewer indicators, Fast Review | **Preview** with its own play bar (`preview-view.ts:50-110`); the strip shows the whole video (`timeline-view.ts:54`) | same: for one viewer; M: a Source Viewer, not ranked | unmarked | RM p814-p1168 |
| **Timeline viewer edit overlays**, copy and paste timecode | none | missing: not ranked | unmarked | RM p814-p1168 |
| **Inspector** on the Edit page: Video, Audio, Effects, Transition, Image, File; presets (21.1) | none | missing: an inspector, the UI rebuild | unmarked | RM p814-p1168 |
| **Timeline options**, **Tracks Index** (show and hide tracks, columns, 21), **tabbed** and **stacked timelines**, dual timelines in the Source Viewer, **Compare Timelines** (21.1: redesigned) | none | missing: sequences, not ranked | unmarked | RM p814-p1168 |
| **Creating timelines**: blank, stringout, by drag and drop, from bins, duplicate, disable, `.drt` import and export, backups (RM p858) | one timeline for the one video (`timeline-view.ts:54`) | missing: sequences, not ranked | unmarked | RM p814-p1168 |
| **Timeline settings** per timeline (format, monitoring, output, colour) | the video's own | better: nothing to set up | unmarked | RM p814-p1168 |
| **Snapping** and **zooming** (zoom around the pointer, scroll wheel, resize track regions) | none | missing: snapping 1.5; zoom with the UI rebuild | unmarked | RM p814-p1168 |
| **Timecode display** shows frames, subframes or audio samples (21) | minutes and seconds (`preview-view.ts:19-21`) | missing: frames and timecode, not ranked | unmarked | RM p814-p1168 |
| **Duplicate frame detection** | none | left out | unmarked | RM p814-p1168 |
| **Drag and drop editing** (single, several, video-only or audio-only, insert), from the file system, with handles, by timecode (RM p910) | none | missing: 1.5 | unmarked | RM p814-p1168 |
| **Three- and four-point editing**, source track selector, destination track controls, Insert F9, Overwrite F10, Replace F11, Place on Top F12, Ripple Overwrite, Fit to Fill, Append (RM p988) | none | missing: 1.5 | unmarked | RM p814-p1168 |
| **Selecting** clips (by marker, flag or clip colour; forward or backward on one track or all) and **selecting edits** | a punch-in is picked by clicking it on the strip (`timeline-view.ts:150-157`) | missing: 1.5 | unmarked | RM p814-p1168 |
| **Locking tracks**, **position lock** | none | missing: 1.5 | unmarked | RM p814-p1168 |
| **Disable and re-enable clips**, **delete clips**, **delete multiple gaps at once** | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same: for delete; L for gaps | unmarked | RM p814-p1168 |
| **Audio/video linking**: linked selection, linked move across tracks, unlink and relink, slip audio sync (RM p936–p941) | picture and sound are one piece | left out: nothing to link | unmarked | RM p814-p1168 |
| **Marking and finding** clips: markers, flags, clip colours, **Find** in the timeline, **Match Frame** (RM p1034–p1059) | **Find** in the transcript (⌘F, ⌘G; `words.ts:93-104`, `key-routing.ts:69-71,106-114`) (words only) | same: for words in the transcript; M for clips | unmarked | RM p814-p1168 |
| **Multicam editing**: create, audio options (reference audio, all tracks per angle, 21), log, **SmartSwitch** (Studio), keyboard controls for up to 25 angles (21.1), split at timecode gaps | none | missing: not ranked | unmarked | RM p814-p1168 |
| **Multicam SmartSwitch** | none | missing: not ranked | **Studio** | RM p814-p1168 |
| **Take selectors**, **compound clips**, **nested timelines**, decompose, match frame | none | missing: not ranked | unmarked | RM p814-p1168 |
| **Trimming** on the Edit page: Trim mode, Selection mode, dynamic trim, slip and slide, Precision Trim Editor (direct dragging in the viewer, 21.1), timecode entry, multi-up display (RM p1086) | none | missing: not ranked | unmarked | RM p814-p1168 |
| **Edit page audio**: compatible formats, channel assignment, subframe editing, volume in the Inspector or on the timeline, **Normalize Audio Volume**, volume keyframes, **fade handles**, **crossfades**, audio compound clips, variable-speed playback, audio filters (RM p1120) | none; the export evens loudness (`words.ts:191`) | missing: a volume control, 1.8 | unmarked | RM p814-p1168 |
| **Audio Mixer** (levels, pan, mute, solo, FX, EQ, Dynamics) and **meters** | none | missing: 1.8 | unmarked | RM p814-p1168 |
| **Media Management** (RM p1168) | none | left out: archives of many clips | unmarked | RM p814-p1168 |


### 2.6 Editing effects: speed, transitions, titles, compositing, keyframes, stabilisation (RM p1170–p1320; the "Editing Effects" chapters; NF21)

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Retime**: Change Clip Speed, Retime Controls, Retime Curve (keyframes and ease options, 21), speed ramps, freeze frame, reverse, optical-flow and Speed Warp frames (Speed Warp is Studio) | none | missing: not ranked | unmarked | RM p1170-p1320 |
| **Speed Warp** retiming (Neural Engine) | none | missing: not ranked | **Studio** | RM p1170-p1320 |
| **Transform** (position, zoom, rotation, pitch, yaw, flip), **Cropping**, **Dynamic Zoom**, **Composite mode and opacity**, **Distortion**, **Lens Correction** | a short's frame can be dragged, never rotated or scaled by hand (`words.ts:122,170-173`, `shorts/frame-drag.ts`); a punch-in is a fixed zoom at a cut (`shorts/smooth-cuts.ts`) | missing: free position and scale, 1.5; the rest, not ranked | unmarked | RM p1170-p1320 |
| **Stabilization** (Classic, Perspective, Similarity) and **Gyroscopic Stabilization** | none | missing: not ranked | Free | RM p1170-p1320 |
| **Video transitions**: Cross Dissolve, Dip to Color, Wipes, Iris, Smooth Cut; edit, replace, set default transition, apply to all (RM p1210) | none | missing: 1.8 | unmarked | RM p1170-p1320 |
| **Audio crossfades** and fade handles | none | missing: 1.8 | unmarked | RM p1170-p1320 |
| **Titles**: Text, Text+, Scroll, Lower Thirds, Fusion Titles; Font Browser (21), spell check, emoji and colour fonts, OGraf and Lottie templates (21) | captions only; one style, one yellow highlight (`preview/captions.ts:15`) | missing: titles 1.5 | unmarked | RM p1170-p1320 |
| **Generators**: solid colour, gradients, Four Colour, Noise, Bars, Counter, Lens Flare, Pattern (Fusion) | none | missing: not ranked | unmarked | RM p1170-p1320 |
| **Adjustment clips** and **Fusion clips** | none | missing: not ranked | unmarked | RM p1170-p1320 |
| **Keyframes** (Inspector, Keyframes panel and timeline, curve editor, ease in and out) | none | missing: 1.5 for position and scale | unmarked | RM p1170-p1320 |
| **Resolve FX** (the free version has a set; 47 more are listed Studio in S21) | none | missing: not ranked | unmarked | RM p1170-p1320 |
| **OpenFX plug-ins** (third-party, free version uses Resolve's renderer; Studio adds the OpenFX renderer) | none | left out: a plug-in system is a second app's job | unmarked | RM p1170-p1320 |
| **Effects favourites**, drag and drop onto a clip, onto a track, onto a gap | none | missing: not ranked | unmarked | RM p1170-p1320 |
| **Compound clips**, **Fusion Composition** from a clip, **Nested timelines** | none | missing: not ranked | unmarked | RM p1170-p1320 |
| **Auto-reframe** "Smart Reframe" aspect-ratio change per clip | **Short (9:16)** follows the speaker (`words.ts:113-124`, `shorts/track.ts`) | better: see §2.4; ours is free and follows the speaker | **Studio** | RM p1170-p1320 |
| **Dynamic zoom ease, Stills, Freeze, Timelapse** | none | missing: not ranked | unmarked | RM p1170-p1320 |
| **Replace Clip** keeping the effects | none | missing: not ranked | unmarked | RM p1170-p1320 |


### 2.7 Transcription, text-based editing, subtitles and captions (RM p1017–p1033, p1260–p1316; NF20, NF21; S21)

This is the part of Resolve closest to our whole app. All of it is **Studio** (S21 "Subtitles and Transcriptions from Audio", "Speaker Detection from Audio", "IntelliScript", "Subtitle animation"). The rows say so; the free version does none of it. How the rival tools compare on edit by transcript: `edit-by-transcript.md`.

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Audio Transcription** of clips, timelines, bins; language list (14 base + 43 in the Extended AI Transcription Support Package, RM p1026) | **Writing captions…** at open: English and 24 other European languages, on this computer, free (`words.ts:52`, README) | better: free and offline after a 670 MB model; M: Chinese, Japanese, Korean and about 30 more languages, not ranked | **Studio** | RM p1017-p1033, S21 |
| **Transcription window**: the transcript beside the viewer, click a word to seek, scrolling follows playback | **Transcript** with a highlighted word following playback (`transcript-view.ts:80-83`, `words.ts:63-92`) | same | **Studio** | RM p1017-p1033, S21 |
| **Search and Replace** in the transcript (Contains or Full Word) | **Find** in the transcript (⌘F, ⌘G; `words.ts:93-104`, `key-routing.ts:69-71,106-114`) | same: for search; M for replace-all, 1.2.2 (correct a word) | **Studio** | RM p1017-p1033, S21 |
| **Speaker Detection** (project-wide, names, colours) and **Display Speakers** | none | missing: two people, 1.4 | **Studio** | RM p1017-p1033, S21 |
| **Select words**, then **Edit / Delete (orange strike-through) / Undelete / Copy / Assign To** by right-click | select by dragging; **Cut** (Delete) and **Put back** (Enter) (`words.ts:63-92`, `key-routing.ts:69-114`) | same: the same two actions; ours shows a cut word as struck through | **Studio** | RM p1017-p1033, S21 |
| **Remove Silent Portions** (the transcript shows "…" for each pause) | **Clean up**: each pause is a mark in the transcript, shown before it is cut (`words.ts:127-139`) | same | **Studio** | RM p1017-p1033, S21 |
| **Create Subclip** and **Marker** from words | none | missing: not ranked | **Studio** | RM p1017-p1033, S21 |
| **Place on Top, Insert, Append** selected words into the timeline | none | left out: one timeline, one video | **Studio** | RM p1017-p1033, S21 |
| **Timeline Transcription mode**: cut, copy, paste in the transcript and the timeline follows (Cut and Edit pages) | cut and put back, no paste, because the video is one piece (`words.ts:63-92`) | same: for cut; L for paste | **Studio** | RM p1017-p1033, S21 |
| **Export transcript** as .txt, with speaker names and timecode | **As a file (.srt)** only (`export-view.ts:202-206`, `export/srt.ts`) | missing: a plain-text transcript, 1.2.2 | **Studio** | RM p1017-p1033, S21 |
| **Import SRT** as a transcript; **external word timing** for a transcript (21) | none | missing: not ranked | **Studio** | RM p1017-p1033, S21 |
| **IntelliScript**: a .txt or Final Draft (.fdx, 21) script becomes a timeline from the clips that match | none | left out: our person speaks first, writes later; M: not ranked | **Studio** | RM p1017-p1033, S21 |
| **Create Subtitles from Audio** (dialog: Language, Caption Preset, Max Characters per Line, Lines, Gap Between Subtitles; RM p1275) | captions made at open, no dialog; shapes: 42 characters, 2 lines, 7 s, a 0.6 s pause; short 18, 1 line, 2.5 s, 0.35 s, 3 words (`shared/transcript.ts:53,57`) | better: no dialog to fill in; M: the person can't change the shape, 1.2.2 | **Studio** | RM p1017-p1033, S21 |
| **Subtitle tracks** (up to 3 regions), **Subtitle Inspector** (text, timing), **Find and Replace** and **fade controls** (21) | the transcript is the one place to correct words (`words.ts:63-92`) | same: for the text; M for timing and styles, 1.6 | unmarked | RM p1017-p1033, S21 |
| **Caption presets** (Standard, Netflix, Teletext; CEA-608, 708, SDH) | none | left out: broadcast caption standards; ours are YouTube, TikTok and Reels shapes | unmarked | RM p1017-p1033, S21 |
| **Subtitle styling** (font, colour, outline, position, per track) | **Subtitles** or **Word by word**, one yellow highlight (`words.ts:106-110`, `preview/captions.ts:15`) | missing: caption styles, 1.5 | unmarked | RM p1017-p1033, S21 |
| **AI Animated Subtitles** (the Word Highlight template, 20) | **Word by word** captions (`words.ts:106-110`, `preview/captions.ts:15`) | same: the same look, free | **Studio** | RM p1017-p1033, S21 |
| **Import and export subtitles** (.srt, .vtt, .ass; burn in at render, separate file, or embedded in the file) | **Captions: As a file (.srt)** at export (`words.ts:183`, `export-view.ts:202-206`); **Captions: In the video** at export (`words.ts:183`) | same: for .srt and burn-in; M: .vtt and embedded tracks, not ranked | unmarked | RM p1017-p1033, S21 |
| **Translate subtitles** | none | missing: 1.6 | unmarked | RM p1017-p1033, S21 |
| **Caption fonts**: font browser, emoji and colour fonts (21) | one caption font | missing: 1.5 | unmarked | RM p1017-p1033, S21 |


### 2.8 DaVinci Neural Engine and other AI tools (S21; NF20; NF21; RM chapters on each)

Every row here but Auto Color, Gyroscopic Stabilization, Shot Matching and Dialogue Leveler is **Studio** (S21 rows marked "(6) Uses DaVinci Neural Engine AI", and the Neural Engine table). Resolve 21 asks for 16 GB of video memory for "advanced AI" on Windows and 16 GB of memory on a Mac (readme, 21.1).

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Magic Mask** (v2: people, objects, a Paint tool) | none | missing: background removal, 1.7 | **Studio** | S21, NF20, NF21 |
| **Depth Map** v2 | none | missing: not ranked | **Studio** | S21, NF20, NF21 |
| **Smart Reframe** | **Short (9:16)** follows the speaker (`words.ts:113-124`, `shorts/track.ts`) | better: free; follows the speaker through a cut (`shorts/track.ts`) | **Studio** | S21, NF20, NF21 |
| **Voice Isolation** | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`) | better: free and local; quality against Resolve's is unseen | **Studio** | S21, NF20, NF21 |
| **Music Remixer**, **Music Editor**, **Show Music Beats** | none | missing: music is 1.8; remixing is Music's | **Studio** | S21, NF20, NF21 |
| **Dialogue Separator**, **Dialogue Matcher**, **Dialogue Leveler** | none | missing: Leveler not ranked; the export evens loudness (@loud) | Free | S21, NF20, NF21 |
| **Fairlight Audio Assistant** (auto mix) | none | missing: not ranked | **Studio** | S21, NF20, NF21 |
| **Speech Generator** (text to speech, 21) and **Voice Convert** (needs 8 GB of video memory) | none | missing: not ranked; Music's own-voice engine is its own ranked gate | **Studio** | S21, NF20, NF21 |
| **IntelliCut** (AI Remove Silence, Checkerboard, ADR cues, EQ and Level Matcher) | **Clean up** (`words.ts:127-139`, `cleanup-panel.ts:20-22,45-48`) | better: free; the pause is seen and chosen before it is cut | **Studio** | S21, NF20, NF21 |
| **IntelliSearch** (21: search clips by meaning) | **Find** in the transcript (⌘F, ⌘G; `words.ts:93-104`, `key-routing.ts:69-71,106-114`) | missing: search clips by what is said or seen, not ranked | **Studio** | S21, NF20, NF21 |
| **IntelliTrack** point tracker, **Surface Tracker** | none | missing: not ranked | **Studio** | S21, NF20, NF21 |
| **Multicam SmartSwitch** | none | missing: two people, 1.4 (one camera) | **Studio** | S21, NF20, NF21 |
| **Scene cut detection** | none | missing: not ranked | **Studio** | S21, NF20, NF21 |
| **SuperScale** (3x, 4x; RTX Video on some PCs) | none | missing: not ranked | **Studio** | S21, NF20, NF21 |
| **UltraNR** and **spatial and temporal noise reduction**, **Speed Warp**, **Motion Blur** | none | missing: not ranked | **Studio** | S21, NF20, NF21 |
| **Deinterlacing** (Neural Engine) | none | missing: not ranked | **Studio** | S21, NF20, NF21 |
| **Auto Color** | none | missing: with colour, not ranked | Free | S21, NF20, NF21 |
| **Shot Matching** | none | missing: with colour | Free | S21, NF20, NF21 |
| **Analyzing for People**, **Audio classification**, **SlateFinder and SlateID**, **Face Age Transformer**, **Face Reshaper**, **Blemish Removal**, **Beauty**, **CineFocus**, **UltraSharpen**, **Motion Deblur** (21 additions) | none | left out: film and beauty tools; ours is spoken video | **Studio** | S21, NF20, NF21 |
| **Object Removal**, **Patch Replacer**, **Relight** | none | missing: not ranked | **Studio** | S21, NF20, NF21 |
| **AI assistant integration** (MCP: Claude, Claude Code, ChatGPT Codex; 21.1) | **model switcher**: free models on the computer, online models on the user's own key (`docs/plan.md`) | missing: 1.9 | **Studio** | S21, NF20, NF21 |


### 2.9 Audio: Fairlight page and Edit-page audio (RM Fairlight chapters; S21)

Fairlight is a full audio post suite. Most of it is outside a talking-head editor's job; the rows say which parts we meet and when.

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Fairlight page layout**: meters, audio timeline, mixer with channel strips and faders (`fairlight-page.png`) | none | missing: deeper audio is Music's side | unmarked | RM Fairlight chapters, pic |
| **Audio tracks**: mono, stereo, 5.1, 7.1, adaptive; **buses** and sends; **track destination mapping** | one sound | missing: more tracks, 1.5 | unmarked | RM Fairlight chapters, pic |
| **Mixer**: faders, pan, mute, solo, record arm, input, EQ, dynamics, effect inserts, VCA, loudness meter | none | missing: 1.8 | unmarked | RM Fairlight chapters, pic |
| **Clip gain, volume, fade handles, crossfades, normalize** | none | missing: 1.8 | unmarked | RM Fairlight chapters, pic |
| **Equalizer** and **Dynamics** (compressor, limiter, gate, de-esser) | **Clean voice** (**Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`)) | missing: a hand EQ and compressor, not ranked | unmarked | RM Fairlight chapters, pic |
| **Automation** (touch, latch, write, read) and **Fairlight effects** | none | missing: not ranked | unmarked | RM Fairlight chapters, pic |
| **Voiceover recording** (free; Fairlight and Edit page) | none | missing: recording after 1.4 | Free | RM Fairlight chapters, pic |
| **ADR**, **Sound Library**, **Foley sampler**, **dialogue editing tools** | none | left out: film audio post | unmarked | RM Fairlight chapters, pic |
| **Loudness: Loudness Meter, Loudness History, Fairlight loudness analysis; ITU-R BS.1770, EBU R128, ATSC A/85** | **evened to −14 LUFS** at export (evened to −14 LUFS, AAC 192 kb/s (`words.ts:191`)) | same: for the target YouTube uses; M: a meter and other targets, not ranked | unmarked | RM Fairlight chapters, pic |
| **Immersive audio** (22.2, Atmos, Ambisonics, MPEG-H, Sony 360) and **B-chain** | none | left out: cinema and broadcast | **Studio** | RM Fairlight chapters, pic |
| **Elastic Wave** audio retiming | none | left out | Free | RM Fairlight chapters, pic |
| **Folder tracks** (21), **Spatial audio** | none | left out | unmarked | RM Fairlight chapters, pic |
| **Audio waveform on clips** (Edit, Fairlight, Cut) | none: the strip shows the video's length and the cuts only (`timeline-view.ts:54`) | missing: not ranked | unmarked | RM Fairlight chapters, pic |
| **Music beat markers** | none | missing: 1.8 | **Studio** | RM Fairlight chapters, pic |


### 2.10 Color page (RM Color chapters; pictures `color-page.png`, `color-nodes-viewer.png`)

DaVinci Resolve began as a grading tool and the Color page is why many people install it. The free version grades up to UHD at 60 fps; Studio adds HDR scopes, noise reduction and the larger tools. Our app makes no colour edit; the one colour step it takes is a fixed HDR-to-SDR tone-map (`electron/ffmpeg-jobs.ts:89-95`).

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Gallery** (stills, albums, memories, PowerGrade) and **Lightbox** | none | missing: colour tools, not ranked | unmarked | RM Color chapters, S21 |
| **Node editor**: serial, parallel, layer, splitter and combiner nodes; node cache | none | missing: not ranked | unmarked | RM Color chapters, S21 |
| **Primaries**: Lift/Gamma/Gain/Offset wheels, Log wheels, bars, sliders, Camera RAW, Color Boost | none | missing: not ranked | unmarked | RM Color chapters, S21 |
| **Curves**: Custom, Hue vs Hue/Sat/Lum, Lum vs Sat, Sat vs Sat; **Qualifier** (HSL, 3D, Luma); **Power Windows** (circle, linear, polygon, curve, gradient) | none | missing: not ranked | unmarked | RM Color chapters, S21 |
| **Scopes**: Waveform, Parade, Vectorscope, Histogram, CIE Chromaticity; **HDR scopes** (Studio) | none | missing: not ranked | unmarked | RM Color chapters, S21 |
| **Color management**: Resolve Color Management, ACES, DaVinci Wide Gamut, HDR (HDR10, Dolby Vision, HLG), tone mapping, **3D LUTs**, **DCTL** (Studio) | HDR to SDR tone-map, fixed (`electron/ffmpeg-jobs.ts:89-95`) | missing: LUTs, not ranked | unmarked | RM Color chapters, S21 |
| **Tracker**, **Stabilizer**, **Sizing**, **Blur and Sharpen**, **Key**, **Motion Effects** (noise reduction is Studio) | none | missing: not ranked | unmarked | RM Color chapters, S21 |
| **Magic Mask**, **Depth Map**, **Face Refinement** | none | missing: not ranked | **Studio** | RM Color chapters, S21 |
| **Shot Matching** and **Auto Color** | none | missing: not ranked | Free | RM Color chapters, S21 |
| **Remote grading**, **remote versions**, **MultiMaster trim pass** | none | left out: grading teams | **Studio** | RM Color chapters, S21 |
| **Colour-trim of one frame for a still**, **gallery stills export** | none | missing: not ranked | unmarked | RM Color chapters, S21 |


### 2.11 Fusion, Resolve FX and the Photo page (RM Fusion chapters; pictures `fusion-page-1.png`, `photo-page.png`)

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Fusion page**: Effects Library, two viewers, node graph, Inspector, Spline editor, Keyframes (`fusion-page-1.png`) | none | missing: node compositing is not in the plan; the tree due 12-21 decides | unmarked | RM Fusion chapters, NF21 |
| **Fusion tools**: Particles, 3D, Text+, Masks, Paint, Tracker, Planar Tracker, Camera Tracker (Studio), Matte, Warp, Optical Flow | none | missing: not ranked | unmarked | RM Fusion chapters, NF21 |
| **Fusion effects and titles** (free) and **VR / immersive** toolset, **deep image compositing**, **vector warping**, **Cryptomatte** (Studio) | none | left out: a compositor is another product | unmarked | RM Fusion chapters, NF21 |
| **Krokodove toolset** (21) | none | left out | unmarked | RM Fusion chapters, NF21 |
| **Resolve FX** list in S21: Analog Damage, Aperture Diffraction, Automatic Dirt Removal, Beauty, Blemish Removal, Chromatic Aberration Removal, CineFocus, Cinematic Haze, Color Stabilizer, Contrast Pop, DCTL, Deflicker, Dehaze, Depth Map, Detail Recovery, Dust Buster, Face Age Transformer, Face Reshaper, Face Refinement, False Color, Film Look Creator, Film Grain, Halation, Frame Replace, Lens Blur, Lens Distortion, Lens Flare, Lens Reflections, Motion Blur, Motion Trails, Noise Reduction, Object Removal, Panomap, Patch Replacer, Pencil Sketch, Relight, RTX Video HDR, Sharpen, Sharpen Edges, Smear, Soften and Sharpen, Stylize, Surface Tracker, Texture Pop, Tilt Shift Blur, UltraSharpen, Warper (**47 names, all Studio**) | none | missing: effects, not ranked; the plan has transitions only | **Studio** | RM Fusion chapters, NF21 |
| **Photo page** (21): RAW stills, albums, the Colour tools on stills, tethered capture from Canon, Fujifilm, Leica and Sony cameras (Studio), Affinity .af files | none | left out: stills are hubnx Photo's | unmarked | RM Fusion chapters, NF21 |


### 2.12 Keyboard shortcuts (RM p885, p912, p963, p989, p1095: the Edit page's five "Keyboard Shortcuts in This Chapter" tables)

**No official default-shortcut sheet exists for Resolve 21.** Blackmagic's old shortcut PDFs now redirect to a Resolve 11 file. The manual prints keys in a table at the head of some chapters. I counted whole the five tables of the Edit page below (Mac keys, as printed; on Windows and Linux Command is Control and Option is Alt). The Cut, Color, Fairlight, Fusion and Media pages have keys only inline or in tables I did not extract: **not done** (§7.3). Our own keys are few: `key-routing.ts` binds undo and redo (135-136), find (137), play (139), split (141), delete (142) and the transcript keys (69-114).

Typos in the printed tables ("thorugh", "t horugh") are the manual's own.

| Resolve key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|

| **Arrow Keys (Media Pool)**: Move selection in Media Pool; left and right arrow keys also open and close bins in the Bin list | none | missing: not ranked | unmarked | RM p885 |
| **Shift (modifier)**: Hold Shift down when clicking-to-select clips to select a contiguous range | none | missing: not ranked | unmarked | RM p885 |
| **Command (modifier)**: Hold Command down when clicking-to-select clips to select non-contiguous clips | none | missing: not ranked | unmarked | RM p885 |
| **Command-A**: Select all; selects all clips in the Media Pool browser area | none | missing: not ranked | unmarked | RM p885 |
| **Return or Enter**: Opens selected clip or timeline into the Source Viewer  (in dual viewer mode) or Viewer | none | missing: not ranked | unmarked | RM p885 |
| **I, O**: Set in/out point in Media Pool, Source Viewer, or Timeline | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | unmarked | RM p885 |
| **Option-Shift-I, O**: Set video-only in/out point in Media Pool, Source Viewer, or Timeline | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | unmarked | RM p885 |
| **Command-Shift-I, O**: Set audio-only in/out point in Media Pool, Source Viewer, or Timeline | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | unmarked | RM p885 |
| **Shift-I, O**: Move playhead to in/out point | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | unmarked | RM p885 |
| **Spacebar**: Play and stop | **Play** / **Pause**, Space (`words.ts:296-297`, `key-routing.ts:139`) | same | unmarked | RM p885 |
| **J, K, L**: Play reverse, stop, play forward; more uses covered later in this chapter | none | missing: not ranked | unmarked | RM p885 |
| **Option-L**: Play again | none | missing: not ranked | unmarked | RM p885 |
| **Option-K**: Stop and go to last position (of playhead) | none | missing: not ranked | unmarked | RM p885 |
| **/**: Play around current selection | none | missing: not ranked | unmarked | RM p885 |
| **Up, Down Arrow**: Go to previous clip/edit, go to next clip/edit | none | missing: not ranked | unmarked | RM p885 |
| **M**: Add marker; doesn’t stop playback | none | missing: not ranked | unmarked | RM p885 |
| **Command-M**: Add marker, open modify marker while pausing playback, then continue playback | none | missing: not ranked | unmarked | RM p885 |
| **Shift-M**: Modify marker | none | missing: not ranked | unmarked | RM p885 |
| **Option-M**: Delete marker | none | missing: not ranked | unmarked | RM p885 |
| **Shift-Up, Down Arrow**: Go to previous/next marker | none | missing: not ranked | unmarked | RM p885 |
| **Option-B**: Create subclip (in currently selected Media Pool bin) | none | missing: not ranked | unmarked | RM p885 |

[Preparing Clips (RM p885): 21 rows]

| Resolve key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|

| **V**: Select nearest edit to playhead | none | missing: not ranked | unmarked | RM p912-p913 |
| **Shift-V**: Select clip intersecting playhead | none | missing: not ranked | unmarked | RM p912-p913 |
| **U**: Select incoming, outgoing, or centered part of edit | none | missing: not ranked | unmarked | RM p912-p913 |
| **Option-U**: Toggle selection among video+audio, video only, and audio only | none | missing: not ranked | unmarked | RM p912-p913 |
| **Option-Y**: Select clips forward (of the playhead) on all tracks | none | missing: not ranked | unmarked | RM p912-p913 |
| **Command-Option-Y**: Select clips backward (of the playhead) on all tracks | none | missing: not ranked | unmarked | RM p912-p913 |
| **Y**: Select clips forward (of the playhead) on current track | none | missing: not ranked | unmarked | RM p912-p913 |
| **Command-Y**: Select clips backward (of the playhead) on current track | none | missing: not ranked | unmarked | RM p912-p913 |
| **Up, Down Arrow Keys**: Move selection to previous/next edit or clip | none | missing: not ranked | unmarked | RM p912-p913 |
| **Delete**: Delete clip and leave gap (lift edit) | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | left out: a lift leaves a gap; every delete in ours closes up | unmarked | RM p912-p913 |
| **Forward Delete**: Ripple delete; deletes a clip and moves the rest of the timeline left to fill the gap | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same | unmarked | RM p912-p913 |
| **Command-Backslash (\)**: Insert edit; adds a cut to the clip(s) at the position of the playhead | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same | unmarked | RM p912-p913 |
| **N**: Toggle timeline snapping off and on | none | missing: 1.5 | unmarked | RM p912-p913 |
| **Command-Shift-L**: Toggle linked selection off and on | none | missing: 1.5 | unmarked | RM p912-p913 |
| **Option-1 through 8**: Set video destination control to that track number; press again to enable/disable | none | missing: 1.5 | unmarked | RM p912-p913 |
| **Command-Option-1 thorugh 8**: Set audio destination control to that track number; press again to enable/disable | none | missing: 1.5 | unmarked | RM p912-p913 |
| **Option-Shift-1 through 8**: Toggle lock for individual video tracks | none | missing: 1.5 | unmarked | RM p912-p913 |
| **Option-Shift-9**: Toggle lock for all video tracks | none | missing: 1.5 | unmarked | RM p912-p913 |
| **Option-Shift-F1 through F8**: Toggle lock for individual audio tracks | none | missing: 1.5 | unmarked | RM p912-p913 |
| **Option-Shift-F9**: Toggle lock for all audio tracks | none | missing: 1.5 | unmarked | RM p912-p913 |
| **F9**: Insert Edit selected clip(s) from Media Pool or Source Viewer  to the Timeline | none | missing: not ranked | unmarked | RM p912-p913 |
| **F10**: Overwrite Edit selected clip(s) from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p912-p913 |
| **F11**: Replace Edit the first of selected clip(s) from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p912-p913 |
| **F12**: Place On Top Edit from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p912-p913 |
| **Shift-F10**: Ripple Overwrite from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p912-p913 |
| **Shift-F11**: Fit to Fill from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p912-p913 |
| **Shift-F12**: Append To End Edit from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p912-p913 |
| **Command-Z**: Undo | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | unmarked | RM p912-p913 |
| **Command-Shift-Z**: Redo | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | unmarked | RM p912-p913 |

[Editing Basics (RM p912-p913): 29 rows]

| Resolve key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|

| **A**: Selection tool/mode | none | missing: not ranked | unmarked | RM p963 |
| **V**: Select nearest edit to playhead | none | missing: not ranked | unmarked | RM p963 |
| **Shift-V**: Select clip intersecting playhead | none | missing: not ranked | unmarked | RM p963 |
| **U**: Select incoming, outgoing, or centered part of edit | none | missing: not ranked | unmarked | RM p963 |
| **Option-U**: Toggle selection among video+audio, video only, and audio only | none | missing: not ranked | unmarked | RM p963 |
| **Up, Down Arrow Keys**: Move selection to previous/next edit or clip | none | missing: not ranked | unmarked | RM p963 |
| **Comma, Period**: “Nudge” keys to move a selected edit or clip left or right a frame at a time | none | missing: not ranked | unmarked | RM p963 |
| **Shift-Comma, Period**: “Fast Nudge” keys to move a selected edit or clip left or right 5 frames at a time (customizable) | none | missing: not ranked | unmarked | RM p963 |
| **Shift-Left, Right Bracket ([, ])**: Trim Start to Playhead and Trim End to Playhead to trim a clip at the position of the playhead | none | missing: not ranked | unmarked | RM p963 |
| **E**: Extend edit to move a selected edit point to the playhead | none | missing: not ranked | unmarked | RM p963 |
| **B**: Razor blade tool for adding cuts to clips using the pointer | - (split is S at the playhead) | missing: a blade by pointer, 1.5 | unmarked | RM p963 |
| **Command-Backslash (\)**: Insert edit; adds a cut to the clip(s) at the position of the playhead | **Split (S)** at the playhead (`timeline-view.ts:256`, `key-routing.ts:141`) | same | unmarked | RM p963 |
| **Delete**: Delete clip and leave gap (lift edit) | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | left out: a lift leaves a gap; every delete in ours closes up | unmarked | RM p963 |
| **Forward Delete**: Ripple delete; deletes a clip and moves the rest of the Timeline left to fill the gap | **Delete piece**: every delete closes up (`timeline-view.ts:259-272`, `key-routing.ts:142`) | same | unmarked | RM p963 |
| **N**: Toggle timeline snapping off and on | none | missing: 1.5 | unmarked | RM p963 |
| **Command-Shift-L**: Toggle linked selection off and on | none | missing: 1.5 | unmarked | RM p963 |
| **Command-D**: Change clip duration | none | missing: 1.5 | unmarked | RM p963 |
| **Command-Shift (modifier)**: While dragging, holding Command-Shift lets you “shuffle” or “swap” edit clips forward or backward to rearrange clips in the Timeline | none | missing: not ranked | unmarked | RM p963 |
| **D**: Disable/Enable selected clips | none | missing: 1.5 | unmarked | RM p963 |
| **Command-X**: Cut selected clips, leave gap | none | missing: 1.5 | unmarked | RM p963 |
| **Command-Shift-X**: Ripple cut selection; close gap left by cut clip(s) | none | missing: 1.5 | unmarked | RM p963 |
| **Command-C**: Copy selected clips | none | missing: 1.5 | unmarked | RM p963 |
| **Command-V**: Paste clips | none | missing: 1.5 | unmarked | RM p963 |
| **Command-Shift-V**: Paste insert clips | none | missing: 1.5 | unmarked | RM p963 |

[Modifying Clips (RM p963): 24 rows]

| Resolve key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|

| **Command-1**: Choose Media Pool Bin list | none | missing: not ranked | unmarked | RM p989-p990 |
| **Command-2**: Choose Media Pool browser area | none | missing: not ranked | unmarked | RM p989-p990 |
| **Arrow Keys**: Move selection in the Media Pool Bin list or browser area to choose a bin or clip | none | missing: not ranked | unmarked | RM p989-p990 |
| **Return or Enter**: Open selected clip or timeline into the Source Viewer | none | missing: not ranked | unmarked | RM p989-p990 |
| **Q**: Toggle focus between Source and Timeline Viewers | none | missing: not ranked | unmarked | RM p989-p990 |
| **I, O**: Set In or Out point | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | unmarked | RM p989-p990 |
| **Shift-I, O**: Move playhead to In or Out point | words in the transcript are the range (`key-routing.ts:69-95`) | missing: not ranked | unmarked | RM p989-p990 |
| **Option-I,**: O Delete In or Out point | none | missing: not ranked | unmarked | RM p989-p990 |
| **Shift-A**: Set In and Out points to match the current clip selection in the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **X**: Set In and Out points to fit the current clip at playhead in the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **Option-X**: Delete both In and Out points | none | missing: not ranked | unmarked | RM p989-p990 |
| **Command-Shift-Up,**: Down Arrow Move video destination control up or down to another track | none | missing: 1.5 | unmarked | RM p989-p990 |
| **Command-Option-Up,**: Down Arrow Move audio destination control up or down to another track | none | missing: 1.5 | unmarked | RM p989-p990 |
| **Option-1 through 8**: Set video destination control to that track number; press again to enable/disable | none | missing: 1.5 | unmarked | RM p989-p990 |
| **Command-Option-1 t horugh 8**: Set audio destination control to that track number; press again to enable/disable | none | missing: 1.5 | unmarked | RM p989-p990 |
| **Option-F1 through F8**: Toggle video auto-select for that track number | none | missing: 1.5 | unmarked | RM p989-p990 |
| **Option-F9**: Toggle all video auto-select controls off or on | none | missing: 1.5 | unmarked | RM p989-p990 |
| **Option-Command-F1 t hrough F8**: Toggle audio auto-select for that track number | none | missing: 1.5 | unmarked | RM p989-p990 |
| **Option-Command-F9**: Toggle all audio auto-select controls off or on | none | missing: 1.5 | unmarked | RM p989-p990 |
| **Option-Shift-Q**: Toggles “Switch to Timeline After Edit,” to set whether focus stays on the Source Viewer or switches to the Timeline after | none | missing: not ranked | unmarked | RM p989-p990 |
| **you**: make an edit; on by default | none | missing: not ranked | unmarked | RM p989-p990 |
| **F9**: Insert Edit selected clip(s) from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **F10**: Overwrite Edit selected clip(s) from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **F11**: Replace Edit the first of selected clip(s) from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **F12**: Place On Top Edit from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **Shift-F10**: Ripple Overwrite from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **Shift-F11**: Fit to Fill from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **Shift-F12**: Append To End Edit from Media Pool or Source Viewer to the Timeline | none | missing: not ranked | unmarked | RM p989-p990 |
| **Command-Z**: Undo | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | unmarked | RM p989-p990 |
| **Command-Shift-Z**: Redo | ⌘/Ctrl+Z; **Undo** and **Redo** buttons (`key-routing.ts:135-136`, `cleanup-panel.ts:24-25`) | same | unmarked | RM p989-p990 |

[Three- and Four-Point Editing (RM p989-p990): 30 rows]

| Resolve key and function (as printed) | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|

| **T**: Trim mode, ripples edits and slips or slides clips | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **A**: Selection mode, resizes edits and moves clips | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Command-L and J**: Fast trim commands, dynamically trim the selection at 100% forward and reverse speeds | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **W**: Dynamic trim or resize mode, uses JKL to trim the selection | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **S**: Toggles between Slip and Slide mode in Trim mode | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **V**: Selects the edit point closest to the playhead and moves the playhead there | none | missing: 1.5 | unmarked | RM p1095-p1097 |
| **Shift-V**: Selects the clip or gap that intersects the playhead | none | missing: 1.5 | unmarked | RM p1095-p1097 |
| **Shift** (modifier): Temporarily disables the 2- and 4-up display when trimming | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Option-F1 through F9**: Toggles Auto Select for video tracks 1 to 9 | none | missing: 1.5 | unmarked | RM p1095-p1097 |
| **Command-Option F1 through F9**: Toggles Auto Select for audio tracks 1 to 9 | none | missing: 1.5 | unmarked | RM p1095-p1097 |
| **U**: Toggles the selected edit point among outgoing, centred, incoming | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Option-U**: Toggles the selected edit or clip among Video+Audio, Video only, Audio only | none | left out: picture and sound are one piece | unmarked | RM p1095-p1097 |
| **Comma (,)**: Nudges selected edits or clips one frame left (Shift: 5 frames, set in Preferences) | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Period (.)**: Nudges selected edits or clips one frame right | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Forward-Slash (/)**: Plays a section from x frames before to y frames after the playhead, edit or clip; Command-/ toggles looped playback | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Down Arrow, Up Arrow**: Moves the playhead and selection to the next or previous edit point | arrows move through the transcript's words (`key-routing.ts:77-81`) | same: for words; M for edits, 1.5 | unmarked | RM p1095-p1097 |
| **E**: Extend edit: resizes or ripples selected edit points to the playhead | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Shift-[**: Trim Start to the playhead | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Shift-]**: Trim End to the playhead | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Shift-Command-[**: Ripple Trim Start | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Shift-Command-]**: Ripple Trim End | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Command-/**: Toggles looped playback | none | missing: not ranked | unmarked | RM p1095-p1097 |
| **Timecode entry** (type digits, a period for a pair of zeros, then Enter) to move, ripple, slip or slide | none | missing: not ranked | unmarked | RM p1095-p1097 |

[Trimming (RM p1095-p1097): 23 rows]

### 2.13 Deliver page, Quick Export and render settings (RM Deliver chapters; NF21; picture `quick-export-dialog.png`)

Deliver is a render queue: pick a preset, set the video, audio and file settings, add a job, press Render All. Quick Export on the Cut, Edit and Color pages renders one preset without leaving the page.

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Render Settings**: preset list; Custom Export; Filename; Location; Render: Single clip or Individual clips; In/Out range | **Export** dialog: For, Size, Captions, Saves to (`words.ts:176-191`, `export-view.ts:115-117`) | better: four choices, nothing to set up; M: choose a range, not ranked | unmarked | RM Deliver chapters, pic |
| **Presets**: Social Media (YouTube, Vimeo, TikTok, Dropbox, Presentations, Replay), ProRes Master, H.264 Master, H.265 Master, IMF, FCP XML, Premiere XML, Avid AAF, Pro Tools, Audio Only | **Wide (16:9)** and **Short (9:16)** (`words.ts:178-185`) | better: two names for the two places a person posts; M: a ProRes or HEVC preset, not ranked | unmarked | RM Deliver chapters, pic |
| **Formats** (18): AVI, Cineon, DCP, DPX, EXR, GIF, HEIF, IMF, JPEG, JPEG 2000, MJ2, MKV, MP4, MXF OP1A, PNG, QuickTime, TIFF, WebP | MP4 only (H.264 in MP4 only (`words.ts:190-191`)) | missing: GIF, audio-only, MOV and a still, not ranked; L: DCP, IMF, DPX, MXF, EXR (cinema, broadcast) | unmarked | RM Deliver chapters, pic |
| **Codecs**: H.264, H.265, ProRes, DNxHD/HR, Blackmagic RAW, AV1, VP9, Cineform, uncompressed; **encoder choice** (NVIDIA, Apple, AMD, Intel hardware) | H.264 through the computer's hardware encoder, falling back to software (`export/export-video.ts`) | missing: H.265 and AV1, not ranked | unmarked | RM Deliver chapters, pic |
| **Resolution** list from 640 × 480 to 8K and custom; **frame rate** list; **quality** (automatic, restrict to a bitrate, encoding profile, key frames, B-frames, rate-control) | **Size:** 720p, 1080p, 4K; bitrate 5, 8, 40 Mb/s (`export/presets.ts:6,9`); the video's own frame rate | better: no bitrate to guess; M: a bitrate and frame-rate choice, not ranked | unmarked | RM Deliver chapters, pic |
| **Free version limits**: UHD (3840 × 2160) and 60 fps; hardware H.264/H.265 on Studio; Studio for 10-bit and HDR output | **No limit**: 4K, no watermark, any frame rate the video has, free (README) | better | **Studio** | RM Deliver chapters, pic |
| **Audio panel**: codec, data rate, **Normalize** or **Optimize to Standard**, Target Level, channels, sample rate | evened to −14 LUFS, AAC 192 kb/s (`words.ts:191`) | same: for the −14 LUFS YouTube target; M: another target, not ranked | unmarked | RM Deliver chapters, pic |
| **Subtitle settings** at render: Export Subtitle, format (SRT, WebVTT, TTML, ...), **Burn into video**, **Embedded in file**, **As separate file** | **Captions: As a file (.srt)** at export (`words.ts:183`, `export-view.ts:202-206`); **Captions: In the video** at export (`words.ts:183`) | same: for burn in and .srt; M: embedded track, not ranked | unmarked | RM Deliver chapters, pic |
| **File settings**: Filename uses, Export Alpha, Data Burn-in (timecode, clip name) | none | left out: for broadcast | **Studio** | RM Deliver chapters, pic |
| **Render Queue**: add jobs, reorder, status, Render All, Stop, Retry, remote render (Studio), background rendering (21, Studio) | one export at a time, with a progress bar and **Cancel** (`export-view.ts:115-117`) | missing: a queue, not ranked | **Studio** | RM Deliver chapters, pic |
| **Render Cache** (smart cache, user cache, render-in-place, optimized media; proxy) | a **smooth-playback copy** is made for the preview (`words.ts:35`) | same: made once at open, with no setting | unmarked | RM Deliver chapters, pic |
| **YouTube / Vimeo / Twitter / Dropbox / TikTok upload from Resolve**: Title, Description, Chapters from Markers, Thumbnail, Visibility, Category (Mac and Windows; Dropbox Replay is Studio) | none | missing: not ranked; ours saves a file the person uploads | unmarked | RM Deliver chapters, pic |
| **Quick Export**: the preset grid (H.264 Master, HyperDeck, H.265 Master, ProRes 422 HQ, YouTube, Vimeo, TikTok, Presentations, Dropbox, Replay, ProRes 4444 XQ); Filename, Resolution, Codec, Frame rate, Audio, Duration; Cancel and Export | **Export** (`words.ts:176`) | same: for the one-click idea; B: it picks the format and loudness for the place | unmarked | RM Deliver chapters, pic |
| **Export a still frame** (Gallery); **Export XML, AAF, EDL, OTIO** to another editor | none | missing: moving to another editor, not ranked | unmarked | RM Deliver chapters, pic |
| **Project and timeline export** (`.drp`, `.drt`, archive with media) | project file saved as we edit (saved a second after every change (`electron/project-file.ts:43-59`)) | missing: share a project, not ranked | unmarked | RM Deliver chapters, pic |
| **Export a range** (Render: In/Out range, Mark In/Out) | the whole edit is exported; a person trims with split and delete first (`key-routing.ts:141-142`) | missing: a range, not ranked | unmarked | RM Deliver chapters, pic |


### 2.14 What the free version leaves out: the rest of the Studio list (S21, rows not covered in §2.7–§2.11)

S21 ("DaVinci Resolve 21.1 Studio and iPad Features", September 2026) lists **179 desktop rows**. The AI, Resolve FX and audio rows are in §2.8 to §2.11. The rest follow, grouped where the verdict and cost are the same. "Yes" in S21 means the free version has it; "Studio" means it does not.

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Pages**: all eight on desktop; iPad has Photo, Cut, Color, Deliver | none | missing: see §2.1 | Free | S21 |
| **Project library**: local, network and cloud; **PostgreSQL project library** (Yes) | none | left out: no project library | Free | S21 |
| **App menu access, preferences, Speed Editor, Replay Editor, Color panels, Fairlight panels, DeckLink and UltraStudio** | no app menu on Windows and Linux (`electron/menu.ts:26-29`); the Mac has app, File, Edit, Window, Help | missing: a menu bar, the UI rebuild; L: panels and capture cards | Free | S21 |
| **Timeline and render resolution above UHD**, **frame rates above 60**, **sample rates 96 kHz and up**, **clean-feed monitor output** | no limit beyond what the video has (README) | better: free | **Studio** | S21 |
| **Third-party effects and plug-ins** (Yes), **workflow and asset-management integration**, **encode plug-ins**, **DaVinci CTL** | none | left out | **Studio** | S21 |
| **Deinterlacing workflows**, **lens distortion correction** | none | missing: not ranked | **Studio** | S21 |
| **Apple Immersive**, **standard immersive**, **stereoscopic 3D**, **10-bit viewers on Windows and Linux**, **ARRI CDL and LUT in a node** | none | left out: cinema and VR | **Studio** | S21 |
| **Replay workflows**, **remote monitor viewing** (Yes) | none | left out: live production | Free | S21 |
| **Remote grading, remote rendering, remote monitor hosting, network grading panels** | none | left out: teams | **Studio** | S21 |
| **OpenFX DaVinci Resolve renderer**, **multiple image-processing GPUs**, **Fusion camera tracker**, **deep image compositing**, **multi-layer pipelining**, **vector warping**, **Cryptomatte** | none | left out | **Studio** | S21 |
| **Scripting API** (Python and Lua; **Studio only since 21.1**), **Extras Download Manager** | none | left out: our plug-in plan is the model switcher only | **Studio** | S21 |
| **Background rendering and analysis** | none | missing: not ranked | **Studio** | S21 |
| **AI Assistants (MCP)** | none | missing: 1.9 | **Studio** | S21 |
| **Timeline**: compound clips, keyframe curves, **Subtitles**, track destination mapping, multiple buses, Fairlight effects and automation, audio mixer controls, **ADR and Sound library**, voiceover recording, sub-clip creation, clip markers, render cache (all Yes), **render in place**, optimized media, data burn-in controls (Yes) | none | missing: see §2.4 to §2.9 | Free | S21 |
| **Media Pool**: multicam clips, Power bins, Smart bins, reconform options, Relink Disk Search, automatic sync to bin (all Yes) | none | missing: not ranked | Free | S21 |
| **Color**: remote versions, thumbnail grading, Clip Info panel, node-graph clean-up, combiner and splitter, Find in Media Pool (Yes), change input sizing (Yes); **MultiMaster trim pass grading** (Studio) | none | missing: not ranked | Free | S21 |
| **Photo**: remote tethering and capture from Canon, Fujifilm, Leica and Sony cameras | none | left out | **Studio** | S21 |
| **HDR**: HDR10+ and Vivid, Dolby Vision, HDR scopes, HDR metadata over HDMI, HDR light-level PDF reports (Studio); **HDR grading** (Yes) | HDR is tone-mapped to SDR when the edit copy is made (`electron/ffmpeg-jobs.ts:89-95`) | missing: not ranked | **Studio** | S21 |
| **Motion effects**: spatial noise reduction, temporal noise reduction, motion blur | none | missing: not ranked | **Studio** | S21 |
| **Codecs and licensing**: encode and decode formats per Codec Support Document; **image sequences as video** (Yes); **HTJ2K and Sony XAVC** (Studio); **Kakadu JPEG 2000 and IMF without limits**, **advanced IMF packaging** (Studio) | MP4 out; common formats in (`words.ts:17-30`) | missing: more input formats, not ranked | **Studio** | S21 |
| **Other**: project collaboration (Yes), sharing and social uploads, **CDL export**, third-party grading panels and MIDI control, **Elastic Wave audio re-timing**, Gallery still export (Yes) | none | left out: grading and teams; M: direct upload, not ranked | Free | S21 |
| **Studio licensing**: activation key, dongle or Blackmagic cloud; **Mac App Store Studio** is a separate licence, not interchangeable | **none: free, AGPL-3.0, no key** | better | **Studio** | S21 |


### 2.15 Preferences, Project Settings, performance, accessibility, system (RM Preferences and Project Settings chapters; readme 21.1; NF21)

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **User Preferences** (System, User, UI Settings): Memory and GPU, Media Storage, Decode Options, Video and Audio I/O, Control Panels, **searchable** (21), General, Editing, Color, Fairlight, Keyboard Mapping, Cloud, Proxy | **Settings** view: a few items (`settings-view.ts`) | missing: not ranked | unmarked | RM Preferences chapters, readme 21.1 |
| **Project Settings**: Master Settings (timeline resolution, frame rate, video format, monitoring, colour science), Image Scaling, Color Management, General Options, Camera RAW, Capture and Playback, Subtitles, Fairlight, Fusion, Presets | none | better: nothing to set before editing | unmarked | RM Preferences chapters, readme 21.1 |
| **Keyboard Customization** (a window: preset mappings that emulate other editors, a searchable Commands list, a virtual keyboard, several keys per command, save and share; RM Keyboard Customization) | none; keys are fixed (`key-routing.ts:135-142`) | missing: not ranked | unmarked | RM Keyboard Customization |
| **Keyboard shortcut cheat sheet** | none | missing: the UI rebuild | unmarked | RM Preferences chapters, readme 21.1 |
| **Proxy and optimized media** (for slow computers; Studio adds render in place) | one smooth-playback copy made at open (`words.ts:35`) | same: no setting to find | unmarked | RM Preferences chapters, readme 21.1 |
| **GPU selection**, **Metal / CUDA / OpenCL**, **GPU memory** | the computer's hardware encoder is used when there is one (`export/export-video.ts`) | better: nothing to set | unmarked | RM Preferences chapters, readme 21.1 |
| **Autosave and Project Backups** (live save, backups, Time-line backups) | saved a second after every change (`electron/project-file.ts:43-59`) | same | unmarked | RM Preferences chapters, readme 21.1 |
| **Accessibility**: the manual's chapter list has no screen-reader, accessibility or high-contrast chapter (no match in the contents I read); whether the app works with a screen reader is **unseen** | transcript, timeline and controls carry labels and live announcements (a transcript a screen reader can use (`words.ts:75-76,86-87`, `transcript-view.ts:80-83`), `timeline-view.ts:54`) | better: stated for ours; Resolve's own state is unseen | unseen | RM Preferences chapters, readme 21.1 |
| **Languages of the interface** (the manual lists no interface-language chapter; the download page's list was not read) | English (`words.ts`) | missing: not ranked | unseen | RM Preferences chapters, readme 21.1 |
| **System requirements** (21.1): Mac macOS 15+, Apple silicon, 8 GB (16 GB with Fusion, 16 GB for advanced AI, 32 GB for background rendering); Windows 10+, 16 GB (32 GB with Fusion), 4 GB discrete GPU, 16 GB video memory for advanced AI; Linux Rocky 8.6, 32 GB, 4 GB discrete GPU | macOS 13+, Apple chip or Intel; Windows 10 and 11; 64-bit Linux; works on an 8 GB computer (README) | better: runs on far smaller machines | unmarked | RM Preferences chapters, readme 21.1 |
| **Install size**: not read from any Blackmagic page; the manual alone is 187 MB | the speech model is about 670 MB, downloaded once (README) | unseen: Resolve's installed size was not read | unseen | RM Preferences chapters, readme 21.1 |
| **Free on Linux**: no H.264 or AAC decode in the free version (3p, ProVideo Coalition; version-dependent) | H.264 in and out on Linux | better: (3p) | unseen | RM Preferences chapters, readme 21.1 |
| **Collaboration**: multi-user projects over PostgreSQL or Blackmagic Cloud, bin locking, chat, timeline merge (free) | none | left out: single user | Free | RM Preferences chapters, readme 21.1 |
| **Scripting** (Python, Lua; Studio since 21.1), **Workflow Integration plug-ins** | none | left out | **Studio** | RM Preferences chapters, readme 21.1 |


### 2.16 Price, licence, support, learning, what's new

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **Price**: free; **Studio $295** once (activation key or dongle, Mac App Store separate) | **free**, every export (README) | better | unmarked | BM1, PR21, RM |
| **Licence**: closed source; free version needs registration at download | AGPL-3.0, open source, no sign-in | better | unseen | BM1, PR21, RM |
| **Updates**: a major version a year (20 in 2025, 21 in April 2026), point releases (21.1 in September 2026); Studio updates are free to Studio owners (a worry in reviews, RedShark) | updates inside the app (`update-notice.ts`) | same | unseen | BM1, PR21, RM |
| **Training**: Blackmagic's free training books and videos, official certification, huge third-party YouTube base | **in-app first-run help** is the target; no course | missing: not ranked | unmarked | BM1, PR21, RM |
| **Support**: forum, email, phone for Studio | **Send feedback** into one list (`feedback-view.ts`) | same | unseen | BM1, PR21, RM |
| **What's new in 20 (2025)**: AI IntelliScript, Voice Convert, Dialogue Matcher, Music Editor, Animated Subtitles, Beat Detector, Multicam SmartSwitch, Magic Mask v2, Depth Map v2, IntelliCut, Audio Assistant, SuperScale 3x/4x, Smooth Cut with Speed Warp (NF20) | none | missing: see §2.8 | **Studio** | BM1, PR21, RM |
| **What's new in 21 (April 2026)**: Photo page; IntelliSearch, Speech Generator, CineFocus, Face tools, Slate tools, UltraSharpen, Motion Deblur; Smart Bin views in Cut; subtitle find and replace and fades; transcription with external word timing; IntelliScript with Final Draft; Font Browser; spell check; OGraf and Lottie; Retime keyframing; Media Pool tabbed layouts; star ratings; folder tracks (Fairlight); Krokodove (Fusion); MultiMaster Trim Manager; background rendering; searchable preferences (NF21; about 100 items) | none | missing: see the sections above | **Studio** | BM1, PR21, RM |
| **What's new in 21.1 (September 2026)**: AI assistant integration (MCP); 20 new scripting APIs; HTJ2K decode; trim in the viewer by dragging; inspector presets; Python scripting and MCP moved to Studio | none | missing: see §2.5, §2.8 | **Studio** | BM1, PR21, RM |



## 3. Flows, step by step

Steps are counted from the Reference Manual's own procedures where one exists; where the manual shows no procedure I say so. Resolve's side was not run (§7.3), so a step count is the manual's, not a stopwatch.

### 3.1 The seven flows

| Flow | Resolve free | Resolve Studio | hubnx Video today | Verdict |
|---|---|---|---|---|
| **Import** | 1 Project Manager, New Project, name it (RM p99). 2 Cut or Media page, File › Import › Media (Menu: File › Import). 3 In an empty project Resolve asks to change the project's frame rate to match the clip (RM, Cut page importing). 4 The clip is in the Media Pool. 5 Drag it to the timeline or use a smart edit button (§2.4). About 5 steps | same | 1 Drop a video or **Choose a video** (`words.ts:18-22`). The app prepares a smooth-playback copy and starts the captions on its own (`words.ts:35-36,52`). 1 step | **better** |
| **Rough cut** (a talk, pauses and mistakes out) | Cut page: mark ranges, delete, or Clip › Audio Operations › **Ripple Delete Silence**: dialog of threshold, pre-head, post-tail, minimum to trip, crossfade; red stripes preview (RM p1155). About 6 steps and a number to guess | Also **Text-Based Editing**: Audio Transcription first, then select words in the Transcription window and delete them (struck through in orange) (RM p1017–p1033). About 6 steps; the transcript takes minutes | **Clean up** (pauses, with Tight, Natural or Relaxed, shown before cutting) and select words then **Delete** (`words.ts:63-92,127-139`, `key-routing.ts:142`). 2 steps | **better** against free Resolve; **same** against Studio, and ours is free |
| **Captions** | None: Create Subtitles from Audio is Studio. A person types subtitles into a subtitle track by hand | Timeline › Create Subtitles from Audio: Language, Caption Preset, Max Characters per Line, Lines, Gap Between Subtitles (RM p1275); fix text in the Inspector; style per track; render with **Burn into video** (Deliver). About 7 steps | Written at open. Choose **Subtitles** or **Word by word** (`words.ts:106-110`); at export **In the video** or **As a file (.srt)** (`words.ts:183`). 2 steps | **better** |
| **Audio clean-up** | **Dialogue Leveler**; EQ and dynamics by hand on the Fairlight mixer. About 6 steps to a result, with an ear | **Voice Isolation** (Inspector slider, Cut page audio tools, Fairlight) and **Dialogue Separator** | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`), and the export evens loudness to −14 LUFS (@loud). 1 step | **same** (ours has less control; quality against Resolve's is **unseen**) |
| **Colour** | Color page: Auto Color, wheels, curves, nodes, LUTs, scopes (RM Color chapters) | Plus HDR scopes, noise reduction, Magic Mask, Depth Map | None. Phone HDR is tone-mapped to SDR once, at open (`electron/ffmpeg-jobs.ts:89-95`) | **missing**, not ranked |
| **Titles** | Titles tab, drag Text+ to a track, edit in the Inspector (font, size, colour, position), Fusion titles | Same, plus Animated Subtitles | None but captions (`preview/captions.ts:15`) | **missing**, 1.5 |
| **Export to YouTube, or a Short** | Quick Export (YouTube preset): one dialog (Filename, Resolution, Codec, Frame rate, Audio, Duration), or Deliver with a preset. A vertical film needs Timeline Settings 1080 × 1920 first and titles set by hand (r/davinciresolve, 2025-04-16, in `free-and-open-editors.md`). About 4 steps; 8 or more for vertical | **Smart Reframe** for vertical | **Export** › For: Wide or Short, Size, Captions, Export (`words.ts:176-185`). The Short is framed on the speaker. 3 choices | **better** |

### 3.2 Use cases at each step

| Use case | Resolve | hubnx Video today | Verdict |
|---|---|---|---|
| **First use** | A Project Manager, then eight pages; the Cut page is built for a first-time person (RM p654). Reviews still say the interface is hard (§4, theme A) | Drop a video or choose one; nothing else to set (`words.ts:17-30`) | **better** |
| **The expert, keyboard only** | Five Edit-page key tables (127 rows, §2.12), Keyboard Customization with presets that emulate other editors (RM Keyboard Customization), a Speed Editor panel | A few keys (`key-routing.ts:135-142`); transcript keys (`key-routing.ts:69-114`) | **missing**, 1.5; presets for other editors, not ranked |
| **A large file** | Proxy media, optimized media, render cache (RM Using Proxy Media; S21) | One smooth-playback copy at open (`words.ts:35`); how it copes with a very long file is not measured against Resolve | **same** for the idea; ours has no setting; a very long file is **unseen** against Resolve |
| **A slow computer** | 8 GB on Apple silicon at least, 16 GB on Windows, 32 GB on Linux (readme 21.1) | Runs on an 8 GB Intel Mac (README) | **better** |
| **A screen reader** | No accessibility chapter found in the manual's contents; real behaviour **unseen** | Transcript and timeline carry labels and live announcements (@screen) | **better** (claimed for ours; Resolve unseen) |
| **Offline** | Edits offline once installed; the download needs registration (AlternativeTo review, 2025-09-06, unverified now); Studio needs a key or dongle | Offline after the speech model (about 670 MB) is downloaded once (README) | **same** |
| **An error mid-flow** | Live Save and Project Backups (RM contents); reviews still describe lost projects (§4, theme B) | Saved a second after every change (@auto) | **same** for the idea |
| **No speech in the video** | Transcription finds nothing; Ripple Delete Silence still works on level (RM p1155) | No captions appear; split and delete still work (`key-routing.ts:141-142`) | **same** |
| **A phone** | DaVinci Resolve for iPad (Photo, Cut, Color, Deliver; S21); no phone version | None; a desktop app (`plan.md`) | **same** (both have no phone version; Resolve has an iPad one) |
| **Many clips** | Media Pool, bins, Smart Bins, Source Tape, multicam (§2.3) | One video | **missing**, 1.5 |
| **Moving from another editor** | XML, AAF, EDL, OTIO and Premiere import, relink (RM p476–p548), keyboard presets | None | **missing**, not ranked |

## 4. What reviewers say, and how we remove each pain

Every row below is **(search)**, a search-result summary, or **(3p)**, a third-party post, because G2, Capterra, Trustpilot and Blackmagic's forum refused every fetch and one scripted attempt was blocked by the permission check (§7.3). Ratings are as the summary showed them on 2026-12-16. Quotes are short; the rest is my words.

| Theme | Count | What is said | Source | How we remove it |
|---|---|---|---|---|
| **A. Hard to learn** | 5 | The learning curve is the most common complaint on G2 (about 5 mentions in the comparison pages read) and navigation is hard (about 3); "UI can be very confusing" on Capterra; "The learning curve is real" (Videomaker review of 21) | G2 4.7/5, about 220 reviews (search); Capterra 4.8, about 268 (search); Videomaker (3p) | One screen, nothing to set up; the first cut in two steps (§3.1) |
| **B. Crashes and lost work** | 4 | Crash about ten seconds after opening any project on an M1 Pro with macOS 15.5 (Blackmagic forum, May 2025, `forum.blackmagicdesign.com/viewtopic.php?p=1154853` and `p=1151256`); a GPU that runs out of video memory crashes with no message (davinciresolve21.com/blog/crashing, July 2026, 3p); one Capterra review says "endless program crashes"; a Trustpilot post tells of lost projects after backing up the wrong folder | forum (search); 3p; Capterra (search); Trustpilot, Blackmagic Design 2.5/5 on 87 reviews (search) | Saved a second after each change (@auto); no project folder to back up |
| **C. Needs a strong computer** | 3 | G2 and Capterra both list heavy resource use; the readme asks for Apple silicon, 16 GB on Windows, 32 GB on Linux (readme 21.1) | G2, Capterra (search); RD | Runs on an 8 GB Intel Mac |
| **D. The free version holds back the AI** | 4 | The AI menu is greyed out in free (TechRadar); many AI tools need Studio (Videomaker); in 21.1 Python scripting and the MCP assistant moved to Studio and users objected (cined, 2026-09-09; ProVideo Coalition; Blackmagic says the Python interface was used to unlock Studio features in free) | TechRadar (search); Videomaker (3p); cined (3p); PVC (3p) | Every AI feature is free; no key |
| **E. Price worries** | 1 | RedShark: a worry that future Studio updates will cost extra | RedShark (3p) | Free, AGPL-3.0 |
| **F. Download and trust** | 2 | A review on AlternativeTo (2025-09-06) says the download asks for a full name and a home address, unverified now; Trustpilot reports download problems | AlternativeTo (3p), Trustpilot (search) | No account, no form |
| **G. Short-form is awkward** | 2 | r/davinciresolve "moving to capcut after 6 years" (2025-04-16): vertical titles need a setting; cited in `free-and-open-editors.md`; Premiere users moving to Resolve ("We are working to convert all of our Premiere projects", Trustpilot 2026-11-17) | Reddit (search); Trustpilot (search) | Short (9:16) is a switch; moving projects is **missing** (§3.2) |

Counts: 7 themes, 21 pain rows. None were read at the source page.

## 5. What only we have

The rows say where Resolve is **Studio** only or has no counterpart.

### 5.1 Only ours

| Resolve control | hubnx Video today | Verdict | Cost | Source |
|---|---|---|---|---|
| **(no control)** Edit by transcript for free: select words, **Delete** cuts them (struck through), **Enter** puts them back | `words.ts:63-92`, `key-routing.ts:69-114` | only ours: Resolve has it in Studio only | **Studio** | S21, RM p1017-p1033, README |
| **(no control)** Captions in English and 24 other European languages, on this computer, free | README, `words.ts:52` | only ours: Studio only, 14 languages and 43 more in a download | **Studio** | S21, RM p1017-p1033, README |
| **(no control)** One-click **Clean up** with the pauses shown before they are cut and spacing Tight, Natural or Relaxed | **Clean up** (`words.ts:127-139`, `cleanup-panel.ts:20-22,45-48`) | only ours: Resolve's Ripple Delete Silence is free but is a dialog of numbers | unmarked | S21, RM p1017-p1033, README |
| **(no control)** **Smooth jump cuts**: a punch-in at each cut, found by the speaker's face | `words.ts:144-151`, `shorts/smooth-cuts.ts` | only ours: Resolve's Smooth Cut is a blend, in Studio | **Studio** | S21, RM p1017-p1033, README |
| **(no control)** A **Short** that follows the speaker, with a frame the person can drag, free | **Short (9:16)** follows the speaker (`words.ts:113-124`, `shorts/track.ts`) | only ours: Smart Reframe is Studio | **Studio** | S21, RM p1017-p1033, README |
| **(no control)** **Clean voice**, one switch, free | **Clean voice** switch (`words.ts:143`, `cleanup-panel.ts:27`) | only ours: Voice Isolation is Studio | **Studio** | S21, RM p1017-p1033, README |
| **(no control)** Runs on an 8 GB Intel Mac and on Linux without a discrete GPU | README | only ours: Resolve 21 lists Apple silicon, 16 GB, a GPU | unmarked | S21, RM p1017-p1033, README |
| **(no control)** No sign-up, no registration, AGPL-3.0, every export free and unmarked, 4K | README | only ours: Resolve registers at download | unmarked | S21, RM p1017-p1033, README |
| **(no control)** The export names the place (**Wide**, **Short**) and sets format and −14 LUFS itself | `words.ts:176-191` | only ours: Resolve shows bitrates and codecs | unmarked | S21, RM p1017-p1033, README |
| **(no control)** Saved a second after each change; no project to name or back up | saved a second after every change (`electron/project-file.ts:43-59`) | only ours | unmarked | S21, RM p1017-p1033, README |
| **(no control)** HDR phone video is tone-mapped to SDR at open, with nothing to set | `electron/ffmpeg-jobs.ts:89-95` | only ours: Resolve needs a colour-management setting | unmarked | S21, RM p1017-p1033, README |
| **(no control)** A screen-reader transcript with live announcements | a transcript a screen reader can use (`words.ts:75-76,86-87`, `transcript-view.ts:80-83`) | only ours (Resolve's own state unseen) | unseen | S21, RM p1017-p1033, README |


## 6. Counts

Counts are by each row's first verdict word; rows with a second verdict count under the first. A row is one Resolve control or a group of controls with the same verdict (§2.14 groups the S21 list). **Rows from Blackmagic's own lists** are the rows of the tables with source "RM menu chapters", the menus (14, 385 rows), the keyboard tables (127 rows) and the S21 list (179 rows, grouped).

| Group | Rows | same | better | missing | left out | unseen | only ours | from Blackmagic's lists |
|---|---|---|---|---|---|---|---|---|
| 2.1 Pages, panels, layout, projects (pictures `interface-overview.png`, `cut-page.png`, `edit-page.png`; RM p13–p96, pic) | 30 | 3 | 3 | 13 | 11 | 0 | 0 | 0 |
| 2.2 Menus: all 14, every item (Blackmagic's own list, RM p4429–p4443; counted whole) | 385 | 31 | 10 | 220 | 124 | 0 | 0 | 385 |
| 2.3 Media page, Media Pool, metadata, sync, conform (RM p352–p588, NF21; pictures `media-page.png`, `edit-media-pool.png`) | 19 | 0 | 0 | 14 | 5 | 0 | 0 | 0 |
| 2.4 Cut page: UI, tools, trimming, inspector, effects (RM p654–p812, pictures `cut-page.png`, `quick-export-dialog.png`) | 46 | 7 | 7 | 27 | 5 | 0 | 0 | 0 |
| 2.5 Edit page: layout, timeline, editing, marking, multicam, compound, trim, audio (RM p814–p1168; pictures `edit-page.png`, `edit-media-pool.png`) | 27 | 3 | 1 | 20 | 3 | 0 | 0 | 0 |
| 2.6 Editing effects: speed, transitions, titles, compositing, keyframes, stabilisation (RM p1170–p1320; the "Editing Effects" chapters; NF21) | 17 | 0 | 1 | 15 | 1 | 0 | 0 | 0 |
| 2.7 Transcription, text-based editing, subtitles and captions (RM p1017–p1033, p1260–p1316; NF20, NF21; S21) | 20 | 8 | 2 | 7 | 3 | 0 | 0 | 0 |
| 2.8 DaVinci Neural Engine and other AI tools (S21; NF20; NF21; RM chapters on each) | 21 | 0 | 3 | 17 | 1 | 0 | 0 | 0 |
| 2.9 Audio: Fairlight page and Edit-page audio (RM Fairlight chapters; S21) | 14 | 1 | 0 | 9 | 4 | 0 | 0 | 0 |
| 2.10 Color page (RM Color chapters; pictures `color-page.png`, `color-nodes-viewer.png`) | 11 | 0 | 0 | 10 | 1 | 0 | 0 | 0 |
| 2.11 Fusion, Resolve FX and the Photo page (RM Fusion chapters; pictures `fusion-page-1.png`, `photo-page.png`) | 6 | 0 | 0 | 3 | 3 | 0 | 0 | 0 |
| 2.12 Keyboard shortcuts (RM p885, p912, p963, p989, p1095: the Edit page's five "Keyboard Shortcuts in This Chapter" tables) | 127 | 10 | 0 | 114 | 3 | 0 | 0 | 127 |
| 2.13 Deliver page, Quick Export and render settings (RM Deliver chapters; NF21; picture `quick-export-dialog.png`) | 16 | 4 | 4 | 7 | 1 | 0 | 0 | 0 |
| 2.14 What the free version leaves out: the rest of the Studio list (S21, rows not covered in §2.7–§2.11) | 22 | 0 | 2 | 11 | 9 | 0 | 0 | 22 |
| 2.15 Preferences, Project Settings, performance, accessibility, system (RM Preferences and Project Settings chapters; readme 21.1; NF21) | 14 | 2 | 5 | 4 | 2 | 1 | 0 | 0 |
| 2.16 Price, licence, support, learning, what's new | 8 | 2 | 2 | 4 | 0 | 0 | 0 | 0 |
| 5.1 Only ours | 12 | 0 | 0 | 0 | 0 | 0 | 12 | 0 |
| **Total** | **795** | 71 | 40 | 495 | 176 | 1 | 12 | **534** |

**Against Blackmagic's own reference**

| Reference | Items in the source | In this file | Counted whole |
|---|---|---|---|
| Menu Descriptions chapter, all 14 menus (RM p4429–p4443) | 385 rows (submenu items each a row) | one row each (§2.2) | yes |
| Edit-page keyboard tables (RM p885, p912, p963, p989, p1095) | 127 key rows | one row each (§2.12) | yes, Edit page only |
| S21 "Studio and iPad Features", desktop column | 179 rows | grouped: the 22 rows of §2.14 are flagged; §2.7 to §2.11 take the AI, effects, audio and Fusion names from the same list and are not flagged | yes, grouped |
| Other pages' keys (Cut inline, Color, Fairlight, Fusion, Media) | not extracted | not done | **no** |
| Preferences and Project Settings controls, one by one | not extracted | §2.15 names the groups only | **no** |
| Resolve FX and Fusion tools, one by one | 47 Studio names; the free set was not listed | §2.11 lists the Studio 47 | **partly** |

**Gaps ranked** (the order a person feels them; the five are in §1)

1. A multi-track timeline with trims and snapping.
2. Titles, transitions, effects, keyframes, transform, speed.
3. Audio: volume, fades, mixer, ducking, music, waveforms.
4. Many files in and many formats out: pool, proxies, multicam, XML/AAF, HEVC, ProRes, GIF, queue, upload.
5. Colour and compositing.
6. A menu bar and a keyboard-shortcut sheet on Windows and Linux (`electron/menu.ts:26-29`).
7. Keyboard presets for people moving from another editor.
8. Interface in more languages (Resolve's list **unseen**).

**Our side's own checks** (commit `92528d5`; each line was read for this file)

| Row | Where |
|---|---|
| Undo and redo with ⌘Z, ⇧⌘Z, ⌘Y | `key-routing.ts:135-136` |
| Find with ⌘F | `key-routing.ts:137` |
| Play with Space | `key-routing.ts:139` |
| Split with S | `key-routing.ts:141`, `timeline-view.ts:256` |
| Delete or Backspace | `key-routing.ts:142`, `timeline-view.ts:259-272` |
| No menu bar on Windows and Linux; Mac has one | `electron/menu.ts:26-29` |
| Export sizes 720p, 1080p, 4K and 5, 8, 40 Mb/s | `export/presets.ts:6,9` |
| Caption shapes 42/2/7 s/0.6 s and 18/1/2.5 s/0.35 s | `shared/transcript.ts:53,57` |
| Lit word colour | `preview/captions.ts:15` |
| Autosave a second after a change | `electron/project-file.ts:42-43` |
| HDR to SDR tone map | `electron/ffmpeg-jobs.ts:89-95` |
| Undo and redo buttons, clean voice | `cleanup-panel.ts:24-25,27` |

## 7. Sources

### 7.1 How Resolve was read

Blackmagic's own documents on `documents.blackmagicdesign.com`, fetched by `curl` with a plain user agent: the DaVinci Resolve 21 Reference Manual (187 MB, 4,444 PDF pages), the New Features Guides for 21 (150 pages), 20 and 20.1, and "DaVinci Resolve Studio 21 Features" (S21, September 2026, 12 pages). Text was extracted with a Python library in the session's scratch folder; pictures were extracted from the manual (`local/ui-research/resolve/`, 18 PNGs). Nothing of Resolve was installed, run or signed in to. Product page, readme and press release were read as web pages.

### 7.2 Source keys

| Key | Source |
|---|---|
| RM pNNN | Reference Manual 21, printed page number (menus p4429–p4443; Cut p654–p812; Edit p814–p1168; keys p885, p912, p963, p989, p1095; transcription p1017–p1033; subtitles p1260–p1316) |
| NF21, NF20, NF201 | New Features Guides 21, 20, 20.1 |
| S21 | "DaVinci Resolve Studio 21 Features", free vs Studio vs iPad, September 2026 |
| RD | readme "About DaVinci Resolve 21" (`blackmagicdesign.com/us/support/content/readme/baf7c071c0524fbf8ccc961925c9f443`), 21.1 system requirements |
| BM1 | `blackmagicdesign.com/products/davinciresolve/studio` (price $295) |
| PR21 | 21.1 press release `blackmagicdesign.com/media/partial/release/20260908-03` |
| pic | the manual's own pictures, saved in `local/ui-research/resolve/` |
| (search) | a web-search summary only; the page itself was not read |
| (3p) | a third-party page, read |
| G2, CAP, TP | G2, Capterra, Trustpilot pages, **not read** (search summaries only) |
| FRM | Blackmagic forum threads `viewtopic.php?p=1154853`, `p=1151256` (search) |
| V1, TR, C1, PVC, RS | Videomaker review of 21, TechRadar, cined (2026-09-09), ProVideo Coalition, RedShark, as found by search; links not kept |

### 7.3 What I could not see

- **Resolve was not run.** Its speed, memory use, real look, and the quality of Voice Isolation, Smart Reframe and its transcription are **unseen**.
- **No official default-shortcut sheet exists for 21.** The old PDFs redirect to Resolve 11. Keys are counted whole for the Edit page's five tables only; the Cut page's inline keys, and the Color, Fairlight, Fusion and Media pages' keys are **not done**.
- **Preferences and Project Settings** are named by group, not control by control (**not done**).
- **Resolve FX and Fusion tools**: the 47 Studio effects are listed; the free effects and Fusion's tool list are not counted.
- **G2, Capterra, Trustpilot and the forum refused every fetch** (HTTP 403). Section 4 therefore rests on search summaries and third-party pages.
- **Reddit** is cited only through search results and `free-and-open-editors.md`.
- **Interface languages, install size, accessibility behaviour and the free-on-Linux codec limits** (3p, version-dependent) are unverified.
- The AlternativeTo claim about the download form is unverified now.
