/**
 * Faces and people in a picture, found on the computer by MediaPipe, its WASM and its models shipped in the app:
 * offline, on every system, no native add-on (docs/design/1.1-shorts.md). CPU only: GPU delegates vary by driver, and
 * GitHub's machines have none.
 *   - Faces: the Face Detector (BlazeFace short-range, ~230 KB, for faces within about 2 m, which a talk to camera's
 *     are), about 5 ms a frame.
 *   - People: the Object Detector (EfficientDet-Lite0, int8, 4.6 MB, COCO's *person*), which finds a speaker small on a
 *     stage or turned away, at about 15 times the cost (measured 2026-11-30), so it's asked only where no face is.
 *
 * MediaPipe's web build posts usage numbers (the system, the task, its timings) to Google every minute and has no switch
 * for it. Nothing about the person or their video is in them, but the app promises to send nothing it doesn't name, so
 * the window may not reach the web at all: its CSP allows connections only to media:, and the main
 * process refuses and logs any web request from it (electron/main.ts › window_request_blocked).
 */
import { FaceDetector, ObjectDetector, type Detection } from "@mediapipe/tasks-vision";
import loaderAddress from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import binaryAddress from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import type { Box } from "../shared/faces.ts";
import faceModelAddress from "./blaze-face-short-range.tflite?url";
import personModelAddress from "./efficientdet-lite0-int8.tflite?url";

/** Vite's address for a built file, as the main process serves it: media://app/<its name> (electron/main.ts). The
 * loader script stays the window's own file, which script-src allows. */
const fromApp = (address: string) => `media://app/${address.split("/").pop()!}`;
const VISION_FILES = { wasmLoaderPath: loaderAddress, wasmBinaryPath: fromApp(binaryAddress) };

async function modelBytes(address: string): Promise<Uint8Array> {
  const response = await fetch(fromApp(address));
  if (!response.ok) throw new Error(`FINDERS_NO_MODEL: ${address.split("/").pop()} ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

/** The detections' boxes as fractions of a `width` × `height` picture. */
function boxesOf(detections: readonly Detection[], width: number, height: number): Box[] {
  return detections.flatMap(({ boundingBox: box }) => box
    ? [{ x: box.originX / width, y: box.originY / height, width: box.width / width, height: box.height / height }]
    : []);
}

export class FaceFinder {
  private readonly detector: FaceDetector;

  private constructor(detector: FaceDetector) {
    this.detector = detector;
  }

  static async open(): Promise<FaceFinder> {
    return new FaceFinder(await FaceDetector.createFromOptions(VISION_FILES, {
      baseOptions: { modelAssetBuffer: await modelBytes(faceModelAddress), delegate: "CPU" },
      runningMode: "IMAGE",
      minDetectionConfidence: 0.5,
    }));
  }

  /** The faces in `picture`, `width` × `height` pixels, as fractions of it. */
  find(picture: TexImageSource, width: number, height: number): Box[] {
    return boxesOf(this.detector.detect(picture).detections, width, height);
  }

  close(): void {
    this.detector.close();
  }
}

export class PersonFinder {
  private readonly detector: ObjectDetector;

  private constructor(detector: ObjectDetector) {
    this.detector = detector;
  }

  static async open(): Promise<PersonFinder> {
    return new PersonFinder(await ObjectDetector.createFromOptions(VISION_FILES, {
      baseOptions: { modelAssetBuffer: await modelBytes(personModelAddress), delegate: "CPU" },
      runningMode: "IMAGE",
      // 0.3 found the speaker in 77–100% of the real footage's samples (scripts/measure-person-finder.ts).
      scoreThreshold: 0.3,
      maxResults: 5,
      categoryAllowlist: ["person"],
    }));
  }

  /** The people in `picture`, `width` × `height` pixels, as fractions of it. */
  find(picture: TexImageSource, width: number, height: number): Box[] {
    return boxesOf(this.detector.detect(picture).detections, width, height);
  }

  close(): void {
    this.detector.close();
  }
}
