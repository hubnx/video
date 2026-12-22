# Edit by transcript: each rival's controls

Research for release 1.2 (`docs/plan.md` › Releases, row 1.2; build order 9.2), read 2026-12-03. It builds on
[ai-editors.md](../ai-editors.md) (prices, Descript's filler flow, complaints about AI cuts) and doesn't repeat it.
Help centres first. A control no source shows is *unseen*. **(3p)**: seen only in a third-party guide. **(search)**:
seen only in a search engine's summary of the page, because the page refused the fetcher (Riverside's help centre,
HTTP 403). Source keys (D1, R2 …) are listed in §5. Our side is read from the code at commit `1598795`.

## 1. Conclusion

- **What they all do**: highlight words, press Delete or Backspace (or a Delete button), and the video under them is
  cut; ⌘Z undoes it (D1, R1, C1, K1, V1, O2, B1).
- **Most keep the cut words in view, struck through, one click from Restore, with a switch to hide them**: Riverside
  (grey strikethrough, *Show deleted text*), VEED (strikethrough, *Show Deleted*), Resolve (orange strikethrough,
  *Undelete*), CapCut (show or hide deleted text), Opus Clip (*Filter out*) (R2, V1, B1, C1, O1). **Descript is the
  odd one out**: Delete hides the words and leaves a one-character mark (¦) that you right-click to restore. Its
  strikethrough is a second action, *Ignore* (⌘⌫) (D2, D7).
- **Pauses sit in the text**: VEED shows "(( 0.5 s ))" and deletes it like a word; Resolve shows "…" (V1, B1). Ours
  already shows "1.2 s pause" pills.
- **Fixing a misheard word never cuts anything**: Descript's *Correct* (C, ⌥C mode, *Correct All*), Riverside's *Correct*
  and *correct everywhere*, Resolve's *Edit* (D3, R1, R2, B1).
- **What only Descript has**: the full keyboard set (find ⌘F/⌘G, ignore, restore ⇧⌘⌫, correct C, play from cursor ⇧Space,
  speakers @), and cut and paste that moves the video with the text (D1, D4). Riverside moves text too (R1); VEED and
  Resolve can't (V1, B1).
- **No rival's help documents** selecting words with the keyboard (Shift+Arrow), using a screen reader, or how a cut
  sounds, except Descript's microfades of "about five samples" and *Avoid harsh cuts* for fillers (D6, D12).
- **What users complain about**: long files lag, the transcript drifts out of sync, cuts miss the other tracks, AI cuts
  words that mattered, and wrong words have to be fixed by hand (§4).
- **Our 1.2 must have**:
  1. Select words by dragging, Shift-click and Shift+Arrow.
  2. Delete cuts the selected words. A selection in the transcript takes the key before the timeline piece does.
  3. Cut words stay struck through, with a one-click *Put back* and a *Show cut words* switch.
  4. Every cut snaps to the quietest point between words. Our 10 ms fades stay, and the preview plays a second either
     side with Undo in view.
  5. *Correct* changes a word's text without cutting, and the captions show the fix.
  6. ⌘F finds words, and the timeline lights the selection.
  7. Everything works by keyboard and is announced to a screen reader.
  8. It's measured on an hour-long talk.
- **Later**: moving sentences, speaker labels (1.4), turning a selection into a clip (1.3), *Correct all*, acting on
  every search match, replacing a cut with a gap, nudging word edges, muting without cutting. **Left out**:
  Descript's second kind of strike (*Ignore*).

## 2. Control by control

