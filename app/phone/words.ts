/** Every text the phone version shows. Plain English, and "device" where someone holding a tablet reads it too. No other
 * phone or store is ever named here: Apple refuses an app that does. */
import type { ExportSize } from "../src/export/presets.ts";
import type { Refusal } from "./film.ts";
import type { SaveProblem } from "./save-film.ts";
import type { Shape } from "./shape.ts";

export const words = {
  app: "hubnx Video",
  start: {
    heading: "Cut out the pauses and the mistakes",
    what: "Then make it upright for Shorts, Reels and TikTok, and save it in full quality.",
    choose: "Choose a video",
    carryOn: "Carry on where you were",
    promise: "No account, no ads, no watermark. Nothing is uploaded.",
    privacy: "Privacy",
    licenses: "Open-source licenses",
  },
  menu: {
    open: "Menu",
    another: "Choose another video",
    feedback: "Send feedback",
    version: (version: string) => `Version ${version}`,
    close: "Close",
  },
  opening: "Opening your video…",
  refused: {
    notAVideo: "That file isn't a video this app can open. Choose another one.",
    cannotPlay: "This device can't play that video, so it can't be edited here. Choose another one.",
    tooLarge: "That video's picture is too large for this device to play. Choose one filmed or saved in 1080p.",
  } satisfies Record<Refusal, string>,
  soundUnreadable: "This device can't read this video's sound, so it would be saved without it.",
  notKept: "There's no room to keep a copy of this video in the app. Save it before you close the app.",
  another: {
    question: "Choose another video?",
    what: "Your cuts in this one will be lost.",
    yes: "Choose another",
    no: "Keep editing",
  },
  player: {
    play: "Play",
    pause: "Pause",
    place: "Place in the video",
    time: (now: string, whole: string) => `${now} / ${whole}`,
  },
  undo: "Undo",
  redo: "Redo",
  tools: {
    split: "Split",
    cutLeft: "Cut left",
    cutRight: "Cut right",
    deletePiece: "Delete",
    pauses: "Pauses",
    shape: "Shape",
  },
  pauses: {
    listening: "Listening for pauses…",
    cut: (count: number, saved: string) => `${count === 1 ? "1 pause" : `${count} pauses`} cut: ${saved} shorter.`,
    none: "No pauses of a second or longer.",
    allQuiet: "It's quiet all through, so there are no pauses to cut.",
    noSound: "This video has no sound to find pauses in.",
  },
  shape: {
    heading: "Shape",
    names: { asFilmed: "As filmed", "9:16": "9:16", "4:5": "4:5", "1:1": "1:1" } satisfies Record<Shape, string>,
    uses: { asFilmed: "", "9:16": "Shorts, Reels, TikTok", "4:5": "Instagram posts", "1:1": "Square" } satisfies Record<Shape, string>,
    drag: "Drag the picture to choose what shows.",
    done: "Done",
  },
  save: {
    open: "Save",
    heading: "Save your video",
    size: "Size",
    sizes: {
      "720p": "The smallest file",
      "1080p": "What Shorts, Reels and TikTok show",
      "4K": "The sharpest, and the largest file",
    } satisfies Record<ExportSize, string>,
    about: (megabytes: number) => `about ${megabytes} MB`,
    start: "Save video",
    cancel: "Cancel",
    saving: (percent: number) => `Saving: ${percent}%`,
    keepOpen: "Keep the app open until it's done.",
    stop: "Stop",
    saved: "Your video is saved.",
    savedInDownloads: "Your video is saved with your device's downloads.",
    ready: "Your video is ready.",
    put: "Save or share",
    share: "Share",
    cannotShare: "Your video is saved. This device can't share it here.",
    done: "Done",
    again: "Try again",
    problems: {
      noRoom: "There isn't enough room on this device. Free some space and try again.",
      stopped: "Saving stopped because the app was closed or hidden. Keep it open and try again.",
      cannotSave: "This device couldn't save the video. Try a smaller size.",
    } satisfies Record<SaveProblem, string>,
  },
};
