import { TFile, WorkspaceLeaf } from "obsidian";
import { IVaultOrganiserPlugin } from "./types";

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})_(.+)$/;

const THIS_YEAR = new Date().getFullYear().toString();
const LAST_YEAR = (new Date().getFullYear() - 1).toString();

const TAG_CLASS = "vo-date-tag";
const TITLE_MODIFIED_ATTR = "data-vo-title-set";

/**
 * Apply (or remove) a date label to a single nav title element.
 * Works for both .nav-file-title and .nav-folder-title — caller passes the
 * appropriate content selector.
 */
function applyDateLabelToEl(
  titleEl: HTMLElement,
  contentSelector: string,
  enabled: boolean
): void {
  const path = titleEl.getAttribute("data-path") ?? "";
  // For files strip the extension; for folders the name is the last segment as-is
  const rawName = path.split("/").pop()?.replace(/\.md$/, "") ?? "";
  const m = DATE_RE.exec(rawName);

  // Clean up any previously injected tag
  titleEl.querySelector(`.${TAG_CLASS}`)?.remove();
  const contentEl = titleEl.querySelector<HTMLElement>(contentSelector);
  if (contentEl && contentEl.hasAttribute(TITLE_MODIFIED_ATTR)) {
    contentEl.textContent = contentEl.getAttribute(TITLE_MODIFIED_ATTR) ?? contentEl.textContent;
    contentEl.removeAttribute(TITLE_MODIFIED_ATTR);
  }

  if (!enabled || !m) return;

  const [, year, month, day, rest] = m;

  if (contentEl) {
    const original = contentEl.textContent ?? "";
    if (!contentEl.hasAttribute(TITLE_MODIFIED_ATTR)) {
      contentEl.setAttribute(TITLE_MODIFIED_ATTR, original);
    }
    contentEl.textContent = rest;
  }

  const tag = titleEl.createEl("span", {
    cls: TAG_CLASS,
    text: `${year}-${month}-${day}`,
  });

  if (year === THIS_YEAR) {
    tag.addClass("vo-date-tag--this-year");
  } else if (year === LAST_YEAR) {
    tag.addClass("vo-date-tag--last-year");
  }
}

/**
 * Walk all .nav-file-title and .nav-folder-title elements in the file explorer.
 * For dated items, hide the date prefix in the title text and inject a
 * coloured date tag on the right.
 */
export function applyDateLabels(
  fileExplorerLeaf: WorkspaceLeaf,
  enabled: boolean
): void {
  const container = (
    fileExplorerLeaf as unknown as { view: { containerEl: HTMLElement } }
  ).view?.containerEl;
  if (!container) return;

  for (const titleEl of Array.from(
    container.querySelectorAll<HTMLElement>(".nav-file-title")
  )) {
    applyDateLabelToEl(titleEl, ".nav-file-title-content", enabled);
  }

  for (const titleEl of Array.from(
    container.querySelectorAll<HTMLElement>(".nav-folder-title")
  )) {
    applyDateLabelToEl(titleEl, ".nav-folder-title-content", enabled);
  }
}

/**
 * Install a MutationObserver on the file explorer container so date labels
 * are re-applied whenever Obsidian rebuilds the nav DOM (scroll, expand, sort).
 * Returns a cleanup function.
 */
export function installDateLabelObserver(
  plugin: IVaultOrganiserPlugin
): () => void {
  let observer: MutationObserver | null = null;
  let applying = false;

  const applyWithGuard = (leaf: WorkspaceLeaf) => {
    if (applying) return;
    applying = true;
    // Pause observer while we mutate the DOM so we don't re-trigger ourselves
    observer?.disconnect();
    try {
      applyDateLabels(leaf, plugin.settings.showDateLabels);
    } finally {
      applying = false;
      // Reconnect after our changes are done
      const container = (
        leaf as unknown as { view: { containerEl: HTMLElement } }
      ).view?.containerEl;
      if (container && observer) {
        observer.observe(container, { childList: true, subtree: true });
      }
    }
  };

  const setup = () => {
    const leaf = plugin.app.workspace.getLeavesOfType("file-explorer")[0];
    if (!leaf) return;

    const container = (
      leaf as unknown as { view: { containerEl: HTMLElement } }
    ).view?.containerEl;
    if (!container) return;

    observer?.disconnect();

    observer = new MutationObserver(() => {
      applyWithGuard(leaf);
    });

    observer.observe(container, { childList: true, subtree: true });

    // Apply immediately
    applyWithGuard(leaf);
  };

  // Set up after layout is ready
  plugin.app.workspace.onLayoutReady(setup);

  // Re-setup if layout changes (e.g. file explorer reopened)
  plugin.registerEvent(
    plugin.app.workspace.on("layout-change", setup)
  );

  return () => {
    observer?.disconnect();
    observer = null;
  };
}
