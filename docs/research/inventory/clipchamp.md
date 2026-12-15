# Clipchamp (Windows app and web editor): every control against ours

**Part 1 of 2, read 2026-12-15**, inline by `video` on Apps HQ's 0.4 points (no helper: the guard refused agents that
morning). Same conventions as [capcut.md](capcut.md) and [descript.md](descript.md): each row is *same*, *better* (how),
*missing* (when) or *left out* (why), with its source. Our side is read from the code at `840964f`
(`app/src/key-routing.ts`, `timeline-view.ts`, `words.ts`) and the README's released list. **Part 1 holds Microsoft's two
official reference lists, counted whole**: every keyboard shortcut (K1) and every row of the personal plans' feature
table (P1). **Part 2, still to do**: each panel, menu and dialog, the flows with their use cases, users' pains, and the
UI read with pictures in `local/ui-research/clipchamp/`.

Sources: **K1** support.microsoft.com/en-us/clipchamp/keyboard-shortcuts-for-clipchamp (read 2026-12-15). **P1**
support.microsoft.com/en-us/clipchamp/feature-comparison-between-clipchamp-for-work-and-personal-versions (read
2026-12-15).

## 1. Conclusion

- **The free tier's line**: 1080p export free with no watermark; **4K only with Microsoft 365 Personal or Family** (P1).
  Free: auto captions with an .srt, auto cut of pauses, noise suppression, text to speech, webcam and screen recording up
  to 30 minutes, background removal for images, auto-compose, templates and free stock (P1).
- **Edit by the transcript is work and school only**: P1 lists "edit your video by editing its transcript" as *No* on
  Free, Microsoft 365 Personal/Family and Clipchamp Premium, *Yes* on both work plans. Finding filler words is a
  *preview* on the work plans only. So for a person at home, our transcript editing, filler marks and free 4K are each
  something Clipchamp keeps from them.
- **Where Clipchamp is ahead for our first user**: recording (webcam, screen, both, with live backgrounds), text to
  speech, motion titles and a stock library, several aspect ratios (7 against our 2), keyboard trimming and moving on the
  timeline, timeline zoom, a shortcut panel (⌘/), and keyboard jumps between regions (Alt+1…5) for screen-reader users.
- **Counts** (§2 and §3): 47 shortcuts: 8 same, 0 better, 25 missing, 14 left out. 32 personal-plan features: 5 same,
  4 better, 14 missing, 9 left out.

## 2. Keyboard shortcuts (K1: all 47, in its order)

| Clipchamp (PC / Mac) | Ours | Verdict |
|---|---|---|
| Undo Ctrl+Z / ⌘Z | ⌘Z, Ctrl+Z | same |
| Redo Ctrl+Y / ⌘⇧Z | Ctrl+Y, ⌘⇧Z and ⌘Y both | same |
| Split S | S, at the playhead, wherever the focus is | same |
| Delete Del or Backspace | Delete or Backspace: the piece under the playhead or a selected punch-in; in the transcript, the selected words | same |
| Copy Ctrl+C | none | left out: one talk, no clips to copy |
| Paste Ctrl+V | none | left out: as Copy |
| Duplicate Ctrl+D | none | left out: as Copy |
| Select all Ctrl+A | ⌘A in the transcript: every word | same |
| Deselect Esc | Esc in the transcript | same |
| Play or pause Space | Space; a held Space plays once | same |
| Group Ctrl+G | none | left out: one track |
| Ungroup Ctrl+Shift+G | none | left out: one track |
| Open keyboard shortcuts Ctrl+/ | none | **missing**: a shortcut panel, with the UI rebuild (week of 12-22) |
| Seek to start Ctrl+← | Home in the transcript moves the caret, not the playhead | missing on the timeline |
| Seek to end Ctrl+→ | End, as above | missing on the timeline |
| Move seeker backward ← | ← moves by word in the transcript | missing on the timeline |
| Move seeker forward → | → by word in the transcript | missing on the timeline |
| Seeker back, larger Shift+← | Shift+← extends the word selection | missing on the timeline |
| Seeker forward, larger Shift+→ | as above | missing on the timeline |
| Scroll timeline up ↑ | ↑ moves a line in the transcript | left out: one track, nothing to scroll |
| Scroll timeline down ↓ | as above | left out: as above |
| Zoom in on timeline Ctrl+= | no timeline zoom | **missing** |
| Zoom out Ctrl+- | none | missing |
| Zoom to fit Ctrl+0 | the timeline always fits | missing (fit is the only view) |
| Collapse or expand sidebar Ctrl+Alt+2 | none | missing: with the UI rebuild's layout |
| Collapse or expand timeline Ctrl+Alt+3 | none | missing: as above |
| Collapse both Ctrl+Alt+F | none | missing: as above |
| Go to sidebar Alt+1 (after Tab) | Tab order only | missing: region jumps, with the UI rebuild |
| Go to property panel Alt+2 | Tab order only | missing: as above |
| Go to timeline Alt+3 | Tab order only | missing: as above |
| Go to stage Alt+4 | Tab order only | missing: as above |
| Go to header Alt+5 | Tab order only | missing: as above |
| Go to project name Alt+N | no project name | left out: a project is its video's file |
| Go to upgrade Alt+U | nothing to upgrade | left out: everything is free |
| Go to import media Alt+I | Tab order only | missing: as region jumps |
| Go to export Alt+E | Tab order only | missing: as region jumps |
| Go to aspect ratio Alt+R | Tab order only | missing: as region jumps |
| Go to help Alt+H | Tab order only | missing: as region jumps |
| Select item: Tab, then Enter | Tab to a piece? *unchecked in the code* | missing until checked |
| Unselect item Esc | Esc in the transcript | same |
| Move item left X+← | none | left out: pieces stay in the talk's order |
| Move item right X+→ | none | left out: as above |
| Move item to track above X+↑ | none | left out: one track |
| Move item to track below X+↓ | none | left out: one track |
| Confirm move Enter | Enter puts back cut words or toggles a pause mark | left out: nothing to move |
| Trim from start Z+←/→ | drag a piece's or punch-in's end | missing by keyboard |
| Trim from end C+←/→ | as above | missing by keyboard |
| (none) | ⌘F find in the transcript, ⌘G next, ⇧⌘G back; ⇧⌘⌫ put back; ⌥←/→ by sentence | **only ours**: Clipchamp's personal plans have no transcript editing |

