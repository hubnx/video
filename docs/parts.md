# Parts: the next pieces of work, a line each

Each part is about 35 minutes of building, with its proof. The order follows the decision tree in
[plan.md](plan.md) › *Direction from 2026-12-15* (a draft until 2026-12-21, so the order may change) and the debt in
plan.md › *Debt*. A part's brief reads the files it names, the release's design in [design/](design/) and the rival
inventories in [research/inventory/](research/inventory/).

**Tags**
- **light**: proved by `pnpm typecheck` and a unit test (`vitest`) on any system.
- **careful**: touches a person's files, saved projects, permissions or security. Gets a second, line-by-line review before it merges.
- **mac**: needs a real screen, a real video or FFmpeg to prove it, for example screenshots at every size or frames
  compared with a reference. Unit tests alone can't prove it.

A row that starts **Built** is done. Parts in flight (2026-12-20): see the build queue; the parts that raise the project's version (`tracks-markers`, `bin-model`, `titles-model`, `volume-fades`) go one or two at a time, after `tracks-edit-ops` and `transcript-fix-word`.

| Id | What | Proof | Tag |
|---|---|---|---|
| `checks-labels` | **Built** 2026-12-20 (cleanup, word cuts, transcript, recovery, feedback, export, preview and shorts checks pass here). Every check in `app/scripts/check-*.ts` finds buttons, headings and fields by the words in `app/src/words.ts`, never by text typed into the check | A unit test reads the check scripts and fails on a typed string passed as a role's name, a label or a text to find | light |
| `checks-waits` | The checks wait for the state they need, such as a button shown or a time reached, never for a fixed number of milliseconds. One settle time, held in one constant, comes before each verdict | A unit test fails on a bare `setTimeout` or `waitForTimeout` in a check script | light |
| `tracks-model` | **Built** 2026-12-20 (`app/src/shared/project.ts` › `Track`, `TrackClip`, `STEPS[4]`). Project format 5: a timeline of tracks (video, audio, text), each an ordered list of clips with a source in and out and a place on the timeline. A format 4 project opens as one video track whose pieces are today's segments, looking and exporting the same (`app/src/shared/project.ts`, `migrate`) | Round-trip tests: every format 4 test project opens unchanged, and saving and reopening changes nothing | careful |
| `tracks-edit-ops` | Edits on the tracks, written as plain functions: move, ripple delete, ripple trim, roll, slip, slide and split. Each one can be undone through `app/src/edit/history.ts` | Tests check what each edit keeps: the timeline's length, and every other clip's source times | light |
| `tracks-snap` | A moved or trimmed edge snaps to the playhead, other clips' edges and markers within a few pixels at the current zoom | Unit tests at three zoom levels | light |
| `tracks-zoom` | One time-to-pixel mapping for the timeline (fit, in, out, Ctrl or ⌘ with the wheel, a pinch), used both to draw it and to find what a click hit | Unit tests: drawn positions and clicks agree at every zoom | light |
| `tracks-markers` | Markers and an in–out range: add, name, move, jump to the next or previous one; saved in the project | Unit tests; an old project opens with none | light |
| `tracks-jkl` | J, K and L to play backwards, stop and play forwards. Each further press doubles the speed, up to 8×. Keys go through `app/src/key-routing.ts` | Unit tests on the speed's states | light |
| `bin-model` | A project holds many clips: several files opened at once, each with its length and a thumbnail's place, any of them added to the timeline | Unit tests on the project's list and its migration | light |
| `layout-editor` | The full editor's layout: viewer, bin, inspector and tracks, on the shared greys, type sizes and Lucide icons, with the accent #a21caf (#e879f9 in dark) | Screenshots at phone, tablet and desktop widths in both themes pass the clarity check | mac |
| `compositor-tracks` | Preview and export draw every video track, the top one in front, and mix every audio track | The export's frames match the preview's on generated clips | mac |
| `transcript-fix-word` | Correct a misheard word (1.2.2): its text changes, its times stay, and captions and the .srt follow. It can be undone | Unit tests on the transcript and the captions built from it | light |
| `transcript-edges` | **Built** 2026-12-20 (`app/src/edit/timeline.ts` › `canRestoreMark`). The four small transcript edges in plan.md › *Debt*: a double-click toggling twice, Shift-click on a pill, a struck pill putting back a whole piece, a zero-length word's message | One unit test for each | light |
| `open-dropped-only` | **Built** 2026-12-20 (`app/electron/preload-open.ts`). The preload takes the dropped `File`, finds its path itself and sends only that, so only a file the person dropped or chose reaches the main process; `openVideo` and `pathOfDropped` leave the bridge (plan.md › *Debt*) | A test that the bridge exposes no call taking a path; the drop and the chooser still open a video | careful |
| `export-input-format` | **Built** 2026-12-20 (`muxArguments`; the app's FFmpeg refuses a playlist sent as the MP4). FFmpeg reads a file the window wrote with its format named, never guessed: `-f mp4` before the window's picture-only MP4 in `app/electron/export-sound.ts` › `muxArguments` (the original and the clean-voice WAV stay as they are), and the same for any other FFmpeg input made from the window's bytes. Bytes made to look like a playlist then can't make FFmpeg read other files on the disk | Unit tests: the window's input has `-f mp4` right before its `-i`; a list of every FFmpeg call whose input the window wrote, each with its format named | careful |
| `transcript-append` | **Built** in 1.2 (`app/src/transcript-view.ts` › `appendWords`, `app/src/transcript-layout.ts` › `sharedWords`). As each stretch of words arrives, only its own paragraphs are added, instead of drawing the whole transcript again (plan.md › *Debt*) | A test that a stretch arriving late in a two-hour transcript touches only its own paragraphs | light |
| `punch-ins-stable` | Punch-ins alternate by something about each cut that doesn't change when another cut is put back (plan.md › *Debt*) | A test that putting back one cut leaves every other punch-in where it was | light |
| `frame-keys` | Arrow keys move a short's frame; Shift moves it further (design/1.1-shorts.md › *Next*, 3) | Unit tests on the placement, its undo and its limits | light |
| `export-range-audio` | Export choices: only the in–out range, or the sound alone (AAC or WAV) (`app/src/export/presets.ts`, `export-video.ts`) | Unit tests on the encoder's settings built for each choice | light |
| `export-hevc` | **Built** 2026-12-20 ("File type" in the export dialog; 60% of H.264's bitrate). HEVC export where the computer can encode it, using the same check as H.264 (`canEncodeVideo`). Where it can't, the choice isn't shown | Unit tests with the check answering yes and no | light |
| `export-queue` | **Built** 2026-12-20 (the queue and its list; the export dialog shows it when `layout-editor` redraws that dialog). Several exports one after another, each with its progress and a cancel button | Unit tests on the queue's states | light |
| `fcpxml-out` | The timeline written as FCPXML and OpenTimelineIO for other editors | Tests against small reference files of each format | light |
| `titles-model` | Text clips on a text track: the words, font, size, colour, place, in and out; saved in the project | Unit tests; drawing them is `compositor-tracks`' | light |
| `volume-fades` | A clip's volume and its fade in and out, applied when the tracks are mixed | Unit tests on the gain at sample times | light |
| `picture-transform` | Move, scale and rotate a picture about its centre, with the inverse for picking a point in the viewer | Unit tests on corners, order of operations and round trips on wide and tall pictures | light |
| `aspect-crop` | Crop an upright picture to a chosen aspect around a chosen point, sharing the rule with 9:16 shorts | Unit tests on aspect, edge clamps, upright sizes and unchanged short framing | light |
| `clip-speed` | Map elapsed time to source time for one trimmed piece at a constant forward speed, including its new duration | Unit tests at half, normal, double and fractional speed, including the last flick and a long seek | light |
| `property-keyframes` | Set, replace, remove, step between and sample one numeric property’s linear or held keyframes | Unit tests on exact keys, interpolation, replacement, deletion and strict previous and next jumps | light |
| `dip-to-black` | Plan a dip to black at a chosen join, shortening it to fit both pictures without changing the cut | Unit tests on picture strength before, at and after the join, short neighbours and unchanged duration | light |
| `music-ducking` | Plan when background music dips under detected speech after the video’s cuts, including the ramps on either side | Unit tests on deleted speech, joined phrases, short gaps and gain at known times | light |
| `preview-proxy-choice` | Choose a ready preview proxy on request, falling back to a usable original and reporting when neither can play | Unit tests on both preferences, cached completion, progress, failure, cancellation and unrelated jobs | light |
| `rgb-curves` | Turn independent red, green and blue control points into 8-bit lookup tables for picture colour correction | Unit tests on identity, exact knots, interpolation, inverted values and channel independence | light |
| `rgb-histogram` | Count the red, green and blue levels of one picture for a histogram, with a shared vertical scale | Unit tests on exact bins, channel totals, the common peak, empty input and counts beyond 65,535 | light |
| `translated-srt` | Format a second SRT string from supplied translations, keeping the original export’s cue numbers and times | Unit tests compare complete strings after cuts and reject incomplete translations without shifting cues | careful |
