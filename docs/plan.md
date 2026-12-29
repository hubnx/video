# Plan: hubnx Video

What hubnx Video promises, what each release has, how it's built, and what was measured before anything was promised. The
research behind every choice: [research/](research/); each release's design, decided before it's built:
[design/](design/); the next parts to build: [parts.md](parts.md).

## Who it's for

hubnx Video is a free, open-source video editor for Mac, Windows and Linux, as easy as CapCut. Every export is free (4K, no
watermark, no account), it's private, and its AI runs on the person's own computer or their own online account.

- **The first user:** people who talk to a camera on a computer: YouTubers, tutorial and course makers, podcasters who
  film. The features they pay for are the ones a model on the computer can do free, and they already edit where local
  models and big files fit.
- **Their four jobs:** captions; cutting silences and filler words; a clean voice; 9:16 shorts from the same recording,
  with the speaker kept in frame.

## Direction from 2026-12-15: a full video editor

A full editor was the aim from the start ("as easy as CapCut"); the releases so far were narrow on purpose. What changes
and what doesn't:

- **The aim**: the editor a person reaches for whatever the video, with every major tool the leaders have, free and on
  the computer. The clean-up for people who talk to a camera stays, as one toolset and what we lead with until the tree
  says otherwise (as song-making stays one of Music's tools). The promise below (every export free, no watermark, no
  account, nothing uploaded) holds unchanged.
- **Research before building**: every control of Premiere Pro, DaVinci Resolve, Final Cut Pro, CapCut and Kdenlive against
  ours, and their users' pains ([inventory/](research/inventory/)).
