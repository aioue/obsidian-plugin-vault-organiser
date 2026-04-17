import { MarkdownView, Menu, TFile } from "obsidian";
import { IVaultOrganiserPlugin } from "./types";

const BAR_ID = "vo-path-bar";

/**
 * Build or update the persistent path bar that sits below the view header.
 * Creates a <div id="vo-path-bar"> injected into the view's containerEl,
 * positioned just below the header (above the editor content).
 */
function upsertPathBar(
  plugin: IVaultOrganiserPlugin,
  view: MarkdownView
): void {
  const containerEl = view.containerEl;

  let bar = containerEl.querySelector<HTMLElement>(`#${BAR_ID}`);

  if (!plugin.settings.showPathBar) {
    bar?.remove();
    return;
  }

  if (!bar) {
    bar = containerEl.createEl("div", { attr: { id: BAR_ID } });

    // Insert after the view-header but before the content area
    const header = containerEl.querySelector(".view-header");
    if (header?.nextSibling) {
      containerEl.insertBefore(bar, header.nextSibling);
    } else {
      containerEl.appendChild(bar);
    }

    // Right-click to toggle
    plugin.registerDomEvent(bar, "contextmenu", (e: MouseEvent) => {
      e.preventDefault();
      const menu = new Menu();
      menu.addItem((item) => {
        item
          .setTitle("Hide path bar")
          .setIcon("eye-off")
          .onClick(async () => {
            plugin.settings.showPathBar = false;
            await plugin.saveSettings();
            refreshAllPathBars(plugin);
          });
      });
      menu.showAtMouseEvent(e);
    });
  }

  const file = view.file;
  if (!file) {
    bar.empty();
    return;
  }

  // Build breadcrumb: "Folder / Title" where Title is date-prefix-stripped
  const parts: string[] = [];
  if (file.parent && !file.parent.isRoot()) {
    parts.push(file.parent.path);
  }

  // Strip date prefix from display name if present
  const dateStripped = file.basename.replace(/^\d{4}-\d{2}-\d{2}_/, "");
  parts.push(dateStripped);

  bar.empty();
  bar.setText(parts.join("  /  "));
}

/**
 * Refresh (create/remove/update) path bars in all open markdown leaves.
 */
export function refreshAllPathBars(plugin: IVaultOrganiserPlugin): void {
  plugin.app.workspace.iterateAllLeaves((leaf) => {
    const view = leaf.view;
    if (view instanceof MarkdownView) {
      upsertPathBar(plugin, view);
    }
  });
}

/**
 * Register workspace events so the path bar updates when files are opened
 * or the setting is toggled. Also adds a right-click context menu item on
 * the view header area to re-enable it.
 */
export function installPathBar(plugin: IVaultOrganiserPlugin): void {
  // Update bar when a new file is opened
  plugin.registerEvent(
    plugin.app.workspace.on("file-open", (file: TFile | null) => {
      if (!file) return;
      const view = plugin.app.workspace.getActiveViewOfType(MarkdownView);
      if (view) upsertPathBar(plugin, view);
    })
  );

  // Update bar when layout changes (new tabs opened, splits, etc.)
  plugin.registerEvent(
    plugin.app.workspace.on("layout-change", () => {
      refreshAllPathBars(plugin);
    })
  );

  // Right-click on the view-header-title to show "Show path bar" when hidden
  plugin.registerEvent(
    plugin.app.workspace.on(
      "file-menu",
      (menu, _file, source) => {
        if (source !== "tab-header" && source !== "more-options") return;
        if (!plugin.settings.showPathBar) {
          menu.addItem((item) => {
            item
              .setTitle("Show path bar")
              .setIcon("eye")
              .onClick(async () => {
                plugin.settings.showPathBar = true;
                await plugin.saveSettings();
                refreshAllPathBars(plugin);
              });
          });
        }
      }
    )
  );

  // Apply on initial load
  plugin.app.workspace.onLayoutReady(() => refreshAllPathBars(plugin));
}
