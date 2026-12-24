/** The film and its edit, kept in the page's private storage on the phone, so an app the phone closed opens where it was. */
import { isEdit } from "../electron/project-check.ts";
import { untouched, type PhoneEdit } from "./edit.ts";
import { SHAPES } from "./shape.ts";
import { emptyFolder } from "./storage.ts";

const FILM = "film", RECORD = "edit.json";
let copying: { edit: PhoneEdit } | null = null;
let pending: { edit: PhoneEdit; done: Promise<void> } | null = null;
let writing = Promise.resolve();

function inOrder<T>(write: () => Promise<T>) {
  const result = writing.then(write);
  writing = result.then(() => {}, () => {});
  return result;
}

async function writeEdit(folder: FileSystemDirectoryHandle, file: File, edit: PhoneEdit) {
  const { name, type, size, lastModified } = file;
  const record = JSON.stringify({ version: 1, name, type, size, lastModified, edit });
  const handle = await folder.getFileHandle(RECORD, { create: true });
  await new Blob([record]).stream().pipeTo(await handle.createWritable());
}

/** Copies the film in, in the place of the one before; false when there's no room, and then nothing is kept. */
export async function keepFilm(file: File, signal: AbortSignal): Promise<boolean> {
  const copy = { edit: untouched() };
  pending = null;
  copying = copy;
  return inOrder(async () => {
    try {
      const folder = await emptyFolder("kept");
      signal.throwIfAborted();
      const handle = await folder.getFileHandle(FILM, { create: true });
      await file.stream().pipeTo(await handle.createWritable(), { signal });
      signal.throwIfAborted();
      // Later edits must queue behind the record we're about to commit.
      if (copying === copy) copying = null;
      await writeEdit(folder, file, copy.edit);
      signal.throwIfAborted();
      return true;
    } catch {
      await emptyFolder("kept").catch(() => {});
      return false;
    } finally {
      if (copying === copy) copying = null;
    }
  });
}

/** Keeps the edit beside its film; calls made quickly end with the newest one kept. Does nothing while no film is. */
export async function keepEdit(edit: PhoneEdit): Promise<void> {
  const snapshot = structuredClone(edit);
  if (copying) {
    copying.edit = snapshot;
    return;
  }
  // A drag may change the crop faster than storage can commit it. Keep just one waiting snapshot.
  if (pending) {
    pending.edit = snapshot;
    return pending.done;
  }
  const done = inOrder(async () => {
    if (pending !== next) return;
    pending = null;
    const kept = await keptFilm();
    if (!kept) return;
    const root = await navigator.storage.getDirectory();
    await writeEdit(await root.getDirectoryHandle("kept"), kept.file, next.edit);
  });
  const next = { edit: snapshot, done };
  pending = next;
  return done;
}

function isPhoneEdit(value: unknown): value is PhoneEdit {
  if (!isEdit(value)) return false;
  const { shape, centre } = value as PhoneEdit;
  return SHAPES.includes(shape) && Number.isFinite(centre?.x) && Number.isFinite(centre?.y);
}

/** The film kept last with its edit, or null: none, half copied, or not readable. */
export async function keptFilm(): Promise<{ file: File; edit: PhoneEdit } | null> {
  if (copying) return null;
  const latest = writing;
  try {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle("kept");
    const record = await (await folder.getFileHandle(RECORD)).getFile();
    const { version, name, type, size, lastModified, edit } = JSON.parse(await record.text());
    if (version !== 1 || typeof name !== "string" || typeof type !== "string" || !Number.isFinite(lastModified)
      || !isPhoneEdit(edit)) return null;
    const data = await (await folder.getFileHandle(FILM)).getFile();
    if (latest !== writing || data.size !== size) return null;
    return { file: new File([data], name, { type, lastModified }), edit };
  } catch {
    return null;
  }
}

export async function forgetFilm(): Promise<void> {
  copying = pending = null;
  await inOrder(() => emptyFolder("kept"));
}