- **The decision tree** (2026-12-21). All five inventories are in
  ([CapCut](research/inventory/capcut.md), [Premiere Pro](research/inventory/premiere.md),
  [DaVinci Resolve](research/inventory/resolve.md), [Kdenlive](research/inventory/kdenlive.md),
  [Final Cut Pro](research/inventory/final-cut-pro.md)), and the four full editors name the same five gaps in the same
  order. Where we lead already: editing by words, captions as the video opens in 25 languages on any computer, pauses and
  "um"s, a Short that follows the speaker, voice clean-up, all free; Resolve keeps every speech tool in Studio ($295),
  Final Cut's AI tools need Apple silicon, an Apple Account and a monthly allowance, Premiere and CapCut charge. The
  branches, in the order a person feels them:
  1. **The editor's core**: tracks (video, audio, text) with moving, trimming (ripple, roll, slip, slide), snapping, zoom,
     markers, ranges and J-K-L; many clips in a bin. Every rival has it and every branch below sits on it, so it goes
     first, with the UI overhaul's layout. Final Cut's gap-closing primary storyline is the model
     for keeping one-track editing as easy as today's.
  2. **On the picture**: titles and lower thirds with templates, caption styling with them (plan 1.3); transform, crop,
     speed and keyframes; transitions and a small effects set (1.8); background removal and masks (1.7).
  3. **Sound beyond one voice**: volume and fades, music, ducking, voice-over recording; deeper work hands off to Music
     through `hubnx/audio-parts`.
  4. **In and out**: export choices (HEVC, ProRes, a range, audio only, a queue), more files in (pictures, audio, proxies),
     moving a project from another editor (FCPXML, OpenTimelineIO); and **posting a finished video (G21)**, ranked
     below.
  5. **Colour**: automatic colour, wheels, curves, LUTs and scopes; a full grading suite is not ranked.
  6. **Our lead, kept moving** beside the branches: 1.2.2 (correct a misheard word), 1.3 (the timeline plays every track), 1.5 (long video to short clips),
     1.4 (two people in a short), 1.6 (translated captions).

  **G21, posting straight to YouTube, TikTok and Instagram** (each platform's own pages, read 2026-12-19): in
  branch 4, after the export choices, at the earliest beside the export screen's
  rebuild. **YouTube first**: since 2026-11-02 an unverified app's uploads are no longer held private; each upload uses
  1 of the app's 100 a day, shared by everyone using it, with more on request; Google's verification (a video of the
  sign-in) lifts its 100-new-user cap. **TikTok second, as a draft** sent to the person's TikTok inbox to finish there
  (one permission approved, no audit named; 5 unposted drafts a day); posting straight to a profile waits for TikTok's
  audit, before which every post is private and 5 people a day may post. **Instagram last**: business and creator
  accounts only, Meta's App Review and Business Verification, and a file sent from the computer only through Facebook
  Login for Business (its other route fetches the video from a public web address, which would need a server of ours,
  so it's ruled out). None charges for its API. The promise becomes: nothing leaves the computer unless the person posts
  it, and then it goes straight to the platform they chose, signed in with their own account. Before building, check
  whether TikTok's and Meta's sign-in work from a desktop app without a server keeping a secret. Nothing public promises
  posting before it's built.
- **Beside hubnx Music**: an audio-only file (a podcast, a song, a voice) is Music's; a video's soundtrack is ours as far
  as a video needs, and deeper audio work hands off to Music. The parts both need (voice clean-up, speech to text, editing
  by transcript, stems) are built once and shared through a public `hubnx/audio-parts` repo (TypeScript, no UI), pinned by
  commit, made when the second app first needs a part.

## The promise (the rules every release keeps)

| Rule | What it means in the app | Why |
|---|---|---|
| Free for real | 4K, 60 fps, every format, no watermark, no account. **Nothing free today ever becomes paid.** Paid credits, if they come, only for clips generated online; never for export or AI that runs on the computer | 755 of 2,554 low App Store reviews are about paywalls; 207 about features made worse or paid after an update (G14) |
| Private | Works fully offline. Nothing leaves the computer unless the user picks an online model, and the app says so at that moment. The only report is an opt-in check-in that shows what it sends. "No account, nothing uploaded" is said at first run and on the download page | CapCut's terms license users' videos to ByteDance; Clipchamp needs the internet and OneDrive (G7); Meta Edits is Meta's |
| AI as tools | Every AI step is a tool the user starts, sees and can undo. Proposed cuts are shown before they apply. Nothing generated is pushed | 292 low reviews complain about AI; Captions' auto-cut "cut words instead" (G1, G15) |
| Never lose work | Autosave that can't corrupt a project: saved whole about a second after each edit, flushed to disk and renamed into place, the last save kept; releases tested on a 60-minute 4K project | Crashes are the second-biggest complaint (618), lost projects 70 (G9) |
| Starts first time | One signed installer per system; no Python, Docker or setup steps; AI models download inside the app, their size shown first | Kdenlive's captions need Python and 3.4 GB of add-ons; OpenShot 4.0 didn't start on macOS (G3) |

## How it compares

Detail and sources: [research/easy-editors.md](research/easy-editors.md),
[research/free-and-open-editors.md](research/free-and-open-editors.md),
[research/ai-editors.md](research/ai-editors.md).

| | **Ours** | CapCut | Meta Edits | Clipchamp | iMovie | Resolve (free) | Shotcut | Kdenlive | Descript |
|---|---|---|---|---|---|---|---|---|---|
| 4K export, no watermark | **Free** | Pro ($19.99/mo) | Free (Mac) | Paid | Free (Mac, 30 fps) | Free (to UHD 60) | Free | Free | Plans from $16/mo |
| Captions from speech | **Free, on the computer** | Pro | Free, unlimited | Free, Microsoft's cloud | None | Studio ($295) | Free, on the computer | Add-on: Python + 3.4 GB | Paid, metered by minutes |
| Silences and "um"s cut, checked first | **Free** | Pro (*unverified*) | Not stated (Instagram's *First Draft* trims silences in Reels; in the Mac app *unverified*) | Not found | None | Not found | None ("out of scope") | None (asked since 2019) | Paid (credits) |
| Voice clean-up | **Free** | Pro | Not stated | Free | Free | Studio | Free (RNNoise) | Effects (*unverified*) | Paid (AI credits) |
| 9:16 that follows the speaker | **Free (week 2)** | Paid (*unverified*) | Vertical format; following not stated | None | None | Studio | A filter, by hand | None | — |
| Offline, no account | **Yes** | Account needed | Instagram sign-in required | Internet and Microsoft account | Yes | Sign-up form | Yes | Yes | Account |
| Mac, Windows, Linux | **All three, Intel Macs too** | Mac, Windows | Macs with Apple chips only (M1 or later); phones | Windows, web | Mac | All three | All three | All three | Mac, Windows |
| Easy for a CapCut user | **The goal: minutes to first export** | Yes | Yes (*unverified* on Mac) | Yes | Yes | Hard | Harder | Harder | Yes |
| AI models to choose, local and online | **Yes** | No | No; MCP for AI agents | No | No | No | No | No | Online only |

## What each release has

Each release goes out to everyone and updates itself.

| Release | What the user gets | Gap |
|---|---|---|
| **1 (released 2026-11-25)** | Drop in a video. The transcript and captions appear (a few good styles, word by word; names fixed in a word list; SRT out). Silences and "um"s proposed on the transcript and the timeline: accept all in one click, undo any one in one click, never mid-word (fillers are named in the app and posts only once measured at 80%+, below). Trim and split while captions are still being made, then delete, unlimited undo. Export 720p, 1080p or 4K, captions burned in or as a file, with a *YouTube* preset. Voice clean-up as one switch if it fits (a 10 MiB model), with even loudness (FFmpeg's loudnorm, to YouTube's level) | G1, G2, G5, G16 |
| **1.1 (released 2026-11-29)** ([design](design/1.1-shorts.md)) | **9:16 shorts:** reframe a landscape recording with the speaker kept in frame (face tracking on the computer), caption styles for shorts, a *Shorts / TikTok / Reels* export preset. **Smooth jump cuts** (G17, decided 2026-11-24): a switch in the clean-up panel, off by default; a gentle punch-in (about 108%), alternating at silence cuts where a face is in frame, from 1.1's face tracking, each zoom a block on the timeline to adjust or remove (Opus Clip sells it as Pro's *Auto Zoom*) | G4, G17 |
| 1.1.1 ([design](design/1.1-shorts.md) › Next) | The short's frame placed by hand, piece by piece; the speaker found as a person where no face is (small on a stage, turned away) | G4 |
| **1.2 (released 2026-12-03)** ([design](design/1.2-edit-by-transcript.md)) | **Edit by transcript**: select words in the transcript and delete them to cut the video; the cut shows struck through, with its own restore, as the pause cuts do; copy, paste and move a sentence if the brief keeps them. Descript's core, in every AI rival (research/ai-editors.md #4), promised in our own first-release list and not built. Once a pause is put back, the clean-up row says what's still cut ("Cut 6 of 7 · 8.0 s shorter" beside *Cut the rest*), not "Clean up: 7 silences · 9.7 s shorter", which reads as if every pause came back (seen filming the pauses Short, 2026-12-01) | Ranked 1 |
| **1.2.1 (released 2026-12-07: a production incident)** | **Two fixes.** (1) **Every export's sound was stamped out of step** since release 1: loudnorm, fed the joined pieces, stamps its output unevenly (118 packets one sample apart in the first seconds, then a 2.4 s jump), and a player that follows timestamps, as YouTube does, plays glitches (heard in one of our own videos). The sound is stamped again by its samples after loudnorm (`electron/export-sound.ts`); the export and fresh-install checks now fail on any uneven packet (`scripts/sync-clip.ts` › `unevenSoundPackets`). (2) A cut made in the transcript plays a second either side of itself and stops; in 1.2.0 it played on to the clip's end (the jump over the cut left the clock stopped for a moment, and the listener meant to stop it took that for a pause). The stop now lives in the player's own tick (`src/preview/player.ts` › `playStretch`, `tests/player.test.ts`, a step in `check-word-cuts.ts`). Found 2026-12-03 by the film run, the night 1.2.0 shipped | — |
| **1.2.2 (released 2026-12-22)** ([notes](../release-notes/1.2.2.md)) | A smaller file type (HEVC) where the computer's encoder has it; J, K and L; an edit of a video with no sound is saved, and one a full disk refused is saved on quitting; an export replaces only the file that was agreed to; no spelling dictionary is fetched. **Correct a misheard word** without cutting it, the captions and .srt following (moved out of 1.2 by gate 1's review, 2026-12-03: [design](design/1.2-edit-by-transcript.md)). Its design weighs *replace every match*, for a name misheard all through a talk: FilmCraft opened find and replace across captions on 12-15 (#6487); CapCut and Descript find without replacing | Ranked 1 |
| **Phone 1.0 (due by 2026-12-31)** ([design](design/phone-1.0.md)) | **hubnx Video on iPhone, iPad and Android**, before 1.3: one video cut, its pauses taken out in one press, made upright or square, saved in up to 4K with no watermark and no account | G12 |
| **UI overhaul** | **First step: the checks read every label from `app/src/words.ts`, the app's one English text file** (check-package, check-preview, check-cleanup, check-transcript, screens and the rest that type one), with a test that refuses a typed label: the rebuild renames buttons, and a check looking for an old name fails a good build. The same test refuses a fixed wait between an action and the reading that decides a verdict (2026-12-18: half a second after a click, check-transcript read the picture before its caption was drawn under background priority; it and check-cleanup now wait for what the app shows). **Layout, decided 2026-12-17:** the left holds what goes into the video (clips, the transcript, titles), the picture is in the middle, the settings of whatever is selected sit at the right, and the tracks run across the bottom. CapCut and DaVinci Resolve both put those settings at the right (Kdenlive at the left), so that's where someone used to either will look. hubnx Photo keeps a tool's settings at the left, beside its tools: a difference on purpose. If a list of named history steps is built, it's a tab at the right, as in Photo; a track's row takes Photo's parts and words (on or off, name, kind, lock, level), its height set with the timeline. **Its greys, type sizes and icons are the set every hubnx product shares** (agreed 2026-12-17: pure greys, sizes 12 to 48 with 13 for a dense tool, Lucide icons, whose licences go on the licenses page); Video keeps its own accent (`#a21caf`, `#e879f9` in dark) and red. **One design system, every screen rebuilt on it**: decided from how the rivals' screens are made and what their users say of them, then built screen by screen with the old styles deleted in the same change. **Every published picture of a changed screen is re-shot in the same release** (the site's and the README's) | — |
| 1.5 (was 1.3; swapped 2026-12-21) | **Long video → short clips**: the moments worth a short, found and ranked from the transcript on the computer (a reason for each, never a "virality %"), each opened as a 9:16 short; the user's own online key for better picks | Ranked 2 |
| 1.4 (was 1.1.2, decided 2026-11-30) | **Two people in a short**: the one speaking followed, or both in a top-and-bottom split, chosen by its brief. | G18 |
| 1.3 (was 1.5; swapped 2026-12-21: the editor's core first, the 12-15 direction and the biggest gap against every rival; design: [1.3-tracks-play](design/1.3-tracks-play.md)) | **First, in January: one title style over the video and one song of the user's own under the voice** (decided 2026-12-29), the two things a finished video needs that no part of 1.2 gives. **Then the timeline plays, with its tracks:** moved pieces and gaps play and export, then pictures, clips and text over the video; lower thirds and title templates | G13 |
| 1.6 | **Captions translated** into other languages on the computer, burned in or as a second .srt (research/ai-editors.md #7; dubbing stays online, 1.9) | Ranked 5 |
| 1.7 | Voice clean-up (if not in 1); **background removal** behind a person | — |
| 1.8 | **Voice-over, a separate microphone and transitions** ([1.3-sound](design/1.3-sound.md) › parts 5 to 9, [1.3-look](design/1.3-look.md) › 6); the user's own music, with volume, fades and ducking under the voice, moved into 1.3 (2026-12-22) | — |
| 1.9 | **Online models:** connect OpenRouter (sign in, no key to paste): its video service lists 35 models, among them Veo 3.1, Kling 3.0, Seedance, Hailuo, Wan and Runway (`/api/v1/videos/models`, checked 2026-11-17). A fal key adds Kling 4.0, LTX-2.5, Luma, background removal and upscaling; Deepgram or ElevenLabs keys add online captions. Generate a clip from text or a picture into the timeline. The cost is shown before each run. The list is checked again when 1.5 is built: Sora's and Veo's API closures show it moves fast | G10 |

If days run short, transitions and music go first, before anything above them. **Later,
each its own brief:** fast export after cuts (re-encode only around the cuts, so a 30-minute talk exports in seconds; G8),
driving the app from AI agents (G11; Meta Edits, Shotcut and FilmCraft have it or plan it).

### The major gaps, ranked

As many major features as the top rivals have, each tested: **a major feature they have and we lack comes before
polishing one we have**. This order comes from our studies (`research/ai-editors.md` › *What people pay for*,
`research/easy-editors.md`, the needs below); the control-by-control inventory (`research/inventory/`) re-ranks it.

| # | Major feature we lack | Who has it | Why this place | Release |
|---|---|---|---|---|
| 1 | Edit by transcript | Descript's core, and "free inside every tool" (ai-editors #4) | Our users' whole job is a talk; our transcript and cut engine are built; our first-release list promised it | 1.2 |
| 2 | Long video → short clips | OpusClip's whole product; the most-wanted AI feature in Adobe's survey (ai-editors #2) | Shorts are our launch feature; ranked from the transcript on the computer | 1.5 |
| 3 | Filler words cut | Pro or metered in VEED, Submagic, Descript, CapCut (ai-editors #3); **free in FilmCraft's nightly since 2026-12-11** (its Transcript tab's *Remove filler words* and *Remove Pauses*, #5614) | Held since release 1 until the filler check reaches 80% (day 1); 1.2's brief measures again. Now the gap an open rival closed, so it is measured again before 1.3's build starts. **Found 2026-12-14 in a film of ours**: the demo talk's "So, um, the first…" had its "um" (from 6.85 s) cut from 7.03 to 7.47 s, so its first 0.18 s stayed and the app itself heard "um" in the result: the start edge's 80 ms margin after the quietest point (`edit/cleanup.ts` › `fillerCuts`) can leave an um's onset where it follows a word closely. The re-measure checks the start edge on one-person speech (a cut word's edge has the same fault: `docs/parts.md` › `cut-edge-touching`) | with 1.2.2 or 1.3, whichever it passes in |
| 4 | Two people in a short | OpusClip and others (their own pages, 2026-11-30; G18) | Podcasters who film; our real two-person clip | 1.4 |
| 5 | Recording: camera, screen and voice, with a prompter | Descript's and Riverside's core (inventory, 2026-12-11: Descript's recorder bar and *Record into script*); FilmCraft's prompter is an open pull request (#5281) | The inventories put it with titles at the top of what people who talk to a camera lack; sized at about 4 days ([design/record.md](design/record.md)) | after 1.4 (its number set then) |
| 6 | Tracks and titles over the video | Every general editor (CapCut, Clipchamp, Resolve, Kapwing, VEED, Descript) | Lower thirds are Shotcut's forum's most-wanted (G13) | 1.3 |
| 7 | Captions translated | The priciest meter everywhere (ai-editors #7) | Our captions already know 25 languages | 1.6 |
| 8 | Background removal | Pro at CapCut, credits at Descript (ai-editors #9) | Local with a GPU; Mac speed unmeasured | 1.7 |
| 9 | Music and transitions | CapCut, Clipchamp and the general editors | Cheap; Songbrew for music | 1.8 |
| 10 | Online models, generated b-roll | Descript, OpusClip, Premiere (ai-editors #11) | Through the switcher, the user's key | 1.9 |

Ranked by the CapCut and Descript inventories (2026-12-14): recording took 5 above. Not ranked yet: text-to-speech, **a voice-over and a misspoken word fixed in the person's own voice** (Descript sells it, as Overdub
and Regenerate; only ever the person's own voice, recorded live and never uploaded, never anyone else's), eye contact, a
web version.

### The needs, numbered

What people lack or complain about in the editors they use, from the studies in [research/](research/); the numbers are
used all through these documents.

| # | The need | Where it stands |
|---|---|---|
| G1 | Silences and filler words cut automatically, free, and checked before they apply | Silences since release 1; fillers proposed one by one until a release finds 80% of them (*Risks*) |
| G2 | Captions that are free, accurate, easy to fix, in many languages | Release 1; a misheard word corrected in 1.2.2 |
| G3 | Installs and starts first time, on every computer | Every release, by a scripted fresh install |
| G4 | 9:16 from a landscape recording | 1.1 |
| G5 | Free 4K, no watermark, no sign-up | Release 1 |
| G6 | Phone footage plays everywhere, Linux too | Release 1 |
| G7 | Private: no account, no upload, no analytics | Release 1 |
| G8 | Fast export after cuts | Later |
| G9 | Stays stable on long projects, never loses work | Release 1, and checked in every release |
| G10 | One switcher for local and online models | 1.9 |
| G11 | Driven by AI agents | Later |
| G12 | A phone app | Its 1.0 by the end of December 2026 ([design/phone-1.0.md](design/phone-1.0.md)) |
| G13 | Lower thirds and title templates | 1.3 |
| G14 | No subscription, no credits, nothing free today made paid later | Always (*The promise*) |
| G15 | AI as tools the person turns on, not generated filler | Always (*The promise*) |
| G16 | Easy: the top praise in every app | Always: minutes from first launch to first export |
| G17 | Jump cuts left after cutting silences | 1.1, *Smooth jump cuts* |
| G18 | Two people in a short: the one speaking, or both | 1.4 |
| G19 | A speaker who moves a lot, in the 9:16 crop | Tested before the next change to shorts |
| G20 | Voice clean-up on uneven noise: street, traffic, a door, a keyboard | Measured before it's promised |
| G21 | Posting a finished video straight to YouTube, TikTok or Instagram | After the export choices (*Direction*, branch 4) |
| G22 | A line said again after a slip: the repeated take found, the last one kept | Later |

## How the user goes from download to first video

1. Download from `video.hubnx.com` (Mac: Apple chip or Intel; Windows; Linux) and open it.
2. *Drop a video here.* The video plays at once; "Making captions… about N minutes" shows real
   progress, N being the time measured for a 20-minute video on an 8 GB computer, not a guess. The
   user can already trim and split meanwhile, so the minutes to first export don't wait on the
   model. The first time, the app downloads the speech model and says its size first (about 670 MB: app/electron/models.ts pins its files).
3. The transcript sits beside the video, captions on it. *Clean up: 23 silences, 9 "um"s* is one
   button; each proposed cut is marked on the transcript and the timeline, ready to keep or undo.
4. *Export* → size (4K is the default when the video is 4K) → *Save*. The file opens in the
   folder when it's done.

The number we watch: minutes from first launch to first export.

## The AI and the model switcher

Detail: [research/models-and-online.md](research/models-and-online.md).

- **What the user sees:** *Where AI runs: on this computer (free) or online (your account)*. The app
  picks the best model the computer can run; model names and licences sit under *Details*. Each
  model downloads the first time its feature is used, its size shown first.
- **On the computer (no Python for users):** whisper.cpp and sherpa-onnx for speech (Parakeet v3
  for European languages, Whisper large-v3-turbo for the rest, a smaller Whisper on 8 GB laptops);
  Silero and FFmpeg for silences; fillers from the transcript's words; DPDFNet for voice clean-up;
  face tracking for 9:16; RobustVideoMatting and MODNet for background removal. All licensed for an
  AGPL app to download and run.
- **Left out on purpose:** non-commercial models (CrisperWhisper, NLLB-200, RMBG-2.0, F5-TTS,
  XTTS-v2, MatAnyone), because many creators earn from their videos; region-locked ones (HunyuanVideo
  1.5, MiniMax-H3's weights). No face-swapping and no copying other people's voices.
- **Bring your own model** (decided 2026-11-18): no AI we host, no free AI credits or trial, no
  Claude sign-in. Online AI stays off until the person connects an account; AI on the computer runs
  only when they start a tool.
- **Online, on the user's own account:** OpenRouter first (one click, OAuth sign-in), then fal,
  Deepgram and ElevenLabs, each through a guided key screen that links straight to that provider's
  key page. Models are picked from a list with our pick marked, never typed, the way Hub Nexus Write's
  switcher works, so the apps behave alike. The key lives in the operating system's keychain and goes
  only to the provider, never to us. Generating video on the computer only works on NVIDIA cards with
  24 GB, so everyone else generates online. Sora's API closed on 2026-09-24 and Veo left the Gemini
  API on 2026-10-22; both are checked again when 1.5 is built.
- **A language model, when one is needed** (*best moments*, once it has its brief): the same list as
  Write's. Models already on the computer are found by themselves (Ollama, LM Studio), then
  OpenRouter, then a guided key for OpenAI, Anthropic or Google. Claude means the person's API key or
  OpenRouter, because Anthropic doesn't allow "Sign in with Claude" in other companies' apps, and
  "Sign in with ChatGPT" is a waitlist for partners (both checked 2026-11-18).

## How it's built

Detail and the options weighed: [research/engine-stack.md](research/engine-stack.md).

| Part | Choice | Why |
|---|---|---|
| App | Electron, Vite and plain TypeScript, copied from Songbrew (packaging, signing, notarizing, updates, its process runner) | One Chromium on all three systems; Songbrew already ships it. Tauri would mean WebKit, whose video support varies |
| Preview | Mediabunny (MPL-2.0) and WebCodecs, our own WebGL2 drawing, timed by the sound | Exact frames by time, so phone video with a varying frame rate stays in sync |
| Export | WebCodecs on the computer's own encoder; FFmpeg for the sound and the final file | The operating system's encoders keep the patent exposure small |
| FFmpeg | A separate program, a GPLv3 build with x264, no x265 or "nonfree" parts; its source published beside each download | Compatible with AGPL-3.0 |
| Files that won't play | An edit copy made by FFmpeg (also for HDR) | Every phone and camera file opens |
| Timeline, undo, saving | Our own; undo through Immer; projects as plain files on the computer; an atomic autosave about a second after each edit (it gives what a recovery journal would, with no second file to replay: decided 2026-11-21) | No suitable library; never lose work |
| AI engines | whisper.cpp, sherpa-onnx, ONNX Runtime, as separate programs or add-ons | No Python; GPU where the computer has one |

**Not built on:** FilmCraft's engine (alpha, 420 open bugs, launch crashes on Windows and older
Macs; looked at again at its beta) or OpenCut's (archived; we borrow a few files under MIT, with its
notice). **Patents:** H.264 is free for the first 100,000 units a year; AAC's pool lists no free
tier. Using the systems' own encoders keeps the exposure small, as Shotcut, Kdenlive, OBS and
HandBrake do. Revisit before 100,000 downloads a year, or before any revenue.

## Build order

Each step ends with its proof. Tests run on an Intel Mac and on GitHub's free Mac, Windows and Linux machines; one that
needs an NVIDIA card runs on Google Colab (Linux only).

**Checks never take the screen.** The app runs hidden or behind, and a watcher
samples the frontmost app all through each check (an NSWorkspace activation observer, or polling a
few times a second) and fails on any change, without naming ours. Comparing only before and after
misses an app that comes to the front and quits, as Squirrel's relaunch can. Not naming ours means a
rename can't make it pass silently: another app's update checks "passed" measuring nothing once its name changed (2026-11-20),
and this app was `video` before *hubnx Video*. Where a check must find our process, the name comes
from the packaging's own constants (product name, `com.hubnx.video`), pinned by a test, and finding
no matching process fails the check. Squirrel's relaunch after an update comes to the front, so the
update check relaunches with `open -g -j`.

| Day | Step | Proof |
|---|---|---|
| 1 | Shell from Songbrew, every word shown kept in one table from the start (as Songbrew's `words.ts`), so translating later is one file; FFmpeg fetched with pinned checksums; probe of 4K encode and decode on all three systems. **Filler check**, on free-licensed talking-head clips with every "um" marked by hand, three detectors: (a) each speech model as it is; (b) Whisper given a prompt full of "um"s, a known trick for keeping them; (c) speech with no word: stretches where the voice detector hears speech but the transcript has none, proposed as *possible "um"* | The package opens on all three without taking the screen, the watcher failing if it finds no process; FFmpeg runs inside it; the probe and the share of marked "um"s each detector and the best combination find saved in `local/` and written in *Risks* |
| 2 | Import (rotation, varying frame rate, colour, sound), background jobs, edit copies, thumbnails, waveforms. Where the computer can't decode a video (HEVC with no hardware decoder: GitHub's Windows and Linux, day 1's probe), captions start from the sound at once while *Preparing your video for smooth playback… about N min* shows real progress | Each generated test clip's facts match how it was made; proxies have the right frame count; the edit-copy time of a 10-minute 4K HEVC clip measured on GitHub's Windows and Linux and this Intel Mac, for that N |
| 3 | Preview: one video and its sound, seeking, the sound clock | Random seeks land on the exact frame; a flash and a beep stay within one frame |
| 4 | Transcript and captions through the switcher: model download, word times, the transcript panel, caption styles, SRT out. The preparing screen as gate 2 asked (2026-11-21): one line on top with one progress bar and the real time left, the transcript filling in beside it as the main thing to look at, each job's detail behind *Details*, and a failed job's own plain sentence with *Send a problem report* | Captions of a known script score under a set word-error rate; word times within a set margin |
| 5 | Cleanup: silences proposed (quiet by loudness and Silero together, 0.25 s kept each side) and accepted with one press, each cut still shown on the transcript and timeline with its own restore; a *Tight / Natural / Relaxed* choice (0.15, 0.25, 0.4 s) if cheap, else 1.1; crossfades at every cut; possible "um"s in English only, lightly underlined, one press cutting one at the strict boundary then playing a second either side with Undo in view, never in "accept all" (gate on day 1's numbers, 2026-11-21); trim, split, delete; undo. The screen shows at a glance what a menu dialog can't: the cuts already proposed when the video lands, marked on the transcript, each kept or undone on its own | No cut inside a word; undo after any edit sequence restores the project exactly; gate 3 compares our flow click by click with FilmCraft's *Remove Silence…* and Meta Edits' |
| 6 | Project file and autosave; voice clean-up switch and even loudness if it fits. The site drafted | A forced quit mid-edit, then restart, brings back the exact project |
| 7 | Export: 720p, 1080p, 4K, the *YouTube* preset; captions burned in or as a file; fast export after cuts if cheap. The site's pages finished | File facts, frame numbers, sound in sync, export equals preview; 4K export time recorded per machine |
| 8 | Installers (Mac Apple chip and Intel, Windows, Linux) → **release 1** | A scripted fresh install of the **build's own files** (never the public download links, which would inflate the count) on GitHub's Mac, Windows and Linux machines reaches a first export whose flash and beep land within a frame (each system's own AAC encoder: Media Foundation's on Windows is unproven until then), or no release; the update installs and relaunches behind, the frontmost app unchanged at every sample through the run; a model added to the model list shows up on both licence pages with no hand edit |
| 9 | 9:16 reframe, shorts styles and preset; the site's switching page for Premiere Rush's users → **1.1** | The speaker's face stays inside the frame on test clips; the demo's minutes measured. **Measured 2026-11-25** (`scripts/check-shorts.ts`, this Intel Mac): the face inside the 9:16 window at every sampled moment of all five clips (24 of 24; 10 of 10 while leaving the frame), the window still to 0 px on the still face and the face-less screen, the speaker found in about 3 s for 12 s of clip; a talk exported as a short at 1080 × 1920, flash and beep on the same frame, captions 67–70% down; MediaPipe's usage pings to Google refused 6 times by the CSP, none past it. **1.1.0 released 2026-11-29** after gate 3's fixes (`design/1.1-shorts.md` › Gate 3); real footage narrowed its claim to talks to camera. **A 20-minute talk, measured 2026-11-29** (`scripts/time-long-talk.ts`): captions 1.3 min, cleaned up at once, the speaker found at 3.4 min, the whole 17.6-minute edit exported as a 9:16 at 10.7 min, on this Intel Mac under other work's load (`docs/design/1.1-shorts.md` › Proof) |
| 9.1 | The frame by hand and the person finder → **1.1.1** | On the real footage, the frame on the speaker at 15 of 16 moments of the turned and stage clips, judged from the pictures (1.1: the middle); a placed frame held through its piece, undone and redone, the export equal to the preview |
| 9.2 | Edit by transcript → **1.2**, its brief first (research/inventory/edit-by-transcript.md: each rival's controls for it) | Delete, restore, undo and redo on the real talk, the export equal to the preview, the transcript and captions following every cut |
| 9.3 | Long video → short clips → **1.5**, its brief first | On three real long talks, the picks judged against a person's picks |
| 9.4 | Two people in a short → **1.4**, its brief first | Both people on the real two-person clip, judged moment by moment as 1.1.1 was |
| 10–11 | More tracks, pictures and text over the video, titles and lower thirds → **1.3** | Screenshots at every size, both themes, pass the clarity check |
| 12 | Captions translated → **1.6** | Back-translated samples in five languages read by a person |
| 13 | Background removal (and voice clean-up if not in 1) → **1.7** | The cut-out's edge against a reference matte, measured |
| 14 | Music and transitions → **1.8** | Golden frames match their references |
| 15 | Online models: OpenRouter and fal → **1.9** | A clip generated and placed, its cost shown first; the key never leaves for anywhere else |

**On every release:** the fresh-install-to-export check on all three systems, the 60-minute 4K project, the recovery test,
and model speeds measured on GitHub's machines before the app promises a time. Every screen is checked at phone, tablet
and desktop widths in both themes.

### Debt: shortcuts taken on purpose

| Shortcut | What it costs | How it goes |
|---|---|---|
| Export waits for the edit copy where the window can't use the original: HDR (every iPhone's default), and HEVC with no hardware decoder (2026-11-24) | The edit copy starts when the clip opens, so it's often done by export; if not, the dialog shows its progress. A 10-minute 4K iPhone HDR clip is ready about 15 min after opening on this Mac, up to about an hour on a 2-core machine (*Risks*) | HDR that decodes: tone-map in the compositor's shader and read the original. HEVC that doesn't: decode in FFmpeg, which needs the captions drawn there too (libass, not in our build today) |
| Punch-ins alternate by each stretch's place among the kept stretches (1.1, `shorts/smooth-cuts.ts`) | Putting back one cut, or changing *Pauses*, flips which later stretches are punched in, so a punch-in the person removed or shortened stops applying and a fresh one shows on a neighbouring stretch (gate 3, 2026-11-29). Off by default, and each is one click to remove | **Not by the stretch's own time**: built 2026-12-20 (8-second blocks of the clip) and taken out 12-21. Nothing flipped any more, but both sides of a cut often landed in the same framing, which is the jump a punch-in is there to hide: simulated, the framing changed at 25% of cuts with stretches of 1–3 s, 50% with 2–6 s and 69% with 3–8 s, where alternating changes it at every one. Two framings can't both change at every cut and stay put when an earlier cut is added. To try: alternate afresh within each minute of the clip, so a new cut turns over at most that minute, with a third, tighter framing for a minute's first stretch when the one before it is normal; `tests/punch-ins.test.ts` holds the rule every version must keep |
| A short's frame is placed only by dragging (1.1.1, `shorts/frame-drag.ts`) | Someone who can't use a pointer can't place it; the face finder still frames for them | Arrow keys move it, decided for 1.1.2 (design/1.1-shorts.md › Next, 3) |
| The real-footage check (`scripts/check-real-faces.ts`) tests the speaker's track against the window that follows it (1.1.1) | It can't fail on the wrong person; the pictures are judged by eye at each release | Mark the speaker by hand at 8 moments in each of the 4 clips, and check the window against those |
| A face counts wherever it's found, even in a slide (1.1.1, `shorts/track.ts`) | On a stage talk a slide "face" can pull the frame off the speaker for a moment (1 of 8 on the wide clip) | Keep a face only where a person overlaps it, where people are found |
| The demo's cut (`scripts/demo/compose.ts`) keeps its own copy of the theme bed, the voice and the captions file, which the Shorts' `scripts/demo/shorts/parts.ts` now holds (2026-12-01) | A change to the channel's levels or voice made in one is missed in the other | When the demo is next remade, it imports them from `parts.ts` and its copies go |

## Where it ships

- **Every free store**, in this order: the **Microsoft Store** (an MSIX package; it also ends SmartScreen's warning); then
  the **Mac App Store** if FFmpeg runs inside the sandbox; then Homebrew (our own tap) and winget. A Store copy never runs
  our updater (`electron/updates.ts` checks `process.windowsStore` and `process.mas`).
- **Downloads** come from the site's own address, `video.hubnx.com/download/`, with the version in each file name, and the
  installed app updates itself from there. GitHub Releases carries the same files.
- **Counted** from the site's own access log, which holds no address: only complete first-install files (`.dmg`,
  `Setup.exe`, AppImage, `.deb`) fetched by a browser. Update downloads, partial ranges, our own checks, crawlers, scripts
  and link scanners are left out.
- **Windows** shows SmartScreen's warning on the direct download until there's a Store listing, so the download page shows
  the *More info → Run anyway* step with a picture.
- **The repo** is public under AGPL-3.0, with the contributor agreement every hubnx repo shares
  ([CONTRIBUTING.md](../CONTRIBUTING.md)).
- **The name is *hubnx Video***: in the window title, installer, signing name and site, with the app ID `com.hubnx.video`.
  `hubnx` is always lowercase, so a sentence never starts with it.

## Why desktop first, and the phone

Our first user records and edits on a computer, and the speech model and long 4K files want a computer's memory and disk.
But most CapCut users edit on a phone, so the phone's version comes next, before the full editor's tracks: 1.0 by the end
of December 2026 ([design/phone-1.0.md](design/phone-1.0.md)). It is small on purpose, one video cut, shaped and saved, on
the desktop's own cuts and rules, and it grows from what its users ask for. Tablets count: CapCut has a separate iPad app,
*CapCut Pad* (announced 2025-12-16: a multi-track timeline, keyframes, chroma key; its App Store listing), and FilmCraft has
an iPad app as an open pull request (#6111, not merged).

## Keep or stop

The number to watch in every release is the minutes from first launch to first export. Eight weeks after the first release
we look at whether people use it: the complete downloads, counted as above, and what the opt-in check-in says.

- **The check-in**: `kind: "checkin"` on hubnx.com's `/api/feedback`, sending three whole numbers: videos exported,
  minutes to first export (or none yet) and setup failures, with the version and the system. No
  free text, name, address or install ID. Only daily totals are stored, in ranges (exports 0, 1–2,
  3–9, 10+).
  - **Asked once, in plain words, after the first successful export**: a quiet note in the
    export-done view, never at first launch and never a dialog over their work. Off until they say
    yes; switchable in Settings.
  - **Live since 2026-11-21.** Each refusal is logged as `checkin.refused` with its code (`checkin-app`,
    `-name`, `-version`, `-os`, `-field`), never silently; a 429 (`checkin-busy`) retries once, the next
    day. Development copies send to `?dryRun=1`; CI uses a stand-in. The *what it sends* view uses the
    same words as `hubnx.com/about/privacy`, which lists them for hubnx Video.
  - The app keeps first-launch time, exports and setup failures **on the computer only** from the
    start, and sends them once, at day 7, only after a yes. A local flag keeps it to one per install,
    since the server doesn't enforce that. The *what it sends* view shows exactly the three numbers.
  - **The gap:** people who never reach a first export are never asked, so setup failures count
    only those who later succeed. Two things cover the rest: the fresh-install gate on GitHub's
    three systems before every release, and a *Send a problem report* button on every setup-error
    screen (feedback kind `problem`, the log attached only if they agree).

## Risks

| Risk | What we do |
|---|---|
| Speech models drop "um"s (Whisper-type models tend to; the one model built to keep them is non-commercial) | Day 1 measures three detectors (*Build order*). **The rule:** if the best combination finds 80%+ of the marked "um"s, the app and its posts say "cuts silences and ums"; below that, release 1 still proposes the ones it finds, the promise is captions and silences, and fillers aren't named until a release measures 80%+. Every cut is reviewed first, so false alarms cost little. Online captions on the user's key are the stronger option in 1.5. **Measured 2026-11-21** (AMI headset mics, CC BY 4.0, 60 min, 306 fillers; `local/filler-check/results.md`): the best is Parakeet v3's own "um"/"uh" words, each spanned to the next word: 67% recall, 70% precision, but 152 of 318 proposals cut more than 30 ms into a word (69 more than 100 ms). Whisper as it is finds 6%; with the filler prompt and DTW times, 53% at 68%; "speech with no word" is 5–12% precise. **Below 80%: fillers aren't named.** Parakeet hears 88% of fillers within 100 ms, so the misses are mostly timing; the set is meeting speech whose reference times come from forced alignment, a rough lower bound for one person on a close microphone. PodcastFillers was not used: non-commercial |
| Voice clean-up harms the speech, or is too slow to offer | **Measured 2026-11-24** (`scripts/check-voice.ts`, `local/voice-check/`): a minute of AMI speech with pink noise at −38 dBFS and a 60 Hz hum, cleaned by DPDFNet-2 at 48 kHz (Apache-2.0, code and weights): noise in the pauses down 23.6 dB (−40.3 to −63.9), speech within 1.1 dB of the original; 24 s an audio minute on this Intel Mac (41 s was at background priority, as checks run here; 1 to 8 threads take the same), 14 s on GitHub's Apple-chip Mac, 21 s on its Ubuntu and 24 s on its Windows (`voice-speed.yml`, 2026-11-24). So it ships in release 1 as a switch, off by default, made in the background with its progress said, kept with the clip; the switch says about how long it would take before it's on, from those figures until this computer has measured its own (`src/shared/voice-speed.ts`) |
| A silence cut eats into a word (silences are in "accept all", so they carry the zero bar) | **Measured 2026-11-21** on the filler check's AMI hour (`scripts/check-silences.ts`, `local/filler-check/silences.json`): quiet by loudness alone let 17 of 233 cuts reach 100 ms into the reference's words. Quiet needs loudness **and** Silero's voice detector to agree, cuts keep 0.25 s each side, pauses under 1 s stay: 208 cuts, 5.4 of 60 minutes removed, 7 reaching 100 ms into a reference word, every one a one-syllable word the forced alignment stretched to 1.3–2.2 s over the pause, the cut in its quiet tail; 2 remain with words held to 1 s. Every cut gets a short crossfade. Fillers (gate on day 1's numbers): English only, lightly underlined, one press cuts one at the strict boundary, then plays a second either side with Undo in view; never in "accept all", never named (G1) |
| Slow on 8 GB laptops (most models publish no CPU timings) | Measured on GitHub's machines before any promise; smaller models picked for smaller computers. **First numbers 2026-11-21**, this Intel Mac's processor at 8 threads: Parakeet v3 3.8 s per audio minute (plus 1.6 s for Silero's voice detection), Whisper large-v3-turbo 24 s; whisper.cpp's Metal wrote no text on this Mac's AMD card, so it runs on the processor here |
| 4K won't play or export on some computers | **Measured 2026-11-21** (day 1's probe, `local/probe/`): H.264 4K encodes and decodes through WebCodecs on all four, in software at least: GitHub's Apple-chip Mac 27 fps, Windows 18, Ubuntu 23 (2 to 5 cores, no graphics card); this Intel Mac by hardware. HEVC (iPhones) decodes only with a hardware decoder (this Mac yes; GitHub's Windows and Ubuntu no), so there it gets a proxy and an edit copy, captions starting from the sound at once. Ubuntu's WebCodecs has no AAC encoder: FFmpeg's, as planned. The package opened, unseen, on all four with FFmpeg 9.0.2 running inside (x264; AudioToolbox's AAC on the Macs, Media Foundation's on Windows). **Export measured 2026-11-24** (`scripts/check-export.ts`, `local/export-check/timings.json`), this Intel Mac at background priority: a minute of a phone's 4K HEVC exported at 4K in 103 s, a minute of 720p talk with captions in the picture in 41–48 s. GitHub's machines are measured with the fresh-install check on day 8 |
| An iPhone's 4K HEVC waits a long time to prepare | **Measured 2026-11-21**, a minute of 4K HEVC Main 10 at 24 Mb/s (`local/edit-copy-timing/`). This Intel Mac (32 threads, other work running): proxy 27 s SDR, 84 s HDR (tone-mapped); edit copy 107 s SDR, 113 s HDR, and after sizing before tone-mapping and x264's superfast for edit copies: proxy 26 s SDR, 29 s HDR; edit copy 43 s SDR, 90 s HDR. GitHub's 2-core machines, no graphics card: Windows proxy 68 s SDR, 87 s HDR, edit copy 191 s and 382 s; Ubuntu proxy 65 s and 77 s, edit copy 174 s and 306 s. So a 10-minute iPhone HDR clip plays smoothly after about 13–15 min on such a machine; captions never wait for it. **Day 7 (2026-11-24):** export waits for the edit copy, which starts when the clip opens, and shows its progress; reading the original instead is in *Build order › Debt*, since FFmpeg would also have to draw the captions |
| Patents on H.264 and AAC | The systems' own encoders; revisit before 100,000 downloads a year or any revenue |
