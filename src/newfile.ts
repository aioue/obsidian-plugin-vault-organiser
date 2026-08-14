import { around } from "monkey-around";
import { FileManager, MarkdownView, TFile, TFolder } from "obsidian";
import { IVaultOrganiserPlugin } from "./types";
import {
  getInitialNoteContent,
  shouldSkipNewNoteAutomationForFolder,
} from "./notetemplate";
import {
  buildDatedNoteBasename,
  CREATE_DATED_NOTE_COMMAND,
  formatDatePrefix,
  resolveUniqueDatedPath,
  shouldInterceptNewMarkdownBasename,
} from "./newfile-logic";

const DATE_PREFIX_RE = /^\d{4}-\d{2}-\d{2}_/;

const PATCHED_COMMANDS = [
  "file-explorer:new-file",
  "file-explorer:new-file-in-new-pane",
] as const;

type PatchedCommandId = (typeof PATCHED_COMMANDS)[number];

type CreateNewFileFn = (
  location?: TFolder,
  filename?: string,
  extension?: string,
  contents?: string
) => Promise<TFile>;

type CreateNewMarkdownFileFn = (
  location: TFolder,
  filename: string,
  contents: string
) => Promise<TFile>;

type CreateAndOpenMarkdownFileFn = (
  path: string,
  location: unknown
) => Promise<void>;

const originalCallbacks = new Map<PatchedCommandId, () => unknown>();
const originalCheckCallbacks = new Map<
  PatchedCommandId,
  (checking: boolean) => boolean | void
>();

export {
  buildDatedNoteBasename,
  CREATE_DATED_NOTE_COMMAND,
  formatDatePrefix,
  resolveUniqueDatedPath,
} from "./newfile-logic";

export function allocateDatedPath(
  plugin: IVaultOrganiserPlugin,
  folder: TFolder,
  basename?: string
): string {
  const datedBasename = buildDatedNoteBasename(basename, formatDatePrefix(new Date()));
  const dir = folder.path && folder.path !== "/" ? folder.path : "";
  return resolveUniqueDatedPath(dir, datedBasename, (path) =>
    Boolean(plugin.app.vault.getAbstractFileByPath(path))
  );
}

function resolveDatedBasenameInFolder(
  plugin: IVaultOrganiserPlugin,
  folder: TFolder,
  filename?: string
): string {
  const fullPath = allocateDatedPath(plugin, folder, filename?.replace(/\.md$/i, ""));
  const leaf = fullPath.includes("/")
    ? fullPath.slice(fullPath.lastIndexOf("/") + 1)
    : fullPath;
  return leaf.replace(/\.md$/i, "");
}

function folderForMarkdownPath(
  plugin: IVaultOrganiserPlugin,
  path: string
): TFolder | null {
  const segments = path.split("/");
  segments.pop();
  const parentPath = segments.join("/");
  if (!parentPath) return plugin.app.vault.getRoot();
  return plugin.app.vault.getFolderByPath(parentPath);
}

async function datedMarkdownContents(
  plugin: IVaultOrganiserPlugin,
  folder: TFolder,
  contents: string | undefined
): Promise<string> {
  if (contents !== undefined && contents.length > 0) return contents;
  return getInitialNoteContent(plugin, folder);
}

function findMarkdownViewForPath(
  plugin: IVaultOrganiserPlugin,
  filePath: string
): MarkdownView | null {
  let found: MarkdownView | null = null;
  plugin.app.workspace.iterateAllLeaves((leaf) => {
    if (found) return;
    const v = leaf.view;
    if (v instanceof MarkdownView && v.file?.path === filePath) {
      found = v;
    }
  });
  return found;
}

/**
 * Place the cursor after the date-prefix underscore in the inline title field.
 */
