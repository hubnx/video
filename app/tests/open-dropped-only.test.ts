import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { CHANNELS, type OpenResult, type VideoApi } from "../src/shared/app-api.ts";
import { startView } from "../src/start-view.ts";
import "../electron/preload.ts";
import { dispatch, FakeElement, findElements } from "./helpers/fake-dom.ts";

// Run the real preload, recording exactly what it hands the window and what reaches IPC.
const { exposed, getPathForFile, invoke } = vi.hoisted(() => ({
  exposed: [] as [string, VideoApi][],
  getPathForFile: vi.fn<(file: File) => string>(),
  invoke: vi.fn<(channel: string, ...args: unknown[]) => Promise<OpenResult | null>>(),
}));
vi.mock("electron", () => ({
  contextBridge: { exposeInMainWorld: (name: string, api: VideoApi) => exposed.push([name, api]) },
  webUtils: { getPathForFile },
  ipcRenderer: { invoke },
}));

const video = exposed[0]![1];

// Each addition gives every script in the window a new permission. Review it before adding it here.
const allowed = [
  "appVersion", "ffmpeg", "openWebsite", "openDropped", "chooseVideo", "planClip", "cancelClip",
  "onJobProgress", "onTranscriptProgress", "logProblem", "saveEdit", "faces", "saveFaces",
  "cleanVoice", "onVoiceProgress", "voiceEstimate", "exportDestination", "changeExportDestination",
  "beginExport", "writeExport", "finishExport", "cancelExport", "onExportProgress", "showExported",
  "about", "onMenuCommand", "onUpdate", "checkForUpdates", "installUpdate", "openReleaseNotes",
  "feedbackPreview", "sendFeedback", "licenses", "openLicenseSource", "openChromiumNotices",
  "checkIn", "answerCheckIn",
] as const;

