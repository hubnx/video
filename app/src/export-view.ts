/**
 * The export dialog: the size (the clip's own up to 4K by default, at YouTube's recommended rates), how captions go out
 * (burned in, as an .srt file beside the video, or not at all), then the save dialog, real progress with the time left
 * and Cancel, and at the end Show in folder. The picture is made here (export/export-video.ts), the sound and the final
 * file in the main process (electron/exports.ts).
 */
import { element } from "./dom.ts";
import { openFeedback } from "./feedback-view.ts";
import { logProblem } from "./problems.ts";
import type { ClipEditor } from "./edit/clip-editor.ts";
import { joinedSegments } from "./edit/timeline.ts";
import { availableVideoCodecs, codecChoice, exportPicture } from "./export/export-video.ts";
import { CAPTION_OUTPUTS, EXPORT_CODECS, EXPORT_SIZES, exportBitrate, exportDimensions, SHORTS_DIMENSIONS, SHORTS_LONGEST_SECONDS, sizesFor, type CaptionOutput, type ExportSize } from "./export/presets.ts";
import { captionShape, type CaptionLook } from "./preview/captions.ts";
import { clockTime } from "./preview-view.ts";
import { framing } from "./shorts/framing.ts";
import { srt } from "./export/srt.ts";
import type { ExportDestination, Exported } from "./shared/app-api.ts";
import { uprightSize, type Clip } from "./shared/media.ts";
import { steadyRate } from "./shared/frame-rate.ts";
import { secondsOf } from "./shared/time.ts";
import { captionLines } from "./shared/transcript.ts";
import { words } from "./words.ts";

/** The dialog, opened by `open()`. `picture` gives the address the picture is read from once it's ready (the original,
 * or its edit copy when this computer can't use the original), telling `progress` how the wait is going; `speaker`
 * settles once the speaker's face has been looked for, at once when the edit doesn't follow it. */