## 3. Personal plans' features (P1: all 32 rows; Free / Microsoft 365 / Clipchamp Premium)

| Clipchamp | Free? | Ours | Verdict |
|---|---|---|---|
| Core editing: trim, crop, combine, fade, speed control | yes | trim and split; the frame dragged in a short; no combine, fade or speed | missing: combine, fade, speed (ranked at the Monday pass) |
| Brand kit (colours, fonts, logos) | 365 | none | left out: not our first user's job |
| Brand kit shared | no plan | none | left out |
| Templates gallery | yes | none | missing: caption looks first (gaps › caption looks) |
| Free stock media | yes | none | left out: licences, and our user films themselves |
| Premium stock | 365 | none | left out: as above |
| Text: basic | yes | captions only | missing: titles (gaps, 1.5) |
| Text: motion titles | yes | none | missing: as above |
| Transitions, filters, effects | yes | a gentle punch-in over each cut | missing: filters and transitions; the punch-in is ours |
| Premium filters | 365 | none | missing, as above |
| Aspect ratios: 16:9, 9:16, 1:1, 4:3, 4:5, 2:3, 21:9 | yes | 16:9 and 9:16 | missing: 1:1 and 4:5 for feeds |
| Capture: webcam, screen or both, 30 min | yes | none | **missing**: recording, gaps › 5 (after 1.4) |
| Capture: live webcam backgrounds | yes | none | missing, with recording |
| AI: text to speech | yes | none | missing: not ranked yet (plan › gaps) |
| AI: transcript, captions, .srt | yes | captions as it listens, 25 languages, subtitles or word by word, burned in or .srt | **better**: on the computer, nothing uploaded, word by word |
| AI: edit by the transcript | **no** (work only) | select words, Delete, Put back | **better**: free at home, where Clipchamp has none |
| AI: auto-compose from footage | yes | none | left out: our user's talk has its own order |
| AI: image background removal | yes | none | missing: not ranked |
| AI: auto cut (pauses) | yes; fillers a work-only preview | every long pause in one click, each shown and kept or undone; "um"s underlined | **better**: reviewed cut by cut, fillers marked at home |
| AI: noise suppression | yes | the clean-voice switch, with its time said first | same |
| Import: local, OneDrive | yes | local files | same for local; OneDrive left out (nothing uploaded) |
| Import: SharePoint | no plan | none | left out |
| Import: Xbox, Google Drive, Dropbox | no plan | none | left out |
| Export: SharePoint, Microsoft 365 player | no plan | none | left out |
| Export: OneDrive | yes | to a file | same (a file the person puts where they like) |
| Export: Google Drive, YouTube, TikTok, Dropbox, LinkedIn | yes | to a file | missing: direct upload to YouTube, not ranked |
| Export: GIF up to 15 s, audio only | yes | video only | missing: audio only (podcasters), GIF |
| Resolutions: 480p, 720p, 1080p | yes | up to 4K, and 1080 × 1920 shorts | same |
| Resolutions: 4K | **365 only** | free | **better**: free, no watermark |
| Backup to OneDrive | yes | the edit saves itself on the computer | same |
| Share projects via OneDrive | yes | none | missing: not ranked |
| Share a watch link via OneDrive | yes | none | left out: nothing uploaded |
