# CapCut desktop (Mac and Windows): every control against ours

Research for hubnx Video's first user (someone who talks to a camera: YouTubers, tutorial and course makers, podcasters
who film; `docs/product.md`), read 2026-12-10. It builds on [easy-editors.md](../easy-editors.md) (CapCut's prices and
complaint counts) and [ai-editors.md](../ai-editors.md), and doesn't repeat them; [edit-by-transcript.md](edit-by-transcript.md)
holds CapCut's transcript-editing rows beside the other six rivals (C1 and C2 mean the same pages there).
Source keys (C1, T1 …) are in §7. **(3p)**: seen only in a third-party guide. **(search)**: seen only in a search
summary. **unseen**: no source shows it, so it's not guessed. Our side is read from the code at commit `be8825b`
(`app/src/words.ts`, `key-routing.ts`, `electron/menu.ts`) and from `docs/plan.md` › *What each release has*.
Pictures are in `local/ui-research/capcut/` (not in git); `local/ui-research/capcut.md` reads them for the UI overhaul.

**How CapCut was read.** No sign-in, no install, no run: help centre and resource pages, store listings (Mac App Store,
Microsoft Store), the official pictures on those pages, third-party guides, and users' reviews. CapCut's help centre has
no control reference, no shortcut list and no feature index (its categories hold 7 to 12 articles a page; §6), and the
in-app **Shortcut** panel, the one official key list, wasn't visible. So every row is seen in a picture or a page (or marked 3p or search), and
**the counts in §6 can't match an official list**; they say what's left. **Two interfaces are in circulation**: the
Mac App Store's six pictures (listing updated 2026-11-25) show an older one (labels *Monitor*, *Visual*, *Shortcut*,
*Start to identify*, *Find & Replace*), and the help centre's pictures show the current one (*Player*, *Video / Audio /
Speed / Animation / Adjust / AI stylize*, *Details*, *Pro / Share / Export*). CapCut's own help says tools "have been
moved, redesigned, or reorganized" after updates (C11, 2026-01-07). Rows follow the current one and say where the older
differs.

## 1. Conclusion

- **What CapCut desktop does that matters to our first user**: a *Transcript* panel (Menu › Layout) where words
  selected are deleted with a pop-up **Delete**, pauses sit in the text as "[…1.14s]", and **Remove filler words**
  lists *All / Pause / Repeat / Filler words* with checkboxes (C1, C7). Beside it: auto captions (a list you edit), caption
  templates and keyword highlight, 9:16 *Auto reframe*, background removal, voice clean-up (*Enhance voice*, *Reduce
  noise*, *Normalize loudness*), a multi-track timeline with text, music, effects and transitions, and 4K export.
- **What it costs the person**: sign-in is required on desktop (QR code, Facebook, Google or TikTok; no phone number)
  (C12); AI features and Auto Cut run in the cloud and need a connection (C12); Pro is checked **at Export**, not when
  a Pro item is applied, so a finished edit can be blocked (C10, R1: "Holding a creator's finished project hostage at the
  export stage", 2026-11-22). Pro items found in pictures: filler *Delete*, *Identify filler words* (one picture),
  bilingual captions, keyword highlight, *Enhance voice*, *Reduce noise*, *Normalize loudness*, *Audio translator*,
  *Stabilize*, *Enhance quality*, *Optical flow*, colour match, SRT/TXT export (3p).
- **Where we're already better**: no account, nothing uploaded; 4K, no watermark and no export-time prompt, free;
  silences found with a *Tight / Natural / Relaxed* setting and every cut shown first; words selected by keyboard and
  announced to a screen reader (no CapCut source documents either); one clear path from drop to export, where
  CapCut's controls fill 268 rows here (§6).
- **Biggest gaps, in the order our first user feels them**: caption looks (templates, fonts, colours, keyword
  highlight, animation); text and titles over the picture; correcting a misheard word; background removal; export
  options (frame rate, bitrate, codec, MOV, audio-only, a range); music and sound effects; long video to short clips;
  translated captions; zoom, crop and speed; recording. §6 ranks them.
- **CapCut's own weak spots to stay clear of**: a paywall that appears late, a login wall, a layout that moves between
  versions, tiny icons and huge thumbnails (R1, 2026-07-18), a desktop app with no visible Feedback or Help
  (R1, 2026-11-27), and a 1.13 GB Mac app (S1) that lags and crashes on long files in reviews (R1, R2).
- **Unverified here**: whether transcript editing is free on desktop (the web's one-click card is labelled *Free*; the
  desktop *Delete* in a filler list shows a Pro badge in one picture; C2, C7); the contents of the *Menu* dropdown;
  the in-app shortcut list.

## 2. Every control, a row against ours

Columns: CapCut's control · ours today · verdict (*same*; *better* and how; *missing* and when it's built, a `plan.md`
release or "not planned"; *left out* and why) · Pro-only (**Pro** where a picture or CapCut page marks it with the
purple diamond or says so; **Free** where a picture shows it unmarked; *unseen* where neither shows) · source.
Where our app has one control and CapCut several, each CapCut control is its own row.

