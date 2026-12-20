import type { OpenResult } from "../src/shared/app-api.ts";

export async function openDroppedFile(
  file: File,
  webUtils: { getPathForFile(file: File): string },
  open: (filePath: string) => Promise<OpenResult>,
): Promise<OpenResult> {
  // Electron checks the native File across isolated worlds. It throws for other values and returns "" for a synthetic File.
  let filePath: string;
  try {
    filePath = webUtils.getPathForFile(file);
  } catch {
    return { refused: "unreadable" };
  }
  if (!filePath) return { refused: "unreadable" };
  return open(filePath);
}
