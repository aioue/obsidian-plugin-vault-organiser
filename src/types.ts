// All shared TypeScript interfaces

import type { App, Command, EventRef, Plugin } from "obsidian";

/**
 * Minimal interface for the plugin instance, used by sub-modules to avoid
 * circular imports with main.ts.
 */
export interface IVaultOrganiserPlugin extends Plugin {
  settings: PluginSettings;
  saveSettings(): Promise<void>;
  requestFileExplorerSort(): void;
  requestIconRefresh(): void;
  requestDateLabelRefresh(): void;
}

export type SortOrder =
  | "name-asc"
  | "name-desc"
  | "created-asc"
  | "created-desc"
  | "modified-asc"
  | "modified-desc";

/** Sort config for one folder or the wildcard default. */
export interface FolderSortConfig {
  /**
   * When true, files and folders are interleaved together in one list.
   * When false (or absent), folders come first, then files.
   */
  interleave?: boolean;

  /**
   * Sort order applied to the whole list (interleaved) or separately
   * to the folders group and files group when not interleaved.
   */
  order?: SortOrder;

  /**
   * Override the sort order for just the folders group (non-interleaved only).
   */
  foldersOrder?: SortOrder;

  /**
   * Override the sort order for just the files group (non-interleaved only).
   */
  filesOrder?: SortOrder;

  /**
   * Names pinned to the very top of the whole list (after divider logic).
   */
  pinFirst?: string[];

  /**
   * Names pinned to the very bottom of the whole list (before divider logic).
   */
  pinLast?: string[];

  /**
   * Names that should appear below a visual divider at the bottom of the list.
   * These are ordered as listed here, not by sort order.
   */
  belowDivider?: string[];
}

/** Icon/colour config for a single folder. */
export interface FolderIconConfig {
  /** Lucide icon name, e.g. "star", "folder-heart". */
  icon?: string;
  /** CSS colour string, e.g. "#e8a838" or "var(--color-orange)". */
  color?: string;
}

export interface PluginSettings {
  /**
   * Map of folder path → sort config.
   * "/" is the vault root.
   * "*" is the wildcard default applied to all unconfigured folders.
   */
  sort: Record<string, FolderSortConfig>;

  /**
   * Map of folder name (or path) → icon config.
   */
  icons: Record<string, FolderIconConfig>;

  /** When true, clicking a file that's already open focuses that tab instead of opening a duplicate. */
  focusExistingTab: boolean;

  /** When true, newly created .md files get a YYYY-MM-DD_ prefix auto-inserted into the filename. */
  autoDatePrefix: boolean;

  /**
   * Folder names (not paths) where auto date-prefixing is skipped.
   * Defaults to ["scratch"] because zk-prefixer handles that folder.
   */
  autoDatePrefixExcludeFolders: string[];

  /** When true, show date as a right-aligned tag in the file tree, stripping the prefix from the display name. */
  showDateLabels: boolean;

  /** When true, show a persistent path bar below the view header in the editor. */
  showPathBar: boolean;

  /** When true, show file-type icons for non-markdown files in the file tree (file-icons/vscode set). */
  showFileIcons: boolean;

  /** When true, also show an icon for markdown files in the file tree. */
  showMarkdownIcon: boolean;

  /**
   * When true, apply noteTemplatePath to new empty .md files (replaces Templater).
   * See AGENTS.md - consider Templater again for folder/regex templates or scripts.
   */
  applyNoteTemplate: boolean;

  /** Vault path to the new-note template file (e.g. templates/note.md). */
  noteTemplatePath: string;

  /** When true, append the previous path to frontmatter on rename/move. */
  trackPathHistory: boolean;

  /** Maximum path-history entries kept per note (oldest dropped first). */
  pathHistoryMaxEntries: number;
}

export const DEFAULT_SETTINGS: PluginSettings = {
  sort: {
    "/": {
      interleave: false,
      foldersOrder: "name-asc",
      filesOrder: "name-desc",
      pinLast: ["_scratch"],
      belowDivider: ["_archive", "templates", "Excalidraw", "attachments"],
    },
    "*": {
      interleave: true,
      order: "modified-desc",
    },
  },
  icons: {},
  focusExistingTab: true,
  autoDatePrefix: true,
  autoDatePrefixExcludeFolders: ["scratch"],
  showDateLabels: true,
  showPathBar: true,
  showFileIcons: true,
  showMarkdownIcon: true,
  applyNoteTemplate: true,
  noteTemplatePath: "templates/note.md",
  trackPathHistory: true,
  pathHistoryMaxEntries: 50,
};

// Obsidian's command registry is internal and missing from obsidian.d.ts;
// newfile.ts wraps the file explorer's new-file commands through it.
declare module "obsidian" {
  interface App {
    commands: {
      commands: Record<string, Command>;
    };
  }
}