### 2.1 Home screen, account, project list (picture: `home-screen.png`, C4)

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| **Create project** (large gradient card, top left of the home screen) | Start screen: "Drop a video here", **Choose a video**, lead "Captions, silences and the voice, cleaned up for you to check." | same: one way in, shorter | Free | C4 |
| **AI video maker** card (a topic or script in, a video out) | none | missing: 1.9 (generated clips on the user's own key) | Pro (credits) | C4, C13 |
| **Script to video** | none | left out: writes the video for the person; our user films their own | unseen | C7 |
| **Record screen** card | none | missing: not planned yet (sized in `docs/design/record.md`, about 4 days) | Free | C4 |
| Rotating promo card (e.g. *Auto removal*) and a promo banner along the bottom | none | left out: no promotion inside the product | — | C4 |
| **More tools**: Long video to shorts | none | missing: 1.3 | unseen | C4 |
| **More tools**: Video translator | none | missing: 1.6 (captions translated; dubbing waits for 1.9) | Pro (picture `video-translation.png`) | C4, C5 |
| **More tools**: Text to speech | none | missing: not planned (unranked, `plan.md` › Not ranked) | unseen | C4, C5 |
| **More tools**: AI dialogue scene, AI fashion model, AI video, AI image (each AI-badged) | none | left out: image and video generation is hubnx Photo's and 1.9's job, not an editor's home | Pro (credits) | C4 |
| Left nav **Home / Templates / Spaces / AI design** | none: one screen at a time | left out: Spaces is cloud storage; AI design is another product; Templates is its own row (§2.3) | — | C4 |
| **Projects** grid: thumbnail, name, size and duration, a cloud icon for synced ones | none: no list of past edits | missing: not planned (the overhaul's start screen may add a list) | Free | C4 |
| Projects **search**, **grid/list toggle**, **Trash**, **Project sync** | none | missing: not planned (list, search, trash); left out (sync: cloud) | Free | C4 |
| Account tile top left; **Sign in** by *Use QR code*, *Facebook*, *Google*, *TikTok* (no phone number) | none: "Nothing is uploaded. No account. Your videos stay on this computer." (start.privacy) | better: nothing to sign into | Free | C12 |
| Top-right icons: share, update, feedback, settings (home) | top bar: **Feedback**, **Settings** | same | Free | C4 |
| **Auto saved: HH:MM:SS** (editor's top bar, after a check icon) | the edit is saved about a second after each change, written whole then renamed (`project-file.ts`); no visible indicator | same (saves); missing the indicator, not planned | Free | C3, C4 |
| Draft folder: *Save to* in Settings (Mac `~/Movies/CapCut/User Data/Projects/com.lveditor.draft`; Windows `%LocalAppData%\CapCut\User Data\Projects\com.lveditor.draft`) | project file saved with the app's data; location not shown | missing: not planned (no setting to move it) | Free | T3 (3p) |
| Project **title** in the middle of the top bar | none | missing: not planned | Free | C3 |

### 2.2 App menus (CapCut's *Menu* dropdown; the Mac menu bar)

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| **Menu** dropdown, top left of the editor: its full contents | Mac only: app menu (About, Check for Updates…, Settings… ⌘,, Services, Hide, Quit), File (⌘W), Edit, Window, Help (Send Feedback…, Open-source Licenses); Windows and Linux have no menu | unseen (no official picture shows it open); ours: same on Mac, missing on Windows and Linux, not planned | — | C3 |
| Menu › **Layout** › **Transcript-based editing**: swaps the left panel for the *Transcript* panel (an *X* closes it) | the transcript is always beside the video | better: not a mode behind a menu | unseen | C1, C2 |
| Menu › Layout › **Reset current layout** | none: one fixed layout | left out: no layouts to reset | — | (search) |
| Menu › **Settings** › **Performance** › **Proxy**; hardware encoding and decoding toggles | the smooth copy is made automatically ("Getting your video ready for smooth playback…") | better: nothing to turn on | Free | T3, C13 (3p) |
| Menu › Settings › **Draft** › *Save to* | see §2.1 | missing: not planned | Free | T3 (3p) |
| Settings › **Version** › check for updates; **Help › About CapCut** | Settings › Updates › **Check for updates**; Mac app menu › Check for Updates…; update notice: **Restart now** / **What's new** / **Not now** | same | Free | C12, T3 |
| **Shortcut** button beside Pro, Share and Export: the key list, rebindable (the older UI: a *Shortcut* button too) | none; keys are named in tooltips (e.g. "Split (S)", "Cut the selected words (Delete)") | missing: not planned | Free | C3, C13 |
| **Layout** icon with a dropdown (beside Shortcut) | none | left out: one layout | — | C3 |
| Help centre, Feedback, Support: none found in the desktop app by one reviewer ("I couldn't find any Feedback, Help or Support option", Trustpilot 2026-11-27) | top bar **Feedback**; Settings › Help › Send feedback, Open-source licenses, Privacy, Terms; the feedback dialog shows "See exactly what's sent" | better | — | R1 |
| Windows/Linux menu bar | none | missing: not planned (the overhaul decides) | — | — |

### 2.3 Media panel and its eleven tabs (left; pictures `editor-media-panel.png`, `editor-timeline-tools.png`, `empty-editor.png`)

Tabs, in order: **Media, Audio, Text, Stickers, Effects, Transitions, Captions, Filters, Adjustment, Templates, AI
avatar**; a ">" arrow scrolls them when the panel is narrow (C3, C4). A second column of sub-menus sits left of the
list; a search box with sort and filter icons sits above it.

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| Media › **Import** (›Media, ›Subprojects); drop zone "Import: Drag and drop videos, photos, and audio files here" | start screen drop area: "Drop a video here"; one video | same for a video; photos and audio missing: 1.5 (pictures and clips over the video) | Free | C4 |
| Media › **Yours** (the project's imported media) | none: one clip | missing: 1.5 | Free | C3 |
| Media › **AI media** (text to video, image to video) | none | missing: 1.9 | Pro (credits) | C3, C13 |
| Media › **Spaces** | none | left out: cloud storage | Pro? unseen | C3 |
| Media › **Library**: Trending, Green Screen, Background, Intro & Outro, Transitions, Scenery, Atmosphere, Life (stock video) | none | left out: a hosted stock library would need our servers; the person's own footage is the job | Pro marks on many | C3, C6 (`stock-video.png`) |
| "No media? Create with these tools": AI media, AI avatars, **Record** | none | missing: Record, not planned yet; AI left out | Free | C4 |
| Import many files at once; photos, audio | one video | missing: 1.5 | Free | C4 |
| Search box, sort and filter icons (every list) | none | missing: not planned (nothing to search but the transcript, which has Find) | Free | C3 |
| Audio › **Import**, **Yours** | none | missing: 1.8 (the user's own music) | Free | C6 |
| Audio › **Music** (Trending, Hot Bgm, Vlog …) | none | missing: 1.8 (the user's own music; Songbrew linked for music with no claims) | some Pro | C6 (`music-library.png`) |
| Audio › **AI music** | none | missing: 1.9 | Pro? unseen | C3 |
| Audio › **Sound effects** | none | missing: not planned | Free, some Pro | C6, C13 |
| Audio › **Copyright** (a check against music claims) | none | left out: it sends audio to CapCut's servers; our music is the person's own or Songbrew's | Free | C6, C13 |
| Audio › **Extract audio** | none | missing: not planned (audio-only export is its own row, §2.9) | Free | C6 |
| Audio › **Brand music** | none | left out: needs a team account | unseen | C6 |
| Text › **Add text** (Default, Presets) | none: only captions | missing: 1.5 (titles, lower thirds) | Free | C4, C6 |
| Text › **Text template** (animated titles) | none | missing: 1.5 (title and lower-third templates) | Pro marks (`text-templates.png`) | C6 |
| Text › **Effects** (text effects), **AI packaging**, **AI generated** | none | missing: not planned (effects); AI left out | Pro marks | C4 |
| Text › **Auto captions** / **Local captions** (import a caption file) | captions are written automatically when a video opens; no import | same for auto; missing: not planned (SRT import) | Free | C4 |
| **Stickers** tab (and *custom stickers*) | none | missing: not planned | some Pro | C3, C13 |
| **Effects** tab (video effects, body effects, e.g. an old-TV look) | none | missing: not planned | some Pro | C6 (`effects-panel.png`) |
| **Transitions** tab (style dropped between clips) | none: pieces butt-join with 10 ms fades | missing: 1.8 | some Pro | C3, C13 |
| **Filters** tab (Featured, Pro, Hits, Polished, Landscape, Movies, Mono, Portrait, Retro, Night …) | none | missing: not planned | some Pro | C3 (`editor-timeline-tools.png`) |
| **Adjustment** tab (presets, LUT, *Apply to all*) | none | missing: not planned | some Pro | C3 |
| **Templates** tab (whole-project templates from other creators) | none | missing: not planned (title templates only, 1.5) | Pro marks (`templates-library.png`) | C6 |
| **AI avatar** tab (a generated presenter) | none | left out: makes a person who isn't there; our user is the person on camera | Pro | C3, C5 |
| Teal dot on a tab or icon (something new) | none | left out: no badges | — | C4 |

### 2.4 Player (centre)

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| Title **Player** and a ≡ menu (teal dot): contents | none | unseen (the ≡ menu is never shown open); ours: no menu | — | C3, C4 |
| Timecode **current / total** as hh:mm:ss:ff (current in cyan) | "1:05 / 2:30", seconds only | same; frames missing: not planned | Free | C3 |
| **Play** button | **Play** / **Pause** | same | Free | C3 |
| Click the video to play or pause; Space | Space plays and pauses, in the transcript too | same | Free | T1 |
| **Full** button (older UI: *Full*, beside a viewfinder, *Ratio* and full screen) | none | unseen (what *Full* does isn't stated) | Free | C3 |
| **Fit / zoom** viewfinder icon (the picture fits the player; Alt+Shift+Z, 3p) | picture always fits | missing: not planned (zoom into the picture) | Free | C3, T1 |
| **Ratio** dropdown (the player's list is unseen; *Original* and 16:9 appear in Details; the *Auto reframe* panel's *Change aspect ratio to* lists Original, 9:16, 1:1, 16:9, 4:3, 3:4, 5.8", 2:1, 2.35:1, 1.85:1; picture `auto-reframe.png`, an older UI) | **Short (9:16)** switch in the editor, and *For: Wide (16:9) / Short (9:16)* in Export | same for 9:16 and 16:9 (ours keeps the speaker in frame and the frame can be dragged); missing: the other eight, not planned | Free | C3, C4, C7 |
| **Auto reframe** (Video › Basic; follows the subject) | **Short (9:16)**: "Finding the speaker… N%", "Following one of several people.", "No one found." | same for one speaker; two people: 1.4 | unseen | C13, C7 |
| **Full screen** button (Ctrl+Shift+F) | none | missing: not planned | Free | C3, T1 |
| Handles on the frame: drag to move, corner to scale; a round **rotate** handle under it | a Short's frame is dragged on the picture ("Drag the picture to move the frame. It stays put until the next cut.") | missing: not planned for a general picture; same for a Short's frame | Free | C3 |
| Snap guides in the player (hold Ctrl to ignore) | none | missing: not planned | Free | T1 (3p) |
| Preview resolution setting (Player window) | automatic: a smooth copy is made first | better: no setting to tune | Free | C13 |
| Scrub bar under the picture | **Position in the video** slider; the timeline also scrubs | better: CapCut scrubs only on the timeline | — | — |
| Captions drawn on the player | captions drawn on the picture, **Subtitles** or **Word by word** | same | Free | C5 |

### 2.5 Timeline toolbar (the row above the tracks; picture `editor-timeline-tools.png`)

Icons are unlabelled in every picture; labels below come from tooltips in third-party guides and help pages, and are marked.

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| **Select mode** dropdown (A select, B split mode) | none: one mode; **Split (S)** is a button | better: no modes to mix up | Free | T1, T2 (3p) |
| **Undo**, **Redo** | **Undo**, **Redo** in the clean-up panel; ⌘Z, ⇧⌘Z, ⌘Y | same | Free | C3 |
| **Split** (Ctrl/Cmd+B) | **Split (S)** | same | Free | C13 |
| **Delete left** (Q), **Delete right** (W) | split, then **Delete piece**; no one-key version | missing: not planned (two clicks today) | Free | C13 |
| **Delete** | **Delete piece** (Delete); with words selected, Delete cuts the words | same | Free | C13 |
| **Marker** (M; a shield icon) | none | missing: not planned | Free | C13, T1 |
| **Freeze** (freeze frame) | none | missing: not planned | Free | C13 |
| **Reverse** | none | missing: not planned | Free | C13 |
| **Mirror** | none | missing: not planned | Free | C13 |
| **Rotate** | none: a sideways phone clip is turned upright on import | missing: not planned (manual rotate) | Free | C13 |
| **Crop** (and *Resize*) | none | missing: not planned | Free | C13 |
| Clip tools: **Split scenes** | none | missing: not planned | unseen | T4 (3p) |
| Clip tools: **Remove background** (the toolbar and right-click ›AI Tools) | none | missing: 1.7 | Free per store text | S2, T4 |
| Clip tools: **Auto adjust** / **Enhance visual** | none | missing: not planned | Pro (*Enhance quality*) | T4 (3p), C5 |
| Clip tools: **Extract audio** (Ctrl+Shift+S) | none | missing: not planned | Free | T4, T1 (3p) |
| Clip tools: **Enhance audio** | **Clean voice** switch in the clean-up panel (local, with a time estimate) | better: free, runs on the computer | **Pro** (*Enhance voice*) | C5 (`audio-enhance-voice.png`) |
| Clip tools: **Voiceover** (a microphone icon, right side: *Record audio*) | none | missing: not planned yet (own-voice voice-over waits for January, `plan.md`) | Free | T4, C3 |
| **Main track magnet** (P): the first track closes up gaps | a cut always closes up; there are no gaps to manage | same (on all the time) | Free | C13 |
| **Auto snapping** (N) | a word cut snaps to the quietest point between words; a split lands where the playhead is | missing: 1.5 (snapping across tracks) | Free | C13 |
| **Linkage** (~, with a dropdown): moves audio and picture together | picture and sound are one clip | same (nothing to link) | Free | T3 |
| **Preview axis** (S): a yellow line follows the mouse and the player shows that moment | none | missing: not planned | Free | T3 (3p) |
| **Fit timeline** (Shift+Z) | the whole video always fits the strip | same | Free | T1 |
| **Zoom out**, slider, **zoom in** (Ctrl +/-) | none: the strip is the whole video, so an hour talk is one narrow strip | missing: not planned (cuts are made in the transcript; a zoom would help split a piece by hand) | Free | C3, T1 |

### 2.6 The timeline itself (tracks, clips, heads; pictures `editor-overview.png`, `editor-portrait-empty-timeline.png`)

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| Playhead (white line; a handle on the ruler) | playhead; the strip is a slider (`aria-label` "Timeline") | same | Free | C3 |
| Ruler with timecodes (00:00, 00:10 …) | none: the strip has no ruler | missing: not planned | Free | C3 |
| Empty state: "Drag material here and start to create" | not shown: the editor opens with a video | same idea, no empty editor | Free | C4 |
| **Main video track**: filmstrip thumbnails, the clip's name and duration in a header, audio waveform in the clip | one strip: waveform, silences shaded, cut pieces; no thumbnails | missing: not planned (thumbnails) | Free | C3 |
| Extra tracks: text (caption clips in red-brown), effects and filters (purple), stickers, audio, overlay video | none: one clip | missing: 1.5 | Free | C3 |
| Track head: **lock**, **eye** (hide), **speaker** (mute), "…" | none | missing: 1.5 | Free | C3 |
| **Cover** button on the main track (picks the video's cover frame) | none | missing: not planned (a cover frame isn't used by a file export) | Free | C3 |
| Select a clip: white outline; click to select, Shift-click and drag for several | no selection of pieces: **Split (S)** and **Delete piece** act on the piece under the playhead | missing: not planned (multi-select) | Free | C3 |
| Drag a clip to move, drag an edge to trim | pieces can't be dragged; only a punch-in's ends drag | missing: not planned (trim by dragging; move waits for 1.5); today a trim is split then delete | Free | T4 (3p) |
| Right-click menu: Split scenes, **Create compound clip** (Alt+G), **Group** (Ctrl+G), Ungroup (Ctrl+Shift+G), Sync video and audio, AI Tools › Remove Background | none | missing: not planned (compound clip, group); Remove Background 1.7 | Free | C7, T1, T4 |
| Drag between tracks; **Layers can be reordered in every new project by default** (a yellow tooltip) | none | missing: 1.5 | Free | C4 |
| Keyframe diamonds on a clip's properties (§2.7) | none | missing: not planned | Free | C3 |
| Caption clips: double-click opens the caption editor; Ctrl/Cmd+B splits a caption | the transcript is the caption editor | same: the transcript is the caption editor (§2.8) | Free | C9 |
| Timeline scroll: Ctrl+scroll zoom, Alt+scroll sideways | none | missing: not planned | Free | T1 (3p) |
| Punch-in blocks along the top of the strip ("Punch-ins, along the top: drag an end to shorten one…") | **Smooth jump cuts** switch: gentle alternating punch-ins, each a block to shorten or remove | better: automatic, each adjustable; CapCut has no equivalent in any source read | — | (ours) |

### 2.7 Right-hand inspector (what it shows for what is selected)

Nothing selected shows **Details**. A video clip shows six tabs: **Video, Audio, Speed, Animation, Adjust, AI stylize**
(*AI media* instead for a generated clip). A text clip shows its own (below). Pictures: `transcript-editing.png`,
`editor-timeline-tools.png`, `audio-*.png`, `color-correction.png`, `cutout-workspace.png`.

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| **Details** (nothing selected): Name, Saved or Path (the label differs between pictures), Ratio or Aspect ratio (*Original*), Resolution (*Adapted*), Color space (*Rec. 709 SDR*), Frame rate (30.00fps), Import material or Imported media (*Keep in original place* or *Stay in original location*), Proxy (*Turned off*, "?"), Arrange layers (*Turned on*, "?"), **Modify** | none while editing; the export panel's **Details** shows the size, frame rate and Mb/s about to be made | missing: not planned (project settings: ratio, resolution, frame rate; ours follow the clip and the export choices) | Free | C1, C3, C4 |
| Video › **Basic** › **Transform**: **Scale** slider and %, **Uniform scale** toggle, **Position** X and Y, **Rotate**, six align buttons | none (a Short's frame is dragged on the picture) | missing: not planned | Free | C3 |
| Video › Basic › **Blend** (blend mode, a checkbox) | none | missing: not planned | Free | C3 |
| Video › Basic › **Stabilize** | none | missing: not planned | **Pro** | C3 |
| Video › Basic › **Enhance quality**, **Reduce image noise** | none | missing: not planned | **Pro** | C5 (`pro-effects-ai-tools.png`) |
| Video › Basic › **Optical flow** | none | missing: not planned | **Pro** | C5, S2 |
| Video › Basic › **AI expand**, **AI remove** | none | left out: generative fill belongs to hubnx Photo and 1.9 | Free (*AI expand*) | C5 |
| Video › Basic › **Auto reframe** (also the Ratio panel) | see §2.4 | same | unseen | C13 |
| Reset arrow and **keyframe diamond** (◇, with previous and next arrows) beside each property; Alt+K opens the keyframe panel | none | missing: not planned | Free | C3, T1 |
| Video › **Remove BG**: *Auto removal* | none | missing: 1.7 | Free per store text | S2, C5 (`cutout-workspace.png`) |
| Video › Remove BG: *Chroma key*, *Custom cutout* (smart brush) | none | missing: 1.7 (chroma key) / not planned (custom cutout) | Free | C13, C5 |
| Video › Remove BG: **Stroke** presets (Paper, Luminescence, Hand-drawn, Straight, Solid, Offset, Dotted; Size, Spacing) | none | missing: not planned | unseen | C5 |
| Video › **Mask** (shapes, feather) | none | missing: not planned | Free | C3, C13 |
| Video › **Retouch**: Face, Body, presets, Single face, Auto styles | none | left out: reshapes a person's face and body | some Pro | C3 |
| Video › **Audio** tab, **Basic**: **Fade in**, **Fade out**; volume (±0.1 dB keys, 3p) | 10 ms fades at every cut, automatic; no volume control | missing: not planned (volume, longer fades); fades at cuts are *better* (no click) | Free | C5, T1 |
| Audio › Basic › **Normalize loudness** (a target) | every export is set to −14 LUFS (YouTube's loudness) automatically | better: free and automatic, no target to choose; no other targets, not planned | **Pro** | C5 (`audio-normalize-loudness.png`) |
| Audio › Basic › **Enhance voice** (with an intensity) | **Clean voice** switch (about 24 s a minute at normal priority here; the estimate shows on the switch) | same: local and free | **Pro** | C5 (`audio-enhance-voice.png`) |
| Audio › Basic › **Reduce noise** (an intensity) | **Clean voice** removes background noise ("Background noise removed") | same | **Pro** | C5 (`audio-reduce-noise.png`) |
| Audio › Basic › **Audio translator** | none | missing: 1.6 for captions, 1.9 for dubbing | **Pro** | C5 (`video-translation.png`) |
| Audio › Basic › **Separate audio** (vocal isolation) | none | missing: not planned | **Pro** | C13 |
| Audio › Basic › **Fill channel** | none | missing: not planned | unseen | C5 |
| Audio › **Voice changer**, voice filters | none | left out: our user's voice is the product | some Pro | C13 |
| **Speed** tab: *Standard*, *Curve*; 0.1x to 100x; (Ctrl+R opens, Shift+B curve) | none | missing: not planned | Free | S2, C13 |
| **Animation** tab (clip in, out, loop): contents unseen | none | missing: not planned | unseen | C3 |
| **Adjust** tab: *Basic*, *HSL*, *Curves*, *Color wheel* | none | missing: not planned | Free | C13, C6 (`color-correction.png`) |
| Adjust: **Color match**, **Color correction** (with *Intensity*) | none | missing: not planned | **Pro** | C6 |
| Adjust: **LUT** (name and intensity), **Protect skin tone**, **Save as preset**, **Apply to all** | none | missing: not planned | unseen | C6 |
| **AI stylize** tab: contents unseen | none | left out: restyles the person's face and look | Pro? unseen | C3 |
| Text clip › **Text** › *Basic* (font, size, colour, alignment; "The 1 paragraph" box), *Templates*, *Effects*; **Transform**; **Save as preset** | none | missing: 1.5 | some Pro | C4 (`editor-skateboard-stickers.png`), C6 |
| Text clip › **Text to speech** (voices, *Generate speech*), **AI avatars** | none | missing: not planned (text to speech, unranked); AI avatars left out | **Pro** (avatars) | C5 (`text-to-speech-panel.png`), C13 |
| Text clip › **Animation** (in, out, loop) | none | missing: 1.5 | unseen | C3 |
| Hold Alt and drag a text box's handle to resize from the centre | none | missing: 1.5 | Free | T1 (3p) |

### 2.8 Captions: auto captions, the list, styles, translation, files

Pictures: `auto-captions-editor.png`, `editor-cloud-captions.png`, `transcript-editing.png`, `text-templates.png`.

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| Captions tab › sub-menu: **Auto generated** (*Auto captions*, *Auto lyrics*), **Templates**, **AI packaging**, **Add captions**, **AI emojis** | none; captions are written when a video opens ("Writing captions…") | better: no step to find | mixed | C3, C5 |
| Auto captions form: **Spoken language** (*Auto detect*, *English* …; the list's length is unseen) | the speech model reads 25 languages (plan.md); no choice to make | same; better: nothing to pick | Free | C5, C4 |
| Auto captions: **Bilingual captions** (a dropdown, *None* by default) | none | missing: 1.6 | Pro in one picture (`editor-cloud-captions.png`), unmarked in another (`auto-captions-editor.png`) | C4, C5 |
| Auto captions: **Auto highlight keywords** (a colour on key words) | **Word by word** lights each word as it's said | missing: not planned (keywords picked by meaning) | **Pro** | C4, C13 |
| Auto captions: **AI emojis** | none | left out: not our user's look | unseen | C4 |
| Auto captions: **Identify filler words** (toggle; the label reads "filter words" on one CapCut page) | filler "ums" marked in the transcript; "Hide ums in captions" | same (ours is English "um" and "uh" only, real about 70% of the time; `words.ts`) | Pro in one picture, none in another | C2, C4, C5 |
| Auto captions: **Delete current captions** (checkbox; replaces earlier ones) | none: one set of captions | left out: no second set to replace | Free | C4 |
| Auto captions: **Generate** button | automatic; a bar shows progress ("Writing captions…") | better: no button | Free | C4 |
| Cloud: auto captions need a connection (3p; Auto Cut needs one, C12) | the speech model runs on the computer (downloaded once: "Getting the speech model ready (first time only)…"); nothing leaves | better | — | C12, (3p) |
| Caption list in the right panel: numbered lines, a search box, four header icons, a **+** and a trash on each line | the **Transcript** is the list: words, pauses, Find | same | Free | C5 (`auto-captions-editor.png`) |
| Edit a caption line: double-click the block on the timeline, or right-click › *Edit Captions*; changes save automatically | the transcript isn't editable yet | missing: 1.2.2 (*Correct a misheard word*) | Free | C9 |
| **Find & Replace** (older UI) | **Find** (⌘F, next ⌘G, previous ⇧⌘G, Enter and Shift+Enter, "N of M", "No match"); no replace | same for find; missing: replace, not planned | Free | S1 (older UI), C3 |
| Batch edit: Ctrl/Cmd/Shift-select lines › Edit › one box for all | none | missing: not planned | Free | C9 |
| Split a caption at the playhead: Ctrl/Cmd+B; **Enter** splits, **Ctrl+Enter** a line break (3p) | none | missing: 1.2.2 | Free | C9, T1 |
| Caption **Style** tab, **Apply to all captions** (font, size, colour, stroke, shadow, background) | **Caption style**: *Subtitles*, *Word by word*; one look for the lot | missing: not planned beyond the two looks (rank 1 in §6) | Free | C9 |
| Caption **Templates** (a styled look, many Pro) | none | missing: not planned | some Pro | C3, C13 |
| Caption **Animation** (in, out, loop) | **Word by word** | missing: not planned | unseen | C5 |
| **Text to speech** on a caption | none | missing: not planned | Pro? unseen | C5 |
| Captions in a **Short**: placed by the person | captions sit in the lower third of a 9:16 Short | same; position not movable, missing: not planned | Free | C3 |
| Export captions as **SRT** or **TXT** (a *Captions* checkbox; only auto-generated captions, typed text excluded) | Export › **Captions: In the video / As a file (.srt) / None** | same for .srt; TXT missing: not planned | Pro badge in a 3p picture | C9, T3 |
| Captions burned in | **Captions: In the video** | same | Free | C9 |
| **Auto lyrics** | none | left out: for songs | unseen | C5 |
| **AI packaging** (a styled caption look chosen for the video) | none | left out: our user chooses the look | unseen | C4 |

### 2.9 Transcript, silences, fillers, auto-cuts (the part our user came for)

Pictures: `transcript-editing.png`, `filler-words-lists.png`, `smart-search.png`. Transcript editing is a **layout** on
desktop (Menu › Layout) and a right-click item (*Transcript-based editing*) on the web (C1, C2).

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| **Transcript** panel replacing the left panel: a flowing paragraph, "[…1.14s]" at each pause, a close *X* | **Transcript** label, always open; words, "1.2 s pause" pills | same | unseen | C1, C2 |
| **Search for ke…** box (find in transcript) | **Find** (⌘F) with next and previous, matches lit | same | unseen | C2 |
| Select words by dragging (several unseen); a pop-up over the selection: **Delete** and **Text template** | drag across words; a bar: **Cut**, **Put back**, count and seconds; Delete or Backspace | same; **Text template** missing: 1.5 | Delete: unseen | C1, C2 |
| Select by keyboard (arrows, Shift+arrows, sentence jumps, ⌘A) | arrows word to word, ⌥/Ctrl+arrows by sentence, Shift extends, Home/End, ⌘A, Esc, Enter toggles; a screen reader hears each word and its state | better: no CapCut source documents any | — | (ours; C1) |
| Deleting words cuts the picture and sound together; a play-back jumps over the cut | same; "Cut N words, X seconds" announced; the cut snaps to the quietest point; 10 ms fades; Undo in view | better: snap, fade, announce | unseen | C1 |
| **Show or hide deleted text** (a toggle; its label is unseen) | cut words stay in place, struck through; no switch to hide them | same; missing: a hide switch, not planned | unseen | C1 |
| Put a deleted word back | click struck words or **Put back** (Enter, ⇧⌘⌫) | better: one click, per word | unseen | (ours) |
| **Remove filler words** dropdown, left of the "…" menu | dotted "possible um" words; one click each; "N possible ums: click one in the transcript to cut it" | missing: a one-click list, not planned until fillers measure 80% (`product.md`) | unseen | C2 |
| Filler list window: tabs **All**, **Pause**, **Repeat**, **Filler words**; **Select all**; one row per item (strikethrough text, *Pause 3s* / *Repeat* / *Filler words* pills) | **Clean up** panel: "Clean up: N silences" and **Cut**, one shared setting; no list of ums | same for pauses; missing: *Repeat* (stutters), not planned | list: unseen | C7 (`filler-words-lists.png`) |
| Filler list: **Create compound clip** (checkbox), **Cancel**, **Delete** | **Cut · X shorter**; **Put all the silences back**; **Cut the rest**; Undo | better: every silence shown on the strip first, reversible one by one | **Pro** badge on Delete in the picture | C7 |
| Pause length shown as seconds ("Pause 3s"); a threshold control is unseen | **Pauses: Tight / Natural / Relaxed** | better: one setting with three plain names | unseen | C7, C2 |
| "Auto Remove Silence" in the toolbar with a *Silence Threshold (dB)* and a *Minimum Gap Duration* slider | none | unseen in CapCut's own pages: one third-party guide describes it, others don't (3p, disputed) | — | T5 (3p) |
| **Auto Cut** / *Auto-Clipping* (to beats, speech pauses, text prompts; Edit › AI Tools; desktop v5+, cloud, not on web) and *Speech Pause Detection* (3p) | **Clean up** (local, no connection) | same; better: no upload | unseen | C12, T9 |
| **EditPilot** (desktop only, English prompts: "remove filler words", "trim pauses", "add captions", "reduce background noise") | none | missing: 1.9 as a prompt on the user's own model (G11 later) | credits/Pro unseen | C8 |
| Edit the transcript to match the captions (a correction carries to the caption track; web page C2 says so; desktop *unseen*) | none | missing: 1.2.2 | unseen | C2, C9 |
| Language of the transcript (web: *Language used in media* dialog, then **Transcribe**) | no choice shown; the speech model handles 25 languages (plan.md) | same | Free | C2 |
| **Smart search** in the media panel: results by *Image* and *Speech* (a word said or seen), and *People (12)* faces | **Find** in one transcript | same for speech in one clip; missing: search across clips and faces, not planned | **Pro** (and *VIP* on People) | C7 (`smart-search.png`) |
| One-click **Remove** card on the web (counts fillers and seconds, "0 filler words found" after) | none | missing: see Remove filler words above | Free label | C2 |
| **Auto-cut speech** inside *Script to video* and *AI video maker* | none | left out: makes video from a script | Pro | C7 |
| Undo of the whole filler removal in one step | **Undo** in the clean-up panel; each pause or "um" put back by a click | same | Free | C2 |
| Speaker labels in the transcript | none | missing: 1.4 | unseen | (search) |

### 2.10 Export dialog (every option; pictures `export-dialog-1080p-h264.png`, `export-dialog-8k-hevc.png`, `export-panel-settings.png`, `export-dialog-over-project.png`, `export-window-resolution-format.png`)

The dialog sits over the editor; **Export** is the top bar's only filled control (cyan, about 22 px high at 1680 px
wide). Pressing it opens the dialog; a second **Export** inside saves (C13).

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| **Export** button, top right (cyan fill) | **Export** button | same | Free | C3 |
| **Name** field | none: the file is named after the video | missing: not planned | Free | C3 |
| **Export to**: a folder button | **Saves to** with **Change…** | same | Free | C3 |
| Thumbnail with **Edit cover** | none | missing: not planned | Free | C3 |
| **Video** checkbox (export the picture) | none: export is always the picture and sound | missing: not planned with audio-only | Free | C3 |
| **Resolution**: 480p, 720p, 1080P, 2K (2560x1440), 4K (3840x2160), 8K shown | **Size**: 720p, 1080p, 4K (never above the clip) | missing: 480p, 2K, 8K, not planned; 4K free for us | 2K, 4K locked for free accounts per C10; C9 lists them without saying (conflict, §6) | C9, C10 |
| **Bit rate**: *Recommended*, *Lower*, *Higher*, *Custom* (Kbps; CBR / VBR radios) | fixed by size: 5, 8 and 40 Mb/s; shown in **Details** | missing: not planned (custom bit rate) | Free | C3, C6 |
| **Codec**: H.264 or HEVC | H.264 (the YouTube preset: H.264, AAC 192 kb/s); HEVC not offered | missing: not planned (HEVC) | HEVC: unseen | C3, C5 |
| **Format**: mp4 or mov | mp4 | missing: not planned (mov) | Free | C6 |
| **Frame rate**: 24, 25, 30, 50, 60 | the clip's own | missing: not planned (a choice); 60 is Pro on CapCut | 60: **Pro** | C10 |
| **Optical flow** (smooth frame-rate changes) | none | missing: not planned | **Pro** | C5 |
| **Color space** (Rec.709 SDR; HDR when the clip is HDR) | an HDR clip is tone-mapped to SDR automatically | better: nothing to pick; HDR output missing, not planned | unseen | C3, (ours) |
| **Sync exported videos to space** | none | left out: cloud | Free | C3 |
| **Audio** checkbox and **Format** (MP3, WAV, AAC) | none: sound goes in the video | missing: not planned (audio-only) | Free | C6, T5 (3p) |
| **Captions** checkbox: **SRT** or **TXT** | **Captions**: *In the video* / *As a file (.srt)* / *None* | same; missing: TXT | Pro badge reported | C9, T3 |
| Footer line: "Duration: 1m 41s, Size: about 581 MB" | **Details**: size, frame rate, Mb/s | same | Free | C3 |
| **Pro benefits: 2 item** link, red or purple | none | left out: no Pro | — | C3 |
| **Cancel** (grey) | **Cancel**; a cancelled export leaves nothing | same | Free | C3 |
| A progress bar and **Edit More** / **Share** after export | progress; **Show in folder** | same; missing: direct share, below | Free | C13 |
| **Share** button beside Export (TikTok and YouTube direct) | none | missing: not planned (an upload needs the person's sign-in to each service) | Free | C13 |
| Export part of the timeline: **I** and **O** markers, **Shift+X** | none: the whole edit | missing: not planned | Free | C9 |
| **Run a copyright check** before export | none | left out: needs upload | Free | C13 |
| Watermark: none on Pro; free-tier watermark rules per platform (help: "watermark-free export" is a Pro item) | no watermark ever | better | **Pro** | C10 |
| **Loudness**: none stated for the free export | every export −14 LUFS, AAC 192 kb/s | better | — | (ours) |
| **Shorts preset** (9:16 at 1080 x 1920) | **For: Short (9:16)**; a warning past 3 minutes ("tooLong") | same | Free | C13, T5 |
| Premium-content check at export ("CapCut Pro is required for this setting. Join now to unlock."; "This content requires CapCut Pro." banner with **Upgrade**) | none | better: nothing is locked | — | C10 |
| Export in the background while editing | one export at a time; the app stays open | unseen on CapCut's side | — | — |

### 2.11 Settings and preferences

CapCut's desktop settings are third-party-described only; no official picture shows the dialog.

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| Settings › **Draft** (*Save to*, cache) | none | missing: not planned | Free | T3 (3p) |
| Settings › **Performance**: hardware acceleration toggle (C13); *Proxy* under it (3p) | none; automatic | better | Free | C13, T3 |
| Settings › **Audio** tab and **Player** tab (preview resolution): named by CapCut, contents unseen | none | unseen | — | C13 |
| Settings › **Shortcuts** (rebinding) | none | missing: not planned | Free | C13 |
| Settings › **Language** ("How Do I Switch Languages in CapCut?", C11) | English only | missing: not planned | Free | C11 |
| Settings › **Version**, update | Settings › **Updates** › **Check for updates**; **Restart now**, **What's new**, **Not now** | same | Free | C12 |
| Settings › Account, subscription, cloud storage (1 TB on Pro, 3p) | none | left out: no account | — | T7 |
| Settings › Privacy, terms, licences | Settings › Help: **Privacy**, **Terms**, **Open-source licenses** | same | — | — |
| Settings › **Check-in** (count of installs) | "Counts-once check-in" (what is sent is shown) | better: CapCut's data use isn't stated on the pages read | — | (ours) |

### 2.12 Account, plans, sync

| CapCut control | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| **Sign in** top left (QR code, Facebook, Google, TikTok); a session that "may expire silently" | none | better: no account | — | C12 |
| **Pro** button in the top bar (purple diamond) | none | left out: no plans | — | C3 |
| Purple diamond = Pro; **blue diamond** = Standard (mobile only) | none | left out | — | C10 |
| Pro: 2K, 4K and 60 fps export, watermark-free, AI generation, premium templates and effects, expanded cloud | all of ours free | better | — | C10 |
| Cloud: **Spaces**, Project sync, Auto-Save to Cloud | none; projects stay on the computer | left out: nothing uploaded | — | C12 |
| **Credits** (Seedance 2.5, AI video; billed per second) | none | left out; 1.9 uses the person's own key | Pro, Ultra | C13 |

### 2.13 Keyboard shortcuts

CapCut's help centre publishes three keys (Ctrl/Cmd+B, Space, the arrows; C13) and, for export ranges, I, O and
Shift+X (C9); it says the keys "can change to fit how you already use other apps" (C13) and keeps the list in the
app's **Shortcut** panel, which wasn't visible. The rest is the consensus of two third-party cheat sheets, agreeing key for
key (T1, T2; one is dated 2026-03-05). A third (Skillademia) disagrees with both (it gives Ctrl+D as
duplicate, Ctrl+T as add text, Ctrl+Shift+E as export, Q as insert) and is **not counted**. Windows keys shown; on a Mac
Ctrl is Cmd.

| CapCut shortcut | hubnx Video today | Verdict | Pro? | Source |
|---|---|---|---|---|
| **Ctrl+B** split at the playhead | **S** (or the **Split (S)** button) | same | Free | C13, T1 |
| **Ctrl+Shift+B** split every track | none: one track | missing: 1.5 | Free | T1 |
| **Q** delete everything left of the playhead, **W** everything right | none | missing: not planned | Free | T1, T2 |
| **Space** play and pause | **Space**, also from inside the transcript (plays from the caret) | same | Free | C13, T1 |
| **←** and **→** one frame | arrows move a word (←/→) or a line (↑/↓) in the transcript | missing: not planned (frame step); the arrows do something else here | Free | C13 |
| **Shift+←** and **Shift+→** several frames | **Shift+arrows** extend the word selection | missing: not planned (frame jump) | Free | T1 |
| **↑** and **↓** previous and next cut | none | missing: not planned | Free | T1 |
| **Home** and **End** to the start and end | **Home** and **End** in the transcript | same | Free | T1 |
| **J**, **K**, **L** shuttle back, pause, forward | none | missing: not planned | Free | T1, T2 |
| **I** and **O** set In and Out; **Shift+Enter** plays from In | none | missing: not planned | Free | C9, T1 |
| **Shift+X** select an area by the clip under the playhead, **Alt+X** clear | none | missing: not planned | Free | C9, T1 |
| **A** select mode and **B** split mode | none | left out: ours has no modes | Free | T1, T2 |
| **[** and **]** select the clip to the left, to the right | none | missing: not planned | Free | T1 |
| **V** turn a clip on or off | none | missing: 1.5 | Free | T1 |
| **Ctrl+G** group, **Ctrl+Shift+G** ungroup | none | missing: not planned | Free | T1 |
| **Alt+G** compound clip, **Alt+Shift+G** break it | none | missing: not planned | Free | T1 |
| **Ctrl+J** match cut | none | missing: not planned | unseen | T1 |
| **M** add a marker, **Alt+M** a marker in a new colour | none | missing: not planned | Free | T1 |
| **Shift+M**, **Alt+Shift+M** next and previous marker | none | missing: not planned | Free | T1 |
| **Shift+Z** fit the timeline | the strip always fits | same | Free | T1 |
| **Ctrl +** and **Ctrl -** zoom the timeline; **Ctrl+scroll** zoom, **Alt+scroll** sideways | none | missing: not planned | Free | T1 |
| **Ctrl+R** speed panel; **Shift+B** speed curve | none | missing: not planned | Free | T1 |
| **Ctrl+Shift+S** extract or restore audio | none | missing: not planned | Free | T1 |
| **Ctrl+.** and **Ctrl+,** volume up and down 0.1 dB | none | missing: not planned | Free | T1 |
| **P** main-track magnet | on always | same | Free | T1 |
| **N** auto snapping | cuts snap to the quietest point between words, always | missing: 1.5 (across tracks) | Free | T1 |
| **~** linkage | audio and picture are one clip | same | Free | T1 |
| **S** preview axis (the yellow line) | **S** is Split here | missing: not planned; the key means something else in each app | Free | T1, T3 |
| **Alt+K** keyframe panel; **Shift++** add a keyframe | none | missing: not planned | Free | T1 |
| **Ctrl+Shift+F** (Mac: Cmd+Ctrl+F) full-screen preview, **Esc** leaves | none | missing: not planned | Free | T1 |
| **Alt+Shift+Z** fit the preview | none | missing: not planned | Free | T1 |
| Hold **Ctrl** to ignore snap guides | none | missing: not planned | Free | T1 |
| **Delete** and **Backspace** delete | **Delete** and **Backspace**: selected words first, else a punch-in, else the piece under the playhead | same | Free | T1 |
| **Ctrl+C**, **Ctrl+X**, **Ctrl+V** | none: nothing to paste into | missing: not planned | Free | T1 |
| **Ctrl+Z** undo, **Ctrl+Shift+Z** redo | **⌘Z** / **Ctrl+Z**; **⇧⌘Z** and **⌘Y** | same | Free | T1 |
| **Ctrl+N** new project, **Ctrl+I** import | none: the start screen's **Choose a video** button | missing: not planned | Free | T1 |
| **Tab** cycles the material panel's tabs | **Tab** moves through the controls; the transcript is one tab stop (words use arrows) | same | Free | T1 |
| **Ctrl+Alt+Q** back to the edit page; **Ctrl+Q** quit | **⌘Q** on a Mac (app menu); **⌘W** closes the window | same on a Mac; Windows and Linux: missing, not planned | Free | T1 |
| **Enter** splits a caption; **Ctrl+Enter** a line break in it | **Enter** toggles a cut word or pause back | missing: 1.2.2 (editing a caption's text) | Free | T1 (3p) |
| **Alt** + drag resizes a text box from its centre | none | missing: 1.5 | Free | T1 (3p) |
| Find in the transcript: key *unseen* | **⌘F** find, **⌘G** next, **⇧⌘G** previous, **Enter** and **Shift+Enter**, **Esc** closes | better: documented, with a visible bar | unseen | C2 |
| Select words by keyboard: *unseen* | **Shift+arrows**, **⌥/Ctrl+arrows** by sentence, **⌘A**, **Esc**; typing never cuts | better: no CapCut source documents any | — | (ours) |
| Put back what was cut: *unseen* | **Enter**, **⇧⌘⌫**, or a click | better | — | (ours) |
| Rebind keys (Shortcut panel) | none | missing: not planned | Free | C13 |

## 3. User flows, step by step

The first user's path, with CapCut's steps as its own pages and pictures show them (click counts are estimates from the
pictures, not measured). Ours is today's app (`be8825b`).

| Step | CapCut desktop | hubnx Video today |
|---|---|---|
| 1. First open | Download (a third-party review says over 3 GB installed, T6; the Mac app is 1.13 GB, S1). Home screen: **Create project**, promo cards, *More tools* (all AI-badged). **Sign in** top left by QR code, Facebook, Google or TikTok, no phone number; one reviewer found no guest use (C12, T8). About 20 minutes "to get comfortable" (T8) | The start screen: "Drop a video here", **Choose a video**, "Nothing is uploaded. No account." Nothing to sign into |
| 2. Import | **Create project**, then **Import** in the media panel (or drop files on the zone), then drag the clip to the timeline (about 4 steps; C3, C4). Photos and audio too | Drop or choose one video: 1 step. It's read and prepared at once, with a status line ("Getting your video ready for smooth playback…") |
| 3. Captions | Captions tab, **Auto captions**, language, optional *Identify filler words*, **Generate**; the caption list fills on the right; bilingual and keyword highlight are Pro (C5). Cloud (3p) | Automatic when the video opens ("Writing captions…"); the models download once ("first time only"); the words appear in the **Transcript** as they're heard |
| 4. Cut silences and fillers | **Menu › Layout › Transcript-based editing**, then **Remove filler words** (a list: All / Pause / Repeat / Filler words, Select all, **Create compound clip**, **Delete**, a Pro badge in one picture; C7); or select words, pop-up **Delete**. A third-party guide describes a threshold slider no CapCut page confirms (T5) | **Clean up** panel: "Clean up: N silences", each shaded on the strip; **Pauses: Tight / Natural / Relaxed**; **Cut** or **Cut the rest**; **Put all the silences back**; Undo. "Ums" are dotted in the transcript, one click each |
| 5. Trim and split | Playhead, **Ctrl+B**, select, **Delete** (or **Q**/**W** for one side); drag edges; a multi-track timeline (C13, T1) | Playhead, **S**, **Delete piece**; words dragged and cut in the transcript; pieces can't be dragged |
| 6. 9:16 short | Player **Ratio** › 9:16, or Video › Basic › **Auto reframe** (a list of nine ratios; C7). Captions, text and effects sized by hand | **Short (9:16)** switch; "Finding the speaker… N%"; frame follows the speaker; drag the picture to place it; captions in the lower third |
| 7. Export | **Export** (top right): Name, folder, Resolution, Bit rate, Codec, Format, Frame rate, Color space, Audio, Captions (Pro badge reported); a **Pro benefits** link; "CapCut Pro is required for this setting" when a locked setting or item is chosen, found **at export** (C10, R1); then **Export** again (C13); **Share** to TikTok or YouTube | **Export**: *For* Wide or Short, *Size* 720p / 1080p / 4K, *Captions* in the video, as a file or none, *Saves to*; the YouTube loudness and codec are fixed; **Export**; **Show in folder** |

Cases, each at the step it matters:

| Case | CapCut desktop | hubnx Video today |
|---|---|---|
| First use | Sign-in, home screen with promotions, then an empty editor: "Drag material here and start to create". A teal dot marks new items; a yellow tooltip "Layers can be reordered in every new project by default" (C4) | One screen, one choice. A privacy line. The first caption run downloads a model ("first time only") |
| Expert | Rebindable keys, a **Shortcut** panel, more than 40 keys (§2.13), keyframes, groups, compound clips, markers | Fewer keys, all in tooltips; the transcript keys are complete; nothing to rebind |
| Empty | Empty editor, empty media panel ("Import: Drag and drop videos, photos, and audio files here"; "No media? Create with these tools"), empty timeline hint (C4) | No empty editor; the transcript says "Words appear here as they're heard." until words arrive |
| Error | Help articles for failures: *Why Can't I Use Auto Cut?* (needs an internet connection, desktop v5+; C12), *Why Is My Video Not Showing in CapCut?*, *Why Are Effects Not Applying*, *Captions fail to export* (typed text can't be exported; C9, C11); no Feedback or Help found by a reviewer (R1, 2026-11-27); a Mac user lost an hour's recording when the app closed (R2, 2026-11-29) | A plain refusal line for each case ("Cutting opens when the transcript is finished.", "That would leave less than a second of video, so nothing was cut."); a failed job says what failed ("The sound couldn't be read…") with **Send a problem report**; the edit is saved about a second after each change |
| Offline | **Auto Cut** is cloud-processed and needs a connection; templates, sync and AI features fail without one ("fails to load templates, sync projects, or access AI features"); desktop sessions "may expire silently" (C12); local projects work offline (C12) | All of it works offline after the speech and voice models are downloaded once; checking for updates and sending feedback need the network |
| A large file: an hour talk, 4K | **Proxy** (Menu › Settings › Performance; off by default, "Turned off" in Details; T3, C4); minimum 8 GB RAM, Intel 6th gen or Ryzen 1000, 2 GB VRAM, recommended 16 GB and 6 GB VRAM (S2); reviewers: "slowly degraded into an unusable state" after 7 months (R1, 2026-09-24), "Lags, RAM hungry" (R1); 4K needs "enough GPU/CPU" (C9) | A smooth copy is made automatically; the hour talk's Delete, undo, spacing and frame times are checked (`check-word-cuts.ts --hour`); a minute of 4K HEVC needs 27 s (SDR) to make its proxy and 107 s its export copy on the Intel Mac here (plan.md › Risks, 2026-11-21), so a long 4K clip waits before it opens |
| Keyboard only | Shortcut panel and rebinding (C13); selecting words by key *unseen*; the toolbar's icons carry no labels in any picture | Every control is a native button or a labelled region; the transcript has a full key set (§2.13); Tab reaches each control |
| Screen reader | *unseen*: no CapCut source mentions one | The transcript is a labelled listbox, each word read with its state ("cut", "possible um"), each cut announced in a polite live region; the strip is a slider; axe-core is run on the transcript (`check-word-cuts.ts`) |
| A phone clip | Imported as is; a sideways clip: *unseen* | A sideways phone clip is turned upright once, by the app (the preview check) |
| An HDR clip | Color space *Rec. 709 SDR* in Details; HDR handling *unseen* | Tone-mapped to SDR through an edit copy (the export check) |

## 4. Users' pains with CapCut (desktop where stated)

Counts and the top complaint groups for the Apple and Microsoft listings are in [easy-editors.md](../easy-editors.md)
and [product.md](../../product.md); these rows are quotes read 2026-12-10. **Trustpilot** is capcut.com (1.2 TrustScore,
1,444 reviews, all platforms). **Apple's feed** is the public customer-review feed (500 newest, 2026-11-21 to 12-08;
37 are for the Mac app v9.x, 463 for the iPhone app v20.x; **phone quotes are marked** and aren't desktop).
Reddit refuses the search tool and G2 and Capterra refuse the fetcher, so neither is quoted.

| Pain | What users say (source, date) | How we remove it |
|---|---|---|
| A paywall at the last step | "Holding a creator's finished project hostage at the export stage is a blatant dark pattern" (Trustpilot, 2026-11-22, 1 star). "This you note only at the moment you want to export, meaning hours and hours of work editing are lost." (Trustpilot, 2026-11-11). "Every time my video looks good with effects it asks me for pro." (Apple, Mac v9.9.0, 2026-12-01, 1 star) | Nothing is locked: 4K, no watermark, every control free. No Pro badge exists to remove |
| A UI built to push upgrades | "The whole mess of the UI and UX is designed to confuse and tire users into paying extra for everything." (Trustpilot, 2026-12-03, 1 star). "capcut is complicated unclear tricky opaque." (Trustpilot, 2026-12-06) | One path, plain labels, the clarity check on every screen (`docs/brand.md`) |
| Features moved to paid, layout moved | "less features, more complicated than ever" (Apple, **iPhone**, 2026-12-02). "the dark mode was gone entirely … this new layout is disgusting" (Apple, **iPhone**, 2026-11-21). CapCut's own help: "some tools, buttons, or menus have been moved, redesigned, or reorganized" (C11, 2026-01-07) | No subscription and no feature goes paid later (G14, `product.md`). The overhaul keeps one layout; light and dark both ship |
| Icons and thumbnails | "the track icons are ultra small, tracks cannot be renamed, media thumbnails are huge." (Trustpilot, 2026-07-18, 2 stars). "very terrible UI for almost everything." (Trustpilot, 2026-09-11) | Labelled buttons at a readable size; type and spacing scales (`local/ui-research/capcut.md`); tracks arrive in 1.5 and are named |
| Things are hard to find | "The audio mixer was hard to find… in a side panel" (techbehindit, 2026-04-12). "I couldn't find any Feedback, Help or Support option." (Trustpilot, 2026-11-27, desktop). "Hides X … tiny X … same color as the screen" (Apple, **iPhone**, 2026-12-07) | **Feedback** and **Settings** are in the top bar on every screen; every control carries its label |
| Account and subscription tangles | "makes it confusing to understand which account or subscription is connected to which email" (Trustpilot, 2026-08-22). "To cancel the subscription you have to go to desktop only." (Trustpilot, 2026-11-15) | No account, no subscription |
| Lost work, crashes | "When I unplug the computer it does not save my projects." (Apple, Mac, 2026-12-01). A one-hour recording closed and the work was gone (Apple, Mac, 2026-11-29, paraphrased). "crashes constantly" (Apple, Mac v9.8.0, 2026-11-23, 1 star) | The edit is written whole to disk about a second after each change, then renamed over the last (`project-file.ts`); the last save is kept as `.previous` |
| Lag and RAM on long projects | "I've been using Capcut on PC for about 7 months, but it has slowly degraded into an unusable state." (Trustpilot, 2026-09-24). "the program is really inefficient, buggy, laggy, still not able to copy and paste a video timeline from one to another project" (Trustpilot, 2026-11-26) | A smooth copy, automatic; measured on an hour talk. Copying a timeline across projects: not ours (one clip, no timelines to move yet) |
| The preview doesn't tell the truth | "The big screen does NOT work and you have to guess if it's ok or not before exporting your video." (Trustpilot, 2026-11-29). "difficult to export videos without finding small skips or glitches in the effects" (Apple, Mac, 2026-11-27, 3 stars) | The preview draws through the same compositor and captions as the export (`export/`); the export check compares frames and sound in sync |
| Pop-ups | "ENOUGH WITH THE POP-UPS!" (Apple, **iPhone**, 2026-12-02, 4 stars) | None. Only an update notice (**Restart now** / **What's new** / **Not now**) |
| Pro marks that don't clear | "I removed a something that's pro in my edit, but it still said I had that same pro effect." (Trustpilot, 2026-10-10) | Nothing to clear |
| Cuts that miss | "unable to make proper cuts" (Trustpilot, 2026-12-04) | Cuts snap to the quietest point between words, have 10 ms fades, and play back around the cut with Undo in view |
| A word that can't be un-marked | "cannot unmark a word once it's marked" (Apple, **iPhone**, 2026-11-29, 2 stars, about transcript editing) | **Put back** is one click, per word, or Enter |
| Phone and desktop drift | "Inconsistency between the iOS app and Windows desktop versions … frequently tries to upsell you" (Apple, **iPhone**, 2026-12-08). "I just wish the desktop version synced smoother with mobile" (Product Hunt, about a year ago) | Not ours: one app per computer; a phone app is G12, later |
| Privacy | PCMag, 3.5 of 5: it "uploads a lot of your content to company servers" (cited second-hand by BigVU, 3p, 2026-12-03) | Nothing is uploaded; the window can't reach the web (CSP, proven by `check-shorts.ts`) |
| Captions are "a bit wonky" | Descript's blog, a rival: CapCut's caption workflow is "a bit wonky", timeline editing forces manual splits (3p, undated) | The transcript is the caption editor; *Correct a misheard word* arrives in 1.2.2 |
| What users like (for balance) | "it is the only app I use for editing because it is cheap and simple" (Trustpilot, 2026-11-18, 5 stars). "capcut is like canva for video editors" (2026-10-15). "super user friendly" (2026-06-30). "Easier and More Useful Than iMovie! … if you have edited at all, you will have no trouble figuring it out" (Apple, Mac, 2026-11-25, 4 stars). "Easy to use for people 60 plus" (Apple, Mac, 2026-11-22). "incredibly intuitive and beginner-friendly" (Product Hunt, about a year ago) | Keep what they praise: familiar layout, few steps, a result in minutes |

## 5. What only we have

From our code and plan; none of these appears in any CapCut source read.

| What | Where |
|---|---|
| Nothing uploaded, no account, no sign-in, and the window can't reach the web (CSP; every web request refused and logged) | `words.ts › start.privacy`, `CLAUDE.md` › Traps |
| Free 4K, no watermark, nothing locked, no export-time prompt | `plan.md` › The promise |
| Silences found, shown and proposed on the strip with *Tight / Natural / Relaxed*, checked against AMI's words; a one-press **Put all the silences back** | `check-silences.ts`, `cleanup-panel.ts` |
| Words selected, cut, put back, found, undone and redone by keyboard alone, each announced to a screen reader; typing never cuts | `key-routing.ts`, `transcript-view.ts`, `check-word-cuts.ts` |
| Every cut snapped to the quietest point, 10 ms fades, then the second around it played with Undo in view | 1.2 design |
| **Smooth jump cuts**: an automatic, adjustable punch-in at each cut where a face is in frame | `plan.md` 1.1, G17 |
| A 9:16 short that keeps the speaker in frame on the computer, a draggable frame that holds until the next cut, captions in the lower third | `docs/design/1.1-shorts.md` |
| Free voice clean-up on the computer, with a time estimate on the switch | `cleanup-panel.ts`, `shared/voice-speed.ts` |
| Every export at YouTube's loudness (−14 LUFS), the sound checked in step with the picture | 1.2.1 |
| The edit saved about a second after each change, written whole, the last save kept | `project-file.ts` |
| *See exactly what's sent* in the feedback dialog; a counts-once check-in whose body is shown | `feedback-view.ts`, `check-in.ts` |
| Open source (AGPL-3.0) | `CLAUDE.md` |

## 6. Counted, and what's left

### Rows by verdict

Counted by the verdict's first word. **25 rows carry a second verdict** for another part of the control (for example
*same* for 9:16, *missing* for the other eight ratios); they're counted once, under the first.

| Group | Rows | same | better | missing | left out | unseen |
|---|---|---|---|---|---|---|
| 2.1 Home screen, account, project list | 17 | 3 | 1 | 9 | 4 | 0 |
| 2.2 App menus | 10 | 1 | 3 | 3 | 2 | 1 |
| 2.3 Media panel and its eleven tabs | 27 | 2 | 0 | 19 | 6 | 0 |
| 2.4 Player | 14 | 6 | 2 | 4 | 0 | 2 |
| 2.5 Timeline toolbar | 23 | 6 | 2 | 15 | 0 | 0 |
| 2.6 The timeline itself | 15 | 3 | 1 | 11 | 0 | 0 |
| 2.7 Right-hand inspector | 32 | 3 | 1 | 24 | 4 | 0 |
| 2.8 Captions | 23 | 7 | 3 | 9 | 4 | 0 |
| 2.9 Transcript, silences, fillers, auto-cuts | 21 | 9 | 5 | 5 | 1 | 1 |
| 2.10 Export dialog | 27 | 7 | 4 | 12 | 3 | 1 |
| 2.11 Settings | 9 | 2 | 2 | 3 | 1 | 1 |
| 2.12 Account, plans, sync | 6 | 0 | 2 | 0 | 4 | 0 |
| 2.13 Keyboard shortcuts | 44 | 10 | 3 | 30 | 1 | 0 |
| **Total** | **268** | **59** | **29** | **144** | **30** | **6** |

**The 144 *missing* rows by when they're built**: 1.5 (tracks, titles, pictures over the video) 17; 1.2.2 (correct a
word) 4; 1.7 (background removal) 4; 1.9 (online models) 4; 1.6 (translation) 3; 1.8 (music, transitions) 3; 1.3
(long video to clips) 1; 1.4 (two people) 1; recording, sized but unscheduled 3; **not planned 104**. Most of the 104
are picture, effect and project controls (keyframes, masks, colour, filters, stickers, speed, crop, markers, groups) that
don't serve the first user's four jobs (`docs/product.md`); the ranked list below picks the ones that do.

### Against CapCut's own reference

CapCut publishes no feature index, no control list and no shortcut list, so **"done when the rows match its
reference" can't be met; here is what each count stands against**:

| What CapCut states | Count there | Rows here |
|---|---|---|
| Media-panel tabs (a picture) | 11 | all 11 covered, 27 rows in §2.3 (the Captions tab's rows are in §2.8) |
| Inspector tabs for a video clip (a picture) | 6 (+ 4 sub-tabs under Video) | 6 tab rows and every control under them (§2.7) |
| Export dialog options (pictures `export-dialog-*.png`) | 18 distinct controls | all 18, plus 9 rows of export behaviour (§2.10) |
| Timeline toolbar icons (picture `editor-timeline-tools.png`) | about 25 icons, none labelled | 23 rows; clip-context AI icons named only by a third party (Filmora) are marked (3p) |
| Shortcuts: official | 6 keys (Ctrl/Cmd+B, Space, the arrows, I, O, Shift+X; C9, C13) | all 6 |
| Shortcuts: third-party consensus | 70 keys in 41 rows (T1, T2, dated March 2026) | 41 rows; the in-app **Shortcut** panel, the one official list, wasn't visible |
| Help-centre articles on editing and exporting | 7 pages of 12 (page 6 not linked; C11) | read page 1 and the category pages' titles only |

**What is still unseen**: the *Menu* dropdown's full contents and the Mac menu bar; the Player's ≡ menu; what **Full**
does; the *Animation* and *AI stylize* tabs' contents; the *Retouch* controls; the Settings dialog (a third party only);
the complete right-click menu; the in-app shortcut list; the label of the transcript's *show deleted text* switch;
whether desktop transcript editing is Pro; a screen reader's view of anything. CapCut wasn't run
(the brief is research only); a person with the app open can close each of these in minutes.

### Pro and free, as far as the sources go

| Free in a picture or page | Pro (purple diamond, or a page says so) |
|---|---|
| Auto captions, *Spoken language*, *Generate*, the caption list, the transcript panel and its *Delete* (web *Remove* card labelled *Free*), split, delete, undo, keyframes, Remove BG (*Auto removal*, per the store text), *AI expand*, 1080p, SRT/TXT (disputed) | Bilingual captions, keyword highlight, *Identify filler words* (one picture), filler *Delete* (one picture), *Enhance voice*, *Reduce noise*, *Normalize loudness*, *Audio translator*, *Separate audio*, *Stabilize*, *Enhance quality*, *Optical flow*, *Color match*, *Color correction*, 2K, 4K and 60 fps (C10; C9 lists them without saying), watermark-free export, AI video (credits), avatars, many templates, effects and music |

The sources disagree on SRT/TXT export (a Pro badge in one third-party picture, no statement in CapCut's help) and
on 4K (C9 and C10), and CapCut changed its export rules per platform on 2026-01-14 (T7, 3p): **the Pro column here is
what a picture shows, not a promise**.

### Ranked: the ten *missing* rows that matter most to our first user

A person who talks to a camera: YouTuber, tutorial or course maker, podcaster who films. Ranked by how often that person
reaches for it, then by how CapCut's own users and reviews lean on it.

| # | Missing | Built | Why it ranks here | Rows |
|---|---|---|---|---|
| 1 | **Caption looks**: styles, templates, fonts, colours, keyword highlight, animation, a movable position | not planned beyond two looks | Burned-in captions are the look of every Short and most tutorials; CapCut offers caption templates, styles and keyword highlight (Pro), and we ship two looks | 2.8 |
| 2 | **Text and titles over the picture**: lower thirds, title templates, a text box | 1.5 | A tutorial or course maker names the speaker and the step on screen; Shotcut's most-wanted (G13) | 2.3, 2.7 |
| 3 | **Correct a misheard word** (the caption line's text) | 1.2.2 | A wrong word is burned into the video, and CapCut lets the person type over a caption line; ranked 1 in `plan.md` | 2.8, 2.9 |
| 4 | **Zoom, crop and scale the picture** (and speed) | not planned | A creator zooms into a screen or a face for emphasis; ours does it only through automatic punch-ins; CapCut's Transform and *Crop* carry no Pro mark in its pictures | 2.5, 2.7 |
| 5 | **Music and sound effects**, with a volume control | 1.8 (music); effects and volume not planned | CapCut's Audio tab leads with a music library (C6 picture `music-library.png`); ours would be the person's own files, with Songbrew for music with no claims | 2.3, 2.7 |
| 6 | **Background removal and chroma key** | 1.7 | A person on camera with a green screen or a messy room; CapCut's store text calls *Auto removal* "free of charge" | 2.5, 2.7 |
| 7 | **Export options**: frame rate, bit rate, MOV and HEVC, **audio-only** (MP3, WAV), a range from In to Out, a file name | not planned | A podcaster who films needs an audio file; CapCut's dialog has 18 controls, ours four choices | 2.10 |
| 8 | **Long video to short clips** | 1.3 | CapCut's home screen lists it first among *More tools*; OpusClip's whole product | 2.1 |
| 9 | **Captions translated**, bilingual captions | 1.6 | The priciest meter elsewhere (ai-editors.md #7); Pro at CapCut | 2.8 |
| 10 | **Record** (camera and screen) in the app | not planned yet | A tutorial maker records the screen before editing; CapCut has it on the home screen and in the media panel | 2.1, 2.3 |

Next after these: two people in a short (1.4), a list of past edits on the start screen, markers, SRT import, a
transcript-wide *Repeat* detector and a one-click filler list.

## 7. Sources

All read 2026-12-10 unless dated. CapCut's pages carry no date unless one is given. Official pictures are saved in
`local/ui-research/capcut/`; `local/ui-research/capcut.md` lists each with its address.

| Key | Source |
|---|---|
| C1 | CapCut, [How to edit videos with text](https://www.capcut.com/resource/edit-video-with-text) (2025-06-17; the Transcript panel, Menu › Layout) |
| C2 | CapCut, [Filler words tool](https://www.capcut.com/tools/filler-words), [What one-click Remove actually cuts](https://www.capcut.com/resource/tools-for-removing-filler-words-what-one-click-remove-actually-cuts-in-capcut) (the web card; desktop's *Identify filter words*), [Video transcript editing](https://www.capcut.com/tools/video-transcript-editing) (web) |
| C3 | CapCut, [CapCut for laptop](https://www.capcut.com/resource/capcut-for-laptop) (pictures: the editor with the Filters tab, the media panel, the timeline toolbar, the export window) |
| C4 | CapCut, [CapCut for Windows](https://www.capcut.com/resource/capcut-for-windows) (pictures: home screen, empty editor, cloud captions, export dialog over a project) |
| C5 | CapCut, [CapCut Pro for PC](https://www.capcut.com/resource/capcut-pro-pc) (pictures: auto captions, audio tools, the 8K HEVC export, cutout, translation, avatars, text to speech) |
| C6 | CapCut, [Tutorial for beginners](https://www.capcut.com/resource/capcut-tutorial-for-beginners) (pictures: export panel, effects, templates, text templates, music, stock, colour) |
| C7 | CapCut, [Desktop AI power](https://www.capcut.com/tools/desktop-ai-power) (pictures: the filler lists, auto reframe, auto cutout, smart search, script to video) |
| C8 | CapCut, [EditPilot](https://www.capcut.com/tools/edit-pilot) and [How to use EditPilot in CapCut PC](https://www.capcut.com/resource/how-to-use-editpilot-in-capcut-pc) |
| C9 | CapCut help: [Export a clip](https://www.capcut.com/help/export-clip-of-video), [Export videos](https://www.capcut.com/help/export-videos-in-capcut), [Captions fail to export](https://www.capcut.com/help/captions-fail-to-export), [Auto captions](https://www.capcut.com/help/auto-captions-in-capcut) |
| C10 | CapCut help: [Why prompted to purchase Pro](https://www.capcut.com/help/why-prompted-to-purchase-capcut-pro), [Standard and the blue diamond](https://www.capcut.com/help/standard-version-access-to-diamond-items), [Subscription across platforms](https://www.capcut.com/help/capcut-subscription-multi-platform) |
| C11 | CapCut help: [Why did the UI change after I updated](https://www.capcut.com/help/capcut-ui-update-changes) (2026-01-07), the category pages [Interface and settings](https://www.capcut.com/help/interface-and-settings), [Editing and exporting](https://www.capcut.com/help/editing-and-exporting), [AI features](https://www.capcut.com/help/ai-features) |
| C12 | CapCut help: [Log in](https://www.capcut.com/help/log-in-to-capcut), [No internet connection](https://www.capcut.com/help/what-to-do-if-no-internet-connection-on-capcut), [Auto Cut](https://www.capcut.com/help/auto-cut-not-working), [App and iPad differences](https://www.capcut.com/help/feature-difference-between-capcut-app-and-ipad) |
| C13 | CapCut resources: [How to use CapCut on PC](https://www.capcut.com/resource/how-to-use-capcut-on-pc), [How to use CapCut](https://www.capcut.com/resource/how-to-use-capcut), [PC professional video editor](https://www.capcut.com/resource/pc-professional-video-editor), [AI generation and full timeline editing](https://www.capcut.com/resource/ai-generation-and-full-timeline-editing-in-capcut-desktop), [Is CapCut PC free for AI](https://capcut.com/resource/is-capcut-pc-free-for-ai-video-editing) (2026-08-07), [Seedance 2.5 on PC](https://www.capcut.com/resource/seedance-2-5-is-now-on-capcut-pc) |
| S1 | Mac App Store, [CapCut: Video & Photo Editor](https://apps.apple.com/us/app/capcut-video-photo-editor/id1500855883?mt=12) (Mac record: v9.9.0, 2026-11-25, 4.77 from 29,145 ratings, 1.13 GB; six pictures of an older UI) |
| S2 | Microsoft Store, CapCut (XP9KN75RRB9NHS), read through the store's storefront API because the page refuses the fetcher (4.8 from 96,144; system requirements; the same six pictures) |
| T1 | fastshortcuts.com, [CapCut shortcuts](https://fastshortcuts.com/shortcuts/capcut/) (3p; updated 2026-03-05) |
| T2 | tutorialtactic.com, [CapCut shortcuts](https://tutorialtactic.com/blog/capcut-shortcuts/) (3p) |
| T3 | capcutguide.com (3p): [proxy editing](https://capcutguide.com/capcut-proxy-editing/), [where projects are saved](https://capcutguide.com/where-does-capcut-save-projects/), [export captions as SRT](https://capcutguide.com/export-capcut-captions-srt/), [the yellow line](https://capcutguide.com/capcut-yellow-line/) |
| T4 | Filmora, [CapCut timeline](https://filmora.wondershare.com/advanced-video-editing/capcut-timeline.html) and [CapCut for PC review](https://filmora.wondershare.com/video-editor-review/capcut-for-pc.html) (3p; a competitor) |
| T5 | Hollyland, [Remove pauses in CapCut](https://store.hollyland.com/blogs/creator-hub/remove-pauses-in-capcut) and [export settings for Shorts](https://store.hollyland.com/blogs/creator-hub/best-export-settings-from-capcut-desktop-for-youtube-shorts) (3p; the silence threshold is unconfirmed by any CapCut page) |
| T6 | BigVU, [CapCut desktop review 2026](https://bigvu.tv/blog/capcut-desktop-review-2026-features-pricing-smart-alternatives/) (3p; a competitor; dated 2026-11-02, updated 2026-12-03) |
| T7 | Pixflow, [CapCut 2026 update log](https://pixflow.net/blog/capcut-2026-update/) (3p) |
| T8 | techbehindit.com, [CapCut PC review](https://techbehindit.com/software/capcut-pc-review/) (3p, 2026-04-12) |
| T9 | BlitzCut, [CapCut remove silence](https://blitzcutai.com/blog/capcut-remove-silence) (3p; a competitor that says it hasn't benchmarked) |
| R1 | Trustpilot, [capcut.com](https://www.trustpilot.com/review/capcut.com) and its 1-, 2- and 5-star pages (read 2026-12-10; each quote carries the date Trustpilot shows) |
| R2 | Apple, [customer-review feed](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1500855883/sortby=mostrecent/json) (500 newest, 2026-11-21 to 12-08; the Mac and iPhone apps share the listing) |
| R3 | Product Hunt, [CapCut reviews](https://www.producthunt.com/products/capcut/reviews) (4.3 from 43; dates as "about a year ago") |

**Pages that refused the fetcher or couldn't be read**: Microsoft Store's own page (title only; the storefront API was
used instead), techpp.com's icon guide (HTTP 403), hkmu.edu.hk (403), capeditcut.com (not found), litcommerce's cheat-sheet
PDF (404), Reddit (blocked for the search tool), G2 and Capterra (little returned; only *CapCut Commerce Pro* found).
Skillademia's shortcut list conflicts with the two others and isn't used.

**Not verified**:
- **Desktop transcript editing: free or Pro** (the web's one-click card is labelled *Free*; a filler list's *Delete*
  carries a Pro badge in one picture; the *Identify filler words* toggle has one in one picture and none in another).
- **The in-app Shortcut list, the *Menu* dropdown and the Settings dialog**: no official picture.
- **2K and 4K on the free desktop**: C9 and C10 disagree; CapCut changed per-platform rules on 2026-01-14 (T7, 3p).
- **Auto Remove Silence with a dB threshold**: one third-party guide (T5); no CapCut page or picture.
- **Whether auto captions run in the cloud**: a third-party statement; CapCut says Auto Cut does (C12).
- **The Mac app's UI today**: the Mac App Store's pictures are an older layout than the help centre's.

## 8. The web and phone apps against desktop (no row by row)

| | Web (online editor) | Phone (iOS, Android) | Desktop only |
|---|---|---|---|
| **What it adds** | Opens by a link, needs no install, Chrome on Windows or macOS recommended and a stable 5 Mbps or more (C12); cloud storage and Spaces; Seedance and credits (with desktop); right-click a clip › **Transcript-based editing** with a one-click **Remove** card for fillers (C2); a brand kit; templates; export 1080p, 2K, 4K with watermark or bit-rate limits on free (C9) | *Auto Cut*, *Beat Cut*, *Smart Edit* and templates (C12); AI features reach the phone first (T4, 3p); the **Standard** plan, mobile only (C10); transcript word removal on iOS v20.3.0 (R2); iPad has a multi-track timeline (C12) | what CapCut names for the desktop alone: **Menu › Layout › Transcript-based editing** (C2), **EditPilot** (PC only, 2026-09-11; T7, C8), a *Performance* tab with hardware acceleration and proxy (C13, T3), the multi-track timeline's magnet, snapping, linkage and preview axis, and *Auto-Clipping* (desktop and phone, not web; C12). Whether web and phone lack each is unseen |
| **What it lacks** | *Auto Cut* is "not available on CapCut Web" (C12); a long file depends on a connection (C12) | A phone has no multi-track timeline, which CapCut lists as an iPad advantage (C12); "Inconsistency between the iOS app and Windows desktop versions" (R2, 2026-12-08) | n/a |
| **For our user** | Our own web version is *not ranked* (`plan.md` › Not ranked until the inventory) | A phone app is G12 (`product.md`), later; a phone review calls CapCut's "less features, more complicated than ever" (2026-12-02) | Where the first user's four jobs live; the contest is here |

