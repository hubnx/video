# Descript desktop editor (Mac and Windows): every control against ours

Research for hubnx Video's first user (someone who talks to a camera: YouTubers, tutorial and course makers, podcasters
who film; `docs/product.md`), read 2026-12-11. It builds on [ai-editors.md](../ai-editors.md) (Descript's prices, credits
and Trustpilot counts of 2026-11-17) and doesn't repeat them. [edit-by-transcript.md](edit-by-transcript.md) holds
Descript's transcript-editing rows beside six other rivals; **D1 to D14 mean the same pages there**, and §2.4 here adds
only what that file lacks. Its "ours today" column is from commit `1598795`, **before 1.2 shipped (2026-12-03)**, so where
it says *missing* for words cut, put back or found, ours has them now (§2.4).
Source keys (D15, P1 …) are in §7. **(3p)**: seen only in a third-party page. **(search)**: seen only in a search
summary. **unseen**: no source shows it, so it's not guessed. Our side is read from the code at commit `4c0c802`
(`app/src/words.ts`, `key-routing.ts`, `electron/menu.ts`, the window's components) and from `docs/plan.md` › *What each
release has*; `app/src` and `app/electron` haven't changed since `be8825b`, the commit the CapCut inventory was read at.
Official pictures are in `local/ui-research/descript/` (not in git); `local/ui-research/descript.md` reads them for the UI
overhaul.

**How Descript was read.** No sign-up, no sign-in, no install, no run (Descript's terms may bar competitive use; I did
not check them for that). Descript's help centre publishes a Markdown copy of every page (`<path>.md`) and an index
(`llms.txt`, 431 entries). I saved 346 of those pages (SquadCast and the hosting partners' export pages left out), read
about 120 of them in full or by heading (every page on the editor, script, timeline, visuals, effects, AI tools, recording,
export, AI speech, settings and billing), and skimmed the rest by title (enterprise admin, API, integrations, partner
exports: no row here for them). Beside them: the pricing page, the changelog, the terms (last updated 2025-02-25), the
ethics page, the voice-cloning page, a 2023 changelog entry on AI Speakers, two threads on Descript's feedback board,
Trustpilot (through the fetcher) and Product Hunt. **Because the help centre has a keyboard-shortcut list, a View-menu
list, an App-settings table, an action-bar list and an AI Tools panel list, §6 can count rows against them** (CapCut's
inventory could not). What cannot be counted is the in-app right-click menu, the in-app Settings screens as they look, and
anything that needs a signed-in account: those rows come from help text and pictures, and a screen no source shows is
marked unseen. **Two interfaces are in circulation**: the help pictures run from 2025 to 2026 and show an older layout
(sidebar tiles *Scene* and *Layer*; export tab *GIF*) beside the current one (*Properties*, *Media*; GIF a format inside
the *Video* tab). Rows follow the current text and say where a picture differs.

## 1. Conclusion

- **What Descript does that matters to our first user.** The transcript *is* the editor: delete words and the media goes;
  **Ignore** strikes text through and keeps the sound; every cut leaves an edit boundary with its own **Restore**;
  **Remove filler words** and **Shorten word gaps** run as a search over the whole script with *Delete / Delete and replace
  with gap / Ignore / Remove from transcript*, *Avoid harsh cuts*, and Remove or Remove all; **Correct** fixes a misheard
  word without moving the media; **Find and…** acts on every match. Around it: **Underlord** (a chat co-editor that
  runs tools for credits), **AI Tools** (Edit for Clarity, Studio Sound, Remove retakes, Eye Contact, Green Screen, Create
  clips, chapters, titles and show notes), a captions panel with 18 presets and animation (changelog, 2026-09-17),
  recording in the editor with a teleprompter, layouts and scenes, and exports to captions, transcripts and other editors.
  Its one thing we sell nowhere yet is **your own voice**: type a new word and it speaks in your cloned voice (§5).
- **What it costs the person.** An account and the cloud: "Descript doesn't support offline editing" (D35 *save*), the
  whole file is uploaded before it's transcribed, and Studio Sound, Eye Contact and Green Screen need a connection.
  Free is 720p with a watermark; 1080p starts at **Hobbyist, $16 a month paid yearly or $24 monthly**, 4K at **Creator,
  $24 / $35** (P1, read 2026-12-11). Filler removal, Studio Sound, Smooth jump cuts, Eye Contact, Green Screen, Edit for
  Clarity, translation and AI speech all spend **AI credits** (400 / 800 / 1,500 a month on Hobbyist / Creator / Business,
  none rolled over), and chatting with Underlord spends credits too (D34). Trustpilot: **2.4 from 304 reviews, 45% one
  star**, most of it credits, billing and bugs (§4).
- **Where we're already better.** Nothing is uploaded and there is no account; 4K, no watermark and nothing metered;
  the whole thing works offline after the models are fetched once; filler "ums" and pauses are shown in the text and the
  strip and cut in one click; the cut is checked against the sound (10 ms fades, snapped to the quietest point); Smooth
  jump cuts is an automatic, free punch-in where Descript's is a credit-priced regeneration; a 9:16 short that follows
  the speaker. One screen where Descript has a drive, a sidebar of seven panels and a timeline collapsed by default.
- **Biggest gaps, in the order our first user feels them** (§6 ranks them): (1) **correct a misheard word** (Descript's
  *Correct*; ours is 1.2.2); (2) **caption looks and animation** (18 presets, per-word styling; ours two looks);
  (3) **record in the app, with a teleprompter** (Descript's recorder, screen recorder and teleprompter; ours is
  sized, unscheduled); (4) **long video to short clips** (Create clips; 1.3); (5) **titles, text and layers** (1.5);
  then **your own voice** (Regenerate, not ranked), **audio-only and other exports** (M4A/WAV/MP3, SRT/VTT, transcript
  files), **markers and chapters**, **Studio Sound's strength control and eye contact**, **Ignore, Remove all and Find and…**,
  and a **saved-versions list**.
- **Descript's own weak spots to stay clear of**: credits that run out and expire (Trustpilot, 2026-11-25: "constantly
  nickel-and-dimed for AI credits that expire"); a cost you can't predict ("unclear cost of an edit", 2026-11-19);
  billing after cancelling (2026-12-07); a cloud upload before any edit (2026-11-28); lag and crashes on long
  or multi-speaker projects (G2 summary (search); Trustpilot); a layout that changes (the old *Scene* / *Layer* tiles,
  Underlord replacing the templates on 2026-11-30); an AI co-editor that "may overpromise" (D29, beta).
- **Unverified here**: the in-app right-click menu and the hamburger menu's *Playback*, *Insert* and *Format* submenus (no
  picture or page); screen-reader support (no help page says anything about one); whether glossary is on every plan (the
  help page and the pricing grid disagree); the credit price of most tools (only smoothing and the 30-credit ceiling are
  stated); G2, Capterra and Reddit (refused the fetcher; only search summaries).

## 2. Every control, a row against ours

Columns: Descript's control and where it is · ours today · verdict (*same*; *better* and how; *missing* and when it's
built, a `plan.md` release or "not planned"; *left out* and why) · plan (**All** = no plan or credit mark in any source;
**Credits** = the help page says "On current plans, this feature uses AI credits"; **Creator+**, **Business+**,
**Enterprise**, **Beta** as a page or the pricing grid says; **unseen** where no source says) · source. Where our app has
one control and Descript several, each Descript control is its own row. Verdicts count by their first word (§6).