| Control or behaviour | Descript | Riverside | CapCut (desktop) | Kapwing | VEED | Opus Clip (editor) | DaVinci Resolve | hubnx Video today | Verdict for us | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| Select words with the mouse | "Select the text" (no detail) | click and drag across words (search) | a word can be selected; several *unseen* | "highlight" | "Highlight any words" | select text | drag sets In/Out; a click moves the playhead to the word's end (3p) | none: a click plays from the word (transcript-view.ts:47-48) | *missing* → 1.2: drag, and click then Shift-click | D1, R2, C1, K1, V1, O2, B1 |
| Shift-click to extend | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | none | *missing* → 1.2 (every text editor's habit) | — |
| Select with the keyboard | ⌘A selects all; by word *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | click a word, X selects its sentence (3p) | none; only possible "um"s take focus (transcript-view.ts:85) | *better* → 1.2: arrows move word to word, Shift+Arrow extends, ⌥/Ctrl+Shift+Arrow by sentence; no rival documents it | D4, B1 |
| Delete the selection | Delete or Backspace: text and media leave the script | trash button or Backspace (search) | delete the text, the video follows | on-screen Delete or the key | Delete button or Backspace | Delete button; key *unseen* | right-click › Delete; in Timeline mode a "…" gap stays until it's deleted too (3p) | Delete/Backspace deletes the timeline piece under the playhead (clip-view.ts:251-252, timeline-view.ts:232-244) | *missing* → 1.2: with words selected, Delete cuts them as one undo step; otherwise the piece, as now | D1, R1, R2, C1, K1, V1, O2, B1 |
| What a cut word looks like | gone from view; ¦ "edit boundary" where media was cut | grey, struck through | show or hide deleted text; look *unseen* | *unseen* | struck through | hidden by *Filter out*; look before that *unseen* | orange strike-through (3p) | struck through and muted when a cut covers the word's middle (transcript-view.ts:79-81, styles.css:293-296, clip-editor.ts:105-109) | *same* as Riverside, VEED, Resolve | D2, D7, R2, C1, V1, O1, B1 |
| Put one cut back | select the area, right-click › *Restore removed media*, or ⇧⌘⌫ | click the struck words › *Restore*; pauses too | *unseen* | *unseen* | highlight the struck words › *Restore* | *unseen* | *Undelete* (3p) | pauses and cut "um"s: one click toggles (transcript-view.ts:38-46); a deleted piece only by undo | *better* → 1.2: a click on struck words offers *Put back* for that cut alone, as the pauses do; Descript needs a right-click on a one-character mark | D4, D7, R2, V1, B1 |
| Show or hide cut words | n/a (deleted words are hidden) | *Show deleted text* switch (search) | show or hide | *unseen* | *Show Deleted* in settings | *Filter out* menu | *unseen* | always shown | *missing* → 1.2: *Show cut words*, on by default | R2, C1, V1, O1 |
| Undo and redo | ⌘Z, ⇧⌘Z; version history | *unseen* | *unseen* | *unseen* | ⌘Z, ⇧⌘Z or Ctrl+Y | *unseen* | *unseen* | unlimited; ⌘Z, ⇧⌘Z, ⌘Y and buttons (clip-view.ts:233-244, history.ts:27-59, cleanup-panel.ts:24-25) | *same* | D4, V1 |
| Cut, copy, paste, move a sentence | ⌘X then ⌘V moves the media with the text; ⌘C duplicates | cut, copy, paste, duplicate in the ⋯ menu; *Keep only this* | *unseen* | *unseen* | can't: "use the timeline" | rearranged on the timeline (page title only) | can't paste into a source transcript (3p) | none: the edit keeps the clip's order (timeline.ts:16-32) | *later*: needs an ordered edit; VEED and Resolve do without; talks are trimmed far more than reordered | D1, R1, V1, O4, B1 |
| Fix a misheard word without cutting | select, C, type › *Correct* or *Correct All*; ⌥C turns on a mode where any word can be typed into; media unchanged; dotted grey underline while it re-aligns | *Correct*; *correct everywhere* | "manually edit the transcript" (FAQ) | *unseen* | *unseen* | *unseen* | *Edit* (3p) | none: the transcript isn't editable, and there's no word list in the code | *missing* → 1.2: C or double-click, type, Enter; text only, and the captions use it; *Correct all* later | D3, R1, R2, C1, B1 |
| Typing over a selection | correcting needs C; plain typing *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | n/a | 1.2 rule: typing never cuts or makes sound; a letter typed over a selection opens Correct | D3 |
| Search the transcript | ⌘F; ⇧⌘F whole project; ⌘G next, ⇧⌘G previous; whole word, match case | search (R1) | search box | *unseen* | *unseen* | *unseen* | Search, with replace (3p) | none | *missing* → 1.2: ⌘F with next and previous, matches lit | D4, D8, R1, C1, B2 |
| Act on every match | a toolbar applies Delete, Ignore, Copy and more to all results | "no option to bulk delete words" (FAQ, search) | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | none | *later*: cut every match as a reviewable list | D8, R2 |
| Filler words | AI Tools › Remove filler words: a list; delete, delete and keep gap, ignore, keep; *Avoid harsh cuts*; uses credits | AI tools › Remove filler words › Review | one click; lists grouped by pauses, repeats, fillers (search) | *unseen* | *Filler Word Removal*, one pass ("um", "uh", "like") | highlighted; a checklist by type; one click; any left show grey | silence removal doesn't find "um" (3p) | English "um"/"uh" dotted-underlined; one press cuts one; never in *Clean up* (cleanup.ts:35-69, transcript-view.ts:78-87) | *same*; kept until fillers measure 80% (`plan.md` › Risks) | D12, R2, C2, V1, O1, B1 |
| Pauses: how shown and cut | word gaps: right-click › *Edit word gap* (presets, manual); *Shorten word gaps* "more than"/"between" → a target, *Shorten* / *Shorten all* (credits); look *unseen* | a greyed pause, restored by click (search) | *unseen* | Smart Cut (ai-editors.md) | "(( 0.5 s ))" entries, deleted and restored like words; *Delete Silences* slider | slider, 0.5 s default; *Remove Pauses* | "…" in the text; *Remove Silent Portions* (3p) | "1.2 s pause" pill between words; a click cuts it or puts it back; *Clean up* cuts all; Tight / Natural / Relaxed (transcript-view.ts:67-77, cleanup-panel.ts:41-45) | *same*; 1.2: a pause inside a selection is cut with its words | D5, D9, R2, V1, O1, B1 |
| Speaker labels | a name and colour per paragraph; @ assigns; detected automatically | detected, colour-coded | *unseen* | *unseen* | *unseen* | *unseen* | *Speaker Detection* (Studio); double-click a name to rename (3p) | none | *later* → 1.4 (two people) | D10, R1, B1 |
| How a cut sounds | automatic microfades of "about five samples" at clip boundaries; *Avoid harsh cuts* for fillers | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | export: 10 ms fade out and in at every join (export-sound.ts:9-10, 30-32); preview: a jump, no fade (preview/player.ts:37-39); silence cuts keep 0.25 s and never enter a word (shared/cuts.ts:28-56); "um" cuts snap to the quietest 20 ms (edit/cleanup.ts:44-77) | *better* → 1.2: both edges of a word cut snap to the quietest point in the gap beside them, never inside a word | D6, D12 |
| Hearing a cut | ⇧Space plays from the cursor; ⇧⌘Space spot audition | *unseen* | *unseen* | *unseen* | "Changes appear in the preview immediately" | *unseen* | *unseen* | a cut "um" plays a second either side, Undo in view (clip-view.ts:54-58) | *better* → 1.2: the same for every word cut | D4, V1 |
| Captions after a cut | deleted and ignored words aren't in subtitles; ignored can be in an exported transcript | *unseen* | *unseen* | SRT or VTT from the Subtitles Editor (search) | only Auto-subtitle's text can be edited this way | *unseen* | subtitles are separate from the transcript; *Create Subtitles from Audio* (3p) | cut words leave the captions (clip-editor.ts:111-115); SRT times follow the edit (export/srt.ts:26, 39-42) | *same* | D2, K2, V1, B1, B2 |
| Timeline shows transcript cuts | the wordbar shows alignment; cuts on the timeline *unseen* | selected words light the same stretch on the timeline; Delete removes it (search) | "stays synchronized" | *unseen* | *unseen* | drag a segment's ends to trim | Timeline mode edits the timeline; "…" gaps stay (3p) | proposed pauses hatched; a cut becomes a gap with a mark at each join (timeline-view.ts:103-115) | *missing* → 1.2: the selection lit on the timeline | D11, R2, C1, O2, B1 |
| Refine a cut's edges | the wordbar moves a word's start and end | click the cut words › refine the cut on the timeline (search) | *unseen* | *unseen* | *unseen* | drag a segment's ends | *unseen* | none | *later* | D1, R2, O2 |
| Other ways to take words out | *Ignore* (struck, skipped); *Replace with gap* ⇧⌫; *Remove from transcript* (media kept, text hidden) | *Mute* one speaker; *Keep only this* | *unseen* | *unseen* | *unseen* | *Remove Bad Takes* (retakes flagged orange) | *unseen* | none | *later*: replace with gap, keep only this. *Left out*: Ignore, because our cut already stays visible and one click from back; two kinds of strike confuse | D2, D4, R1, O1 |
| Scenes and several clips | S splits a clip, / inserts a scene; script cuts reach only the speaker's track (user, D13) | *+ Add* a scene or chapter | timeline | *unseen* | *unseen* | scenes rearranged on the timeline | Insert, Append, Place on Top from a range (3p) | one clip (edit/timeline.ts:6); S splits (clip-view.ts:249-250) | *left out* of 1.2 (one clip); once tracks come, a word cut cuts every track tied to it | D4, D13, R1, O4, B1 |
| Export | deleted words left out of everything | *Create new edit* from a selection | export settings, TikTok, YouTube | download the transcript | *Export* a selection as a new clip | export | *Create Subclip* from a range (3p) | the whole edit (export-view.ts:183-206) | *same* for the whole; a selection as a clip → 1.3 | D2, R1, C1, K2, V1, B1 |
| Cutting before the transcript is done | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | "Transcription Pending" for new footage (3p) | words arrive in stretches as heard (clip-view.ts:213-216); proposals once done | *better* → 1.2: words already heard can be cut, and a cut survives the words that follow | B1 |
| Keyboard, all of it | the list in D4; S and # only outside Write and Correct modes. ⌘G is *find next* in D4 but *adjust word gap* in D5 (two pages disagree) | "hotkeys and keyboard shortcuts" exist; list *unseen* (R3) | *unseen* | Delete only | Delete/Backspace, ⌘Z, ⇧⌘Z, Space | timeline only: D splits, Backspace deletes, arrows step a frame | X (3p) | Space, S, Delete/Backspace, ⌘Z, ⇧⌘Z, ⌘Y (clip-view.ts:229-253) | 1.2 adds: arrows and Shift+arrows in the transcript, Delete, C, ⌘F / ⌘G, Esc to clear | D4, D5, R3, K1, V1, O3, B1 |
| Screen reader | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | *unseen* | the transcript is a labelled region (transcript-view.ts:27); words are plain text, not focusable; pauses are buttons with titles (:72); a cut isn't announced | *better* → 1.2: words reachable and selectable by keyboard; the selection ("3 words, 1.2 s") and each cut announced | — |
| Long files | "30 minutes or longer" harder to edit (user, search); *Force software video decoding* for playback lag (search) | editor speed on larger files (Capterra, search) | *unseen* | transcript editor "up to 2 hours" (search) | lag past 15–20 minutes (ai-editors.md) | *unseen* | *unseen* | the whole transcript is drawn again at every change (transcript-view.ts:51-94; plan.md:255: "unnoticed at an hour, untested beyond"); each word checks every cut (clip-editor.ts:99-109) | 1.2 must: an hour-long talk with hundreds of cuts, time per cut measured; redraw only changed words | P2, R4, K2 |
| Languages | 25 (ai-editors.md) | *unseen* | *unseen* | *unseen* | only languages that put spaces between words | *unseen* | about 14 (search, B3) | whatever the speech model hears; "um"s in English only (clip-editor.ts:88-92) | *same*; check selection in Chinese and Japanese before promising them | V1, B3 |

## 3. User flows, case by case

Descript and Riverside are the top two: Descript invented the workflow, and Riverside is the closest to our plan
(struck-through cuts, one-click restore). Our column is today's app, before 1.2.

| Case | Descript | Riverside | hubnx Video today |
|---|---|---|---|
| First use | 1. Import; each word is tied to the media. 2. Select text, press Delete: text and media leave the script, ¦ marks the place. 3. To bring it back: select around the mark, right-click › *Restore removed media*. A strikethrough appears only with *Ignore* (⌘⌫) (D1, D2, D7) | 1. Recording › *New edit*; transcript on the left, the cursor follows playback. 2. Highlight words; the timeline lights the same stretch. 3. Trash button or Backspace: words turn grey and struck. 4. Click them › *Restore* (R1, R2) | 1. Open a video; words appear as heard; pauses as pills. 2. *Clean up* cuts every pause. 3. Clicking a word plays from it; no word can be cut |
| Expert, keyboard only | ⌘F find, ⌘G next → selecting by keyboard *unseen* (⌘A all) → Delete, ⌘⌫ ignore, ⇧⌫ replace with gap → ⇧Space play from cursor → ⇧⌘⌫ restore → ⌘Z / ⇧⌘Z (D4) | shortcuts exist; list *unseen* (R3) | Space, S, Delete (the piece at the playhead), ⌘Z; Tab reaches only possible "um"s and pauses |
| Empty transcript | *unseen* (an *Import transcript* page exists, not read) | *unseen* | "Words appear here as they're heard." (words.ts:62); a failed transcript shows its own line with *Send a problem report* (clip-view.ts:218, 223-227) |
| A wrong word | Select → C → type → *Correct* (this one) or *Correct All*; or ⌥C, then type into any word; hold Z and click toggles capitals, X and click cycles punctuation; media unchanged (D3) | Selection toolbar › *Correct*; *correct everywhere* fixes every copy (R1, R2) | Can't be fixed; the captions burn it in |
| A large file (an hour-long talk) | "the longer the video (30 minutes or longer) the more difficult it is to edit it" (user, P2, search) | Capterra reviewer on editor speed with larger files; Riverside: "working on performance optimizations" (R4, search) | Whole transcript redrawn at each change; untested past an hour (plan.md:255) |
| Undo after many edits | ⌘Z step by step; or select any range and *Restore removed media* puts back every cut inside it, in any order (D4, D7) | Any struck stretch put back on its own by a click; *Show deleted text* finds them; undo key *unseen* (R2) | Unlimited undo (history.ts); each pause or "um" put back by a click; a deleted piece only by undo |
| A screen reader | *unseen* | *unseen* | A labelled region; words not focusable; pauses are buttons |

## 4. Users' pains with transcript editing

| Pain | What users say (source, date) | How we remove it |
|---|---|---|
| Long files get slow | Descript: "the longer the video (30 minutes or longer) the more difficult it is to edit it, the more there are transcription issues" (feedback board, date not shown; P2, search). Riverside: editor speed with larger files (Capterra, undated; R4, search). VEED: lag past 15–20 minutes (Dupple, 2026-03, ai-editors.md) | It runs on the computer with no upload. 1.2 redraws only the words that change and is proved on an hour-long talk with hundreds of cuts |
| The transcript drifts out of sync | "about 18 minutes in, the transcript suddenly goes out of sync with the audio." (Premiere's text-based editing, Adobe Community, 2025-02-05; same workflow, outside our seven; P1). Descript keeps a help page for alignment trouble (D14) | Word times come from the engine on the clip's own clock. 1.2's check measures cut edges against reference words on the AMI hour (as `scripts/check-silences.ts` does) and on a variable-frame-rate phone clip |
| Cuts miss the other tracks | "Secondary tracks (e.g., slides) do not receive the same cuts" (Descript feedback, 2026-04-12, 1 vote; D13) | 1.2 has one clip. When tracks come, a word cut cuts every track tied to it |
| Automatic cuts take words that mattered | "many of the words important to the understanding of the lecture were removed" (Descript, Trustpilot, 2026-08-22, 1★; ai-editors.md). Riverside's AI edit "keeps removing important context" (Capterra, undated; R4, search) | Only the person cuts words. Proposals are reviewed one at a time, and cut words stay in view |
| Wrong words to fix | "AI makes mistakes and you need to constantly fix them." (Descript, Trustpilot, 2026-10-29, 2★; ai-editors.md) | *Correct* in two keys; the captions follow |
| Basic editing missing | "Basic features of editing software are either missing or don't work." (Riverside, Trustpilot, 2025-05-01, 1★; R5) | A text editor's usual selection keys, all documented in the app |
| Paying to clean up | "Burned through 800 credits just trying to clean up filler pauses on a short reel" (Descript, Trustpilot, 2026-10-03; ai-editors.md) | Free and local, with no meter |
| A word can't be cut everywhere at once | "there is no option to bulk delete words or delete all similar words" (Riverside FAQ; R2, search) | Later: Find › cut every match, as a list to review |
| What to keep (praise) | "how easy it is to edit episodes by simply highlighting portions of the transcript and deleting" (Riverside, Trustpilot, 2025-02-05, 4★); "I always liked that I could edit the transcript directly to clip ums and awkward spots" (2025-10-16, 5★) (R5) | The core gesture stays as simple: highlight, Delete |

No Hacker News thread on transcript editing turned up in search. G2 and Capterra refuse the fetcher, so their
quotes here come from search summaries.

## 5. Sources

All read 2026-12-03 unless marked. Help pages carry no date unless one is given.

| Key | Source |
|---|---|
| D1 | Descript, [Edit like a doc](https://help.descript.com/getting-started/edit-like-a-doc.md) |
| D2 | Descript, [Delete vs ignore](https://help.descript.com/script-editing/delete-vs-ignore.md) |
| D3 | Descript, [Correct your transcript](https://help.descript.com/script-editing/correct-your-transcript.md) |
| D4 | Descript, [Keyboard shortcuts](https://help.descript.com/descript-tour/keyboard-shortcuts.md) |
| D5 | Descript, [Word gaps](https://help.descript.com/script-editing/word-gaps.md) |
| D6 | Descript, [Automatic microfades](https://help.descript.com/timeline/automatic-microfades.md) |
| D7 | Descript, [Restore removed media](https://help.descript.com/script-editing/restore-removed-media.md) |
| D8 | Descript, [Search in script](https://help.descript.com/script-editing/search-in-script-tool.md) |
| D9 | Descript, [Shorten word gaps](https://help.descript.com/script-editing/shorten-word-gaps.md) |
| D10 | Descript, [Speaker labels](https://help.descript.com/script-editing/speaker-labels.md) |
| D11 | Descript, [Timeline overview](https://help.descript.com/timeline/timeline-overview.md) |
| D12 | Descript, [Filler words](https://help.descript.com/script-editing/filler-words.md) (read 2026-11-17 for ai-editors.md) |
| D13 | Descript feedback, [Editing across multiple synchronized tracks](https://feedback.descript.com/feature-requests/p/editing-across-multiple-synchronized-tracts) (2026-04-12) |
| D14 | Descript, [Troubleshooting transcript alignment issues](https://help.descript.com/hc/en-us/articles/28868974869261-Troubleshooting-transcript-alignment-issues) (title only, search) |
| R1 | Riverside blog, [How to edit video with text](https://riverside.com/blog/how-to-edit-video-with-text) (updated 2025-05-29) |
| R2 | Riverside help, via search summaries only (pages return 403): [Remove a section using the transcript](https://support.riverside.com/hc/en-us/articles/14490205519389), [Restore sections](https://support.riverside.com/hc/en-us/articles/14060102711453), [Remove individual silences](https://support.riverside.com/hc/en-us/articles/12245776523677), [Adjust and refine cuts](https://support.riverside.com/hc/en-us/articles/15009098062493), [Bulk delete words?](https://support.riverside.com/hc/en-us/articles/28915302274717-Can-I-bulk-delete-words-from-the-transcript) |
| R3 | Riverside help, [Riverside editor: Overview](https://support.riverside.fm/hc/en-us/articles/16673658517277-Riverside-editor-Overview) (search) |
| R4 | Capterra, [Riverside reviews](https://www.capterra.com/p/10004414/Riverside/reviews/?page=2) (search summary; dates not shown) |
| R5 | Trustpilot, [riverside.fm](https://www.trustpilot.com/review/riverside.fm?search=transcript) (4.0, 583 reviews) |
| C1 | CapCut, [How to edit videos with text](https://www.capcut.com/resource/edit-video-with-text) (2025-06-17) |
| C2 | CapCut, [Filler word removal](https://www.capcut.com/create/filler-word-removal-for-video) and [Filler words tool](https://www.capcut.com/tools/filler-words) (search) |
| K1 | Kapwing help, [How to use Trim with Transcript](https://www.kapwing.com/help/how-to-use-trim-with-transcript/) (2025-06-04) |
| K2 | Kapwing, [Transcript editor](https://www.kapwing.com/tools/transcription/editor) (search) |
| V1 | VEED help, [How to use our Edit by Script tool](https://support.veed.io/en/articles/11137955-how-to-use-our-edit-by-script-tool) (2026-08-21) |
| O1 | Opus Clip help, [Speech cleanup](https://help.opus.pro/docs/article/speech-cleanup.md) |
| O2 | Opus Clip help, [Trim and extend the video](https://help.opus.pro/docs/article/trim-extend-the-video.md) |
| O3 | Opus Clip help, [Keyboard editing shortcuts](https://help.opus.pro/docs/article/keyboard-precise-editing.md) |
| O4 | Opus Clip help index, [llms.txt](https://help.opus.pro/llms.txt) ("Rearrange Scenes in the Timeline", title only) |
| B1 | BlitzCut, [DaVinci Resolve text-based editing](https://blitzcutai.com/blog/davinci-resolve-text-based-editing) (2026-08-21, updated 2026-11-17; a competitor; follows the Resolve 21 manual, ch. 47; says all of it needs Resolve Studio) (3p) |
| B2 | ELEMENTS, [Resolve's speech to text and text-based editing](https://elements.tv/blog/automatic-transcription-with-davinci-resolves-speech-to-text-function-and-text-based-video-editing/) (2024-02-05; Resolve 18.5) (3p) |
| B3 | Resolve 18.6 manual, [mirror](https://www.steakunderwater.com/VFXPedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part709.htm) (search; 404 when fetched) |
| P1 | Adobe Community, [Text-based editing transcript drifts out of sync](https://community.adobe.com/questions-729/text-based-editing-transcript-drifts-out-of-sync-1416609) (2025-02-05) |
| P2 | Descript feedback, [Please test on slower internet connections / bring back local files](https://feedback.descript.com/feature-requests/p/please-test-on-slower-internet-connections-bring-back-local-files) (search; 404 when fetched) |

**Not verified**:
- **Riverside**: its help centre refuses the fetcher, so its rows come from search summaries and its blog. Its shortcut
  list is unseen.
- **DaVinci Resolve**: its rows come from third-party guides. Blackmagic's own manual wasn't read, and the guides
  disagree on whether the free edition has text-based editing; BlitzCut says Studio only.
- **Descript**: how a word gap looks in the script, and how script cuts show on the timeline.
- **Kapwing**: how a cut looks, restore, and undo.
- **Opus Clip**: whether a key deletes words.
- **CapCut**: whether transcript editing is free or Pro.
- **Screen readers**: no rival documents support.