export function exportView(clip: Clip, editor: ClipEditor,
  picture: (progress: (fraction: number, secondsLeft: number | null) => void) => Promise<string>,
  speaker: (progress: (fraction: number) => void) => Promise<void>): { element: HTMLDialogElement; open: () => void } {
  const video = clip.facts.video!;
  // The picture's shape as shown: a clip of non-square pixels (HDV's 1440 × 1080) exports at its 16:9, as the preview shows it.
  const upright = uprightSize(video);
  const [uprightWidth, uprightHeight] = [upright.width, upright.height];
  const sizes = sizesFor(uprightWidth, uprightHeight);
  let size: ExportSize = sizes.at(-1)!; // the clip's own size, up to 4K
  let captions: CaptionOutput = "burnedIn";
  const frameRate = steadyRate(video.frameRate).value;
  // Each choice row's highlight, redrawn when the dialog opens: a choice can change while it's closed (the Short switch).
  const refreshers: (() => void)[] = [];
  // Every row puts its label the same way: beside its control, or above it in a narrow window (styles.css).
  const row = (label: string, control: HTMLElement) => element("div", { className: "dialog-row" }, element("span", { className: "label", textContent: label }), control);
  const choice = <Value extends string>(label: string, options: readonly Value[], names: Record<Value, string>, get: () => Value, set: (value: Value) => void) => {
    const group = element("div", { className: "segmented", attributes: { role: "radiogroup", "aria-label": label } },
      ...options.map((option) => element("button", { type: "button", textContent: names[option], dataset: { value: option }, attributes: { role: "radio" },
        onclick: () => {
          set(option);
          refresh();
          showDetails();
        } })));
    const refresh = () => {
      for (const button of group.querySelectorAll<HTMLElement>("button")) button.setAttribute("aria-checked", String(button.dataset.value === get()));
    };
    refresh();
    refreshers.push(refresh);
    return row(label, group);
  };
  // A clip with one size to give says what it is, rather than offering a choice of one (and a smaller clip isn't 720p).
  const onlySize = () => {
    const { width, height } = exportDimensions(uprightWidth, uprightHeight, size);
    return row(words.export.size, element("span", { textContent: `${Math.min(width, height)}p` }));
  };
  // Where it saves, said before it saves, with the way to change it (gate 7).
  let destination: ExportDestination | null = null;
  /** While the save dialog is open, and until what it answered is shown: Export goes to no place that isn't on screen. */
  let choosing = false;
  /** How often this dialog has been opened: an answer it asked for before it was closed and opened again isn't for it. */
  let openings = 0;
  const placeName = element("span", { className: "export-place-name" });
  const change = element("button", { type: "button", className: "quiet", textContent: words.export.change, onclick: async () => {
    if (!destination || choosing) return;
    const asked = openings;
    choosing = true;
    updateStart();
    try {
      const picked = await window.video.changeExportDestination(clip.id, destination.path);
      if (picked && asked === openings) showDestination(picked);
    } catch (error) {
      logProblem("export_destination_unchanged", error); // the place on screen stays, and is where it goes
    } finally {
      if (asked === openings) {
        choosing = false;
        updateStart();
      }
    }
  } });
  const updateStart = () => {
    start.disabled = !destination || choosing || codecs.probing;
  };
  const showDestination = (shown: ExportDestination | null) => {
    destination = shown;
    placeName.textContent = shown ? words.export.place(shown.folderName, shown.fileName) : "";
    showReplaced();
    updateStart();
    change.disabled = !shown;
  };
  // The save dialog asks about the video being replaced, never about its captions file: said here, before Export is pressed.
  const replaced = element("p", { className: "export-note export-replaces", id: "export-replaces" });
  const showReplaced = () => {
    const file = captions === "file" ? destination?.replacesCaptions : null;
    replaced.textContent = file ? words.export.replacesCaptions(file) : "";
  };
  // The output's size and rate: a short's 1080 × 1920 at the 1080p rate, or the size chosen in the clip's own shape.
  const outputSize = (): ExportSize => (editor.shorts ? "1080p" : size);
  const outputDimensions = () => (editor.shorts ? SHORTS_DIMENSIONS : exportDimensions(uprightWidth, uprightHeight, size));
  // The format's facts, for whoever wants them, out of everyone else's way.
  const detailsText = element("p");
  // What the destination decides: the size row (a short has one size), the note under the choices, and a short's length.
  const sizeRow = sizes.length > 1
    ? choice(words.export.size, sizes, Object.fromEntries((Object.keys(EXPORT_SIZES) as ExportSize[]).map((each) => [each, each])) as Record<ExportSize, string>, () => size, (value) => (size = value))
    : onlySize();
  const shortsSizeRow = row(words.export.size, element("span", { textContent: `${SHORTS_DIMENSIONS.width} × ${SHORTS_DIMENSIONS.height}` }));
  const codecs = codecChoice(() => showDetails(), availableVideoCodecs, (error) => logProblem("export_codecs_unknown", error));
  const codecRow = choice(words.export.codec, EXPORT_CODECS, words.export.codecs, () => codecs.codec, (value) => codecs.select(value));
  codecRow.hidden = true;
  const codecHint = element("p", { className: "export-note", textContent: words.export.hevcHint, hidden: true });
  const note = element("p", { className: "export-note" });
  const lengthNote = element("p", { className: "export-note" });
  const showDetails = () => {
    const dimensions = outputDimensions();
    const currentSize = outputSize();
    codecs.update({ ...dimensions, frameRate, size: currentSize });
    const selectedCodec = codecs.codec;
    const bitrate = exportBitrate(currentSize, frameRate, selectedCodec);
    codecRow.hidden = !codecs.showChoice;
    for (const button of codecRow.querySelectorAll<HTMLButtonElement>("button")) button.disabled = codecs.probing;
    for (const refresh of refreshers) refresh();
    codecHint.hidden = codecRow.hidden || selectedCodec !== "hevc";
    detailsText.textContent = words.export.detailsText(dimensions.width, dimensions.height, frameRate, bitrate / 1_000_000, selectedCodec);
    sizeRow.hidden = editor.shorts;
    shortsSizeRow.hidden = !editor.shorts;
    note.textContent = editor.shorts ? words.export.shortsNote : words.export.youtube;
    note.hidden = !editor.shorts && selectedCodec !== "avc"; // YouTube recommends H.264
    const seconds = editor.segments.reduce((sum, segment) => sum + secondsOf(segment.to) - secondsOf(segment.from), 0);
    lengthNote.hidden = !editor.shorts || seconds <= SHORTS_LONGEST_SECONDS;
    lengthNote.textContent = words.export.tooLong(clockTime(seconds));
    updateStart();
  };
  const choices = element("div", { className: "export-choices" },
    choice(words.export.for, ["video", "shorts"] as const, words.export.destinations, () => (editor.shorts ? "shorts" : "video"),
      (value) => editor.setShorts(value === "shorts")),
    sizeRow, shortsSizeRow, codecRow, codecHint,
    choice(words.export.captions, CAPTION_OUTPUTS, words.export.captionOutputs, () => captions, (value) => {
      captions = value;
      showReplaced();
    }),
    row(words.export.savesTo, element("span", { className: "export-place" }, placeName, change)),
    replaced, note, lengthNote,
    element("details", { className: "dialog-details" }, element("summary", { textContent: words.export.details }), detailsText));
  const status = element("p", { className: "dialog-status", attributes: { role: "status" } });
  const bar = element("progress", { max: 1, value: 0, hidden: true });
  const start = element("button", { type: "button", className: "primary", textContent: words.export.start, attributes: { "aria-describedby": "export-replaces" } });
  const cancel = element("button", { type: "button", textContent: words.export.cancel });
  const show = element("button", { type: "button", className: "primary", textContent: words.export.show, hidden: true });
  // The day-7 check-in's one ask, after the first export that works: in this view, never a dialog of its own.
  const checkIn = element("div", { className: "check-in", hidden: true });
  const dialog = element("dialog", { className: "dialog export", attributes: { "aria-labelledby": "export-heading" } },
    element("h2", { id: "export-heading", textContent: words.export.heading }), choices, status, bar, checkIn,
    element("div", { className: "dialog-buttons" }, cancel, show, start));

  // One export at a time, each with its own stop switch and number, so nothing of one run can reach another's.
  let running: AbortController | null = null;
  let exported: Exported | null = null; // the last finished export, for Show in folder

  cancel.addEventListener("click", () => {
    if (running) {
      running.abort();
      return;
    }
    dialog.close();
  });
  // Esc closes a dialog; mid-export it would hide a run still going, so there it does nothing and Cancel stops it.
  dialog.addEventListener("cancel", (event) => {
    if (running) event.preventDefault();
  });
  show.addEventListener("click", () => {
    if (exported) void window.video.showExported(exported.path);
  });
  start.addEventListener("click", () => void run());

  const run = async () => {
    if (!destination || choosing || running || codecs.probing) return;
    const target = destination;
    const controller = new AbortController();
    running = controller;
    const signal = controller.signal;
    let exportId: number | null = null;
    // The picture's loop sees the signal itself; the sound is FFmpeg's in the main process, which only this stops.
    signal.addEventListener("abort", () => {
      if (exportId !== null) void window.video.cancelExport(exportId);
    });
    start.hidden = true;
    choices.hidden = true;
    bar.hidden = false;
    let startedAt = performance.now();
    const say = (stage: string, fraction: number, scale: [number, number]) => {
      // Picture and sound share the bar: the picture its first nine-tenths, the sound and the final file the rest.
      const overall = scale[0] + fraction * (scale[1] - scale[0]);
      bar.value = overall;
      const elapsed = (performance.now() - startedAt) / 1000;
      const left = overall > 0.03 ? elapsed / overall - elapsed : null;
      status.textContent = left === null ? stage : `${stage} ${words.clip.timeLeft(left)}`;
    };
    try {
      status.textContent = words.export.preparing;
      bar.value = 0;
      const stopped = new Promise<never>((_resolve, reject) => signal.addEventListener("abort", () => reject(new Error("EXPORT_CANCELLED"))));
      const address = await Promise.race([stopped, picture((fraction, secondsLeft) => {
        if (signal.aborted) return; // a cancelled wait goes on hearing the edit copy, which goes on being made
        bar.value = fraction;
        status.textContent = secondsLeft === null ? words.export.preparing : `${words.export.preparing} ${words.clip.timeLeft(secondsLeft)}`;
      })]);
      // The edit as it is now, read once, so the picture, the sound and the captions file all agree.
      const segments = joinedSegments(editor.segments);
      if (segments.length === 0) throw new Error("EXPORT_NOTHING_LEFT");
      // What follows the speaker waits for their face to have been looked for (clip-view.ts says what does), with that
      // progress shown only while the search is still going: a speaker already found says nothing.
      await Promise.race([stopped, speaker((fraction) => {
        if (signal.aborted) return;
        status.textContent = words.export.findingSpeaker;
        bar.value = fraction;
      })]);
      const captionWords = editor.captionWords;
      const look: CaptionLook = editor.shorts ? "shorts" : "video";
      const lines = captionLines(captionWords, captionShape(look));
      const captionsFile = captions === "file" ? srt(captionWords, segments) : null;
      const cleanVoice = editor.cleanVoice;
      const style = editor.captionStyle;
      const selectedCodec = codecs.codec;
      const dimensions = outputDimensions();
      const bitrate = exportBitrate(outputSize(), frameRate, selectedCodec);
      const view = framing({ picture: upright, shorts: editor.shorts, speaker: editor.speaker, parts: segments, zooms: editor.zooms,
        placements: editor.placements });
      exportId = await window.video.beginExport(target.path);
      if (signal.aborted) throw new Error("EXPORT_CANCELLED"); // stopped while it began: its listener had no number yet
      const id = exportId;
      startedAt = performance.now(); // time left counts from here, not from the wait for the edit copy
      await exportPicture({ address, segments, ...dimensions, frameRate, bitrate, codec: selectedCodec,
        captions: captions === "burnedIn" && lines.length ? { lines, style, look } : null, view },
      (position, data) => window.video.writeExport(id, position, data), (fraction) => say(words.export.picture, fraction, [0, 0.9]), signal);
      const stopListening = window.video.onExportProgress((progressId, fraction) => {
        if (progressId === id) say(words.export.sound, fraction, [0.9, 1]);
      });
      try {
        exported = await window.video.finishExport(id, clip.id, {
          stretches: segments.map((segment) => ({ from: secondsOf(segment.from), to: secondsOf(segment.to) })),
          cleanVoice,
        }, segments.reduce((sum, segment) => sum + secondsOf(segment.to) - secondsOf(segment.from), 0),
        captionsFile);
      } finally {
        stopListening();
      }
      // Done: the one thing left is to find the file, so Show in folder is the main button and the choices stay away.
      status.textContent = [words.export.done(exported.fileName, exported.captionsFileName),
        ...(captionsFile !== null && !exported.captionsFileName ? [words.export.captionsUnsaved] : [])].join(" ");
      cancel.textContent = words.export.close;
      show.hidden = false;
      void offerCheckIn(checkIn);
    } catch (error) {
      if (exportId !== null) await window.video.cancelExport(exportId);
      const cancelled = signal.aborted;
      const nothingLeft = error instanceof Error && error.message === "EXPORT_NOTHING_LEFT";
      if (!cancelled && !nothingLeft) logProblem("export_failed", error);
      showChoices();
      status.textContent = cancelled ? words.export.cancelled : nothingLeft ? words.export.nothingLeft : words.export.failed;
      if (!cancelled && !nothingLeft) status.append(" ", element("button", { type: "button", className: "quiet", textContent: words.feedback.open,
        onclick: () => openFeedback({ kind: "problem", failure: `export_failed: ${error instanceof Error ? error.name : "unknown"}` }) }));
    } finally {
      if (running === controller) running = null;
      bar.hidden = true;
    }
  };

  const showChoices = () => {
    checkIn.hidden = true;
    choices.hidden = false;
    start.hidden = false;
    show.hidden = true;
    cancel.textContent = words.export.cancel;
    status.textContent = "";
  };

  return {
    element: dialog,
    open: () => {
      showChoices();
      codecs.reset();
      const asked = ++openings;
      choosing = false;
      // Asked afresh each time: the last export now holds its name, so this one gets the next.
      showDestination(null);
      showDetails();
      void window.video.exportDestination(clip.id).then((suggested) => {
        if (asked === openings) showDestination(suggested);
      }, (error: unknown) => {
        logProblem("export_destination_unknown", error);
        if (asked === openings) status.textContent = words.export.failed;
      });
      dialog.showModal();
    },
  };
}

/** Asks once whether the day-7 check-in may go, showing exactly its three numbers (electron/check-in.ts): only while
 * unanswered, so the first export that works is where it's asked. */
async function offerCheckIn(place: HTMLElement): Promise<void> {
  const state = await window.video.checkIn();
  if (state.answer !== null || state.sentAt) return;
  const answer = (choice: "yes" | "no") => void window.video.answerCheckIn(choice).then(() => {
    place.replaceChildren(element("p", { textContent: words.checkIn.thanks }));
  });
  place.replaceChildren(
    element("p", { textContent: words.checkIn.ask }),
    element("ul", { className: "check-in-numbers" }, ...words.checkIn.numbers(state.counts).map((line) => element("li", { textContent: line }))),
    element("p", { className: "muted", textContent: words.checkIn.nothingElse }),
    element("div", { className: "check-in-actions" },
      element("button", { type: "button", textContent: words.checkIn.no, onclick: () => answer("no") }),
      element("button", { type: "button", textContent: words.checkIn.yes, onclick: () => answer("yes") })));
  place.hidden = false;
}