function focusInlineTitleAfterPrefix(
  plugin: IVaultOrganiserPlugin,
  file: TFile
): void {
  let attempts = 0;
  const maxAttempts = 30;

  const selectTitlePortion = (titleEl: HTMLElement) => {
    const text = titleEl.textContent ?? "";
    const underscoreIdx = text.indexOf("_");
    const selectFrom = underscoreIdx !== -1 ? underscoreIdx + 1 : text.length;
    const textNode = titleEl.firstChild;

    if (textNode && textNode.nodeType === Node.TEXT_NODE) {
      const range = document.createRange();
      range.setStart(textNode, Math.min(selectFrom, text.length));
      range.setEnd(textNode, text.length);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } else {
      titleEl.focus();
    }
  };

  const tryFocus = () => {
    attempts++;

    const view = findMarkdownViewForPath(plugin, file.path);
    if (!view) {
      if (attempts < maxAttempts) requestAnimationFrame(tryFocus);
      return;
    }

    const contentEl = (view as MarkdownView & { contentEl?: HTMLElement }).contentEl;
    if (!contentEl) {
      if (attempts < maxAttempts) requestAnimationFrame(tryFocus);
      return;
    }

    const titleEl = contentEl.querySelector(".inline-title") as HTMLElement | null;
    if (!titleEl) {
      if (attempts < maxAttempts) requestAnimationFrame(tryFocus);
      return;
    }

    if (document.activeElement === titleEl) {
      setTimeout(() => {
        if (document.activeElement === titleEl) {
          selectTitlePortion(titleEl);
        } else if (attempts < maxAttempts) {
          requestAnimationFrame(tryFocus);
        }
      }, 150);
      return;
    }

    const cmContent = contentEl.querySelector(".cm-content") as HTMLElement | null;
    if (cmContent && document.activeElement === cmContent) {
      cmContent.blur();
    }

    titleEl.dispatchEvent(
      new MouseEvent("mousedown", { bubbles: true, cancelable: true })
    );
    titleEl.dispatchEvent(
      new MouseEvent("mouseup", { bubbles: true, cancelable: true })
    );
    titleEl.focus();

    if (document.activeElement === titleEl) {
      setTimeout(() => selectTitlePortion(titleEl), 150);
    } else if (attempts < maxAttempts) {
      requestAnimationFrame(tryFocus);
    }
  };

  requestAnimationFrame(() => requestAnimationFrame(tryFocus));
}

const pendingCreates = new Set<string>();

function trackPendingCreate(filePath: string): void {
  pendingCreates.add(filePath);
  setTimeout(() => pendingCreates.delete(filePath), 10_000);
}

function scheduleTitleFocus(plugin: IVaultOrganiserPlugin, file: TFile): void {
  trackPendingCreate(file.path);
  focusInlineTitleAfterPrefix(plugin, file);
}

async function createDatedNote(
  plugin: IVaultOrganiserPlugin,
  openInNewPane = false
): Promise<boolean> {
  const activeFile = plugin.app.workspace.getActiveFile();
  const parent = plugin.app.fileManager.getNewFileParent(activeFile?.path ?? "");

  if (shouldSkipNewNoteAutomationForFolder(plugin, parent)) {
    return false;
  }

  const path = allocateDatedPath(plugin, parent);
  const content = await getInitialNoteContent(plugin, parent);
  const file = await plugin.app.vault.create(path, content);
  const leaf = plugin.app.workspace.getLeaf(openInNewPane);
  await leaf.openFile(file, { eState: { rename: "all" } });
  scheduleTitleFocus(plugin, file);
  return true;
}

function runOriginalNewFile(commandId: PatchedCommandId): void {
  const check = originalCheckCallbacks.get(commandId);
  if (check) {
    check(false);
    return;
  }
  originalCallbacks.get(commandId)?.();
}

function patchCommand(
  plugin: IVaultOrganiserPlugin,
  commandId: PatchedCommandId
): boolean {
  const cmd = plugin.app.commands.commands[commandId];
  if (!cmd) return false;

  const openInNewPane = commandId === "file-explorer:new-file-in-new-pane";
  const runDatedOrOriginal = () => {
    if (!plugin.settings.autoDatePrefix) {
      runOriginalNewFile(commandId);
      return;
    }
    void createDatedNote(plugin, openInNewPane).then((created) => {
      if (!created) runOriginalNewFile(commandId);
    });
  };

  if (cmd.callback && !originalCallbacks.has(commandId)) {
    originalCallbacks.set(commandId, cmd.callback);
    cmd.callback = runDatedOrOriginal;
    return true;
  }

  if (cmd.checkCallback && !originalCheckCallbacks.has(commandId)) {
    const original = cmd.checkCallback;
    originalCheckCallbacks.set(commandId, original);
    cmd.checkCallback = (checking: boolean) => {
      if (checking) {
        return original(checking) ?? true;
      }
      if (!plugin.settings.autoDatePrefix) {
        return original(false);
      }
      void createDatedNote(plugin, openInNewPane).then((created) => {
        if (!created) original(false);
      });
      return true;
    };
    return true;
  }

  return originalCallbacks.has(commandId) || originalCheckCallbacks.has(commandId);
}

function patchNewFileCommands(plugin: IVaultOrganiserPlugin): number {
  let patched = 0;
  for (const commandId of PATCHED_COMMANDS) {
    if (patchCommand(plugin, commandId)) patched++;
  }
  return patched;
}

function restoreNewFileCommands(app: IVaultOrganiserPlugin["app"]): void {
  for (const [commandId, callback] of originalCallbacks.entries()) {
    const cmd = app.commands.commands[commandId];
    if (cmd) cmd.callback = callback;
  }
  for (const [commandId, checkCallback] of originalCheckCallbacks.entries()) {
    const cmd = app.commands.commands[commandId];
    if (cmd) cmd.checkCallback = checkCallback;
  }
  originalCallbacks.clear();
  originalCheckCallbacks.clear();
}

