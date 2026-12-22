/**
 * Every word the window shows, in one place, so a screen's wording is checked and changed here (the clarity check,
 * ../../../docs/brand.md), and translating later is this one file. Written to the owner's rule for words people read:
 * plain, the point first, short sentences (the project's rules › Outreach and SEO).
 */
import { APP_NAME, type CheckInCounts, type FeedbackDraft, type FeedbackResult, type OpenRefusal } from "./shared/app-api.ts";
import type { JobKind } from "./shared/media.ts";
import type { CaptionStyle } from "./preview/captions.ts";
import type { Spacing } from "./edit/cleanup.ts";
import type { ExportJobStatus } from "./export/export-queue.ts";
import type { CaptionOutput, ExportCodec, ExportKind, ExportScope } from "./export/presets.ts";
import type { WordCutRefusal, WordFixRefusal, WordState } from "./edit/word-editing.ts";

const WORD_STATES = { kept: "kept", cut: "cut" } satisfies Record<WordState, string>;
const EXPORT_CODEC_NAMES = { avc: "H.264", hevc: "HEVC" } satisfies Record<ExportCodec, string>;

export const words = {
  appName: APP_NAME,
  start: {
    heading: "Drop a video here",
    // Says only what ships and is measured: the voice since its clean-up shipped and measured (the voice check,
    // 2026-11-24: noise in pauses down 23.6 dB, speech within 1.1 dB); "ums" only once the filler check reaches 80%.
    lead: "Captions, silences and the voice, cleaned up for you to check.",
    choose: "Choose a video",
    // Said at first run, where someone coming from an online editor notices it (docs/plan.md › The promise › Private).
    privacy: "Nothing is uploaded. No account. Your videos stay on this computer.",
    opening: "Opening…",
    refused: {
      not_a_video: "That file isn't a video this app can open. Try an MP4 or MOV file.",
      unreadable: "That file couldn't be read. Check it's still there, then try again.",
    } satisfies Record<OpenRefusal, string>,
  },
  clip: {
    // What each background job is doing, as the person sees it (src/shared/media.ts › JobKind).
    jobs: {
      speech: "Getting the sound ready for captions",
      proxy: "Preparing your video for smooth playback",
      editCopy: "Making a copy this computer can export",
      voiceSource: "Getting the sound ready for voice clean-up",
    } satisfies Record<JobKind, string>,
    waiting: "Waiting",
    done: "Ready",
    failed: "Didn't finish",
    cancelled: "Stopped",
    timeLeft: (seconds: number) => {
      if (seconds < 50) return "less than a minute left";
      const minutes = Math.round(seconds / 60);
      return minutes <= 1 ? "about a minute left" : `about ${minutes} minutes left`;
    },
    starting: "Starting",
    notStarted: "This video couldn't be prepared. Close the app and open it again.",
    // The one line at the top: what's being got ready now (gate 2 on the preparing screen, 2026-11-21).
    downloadingModel: "Getting the speech model ready (first time only)…",
    hearing: "Writing captions…",
    preparing: "Getting your video ready for smooth playback…",
    details: "Details",
    jobFailed: {
      speech: "The sound couldn't be read, so captions can't be made for this video.",
      proxy: "The video couldn't be prepared for smooth playback.",
      editCopy: "A copy for export couldn't be made.",
      voiceSource: "The sound couldn't be read, so the voice can't be cleaned up.",
    } satisfies Record<JobKind, string>,
    transcriptFailed: "Captions couldn't be made for this video.",
  },
  transcript: {
    label: "Transcript",
    words: "Words",
    waiting: "Words appear here as they're heard.",
    // How to select is said where it's used, once there are words to select. One line at the smallest window, so the
    // words don't move when the selection's bar takes its place.
    hint: "Drag across words to cut, double-click to correct.",
    pause: (seconds: string) => `${seconds} s pause`,
    cutPause: "Cut this pause",
    putBack: "Cut. Click to put it back",
    cutInDeletedPiece: "Part of a deleted piece. Undo or select words around it to put it back.",
    // Possible, not certain: the filler check found 70% of these are real (gate on day 1's numbers).
    cutFiller: "Possible um: click to cut it",
    cut: "Cut",
    // A screen reader hears the caret's option with its state (aria-activedescendant names it).
    option: (text: string, state: WordState) => `${text}, ${WORD_STATES[state]}`,
    // The selection, in the bar over it and to a screen reader.
    selection: (count: number, seconds: number) => `${wordCount(count)} · ${seconds.toFixed(1)} s`,
    selected: (count: number, seconds: number) => `${wordCount(count)}, ${spokenSeconds(seconds)} selected`,
    bar: "Selected words",
    correct: "Correct",
    correctTitle: "Correct the selected word (C)",
    correctionLabel: "Correct this word. Press Enter to keep it or Esc to cancel.",
    fixRefusals: {
      empty: "Type the word to keep, or press Esc to cancel.",
      "not-a-word": "Select a word to correct first.",
    } satisfies Record<WordFixRefusal, string>,
    cutWords: "Cut",
    cutWordsTitle: "Cut the selected words (Delete)",
    putBackWords: "Put back",
    putBackWordsTitle: "Put back what's cut in the selection (Enter)",
    // Each cut and put-back, said in the polite live region: words, or only a pause's seconds.
    cutDone: (count: number, seconds: number) => (count ? `Cut ${wordCount(count)}, ${spokenSeconds(seconds)}` : `Cut ${spokenSeconds(seconds)}`),
    putBackDone: (count: number, seconds: number) => (count ? `Put back ${wordCount(count)}, ${spokenSeconds(seconds)}` : `Put back ${spokenSeconds(seconds)}`),
    refusals: {
      "transcript-not-done": "Cutting opens when the transcript is finished.",
      "too-little-left": "That would leave less than a second of video, so nothing was cut.",
      "nothing-selected": "Select words to cut first.",
      "no-time-to-cut": "There's no time around that word to cut.",
    } satisfies Record<WordCutRefusal, string>,
    find: {
      label: "Find in the transcript",
      placeholder: "Find words",
      count: (at: number, of: number) => `${at} of ${of}`,
      none: "No match",
      previous: "Previous",
      previousTitle: "Previous match (Shift+Enter)",
      next: "Next",
      nextTitle: "Next match (Enter)",
      close: "Close",
      closeTitle: "Close find (Esc)",
    },
  },
  captions: {
    label: "Captions:",
    style: "Caption style",
    styles: { subtitles: "Subtitles", wordByWord: "Word by word" } satisfies Record<CaptionStyle, string>,
    hideFillers: "Hide ums in captions",
  },
  shorts: {
    switch: "Short (9:16)",
    finding: (percent: number) => `Finding the speaker… ${percent}%`,
    // What the search found; where the frame can be placed by hand (shorts/frame-drag.ts), `drag` follows it, the answer
    // to a face missed or the wrong one followed. A placed frame holds until the next cut or split (shorts/placements.ts).
    noOne: "No one found.",
    failed: "The speaker couldn't be found.",
    // Two or more faces or people in much of the clip: the frame follows one (shorts/track.ts), and says so.
    several: "Following one of several people.",
    following: "Following the speaker.",
    drag: "Drag the picture to move the frame. It stays put until the next cut.",
    placeTitle: "Drag to move the 9:16 frame; it stays put until the next cut",
    job: "Finding the speaker for shorts",
  },
  cleanup: {
    label: "Clean up",
    // "Pause" everywhere on this panel, never "silence" beside it (the test chat's read of the 12-20 screens).
    cleanUp: (count: number) => `Clean up: ${count} ${count === 1 ? "pause" : "pauses"}`,
    putBackAll: "Put all the pauses back",
    // After some are put back by hand: the rest one press away, and what's still cut.
    cutTheRest: "Cut the rest",
    wouldSave: (seconds: number) => `${duration(seconds)} shorter`,
    // "shorter" counts everything cut, words and pieces too: the merged cuts (edit/word-editing.ts › cuts).
    shorter: (seconds: number) => `Cut · ${duration(seconds)} shorter`,
    someCut: (cut: number, of: number, seconds: number) => `Cut ${cut} of ${of} · ${duration(seconds)} shorter`,
    spacingLabel: "Pauses:",
    spacing: "Pause spacing",
    spacings: { tight: "Tight", natural: "Natural", relaxed: "Relaxed" } satisfies Record<Spacing, string>,
    possibleFillers: (count: number) => (count ? `${count} possible ${count === 1 ? "um" : "ums"}: click one in the transcript to cut it` : "No possible ums left"),
    noPauses: "Clean up: no long pauses",
    undo: "Undo",
    redo: "Redo",
    cleanVoice: "Clean voice",
    smoothCuts: "Smooth jump cuts",
    // Said beside the switch: what it will do, or what it's waiting for.
    smoothCutsWaiting: (percent: number) => `(finding the speaker… ${percent}%)`,
    smoothCutsNoFace: "(no face found)",
    smoothCutsAfterCaptions: "(after the captions)",
    punchIns: (count: number, cutsMade: boolean) => count
      ? `${count} ${count === 1 ? "punch-in" : "punch-ins"}, on the timeline`
      : cutsMade ? "No cut with a face to punch in on" : "Punches in at the cuts Clean up makes",
    // What the switch is doing, as the person sees it (src/shared/media.ts › VoiceProgress).
    // On the switch before it's on: "Clean voice (about 14 min for this video)".
    voiceTime: (seconds: number) => (seconds < 60 ? "under a minute for this video" : `about ${Math.round(seconds / 60)} min for this video`),
    voice: {
      preparing: (percent: number) => `Getting the sound ready… ${percent}%`,
      downloading: (percent: number) => `Getting the voice model ready (first time only)… ${percent}%`,
      cleaning: (percent: number) => `Cleaning the voice… ${percent}%`,
      ready: "Background noise removed",
      failed: "The voice couldn't be cleaned up for this video.",
    },
  },
  timeline: {
    label: "Timeline",
    // In view under the timeline, with their keys, so trimming a long talk down to a short needs nothing hidden.
    split: "Split (S)",
    splitTitle: "Split at the playhead (S)",
    deletePiece: "Delete piece",
    deletePieceTitle: "Delete the piece under the playhead (Delete)",
    removeZoom: "Remove punch-in",
    resetFrame: "Reset frame",
    resetFrameTitle: "Let the frame find the speaker again in this piece",
    zooms: "Punch-ins, along the top: drag an end to shorten one, or click one and press Delete to remove it.",
  },
  export: {
    open: "Export",
    heading: "Export",
    for: "For:",
    // The same names as the Short switch, so one thing has one name.
    destinations: { video: "Wide (16:9)", shorts: "Short (9:16)" } satisfies Record<"video" | "shorts", string>,
    format: "Format:",
    kinds: { video: "Video (MP4)", "audio-aac": "Sound only (AAC)", "audio-wav": "Sound only (WAV)" } satisfies Record<ExportKind, string>,
    range: "Range:",
    scopes: { whole: "Whole timeline", range: "In–out range" } satisfies Record<ExportScope, string>,
    size: "Size:",
    codec: "File type:",
    codecs: { avc: "Plays everywhere (H.264)", hevc: "Smaller file (HEVC)" } satisfies Record<ExportCodec, string>,
    hevcHint: "Up to 40% smaller. Some Windows computers can't play it without an add-on.",
    captions: "Captions:",
    captionOutputs: { burnedIn: "In the video", file: "As a file (.srt)", none: "None" } satisfies Record<CaptionOutput, string>,
    youtube: "Ready for YouTube: the format and loudness YouTube recommends.",
    shortsNote: "Ready for YouTube Shorts, TikTok and Reels: 9:16, framed as in the preview.",
    // YouTube Shorts and Instagram Reels take up to 3 minutes (both since 2024-25); TikTok takes 10 in the app.
    tooLong: (length: string) => `This edit runs ${length}. YouTube Shorts and Reels take up to 3 minutes; TikTok takes longer. To keep one part, split at its start and end, then delete the pieces around it.`,
    findingSpeaker: "Finding the speaker…",
    details: "Details",
    detailsText: (width: number, height: number, frameRate: number, megabits: number, codec: ExportCodec = "avc") =>
      `${EXPORT_CODEC_NAMES[codec]} video, ${width} × ${height} at ${Number(frameRate.toFixed(2))} frames a second and ${megabits} Mb/s; AAC sound at 192 kb/s, evened to −14 LUFS, YouTube's loudness.`,
    savesTo: "Saves to:",
    place: (folder: string, file: string) => `${folder} › ${file}`,
    change: "Change…",
    replacesCaptions: (file: string) => `Also replaces ${file}, the captions file beside it.`,
    start: "Export",
    cancel: "Cancel",
    close: "Close",
    show: "Show in folder",
    preparing: "Getting the video ready to export…",
    picture: "Exporting…",
    sound: "Adding the sound…",
    done: (file: string, captionsFile: string | null = null) => (captionsFile ? `Saved as ${file}, its captions as ${captionsFile}.` : `Saved as ${file}.`),
    captionsUnsaved: "Its captions file couldn't be saved.",
    cancelled: "Stopped. Nothing was saved.",
    failed: "The export didn't finish. Nothing was saved.",
    nothingLeft: "Everything is cut, so there's nothing to export. Undo to bring some back.",
    queue: {
      heading: "Export queue",
      add: "Add to queue",
      cancelJob: "Cancel",
      clearFinished: "Clear finished",
      statuses: {
        queued: "Waiting",
        running: "Exporting…",
        done: "Done",
        cancelled: "Cancelled",
        failed: "Didn't finish",
      } satisfies Record<ExportJobStatus, string>,
    },
  },
  topBar: {
    feedback: "Feedback",
    settings: "Settings",
  },
  update: {
    ready: (version: string) => `${APP_NAME} ${version} is ready. It installs when you quit.`,
    restart: "Restart now",
    // Said when the restart waits for an export (quitting would stop it).
    afterExport: "Restart after the export finishes.",
    whatsNew: "What's new",
    outOfReach: (version: string) => `${APP_NAME} ${version} is out. This copy can't update itself where it is.`,
    download: "Download it",
    dismiss: "Not now",
  },
  settings: {
    heading: "Settings",
    updates: "Updates",
    check: "Check for updates",
    checking: "Checking…",
    found: {
      newest: "You have the newest version.",
      unreachable: "Couldn't reach the website. The app checks again later.",
      not_updating: "This copy doesn't update itself. Get new versions from the website.",
    },
    downloading: (version: string) => `Downloading ${version}. It installs when you quit.`,
    ready: (version: string) => `${version} is ready. It installs when you quit.`,
    outOfReach: (version: string) => `${version} is out. Download it from the website.`,
    checkIn: "Counts, once",
    checkInSwitch: "Send three counts once, a week after you started",
    sent: (day: string) => `Sent on ${day}. Nothing more goes.`,
    goesOn: (day: string) => `Goes on ${day}, if this is on.`,
    help: "Help",
    feedback: "Send feedback",
    licenses: "Open-source licenses",
    privacy: "Privacy",
    terms: "Terms",
    source: "Source code on GitHub",
    close: "Close",
  },
  // The day-7 check-in, in the words hubnx.com/about/privacy uses for it (docs/plan.md › Keep or stop › The check-in).
  checkIn: {
    ask: "Help us make it better? A week after you started, the app can send three counts, once.",
    numbers: (counts: CheckInCounts) => [
      `Videos exported: ${counts.videosExported}`,
      `Minutes to your first export: ${counts.minutesToFirstExport ?? "none yet"}`,
      `Setup failures: ${counts.setupFailures}`,
    ],
    nothingElse: "With the app's version and system. Nothing else: no video, words, name or install number.",
    yes: "Yes, send them",
    no: "No, thanks",
    thanks: "Thanks. You can change this in Settings.",
  },
  feedback: {
    heading: "Send feedback",
    problemHeading: "Send a problem report",
    open: "Send a problem report",
    kinds: { problem: "A problem", idea: "An idea" } satisfies Record<FeedbackDraft["kind"], string>,
    kind: "What it's about",
    message: { problem: "What happened?", idea: "What would help?" } satisfies Record<FeedbackDraft["kind"], string>,
    email: "Your email, if you'd like an answer",
    optional: "(optional)",
    withLog: "Include the app's log, to help us find the problem",
    preview: "See exactly what's sent",
    previewIntro: "Your words go with this:",
    send: "Send",
    sending: "Sending…",
    cancel: "Cancel",
    close: "Close",
    refusals: {
      message_short: "Say a little more: at least ten characters, so we know what to look at.",
      message_long: "Keep it under 5,000 characters.",
      email: "That doesn't look like an email address. Check it, or leave the box empty.",
    },
    results: {
      sent: "Thanks. We read every report.",
      refused: "It wasn't accepted. Check the email address, or leave it empty, and try again.",
      too_many: "Too many reports from this network just now. Try again in an hour.",
      unreachable: "Couldn't reach Hub Nexus. Check the internet connection, then try again.",
    } satisfies Record<FeedbackResult, string>,
  },
  licenses: {
    heading: "Open-source licenses",
    intro: `${APP_NAME} is open source under the GNU AGPL, version 3. It's built with the software below, each under its own license.`,
    chromium: "Chromium's notices",
    close: "Close",
  },
  preview: {
    label: "Preview",
    position: "Position in the video",
    play: "Play",
    pause: "Pause",
  },
} as const;

function wordCount(count: number): string {
  return `${count} ${count === 1 ? "word" : "words"}`;
}

/** Seconds as a screen reader says them: "1.3 seconds". */
function spokenSeconds(seconds: number): string {
  return `${seconds.toFixed(1)} seconds`;
}

/** "0.5 s", "45 s" or "1 min 40 s": a tenth of a second under 10 s, so it agrees with the pauses marked in the transcript. */
function duration(seconds: number): string {
  if (seconds < 10) return `${seconds.toFixed(1)} s`;
  const whole = Math.round(seconds);
  return whole < 60 ? `${whole} s` : `${Math.floor(whole / 60)} min${whole % 60 ? ` ${whole % 60} s` : ""}`;
}

export function refusalWords(refusal: OpenRefusal): string {
  return words.start.refused[refusal];
}
