export async function emptyFolder(name: "kept" | "saved") {
  const root = await navigator.storage.getDirectory();
  const folder = await root.getDirectoryHandle(name, { create: true });
  for await (const entry of folder.keys()) await folder.removeEntry(entry);
  return folder;
}