function scheduleNewFileCommandPatch(plugin: IVaultOrganiserPlugin): void {
  const tryPatch = () => patchNewFileCommands(plugin);

  tryPatch();
  plugin.app.workspace.onLayoutReady(() => {
    if (tryPatch() < PATCHED_COMMANDS.length) {
      window.setTimeout(() => tryPatch(), 500);
    }
  });
}

/**
 * Intercept FileManager creation so stock new-note never writes Untitled.md.
 * Covers ribbon button, hotkeys, and any path that bypasses command callbacks.
 */
function installFileManagerCreatePatch(plugin: IVaultOrganiserPlugin): () => void {
  const proto = FileManager.prototype as FileManager & {
    createNewFile: CreateNewFileFn;
    createNewMarkdownFile?: CreateNewMarkdownFileFn;
    createAndOpenMarkdownFile?: CreateAndOpenMarkdownFileFn;
  };

  const patches: Record<string, unknown> = {
    createNewFile(original: CreateNewFileFn) {
      return async function (
        this: FileManager,
        location?: TFolder,
        filename?: string,
        extension?: string,
        contents?: string
      ): Promise<TFile> {
        const ext = extension ?? "md";
        if (
          plugin.settings.autoDatePrefix &&
          ext === "md" &&
          shouldInterceptNewMarkdownBasename(filename)
        ) {
          const folder = location ?? plugin.app.vault.getRoot();
          if (!shouldSkipNewNoteAutomationForFolder(plugin, folder)) {
            const datedBasename = resolveDatedBasenameInFolder(plugin, folder, filename);
            const body = await datedMarkdownContents(plugin, folder, contents);
            const file = await original.call(this, folder, datedBasename, ext, body);
            trackPendingCreate(file.path);
            return file;
          }
        }
        return original.call(this, location, filename, extension, contents);
      };
    },
  };

  if (typeof proto.createNewMarkdownFile === "function") {
    patches.createNewMarkdownFile = function (original: CreateNewMarkdownFileFn) {
      return async function (
        this: FileManager,
        location: TFolder,
        filename: string,
        contents: string
      ): Promise<TFile> {
        if (
          plugin.settings.autoDatePrefix &&
          shouldInterceptNewMarkdownBasename(filename)
        ) {
          if (!shouldSkipNewNoteAutomationForFolder(plugin, location)) {
            const datedBasename = resolveDatedBasenameInFolder(plugin, location, filename);
            const mdName = datedBasename.endsWith(".md")
              ? datedBasename
              : `${datedBasename}.md`;
            const body = await datedMarkdownContents(plugin, location, contents);
            const file = await original.call(this, location, mdName, body);
            trackPendingCreate(file.path);
            return file;
          }
        }
        return original.call(this, location, filename, contents);
      };
    };
  }

  if (typeof proto.createAndOpenMarkdownFile === "function") {
    patches.createAndOpenMarkdownFile = function (original: CreateAndOpenMarkdownFileFn) {
      return async function (
        this: FileManager,
        path: string,
        location: unknown
      ): Promise<void> {
        let datedPath: string | null = null;

        if (plugin.settings.autoDatePrefix && /\.md$/i.test(path)) {
          const basename = path.split("/").pop()?.replace(/\.md$/i, "") ?? "";
          if (shouldInterceptNewMarkdownBasename(basename)) {
            const folder = folderForMarkdownPath(plugin, path);
            if (folder && !shouldSkipNewNoteAutomationForFolder(plugin, folder)) {
              datedPath = allocateDatedPath(plugin, folder);
              path = datedPath;
            }
          }
        }

        await original.call(this, path, location);

        if (datedPath) {
          const file = plugin.app.vault.getFileByPath(datedPath);
          if (file) scheduleTitleFocus(plugin, file);
        }
      };
    };
  }

  return around(proto, patches);
}

export function installNewFilePrefixer(plugin: IVaultOrganiserPlugin): void {
  plugin.register(installFileManagerCreatePatch(plugin));
  scheduleNewFileCommandPatch(plugin);
  plugin.register(() => restoreNewFileCommands(plugin.app));

  plugin.addCommand({
    id: CREATE_DATED_NOTE_COMMAND.replace("vault-organiser:", ""),
    name: "Create dated note",
    callback: () => {
      if (!plugin.settings.autoDatePrefix) return;
      void createDatedNote(plugin, false);
    },
  });

  plugin.registerEvent(
    plugin.app.workspace.on("file-open", (file: TFile | null) => {
      if (!file) return;
      if (!pendingCreates.has(file.path)) return;
      if (!DATE_PREFIX_RE.test(file.basename)) return;

      pendingCreates.delete(file.path);
      focusInlineTitleAfterPrefix(plugin, file);
    })
  );
}
