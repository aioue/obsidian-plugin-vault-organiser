import { setIcon, WorkspaceLeaf } from "obsidian";
import { PluginSettings } from "./types";

/** CSS class added to the first below-divider nav item — draws a line above it. */
export const CSS_DIVIDER_BEFORE = "vault-organiser-divider-before";
/** CSS class added to nav-folder-title elements that have a custom icon. */
export const CSS_CUSTOM_ICON = "vault-organiser-custom-icon";

export function applyIconsAndDividers(
  fileExplorerLeaf: WorkspaceLeaf,
  settings: PluginSettings,
  dividerBeforePaths: Set<string> = new Set()
): void {
  const container = (fileExplorerLeaf as unknown as { view: { containerEl: HTMLElement } })
    .view?.containerEl;
  if (!container) return;
  applyFolderIcons(container, settings);
  applyDividerClasses(container, dividerBeforePaths);
}

// ─── Folder icons ─────────────────────────────────────────────────────────────

function applyFolderIcons(container: HTMLElement, settings: PluginSettings): void {
  for (const titleEl of Array.from(container.querySelectorAll<HTMLElement>(".nav-folder-title"))) {
    const folderName = titleEl.getAttribute("data-path")?.split("/").pop() ?? "";
    const folderPath = titleEl.getAttribute("data-path") ?? "";
    const iconConf = settings.icons[folderPath] ?? settings.icons[folderName];

    titleEl.classList.remove(CSS_CUSTOM_ICON);
    const collapseIcon = titleEl.querySelector<HTMLElement>(".nav-folder-collapse-indicator");
    if (collapseIcon) {
      collapseIcon.removeAttribute("data-vault-organiser-icon");
      collapseIcon.style.color = "";
    }
    if (!iconConf) continue;

    titleEl.classList.add(CSS_CUSTOM_ICON);
    if (iconConf.icon && collapseIcon) {
      setIcon(collapseIcon, iconConf.icon);
      collapseIcon.setAttribute("data-vault-organiser-icon", iconConf.icon);
    }
    if (iconConf.color && collapseIcon) {
      collapseIcon.style.color = iconConf.color;
    }
  }
}

// ─── Divider line ─────────────────────────────────────────────────────────────

export function applyDividerClasses(container: HTMLElement, dividerBeforePaths: Set<string>): void {
  for (const el of Array.from(container.querySelectorAll<HTMLElement>(`.${CSS_DIVIDER_BEFORE}`))) {
    el.classList.remove(CSS_DIVIDER_BEFORE);
  }

  if (dividerBeforePaths.size === 0) return;

  let first = true;
  for (const el of Array.from(container.querySelectorAll<HTMLElement>("[data-path]"))) {
    const path = el.getAttribute("data-path") ?? "";
    if (!dividerBeforePaths.has(path)) continue;
    if (first) {
      el.classList.add(CSS_DIVIDER_BEFORE);
      first = false;
    }
  }
}
