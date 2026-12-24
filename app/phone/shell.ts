/**
 * What the page asks of the phone it runs on, by the names and rules of the shell that will carry it (@hubnx/phone); here
 * what a browser does instead. Only this file knows there is a shell.
 */

/** The phone's name for itself, or null in a browser. */
export const phone: "ios" | "android" | null = null;

/** Opens the phone's share sheet; false where there is none, or it can't take this. */
export async function share(what: { title?: string; files: File[] }): Promise<boolean> {
  if (!navigator.canShare?.(what)) return false;
  try {
    await navigator.share(what);
  } catch (error) {
    if ((error as Error).name !== "AbortError") throw error; // closing the sheet is an answer too
  }
  return true;
}

/** Puts the film among the phone's own; false when the person closed the sheet that does it. */
export async function save(file: File): Promise<boolean> {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return true;
}

/** Hears each video another app opens with this one. */
export async function onOpened(heard: (file: Promise<File>) => void): Promise<void> {
  void heard;
}
