import { TFile, WorkspaceLeaf } from "obsidian";
import { IVaultOrganiserPlugin } from "./types";
import { EXT_ICONS, NAME_ICONS } from "./fileicons-map";
import { FONT_DATA } from "./fileicons-fonts";

const CSS_FILE_ICON = "vo-file-icon";
const FONT_STYLE_ID = "vo-file-icons-fonts";

let treeObserver: MutationObserver | null = null;

export function installFontFaces(_plugin: IVaultOrganiserPlugin): void {
  if (document.getElementById(FONT_STYLE_ID)) return;

  const faces = Object.entries(FONT_DATA)
    .map(([id, dataUri]) =>
      `@font-face { font-family: "vo-${id}"; src: url("${dataUri}") format("woff2"); font-weight: normal; font-style: normal; }`
    )
    .join("\n");

  const style = document.createElement("style");
  style.id = FONT_STYLE_ID;
  style.textContent = faces;
  document.head.appendChild(style);
}

export function removeFontFaces(): void {
  document.getElementById(FONT_STYLE_ID)?.remove();
}

export function applyFileIcons(
  plugin: IVaultOrganiserPlugin,
  fileExplorerLeaf: WorkspaceLeaf
): void {
  const container = (fileExplorerLeaf as any).view?.containerEl as HTMLElement | undefined;
  if (!container) return;

  for (const titleEl of Array.from(
    container.querySelectorAll<HTMLElement>(".nav-file-title")
  )) {
    const path: string = titleEl.getAttribute("data-path") ?? "";
    const file = plugin.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) continue;

    titleEl.removeAttribute("data-vo-fi-font");
    titleEl.style.removeProperty("--vo-fi-color");
    titleEl.style.removeProperty("--vo-fi-char");
    titleEl.classList.remove(CSS_FILE_ICON);

    const isMarkdown = file.extension === "md";
    if (isMarkdown && !plugin.settings.showMarkdownIcon) continue;
    if (!isMarkdown && !plugin.settings.showFileIcons) continue;

    const entry = NAME_ICONS[file.name.toLowerCase()] ?? EXT_ICONS[file.extension.toLowerCase()];
    if (!entry) continue;

    titleEl.setAttribute("data-vo-fi-font", entry.f);
    titleEl.style.setProperty("--vo-fi-color", entry.col);
    titleEl.style.setProperty("--vo-fi-char", `"${String.fromCodePoint(entry.c)}"`);
    titleEl.classList.add(CSS_FILE_ICON);
  }
}

/**
 * Install a MutationObserver so icons are re-applied whenever Obsidian
 * rebuilds part of the nav DOM (folder expand/collapse, scroll, sort).
 */
export function installFileIconObserver(plugin: IVaultOrganiserPlugin): () => void {
  let applying = false;

  const applyWithGuard = (leaf: WorkspaceLeaf) => {
    if (applying) return;
    applying = true;
    treeObserver?.disconnect();
    try {
      applyFileIcons(plugin, leaf);
    } finally {
      applying = false;
      const container = (leaf as any).view?.containerEl as HTMLElement | undefined;
      if (container && treeObserver) {
        treeObserver.observe(container, { childList: true, subtree: true });
      }
    }
  };

  const setup = () => {
    const leaf = plugin.app.workspace.getLeavesOfType("file-explorer")[0];
    if (!leaf) return;
    const container = (leaf as any).view?.containerEl as HTMLElement | undefined;
    if (!container) return;

    treeObserver?.disconnect();
    treeObserver = new MutationObserver(() => applyWithGuard(leaf));
    treeObserver.observe(container, { childList: true, subtree: true });
    applyWithGuard(leaf);
  };

  plugin.app.workspace.onLayoutReady(setup);
  plugin.registerEvent(plugin.app.workspace.on("layout-change", setup));

  return () => {
    treeObserver?.disconnect();
    treeObserver = null;
  };
}

export function removeFileIcons(fileExplorerLeaf: WorkspaceLeaf): void {
  const container = (fileExplorerLeaf as any).view?.containerEl as HTMLElement | undefined;
  if (!container) return;
  for (const el of Array.from(container.querySelectorAll<HTMLElement>(`.${CSS_FILE_ICON}`))) {
    el.removeAttribute("data-vo-fi-font");
    el.style.removeProperty("--vo-fi-color");
    el.style.removeProperty("--vo-fi-char");
    el.classList.remove(CSS_FILE_ICON);
  }
  treeObserver?.disconnect();
  treeObserver = null;
}
