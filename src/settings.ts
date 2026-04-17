import { App, ButtonComponent, Notice, PluginSettingTab, setIcon, Setting, TextComponent } from "obsidian";
import { FolderIconConfig, FolderSortConfig, IVaultOrganiserPlugin, SortOrder } from "./types";
import { refreshAllPathBars } from "./pathbar";

const SORT_ORDER_OPTIONS: Record<SortOrder, string> = {
  "name-asc": "Name A → Z",
  "name-desc": "Name Z → A",
  "created-asc": "Created (oldest first)",
  "created-desc": "Created (newest first)",
  "modified-asc": "Modified (oldest first)",
  "modified-desc": "Modified (newest first)",
};

export class VaultOrganiserSettingTab extends PluginSettingTab {
  plugin: IVaultOrganiserPlugin;

  constructor(app: App, plugin: IVaultOrganiserPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "Vault Organiser" });

    // ── General features ──────────────────────────────────────────────────────

    containerEl.createEl("h3", { text: "Features" });

    new Setting(containerEl)
      .setName("Focus existing tab")
      .setDesc(
        "When opening a file that is already open in a tab, switch to that tab instead of opening a duplicate."
      )
      .addToggle((t) =>
        t.setValue(this.plugin.settings.focusExistingTab).onChange(async (v) => {
          this.plugin.settings.focusExistingTab = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName("Auto date prefix on new notes")
      .setDesc(
        "Automatically prepend YYYY-MM-DD_ to the filename of every new .md note, and place the cursor at the end of the title line."
      )
      .addToggle((t) =>
        t.setValue(this.plugin.settings.autoDatePrefix).onChange(async (v) => {
          this.plugin.settings.autoDatePrefix = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName("Date prefix — excluded folders")
      .setDesc(
        "Comma-separated folder names where the auto date prefix is skipped (e.g. folders handled by zk-prefixer)."
      )
      .addText((t) =>
        t
          .setValue((this.plugin.settings.autoDatePrefixExcludeFolders ?? []).join(", "))
          .onChange(async (v) => {
            this.plugin.settings.autoDatePrefixExcludeFolders = v
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Date labels in file tree")
      .setDesc(
        "For dated notes (YYYY-MM-DD_ prefix), strip the prefix from the display name and show the date as a right-aligned tag. Green = this year, yellow = last year, grey = older."
      )
      .addToggle((t) =>
        t.setValue(this.plugin.settings.showDateLabels).onChange(async (v) => {
          this.plugin.settings.showDateLabels = v;
          await this.plugin.saveSettings();
          this.plugin.requestDateLabelRefresh();
        })
      );

    new Setting(containerEl)
      .setName("Persistent path bar")
      .setDesc(
        "Show a permanent breadcrumb bar (Folder / Title) below the view header in the editor. Right-click the bar to hide it; re-enable from the tab's … menu."
      )
      .addToggle((t) =>
        t.setValue(this.plugin.settings.showPathBar).onChange(async (v) => {
          this.plugin.settings.showPathBar = v;
          await this.plugin.saveSettings();
          refreshAllPathBars(this.plugin);
        })
      );

    new Setting(containerEl)
      .setName("File-type icons")
      .setDesc(
        "Show file-type icons for non-markdown files in the file tree (uses the file-icons/vscode icon set)."
      )
      .addToggle((t) =>
        t.setValue(this.plugin.settings.showFileIcons).onChange(async (v) => {
          this.plugin.settings.showFileIcons = v;
          await this.plugin.saveSettings();
          this.plugin.requestIconRefresh();
        })
      );

    new Setting(containerEl)
      .setName("Markdown file icon")
      .setDesc(
        "Also show a document icon next to markdown (.md) files in the file tree."
      )
      .addToggle((t) =>
        t.setValue(this.plugin.settings.showMarkdownIcon).onChange(async (v) => {
          this.plugin.settings.showMarkdownIcon = v;
          await this.plugin.saveSettings();
          this.plugin.requestIconRefresh();
        })
      );

    // ── Sort rules ────────────────────────────────────────────────────────────

    containerEl.createEl("h3", { text: "Sort rules" });
    containerEl.createEl("p", {
      text: 'Configure sort order per folder. Use "/" for the vault root and "*" as the default for all other folders.',
      cls: "setting-item-description",
    });

    const sortTable = containerEl.createDiv({ cls: "vault-organiser-table" });
    this.renderSortRows(sortTable);

    new Setting(containerEl)
      .addButton((btn) => {
        btn.setButtonText("Add sort rule").onClick(async () => {
          this.plugin.settings.sort[""] = { order: "name-asc" };
          await this.plugin.saveSettings();
          this.display();
        });
      });

    // ── Folder icons ──────────────────────────────────────────────────────────

    containerEl.createEl("h3", { text: "Folder icons" });
    containerEl.createEl("p", {
      text: "Apply a Lucide icon and/or colour to a folder by name or path. Icon names from lucide.dev.",
      cls: "setting-item-description",
    });

    const iconTable = containerEl.createDiv({ cls: "vault-organiser-table" });
    this.renderIconRows(iconTable);

    new Setting(containerEl)
      .addButton((btn) => {
        btn.setButtonText("Add icon rule").onClick(async () => {
          this.plugin.settings.icons[""] = { icon: "star", color: "#e8a838" };
          await this.plugin.saveSettings();
          this.display();
        });
      });

    // ── Raw JSON editor ───────────────────────────────────────────────────────

    containerEl.createEl("h3", { text: "Raw JSON" });
    containerEl.createEl("p", {
      text: "Advanced: edit the full settings JSON directly. Changes take effect on save.",
      cls: "setting-item-description",
    });

    const jsonArea = containerEl.createEl("textarea", {
      cls: "vault-organiser-json",
    });
    jsonArea.value = JSON.stringify(this.plugin.settings, null, 2);
    jsonArea.rows = 20;

    new Setting(containerEl).addButton((btn) => {
      btn.setButtonText("Save JSON").setCta().onClick(async () => {
        try {
          const parsed = JSON.parse(jsonArea.value);
          this.plugin.settings = parsed;
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
          new Notice("Vault Organiser: settings saved.");
          this.display();
        } catch (e) {
          new Notice("Vault Organiser: invalid JSON — " + (e as Error).message);
        }
      });
    });
  }

  // ── Sort row renderer ─────────────────────────────────────────────────────

  private renderSortRows(container: HTMLElement): void {
    container.empty();

    for (const [path, conf] of Object.entries(this.plugin.settings.sort)) {
      this.renderSortRow(container, path, conf);
    }
  }

  private renderSortRow(container: HTMLElement, path: string, conf: FolderSortConfig): void {
    const row = container.createDiv({ cls: "vault-organiser-row" });

    // Folder path input
    let pathInput: TextComponent;
    new Setting(row)
      .setName("Folder path")
      .addText((t) => {
        pathInput = t;
        t.setValue(path).setPlaceholder('e.g. "/" or "EI" or "*"');
        t.onChange(() => {/* committed on blur */});
        t.inputEl.addEventListener("blur", async () => {
          const newPath = t.getValue().trim();
          if (newPath === path) return;
          delete this.plugin.settings.sort[path];
          this.plugin.settings.sort[newPath] = conf;
          await this.plugin.saveSettings();
        });
      });

    // Interleave toggle
    new Setting(row)
      .setName("Interleave files & folders")
      .setDesc("Mix files and folders in one sorted list")
      .addToggle((t) =>
        t.setValue(conf.interleave ?? false).onChange(async (v) => {
          conf.interleave = v;
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
        })
      );

    // Order dropdown (used when interleaved, or as fallback)
    new Setting(row)
      .setName("Sort order")
      .setDesc("Applied to the whole list when interleaved, or as fallback")
      .addDropdown((d) => {
        for (const [val, label] of Object.entries(SORT_ORDER_OPTIONS)) {
          d.addOption(val, label);
        }
        d.setValue(conf.order ?? "name-asc").onChange(async (v) => {
          conf.order = v as SortOrder;
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
        });
      });

    // Folders order
    new Setting(row)
      .setName("Folders sort order")
      .setDesc("Only used when not interleaved")
      .addDropdown((d) => {
        d.addOption("", "(use default above)");
        for (const [val, label] of Object.entries(SORT_ORDER_OPTIONS)) {
          d.addOption(val, label);
        }
        d.setValue(conf.foldersOrder ?? "").onChange(async (v) => {
          if (v === "") delete conf.foldersOrder;
          else conf.foldersOrder = v as SortOrder;
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
        });
      });

    // Files order
    new Setting(row)
      .setName("Files sort order")
      .setDesc("Only used when not interleaved")
      .addDropdown((d) => {
        d.addOption("", "(use default above)");
        for (const [val, label] of Object.entries(SORT_ORDER_OPTIONS)) {
          d.addOption(val, label);
        }
        d.setValue(conf.filesOrder ?? "").onChange(async (v) => {
          if (v === "") delete conf.filesOrder;
          else conf.filesOrder = v as SortOrder;
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
        });
      });

    // Pin first
    new Setting(row)
      .setName("Pin to top")
      .setDesc("Comma-separated names pinned above main list")
      .addText((t) =>
        t
          .setValue((conf.pinFirst ?? []).join(", "))
          .onChange(async (v) => {
            conf.pinFirst = v.split(",").map((s) => s.trim()).filter(Boolean);
            await this.plugin.saveSettings();
            this.plugin.requestFileExplorerSort();
          })
      );

    // Pin last
    new Setting(row)
      .setName("Pin to bottom")
      .setDesc("Comma-separated names pinned below main list (above divider)")
      .addText((t) =>
        t
          .setValue((conf.pinLast ?? []).join(", "))
          .onChange(async (v) => {
            conf.pinLast = v.split(",").map((s) => s.trim()).filter(Boolean);
            await this.plugin.saveSettings();
            this.plugin.requestFileExplorerSort();
          })
      );

    // Below divider
    new Setting(row)
      .setName("Below divider")
      .setDesc("Comma-separated names shown after a visual divider line")
      .addText((t) =>
        t
          .setValue((conf.belowDivider ?? []).join(", "))
          .onChange(async (v) => {
            conf.belowDivider = v.split(",").map((s) => s.trim()).filter(Boolean);
            await this.plugin.saveSettings();
            this.plugin.requestFileExplorerSort();
          })
      );

    // Delete button
    new Setting(row).addButton((btn: ButtonComponent) =>
      btn
        .setIcon("trash")
        .setWarning()
        .setTooltip("Remove this sort rule")
        .onClick(async () => {
          delete this.plugin.settings.sort[path];
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
          row.remove();
        })
    );

    row.createEl("hr", { cls: "vault-organiser-row-sep" });
  }

  // ── Icon row renderer ─────────────────────────────────────────────────────

  private renderIconRows(container: HTMLElement): void {
    container.empty();

    for (const [name, conf] of Object.entries(this.plugin.settings.icons)) {
      this.renderIconRow(container, name, conf);
    }
  }

  private renderIconRow(container: HTMLElement, name: string, conf: FolderIconConfig): void {
    const row = container.createDiv({ cls: "vault-organiser-row" });

    // Preview element
    const previewEl = row.createDiv({ cls: "vault-organiser-icon-preview" });
    const updatePreview = () => {
      previewEl.empty();
      if (conf.icon) {
        setIcon(previewEl, conf.icon);
        if (conf.color) previewEl.style.color = conf.color;
      }
    };
    updatePreview();

    // Folder name
    new Setting(row)
      .setName("Folder name or path")
      .addText((t) => {
        t.setValue(name).setPlaceholder("e.g. EI or Personal");
        t.inputEl.addEventListener("blur", async () => {
          const newName = t.getValue().trim();
          if (newName === name) return;
          delete this.plugin.settings.icons[name];
          this.plugin.settings.icons[newName] = conf;
          await this.plugin.saveSettings();
        });
      });

    // Icon name
    new Setting(row)
      .setName("Icon")
      .setDesc("Lucide icon name (e.g. star, folder-heart, briefcase)")
      .addText((t) =>
        t
          .setValue(conf.icon ?? "")
          .setPlaceholder("star")
          .onChange(async (v) => {
            conf.icon = v.trim() || undefined;
            updatePreview();
            await this.plugin.saveSettings();
            this.plugin.requestIconRefresh();
          })
      );

    // Colour picker
    new Setting(row)
      .setName("Colour")
      .addColorPicker((cp) =>
        cp.setValue(conf.color ?? "#e8a838").onChange(async (v) => {
          conf.color = v;
          updatePreview();
          await this.plugin.saveSettings();
          this.plugin.requestIconRefresh();
        })
      );

    // Delete button
    new Setting(row).addButton((btn: ButtonComponent) =>
      btn
        .setIcon("trash")
        .setWarning()
        .setTooltip("Remove this icon rule")
        .onClick(async () => {
          delete this.plugin.settings.icons[name];
          await this.plugin.saveSettings();
          this.plugin.requestIconRefresh();
          row.remove();
        })
    );

    row.createEl("hr", { cls: "vault-organiser-row-sep" });
  }
}
