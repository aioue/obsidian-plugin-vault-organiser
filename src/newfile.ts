import { MarkdownView, moment, TFile } from "obsidian";
import { IVaultOrganiserPlugin } from "./types";

const DATE_PREFIX_RE = /^\d{4}-\d{2}-\d{2}_/;

async function applyDatePrefix(
  plugin: IVaultOrganiserPlugin,
  file: TFile
): Promise<TFile | null> {
  if (file.extension !== "md") return null;
  if (DATE_PREFIX_RE.test(file.basename)) return null;
  if (file.basename.startsWith("_")) return null;

  const excludedFolders = new Set(
    plugin.settings.autoDatePrefixExcludeFolders ?? ["scratch"]
  );
  const parentName = file.parent?.name ?? "";
  if (excludedFolders.has(parentName)) return null;

  const datePrefix = moment().format("YYYY-MM-DD") + "_";
  const newBasename = datePrefix + file.basename;
  const parentPath = file.parent?.path ?? "";
  const dir = parentPath && parentPath !== "/" ? parentPath + "/" : "";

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
 * Grab focus on the inline-title contenteditable and select the title portion
 * (everything after the date prefix). Uses a multi-phase approach across
 * several animation frames:
 *  Phase 1 (rAF loop): blur cm-content, click + focus inline-title, retry
 *           until document.activeElement === titleEl
 *  Phase 2 (setTimeout after focus confirmed): set the Range selection
 *           on the title text. This must happen in a later frame because
 *           Obsidian's focus handlers reset the selection synchronously
 *           when focus first lands on the contenteditable.
 */
function focusInlineTitleAfterPrefix(
  plugin: IVaultOrganiserPlugin,
  renamedFile: TFile,
): void {
  let attempts = 0;
  const maxAttempts = 30;

  const selectTitlePortion = (titleEl: HTMLElement) => {
    const text = titleEl.textContent ?? "";
    const underscoreIdx = text.indexOf("_");
    const selectFrom = underscoreIdx !== -1 ? underscoreIdx + 1 : 0;
    const textNode = titleEl.firstChild;

    if (textNode && textNode.nodeType === Node.TEXT_NODE && text.length > 0) {
      const range = document.createRange();
      range.setStart(textNode, Math.min(selectFrom, text.length));
      range.setEnd(textNode, text.length);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  };

  const tryFocus = () => {
    attempts++;

    const view = findMarkdownViewForPath(plugin, renamedFile.path);
    if (!view) {
      if (attempts < maxAttempts) requestAnimationFrame(tryFocus);
      return;
    }

    const contentEl = (view as any).contentEl as HTMLElement | undefined;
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
      // Focus is on the title — set selection after a delay so Obsidian's
      // own focus/selection handlers have finished running
      setTimeout(() => {
        if (document.activeElement === titleEl) {
          selectTitlePortion(titleEl);
        } else if (attempts < maxAttempts) {
          requestAnimationFrame(tryFocus);
        }
      }, 150);
      return;
    }

    // Blur cm-content to stop CodeMirror fighting for focus
    const cmContent = contentEl.querySelector(".cm-content") as HTMLElement | null;
    if (cmContent && document.activeElement === cmContent) {
      cmContent.blur();
    }

    // Synthetic click to engage Obsidian's own focus path on the title
    titleEl.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    titleEl.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
    titleEl.focus();

    if (document.activeElement === titleEl) {
      setTimeout(() => selectTitlePortion(titleEl), 150);
    } else if (attempts < maxAttempts) {
      requestAnimationFrame(tryFocus);
    }
  };

  // Start after two rAF ticks to let the rename's DOM updates settle
  requestAnimationFrame(() => requestAnimationFrame(tryFocus));
}

export function installNewFilePrefixer(plugin: IVaultOrganiserPlugin): void {
  const pendingCreates = new Set<string>();

  plugin.registerEvent(
    plugin.app.vault.on("create", (abstractFile) => {
      if (!plugin.settings.autoDatePrefix) return;
      if (!(abstractFile instanceof TFile)) return;
      if (abstractFile.extension !== "md") return;
      if (DATE_PREFIX_RE.test(abstractFile.basename)) return;
      if (abstractFile.basename.startsWith("_")) return;

      const excludedFolders = new Set(
        plugin.settings.autoDatePrefixExcludeFolders ?? ["scratch"]
      );
      const parentName = abstractFile.parent?.name ?? "";
      if (excludedFolders.has(parentName)) return;

      pendingCreates.add(abstractFile.path);
      setTimeout(() => pendingCreates.delete(abstractFile.path), 10_000);
    })
  );

  plugin.registerEvent(
    plugin.app.workspace.on("file-open", async (file: TFile | null) => {
      if (!file) return;
      if (!pendingCreates.has(file.path)) return;
      pendingCreates.delete(file.path);

      if (DATE_PREFIX_RE.test(file.basename)) return;

      const renamed = await applyDatePrefix(plugin, file);
      if (renamed) {
        focusInlineTitleAfterPrefix(plugin, renamed);
      }
    })
  );
}
