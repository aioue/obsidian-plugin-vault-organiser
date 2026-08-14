const UNTITLED_BASENAME_RE = /^Untitled(\s+\d+)?$/;

/** Basename like zk-prefixer: YYYY-MM-DD_ (no Untitled suffix). */
export function buildDatedNoteBasename(
  existingBasename?: string,
  datePrefix?: string
): string {
  const prefix = datePrefix ?? formatDatePrefix(new Date());
  if (!existingBasename || UNTITLED_BASENAME_RE.test(existingBasename)) {
    return prefix;
  }
  return prefix + existingBasename;
}

export function formatDatePrefix(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}_`;
}

/** Pick a unique vault path, appending " 2", " 3", … when needed. */
export function resolveUniqueDatedPath(
  dir: string,
  datedBasename: string,
  exists: (path: string) => boolean
): string {
  const normalizedDir =
    dir && dir !== "/" ? (dir.endsWith("/") ? dir : `${dir}/`) : "";

  let path = `${normalizedDir}${datedBasename}.md`;
  let counter = 1;
  while (exists(path)) {
    path = `${normalizedDir}${datedBasename} ${counter}.md`;
    counter++;
  }
  return path;
}

export function isUntitledBasename(basename: string): boolean {
  return UNTITLED_BASENAME_RE.test(basename);
}

/** True when stock new-note flow should be replaced with a dated basename. */
export function shouldInterceptNewMarkdownBasename(
  filename: string | undefined
): boolean {
  if (!filename) return true;
  const basename = filename.replace(/\.md$/i, "");
  return isUntitledBasename(basename);
}

export const CREATE_DATED_NOTE_COMMAND = "vault-organiser:create-dated-note";
