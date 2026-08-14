export const ALWAYS_EXCLUDED_FOLDERS = new Set(["templates"]);

export function shouldSkipFolderForNewNoteAutomation(
  folderName: string,
  excludeFolders: string[] = ["scratch"]
): boolean {
  if (ALWAYS_EXCLUDED_FOLDERS.has(folderName)) return true;
  return new Set(excludeFolders).has(folderName);
}
