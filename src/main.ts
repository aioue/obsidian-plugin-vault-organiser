import { debounce, Menu, Plugin, TAbstractFile, TFolder, WorkspaceLeaf } from "obsidian";
import { around } from "monkey-around";
import { sortFolder } from "./sort";
import { applyIconsAndDividers } from "./icons";
import { VaultOrganiserSettingTab } from "./settings";
import { DEFAULT_SETTINGS, PluginSettings } from "./types";
import { installFocusExistingPatch } from "./focus";
import { installNewFilePrefixer } from "./newfile";
import { installNoteTemplate } from "./notetemplate";
import { installPathHistory } from "./pathhistory";
import { applyDateLabels, installDateLabelObserver } from "./datelabels";
import { installPathBar } from "./pathbar";
import { SettingsSearch } from "./settingssearch";
import { applyFileIcons, installFontFaces, removeFontFaces, removeFileIcons, installFileIconObserver } from "./fileicons";

// The monkey-around package doesn't export its uninstaller type
type Uninstaller = () => void;

export default class VaultOrganiserPlugin extends Plugin {
  settings: PluginSettings = DEFAULT_SETTINGS;
  private patchUninstaller: Uninstaller | undefined;
  private focusPatchUninstaller: Uninstaller | undefined;
  private dateLabelCleanup: (() => void) | undefined;
  private fileIconCleanup: (() => void) | undefined;
  /** Paths that should have a divider rendered above them (updated on each sort). */
  dividerBeforePaths: Set<string> = new Set();
  private settingsSearch: SettingsSearch | undefined;

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  async onload(): Promise<void> {
    await this.loadSettings();

    this.addSettingTab(new VaultOrganiserSettingTab(this.app, this));

    // Wait for layout before patching — the file explorer may not exist yet
    this.app.workspace.onLayoutReady(() => {
      this.installPatch();
      this.requestFileExplorerSort();
      // Install focus-existing-tab patch
      this.focusPatchUninstaller = installFocusExistingPatch(this);
      this.settingsSearch = new SettingsSearch(this);
      this.settingsSearch.install();
      // File-type icon fonts
      if (this.settings.showFileIcons || this.settings.showMarkdownIcon) {
        installFontFaces(this);
      }
    });

    // File-type icons observer (re-applies on folder expand/collapse)
    if (this.settings.showFileIcons || this.settings.showMarkdownIcon) {
      this.fileIconCleanup = installFileIconObserver(this);
    }

    // Create dated note command + inline-title focus
    installNewFilePrefixer(this);

    // New-note template (replaces Templater trigger-on-create)
    installNoteTemplate(this);

    // Path history in frontmatter on rename/move
    installPathHistory(this);

    // Date labels in the file tree (strips prefix, shows date tag)
    this.dateLabelCleanup = installDateLabelObserver(this);

    // Persistent path bar in editor
    installPathBar(this);

    // Re-apply icons/dividers when vault changes
    const debouncedIconRefresh = debounce(() => this.requestIconRefresh(), 300, true);
    this.registerEvent(this.app.vault.on("create", debouncedIconRefresh));
    this.registerEvent(this.app.vault.on("delete", debouncedIconRefresh));
    this.registerEvent(this.app.vault.on("rename", debouncedIconRefresh));

    // Re-apply if the file explorer is revealed after being hidden
    this.registerEvent(
      this.app.workspace.on("layout-change", () => {
        if (!this.patchUninstaller) this.installPatch();
        this.requestIconRefresh();
      })
    );

    // Right-click context menu on file-explorer items
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu: Menu, file: TAbstractFile) => {
        this.addDividerMenuItems(menu, file);
      })
    );
  }

  onunload(): void {
    this.removePatch();
    if (this.focusPatchUninstaller) {
      this.focusPatchUninstaller();
      this.focusPatchUninstaller = undefined;
    }
    this.dateLabelCleanup?.();
    this.fileIconCleanup?.();
    this.settingsSearch?.uninstall();
    removeFontFaces();
    const leaf = this.getFileExplorerLeaf();
    if (leaf) removeFileIcons(leaf);
  }

  // ── Settings ──────────────────────────────────────────────────────────────

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  // ── File explorer access ──────────────────────────────────────────────────

  private getFileExplorerLeaf(): WorkspaceLeaf | undefined {
    return this.app.workspace.getLeavesOfType("file-explorer")[0];
  }

  // ── Sort patch ────────────────────────────────────────────────────────────

  private installPatch(): void {
    if (this.patchUninstaller) return;

    const leaf = this.getFileExplorerLeaf();
    if (!leaf) return;

    const view = leaf.view as unknown as {
      constructor: { prototype: { getSortedFolderItems: (folder: unknown) => unknown[] } };
      getSortedFolderItems?: unknown;
      requestSort?: () => void;
    };

    // getSortedFolderItems must exist on the view's prototype to patch it
    if (typeof view.getSortedFolderItems !== "function") {
      console.warn("[vault-organiser] getSortedFolderItems not found — sorting unavailable");
      return;
    }

    const plugin = this;

    this.patchUninstaller = around(view.constructor.prototype, {
      getSortedFolderItems(original: (folder: unknown) => unknown[]) {
        return function (this: unknown, folder: unknown): unknown[] {
          // Get Obsidian's original sorted items — these are internal wrapper
          // objects that include TAbstractFile plus rendering metadata.
          const originalItems: unknown[] = original.call(this, folder);

          // Build a map from TAbstractFile path → original wrapper object
          // so we can return properly-typed wrappers after reordering.
          const wrapperByPath = new Map<string, unknown>();
          for (const wrapper of originalItems) {
            const filePath = (wrapper as { file?: { path?: string }; path?: string })?.file?.path
              ?? (wrapper as { path?: string })?.path;
            if (filePath) wrapperByPath.set(filePath, wrapper);
          }

          // Ask our sort engine for the desired order + divider positions
          const { items: sorted, dividerBeforePaths } = sortFolder(
            folder as import("obsidian").TFolder,
            plugin.settings
          );

          // Accumulate divider info across all folders so the DOM pass sees
          // everything (getSortedFolderItems is called once per visible folder)
          for (const p of dividerBeforePaths) plugin.dividerBeforePaths.add(p);

          const result: unknown[] = [];
          for (const item of sorted) {
            const wrapper = wrapperByPath.get((item as TAbstractFile).path);
            if (wrapper) result.push(wrapper);
            // Items not found in the original map are silently dropped
            // (shouldn't happen in practice)
          }

          return result;
        };
      },
    });

    // After patching, trigger a sort so changes take effect immediately
    this.requestFileExplorerSort();

    // Apply icons after the sort settles
    setTimeout(() => this.requestIconRefresh(), 150);
  }

  private removePatch(): void {
    if (this.patchUninstaller) {
      this.patchUninstaller();
      this.patchUninstaller = undefined;
    }
    // Ask Obsidian to re-sort with its native logic
    const leaf = this.getFileExplorerLeaf();
    if (leaf) {
      (leaf.view as unknown as { requestSort?: () => void }).requestSort?.();
    }
  }

  // ── Public helpers (called from settings tab) ─────────────────────────────

  /**
   * Adds "Move below divider" / "Remove from below divider" context menu items
   * to any item that is a direct child of the vault root.
   * The belowDivider list lives on the "/" sort config.
   */
  private addDividerMenuItems(menu: Menu, file: TAbstractFile): void {
    // Only applies to direct children of the vault root
    if (!file.parent?.isRoot()) return;

    const rootConfig = this.settings.sort["/"] ?? {};
    const belowDivider: string[] = rootConfig.belowDivider ?? [];
    const itemName = file instanceof TFolder ? file.name : (file as unknown as { basename: string }).basename ?? file.name;

    const isBelow = belowDivider.includes(file.name) || belowDivider.includes(itemName);

    if (!isBelow) {
      menu.addItem((item) =>
        item
          .setTitle("Move below folder divider")
          .setIcon("arrow-down-to-line")
          .onClick(async () => {
            rootConfig.belowDivider = [...belowDivider, file.name];
            this.settings.sort["/"] = rootConfig;
            await this.saveSettings();
            this.requestFileExplorerSort();
          })
      );
    } else {
      menu.addItem((item) =>
        item
          .setTitle("Remove from below folder divider")
          .setIcon("arrow-up-to-line")
          .onClick(async () => {
            rootConfig.belowDivider = belowDivider.filter(
              (n) => n !== file.name && n !== itemName
            );
            this.settings.sort["/"] = rootConfig;
            await this.saveSettings();
            this.requestFileExplorerSort();
          })
      );
    }
  }

  requestFileExplorerSort(): void {
    const leaf = this.getFileExplorerLeaf();
    if (!leaf) return;
    // Clear accumulated divider paths — getSortedFolderItems will repopulate
    // them as each folder is re-sorted
    this.dividerBeforePaths = new Set();
    (leaf.view as unknown as { requestSort?: () => void }).requestSort?.();
    setTimeout(() => this.requestIconRefresh(), 100);
  }

  requestIconRefresh(): void {
    const leaf = this.getFileExplorerLeaf();
    if (!leaf) return;
    applyIconsAndDividers(leaf, this.settings, this.dividerBeforePaths);
    if (this.settings.showFileIcons || this.settings.showMarkdownIcon) {
      installFontFaces(this);
      applyFileIcons(this, leaf);
    } else {
      this.fileIconCleanup?.();
      this.fileIconCleanup = undefined;
      removeFileIcons(leaf);
    }
  }

  requestDateLabelRefresh(): void {
    const leaf = this.getFileExplorerLeaf();
    if (!leaf) return;
    applyDateLabels(leaf, this.settings.showDateLabels);
  }
}