### 2.1 Drive view, home, import, account (pictures `drive-home.png`, `drive-sidebar.png`, `drive-project-menu.png`; D19)

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| **Home** tab: a prompt box "What can I help you with?" (paperclip to attach, model **Auto**, **Get started**) that plans a project | Start screen: "Drop a video here", **Choose a video**, lead "Captions, silences and the voice, cleaned up for you to check." | better: one step, nothing to describe, no credits | Credits | D19, pic |
| Home chips: **Clean up video recording** | **Clean up** panel on the open video | same | Credits | pic |
| Home chips: **Create social clips** | none | missing: 1.3 | unseen | pic |
| Home chips: **Translate & dub video** | none | missing: 1.6 for captions, 1.9 for dubbing | Credits | pic, D32 |
| Home chips: **Rough cut of podcast** | none | missing: not planned (a two-person cut is 1.4) | unseen | pic |
| Home chips: **Generate with an avatar**, **Turn slides into video**, **Generate animated video** | none | left out: it writes a video for the person; our user films their own | Credits | pic, D33 |
| Home chip: **Browse more templates…** (Underlord *skills* replace prompt templates from 2026-11-30) | none | left out: no templates to browse | unseen | pic, P2 |
| **Popular features** cards: AI video maker, Create with AI speaker, **Transcribe** ("twenty-five languages") | Transcript in 25 languages on the computer | same: both 25 (Descript's is cloud, ours local) | All | pic, plan |
| Header **Search projects** (files, projects, folders, assets; Location filter) | none: no list of past edits | missing: not planned | All | D19 |
| Header **Record** | none | missing: not ranked until the inventory (sized about 4 days, `design/record.md`) | All | D19 |
| Header **New project** | **Choose a video** | same | All | D19 |
| Header profile menu: account, switch drives, **Settings** | top bar **Settings** | same | All | D19, D22 |
| Header **?** (Help) with a red dot: help, **Keyboard Shortcuts**, feedback | top bar **Feedback**; Settings › Help: "Send feedback", "Open-source licenses", "Privacy", "Terms" | same for feedback; the key list is its own row (§2.13) | All | D4, D19 |
| Sidebar toggle and a sync check mark (top left) | none; the edit is saved about a second after each change | missing: not planned (no saved mark to look at) | All | pic |
| Sidebar **Home**, **Recents** (last viewed, by drive), **Shared with me** | none | missing: not planned for Recents (a list of past edits); left out: Shared with me (nothing is shared) | All | D19 |
| **Workspaces**: Personal (private, default), General (everyone on the drive), custom workspaces (Enterprise) | none | left out: no cloud drive, no team | Enterprise for custom | D19 |
| **Drive selector** (a team drive, **Switch drives**) | none | left out: no account | All | D19, pic |
| **Tools › Brand Studio** (logos, fonts, colours, shared) | none | missing: not planned (1.5's title templates may carry a font and colour) | Business+ | D19, P1 |
| **Tools › Media library** (files reused across projects) | none | missing: not planned | All | D19 |
| **Tools › Speakers** (AI voice models) | none | missing: not ranked until the inventory (own voice, §5) | Credits | D19 |
| **Tools › Layout packs** | none | missing: not planned | All | D19 |
| **Tools › Learn Descript** | none | missing: not planned | All | D19 |
| **Trash** (a deleted project stays 30 days) | none | left out: no projects to delete; **Put back** restores a cut | All | D19, P2 |
| Project actions: **Rename**, **Duplicate**, **Move to…** | none | missing: not planned (with a list of edits) | All | D19 |
| Project actions: **Copy project link**, **Project access** | none | left out: no sharing | All | D19 |
| Project action: **Delete** (to Trash) | none | missing: not planned (with a list of edits) | All | D19 |
| Import: **Upload from your computer** (video, audio, images; drop onto the script or choose) | drop or **Choose a video** | same for video; audio and images below | All | D19 |
| Import audio-only files (WAV, MP3, M4A) | none: video only | missing: not planned | All | D35 |
| Import: **from another project**, **from the Media Library** | none | missing: not planned | All | D19 |
| Import: **from Zoom**, **from Google Drive**, **a slide deck (PDF)** | none | left out: cloud accounts, and a slide deck is a different job | All | D19 |
| Import: **Edit in Descript** (open from outside the app) | none | missing: not planned | unseen | D19 |
| Import: **Automate an import** (API, Zapier) | none | left out: our user imports by hand | All | D19 |
| Activity panel: upload progress, a trash icon to cancel ("You won't be charged any media minutes for cancelled uploads") | one status line with progress; a **Details** list of background jobs | same | All | D19, pic |
| File size: Free 1 GB, Hobbyist 10 GB, Creator 20 GB, Business 50 GB per file | no cap set; an hour talk is checked (`check-word-cuts.ts --hour`) | better: no cap, no upload | Free-limited | P1 |
| Transcription: **15 hours per file**, 26 languages on the help page (25 on the pricing page), Latin alphabets only | 25 languages (Parakeet v3), on the computer | same: the languages match; no length cap set | All | D35, P1 |
| Account: sign-in needed to open anything; **Log out** | none: "Nothing is uploaded. No account. Your videos stay on this computer." (start.privacy) | better: nothing to sign into | All | D35, pic |
| Media minutes: Free 60 a month, Hobbyist 600, Creator 1,800, Business 2,400 (uploads and recordings count; "transcription is not tracked or metered" on current plans) | none: nothing metered | better | Free-limited | P1, D34 |

### 2.2 The app bar, the menu behind the hamburger, and View (pictures `editor-tour.png`, `view-menu.png`, `settings-from-editor-menu.png`; D15, D16)

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| App bar **Home** icon | none: one screen | left out: no drive to go back to | All | D15 |
| App bar **hamburger menu** (Quick actions ⌘K, File, Edit, Playback, Insert, Format, Tools, Debug, Settings, Help & feedback, Open in desktop app on the web, the account row, Log out) | Mac menu bar: app menu, File, Edit, Window, Help; Windows and Linux: no menu bar | missing: not planned (our controls are on the screen) | All | pic |
| Hamburger › **Quick actions** (⌘K, the action bar: §2.12) | none | missing: not planned | All | D18 |
| Hamburger › **File › New › Project**, **File › Project settings**, **File › Version history** | Mac File menu has the system items only | missing: not planned (version history: the last save is kept as `.previous`) | All | D15, D22, D35 |
| Hamburger › **Edit** (Copy, **Paste selected attributes**, Select All) | Mac Edit menu: the system's | same for Copy and Select All; **Paste selected attributes** is missing: not planned | All | D15 |
| Hamburger › **Playback**, **Insert**, **Format** submenus | none | unseen: no picture or page lists their items | unseen | pic |
| Hamburger › **Tools › Transcription Glossary** (30 terms per drive, English only) | none | missing: not planned (1.2.2 may add names to fix) | unseen: the help page says all plans, the pricing grid says not on Free, Hobbyist or Creator | D22, P1 |
| Hamburger › **Settings** (⌘,) | **Settings** in the top bar and the Mac app menu (⌘,) | same | All | D22 |
| Hamburger › **Help & feedback** (Keyboard Shortcuts, **Debug**: view automatic backups, export and import a project backup `.debackup`, **Force Fix Corrupted Alignment**) | Help menu: "Send Feedback…", "Open-source Licenses" | same for feedback; missing: not planned for backup export and import | All | D22, D35 |
| Hamburger › **Window › Reload** (⇧⌘R) (desktop app) | Mac Window menu: the system's | same | All | D15 |
| App bar **View** menu | none | left out: no View menu; each of its items is a row below | All | D16 |
| View › Script › **Toggle script** | the transcript is always shown | left out: the transcript is the product | All | D16 |
| View › Script › **Show edit boundaries** (a mark ¦ where media was removed) | a cut word is struck through, with "Cut. Click to put it back" | same | All | D16 |
| View › Script › **Underline filler words** | "Possible um: click to cut it" marks each, and "N possible ums" is counted in the panel | same | All | D16 |
| View › Script › **Underline word errors** | none | missing: 1.2.2 (correct a misheard word) | All | D16 |
| View › Scene editor › **Toggle scene editor**, **Scene editor placement** (Full-screen video, Stacked, Side-by-side) | the preview is always beside the transcript | missing: not planned (one layout, decided in the overhaul) | All | D16 |
| View › Scene editor › **Snap-to guides** | none | missing: 1.5 (pictures and text over the video) | All | D16 |
| View › Timeline › **Toggle timeline** (collapsed by default to the transport, the scene strip and the wordbar; a handle opens the lanes; ⇧⌘S) | the timeline strip is always shown | better: no hidden panel to find | All | D16, D28 |
| View › Timeline › **Playhead autoscroll** | none: the strip shows the whole clip | left out: no zoomed timeline | All | D16 |
| View › Timeline › **Advanced timeline tools** (a toolbar of extra tools; picture `timeline-advanced-tools.png`) | none | missing: not planned | All | D16 |
| View › Timeline › **Volume meter** (VU, in the toolbar; picture `vu-meter.png`) | none | missing: not planned | All | D16 |
| View › Timeline › show **markers**, **comments**, **audio pins** | none | missing: not planned | All | D16 |
| View › Timeline › **Layer size** (compact, default, large) | none | left out: one layer today; tracks arrive in 1.5 | All | D16 |
| View › Timeline › **Timeline view** / **Storyboard view** (two icons at the right of the transport) | none | left out: storyboard is for scene-based projects | All | D16, D28 |
| View › Timeline › **Zoom in**, **Zoom out**, **100%**, **Fit in view**, **Fit current scene** | none: the strip fits the clip | missing: not planned (checked on an hour talk, where a fixed strip is coarse) | All | D16 |
| View › **Toggle panels** (Project, AI Tools, Properties, Elements, Captions, Media, Underlord; older: Scene, Layer, Stock) | none | left out: no panels | All | D16, D15 |
| View › **Theme** (Light, Dark, System) | follows the system's light or dark (one `prefers-color-scheme` rule) | same for System; Light and Dark by choice are missing: not planned | All | D16 |
| View › **Show volume in decibels** | none | missing: not planned | All | D16 |
| App bar **Undo** (⌘Z); **Redo** by ⇧⌘Z | **Undo** and **Redo** in the clean-up panel and keys | same | All | D4, D15 |
| App bar **breadcrumb** (drive / folder / project / composition ▾) | none | left out: one clip | All | pic |
| App bar **invite** (+ with member avatars), **comments** icon | none | left out: no sharing | All | pic, D24 |
| App bar **Export** (dark button, top right) | **Export** (§2.10) | same | All | pic |
| Resize and move panels (drag the gaps; floating panels); show or hide comments | none | left out: one layout, decided in the overhaul | All | D35 |
| **Multi-window editing**: several windows, one project each | none | missing: not planned | All | D35 |

### 2.3 Right sidebar, panels and Properties (pictures `editor-tour.png`, `properties-panel.png`, `properties-layer.png`; D15, D20)

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| Sidebar **Project** (project contents, files, compositions, speakers) | none | missing: not planned | All | D15 |
| Sidebar **AI Tools** (rows in §2.6) | the **Clean up** panel | same: one panel of tools | Credits | D21 |
| Sidebar **Properties** (the selected item's settings) | none | missing: 1.5 for layers; not planned for clip properties | All | D20 |
| Sidebar **Scene**, **Layer** (older tiles) | none | left out: scenes and layers are for designed videos | All | D15, pic |
| Sidebar **Elements** (text, shapes, waveform, progress bar, placeholder) | none | missing: 1.5 (text, lower thirds); not planned for shapes | All | D25, pic |
| Sidebar **Captions** (presets, search, filter, sort, Apply to; rows in §2.7) | **Caption style** switch | same: two looks | All | D25 |
| Sidebar **Media** / **Stock** (My Media, stock results: 5 on Free, 12 on Hobbyist, unlimited on Creator) | none | missing: not planned (1.8 adds the user's own music) | Free-limited | D15, P1 |
| Sidebar **Underlord** (chat co-editor, bottom) | none | left out: our AI is a button, never a chat that spends credits; the online switcher is 1.9 | Credits, Beta | D29 |
| Properties › **Current scene / All scenes** switch | none | left out: no scenes | All | pic |
| Properties › script row: speed **1x**, **Duration** (0:22.3) | none | missing: not planned (speed) | All | D20, pic |
| Properties › **Audio** (a percentage and a slider, a speaker icon, an ellipsis) | none | missing: not planned (no volume control today) | All | D20, D26 |
| Properties › **Opacity** (a percentage, a slider, an eye) | none | left out: no layers | All | pic |
| Properties › **Size and position**: X, Y, W, H, a link toggle, rotation, corner radius, a full-frame button | **Drag the picture to move the frame** (shorts) | missing: 1.5 | All | pic |
| Properties › **Border** (+) | none | left out | All | pic |
| Properties › **Audio effects** (+): **Studio Sound**, **Lower audio of other layers**, **Reverb**, each with a switch and a sliders icon | **Clean voice** switch | same for Studio Sound's job (a switch; strength slider is missing: not planned); the rest are not planned | Credits for Studio Sound | pic, D26 |
| Properties › **Layer list** at the bottom; **layer-level view** | none | missing: 1.5 | All | D20, pic |
| Floating bar over a selected layer: **Position**, mask, flip, **Crop**, zoom **115%**, rotate, mirror, **Effects**, **Animation**, an ellipsis | none | missing: not planned (crop and zoom by hand); our punch-ins are automatic | All | pic, D25 |
| Selection border: a dashed purple outline on the selected layer | a drag handle on the 9:16 frame | same | All | pic |
| **Layout** and **Background** buttons and a layers icon under the picture | none | missing: 1.5 (a short's frame is placed by dragging) | All | pic |
| Full-screen button at the top of the scene editor | none | missing: not planned | All | pic |
| Picture **scrubber**: a progress bar with a dot above the transport | **Position in the video** slider | same | All | pic |


### 2.4 The script: editing by transcript (D1 to D12, D27; the rest of the rivals' rows are in [edit-by-transcript.md](edit-by-transcript.md))

Ours is today's app, **after 1.2** (released 2026-12-03). That file's rows for *select words*, *delete*, *restore* and *find* now read *same* here.

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| Script panel: words with speaker labels, scene thumbnails and markers in the text; text 18 px on 32 px lines (estimate from pictures) | **Transcript**: a labelled list of words, each read with its state; "Words appear here as they're heard." | same | All | D1, pic |
| Select words by drag, double-click, Shift-arrow (the text and the media are one selection) | drag across words; ←/→ word, ↑/↓ line, ⌥/Ctrl ←/→ sentence, Shift extends, ⌘A | same | All | D1, D4 |
| **Delete** the selection: the media goes too, an edit boundary ¦ stays | **Cut** (Delete or Backspace): "Cut the selected words (Delete)" | same | All | D1, D2 |
| **Restore removed media**: right-click, or ⇧⌘Delete | **Put back** (Enter, ⇧⌘⌫): "Put back what's cut in the selection (Enter)" | same | All | D7, D4 |
| Edit boundaries shown as marks (View › Show edit boundaries) | cut words struck through, "Cut. Click to put it back" | same | All | D16 |
| **Ignore** (⌘Delete): text struck through, the sound kept; hover shows **Restore** and **Delete** | none | missing: not planned (captions drop an um with **Hide ums in captions**) | All | D2 |
| **Delete and replace with gap** | none: a cut closes the gap | missing: not planned | All | D12 |
| **Remove from transcript** (the words stay in the sound, leave the text) | none | left out: a caption that isn't spoken would be wrong in ours | All | D12 |
| Copy, paste and move text (the media follows) | none | missing: not planned | All | D1 |
| **Correct** the selection (press C): type the right word, the media stays | none | missing: 1.2.2 | All | D3 |
| **Correct mode** (⌥C): click a word, type | none | missing: 1.2.2 | All | D3 |
| **Correct All** (one fix across every matching word) | none | missing: 1.2.2 | All | D3 |
| Toggle capital or punctuation: hold **Z** or **X**, click a word | none | missing: 1.2.2 | All | D3, D4 |
| Auto-add frequent corrections to the glossary; **Notify of glossary updates** | none | missing: not planned | unseen | D22 |
| **Realign words in range** (fix a word's timing) | none | missing: not planned | All | D3 |
| **Wordbar** under the script on the timeline: drag a word's edges; ⌘-drag to trim | none: cuts snap to the quietest point between words | missing: not planned (ours is automatic, with no hand control) | All | D5, D11 |
| Shorten pauses: **Shorten word gaps** (more than / between, a target length such as 200 ms, **Shorten**, **Shorten all**) | **Pauses: Tight / Natural / Relaxed**; "Clean up: N silences" each shaded on the strip; "Cut the rest", "Put all the silences back" | better: one setting, every cut shown first and undone in one press; no credits | Credits | D9, D5 |
| Set one gap to an exact length (right-click presets, **Set manually**) | "Cut this pause" per pause | missing: not planned (three presets only) | All | D5 |
| Gap clips with **room tone** (setting: *Use room tone on gap clips*) | none | left out: our cut closes the gap | All | D28, D22 |
| Shorten settings: **Auto-advance**, **Preview results** (plays the sound around a result) | the cut is played a second either side, with Undo in view | same | All | D9 |
| **Remove filler words**: a search "All filler words", count 0/15, arrows, a results panel (the sentence, the time) | "N possible ums: click one in the transcript to cut it"; each marked "Possible um: click to cut it" | same | Credits (30 per file at most) | D12, pic |
| Filler action menu: **Delete** (default), **Delete and replace with gap**, **Ignore**, **Remove from transcript** | **Cut** per um | same for Delete; the other three are missing: not planned | Credits | D12, pic |
| **Remove** one result; **Remove all** | none: one click per um | missing: not planned (one click each, until the filler check passes) | Credits | D12, pic |
| **Avoid harsh cuts** toggle | every cut the app makes lands in quiet: a filler's edges at the quietest 20 ms nearby, a pause's or deleted words' in the gaps beside the words (`edit/cleanup.ts`, `edit/word-editing.ts`); 10 ms fades on every join (`export-sound.ts`); a cut made by hand on the timeline isn't moved | better: always on, no switch | Credits | D12, D6 |
| Filler removal works in English only | **Hide ums in captions** shows for English only | same | Credits | D12 |
| **Automatic microfades** (about 5 samples; not kept in timeline exports) | 10 ms fades at every cut, in the export | better: longer, and in the file | All | D6 |
| **Search in script** (⌘F), next ⌘G, previous ⇧⌘G, a counter | **Find in the transcript** (⌘F), Enter or ⌘G next, Shift+Enter or ⇧⌘G back, "{n} of {m}", "No match", Esc | same | All | D8, D4 |
| Search options: **Match whole words**, **Match case**, **Wrap around**, **Only current composition**, **Auto-advance**, **Preview results** | none | missing: not planned | All | D8 |
| **Find in project** (⇧⌘F) | none | left out: one clip | All | D8 |
| The search's mode menu (picture `search-find-and-menu.png`): **Find**, then **Find and…** with Remove filler words, Shorten word gaps, Correct transcript, Remove media, Copy; a counter "1/7", up and down arrows, an options icon, a colour circle, a close | **Find in the transcript**: "Find words", "{n} of {m}", Previous (Shift+Enter), Next (Enter), Close (Esc) | same for the search, counter and arrows; the other modes are missing: not planned (Correct transcript is 1.2.2) | All | D8, pic |
| Act on every match from the results: Delete, Delete and replace with gap, Ignore, Remove from transcript; Duplicate to a new composition; Copy | none | missing: not planned | All | D8 |
| Search by colour of a highlight | none | missing: not planned (highlights, §2.5) | All | D8 |
| **Transcribe** or **Re-transcribe** a file; **Replace script track**; import a transcript (English only) | transcribed once, when the video opens | missing: not planned for re-transcribe; left out: import a transcript (our words come from the sound) | All | D35, D27 |
| Transcript language: the **Original** menu on the script (languages and translations), *Default transcription language*, *Always ask before transcribing* | none to choose: the model hears the language | better: nothing to pick or get wrong | All | D22, pic |
| **Transcription accuracy**: "up to 95%" with clear audio (Descript's wording); the models are third-party, chosen in Account settings (Scribe v2 or v3, Rev, Automatic) | one local model, Parakeet v3, not chosen by the person | same: one model does the job; the choice of model is missing: not planned (1.9 adds online models) | All | D22, D21 |
| **Wordless media** (beta): sounds and silences labelled in the script; **Edit label**; project setting *Show wordless media* | a pause is a line: "{s} s pause" | same for pauses; labels for music and sounds are missing: not planned | Beta | D27 |
| **Transcript text size** (⌘⇧= and ⌘⇧-) | none | missing: not planned | All | D4 |

### 2.5 The selection toolbar, right-click, speakers, markers, highlights, Write mode (picture `selection-toolbar.png`; D17, D10, D27)

The toolbar floats over a selection in the script: twelve controls, left to right, in the picture.

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| Toolbar **Ask Underlord** (robot icon) | none | left out: no chat co-editor | Credits | D17, pic |
| Toolbar **Change layout** | none | missing: 1.5 | All | D17 |
| Toolbar **Add layer** / **Add scene** (stacked icon) | none | missing: 1.5 for layers; left out: scenes | All | D17 |
| Toolbar **Correct** | none | missing: 1.2.2 | All | D17, D3 |
| Toolbar **Regenerate** | none | missing: not ranked until the inventory (own voice, §5) | Credits | D17, D31 |
| Toolbar **Edit your script**: Ignore (strikethrough) with a menu (Delete, Replace with gap, Correct) | the bar **Selected words** with **Cut** and **Put back** | same for delete; Ignore and Replace are missing: not planned | All | D17, pic |
| Toolbar **Bold**, **Italic** | none | left out: script styling doesn't reach the video | All | D17 |
| Toolbar **Highlight** colour (⇧⌘H) | none | missing: not planned | All | D17, D27 |
| Toolbar **Duplicate to…** (new composition, composition, folder) | none | left out: one clip | All | D17 |
| Toolbar **Add comment** (⇧⌘M) | none | left out: no sharing | All | D17 |
| Toolbar ellipsis: the right-click menu | none: Delete and Enter only | unseen: no picture of the right-click menu | unseen | D17 |
| Toolbar **Tone** button for text-to-speech (Serious, Sigh, Laugh, Long pause, Custom up to 150 characters) | none | missing: not ranked until the inventory (§5) | Credits | D30 |
| **Speaker labels**: type `@` to name; *Automatically detect speakers*; **Identify speakers** (up to 5 hours; 8 or more speakers) | none | missing: not planned (1.4 follows who speaks by the picture) | All | D10, D22 |
| **Markers** (`#`) and **Add chapters** (AI Tools); **Copy chapters for YouTube**; markers exported as chapters | none | missing: not planned | All | D27, D23 |
| **Highlights** (colours) and **Copy highlights** (from the action bar) | none | missing: not planned | All | D27, D18 |
| **Comments** thread, resolve | none | left out: no sharing | All | D24 |
| **Write mode** (⌘E, **Done writing**): type new speech in a speaker's voice | none | missing: not ranked until the inventory (§5) | Credits | D30 |
| **Replace with…** (⌥R, a visual selected) | none | missing: 1.5 | All | D4 |
| **Copy / paste attributes** (⇧⌘V) | none | missing: not planned | All | D4 |

### 2.6 AI Tools panel and Underlord (pictures `ai-tools-panel.png`, `action-bar.png`; D21, D29)

The panel is a search box ("What would you like to do?") over five groups. The pictures show the first two in full.

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| **Sound good › Edit for clarity**: intensity Low, Medium or Heavy; **Reword for flow** (new lines in an AI voice); **Submit**; cuts show as ignored text; **Copy edits to new composition**, **Remove ignored text**, **Discard all edits** | none | missing: not planned (a rewrite of what the person said; its cost is credits) | Credits | D27 |
| **Sound good › Studio Sound** (**Intensity**; needs a network) | **Clean voice** switch: "Cleaning the voice… N%", "(about N min for this video)", on the computer | same: a switch, no network, free; the intensity slider is missing: not planned | Credits | D26 |
| **Sound good › Remove filler words** | §2.4 | same | Credits | D12 |
| **Sound good › Remove retakes** (finds repeated takes and keeps the last) | none | missing: not planned (1.3's moments ranking may reuse the transcript) | unseen | D21 |
| **Sound good › Shorten word gaps** | §2.4 | better | Credits | D9 |
| **Sound good › Add chapters** | none | missing: not planned | Credits | D21 |
| **Look good › Quick design** (a layout from the script; greyed in the picture) | none | missing: not planned | Credits | D21 |
| **Look good › Eye Contact** (needs a network) | none | missing: not ranked until the inventory (`plan.md` lists eye contact there) | Credits | D26 |
| **Look good › Center active speaker** (beta) | **Short (9:16)** follows the speaker: "Following the speaker." | same for a 9:16; their version also works in 16:9 | Credits, Beta | D25 |
| **Look good › Green Screen** (needs a network) | none | missing: 1.7 (background removal) | Credits | D26 |
| **Look good › Automatic Multicam** (switches among cameras; styles, cutaway frequency, layout pack) | none | missing: 1.4 for two people; more cameras not planned | All | D25 |
| **Look good › Generate media** (images, video, music, SFX) | none | missing: 1.9 (generated b-roll through the user's own key) | Credits | D33 |
| **Repurpose › Create clips**: 1 to 20 clips, 10 s to 5 min, layouts 9:16 or 1:1, a topic prompt | none | missing: 1.3 | unseen | D32 |
| **Repurpose › Create highlight reel**, **Find highlights** | none | missing: 1.3 | unseen | D21 |
| **Repurpose › Translate** (captions in 61 languages; a dubbed voice in 30) | none | missing: 1.6 captions, 1.9 dubbing | Credits | D32 |
| **Publish**: write a title, summary, show notes, YouTube description, social post, blog post | none | missing: not planned (1.9's online models could) | Credits | D21 |
| **Write**: Brainstorm, Write a script, Write an outline, Rewrite | none | left out: our user talks to a camera and doesn't need a script written | Credits | D21 |
| **Underlord**: chat; a model picker (Auto, Thinking, named models); chat history; skills (type `/`); **Revert** to checkpoints; "may overpromise" (beta) | none | left out: a chat that spends credits per message; the switcher with the user's own key is 1.9 | Credits, Beta | D29 |
| Underlord cost: "even chatting uses credits"; a run's cost shown in the **Usage** tab | nothing metered | better | Credits | D34 |

### 2.7 Captions, text, titles (picture `captions-presets.png`; D25)

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| **Captions** panel: a list of presets (picture: Plus Jakarta Sans, Besley, Roboto Mono, Courier Prime, Shrikhand, Libre Franklin, Big Shoulders) | **Caption style**: "Subtitles" and "Word by word" | missing: not planned beyond two looks | All | D25, pic |
| Captions panel: **Search captions**, **filter** (Style: Default, Basic, Bold, Fun, Trend, Legacy), **Sort by**, **Reset** | none | missing: not planned | All | pic |
| **Apply to**: Current scene / All scenes | none | left out: no scenes; one style for the whole video | All | pic |
| 18 caption presets added 2026-09-17 | two looks | missing: not planned beyond two looks | All | P2 |
| Caption style: font, size, alignment, colours, gradients, stroke, **active word**, **future words**, line animation | none | missing: not planned beyond two looks | All | D25 |
| Per-speaker caption layers (**Speaker** dropdown in Properties) | none | missing: 1.4 | All | D25 |
| Captions are layers burned into the picture; an embedded SRT track is separate | **Captions:** In the video / As a file (.srt) / None | same | All | D23, D25 |
| Caption language: translated captions, **Original** menu | none | missing: 1.6 | Credits | D32 |
| Hide filler words in captions | **Hide ums in captions** (English) | same | All | D12 |
| **Text** layers: Text, Subtitle, Title; types Freeform, Captions, Speaker, Composition name, Marker, Timer (Elements › Text) | none | missing: 1.5 | All | D25 |
| Text layer style panel: font, size, colour, stroke, shadow, background box, alignment, **live text** types (Speaker, Composition name, Marker, Timer) | none | missing: 1.5 | All | D25 |
| **Custom fonts** (upload; Creator and up) | none | missing: not planned | Creator+ | D25, P1 |
| **Text animations** (15 presets) and **Animate text** (kinetic typography, up to 50 words; 2026-12-07) | none | missing: not planned | unseen | D26, P2 |
| **Lower thirds and title templates** (layout packs) | none | missing: 1.5 | All | D25 |
| **Shapes**: Rectangle, Ellipse, Waveform (Lines, Circle, Ring, Wave), Progress bar (Bar, Ring, Pie), Line, Arrow | none | missing: not planned (1.5 is pictures, clips and text) | All | D25 |
| **Placeholder** layers | none | left out: they stand in for media in a template | All | D25 |
| **Visual roles**: Talking Head, Screen Recording, Graphics, B-Roll/Other | none | left out: used to pick layouts | All | D25 |


### 2.8 Scenes, layers, layouts, effects, animation, audio (pictures `scene-editor.png`, `scene-editor-layer-toolbar.png`, `effects-drawer.png`, `studio-sound-intensity.png`, `green-screen.png`; D25, D26)

Descript is built from **scenes** (a slice of the script with its own layout and layers). Our editor has one clip cut into pieces, so most rows here are *missing* or *left out*; the plan gives 1.5 (more tracks and titles) for layers.

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| **Scene** (add with `/`, **Add scene**; the scene strip shows numbered thumbnails; scene boundaries) | none: pieces of one clip | left out: scenes are for designed videos; our unit is a cut piece | All | D25 |
| Scene toolbar: **Layout**, **Background** (colour dot), layers icon, **Apply All Scenes** toggle | none | missing: not planned | All | D25, pic |
| **Layout picker** (⌥⌘P): layouts per scene (Camera, screen plus camera, full-screen title …) | none | missing: not planned (a short's frame is dragged) | All | D25 |
| **Layout packs**, including packs **generated from brand guidelines** (2026-11-06) | none | missing: not planned | Credits | D25, P2 |
| Scene properties: layout, duration, background, effects, transitions, the layers list | none | missing: not planned | All | D20 |
| **Add layer** (media, text, shape), **Add layer from the toolbar** | none | missing: 1.5 | All | D25 |
| **Layer order**: Bring to front `]`, Move forward, Move backward, Send to back `[` | none | missing: 1.5 | All | D4 |
| **Duplicate layer** (⌘D); **Quick duplicate** | none | missing: 1.5 | All | D4 |
| **Hide layer** (⌥H); **Lock layer** (⌥L) | none | missing: 1.5 | All | D4 |
| **Attach layer** to a word or place in the script | none | missing: 1.5 | All | D25 |
| **Multi-select**, align, distribute; **Snap to guides** (⇧⌘') | none | missing: 1.5 | All | D4, D25 |
| **Layer snapping** to a scene boundary; **extend a layer across scenes** | none | left out: no scenes | All | D25 |
| **Replace media** (⌥R); **Save a frame from your video** | none | missing: not planned | All | D25 |
| **Crop** a video or image; **Clip properties**; scale and position | none | missing: not planned (our crop is the 9:16 frame) | All | D25 |
| **Border colour and stroke** | none | missing: not planned | All | D25 |
| **Custom zoom** and **Zoom and pan** animation (keyframed) | **Smooth jump cuts**: a gentle punch-in at each cut where a face is in frame; drag an end to shorten, **Remove punch-in**, **Reset frame** | better: automatic, free, and shown on the strip; a hand-keyframed zoom is missing: not planned | All | D26 |
| **Animations**: Blur, Fade, Scale, Slide, Spin, Wipe, Ken Burns, Custom keyframes | none | missing: not planned | All | D26 |
| **Transitions** between scenes; **Smart transitions** (setting *Apply Smart transitions*) | none | missing: 1.8 | All | D26, D22 |
| Effect **Studio Sound** (strength **Intensity**, off-switch; "can't be applied to AI speech until converted") | **Clean voice** | same: a switch; no strength slider | Credits | D26, D30 |
| Effect **Eye Contact** | none | missing: not ranked until the inventory | Credits | D26 |
| Effect **Green Screen**; **Chroma key** | none | missing: 1.7 | Credits for Green Screen | D26 |
| Effect **Blur speaker background** | none | missing: 1.7 | Credits | D26 |
| Effect **Color adjustments** (presets, exposure, contrast, highlights, shadows, temperature, tint, saturation, white balance) | none | missing: not planned | All | D26 |
| Effects **Skin smoothing**, **Portrait Lighting**, **Selective color** | none | missing: not planned | unseen | D26 |
| Looks effects, 14 in one row: Ascii, Blur, Color tone, Film grain, Glass blur, Glow, Invert, Pixelate, Shadows, Threshold, Uplighting, VHS, Vignette, Zoom blur | none | left out: styles for edited videos, not for a talk | All | D26 |
| **Audio effects**: Compressor, Limiter, **Lower audio of other layers**, 5-band EQ, Graphic EQ, shelf and pass filters, Reverb, Bitcrusher, Distortion, Flanger (11) | none | missing: not planned for Lower audio of other layers (needs music, 1.8); left out for the rest | All | D26 |
| **Volume** and **Pan** per layer, with a **keyframed volume** line | none: no volume control | missing: not planned (1.8's music needs a level) | All | D26 |
| **Automatic volume levels** (target −16 dB) and **Auto-level clip** (⌥⇧⌘L) | every export evened to −14 LUFS, YouTube's loudness | same: ours is one level for the file | All | D22, D26 |
| **Room tone** (a gap clip's background sound) | none | left out: our cut closes the gap | All | D26 |
| **VU meter** (in the toolbar) | none | missing: not planned | All | D16 |
| **Aspect ratio** menu: Landscape (16:9), Portrait (9:16), Square (1:1), Other (custom width and height) | **For:** Wide (16:9) or Short (9:16) | same for 16:9 and 9:16; Square and custom sizes are missing: not planned | All | D35 |
| Aspect ratio › **Fit layers inside the frame** or **Fill the frame** | the 9:16 frame follows the speaker; "Drag the picture to move the frame. It stays put until the next cut." | better: the frame finds the person, so there are no empty bars | All | D35 |
| Composition **Resolution** presets (720p, 1080p, **1440p**, 4K) and a **Frame rate** dropdown; "Your export resolution can't exceed your composition's resolution" | **Size:** 720p, 1080p, 4K | same for 720p, 1080p and 4K; 1440p and a frame-rate choice are missing: not planned | All | D35 |

### 2.9 Transport and timeline (pictures `timeline-collapsed.png`, `timeline-expanded.png`, `timeline-zoom-fit.png`, `timeline-parts.png`; D11, D28)

The timeline is collapsed by default to the transport, a scene strip and the wordbar (picture `timeline-collapsed.png`); a handle above the transport opens the layer lanes (⌃⌥T; ⇧⌘S in the shortcut list).

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| Transport: **previous** and **next scene** (« »); **markers list**; time "0:01.9 / 0:55.9" | **Position in the video** slider | missing: not planned for markers; the scene buttons are left out: no scenes | All | pic |
| Transport: **Record** (red dot) | none | missing: not ranked until the inventory (§2.11) | All | D28 |
| Transport: **Play / Pause** (Space, ⌘S, Option-click) | **Play** / **Pause** (Space) | same | All | D4 |
| Transport: **1x** playback speed (menu; up to 3x; ⇧J, ⇧K, ⇧L) | none | missing: not planned | All | D4, D28 |
| Transport: **Split** (S) | **Split (S)** | same | All | D4 |
| Transport: zoom **−**, "116%", **+**, tools menu (Select, Range, Blade, Hand, Slip), view toggles | none | missing: not planned (zoom); left out: tools, our edits are words | All | D28, pic |
| **Scene strip**: numbered thumbnails above the lanes, a **+** to add a scene | none | left out: no scenes | All | pic |
| **Layer lanes**: a lane per clip with the file name, text layers as bars (Rectangle, a title), video clips with waveforms | one strip: pieces, silences (hatched), a punch-in strip along the top | better for one clip: silences and punch-ins on the strip; missing: lanes for more clips, 1.5 | All | pic, D11 |
| **Script track** (the wordbar: a chip per word, gap lengths "1.0s", "1.54s", "5s") | words shown in the Transcript, pauses as "{s} s pause" | same | All | D11, pic |
| **Audio waveform** with the clip's thumbnails | a strip of the sound's loudness with cuts shown | same | All | D11 |
| **Playhead** (blue line; the text cursor moves on its own while it plays) | a playhead on the strip; Space plays from the text caret | same | All | D11 |
| **Resize handle** above the transport | none | left out: no hidden panel | All | D28 |
| **Scrubber**: a progress bar over the transport | **Position in the video** | same | All | pic |
| **Gap clips** (**Replace with gap clip**, ⇧Delete; room tone) | none | missing: not planned | All | D28 |
| **Freeze frames**; **Speed/duration/loop** of a clip | none | missing: not planned | All | D28 |
| **Range** tool (drag a range, delete or replace) | select words | same job: words are the selection | All | D28 |
| **Blade** tool (B) and **Add clip boundary** (S) | **Split (S)** | same | All | D4 |
| **Slip** tool (the help pages disagree: **S** in the timeline-tools page, **Y** in the shortcut list) | none | left out: needs more than one clip | All | D4, D28 |
| **Hand** tool (H; scroll) | none | left out: no zoomed timeline | All | D4 |
| **Spot audition** (⇧⌘Space), **Next / Previous marker, scene, clip**, **Step by a frame** (arrows), **Home** | cut played a second either side; ←/→ moves by word | same for audition; the rest missing: not planned | All | D4 |
| **Sequences** (multitrack): **Sequence Editor** (⇧⌘O), **Multi-Track Autosync**, nudge arrows (1 frame, ½, 5, 1 s), **Create sequence** | none | missing: 1.5 (tracks) and 1.4 (two people) | All | D28 |
| Media file actions in the Project panel: Rename, **New composition from file**, Duplicate, **Insert into script**, **Add new layer**, **Transcribe / Re-transcribe**, **Detect speakers**, **Detect filler words**, **Convert to mono**, **Separate into mono files**, **Normalize audio**, **Detach audio**, Replace, **Change visual role**, **Set A/V sync offset** | none | missing: not planned for most; left out: detach and mono (one track) | All | D35, D28 |
| **Repair audio drift**; **Flatten tracks** | the export check proves the sound stays in step with the picture | missing: not planned | All | D28 |
| Optimized proxy files for editing (project setting *Optimize computer storage*); *Force software video decoding*; *Limit preview resolution to 1080p* | a smooth copy is made automatically ("Preparing your video for smooth playback") | same | All | D22, D35 |

### 2.10 The Export panel (pictures `export-local-panel.png`, `export-watermark.png`; D23)

Top right, a dark **Export** button opens a panel with tabs **Video · Audio · Timeline · Transcript · Subtitles** (an older picture also shows **GIF**).

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| **Destination**: **Local export**, **Descript (web link)**, **YouTube**, podcast hosts | **Saves to:** a folder, with **Change…** | same for a file on disk; the others are left out: our export is a file you own | All | D23, pic |
| Destination **YouTube** (web editor only; publishes; no Shorts) | the note "Ready for YouTube: the format and loudness YouTube recommends." | same: ours is a file made for YouTube, with no publishing | All | D23 |
| **Export options** (scope): Current composition, selection, scene; Scenes; Markers; Line breaks; All compositions | the whole edit | missing: not planned (a selection or a range) | All | D23 |
| **Resolution**: 480p, 720p, 1080p, 4K, **Max (1080p)** (Free 720p, Hobbyist 1080p, Creator 4K) | **Size:** 720p, 1080p, 4K | better: all three free | Free-limited | D23, P1 |
| **Quality**: Low, Medium, High; the picture shows **Recommended**; no bitrate control | "Details": "H.264 video, W × H at F frames a second and M Mb/s; AAC sound at 192 kb/s …" | better: the numbers are shown | All | D23, pic |
| **Format**: **MP4** or **GIF** | MP4 | missing: not planned for GIF | All | pic |
| **Audio** (sliders icon): **Channels** mono or stereo; **Sample rate** 44.1 or 48 kHz; **Audio bitrate** 32 to 256 kbps | AAC at 192 kb/s, fixed | missing: not planned | All | D23 |
| **Normalize volume**: Off, Peak, −14, −16, −18, −23, −24 LUFS | every export at −14 LUFS | same for YouTube's −14; the choice is missing: not planned | All | D23 |
| **Metadata** toggle (title, episode, description, markers as chapters) | none | missing: not planned | All | D23, pic |
| **Disable hardware acceleration** toggle | none: the export asks whether a hardware encoder exists and falls back | better: automatic | All | pic |
| **Include subtitle track** (an embedded SRT, with an info icon) | **Captions:** As a file (.srt) | same: ours is a separate file; embedding is missing: not planned | All | D23, pic |
| Preview card: a frame, the length "0:15" and the size "~28 MB" | no estimate before exporting | missing: not planned | All | pic |
| **Export** button (dark, full width); older: **Export**, a download icon, a gear | **Export**, **Cancel**; "Exporting…", "Adding the sound…"; **Show in folder** | same | All | pic |
| **Watermark** on Free; a banner "Upgrade to remove Descript watermarks." and a **Remove watermark** switch with a lightning mark; "1h Transcription remaining" and **Upgrade** in the bar (older picture) | none | better: no watermark, no upgrade prompt | Free-limited | D23, pic |
| **Audio** tab: **M4A**, **WAV**, **MP3** | none | missing: not planned | All | D23 |
| **Subtitles** tab: **SRT** or **VTT**; **Show speakers**, **Max characters per line**, **Max lines per card** | **.srt** | same for SRT; VTT and the line options are missing: not planned | All | D23 |
| **Transcript** tab: .docx, .txt, .rtf, .md, .html; timecode offset, include options, intervals | none | missing: not planned | All | D23 |
| **Timeline** tab: Premiere (XML; .prproj beta), Resolve XML, Final Cut (FCPXML), Reaper EDL, Audition SESX, Pro Tools and Logic AAF | none | left out: our user finishes in the app | Creator+ | D23 |
| **Share page** access: Public, Anyone with the link, Project access required; **thumbnails** | none | left out: no hosting | All | D23 |
| **Export to Google Drive**; partner exports | none | left out | All | D23 |
| A multiple-language export (several translated subtitle or transcript files) | none | missing: 1.6 | Credits | D32 |
| Export fails: "Fix file issue" (2026-10-13) | "The export didn't finish. Nothing was saved." and "Stopped. Nothing was saved." | same | All | P2, D23 |

### 2.11 Recording (editor recorder, Screen Recorder, teleprompter, Rooms; pictures `recorder-settings-menu.png`, `recorder-options.jpg`, `screen-recorder-dock.png`, `teleprompter-controls.png`; D24)

Ours has none of it. The plan sizes recording at about 4 days (`design/record.md`) and ranks it after the inventory, so every row below is *missing: not ranked until the inventory* unless it says otherwise.

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| **Record** button in the app bar, the transport and the drive header; ⌘⇧2 for the Screen Recorder | none | missing: not ranked until the inventory | All | D4, D24 |
| Recorder bar: **X** to close, **camera** menu ("No camera"), **microphone** menu, **screen** ("No screen shared"), **Record into script** (red, with a menu), a gear | none | missing: not ranked until the inventory | All | pic |
| Record **into the script** at the cursor; **replace a selection**; into a **new layer** (a selected scene) | none | missing: not ranked until the inventory | All | D24 |
| Sources: **Camera**, **Screen**, **Audio**, **Record with others** | none | missing: not ranked until the inventory; left out for others (needs a server) | All | D24 |
| Recording limit: 4 hours | none | missing: not ranked until the inventory | All | D24 |
| Recorder settings, General: **Countdown**; **Play script while recording** | none | missing: not ranked until the inventory | All | pic, D24 |
| Settings, Microphone audio: **Transcription**, **Default speaker**, **Studio Sound** (with a strength control), **Auto gain control** | none | missing: not ranked until the inventory | Credits for Studio Sound | pic |
| Settings, Computer audio: **Transcription**, **Default speaker**, **Studio Sound** | none | missing: not ranked until the inventory | Credits | pic |
| Settings, Camera: **Default resolution** (4K in the picture) | none | missing: not ranked until the inventory | All | pic |
| Framing: **Center Me**, **Grid** | none | missing: not ranked until the inventory | All | D24 |
| Upload progress while recording (a notice) | none | left out: ours writes to the computer | All | pic |
| **Screen Recorder** (desktop; menu bar or taskbar; **Quick Share**; region capture; computer audio; camera shape; **Launch at login**; **Run in background**; the input dock) | none | missing: not ranked until the inventory | All | D24, pic |
| **Teleprompter**: font size, scroll speed, **Variable** or **Constant** scroll, restart, play, import from the script, flip or mirror, theme, focus mode; "never captured in desktop recordings" | none | missing: not ranked until the inventory | All | D24, pic |
| **Recording recovery** (up to 7 days, in the same app or browser) | none; the edit is saved whole a second after each change | same job for an edit; recordings: missing: not ranked until the inventory | All | D24 |
| **Rooms**: remote recording with up to 10 participants; host and guest guides; control room; **push-to-talk**; roles; room settings; **schedule Rooms** (2026-08-05) | none | left out: needs a server and accounts | All | D24, P2 |
| **Async recordings** (requests; Oct 2026) | none | left out: Enterprise, cloud | Enterprise | D24, P2 |
| Multi-device recording on macOS; frame-rate sync; recording quality; a recording checklist | none | left out: Rooms' parts | All | D24 |

### 2.12 The action bar, ⌘K (picture `action-bar.png`; D18)

A box "What would you like to do?" over a list that filters as you type. The help page lists 45 actions in nine groups; ours has none of the bar, so each row says whether we have the action elsewhere.

| Descript action | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| Common › **Add custom font…** | none | missing: not planned | Creator+ | D18 |
| Common › **New Project** | **Choose a video** | same | All | D18 |
| Common › **Transcription glossary…** | none | missing: not planned | unseen | D18 |
| Editing › **Enter Correct mode** | none | missing: 1.2.2 | All | D18 |
| Editing › **Enter Write Mode** | none | missing: not ranked until the inventory | Credits | D18 |
| Editing › **Remove filler words…** (opens the list in the side panel) | the Clean up panel's ums line | same | Credits | D18 |
| Editing › **Remove ignored text** | none | left out: no Ignore | All | D18 |
| Editing › **Replace with gap clip** | none | missing: not planned | All | D18 |
| Editing › **Shorten word gaps** | **Pauses** | same | Credits | D18 |
| Editing › **Split at playhead** | **Split (S)** | same | All | D18 |
| Export › **Export (share link) or (Local Download)…** | **Export** | same | All | D18 |
| Export › **Export subtitles…** | **Captions: As a file (.srt)** | same | All | D18 |
| Export › **Export text…** | none | missing: not planned | All | D18 |
| Timeline export › **Audition**, **Final Cut Pro X**, **Premiere**, **Pro Tools/Logic** (four) | none | left out: our user finishes in the app | Creator+ | D18 |
| Insert › **Animation** | none | missing: not planned | All | D18 |
| Insert › **Comments** | none | left out: no sharing | All | D18 |
| Insert › **Captions** (to the current scene) | the caption style switch | same | All | D18 |
| Insert › **File into Script** | none | missing: not planned | All | D18 |
| Insert › **Inline note** | none | missing: not planned | All | D18 |
| Insert › **Marker** | none | missing: not planned | All | D18 |
| Insert › **Open layout picker** | none | missing: not planned | All | D18 |
| Insert › **Regenerate** | none | missing: not ranked until the inventory | Credits | D18 |
| Insert › **Recording** | none | missing: not ranked until the inventory | All | D18 |
| Insert › **Scene** | none | left out: no scenes | All | D18 |
| Insert › **Speaker Label** | none | missing: not planned | All | D18 |
| Insert › **Text** | none | missing: 1.5 | All | D18 |
| Navigation › **Jump to composition** | none | left out: one clip | All | D18 |
| Navigation › **Jump to marker** | none | missing: not planned | All | D18 |
| Navigation › **Jump to scene** (`scene 12`, `#12`) | none | left out: no scenes | All | D18 |
| Navigation › **Jump to time** (`1:32:24.2`, `1h 32m 24s`) | none | missing: not planned | All | D18 |
| Project › **Copy link to composition** | none | left out: no sharing | All | D18 |
| Project › **Project access** | none | left out: no sharing | All | D18 |
| Project › **Project settings** | none | left out: no per-project settings | All | D18 |
| Search › **Find in script** | **Find in the transcript** | same | All | D18 |
| Search › **Search GIPHY gifs**, **GIPHY stickers** | none | left out: stock and meme media is not our first user's job | All | D18 |
| Search › **stock backgrounds**, **footage**, **photos** (three) | none | left out: stock media is a store; not planned | Free-limited | D18 |
| Search › **stock music**, **sound effects** (two) | none | missing: 1.8 for the user's own music; stock left out | Free-limited | D18 |
| Support › **Help Center** | Settings › Help | same | All | D18 |
| Picture, live panel: **Remove filler words…**, **Shorten word gaps…**, **Automatic multicam**, **Jump to…**, **Search in script…**, **AI Actions** (six entries) | see §2.4 and §2.6 | same for the first two; missing: not planned for the rest | Credits | pic |
| Drive-view actions: create projects, open a new Descript window, the Help Center, the keyboard shortcut list | **Choose a video**; Settings › Help | same except the key list: missing: not planned | All | D18 |


### 2.13 Keyboard shortcuts (D4: the page lists 87 actions in ten sections, Mac and Windows; opened in the app by ⌥/ on Mac or Ctrl+/ on Windows)

Keys are Mac's; Windows swaps ⌘ for Ctrl and ⌥ for Alt, except where noted. **Single-letter keys work only in the script editor outside Write and Correct modes** (D4). Ours are in `key-routing.ts`; none can be rebound, and none is in a list (hints sit in the tooltips).

| Descript action | Key | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|---|
| Screen Recorder › Start or stop the Screen Recorder (customisable) | ⌘⇧2 | none | missing: not ranked until the inventory | All | D4 |
| Playback › Play / Pause | Space, ⌘S, Option-click | Space plays and pauses | same | All | D4 |
| Playback › Play from cursor | ⇧Space | Space in the transcript plays from the caret | same | All | D4 |
| Playback › Spot audition | ⇧⌘Space | the second either side of each cut plays on its own | better: no key to press | All | D4 |
| Playback › Move playhead to the beginning | Home | Home moves the caret to the line start | missing: not planned | All | D4 |
| Playback › Next marker | ⌥⌘. | none | missing: not planned | All | D4 |
| Playback › Previous marker | ⌥⌘, | none | missing: not planned | All | D4 |
| Playback › Next scene | ⇧⌘. | none | left out: no scenes | All | D4 |
| Playback › Previous scene | ⇧⌘, | none | left out: no scenes | All | D4 |
| Playback › Step forward a frame | → | → moves one word | missing: not planned | All | D4 |
| Playback › Step backward a frame | ← | ← moves one word | missing: not planned | All | D4 |
| Playback › Next clip | ⌥⇧⌘. | none | left out: one clip | All | D4 |
| Playback › Previous clip | ⌥⇧⌘, | none | left out: one clip | All | D4 |
| Playback › Decrease playback speed | ⇧J | none | missing: not planned | All | D4 |
| Playback › Reset playback speed | ⇧K | none | missing: not planned | All | D4 |
| Playback › Increase playback speed | ⇧L | none | missing: not planned | All | D4 |
| Playback › Autoscroll | Esc | Esc clears the selection or closes find | left out: no zoomed timeline | All | D4 |
| Timeline › Select tool | A (or hold A) | none | left out: our edits are words | All | D4 |
| Timeline › Range tool | R (or hold R) | select words | left out: words are the range | All | D4 |
| Timeline › Blade tool | B (or hold B) | **Split (S)** | left out: S does the job | All | D4 |
| Timeline › Hand tool | H (or hold H) | none | left out: no zoomed timeline | All | D4 |
| Timeline › Slip tool | Y (or hold Y); the timeline-tools page says S | none | left out: needs more than one clip | All | D4 |
| Timeline › Zoom in | ⌘-scroll down, ⌘= | none | missing: not planned | All | D4 |
| Timeline › Zoom out | ⌘-scroll up, ⌘- | none | missing: not planned | All | D4 |
| Timeline › Zoom to playhead | ⌥⌘3 | none | missing: not planned | All | D4 |
| Timeline › Fit selection | ⌥⌘4 | none | missing: not planned | All | D4 |
| Timeline › Scroll left | ⇧-scroll down, H and drag right | none | left out: no zoomed timeline | All | D4 |
| Timeline › Scroll right | ⇧-scroll up, H and drag left | none | left out: no zoomed timeline | All | D4 |
| Timeline › Add clip boundary (split clip) | S | S splits at the playhead | same | All | D4 |
| Timeline › Replace with gap clip | ⇧Delete (Windows ⇧Backspace) | none | missing: not planned | All | D4 |
| Timeline › Replace with (a visual selected) | ⌥R | none | missing: 1.5 | All | D4 |
| Timeline › Toggle timeline | ⇧⌘S | the strip is always shown | left out: no hidden panel | All | D4 |
| Timeline › Mute the selected audio layer or hide the selected visual layer | 0 | none | missing: 1.5 | All | D4 |
| Tools › Toggle capitalisation | hold Z, click a word | none | missing: 1.2.2 | All | D4 |
| Tools › Toggle punctuation | hold X, click a word | none | missing: 1.2.2 | All | D4 |
| Tools › Correct the selection | select, press C | none | missing: 1.2.2 | All | D4 |
| Tools › Search actions | ⌘K | none | missing: not planned | All | D4 |
| Selection › Ignore | ⌘Delete (Windows Ctrl+Backspace) | none | missing: not planned | All | D4 |
| Selection › Bold text | ⌘B | none | left out: script styling doesn't reach the video | All | D4 |
| Selection › Italic text | ⌘I | none | left out: script styling doesn't reach the video | All | D4 |
| Selection › Highlight | ⇧⌘H | none | missing: not planned | All | D4 |
| Selection › Paste attributes | ⇧⌘V | none | missing: not planned | All | D4 |
| Selection › Edit sequence | ⇧⌘O | none | missing: 1.5 | All | D4 |
| Selection › Auto-level clip | ⌥⇧⌘L | every export is levelled to −14 LUFS | same | All | D4 |
| Selection › Comment | ⇧⌘M | none | left out: no sharing | All | D4 |
| Selection › Duplicate | ⇧⌘C | none | left out: one clip | All | D4 |
| Selection › Quick duplicate | ⌥⇧⌘C | none | left out: one clip | All | D4 |
| Insert › Speaker label | @ | none | missing: not planned | All | D4 |
| Insert › Marker (not while correcting) | # | none | missing: not planned | All | D4 |
| Insert › Regenerate | D | none | missing: not ranked until the inventory | Credits | D4 |
| Insert › Text | ⌥⌘T | none | missing: 1.5 | All | D4 |
| Insert › Shape | ⌥⌘S | none | missing: not planned | All | D4 |
| Insert › Scene (not while correcting) | / | none | left out: no scenes | All | D4 |
| Scene Editor › Bring to front | ] | none | missing: 1.5 | All | D4 |
| Scene Editor › Move forward | ⇧] | none | missing: 1.5 | All | D4 |
| Scene Editor › Move backward | ⇧[ | none | missing: 1.5 | All | D4 |
| Scene Editor › Send to back | [ | none | missing: 1.5 | All | D4 |
| Scene Editor › Duplicate layer | ⌘D | none | missing: 1.5 | All | D4 |
| Scene Editor › Hide layer | ⌥H | none | missing: 1.5 | All | D4 |
| Scene Editor › Toggle layer lock | ⌥L | none | missing: 1.5 | All | D4 |
| Scene Editor › Snap to guides | ⇧⌘' | none | missing: 1.5 | All | D4 |
| Scene Editor › Expand or shrink the scene editor | ⌘. | none | left out: one layout | All | D4 |
| View › Show or hide the video | ⌥⌘V | none | left out: the preview is always shown | All | D4 |
| View › Move the video | ⌥⇧⌘V | none | left out: one layout | All | D4 |
| View › Toggle project contents | ⌥⌘C | none | left out: no project panel | All | D4 |
| View › Media library | ⌥⌘L | none | missing: not planned | All | D4 |
| View › Toggle layout picker | ⌥⌘P | none | missing: not planned | All | D4 |
| View › Toggle AI Tools | ⌥⌘Y | the Clean up panel is always shown | left out: no hidden panel | All | D4 |
| View › Increase text size | ⌘⇧= | none | missing: not planned | All | D4 |
| View › Decrease text size | ⌘⇧- | none | missing: not planned | All | D4 |
| View › Keyboard shortcuts | ⌥⌘K (⌥/) | none: hints are in tooltips ("Cut the selected words (Delete)") | missing: not planned | All | D4 |
| Edit › New project | ⌘N | none | missing: not planned | All | D4 |
| Edit › New composition | ⌥⌘N | none | left out: one clip | All | D4 |
| Edit › Toggle Write mode | ⌘E | none | missing: not ranked until the inventory | All | D4 |
| Edit › Toggle Correct mode | ⌥C | none | missing: 1.2.2 | All | D4 |
| Edit › Undo | ⌘Z | ⌘Z | same | All | D4 |
| Edit › Redo | ⇧⌘Z | ⇧⌘Z, ⌘Y | same | All | D4 |
| Edit › Select all | ⌘A | ⌘A selects every word | same | All | D4 |
| Edit › Find | ⌘F | ⌘F | same | All | D4 |
| Edit › Find in project | ⇧⌘F | none | left out: one clip | All | D4 |
| Edit › Find previous | ⇧⌘G | ⇧⌘G, Shift+Enter | same | All | D4 |
| Edit › Find next | ⌘G | ⌘G, Enter | same | All | D4 |
| Edit › Restore removed media | ⇧⌘Delete (Windows Ctrl+Shift+Backspace) | ⇧⌘⌫ puts back the selection | same | All | D4 |
| Share › Project access | ⇧⌘A | none | left out: no sharing | All | D4 |
| Share › Export to a Descript share page | ⇧⌘P | none | left out: no hosting | All | D4 |
| Share › Copy project link | ⌘L | none | left out: no sharing | All | D4 |
| Share › Local export | ⇧⌘E | none: **Export** has no key | missing: not planned | All | D4 |


Keys that appear elsewhere in Descript's help but not in that list (3 rows):

| Descript action | Key | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|---|
| Open **Settings** | ⌘, | ⌘, on the Mac (app menu) | same | All | D22 |
| **Reload** the window | ⇧⌘R | none | left out: a page of ours doesn't need reloading | All | D15 |
| Toggle the timeline: the timeline-overview page says **⌃⌥T**, the shortcut list says **⇧⌘S** | ⌃⌥T | none | left out: no hidden panel (the two pages disagree) | All | D28, D4 |

Keys ours has and Descript's list doesn't: **←/→** by word, **↑/↓** by line, **⌥ or Ctrl + ←/→** by sentence, **Shift** to extend, **Home / End**, **Enter** to put back or find next, **Delete / Backspace** to cut, **Esc** to clear, **⌘Y** for redo.

### 2.14 Settings (pictures `settings-from-profile.png`, `settings-from-editor-menu.png`; D22, D35)

Opened from the profile icon in the drive view, the drive selector, or the editor's menu (⌘,). Ours is **Settings** from the top bar: **Updates › Check for updates**, **Counts, once › Send three counts once, a week after you started**, **Help** (Send feedback, Open-source licenses, Privacy, Terms), Close.

| Descript setting | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| General › **Default project** | none | left out: no projects | All | D22 |
| General › **Default AI speaker** | none | missing: not ranked until the inventory | Credits | D22 |
| General › **Appearance** (Light, Dark, System) | follows the system | same for System; the choice is missing: not planned | All | D22, D16 |
| Transcription › **Default transcription language** | none to choose | better: nothing to set | All | D22 |
| Transcription › **Always ask before transcribing** | transcribes by itself when the video opens | same: ours never asks, because nothing leaves the computer | All | D22 |
| Transcription › **Automatically detect speakers** | none | missing: not planned | All | D22 |
| Transcription › **Auto add frequent corrections to the glossary** | none | missing: not planned | unseen | D22 |
| Transcription › **Notify of glossary updates** | none | left out: no glossary | unseen | D22 |
| Playback › **Force software video decoding** | none: the app decides | same job, automatic | All | D22 |
| Playback › **Limit preview resolution to 1080p** | a smooth copy is made for the preview | same job, automatic | All | D22 |
| Editing › **Automatic volume levels** (−16 dB) | −14 LUFS at export, fixed | same | All | D22 |
| Editing › **Use room tone on gap clips** | none | left out: no gap clips | All | D22 |
| Editing › **Apply Smart transitions** | none | missing: 1.8 (transitions) | All | D22 |
| Editing › **Default translation style** | none | missing: 1.6 | Credits | D22 |
| Advanced › **Show volume in decibels** | none | missing: not planned | All | D22 |
| Advanced › **Show wordless media in script** | pauses always shown as "{s} s pause" | same | All | D22 |
| Advanced › **Always show usage info** (media minutes, credits) | nothing to count | better | All | D22 |
| General › **Labs** (preview upcoming features) | none | left out: features ship when tested | All | D22 |
| Account › **Profile** | none | left out: no account | All | D22 |
| Account › **AI models › Transcription model** (Scribe v2, v3, Rev, Automatic) | one local model | missing: 1.9 (the user's own online model through the switcher) | All | D22, P2 |
| Account › **AI models › AI speech model** (Multilingual v2, ElevenLabs v3, v4) | none | missing: not ranked until the inventory | Credits | D22 |
| Account › **Connected apps** (LinkedIn, Zoom) | none | left out: cloud accounts | All | D22 |
| Account › **Descript MCP**; **API tokens** | none | left out: a cloud API | All | D22 |
| Account › **Share data with Descript** (off or on; current production AI models use none of your data) | the window can't reach the web; a counts-once check-in whose body is shown | better: nothing is sent unless the person sends feedback, and the text is shown first | All | D22 |
| Drive › **Preferences**, **Members**, **Workspaces**, **Plan**, **Usage**, **Invoices** (six tabs) | none | left out: no drive, no plan | All | D22, D34 |
| **Skills** tab (Underlord skills; templates off 2026-11-30) | none | left out: Underlord is not ours | Credits | D22, P2 |
| Project settings › **Optimize computer storage** | a smooth copy is made automatically | same | All | D22 |
| Project settings › **Automatic leveling**; **Room tone on new gap clips**; **Show wordless media** | see above | same or left out as above | All | D22 |
| **Transcription Glossary** (30 terms per drive, English only; "available on all plans" on its page, "Not included" on Free, Hobbyist and Creator in the pricing grid) | none | missing: not planned | unseen | D22, P1 |
| Screen Recorder settings: **Launch at login**, **Run in background**, the shortcut | none | missing: not ranked until the inventory | All | D24 |
| The app **updates itself** (a Trustpilot review: "Then it updated itself, and the app wouldn't even open.", 2026-11-18; no help page read describes it) | **Check for updates**; "{app} {v} is ready. It installs when you quit." **Restart now**, **What's new**, **Not now** | same | All | R1 |

### 2.15 Plans, credits, sharing (D34, P1)

| Descript control | hubnx Video today | Verdict | Plan | Source |
|---|---|---|---|---|
| **Free**: $0; 60 media minutes a month; 100 AI credits once; 720p with a watermark; 1 GB files; 5 GB storage; "Limited" Underlord, AI tools, Regenerate, voice clones, text to speech | free for real: 4K, no watermark | better | Free | P1 |
| **Hobbyist**: $16 a month paid yearly, $24 monthly; 10 media hours; 400 credits; 1080p; 10 GB files; 100 GB storage; 25+ stock voices; custom voice clones and Regenerate "included"; no top-ups; no timeline export | free | better | Hobbyist | P1 |
| **Creator**: $24 / $35; 30 media hours; 800 credits; 4K; 20 GB files; 1 TB; top-ups; timeline export; custom fonts; seats 1 to 3 | free | better | Creator | P1 |
| **Business**: $50 / $65; 40 media hours; 1,500 credits; 50 GB files; 2 TB; 60+ stock voices; **Brand Studio**; translation proofread; native-sounding AI speakers in 14+ languages; glossary; "Do not translate" list; priority support; seats to 5 | free | better | Business | P1 |
| **Enterprise**: custom; workspaces, async recording | none | left out | Enterprise | P1, D19 |
| "Saving up to 35%" paid yearly | none | left out | All | P1 |
| **Unused minutes and credits don't roll over** | none | better | All | D34 |
| **Top-ups** (buy more credits; Creator and up) | none | better: nothing to top up | Creator+ | D34 |
| **Usage** tab: what each Underlord run cost | none | better | All | D34 |
| Credit ceilings: Studio Sound and Remove filler words **30 credits** at most per file | none | better | Credits | D34 |
| Smoothing price: 0.5 credit a second for audio, 1.0 a second for video (changelog, 2026-09-17) | free punch-in | better | Credits | P2 |
| **Cancel**, **change term**, **refund policy**, **why was I charged** (help pages) | no subscription | better: nothing to cancel | All | D34 |
| **Invite** people; roles Editor and Viewer; **Project access**; **comments** | none | left out: no sharing | All | D35, D24 |
| **Version history** (File menu): view and restore any saved version; restoring affects every composition in the project | the last save is kept as `.previous` | missing: not planned | All | D35 |
| **Automatic backups** (Help & feedback › Debug › View automatic backups); **Export project backup** (`.debackup`); **Import project backup** | the edit is written whole a second after each change, the last save kept | missing: not planned for a backup file; same job for losing nothing | All | D35 |
| **Descript MCP** and **API**; Zapier | none | left out | All | D22 |

## 3. User flows, step by step

The first user's path with Descript's steps as its own pages and pictures show them (click counts are estimates from the
pictures, not measured; nothing was run). Ours is today's app (`4c0c802`). Three flows: **A** a recording to an export,
**B** recording inside the app, **C** a long video to short clips.

### A. Import a recording, remove fillers and pauses, edit by text, caption, export

| Step | Descript desktop | hubnx Video today |
|---|---|---|
| 1. First open | Download (macOS 14 or newer or Windows 11; 16 GB of memory for HD and 32 GB for 4K; 20 GB free; 50 Mbps down and 10 up; D35). Sign up or in. The drive's **Home**: a prompt box, chips, "Popular features" (pic `drive-home.png`) | The start screen: "Drop a video here", **Choose a video**, "Nothing is uploaded. No account." |
| 2. Import | **New project**, then drop the file onto the script or choose it; **the whole file uploads first**, with a cancel icon in the Activity panel; the first time, a prompt asks for the default transcription language and the speaker's name (the "Always ask before transcribing" setting) (D19, D22; Trustpilot: "uploads take hours", 2026-11-25) | Drop or choose: 1 step, read at once on the computer, with a status line ("Getting your video ready for smooth playback…") |
| 3. Transcript | Transcribes in the cloud after the upload; "up to 95%" with clear audio; speaker labels from `@` or detection (D22, D10) | The words appear as they're heard ("Words appear here as they're heard.") after a one-time model download ("first time only") |
| 4. Fillers and pauses | **AI Tools › Remove filler words**: a list "All filler words" 0/15, an action menu, **Avoid harsh cuts**, **Remove all**; then **Shorten word gaps**: *more than* or *between*, a target such as 200 ms, **Shorten all**. English only; credits, 30 at most per file (D12, D9, D34) | **Clean up**: "Clean up: N silences" shaded on the strip, **Pauses: Tight / Natural / Relaxed**, **Cut the rest**; each um marked "Possible um: click to cut it" |
| 5. Edit by text | Select words, **Delete** (media goes, a boundary stays) or **Ignore**; **Correct** a wrong word; right-click **Restore removed media** (D1, D2, D3) | Select words, **Cut** (Delete); **Put back** (Enter); no correcting yet (1.2.2) |
| 6. Studio Sound | Properties › Audio effects › **Studio Sound**, **Intensity** (needs a network; credits) (D26) | **Clean voice** switch, "(about N min for this video)", on the computer |
| 7. Captions | **Captions** panel: choose a preset (18 new ones), **Apply to** All scenes; style in Properties; captions are layers burned into the picture (D25) | **Caption style**: Subtitles or Word by word; **Hide ums in captions**; **Captions:** In the video / As a file (.srt) / None |
| 8. Export | **Export** › Video tab › **Local export**, scope, **Resolution** (Free 720p with a watermark), **Quality**, **Advanced** (format, audio, metadata, hardware acceleration, subtitle track) › **Export**; 4K needs Creator (D23, P1) | **Export**: *For* Wide or Short, *Size* 720p / 1080p / 4K, *Captions*, *Saves to*; the YouTube loudness and codec; "Saved as {file}." |

### B. Record inside the app

| Step | Descript desktop | hubnx Video today |
|---|---|---|
| 1. Start | **Record** in the drive header, the app bar or the transport; or ⌘⇧2 for the Screen Recorder (D24) | none |
| 2. Choose | **Camera**, **Screen**, **Audio**, **Record with others**; the camera and mic menus in the bar | none |
| 3. Where it lands | **Record into script** at the cursor, **replace the selection**, or into **a new layer** (picture `recorder-settings-menu.png`) | none |
| 4. Read | **Teleprompter** with size, speed and a mirror option; never captured in a desktop recording (D24) | none |
| 5. After | The recording uploads while you record; **Studio Sound** and **Auto gain control** can run during it; recovery for up to 7 days in the same app (D24) | none |

### C. A long video to short clips

| Step | Descript desktop | hubnx Video today |
|---|---|---|
| 1. Start | **AI Tools › Repurpose › Create clips** (or Home › **Create social clips**) (D32) | **Short (9:16)** switch on the whole video |
| 2. Ask | **Number of clips** 1 to 20, **Length** 10 seconds to 5 minutes, an optional **Layout** (9:16 and 1:1 presets, "See more layouts"), an optional topic or goal, **Submit** | no ranking of moments yet (1.3) |
| 3. Result | New compositions in a "Clips from [composition name]" folder in the Project panel, to open and edit; the speaker centred by **Center active speaker** (beta); captions through the Captions panel | "Finding the speaker… N%", "Following the speaker."; drag the picture to place the frame |
| 4. Cost | Credits and the cloud (the help page for Create clips has no credit banner; unseen) | none |

Cases, each at the step it matters:

| Case | Descript desktop | hubnx Video today |
|---|---|---|
| First use | Sign-in; the drive's Home with chips and cards; the first import asks for a language and a speaker name; **Learn Descript** in the sidebar (D19, D35) | One screen, one choice; a privacy line; the first caption run downloads a model ("first time only") |
| Expert | **⌘K** action bar (45 actions), 87 shortcuts, Underlord skills (`/`), the API and MCP (§2.12, §2.13) | Fewer keys, all in tooltips; the transcript keys are complete; nothing to rebind |
| Empty | An empty project, an empty drive, an empty media panel: *unseen* in any picture read | No empty editor; the transcript says "Words appear here as they're heard." |
| Error | **Fix file issue** (2026-10-13); a failed voice generation shows an orange dotted underline; "We'll tell you if we lose an edit" (2026-09-17); **Debug › Force Fix Corrupted Alignment**; Underlord's credits are spent even when it fails (Trustpilot, 2026-11-24) | A plain refusal line per case ("Cutting opens when the transcript is finished.", "That would leave less than a second of video, so nothing was cut."); "The export didn't finish. Nothing was saved." |
| Offline | "Descript doesn't support offline editing" (D35 *save*); the upload comes first; Studio Sound, Eye Contact and Green Screen need a network; voice generation needs the internet | All of it works offline after the speech and voice models are downloaded once; only update checks and feedback need the network |
| A large file: an hour talk, 4K | Files up to 1 GB (Free) to 50 GB (Business); transcription to 15 hours; **optimized proxy files**; 16 GB or 32 GB of memory; reviewers report lag and crashes on long and multi-speaker projects (§4) | A smooth copy is made automatically; the hour talk's cuts, undo, spacing and frame times are checked (`check-word-cuts.ts --hour`) |
| A phone-sized window | No editing on a phone or tablet browser (D35); the desktop layout at a narrow width: *unseen* | The layout changes at 900 px and again at 480 px wide (`styles.css`); the overhaul's sizes are in `local/ui-research/ours.md` |
| Keyboard only | 87 shortcuts and ⌘K; single-letter keys only outside Write and Correct modes (D4); the script's keyboard model beyond the list: *unseen* | Every control is a native button or a labelled region; the transcript has a full key set (§2.13) |
| Screen reader | *unseen*: no help page read mentions one | The transcript is a labelled list, each word read with its state ("cut", "possible um"), each cut announced in a polite live region; axe-core is run on the transcript (`check-word-cuts.ts`) |
| A phone clip, an HDR clip | Sideways and HDR handling: *unseen* | A sideways clip is turned upright once; HDR is tone-mapped to SDR through an edit copy |

## 4. Users' pains with Descript, and what only we have

Counts and quotes of 2026-11-17 are in [ai-editors.md](../ai-editors.md); these are read 2026-12-11. **Trustpilot** is
descript.com, read through the fetcher: **TrustScore 2.4 from 304 reviews, 92 of them in the last 12 months**; 5 stars 35%,
4 stars 7%, 3 stars 3%, 2 stars 10%, **1 star 45%**; the page says the company hasn't replied to negative reviews
(ai-editors.md had 2.5 from 296 on 11-17). **Product Hunt**: 4.4 from 41. **G2** (about 4.6 from 840 to 905), **Capterra**
and **Reddit** refused the fetcher, so what follows from them is a **(search)** summary and not a quote.

### 4.1 Pains

| Pain | What users say (source, date) | How we remove it |
|---|---|---|
| Credits that run out, expire and can't be predicted | "I pay $600 a year for Descript Business, yet I'm constantly nickel-and-dimed for AI credits that expire" (Trustpilot, 2026-11-25, 1 star). "SCAM > terrible value for money > unclear cost of an edit." (2026-11-19). "If you want to edit the videos with AI it could cost you $200-$400 to edit a video." (2026-10-29, 2 stars). "I purchased the Creator membership with 800 credits, only to successfully complete 1 video." (2026-09-19, 1 star). "I burned up most of my credits just trying to figure it out" (2026-11-09) | Nothing is metered; every tool is free and local |
| Credits spent on failures and on AI that misses | "Despite these technical failures, my AI credits were consumed." (2026-11-24). "The AI bot wastes the credits on edits that aren't what I asked for." (2026-09-06, 2 stars). "They are very honest and tell you the AI tools are in beta, and they are not ready." (2026-10-26, 1 star) | No credits; each cut is shown before it's made and undone in one click |
| The upload before anything | "I can't edit a video or generate a transcript without uploading the entire MP4 to the cloud." (2026-11-28, 1 star). "It was virtually impossible to quickly and easily generate a transcription for an audio recording." (2026-10-22, 1 star) | Nothing is uploaded; the transcript is made on the computer |
| Bugs, glitches, a broken update | "The interface constantly glitches, waveforms disappear, uploads take hours" (2026-11-25, 1 star). "bugged app, im deleting front of the scene and its deleting end of the timeline" (2026-11-22). "finished videos could not be properly exported or downloaded." (2026-11-24). "Then it updated itself, and the app wouldn't even open." (2026-11-18) | The edit is written whole to disk a second after each change and the last save kept (`project-file.ts`); the export check compares frames and sound in step; an update installs when you quit |
| Lag on long or multi-speaker projects | G2 summary (search): "spinning beachballs, unsynced audio, laughably slow scrubbing once a video podcast has more than two speakers". Capterra summary (search): clicking a filler word to preview causes lag. "It can get a little buggy with longer files" (Product Hunt, about a year ago) | A smooth copy, automatic; an hour talk is checked |
| Billing and cancelling | "got charged 4 consecutive months for $140 despite never logging into the system" (2026-11-14). "their underhanded and sneaky renewal process with no warning leave a bitter taste." (2026-11-29). "Billed me on my account after I shut it down." (2026-12-07). "I was also refused a refund, despite only registering a couple of days ago." (Product Hunt, about 2 years ago) | No subscription, no account, nothing to cancel |
| Words wrongly removed | "many of the words important to the understanding of the lecture were removed" (Trustpilot, 2026-08-22, 1 star; from ai-editors.md) | Every cut is shown struck through, **Put back** is one click, and the second around it plays |
| A cut that takes the caption with it | G2 reviewer (search): removing filler words cuts the video too; they wanted "an option to remove only the caption text" | **Hide ums in captions** drops the word from the captions and leaves the video alone |
| A layout that changed | "The latest update has been terrible. The templates are not the same…" (Trustpilot, 2026-01-17, 2 stars); Underlord's skills replaced prompt templates on 2026-11-30 (P2) | One layout, light and dark from the system |
| What users like (for balance) | "I LOVE the editing via text feature, eye contact feature, removing filler" (Trustpilot, 2026-04-07, 5 stars). "It's extremely easy to use, has excellent time saving features and is very reasonably priced." (2026-04-07). "I actually like it, and they have made great strides in improving it this year." (2026-11-29). "the edit-audio-like-a-doc feature blew my mind." (Product Hunt, about 3 years ago). "The studio sound feature offered by Descript has made it incredibly effortless" (about 3 years ago) | We match the edit-by-text feel (1.2) and keep the one-click voice clean-up; we have no eye contact yet |

Voice-clone complaints are in §5.6.

### 4.2 What only we have

From our code and plan; none of these appears in any Descript source read.

| What | Where |
|---|---|
| Nothing uploaded, no account, and the window can't reach the web (CSP; every web request refused and logged) | `words.ts › start.privacy`, `CLAUDE.md` › Traps |
| Free 4K, no watermark, nothing metered, no prompt to upgrade | `plan.md` › The promise |
| Works offline after the models are fetched once | `plan.md` › Private |
| Silences found, shown and proposed on the strip with *Tight / Natural / Relaxed*; a one-press **Put all the silences back** | `cleanup-panel.ts` |
| Words selected, cut, put back, found, undone and redone by keyboard alone, each announced to a screen reader; typing never cuts | `key-routing.ts`, `transcript-view.ts`, `check-word-cuts.ts` |
| Every cut snapped to the quietest point, 10 ms fades, then the second around it played with Undo in view | 1.2 design |
| **Smooth jump cuts** as an automatic, adjustable, free punch-in (Descript's *Smooth* regenerates audio and video and costs 0.5 or 1.0 credit a second) | `plan.md` 1.1, G17 |
| A 9:16 short that keeps the speaker in frame on the computer, a frame you drag that holds until the next cut | `docs/design/1.1-shorts.md` |
| Every export at YouTube's loudness (−14 LUFS), sound checked in step with the picture | 1.2.1 |
| *See exactly what's sent* in the feedback dialog; a counts-once check-in whose body is shown | `feedback-view.ts`, `check-in.ts` |
| Open source (AGPL-3.0) | `CLAUDE.md` |

## 5. Own-voice features: Overdub, Regenerate, AI Speech, AI voices

Facts only, read 2026-12-11. The owner's idea is in `docs/plan.md` › *Not ranked until the inventory*: a voice-over and a
misspoken word fixed in the person's own voice, reusing the local own-voice engine built in January under three gates
(code and weights both shippable, a likeness test, only the person's own voice recorded live and never uploaded; never
anyone else's voice). **Nothing is built before then.** Terms (D30, D31): in 2023 Descript renamed things: *Overdub*
now means only replacing pre-recorded speech; the voice models are **AI Speakers**; typing new speech is **text to
speech**.

### 5.1 What it is, and what it can do

| Feature | What it does | Limits | Plan | Source |
|---|---|---|---|---|
| **Regenerate** (selection toolbar button, or `D`) | Fix a spoken mistake by typing the new words; the speaker's own voice says them; **Audio & video** or **Audio only**; **Retry**, **Keep**, **Revert** | English only; up to 250 characters a go; needs the speaker's own **custom AI speaker** (stock voices don't count); can't regenerate sequences, several speakers at once, B-roll or faces that aren't visible; video regenerate asks for consent the first time (it changes the speaker's face); makes a little extra either side | Credits; Free "Limited", Hobbyist and up "Included" | D31, P1 |
| **Smooth** (a cut's edit boundary; was *Regenerate* at an edit point, renamed Oct 2026) | Heals a jump cut with the original voice; no clone needed; **Find first** or **Smooth all**, audio and video or audio only, batches of 5 | priced 0.5 credit a second of audio and 1.0 of video (changelog 2026-09-17) | Credits | D27, P2 |
| **Convert to AI speech** | Replaces a recorded line with a stock voice or your clone | doesn't retime the video; uses credits | Credits | D30 |
| **Text to speech** in **Write mode** (⌘E, **Done writing**) | Type a script, hear it in a stock or custom voice; one or many speakers with `@`; tone tags in v3 and v4 (Serious, Sigh, Laugh, Long pause, Custom up to 150 characters) | 21 languages listed (English US, Croatian, Czech, Hungarian, Italian, Finnish, French, Polish, Portuguese ×2, Romanian, Malay, Spanish US, Slovak, Turkish, Swedish, Danish, Dutch, German); needs the internet; speed and pacing set by the model | Credits | D30 |
| **Stock voices** | A library: "Recommended" and ElevenLabs community voices (owners can remove theirs) | pronunciation tips; 25+ voices on Hobbyist and Creator, 60+ on Business | Plan-limited | D30, P1 |
| **Convert to audio** | Turns the generated speech into plain audio | permanent | All | D30 |
| **Sharing** | An AI Speaker can be shared with drive members, renamed, deleted | deleting is permanent; only you and the people you share with can generate with your voice (terms §9.3) | All | D30, P3 |
| **Edit for Clarity › Reword for flow** | Writes new lines in an assigned AI Speaker's voice | needs speaker labels and an AI Speaker per speaker | Credits | D27 |
| Dubbing and **lip sync** | Dubs into 30 languages | cloud | Credits | D32 |
| Text colours | The colour of a word shows whether it is generated and in which state | a failed generation is underlined in orange dots | All | D30 |

### 5.2 How a voice is made

1. Add a **Speaker label**; click the **microphone icon** next to it (tooltip: "Clone voice to enable AI speech"); or open Drive view › **AI Speakers** (D30; picture `clone-voice-icon.png`).
2. In the **Create voice** dialog (picture `create-voice-dialog.png`) read the **consent statement** aloud into Descript (**Record**, with a microphone menu), or **Upload a file** of it (for someone else, or someone who can't record in Descript). The statement is **about 86 words** ("I want Descript to create an artificial version of my voice… Imagine a big blue ball spinning in space…"; counted from the picture) and **must be in English**, even for other-language speech.
3. Enter a **voice name**, click **Submit**, then **Save** to apply it to the Speaker. A Speaker name and an optional avatar sit on the right of the dialog.
4. **How much speech.** Descript's voice-cloning page (P5) says the person reads "a short script of about 90 seconds". The 2023 AI Speakers changelog (P6, published 2023-10-17) says training "only requires a few seconds of audio" and "now takes just around 30 seconds"; verification takes "under a minute" where it took up to 24 hours; before that, training took more than 10 minutes (older help: 10 minutes at least, 30 to 90 recommended, a 30-minute script for "classic Overdub"). The help page of 2026 gives no length; the three sources differ and I don't reconcile them.
5. **No second round.** Descript's help says a clone can't be given more samples; to change the style make another clone (casual, formal, an emotional one), and to improve it re-record the consent statement in the tone wanted, with the usual microphone (D30). The clone is "based on US English pronunciation" and may not keep an accent; changelog 2026-10-13 says new lines typed in your voice "keep your accent now".
6. **Models.** ElevenLabs **Multilingual v2, v3 and v4** (v4 the default since Oct 2026: "voice clones sound more like the real thing", P2); chosen in Settings › Account › **AI speech model** (D22).

### 5.3 Consent and likeness checks

- **A recorded, spoken authorisation** from the voice's owner is the gate: the consent statement is recorded, or uploaded by someone acting for the person (D30; ethics page P4: "verbal consent verification, ensuring that our customers can only create text to speech models that have been authorized by the voice's owner").
- **A likeness match.** The 2023 changelog says Descript "enhanced verification to ensure the training statement voice matches the surrounding audio in the document" (P6). How the match is made is not stated.
- **Refused outright** (D30): a deceased person, a non-consenting person, someone unable to record the statement, audio from an AI or artificial source; "any attempt to bypass this process is a breach of Terms of Service".
- **Terms** (P3, last updated 2025-02-25) §9.3 and §8.1(h): by submitting, you warrant you have the *Consenting Speaker's* consent; a deceptive or unauthorised consent statement and cloning a non-consenting speaker are prohibited. **Descript may use the training audio to train and in de-identified research datasets**; **its employees, vendors and contractors, "including Amazon Mechanical Turk workers", may listen to the training audio and the synthesised audio to test quality and monitor misuse**. Only you and people you share with can generate with your AI voice.
- **Regenerate to change meaning** needs the original speaker's own custom AI speaker "created and authorized for use in Descript" (D31).
- **Data**: the *Share data with Descript* switch in Profile settings; the help says current production AI models use none of your data and research uses only opted-in data (P8). Descript is a member of the Content Authenticity Initiative (P4).

### 5.4 Limits users and the help describe

- Voice generation needs the internet. The clone can't be trained further. Different styles mean separate clones. An accent can come out wrong. Names and terms can be mispronounced (pronunciation tips exist, D30). Speed and pacing are the model's. Black frames can appear over sequences (D31). Studio Sound can't be applied to AI speech until it's converted to audio (D26).

### 5.5 Which plans, at what price (descript.com/pricing, read 2026-12-11)

| Plan | Per person a month, paid yearly / monthly | Custom voice clones, Regenerate, text to speech | AI credits a month | Stock voices |
|---|---|---|---|---|
| Free | $0 | "Limited" (after the limit "you will hear 'jibber' 'jabber' in your generated speech") | 100, once | first 5 results |
| Hobbyist | $16 / $24 | Included | 400 | 25+ |
| Creator | $24 / $35 | Included | 800 | 25+ |
| Business | $50 / $65 | Included | 1,500 | 60+ and native-sounding speakers in 14+ languages |
| Enterprise | custom | unseen | custom | unseen |

Credits cover Convert to AI speech, Smooth and Reword for flow; text to speech credits scale with the length of the output (D34). Nothing is metered separately for the voice clone itself, and the pricing page gives no per-clone price.

### 5.6 What users say about the voice features

- "1 with the classic training model, where I recorded 30 minutes of script; 1 with the new, faster training. The first option is FAR superior." (Descript feedback board, 2023-10-23)
- "The short script isn't enough for the AI to learn from. Also, the script doesn't include any opportunity for inflection so it creates a very flat voice clone." (2025-02-14)
- "the new voice does not sound like me at all" (2025-05-19)
- "I mainly just use the overdub features. So, with this change - I'm out. Heading over to ElevenLabs" (2024-07-02)
- "I am not satisfied with my AI voice… Can I make an AI voice in another package and then load it into Descript?" (2025-08-04)
- The thread "Bring back classic Overdub / Allow more training for AI Voice" has 26 votes and is tracked in Linear (2026-04-04) (P7).
- Product Hunt, about 3 years ago: "'overdub' massive bugs, voice clone quality is weak- voice too fast." G2 and Capterra summaries (search): "Overdub problems (including crashes with long scripts)".

## 6. Counted, and what's left

### Rows by verdict

Counted by the verdict's first word. **52 rows carry a second verdict** for another part of the control (for example *same*
for 16:9 and 9:16, *missing* for square); each is counted once, under the first. Rows are counted by script from §2's
tables, not by hand.

| Group | Rows | same | better | missing | left out | unseen |
|---|---|---|---|---|---|---|
| 2.1 Drive view, home, import, account | 37 | 8 | 4 | 17 | 8 | 0 |
| 2.2 App bar, menus, View | 34 | 9 | 1 | 13 | 10 | 1 |
| 2.3 Right sidebar, panels, Properties | 21 | 5 | 0 | 11 | 5 | 0 |
| 2.4 The script: editing by transcript | 37 | 13 | 4 | 17 | 3 | 0 |
| 2.5 Selection toolbar, speakers, markers, Write mode | 19 | 1 | 0 | 12 | 5 | 1 |
| 2.6 AI Tools and Underlord | 19 | 3 | 2 | 12 | 2 | 0 |
| 2.7 Captions, text, titles | 17 | 2 | 0 | 12 | 3 | 0 |
| 2.8 Scenes, layers, effects, animation, audio | 33 | 4 | 2 | 23 | 4 | 0 |
| 2.9 Transport and timeline | 24 | 10 | 1 | 9 | 4 | 0 |
| 2.10 Export panel | 22 | 7 | 4 | 8 | 3 | 0 |
| 2.11 Recording | 17 | 1 | 0 | 12 | 4 | 0 |
| 2.12 Action bar | 40 | 11 | 0 | 18 | 11 | 0 |
| 2.13 Keyboard shortcuts | 90 | 12 | 1 | 46 | 31 | 0 |
| 2.14 Settings | 31 | 9 | 3 | 10 | 9 | 0 |
| 2.15 Plans, credits, sharing | 16 | 0 | 10 | 2 | 4 | 0 |
| **Total** | **457** | **95** | **32** | **222** | **106** | **2** |

**The 222 *missing* rows by when they're built**: 1.5 (tracks, titles, pictures over the video) 33; 1.2.2 (correct a word)
12; 1.8 (music, transitions) 6; 1.4 (two people) 5; 1.6 (translation) 5; 1.3 (long video to clips) 4; 1.7 (background
removal) 3; 1.9 (online models) 3; **not ranked until the inventory** (recording, your own voice, eye contact, text to
speech) 29; **not planned 122**. Most of the 122 are keys, effects, layer and project controls that don't serve the first
user's four jobs (`docs/product.md`), or are search, sorting and options on features we have (find options, the action
bar). The ranked list below picks the ones that do.

**Plan column, 457 rows**: **All** 365 (no plan or credit mark in any source); **Credits** 54 (the help page says the
feature uses AI credits); **Free** or a Free-plan limit 8; **Creator and up** 6; **Business and up** 2; **Enterprise**
3; **Beta** 1; **Hobbyist** 1; **unseen** 17.

### Against Descript's own reference

Unlike CapCut, Descript publishes a shortcut list, a View-menu list, an App-settings table, an action-bar list and an AI
Tools panel, so "done when the rows match its reference" can be met for these. **What each count stands against**:

| What Descript states | Count there | Rows here |
|---|---|---|
| Keyboard shortcuts page (D4) | 87 actions in 10 sections (Screen Recorder 1, Playback 16, Timeline 16, Tools 4, Selection 10, Insert 6, Scene Editor 9, View 9, Edit 12, Share 4) | all 87, plus 3 keys named on other pages: 90 rows (§2.13) |
| Action bar (D18) | 45 actions in nine groups (Common 3, Editing 7, Export 3, Timeline export 4, Insert 12, Navigation 4, Project 3, Search 8, Support 1) | all 45, in 40 rows (the four timeline exports, two GIPHY and five stock searches share rows), plus the picture's six live entries and the drive-view actions (§2.12) |
| View menu (D16) | 23 bullets, plus *Show volume in decibels* in a picture | all 24, in 17 rows (zoom items and the scene-editor placement share rows) (§2.2) |
| App settings (D22 and pictures) | 32 settings and tabs (General 18, Account 7, Drive 6, Skills 1) | all, in 26 rows; project settings (4) share 2 rows; the glossary 1 (§2.14) |
| Selection toolbar (picture `selection-toolbar.png`, D17) | 12 controls | all 12, in 11 rows (Bold and Italic share one), plus a row for the Tone button for speech (§2.5) |
| AI Tools panel (D21) | 5 groups, 26 tools (Sound good 6, Look good 6, Repurpose 4, Publish 6, Write 4) | all 26, in 19 rows (Publish's six and Write's four share one row each) (§2.6) |
| Export panel (D23) | 5 tabs (6 in an older picture), about 20 settings and 12 file formats | all, in 22 rows (§2.10) |
| Effects (D26) | 22 visual and 11 audio effects | 8 visual effects in their own rows, 14 in one row, 11 audio in one (§2.8) |
| Drive view (D19) | 3 views, 3 workspace kinds, 5 tools, 4 header controls, 6 project actions | all, in 37 rows with import and account (§2.1) |
| The editor tour's five areas (D15) | app bar, script editor, scene editor, timeline, sidebar | all five (§2.2 to §2.9) |
| Help centre index (D36) | 431 entries | 346 saved; about 120 read in full or by heading; the rest by title only |

**What is still unseen or not counted**: the in-app **right-click menu** (the selection toolbar's ellipsis opens it);
the hamburger's **Playback**, **Insert** and **Format** submenus; the Drive-view **Home** on a plan without Underlord;
the **empty** project and drive; how the script reads in a **screen reader**; the credit price of most tools (only
smoothing's and the 30-credit ceiling are stated); the in-app list of **Underlord skills**; the **mobile and tablet** apps
(if any); everything behind a sign-in that no page shows. Descript wasn't run (the brief is research only); a person with
the app open can close each of these in minutes.

### Ranked: the ten *missing* rows that matter most to our first user

A person who talks to a camera: YouTuber, tutorial or course maker, podcaster who films. Ranked by how often that person
reaches for it, then by how Descript's own users lean on it.

| # | Missing | Built | Why it ranks here | Rows |
|---|---|---|---|---|
| 1 | **Correct a misheard word**: Correct, Correct mode, Correct All, capitals and punctuation by key | 1.2.2 | A wrong word is burned into the captions; Descript's *Correct* (C) is one of its core script tools (D3); ranked 1 in `plan.md` | 2.4, 2.5, 2.13 |
| 2 | **Caption looks and animation**: presets, search and filter, active-word colour, per-line animation | not planned beyond two looks | Burned-in captions are the look of every Short; Descript redesigned them on 2026-09-17 with 18 presets | 2.7 |
| 3 | **Record in the app, with a teleprompter** (camera, screen, into the script) | not ranked until the inventory (about 4 days, `design/record.md`) | Our user films; Descript records into the script, replaces a selection and reads from a teleprompter | 2.11 |
| 4 | **Long video to short clips** (1 to 20 clips, 10 s to 5 min, a topic prompt) | 1.3 | Descript's *Create clips* and OpusClip's whole product; our Shorts are the launch feature | 2.6 |
| 5 | **Titles, text and layers over the picture**, lower thirds | 1.5 | A tutorial or course maker names the speaker and the step on screen | 2.7, 2.8 |
| 6 | **Your own voice**: fix a misspoken word (Regenerate), a voice-over | not ranked until the inventory; January engine under three gates | The one feature Descript sells that nobody offers free and on the computer; see §5 for how it's made and checked | §5, 2.5 |
| 7 | **Export options**: audio-only (M4A, WAV, MP3), SRT and VTT, a transcript file, a range, metadata | not planned | A podcaster who films needs the audio; a YouTuber needs the transcript and the SRT; Descript's panel has five tabs, ours three choices | 2.10 |
| 8 | **Markers and chapters** (and *Copy chapters for YouTube*) | not planned | A YouTuber pastes chapters into the description; one AI Tools button in Descript | 2.5, 2.6 |
| 9 | **Studio Sound's strength** and **Eye Contact** | not planned (Studio Sound); not ranked (Eye Contact) | The voice clean-up is a switch today; Eye Contact is named in a 5-star Trustpilot review (2026-04-07) | 2.6, 2.8 |
| 10 | **Ignore, Remove all fillers and Find and…**: act on every match, or keep the sound and drop the words | not planned | The power edits that make a long talk fast; Descript's filler list ends in **Remove all** and its search acts on all matches | 2.4 |

Next after these: **version history** (a list of saved edits), a list of **past edits** on the start screen, **speaker
labels**, background removal (1.7), translated captions (1.6), two people in a short (1.4), a **timeline zoom** for an
hour-long talk, and **playback speed**.

### Plan and credits, as far as the sources go

| Free of any mark | Spends AI credits (the page says so) | Paid tier |
|---|---|---|
| Transcription (not metered on current plans), the script editor, delete, Ignore, Correct, search, split, the timeline, captions, text and shapes, animations, scenes and layouts, the recorder, teleprompter, Rooms, export to a link | Remove filler words (30 at most per file), Shorten word gaps, Studio Sound (30 at most), Smooth jump cuts, Edit for Clarity, Eye Contact, Green Screen, Blur speaker background, Center active speaker, Quick design, translation and dubbing, Convert to AI speech, avatars, generated media and layout packs, Underlord (even a chat message) | 1080p without a watermark: Hobbyist and up; 4K, timeline export, custom fonts, top-ups: Creator and up; Brand Studio, glossary, 60+ voices, native-sounding AI speakers, priority support: Business and up; workspaces and async recording: Enterprise |

The glossary is the one place the sources disagree (the help page: every plan; the pricing grid: not on Free, Hobbyist or
Creator). **The plan column is what a page or the pricing grid says, not a promise.**

## 7. Sources

All read 2026-12-11. Descript's help pages carry no date. Help pages are `https://help.descript.com/<path>.md` (the help
centre publishes a Markdown copy of each page). Official pictures are saved in `local/ui-research/descript/`;
`local/ui-research/descript.md` lists each with its address.

| Key | Source |
|---|---|
| D1 to D14 | The same pages as in [edit-by-transcript.md](edit-by-transcript.md) › Sources (Edit like a doc, Delete vs ignore, Correct, Keyboard shortcuts, Word gaps, Microfades, Restore removed media, Search in script, Shorten word gaps, Speaker labels, Timeline overview, Filler words; D13 and D14 are a feedback thread of 2026-04-12 and a help title) |
| D15 | Descript, `descript-tour/the-editor-interface`, `descript-tour/navigating-descript`, `descript-tour/customize-the-editor`, `descript-tour/multi-window-editing` |
| D16 | Descript, `descript-tour/view-menu` |
| D17 | Descript, `descript-tour/selection-toolbar`, `descript-tour/copy-paste-attributes` |
| D18 | Descript, `descript-tour/action-bar` |
| D19 | Descript, `descript-tour/drive-view`, `getting-started/create-a-new-project`, `getting-started/import-overview` and the import pages under it |
| D20 | Descript, `descript-tour/properties-panel`, `descript-tour/project-panel`, `descript-tour/media-panel` |
| D21 | Descript, `descript-tour/ai-tools-overview`, `sound-good-tools`, `look-good-tools`, `repurpose-tools`, `publish-tools`, `write-tools` |
| D22 | Descript, `account-and-app-settings/app-settings`, `labs`, `profile`, `data-privacy`, `connected-apps` |
| D23 | Descript, `export-and-share/` (`export-and-publishing-overview`, `video-gif`, `audio`, `subtitles`, `transcript`, `timeline-exports`, `youtube`, `share-page`, `share-page-settings`, `set-and-customize-thumbnails`, `how-descript-controls-export-quality-and-file-size`) |
| D24 | Descript, `record/` (`editor-recorder`, `editor-recorder-overview`, `presentation`, `record-with-descript-s-built-in-teleprompter`, `record-in-a-descript-room`, `recover`, `async-recordings`, `comments`, `room-settings`, `roles`, `push-to-talk`) |
| D25 | Descript, `visuals/` (`scene-editor-overview`, `scene-editor-tools`, `scenes-layers`, `text-layers`, `shapes`, `captions`, `placeholder-layers`, `visual-roles`, `automatic-multicam`, `center-active-speaker`, `custom-fonts`, `layer-properties`, `clip-properties`, `crop-video-or-image`, `lock-layers`, `multi-select`, `replace-media`, `save-a-frame-from-your-video`, `reorder`, `attach-layer`, `progress-bars`, `waveforms`) |
| D26 | Descript, `effects-animations-transitions/` (`studio-sound`, `eye-contact`, `green-screen`, `blur-speaker-background`, `apply-adjust`, `color-adjustments`, `animate-visual-layers`, `custom-zoom`, `ken-burns-animation`, `text-animations`, `kinetic-typography`, `transitions`, `smart-transitions`, `volume-pan`, `volume-automation-and-keyframes`, `auto-leveling`, `room-tone`, `eq`, `vu-meter`, `composition-audio-properties`, `skin-smoothing`) |
| D27 | Descript, `script-editing/` (`edit-for-clarity`, `smooth-jump-cuts`, `markers-chapters`, `highlights`, `wordless-media`, `edit-boundaries`, `speakers`, `speaker-detection`) |
| D28 | Descript, `timeline/` (`timeline-tools`, `using-gap-clips`, `freeze-frames`, `split-button`) |
| D29 | Descript, `getting-started/underlord-beta-your-ai-co-editor-in-descript`, `ai-assistant/revert`, `ai-assistant/quick-design` |
| D30 | Descript, `ai-speech/` (`custom-speaker`, `tts`, `write-mode`, `convert-to-ai-speech`, `convert-to-audio`, `stock-voices`, `sharing`, `pronunciation`, `tts-colors`, `troubleshooting`) |
| D31 | Descript, `script-editing/regenerate-overview`, `script-editing/change-meaning` |
| D32 | Descript, `repurpose/` (`create-clips-from-your-content`, `translate-overview`, `translate-captions`, `dubbing`, `lip-sync`, `do-not-translate`) |
| D33 | Descript, `generative-media/` (`overview`, `generate-media`, `generate-audio`, `create-your-avatar`, `edit-with-ai`, `extend-video`) |
| D34 | Descript, `billing-payments-plans/` (`track-and-understand-your-media-minutes-and-ai-credits`, `overview`, `top-ups`, `refund-policy`, `cancel`, `why-charged`) |
| D35 | Descript, `working-in-projects/` (`save`, `version-history`, `backups`, `recover-project-edits`, `aspect-ratio`, `project-settings`), `getting-started/descript-system-requirements`, `app-troubleshooting/` (`proxy-files`, `performance-playback`) |
| D36 | Descript, [llms.txt](https://help.descript.com/llms.txt) (the help centre's index, 431 entries) |
| P1 | Descript, [Pricing](https://www.descript.com/pricing) (plans, media minutes, credits, the feature grid) |
| P2 | Descript, [Changelog](https://www.descript.com/changelog) (latest entry 2026-12-07; read back to 2026-08-05 in detail) |
| P3 | Descript, [Terms of Service](https://www.descript.com/terms) (last updated 2025-02-25) |
| P4 | Descript, [Ethics](https://www.descript.com/ethics) (consent verification; Content Authenticity Initiative) |
| P5 | Descript, [Voice cloning](https://www.descript.com/tools/voice-cloning) (marketing page: "about 90 seconds") |
| P6 | Descript, [Introducing AI Speakers](https://feedback.descript.com/changelog/introducing-ai-speakers) (changelog, 2023-10-17) |
| P7 | Descript feedback board, [Bring back classic Overdub / Allow more training for AI Voice](https://feedback.descript.com/feature-requests/p/bring-back-classic-overdub-allow-more-training-for-ai-voice) (26 votes) |
| P8 | Descript, data-privacy help page and the *Share data with Descript* setting (D22) |
| R1 | Trustpilot, [descript.com](https://www.trustpilot.com/review/descript.com) and its 1- and 5-star pages (read through the fetcher 2026-12-11; each quote carries the date Trustpilot shows) |
| R2 | Product Hunt, [Descript reviews](https://www.producthunt.com/products/descript/reviews) (4.4 from 41; dates as "about a year ago") |
| R3 | Search summaries (marked **(search)**): G2 (about 4.6 from 840 to 905; slow-performance tag in 68 reviews), Capterra, an r/Descript thread "An honest review of Descript and why I cancelled" (cited, not readable), toolsforhumans.ai (3p; last reviewed March 2026: lag and crashes on hour-long episodes) |

**Pages that refused the fetcher or couldn't be read**: G2 and Capterra (HTTP 403), Reddit (not returned by the search
tool), Trustpilot by plain `curl` (HTTP 403; read through the fetcher only), and the `descript.com` marketing pages for most features (not needed: the help centre covers them).
No sign-in, so nothing behind a login. I did not retry any refused site with a disguised client.

**Not verified**:
- **The in-app right-click menu and three of the hamburger's submenus** (§6).
- **Whether the glossary is on every plan** (help page vs pricing grid).
- **The credit price of most tools** and whether *Create clips* and *Automatic Multicam* spend credits (their pages carry no banner).
- **Transcription languages**: 26 on the help page (with manually chosen English UK and Welsh), 25 on the pricing page.
- **The Slip tool's key** (S on the timeline-tools page, Y on the shortcut list) and **⌘G** (the pages disagree; D5, D8) and the **timeline toggle** (⌃⌥T or ⇧⌘S).
- **How much recorded speech a voice clone needs today** (§5.2: three sources differ).
- **A screen reader's view** of any Descript screen.
- **The age of each help picture**: they run from 2025 to 2026 and show two interface generations (see the note under the title).

## 8. The web and phone apps against desktop (no row by row)

| | Web editor | Phone and tablet | Desktop only |
|---|---|---|---|
| **What it adds** | Opens in Chrome, Edge, Opera or Firefox with the same editor; **Open in desktop app** in the menu; YouTube publishing is web-only (D35, D23) | none for editing: "no editing on tablets or mobile browsers" (D35) | The **Screen Recorder** (menu bar or taskbar, ⌘⇧2, Launch at login) and **Quick Share**; **Reload** (⇧⌘R) (D24, D15) |
| **What it lacks** | Descript says editing needs a fast connection (50 Mbps down, 10 up) (D35) | A phone app, if any, was not read | A window that works without the cloud: none, since the desktop app edits cloud projects ("Descript doesn't support offline editing") |
| **For our user** | Our own web version is *not ranked* (`plan.md` › Not ranked until the inventory) | A phone app is G12 (`product.md`), later | Where our first user's four jobs sit; ours is a desktop app that needs no connection |
