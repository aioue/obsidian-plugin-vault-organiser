import { TAbstractFile, TFile, TFolder } from "obsidian";
import { FolderSortConfig, PluginSettings, SortOrder } from "./types";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Returns the effective ctime/mtime for any vault item.
 * - TFile: uses its own .stat directly.
 * - TFolder: walks all descendant files recursively and returns the max
 *   ctime/mtime found.  This makes modified-desc sort folders by the most
 *   recently touched file anywhere inside them.
 */
function statOf(item: TAbstractFile): { ctime: number; mtime: number } {
  if (item instanceof TFile) return item.stat;
  return folderStat(item as TFolder);
}

function folderStat(folder: TFolder): { ctime: number; mtime: number } {
  let ctime = 0;
  let mtime = 0;
  const visit = (f: TFolder) => {
    for (const child of f.children) {
      if (child instanceof TFile) {
        if (child.stat.ctime > ctime) ctime = child.stat.ctime;
        if (child.stat.mtime > mtime) mtime = child.stat.mtime;
      } else if (child instanceof TFolder) {
        visit(child);
      }
    }
  };
  visit(folder);
  return { ctime, mtime };
}

function comparator(order: SortOrder): (a: TAbstractFile, b: TAbstractFile) => number {
  switch (order) {
    case "name-asc":
      return (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
    case "name-desc":
      return (a, b) => b.name.localeCompare(a.name, undefined, { numeric: true, sensitivity: "base" });
    case "created-asc":
      return (a, b) => statOf(a).ctime - statOf(b).ctime;
    case "created-desc":
      return (a, b) => statOf(b).ctime - statOf(a).ctime;
    case "modified-asc":
      return (a, b) => statOf(a).mtime - statOf(b).mtime;
    case "modified-desc":
      return (a, b) => statOf(b).mtime - statOf(a).mtime;
  }
}

// ─── Sort result ─────────────────────────────────────────────────────────────

export interface SortResult {
  /** Sorted children — only real TAbstractFile instances, no sentinels. */
  items: TAbstractFile[];
  /**
   * Paths of all items in the below-divider group.  Used by the DOM pass
   * to move these items into the sticky wrapper.
   */
  dividerBeforePaths: Set<string>;
}

// ─── Core sort logic ─────────────────────────────────────────────────────────

/**
 * Returns the sorted children for a given folder plus a set of paths that
 * should have a visual divider rendered above them.  No sentinel objects are
 * returned — the caller passes only real TAbstractFile wrappers to Obsidian.
 */
export function sortFolder(
  folder: TFolder,
  settings: PluginSettings
): SortResult {
  const folderPath = folder.isRoot() ? "/" : folder.path;
  const config: FolderSortConfig =
    settings.sort[folderPath] ??
    settings.sort[folder.name] ??
    settings.sort["*"] ??
    {};

  const children = folder.children.slice();

  // ── Partition into pinFirst / pinLast / belowDivider / main ──────────────

  const pinFirstNames = new Set(config.pinFirst ?? []);
  const pinLastNames = new Set(config.pinLast ?? []);
  const belowDividerNames = new Set(config.belowDivider ?? []);

  const pinFirst: TAbstractFile[] = [];
  const pinLast: TAbstractFile[] = [];
  const belowDivider: TAbstractFile[] = [];
  const main: TAbstractFile[] = [];

  for (const child of children) {
    const name = child instanceof TFile ? child.basename : child.name;
    if (pinFirstNames.has(name) || pinFirstNames.has(child.name)) {
      pinFirst.push(child);
    } else if (belowDividerNames.has(name) || belowDividerNames.has(child.name)) {
      belowDivider.push(child);
    } else if (pinLastNames.has(name) || pinLastNames.has(child.name)) {
      pinLast.push(child);
    } else {
      main.push(child);
    }
  }

  // ── Sort the main section ─────────────────────────────────────────────────

  let sorted: TAbstractFile[];

  if (config.interleave) {
    const order = config.order ?? "name-asc";
    sorted = main.sort(comparator(order));
  } else {
    // Folders first, then files — each with their own order
    const folders = main.filter((c): c is TFolder => c instanceof TFolder);
    const files = main.filter((c): c is TFile => c instanceof TFile);

    const foldersOrder = config.foldersOrder ?? config.order ?? "name-asc";
    const filesOrder = config.filesOrder ?? config.order ?? "name-asc";

    folders.sort(comparator(foldersOrder));
    files.sort(comparator(filesOrder));
    sorted = [...folders, ...files];
  }

  // ── Sort pinFirst / pinLast in their declared order ───────────────────────

  const pinFirstOrdered = (config.pinFirst ?? [])
    .map((name) => pinFirst.find((c) => c.name === name || (c instanceof TFile && c.basename === name)))
    .filter((c): c is TAbstractFile => c !== undefined);

  const pinLastOrdered = (config.pinLast ?? [])
    .map((name) => pinLast.find((c) => c.name === name || (c instanceof TFile && c.basename === name)))
    .filter((c): c is TAbstractFile => c !== undefined);

  // ── Sort below-divider items: folders first, then files, both by modified-desc

  const belowFolders = belowDivider.filter((c): c is TFolder => c instanceof TFolder);
  const belowFiles = belowDivider.filter((c): c is TFile => c instanceof TFile);
  belowFolders.sort(comparator("modified-desc"));
  belowFiles.sort(comparator("modified-desc"));
  const allBelowItems: TAbstractFile[] = [...belowFolders, ...belowFiles];

  // ── Assemble final list ───────────────────────────────────────────────────

  const items: TAbstractFile[] = [
    ...pinFirstOrdered,
    ...sorted,
    ...pinLastOrdered,
  ];

  const dividerBeforePaths = new Set<string>();

  const belowItems = allBelowItems;
  if (belowItems.length > 0) {
    items.push(...belowItems);
    for (const item of belowItems) {
      dividerBeforePaths.add(item.path);
    }
  }

  return { items, dividerBeforePaths };
}