describe("the window's permissions", () => {
  it("has only the reviewed methods in both VideoApi and the exposed object", () => {
    const contract = readFileSync("src/shared/app-api.ts", "utf8");
    const preload = readFileSync("electron/preload.ts", "utf8");
    for (const source of [contract, preload]) expect(source).not.toMatch(/openVideo|pathOfDropped/);

    expectTypeOf<keyof VideoApi>().toEqualTypeOf<typeof allowed[number]>();
    const body = contract.match(/export interface VideoApi \{([\s\S]*?)\n\}/)![1]!;
    const methods = Array.from(body.matchAll(/^\s*(\w+)\??\s*[(<:]/gm), (match) => match[1]);
    expect(methods.sort()).toEqual([...allowed].sort());
    expect(body).toContain("openDropped(file: File): Promise<OpenResult>");
    expect(body).toContain("chooseVideo(): Promise<OpenResult | null>");
    expect(exposed).toEqual([["video", video]]);
    expect(Object.keys(video).sort()).toEqual([...allowed].sort());
  });

  it("opens clips only with a File or the system chooser", () => {
    expect(CHANNELS.openDropped).toBe("clip:open-dropped");
    expect(CHANNELS.chooseVideo).toBe("clip:choose");
    expect(CHANNELS).not.toHaveProperty("openVideo");
    expect(Object.values(CHANNELS)).not.toContain("clip:open");
    expectTypeOf<VideoApi["openDropped"]>().toEqualTypeOf<(file: File) => Promise<OpenResult>>();
    expectTypeOf<VideoApi["chooseVideo"]>().toEqualTypeOf<() => Promise<OpenResult | null>>();
  });
});

describe("opening a clip through the preload", () => {
  const facts = { durationSeconds: 2, container: "mp4", video: null, audio: { codec: "aac", channels: 2, sampleRate: 48000 } };
  const opened = { clip: { id: "talk", name: "talk.mp4", facts }, saved: null };

  beforeEach(() => {
    getPathForFile.mockReset();
    invoke.mockReset();
  });

  it("sends only the dropped file's native path and returns the opened clip", async () => {
    const file = new File([], opened.clip.name);
    const filePath = "/Users/test/talk.mp4";
    getPathForFile.mockReturnValueOnce(filePath);
    invoke.mockResolvedValueOnce(opened);

    await expect(video.openDropped(file)).resolves.toBe(opened);
    expect(getPathForFile).toHaveBeenCalledExactlyOnceWith(file);
    expect(invoke).toHaveBeenCalledExactlyOnceWith(CHANNELS.openDropped, filePath);
  });

  it("refuses a script-created File without contacting the main process", async () => {
    getPathForFile.mockReturnValueOnce("");
    await expect(video.openDropped(new File(["x"], "secret.mp4"))).resolves.toEqual({ refused: "unreadable" });
    expect(invoke).not.toHaveBeenCalled();
  });

  it("refuses a string passed in place of a File without contacting the main process", async () => {
    getPathForFile.mockImplementationOnce(() => { throw new TypeError("Expected a File"); });
    // @ts-expect-error A script can ignore VideoApi's types.
    await expect(video.openDropped("/Users/test/secret.mp4")).resolves.toEqual({ refused: "unreadable" });
    expect(invoke).not.toHaveBeenCalled();
  });

  it("ignores any path supplied by a script and returns the clip from the chooser", async () => {
    invoke.mockResolvedValueOnce(opened);
    // @ts-expect-error A script can pass extra arguments.
    await expect(video.chooseVideo("/Users/test/secret.mp4")).resolves.toBe(opened);
    expect(invoke).toHaveBeenCalledExactlyOnceWith(CHANNELS.chooseVideo);
  });

  it("preserves chooser cancellation", async () => {
    invoke.mockResolvedValueOnce(null);
    await expect(video.chooseVideo()).resolves.toBeNull();
    expect(invoke).toHaveBeenCalledExactlyOnceWith(CHANNELS.chooseVideo);
  });
});

describe("the start screen", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("passes the dropped File to the preload and opens the chooser on click", async () => {
    expect(readFileSync("src/start-view.ts", "utf8")).not.toMatch(/openVideo|pathOfDropped/);
    const dropArea = new EventTarget();
    const choose = new EventTarget();
    vi.stubGlobal("document", {
      createElement(tag: string) {
        const target = tag === "button" ? choose : tag === "div" ? dropArea : new EventTarget();
        return Object.assign(target, { append() {}, setAttribute() {}, classList: { remove() {} } });
      },
    });
    const openDropped = vi.fn(async () => ({ refused: "unreadable" }));
    const chooseVideo = vi.fn(async () => null);
    vi.stubGlobal("window", { video: { openDropped, chooseVideo } });
    startView(vi.fn());

    const file = new File([], "talk.mp4");
    dropArea.dispatchEvent(Object.assign(new Event("drop"), { dataTransfer: { files: [file] } }));
    expect(openDropped).toHaveBeenCalledExactlyOnceWith(file);
    expect(chooseVideo).not.toHaveBeenCalled();
    await Promise.resolve();
    choose.dispatchEvent(new Event("click"));
    expect(chooseVideo).toHaveBeenCalledExactlyOnceWith();
  });

  it("opens one video at a time, however often it's dropped meanwhile", async () => {
    vi.stubGlobal("document", { createElement: (tag: string) => new FakeElement(tag) });
    const answers: ((result: OpenResult) => void)[] = [];
    vi.stubGlobal("window", { video: { openDropped: () => new Promise<OpenResult>((resolve) => answers.push(resolve)) } });
    const root = startView(vi.fn()) as unknown as FakeElement;
    const dropArea = findElements(root, (each) => each.classList.contains("drop-area"))[0]!;
    const drop = () => dispatch(dropArea, "drop", { dataTransfer: { files: [new File([], "talk.mp4")] } });
    drop();
    drop();
    expect(answers).toHaveLength(1);
    answers[0]!({ refused: "unreadable" });
    await new Promise((resolve) => setImmediate(resolve));
    drop();
    expect(answers).toHaveLength(2);
  });
});
