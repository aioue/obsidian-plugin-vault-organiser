import { MarkdownView, moment, TFile, TFolder } from "obsidian";
import { IVaultOrganiserPlugin } from "./types";
import {
  getInitialNoteContent,
  shouldSkipNewNoteAutomation,
  shouldSkipNewNoteAutomationForFolder,
} from "./notetemplate";

const DATE_PREFIX_RE = /^\d{4}-\d{2}-\d{2}_/;
const UNTITLED_BASENAME_RE = /^Untitled(\s+\d+)?$/;

let originalNewFileCallback: (() => unknown) | undefined;

/** Basename like zk-prefixer: YYYY-MM-DD_ (no Untitled suffix). */
export function buildDatedNoteBasename(existingBasename?: string): string {
  const datePrefix = moment().format("YYYY-MM-DD") + "_";
  if (!existingBasename || UNTITLED_BASENAME_RE.test(existingBasename)) {
    return datePrefix;
  }
  return datePrefix + existingBasename;
}

export function allocateDatedPath(
  plugin: IVaultOrganiserPlugin,
  folder: TFolder,
  basename?: string
): string {
  const datedBasename = buildDatedNoteBasename(basename);
  const dir = folder.path && folder.path !== "/" ? `${folder.path}/` : "";

  let path = `${dir}${datedBasename}.md`;
  let counter = 1;
  while (plugin.app.vault.getAbstractFileByPath(path)) {
    path = `${dir}${datedBasename} ${counter}.md`;
    counter++;
  }
  return path;
}

async function applyDatePrefix(
  plugin: IVaultOrganiserPlugin,
  file: TFile
): Promise<TFile | null> {
  if (file.extension !== "md") return null;
  if (DATE_PREFIX_RE.test(file.basename)) return null;
  if (shouldSkipNewNoteAutomation(plugin, file)) return null;

  const newBasename = buildDatedNoteBasename(file.basename);
  const parentPath = file.parent?.path ?? "";
  const dir = parentPath && parentPath !== "/" ? `${parentPath}/` : "";

  let newPath = `${dir}${newBasename}.md`;
  let counter = 1;
  while (plugin.app.vault.getAbstractFileByPath(newPath)) {
    newPath = `${dir}${newBasename} ${counter}.md`;
    counter++;
  }

  try {
    await plugin.app.fileManager.renameFile(file, newPath);
    return plugin.app.vault.getFileByPath(newPath) ?? null;
  } catch (e) {
    console.warn("[vault-organiser] date-prefix rename failed:", e);
    return null;
  }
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
 * Grab focus on the inline-title contenteditable and place the cursor after
 * the date prefix underscore (zk-prefixer-style: ready to type the title slug).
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

async function createDatedNote(plugin: IVaultOrganiserPlugin): Promise<void> {
  const activeFile = plugin.app.workspace.getActiveFile();
  const parent = plugin.app.fileManager.getNewFileParent(activeFile?.path ?? "");

  if (shouldSkipNewNoteAutomationForFolder(plugin, parent)) {
    originalNewFileCallback?.();
    return;
  }

  const path = allocateDatedPath(plugin, parent);
  const content = await getInitialNoteContent(plugin, parent);
  const file = await plugin.app.vault.create(path, content);
  pendingCreates.add(file.path);
  setTimeout(() => pendingCreates.delete(file.path), 10_000);
  await plugin.app.workspace.getLeaf(false).openFile(file);
}

function patchNewFileCommand(plugin: IVaultOrganiserPlugin): void {
  const cmd = plugin.app.commands.commands["file-explorer:new-file"];
  if (!cmd?.callback || originalNewFileCallback) return;

  originalNewFileCallback = cmd.callback;
  cmd.callback = () => {
    if (!plugin.settings.autoDatePrefix) {
      originalNewFileCallback?.();
      return;
    }
    void createDatedNote(plugin);
  };
}

function restoreNewFileCommand(app: IVaultOrganiserPlugin["app"]): void {
  const cmd = app.commands.commands["file-explorer:new-file"];
  if (cmd && originalNewFileCallback) {
    cmd.callback = originalNewFileCallback;
    originalNewFileCallback = undefined;
  }
}

const pendingCreates = new Set<string>();

export function installNewFilePrefixer(plugin: IVaultOrganiserPlugin): void {
  patchNewFileCommand(plugin);
  plugin.register(() => restoreNewFileCommand(plugin.app));

  // Fallback: rename Untitled notes from other creation paths (mobile, plugins)
  plugin.registerEvent(
    plugin.app.vault.on("create", async (abstractFile) => {
      if (!plugin.settings.autoDatePrefix) return;
      if (!(abstractFile instanceof TFile)) return;
      if (abstractFile.extension !== "md") return;
      if (DATE_PREFIX_RE.test(abstractFile.basename)) return;
      if (shouldSkipNewNoteAutomation(plugin, abstractFile)) return;
      if (!UNTITLED_BASENAME_RE.test(abstractFile.basename)) return;

      pendingCreates.add(abstractFile.path);
      setTimeout(() => pendingCreates.delete(abstractFile.path), 10_000);

      const renamed = await applyDatePrefix(plugin, abstractFile);
      if (renamed) {
        pendingCreates.delete(abstractFile.path);
        pendingCreates.add(renamed.path);
        setTimeout(() => pendingCreates.delete(renamed.path), 10_000);
      }
    })
  );

  plugin.registerEvent(
    plugin.app.workspace.on("file-open", async (file: TFile | null) => {
      if (!file) return;
      if (!pendingCreates.has(file.path)) return;
      pendingCreates.delete(file.path);

      if (!DATE_PREFIX_RE.test(file.basename)) return;

      focusInlineTitleAfterPrefix(plugin, file);
    })
  );
}
