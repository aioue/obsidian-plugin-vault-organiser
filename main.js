var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => VaultOrganiserPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian11 = require("obsidian");

// node_modules/monkey-around/mjs/index.js
function around(obj, factories) {
  const removers = Object.keys(factories).map((key) => around1(obj, key, factories[key]));
  return removers.length === 1 ? removers[0] : function() {
    removers.forEach((r) => r());
  };
}
function around1(obj, method, createWrapper) {
  const original = obj[method], hadOwn = obj.hasOwnProperty(method);
  let current = createWrapper(original);
  if (original)
    Object.setPrototypeOf(current, original);
  Object.setPrototypeOf(wrapper, current);
  obj[method] = wrapper;
  return remove;
  function wrapper(...args) {
    if (current === original && obj[method] === wrapper)
      remove();
    return current.apply(this, args);
  }
  function remove() {
    if (obj[method] === wrapper) {
      if (hadOwn)
        obj[method] = original;
      else
        delete obj[method];
    }
    if (current === original)
      return;
    current = original;
    Object.setPrototypeOf(wrapper, original || Function);
  }
}

// src/sort.ts
var import_obsidian = require("obsidian");
function statOf(item) {
  if (item instanceof import_obsidian.TFile) return item.stat;
  return folderStat(item);
}
function folderStat(folder) {
  let ctime = 0;
  let mtime = 0;
  const visit = (f) => {
    for (const child of f.children) {
      if (child instanceof import_obsidian.TFile) {
        if (child.stat.ctime > ctime) ctime = child.stat.ctime;
        if (child.stat.mtime > mtime) mtime = child.stat.mtime;
      } else if (child instanceof import_obsidian.TFolder) {
        visit(child);
      }
    }
  };
  visit(folder);
  return { ctime, mtime };
}
function comparator(order) {
  switch (order) {
    case "name-asc":
      return (a, b) => a.name.localeCompare(b.name, void 0, { numeric: true, sensitivity: "base" });
    case "name-desc":
      return (a, b) => b.name.localeCompare(a.name, void 0, { numeric: true, sensitivity: "base" });
    case "created-asc":
      return (a, b) => statOf(a).ctime - statOf(b).ctime;
    case "created-desc":
      return (a, b) => statOf(b).ctime - statOf(a).ctime;
    case "modified-asc":
      return (a, b) => statOf(a).mtime - statOf(b).mtime;
    case "modified-desc":
      return (a, b) => statOf(b).mtime - statOf(a).mtime;
  }
}
function sortFolder(folder, settings) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m;
  const folderPath = folder.isRoot() ? "/" : folder.path;
  const config = (_c = (_b = (_a = settings.sort[folderPath]) != null ? _a : settings.sort[folder.name]) != null ? _b : settings.sort["*"]) != null ? _c : {};
  const children = folder.children;
  const pinFirstNames = new Set((_d = config.pinFirst) != null ? _d : []);
  const pinLastNames = new Set((_e = config.pinLast) != null ? _e : []);
  const belowDividerNames = new Set((_f = config.belowDivider) != null ? _f : []);
  const pinFirst = [];
  const pinLast = [];
  const belowDivider = [];
  const main = [];
  for (const child of children) {
    const name = child instanceof import_obsidian.TFile ? child.basename : child.name;
    if (pinFirstNames.has(name) || pinFirstNames.has(child.name)) {
      pinFirst.push(child);
    } else if (belowDividerNames.has(name) || belowDividerNames.has(child.name)) {
      belowDivider.push(child);
    } else if (pinLastNames.has(name) || pinLastNames.has(child.name)) {
      pinLast.push(child);
    } else {
      main.push(child);
    }
  }
  let sorted;
  if (config.interleave) {
    const order = (_g = config.order) != null ? _g : "name-asc";
    sorted = main.sort(comparator(order));
  } else {
    const folders = main.filter((c) => c instanceof import_obsidian.TFolder);
    const files = main.filter((c) => c instanceof import_obsidian.TFile);
    const foldersOrder = (_i = (_h = config.foldersOrder) != null ? _h : config.order) != null ? _i : "name-asc";
    const filesOrder = (_k = (_j = config.filesOrder) != null ? _j : config.order) != null ? _k : "name-asc";
    folders.sort(comparator(foldersOrder));
    files.sort(comparator(filesOrder));
    sorted = [...folders, ...files];
  }
  const pinFirstOrdered = ((_l = config.pinFirst) != null ? _l : []).map((name) => pinFirst.find((c) => c.name === name || c instanceof import_obsidian.TFile && c.basename === name)).filter((c) => c !== void 0);
  const pinLastOrdered = ((_m = config.pinLast) != null ? _m : []).map((name) => pinLast.find((c) => c.name === name || c instanceof import_obsidian.TFile && c.basename === name)).filter((c) => c !== void 0);
  const belowFolders = belowDivider.filter((c) => c instanceof import_obsidian.TFolder);
  const belowFiles = belowDivider.filter((c) => c instanceof import_obsidian.TFile);
  belowFolders.sort(comparator("modified-desc"));
  belowFiles.sort(comparator("modified-desc"));
  const allBelowItems = [...belowFolders, ...belowFiles];
  const items = [
    ...pinFirstOrdered,
    ...sorted,
    ...pinLastOrdered
  ];
  const dividerBeforePaths = /* @__PURE__ */ new Set();
  const belowItems = allBelowItems;
  if (belowItems.length > 0) {
    items.push(...belowItems);
    for (const item of belowItems) {
      dividerBeforePaths.add(item.path);
    }
  }
  return { items, dividerBeforePaths };
}

// src/icons.ts
var import_obsidian2 = require("obsidian");
var CSS_DIVIDER_BEFORE = "vault-organiser-divider-before";
var CSS_CUSTOM_ICON = "vault-organiser-custom-icon";
function applyIconsAndDividers(fileExplorerLeaf, settings, dividerBeforePaths = /* @__PURE__ */ new Set()) {
  var _a;
  const container = (_a = fileExplorerLeaf.view) == null ? void 0 : _a.containerEl;
  if (!container) return;
  applyFolderIcons(container, settings);
  applyDividerClasses(container, dividerBeforePaths);
}
function applyFolderIcons(container, settings) {
  var _a, _b, _c, _d;
  for (const titleEl of Array.from(container.querySelectorAll(".nav-folder-title"))) {
    const folderName = (_b = (_a = titleEl.getAttribute("data-path")) == null ? void 0 : _a.split("/").pop()) != null ? _b : "";
    const folderPath = (_c = titleEl.getAttribute("data-path")) != null ? _c : "";
    const iconConf = (_d = settings.icons[folderPath]) != null ? _d : settings.icons[folderName];
    titleEl.classList.remove(CSS_CUSTOM_ICON);
    const collapseIcon = titleEl.querySelector(".nav-folder-collapse-indicator");
    if (collapseIcon) {
      collapseIcon.removeAttribute("data-vault-organiser-icon");
      collapseIcon.style.color = "";
    }
    if (!iconConf) continue;
    titleEl.classList.add(CSS_CUSTOM_ICON);
    if (iconConf.icon && collapseIcon) {
      (0, import_obsidian2.setIcon)(collapseIcon, iconConf.icon);
      collapseIcon.setAttribute("data-vault-organiser-icon", iconConf.icon);
    }
    if (iconConf.color && collapseIcon) {
      collapseIcon.style.color = iconConf.color;
    }
  }
}
function applyDividerClasses(container, dividerBeforePaths) {
  var _a;
  for (const el of Array.from(container.querySelectorAll(`.${CSS_DIVIDER_BEFORE}`))) {
    el.classList.remove(CSS_DIVIDER_BEFORE);
  }
  if (dividerBeforePaths.size === 0) return;
  let first = true;
  for (const el of Array.from(container.querySelectorAll("[data-path]"))) {
    const path = (_a = el.getAttribute("data-path")) != null ? _a : "";
    if (!dividerBeforePaths.has(path)) continue;
    if (first) {
      el.classList.add(CSS_DIVIDER_BEFORE);
      first = false;
    }
  }
}

// src/settings.ts
var import_obsidian4 = require("obsidian");

// src/pathbar.ts
var import_obsidian3 = require("obsidian");
var BAR_ID = "vo-path-bar";
function upsertPathBar(plugin, view) {
  const containerEl = view.containerEl;
  let bar = containerEl.querySelector(`#${BAR_ID}`);
  if (!plugin.settings.showPathBar) {
    bar == null ? void 0 : bar.remove();
    return;
  }
  if (!bar) {
    bar = containerEl.createEl("div", { attr: { id: BAR_ID } });
    const header = containerEl.querySelector(".view-header");
    if (header == null ? void 0 : header.nextSibling) {
      containerEl.insertBefore(bar, header.nextSibling);
    } else {
      containerEl.appendChild(bar);
    }
    plugin.registerDomEvent(bar, "contextmenu", (e) => {
      e.preventDefault();
      const menu = new import_obsidian3.Menu();
      menu.addItem((item) => {
        item.setTitle("Hide path bar").setIcon("eye-off").onClick(async () => {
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
  const parts = [];
  if (file.parent && !file.parent.isRoot()) {
    parts.push(file.parent.path);
  }
  const dateStripped = file.basename.replace(/^\d{4}-\d{2}-\d{2}_/, "");
  parts.push(dateStripped);
  bar.empty();
  bar.setText(parts.join("  /  "));
}
function refreshAllPathBars(plugin) {
  plugin.app.workspace.iterateAllLeaves((leaf) => {
    const view = leaf.view;
    if (view instanceof import_obsidian3.MarkdownView) {
      upsertPathBar(plugin, view);
    }
  });
}
function installPathBar(plugin) {
  plugin.registerEvent(
    plugin.app.workspace.on("file-open", (file) => {
      if (!file) return;
      const view = plugin.app.workspace.getActiveViewOfType(import_obsidian3.MarkdownView);
      if (view) upsertPathBar(plugin, view);
    })
  );
  plugin.registerEvent(
    plugin.app.workspace.on("layout-change", () => {
      refreshAllPathBars(plugin);
    })
  );
  plugin.registerEvent(
    plugin.app.workspace.on(
      "file-menu",
      (menu, _file, source) => {
        if (source !== "tab-header" && source !== "more-options") return;
        if (!plugin.settings.showPathBar) {
          menu.addItem((item) => {
            item.setTitle("Show path bar").setIcon("eye").onClick(async () => {
              plugin.settings.showPathBar = true;
              await plugin.saveSettings();
              refreshAllPathBars(plugin);
            });
          });
        }
      }
    )
  );
  plugin.app.workspace.onLayoutReady(() => refreshAllPathBars(plugin));
}

// src/settings.ts
var SORT_ORDER_OPTIONS = {
  "name-asc": "Name A \u2192 Z",
  "name-desc": "Name Z \u2192 A",
  "created-asc": "Created (oldest first)",
  "created-desc": "Created (newest first)",
  "modified-asc": "Modified (oldest first)",
  "modified-desc": "Modified (newest first)"
};
var VaultOrganiserSettingTab = class extends import_obsidian4.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  getSettingDefinitions() {
    return [
      {
        type: "group",
        heading: "Features",
        items: [
          {
            name: "Focus existing tab",
            desc: "When opening a file that is already open in a tab, switch to that tab instead of opening a duplicate.",
            control: { type: "toggle", key: "focusExistingTab" }
          },
          {
            name: "Dated notes as default",
            desc: 'When enabled, the standard "Create new note" commands create YYYY-MM-DD_.md with template and title focus instead of Untitled.',
            control: { type: "toggle", key: "autoDatePrefix" }
          },
          {
            name: "Apply note template on creation",
            desc: "Fill new empty .md files from the template below (replaces Templater). Skips scratch, templates, and date-prefix excluded folders.",
            control: { type: "toggle", key: "applyNoteTemplate" }
          },
          {
            name: "Note template path",
            desc: 'Vault path to the template file applied to new empty notes (e.g. templates/note.md). Use date.now("FORMAT") for timestamps.',
            control: {
              type: "text",
              key: "noteTemplatePath",
              placeholder: "templates/note.md"
            }
          },
          {
            name: "Track path history",
            desc: "On rename or move, append the previous vault path and timestamp to a path-history list in frontmatter.",
            control: { type: "toggle", key: "trackPathHistory" }
          },
          {
            name: "Path history max entries",
            desc: "Maximum path-history entries kept per note. Oldest entries are dropped when exceeded.",
            control: {
              type: "number",
              key: "pathHistoryMaxEntries",
              min: 1,
              max: 500,
              defaultValue: 50
            },
            visible: () => this.plugin.settings.trackPathHistory
          },
          {
            name: "Date prefix - excluded folders",
            desc: "Comma-separated folder names where the auto date prefix is skipped (e.g. folders handled by zk-prefixer).",
            render: (setting) => {
              setting.addText(
                (t) => {
                  var _a;
                  return t.setValue(((_a = this.plugin.settings.autoDatePrefixExcludeFolders) != null ? _a : []).join(", ")).onChange(async (v) => {
                    this.plugin.settings.autoDatePrefixExcludeFolders = v.split(",").map((s) => s.trim()).filter(Boolean);
                    await this.plugin.saveSettings();
                  });
                }
              );
            }
          },
          {
            name: "Date labels in file tree",
            desc: "For dated notes (YYYY-MM-DD_ prefix), strip the prefix from the display name and show the date as a right-aligned tag. Green = this year, yellow = last year, grey = older.",
            control: { type: "toggle", key: "showDateLabels" }
          },
          {
            name: "Persistent path bar",
            desc: "Show a permanent breadcrumb bar (Folder / Title) below the view header in the editor. Right-click the bar to hide it; re-enable from the tab's \u2026 menu.",
            control: { type: "toggle", key: "showPathBar" }
          },
          {
            name: "File-type icons",
            desc: "Show file-type icons for non-markdown files in the file tree (uses the file-icons/vscode icon set).",
            control: { type: "toggle", key: "showFileIcons" }
          },
          {
            name: "Markdown file icon",
            desc: "Also show a document icon next to markdown (.md) files in the file tree.",
            control: { type: "toggle", key: "showMarkdownIcon" }
          }
        ]
      },
      {
        type: "group",
        heading: "Sort rules",
        items: [
          {
            name: "Sort rules",
            desc: 'Configure sort order per folder. Use "/" for the vault root and "*" as the default for all other folders.',
            render: (_setting, group) => {
              this.renderSortSection(group.listEl);
            }
          }
        ]
      },
      {
        type: "group",
        heading: "Folder icons",
        items: [
          {
            name: "Folder icons",
            desc: "Apply a Lucide icon and/or colour to a folder by name or path. Icon names from lucide.dev.",
            render: (_setting, group) => {
              this.renderIconSection(group.listEl);
            }
          }
        ]
      },
      {
        type: "group",
        heading: "Raw JSON",
        items: [
          {
            name: "Raw JSON",
            desc: "Advanced: edit the full settings JSON directly. Changes take effect on save.",
            render: (_setting, group) => {
              this.renderJsonSection(group.listEl);
            }
          }
        ]
      }
    ];
  }
  getControlValue(key) {
    return this.plugin.settings[key];
  }
  async setControlValue(key, value) {
    this.plugin.settings[key] = value;
    await this.plugin.saveSettings();
    this.onSettingChanged(key);
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Vault Organiser" });
    containerEl.createEl("h3", { text: "Features" });
    new import_obsidian4.Setting(containerEl).setName("Focus existing tab").setDesc(
      "When opening a file that is already open in a tab, switch to that tab instead of opening a duplicate."
    ).addToggle(
      (t) => t.setValue(this.plugin.settings.focusExistingTab).onChange(async (v) => {
        this.plugin.settings.focusExistingTab = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Dated notes as default").setDesc(
      'When enabled, the standard "Create new note" commands create YYYY-MM-DD_.md with template and title focus instead of Untitled.'
    ).addToggle(
      (t) => t.setValue(this.plugin.settings.autoDatePrefix).onChange(async (v) => {
        this.plugin.settings.autoDatePrefix = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Apply note template on creation").setDesc(
      "Fill new empty .md files from the template below (replaces Templater). Skips scratch, templates, and date-prefix excluded folders."
    ).addToggle(
      (t) => t.setValue(this.plugin.settings.applyNoteTemplate).onChange(async (v) => {
        this.plugin.settings.applyNoteTemplate = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Note template path").setDesc(
      'Vault path to the template file applied to new empty notes (e.g. templates/note.md). Use date.now("FORMAT") for timestamps.'
    ).addText(
      (t) => t.setValue(this.plugin.settings.noteTemplatePath).setPlaceholder("templates/note.md").onChange(async (v) => {
        this.plugin.settings.noteTemplatePath = v.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Track path history").setDesc(
      "On rename or move, append the previous vault path and timestamp to a path-history list in frontmatter."
    ).addToggle(
      (t) => t.setValue(this.plugin.settings.trackPathHistory).onChange(async (v) => {
        this.plugin.settings.trackPathHistory = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Path history max entries").setDesc(
      "Maximum path-history entries kept per note. Oldest entries are dropped when exceeded."
    ).addText(
      (t) => {
        var _a;
        return t.setValue(String((_a = this.plugin.settings.pathHistoryMaxEntries) != null ? _a : 50)).onChange(async (v) => {
          const n = parseInt(v, 10);
          if (!Number.isFinite(n) || n < 1) return;
          this.plugin.settings.pathHistoryMaxEntries = n;
          await this.plugin.saveSettings();
        });
      }
    );
    new import_obsidian4.Setting(containerEl).setName("Date prefix - excluded folders").setDesc(
      "Comma-separated folder names where the auto date prefix is skipped (e.g. folders handled by zk-prefixer)."
    ).addText(
      (t) => {
        var _a;
        return t.setValue(((_a = this.plugin.settings.autoDatePrefixExcludeFolders) != null ? _a : []).join(", ")).onChange(async (v) => {
          this.plugin.settings.autoDatePrefixExcludeFolders = v.split(",").map((s) => s.trim()).filter(Boolean);
          await this.plugin.saveSettings();
        });
      }
    );
    new import_obsidian4.Setting(containerEl).setName("Date labels in file tree").setDesc(
      "For dated notes (YYYY-MM-DD_ prefix), strip the prefix from the display name and show the date as a right-aligned tag. Green = this year, yellow = last year, grey = older."
    ).addToggle(
      (t) => t.setValue(this.plugin.settings.showDateLabels).onChange(async (v) => {
        this.plugin.settings.showDateLabels = v;
        await this.plugin.saveSettings();
        this.plugin.requestDateLabelRefresh();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Persistent path bar").setDesc(
      "Show a permanent breadcrumb bar (Folder / Title) below the view header in the editor. Right-click the bar to hide it; re-enable from the tab's \u2026 menu."
    ).addToggle(
      (t) => t.setValue(this.plugin.settings.showPathBar).onChange(async (v) => {
        this.plugin.settings.showPathBar = v;
        await this.plugin.saveSettings();
        refreshAllPathBars(this.plugin);
      })
    );
    new import_obsidian4.Setting(containerEl).setName("File-type icons").setDesc(
      "Show file-type icons for non-markdown files in the file tree (uses the file-icons/vscode icon set)."
    ).addToggle(
      (t) => t.setValue(this.plugin.settings.showFileIcons).onChange(async (v) => {
        this.plugin.settings.showFileIcons = v;
        await this.plugin.saveSettings();
        this.plugin.requestIconRefresh();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Markdown file icon").setDesc(
      "Also show a document icon next to markdown (.md) files in the file tree."
    ).addToggle(
      (t) => t.setValue(this.plugin.settings.showMarkdownIcon).onChange(async (v) => {
        this.plugin.settings.showMarkdownIcon = v;
        await this.plugin.saveSettings();
        this.plugin.requestIconRefresh();
      })
    );
    containerEl.createEl("h3", { text: "Sort rules" });
    this.renderSortSection(containerEl);
    containerEl.createEl("h3", { text: "Folder icons" });
    this.renderIconSection(containerEl);
    containerEl.createEl("h3", { text: "Raw JSON" });
    this.renderJsonSection(containerEl);
  }
  onSettingChanged(key) {
    switch (key) {
      case "showDateLabels":
        this.plugin.requestDateLabelRefresh();
        break;
      case "showPathBar":
        refreshAllPathBars(this.plugin);
        break;
      case "showFileIcons":
      case "showMarkdownIcon":
        this.plugin.requestIconRefresh();
        break;
    }
  }
  refreshSettingsTab() {
    if (this.settingItems.length > 0) {
      this.update();
      return;
    }
    this.display();
  }
  renderSortSection(containerEl) {
    containerEl.createEl("p", {
      text: 'Configure sort order per folder. Use "/" for the vault root and "*" as the default for all other folders.',
      cls: "setting-item-description"
    });
    const sortTable = containerEl.createDiv({ cls: "vault-organiser-table" });
    this.renderSortRows(sortTable);
    new import_obsidian4.Setting(containerEl).addButton((btn) => {
      btn.setButtonText("Add sort rule").onClick(async () => {
        this.plugin.settings.sort[""] = { order: "name-asc" };
        await this.plugin.saveSettings();
        this.refreshSettingsTab();
      });
    });
  }
  renderIconSection(containerEl) {
    containerEl.createEl("p", {
      text: "Apply a Lucide icon and/or colour to a folder by name or path. Icon names from lucide.dev.",
      cls: "setting-item-description"
    });
    const iconTable = containerEl.createDiv({ cls: "vault-organiser-table" });
    this.renderIconRows(iconTable);
    new import_obsidian4.Setting(containerEl).addButton((btn) => {
      btn.setButtonText("Add icon rule").onClick(async () => {
        this.plugin.settings.icons[""] = { icon: "star", color: "#e8a838" };
        await this.plugin.saveSettings();
        this.refreshSettingsTab();
      });
    });
  }
  renderJsonSection(containerEl) {
    containerEl.createEl("p", {
      text: "Advanced: edit the full settings JSON directly. Changes take effect on save.",
      cls: "setting-item-description"
    });
    const jsonArea = containerEl.createEl("textarea", {
      cls: "vault-organiser-json"
    });
    jsonArea.value = JSON.stringify(this.plugin.settings, null, 2);
    jsonArea.rows = 20;
    new import_obsidian4.Setting(containerEl).addButton((btn) => {
      btn.setButtonText("Save JSON").setCta().onClick(async () => {
        try {
          const parsed = JSON.parse(jsonArea.value);
          this.plugin.settings = parsed;
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
          new import_obsidian4.Notice("Vault Organiser: settings saved.");
          this.refreshSettingsTab();
        } catch (e) {
          new import_obsidian4.Notice("Vault Organiser: invalid JSON - " + e.message);
        }
      });
    });
  }
  // ── Sort row renderer ─────────────────────────────────────────────────────
  renderSortRows(container) {
    container.empty();
    for (const [path, conf] of Object.entries(this.plugin.settings.sort)) {
      this.renderSortRow(container, path, conf);
    }
  }
  renderSortRow(container, path, conf) {
    const row = container.createDiv({ cls: "vault-organiser-row" });
    new import_obsidian4.Setting(row).setName("Folder path").addText((t) => {
      t.setValue(path).setPlaceholder('e.g. "/" or "EI" or "*"');
      t.onChange(() => {
      });
      t.inputEl.addEventListener("blur", async () => {
        const newPath = t.getValue().trim();
        if (newPath === path) return;
        delete this.plugin.settings.sort[path];
        this.plugin.settings.sort[newPath] = conf;
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian4.Setting(row).setName("Interleave files & folders").setDesc("Mix files and folders in one sorted list").addToggle(
      (t) => {
        var _a;
        return t.setValue((_a = conf.interleave) != null ? _a : false).onChange(async (v) => {
          conf.interleave = v;
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
        });
      }
    );
    new import_obsidian4.Setting(row).setName("Sort order").setDesc("Applied to the whole list when interleaved, or as fallback").addDropdown((d) => {
      var _a;
      for (const [val, label] of Object.entries(SORT_ORDER_OPTIONS)) {
        d.addOption(val, label);
      }
      d.setValue((_a = conf.order) != null ? _a : "name-asc").onChange(async (v) => {
        conf.order = v;
        await this.plugin.saveSettings();
        this.plugin.requestFileExplorerSort();
      });
    });
    new import_obsidian4.Setting(row).setName("Folders sort order").setDesc("Only used when not interleaved").addDropdown((d) => {
      var _a;
      d.addOption("", "(use default above)");
      for (const [val, label] of Object.entries(SORT_ORDER_OPTIONS)) {
        d.addOption(val, label);
      }
      d.setValue((_a = conf.foldersOrder) != null ? _a : "").onChange(async (v) => {
        if (v === "") delete conf.foldersOrder;
        else conf.foldersOrder = v;
        await this.plugin.saveSettings();
        this.plugin.requestFileExplorerSort();
      });
    });
    new import_obsidian4.Setting(row).setName("Files sort order").setDesc("Only used when not interleaved").addDropdown((d) => {
      var _a;
      d.addOption("", "(use default above)");
      for (const [val, label] of Object.entries(SORT_ORDER_OPTIONS)) {
        d.addOption(val, label);
      }
      d.setValue((_a = conf.filesOrder) != null ? _a : "").onChange(async (v) => {
        if (v === "") delete conf.filesOrder;
        else conf.filesOrder = v;
        await this.plugin.saveSettings();
        this.plugin.requestFileExplorerSort();
      });
    });
    new import_obsidian4.Setting(row).setName("Pin to top").setDesc("Comma-separated names pinned above main list").addText(
      (t) => {
        var _a;
        return t.setValue(((_a = conf.pinFirst) != null ? _a : []).join(", ")).onChange(async (v) => {
          conf.pinFirst = v.split(",").map((s) => s.trim()).filter(Boolean);
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
        });
      }
    );
    new import_obsidian4.Setting(row).setName("Pin to bottom").setDesc("Comma-separated names pinned below main list (above divider)").addText(
      (t) => {
        var _a;
        return t.setValue(((_a = conf.pinLast) != null ? _a : []).join(", ")).onChange(async (v) => {
          conf.pinLast = v.split(",").map((s) => s.trim()).filter(Boolean);
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
        });
      }
    );
    new import_obsidian4.Setting(row).setName("Below divider").setDesc("Comma-separated names shown after a visual divider line").addText(
      (t) => {
        var _a;
        return t.setValue(((_a = conf.belowDivider) != null ? _a : []).join(", ")).onChange(async (v) => {
          conf.belowDivider = v.split(",").map((s) => s.trim()).filter(Boolean);
          await this.plugin.saveSettings();
          this.plugin.requestFileExplorerSort();
        });
      }
    );
    new import_obsidian4.Setting(row).addButton(
      (btn) => btn.setIcon("trash").setWarning().setTooltip("Remove this sort rule").onClick(async () => {
        delete this.plugin.settings.sort[path];
        await this.plugin.saveSettings();
        this.plugin.requestFileExplorerSort();
        row.remove();
      })
    );
    row.createEl("hr", { cls: "vault-organiser-row-sep" });
  }
  // ── Icon row renderer ─────────────────────────────────────────────────────
  renderIconRows(container) {
    container.empty();
    for (const [name, conf] of Object.entries(this.plugin.settings.icons)) {
      this.renderIconRow(container, name, conf);
    }
  }
  renderIconRow(container, name, conf) {
    const row = container.createDiv({ cls: "vault-organiser-row" });
    const previewEl = row.createDiv({ cls: "vault-organiser-icon-preview" });
    const updatePreview = () => {
      previewEl.empty();
      if (conf.icon) {
        (0, import_obsidian4.setIcon)(previewEl, conf.icon);
        if (conf.color) previewEl.style.color = conf.color;
      }
    };
    updatePreview();
    new import_obsidian4.Setting(row).setName("Folder name or path").addText((t) => {
      t.setValue(name).setPlaceholder("e.g. EI or Personal");
      t.inputEl.addEventListener("blur", async () => {
        const newName = t.getValue().trim();
        if (newName === name) return;
        delete this.plugin.settings.icons[name];
        this.plugin.settings.icons[newName] = conf;
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian4.Setting(row).setName("Icon").setDesc("Lucide icon name (e.g. star, folder-heart, briefcase)").addText(
      (t) => {
        var _a;
        return t.setValue((_a = conf.icon) != null ? _a : "").setPlaceholder("star").onChange(async (v) => {
          conf.icon = v.trim() || void 0;
          updatePreview();
          await this.plugin.saveSettings();
          this.plugin.requestIconRefresh();
        });
      }
    );
    new import_obsidian4.Setting(row).setName("Colour").addColorPicker(
      (cp) => {
        var _a;
        return cp.setValue((_a = conf.color) != null ? _a : "#e8a838").onChange(async (v) => {
          conf.color = v;
          updatePreview();
          await this.plugin.saveSettings();
          this.plugin.requestIconRefresh();
        });
      }
    );
    new import_obsidian4.Setting(row).addButton(
      (btn) => btn.setIcon("trash").setWarning().setTooltip("Remove this icon rule").onClick(async () => {
        delete this.plugin.settings.icons[name];
        await this.plugin.saveSettings();
        this.plugin.requestIconRefresh();
        row.remove();
      })
    );
    row.createEl("hr", { cls: "vault-organiser-row-sep" });
  }
};

// src/types.ts
var DEFAULT_SETTINGS = {
  sort: {
    "/": {
      interleave: false,
      foldersOrder: "name-asc",
      filesOrder: "name-desc",
      pinLast: ["_scratch"],
      belowDivider: ["_archive", "templates", "Excalidraw", "attachments"]
    },
    "*": {
      interleave: true,
      order: "modified-desc"
    }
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
  pathHistoryMaxEntries: 50
};

// src/focus.ts
var import_obsidian5 = require("obsidian");
function focusExistingLeaf(plugin, file) {
  const { workspace } = plugin.app;
  let existingLeaf = null;
  workspace.iterateAllLeaves((leaf) => {
    var _a;
    if (existingLeaf) return;
    const view = leaf.view;
    if (view instanceof import_obsidian5.MarkdownView && ((_a = view.file) == null ? void 0 : _a.path) === file.path) {
      existingLeaf = leaf;
    }
  });
  if (existingLeaf) {
    workspace.revealLeaf(existingLeaf);
    workspace.setActiveLeaf(existingLeaf, { focus: true });
    return true;
  }
  return false;
}
function installFocusExistingPatch(plugin) {
  const { workspace } = plugin.app;
  const uninstall = around(workspace.constructor.prototype, {
    openLinkText(original) {
      return async function(linktext, sourcePath, newLeaf, openViewState) {
        if (newLeaf && newLeaf !== false) {
          return original.call(this, linktext, sourcePath, newLeaf, openViewState);
        }
        if (!plugin.settings.focusExistingTab) {
          return original.call(this, linktext, sourcePath, newLeaf, openViewState);
        }
        const file = plugin.app.metadataCache.getFirstLinkpathDest(
          linktext.split("#")[0],
          // strip heading anchors
          sourcePath
        );
        if (file instanceof import_obsidian5.TFile) {
          if (focusExistingLeaf(plugin, file)) return;
        }
        return original.call(this, linktext, sourcePath, newLeaf, openViewState);
      };
    }
  });
  return uninstall;
}

// src/newfile.ts
var import_obsidian7 = require("obsidian");

// src/notetemplate.ts
var import_obsidian6 = require("obsidian");

// src/notetemplate-logic.ts
var ALWAYS_EXCLUDED_FOLDERS = /* @__PURE__ */ new Set(["templates"]);
function shouldSkipFolderForNewNoteAutomation(folderName, excludeFolders = ["scratch"]) {
  if (ALWAYS_EXCLUDED_FOLDERS.has(folderName)) return true;
  return new Set(excludeFolders).has(folderName);
}

// src/notetemplate.ts
var TEMPLATER_DATE_RE = /<%\s*tp\.date\.now\(["']([^"']+)["']\)\s*%>/g;
var TEMPLATER_CURSOR_RE = /<%\s*tp\.file\.cursor\([^)]*\)\s*%>\n?/g;
var DATE_NOW_RE = /date\.now\(["']([^"']+)["']\)/g;
function shouldSkipNewNoteAutomationForFolder(plugin, folder) {
  var _a;
  return shouldSkipFolderForNewNoteAutomation(
    folder.name,
    (_a = plugin.settings.autoDatePrefixExcludeFolders) != null ? _a : ["scratch"]
  );
}
function shouldSkipNewNoteAutomation(plugin, file) {
  if (file.extension !== "md") return true;
  if (file.basename.startsWith("_")) return true;
  const parent = file.parent;
  if (!parent) return true;
  return shouldSkipNewNoteAutomationForFolder(plugin, parent);
}
function expandTemplate(raw) {
  let expanded = raw.replace(TEMPLATER_CURSOR_RE, "");
  const expandDate = (_match, fmt) => (0, import_obsidian6.moment)().format(fmt);
  expanded = expanded.replace(DATE_NOW_RE, expandDate);
  expanded = expanded.replace(TEMPLATER_DATE_RE, expandDate);
  return expanded;
}
async function loadNoteTemplate(plugin) {
  var _a;
  const path = (_a = plugin.settings.noteTemplatePath) == null ? void 0 : _a.trim();
  if (!path) return null;
  const file = plugin.app.vault.getFileByPath(path);
  if (!file) {
    console.warn(`[vault-organiser] note template not found: ${path}`);
    return null;
  }
  try {
    return expandTemplate(await plugin.app.vault.read(file));
  } catch (e) {
    console.warn("[vault-organiser] failed to read note template:", e);
    return null;
  }
}
async function getInitialNoteContent(plugin, folder) {
  var _a;
  if (!plugin.settings.applyNoteTemplate) return "";
  if (shouldSkipNewNoteAutomationForFolder(plugin, folder)) return "";
  return (_a = await loadNoteTemplate(plugin)) != null ? _a : "";
}
async function applyNoteTemplateIfEmpty(plugin, file) {
  if (!plugin.settings.applyNoteTemplate) return false;
  if (shouldSkipNewNoteAutomation(plugin, file)) return false;
  let content;
  try {
    content = await plugin.app.vault.read(file);
  } catch (e) {
    return false;
  }
  if (content.trim().length > 0) return false;
  const template = await loadNoteTemplate(plugin);
  if (!template) return false;
  try {
    await plugin.app.vault.modify(file, template);
    return true;
  } catch (e) {
    console.warn("[vault-organiser] failed to apply note template:", e);
    return false;
  }
}
function installNoteTemplate(plugin) {
  plugin.registerEvent(
    plugin.app.vault.on("create", (abstractFile) => {
      if (!(abstractFile instanceof import_obsidian6.TFile)) return;
      void applyNoteTemplateIfEmpty(plugin, abstractFile);
    })
  );
}

// src/newfile-logic.ts
var UNTITLED_BASENAME_RE = /^Untitled(\s+\d+)?$/;
function buildDatedNoteBasename(existingBasename, datePrefix) {
  const prefix = datePrefix != null ? datePrefix : formatDatePrefix(/* @__PURE__ */ new Date());
  if (!existingBasename || UNTITLED_BASENAME_RE.test(existingBasename)) {
    return prefix;
  }
  return prefix + existingBasename;
}
function formatDatePrefix(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}_`;
}
function resolveUniqueDatedPath(dir, datedBasename, exists) {
  const normalizedDir = dir && dir !== "/" ? dir.endsWith("/") ? dir : `${dir}/` : "";
  let path = `${normalizedDir}${datedBasename}.md`;
  let counter = 1;
  while (exists(path)) {
    path = `${normalizedDir}${datedBasename} ${counter}.md`;
    counter++;
  }
  return path;
}
function isUntitledBasename(basename) {
  return UNTITLED_BASENAME_RE.test(basename);
}
function shouldInterceptNewMarkdownBasename(filename) {
  if (!filename) return true;
  const basename = filename.replace(/\.md$/i, "");
  return isUntitledBasename(basename);
}
var CREATE_DATED_NOTE_COMMAND = "vault-organiser:create-dated-note";

// src/newfile.ts
var DATE_PREFIX_RE = /^\d{4}-\d{2}-\d{2}_/;
var PATCHED_COMMANDS = [
  "file-explorer:new-file",
  "file-explorer:new-file-in-new-pane"
];
var originalCallbacks = /* @__PURE__ */ new Map();
var originalCheckCallbacks = /* @__PURE__ */ new Map();
function allocateDatedPath(plugin, folder, basename) {
  const datedBasename = buildDatedNoteBasename(basename, formatDatePrefix(/* @__PURE__ */ new Date()));
  const dir = folder.path && folder.path !== "/" ? folder.path : "";
  return resolveUniqueDatedPath(
    dir,
    datedBasename,
    (path) => Boolean(plugin.app.vault.getAbstractFileByPath(path))
  );
}
function resolveDatedBasenameInFolder(plugin, folder, filename) {
  const fullPath = allocateDatedPath(plugin, folder, filename == null ? void 0 : filename.replace(/\.md$/i, ""));
  const leaf = fullPath.includes("/") ? fullPath.slice(fullPath.lastIndexOf("/") + 1) : fullPath;
  return leaf.replace(/\.md$/i, "");
}
function folderForMarkdownPath(plugin, path) {
  const segments = path.split("/");
  segments.pop();
  const parentPath = segments.join("/");
  if (!parentPath) return plugin.app.vault.getRoot();
  return plugin.app.vault.getFolderByPath(parentPath);
}
async function datedMarkdownContents(plugin, folder, contents) {
  if (contents !== void 0 && contents.length > 0) return contents;
  return getInitialNoteContent(plugin, folder);
}
function findMarkdownViewForPath(plugin, filePath) {
  let found = null;
  plugin.app.workspace.iterateAllLeaves((leaf) => {
    var _a;
    if (found) return;
    const v = leaf.view;
    if (v instanceof import_obsidian7.MarkdownView && ((_a = v.file) == null ? void 0 : _a.path) === filePath) {
      found = v;
    }
  });
  return found;
}
function focusInlineTitleAfterPrefix(plugin, file) {
  let attempts = 0;
  const maxAttempts = 30;
  const selectTitlePortion = (titleEl) => {
    var _a;
    const text = (_a = titleEl.textContent) != null ? _a : "";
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
    const contentEl = view.contentEl;
    if (!contentEl) {
      if (attempts < maxAttempts) requestAnimationFrame(tryFocus);
      return;
    }
    const titleEl = contentEl.querySelector(".inline-title");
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
    const cmContent = contentEl.querySelector(".cm-content");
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
var pendingCreates = /* @__PURE__ */ new Set();
function trackPendingCreate(filePath) {
  pendingCreates.add(filePath);
  setTimeout(() => pendingCreates.delete(filePath), 1e4);
}
function scheduleTitleFocus(plugin, file) {
  trackPendingCreate(file.path);
  focusInlineTitleAfterPrefix(plugin, file);
}
async function createDatedNote(plugin, openInNewPane = false) {
  var _a;
  const activeFile = plugin.app.workspace.getActiveFile();
  const parent = plugin.app.fileManager.getNewFileParent((_a = activeFile == null ? void 0 : activeFile.path) != null ? _a : "");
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
function runOriginalNewFile(commandId) {
  var _a;
  const check = originalCheckCallbacks.get(commandId);
  if (check) {
    check(false);
    return;
  }
  (_a = originalCallbacks.get(commandId)) == null ? void 0 : _a();
}
function patchCommand(plugin, commandId) {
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
    cmd.checkCallback = (checking) => {
      var _a;
      if (checking) {
        return (_a = original(checking)) != null ? _a : true;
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
function patchNewFileCommands(plugin) {
  let patched = 0;
  for (const commandId of PATCHED_COMMANDS) {
    if (patchCommand(plugin, commandId)) patched++;
  }
  return patched;
}
function restoreNewFileCommands(app) {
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
function scheduleNewFileCommandPatch(plugin) {
  const tryPatch = () => patchNewFileCommands(plugin);
  tryPatch();
  plugin.app.workspace.onLayoutReady(() => {
    if (tryPatch() < PATCHED_COMMANDS.length) {
      window.setTimeout(() => tryPatch(), 500);
    }
  });
}
function installFileManagerCreatePatch(plugin) {
  const proto = import_obsidian7.FileManager.prototype;
  const patches = {
    createNewFile(original) {
      return async function(location, filename, extension, contents) {
        const ext = extension != null ? extension : "md";
        if (plugin.settings.autoDatePrefix && ext === "md" && shouldInterceptNewMarkdownBasename(filename)) {
          const folder = location != null ? location : plugin.app.vault.getRoot();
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
    }
  };
  if (typeof proto.createNewMarkdownFile === "function") {
    patches.createNewMarkdownFile = function(original) {
      return async function(location, filename, contents) {
        if (plugin.settings.autoDatePrefix && shouldInterceptNewMarkdownBasename(filename)) {
          if (!shouldSkipNewNoteAutomationForFolder(plugin, location)) {
            const datedBasename = resolveDatedBasenameInFolder(plugin, location, filename);
            const mdName = datedBasename.endsWith(".md") ? datedBasename : `${datedBasename}.md`;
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
    patches.createAndOpenMarkdownFile = function(original) {
      return async function(path, location) {
        var _a, _b;
        let datedPath = null;
        if (plugin.settings.autoDatePrefix && /\.md$/i.test(path)) {
          const basename = (_b = (_a = path.split("/").pop()) == null ? void 0 : _a.replace(/\.md$/i, "")) != null ? _b : "";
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
function installNewFilePrefixer(plugin) {
  plugin.register(installFileManagerCreatePatch(plugin));
  scheduleNewFileCommandPatch(plugin);
  plugin.register(() => restoreNewFileCommands(plugin.app));
  plugin.addCommand({
    id: CREATE_DATED_NOTE_COMMAND.replace("vault-organiser:", ""),
    name: "Create dated note",
    callback: () => {
      if (!plugin.settings.autoDatePrefix) return;
      void createDatedNote(plugin, false);
    }
  });
  plugin.registerEvent(
    plugin.app.workspace.on("file-open", (file) => {
      if (!file) return;
      if (!pendingCreates.has(file.path)) return;
      if (!DATE_PREFIX_RE.test(file.basename)) return;
      pendingCreates.delete(file.path);
      focusInlineTitleAfterPrefix(plugin, file);
    })
  );
}

// src/pathhistory.ts
var import_obsidian8 = require("obsidian");
var PATH_HISTORY_KEY = "path-history";
function normalizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const result = [];
  for (const item of raw) {
    if (typeof item === "string" && item.trim()) {
      result.push({ path: item.trim(), moved: "" });
      continue;
    }
    if (!item || typeof item !== "object") continue;
    const path = item.path;
    if (typeof path !== "string" || !path.trim()) continue;
    const moved = item.moved;
    result.push({
      path: path.trim(),
      moved: typeof moved === "string" ? moved : ""
    });
  }
  return result;
}
async function recordPathHistory(plugin, file, oldPath) {
  var _a;
  if (!plugin.settings.trackPathHistory) return;
  if (file.extension !== "md") return;
  if (!oldPath || oldPath === file.path) return;
  if (oldPath.startsWith(".obsidian/")) return;
  const maxEntries = Math.max(1, (_a = plugin.settings.pathHistoryMaxEntries) != null ? _a : 50);
  try {
    await plugin.app.fileManager.processFrontMatter(file, (frontmatter) => {
      const history = normalizeHistory(frontmatter[PATH_HISTORY_KEY]);
      if (history.some((entry) => entry.path === oldPath)) return;
      history.push({
        path: oldPath,
        moved: (0, import_obsidian8.moment)().format("YYYY-MM-DD HH:mm")
      });
      if (history.length > maxEntries) {
        history.splice(0, history.length - maxEntries);
      }
      frontmatter[PATH_HISTORY_KEY] = history;
    });
  } catch (e) {
    console.warn("[vault-organiser] failed to record path history:", e);
  }
}
function installPathHistory(plugin) {
  plugin.registerEvent(
    plugin.app.vault.on("rename", (file, oldPath) => {
      if (!(file instanceof import_obsidian8.TFile)) return;
      void recordPathHistory(plugin, file, oldPath);
    })
  );
}

// src/datelabels.ts
var DATE_RE = /^(\d{4})-(\d{2})-(\d{2})_(.+)$/;
var THIS_YEAR = (/* @__PURE__ */ new Date()).getFullYear().toString();
var LAST_YEAR = ((/* @__PURE__ */ new Date()).getFullYear() - 1).toString();
var TAG_CLASS = "vo-date-tag";
var TITLE_MODIFIED_ATTR = "data-vo-title-set";
function applyDateLabelToEl(titleEl, contentSelector, enabled) {
  var _a, _b, _c, _d, _e, _f;
  const path = (_a = titleEl.getAttribute("data-path")) != null ? _a : "";
  const rawName = (_c = (_b = path.split("/").pop()) == null ? void 0 : _b.replace(/\.md$/, "")) != null ? _c : "";
  const m = DATE_RE.exec(rawName);
  (_d = titleEl.querySelector(`.${TAG_CLASS}`)) == null ? void 0 : _d.remove();
  const contentEl = titleEl.querySelector(contentSelector);
  if (contentEl && contentEl.hasAttribute(TITLE_MODIFIED_ATTR)) {
    contentEl.textContent = (_e = contentEl.getAttribute(TITLE_MODIFIED_ATTR)) != null ? _e : contentEl.textContent;
    contentEl.removeAttribute(TITLE_MODIFIED_ATTR);
  }
  if (!enabled || !m) return;
  const [, year, month, day, rest] = m;
  if (contentEl) {
    const original = (_f = contentEl.textContent) != null ? _f : "";
    if (!contentEl.hasAttribute(TITLE_MODIFIED_ATTR)) {
      contentEl.setAttribute(TITLE_MODIFIED_ATTR, original);
    }
    contentEl.textContent = rest;
  }
  const tag = titleEl.createEl("span", {
    cls: TAG_CLASS,
    text: `${year}-${month}-${day}`
  });
  if (year === THIS_YEAR) {
    tag.addClass("vo-date-tag--this-year");
  } else if (year === LAST_YEAR) {
    tag.addClass("vo-date-tag--last-year");
  }
}
function applyDateLabels(fileExplorerLeaf, enabled) {
  var _a;
  const container = (_a = fileExplorerLeaf.view) == null ? void 0 : _a.containerEl;
  if (!container) return;
  for (const titleEl of Array.from(
    container.querySelectorAll(".nav-file-title")
  )) {
    applyDateLabelToEl(titleEl, ".nav-file-title-content", enabled);
  }
  for (const titleEl of Array.from(
    container.querySelectorAll(".nav-folder-title")
  )) {
    applyDateLabelToEl(titleEl, ".nav-folder-title-content", enabled);
  }
}
function installDateLabelObserver(plugin) {
  let observer = null;
  let applying = false;
  const applyWithGuard = (leaf) => {
    var _a;
    if (applying) return;
    applying = true;
    observer == null ? void 0 : observer.disconnect();
    try {
      applyDateLabels(leaf, plugin.settings.showDateLabels);
    } finally {
      applying = false;
      const container = (_a = leaf.view) == null ? void 0 : _a.containerEl;
      if (container && observer) {
        observer.observe(container, { childList: true, subtree: true });
      }
    }
  };
  const setup = () => {
    var _a;
    const leaf = plugin.app.workspace.getLeavesOfType("file-explorer")[0];
    if (!leaf) return;
    const container = (_a = leaf.view) == null ? void 0 : _a.containerEl;
    if (!container) return;
    observer == null ? void 0 : observer.disconnect();
    observer = new MutationObserver(() => {
      applyWithGuard(leaf);
    });
    observer.observe(container, { childList: true, subtree: true });
    applyWithGuard(leaf);
  };
  plugin.app.workspace.onLayoutReady(setup);
  plugin.registerEvent(
    plugin.app.workspace.on("layout-change", setup)
  );
  return () => {
    observer == null ? void 0 : observer.disconnect();
    observer = null;
  };
}

// src/settingssearch.ts
var import_obsidian9 = require("obsidian");
var SettingsSearch = class {
  constructor(plugin) {
    this.resources = [];
    this.results = [];
    this.settingCache = /* @__PURE__ */ new Map();
    this.seen = /* @__PURE__ */ new Set();
    this.searchAppended = false;
    this.activeIndex = -1;
    this.activeSetting = null;
    this.uninstallers = [];
    this.mobileContainers = [];
    this.nativeSearchPresent = false;
    this.plugin = plugin;
    this.appSetting = plugin.app.setting;
    this.scope = new import_obsidian9.Scope(plugin.app.scope);
  }
  install() {
    this.buildDom();
    this.buildScope();
    this.buildSearch();
    this.indexAllTabs();
    this.patchSettings();
  }
  uninstall() {
    var _a, _b;
    for (const u of this.uninstallers) u();
    this.uninstallers = [];
    (_a = this.containerEl) == null ? void 0 : _a.detach();
    (_b = this.resultsContainerEl) == null ? void 0 : _b.detach();
    this.detach();
  }
  buildDom() {
    this.containerEl = createDiv(
      "settings-search-container tom-settings-search-container vertical-tab-header-group"
    );
    this.containerEl.createDiv("vertical-tab-header-group-items").createDiv(
      "vertical-tab-nav-item settings-search-input tom-settings-search-input"
    );
    this.resultsContainerEl = createDiv(
      "settings-search-results-container vertical-tab-content"
    );
    this.resultsContainerEl.createEl("h3", { text: "Tom settings search results" });
    this.resultsEl = this.resultsContainerEl.createDiv("settings-search-results");
  }
  buildSearch() {
    const tempSetting = new import_obsidian9.Setting(createDiv()).addSearch((s) => {
      this.search = s;
    });
    this.containerEl.querySelector(".vertical-tab-nav-item").append(tempSetting.controlEl);
    tempSetting.settingEl.detach();
    this.search.setPlaceholder("tom-search");
    this.search.inputEl.addClass("tom-settings-search-field");
    this.search.onChange((v) => this.onChange(v));
    this.mountSearchContainer();
  }
  /**
   * When Obsidian 1.13+ native settings search is present, mount our box
   * directly below it instead of competing at the top of the sidebar.
   */
  mountSearchContainer() {
    this.containerEl.detach();
    this.nativeSearchPresent = this.detectNativeSettingsSearch();
    const anchor = this.findNativeSearchAnchor();
    if (anchor) {
      anchor.insertAdjacentElement("afterend", this.containerEl);
      return;
    }
    this.appSetting.tabHeadersEl.prepend(this.containerEl);
  }
  detectNativeSettingsSearch() {
    const headers = this.appSetting.tabHeadersEl;
    for (const input of Array.from(
      headers.querySelectorAll("input")
    )) {
      if (this.isTomSearchInput(input)) continue;
      if (input.closest(".search-input-container, .search-input")) return true;
    }
    for (const el of Array.from(
      headers.querySelectorAll(
        ".setting-search, .settings-search, .setting-search-container, [data-setting-search]"
      )
    )) {
      if (el.closest(".tom-settings-search-container")) continue;
      return true;
    }
    return false;
  }
  findNativeSearchAnchor() {
    const headers = this.appSetting.tabHeadersEl;
    for (const group of Array.from(
      headers.querySelectorAll(".vertical-tab-header-group")
    )) {
      if (group.classList.contains("tom-settings-search-container")) continue;
      if (group.querySelector("input, .search-input-container, .setting-search")) {
        return group;
      }
    }
    return null;
  }
  isTomSearchInput(input) {
    return !!input.closest(".tom-settings-search-container");
  }
  buildScope() {
    const move = (delta) => {
      var _a;
      (_a = this.activeSetting) == null ? void 0 : _a.settingEl.removeClass("is-active");
      const len = this.results.length;
      if (!len) return;
      this.activeIndex = ((this.activeIndex + delta) % len + len) % len;
      const result = this.results[this.activeIndex];
      this.activeSetting = this.getOrBuildCachedSetting(result);
      this.activeSetting.settingEl.addClass("is-active");
      this.activeSetting.settingEl.scrollIntoView({
        behavior: "auto",
        block: "nearest"
      });
    };
    this.scope.register([], "ArrowDown", () => move(1));
    this.scope.register(["Ctrl"], "N", () => move(1));
    this.scope.register([], "ArrowUp", () => move(-1));
    this.scope.register(["Ctrl"], "P", () => move(-1));
    this.scope.register([], "Enter", () => {
      if (this.activeSetting && this.results[this.activeIndex]) {
        this.jumpToResult(this.results[this.activeIndex]);
      }
    });
  }
  indexAllTabs() {
    const all = [...this.appSetting.settingTabs, ...this.appSetting.pluginTabs];
    let i = 0;
    const next = () => {
      if (i >= all.length) return;
      const tab = all[i++];
      if (!this.seen.has(tab.id)) this.indexTab(tab);
      setTimeout(next, 0);
    };
    setTimeout(next, 0);
  }
  async indexTab(tab) {
    var _a, _b, _c, _d, _e, _f;
    try {
      await tab.display();
    } catch (e) {
      return;
    }
    const items = tab.containerEl.querySelectorAll(
      ".setting-item:not(.setting-item-header)"
    );
    for (const el of Array.from(items)) {
      const text = (_b = (_a = el.querySelector(".setting-item-name")) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim();
      if (!text) continue;
      const desc = (_d = (_c = el.querySelector(".setting-item-description")) == null ? void 0 : _c.innerHTML) != null ? _d : "";
      this.resources.push({ tab: tab.id, name: tab.name, text, desc });
    }
    this.seen.add(tab.id);
    if (((_e = this.appSetting.activeTab) == null ? void 0 : _e.id) !== tab.id) {
      tab.containerEl.detach();
      (_f = tab.hide) == null ? void 0 : _f.call(tab);
    }
  }
  removeTabFromIndex(tabId) {
    for (const [res] of this.settingCache) {
      if (res.tab === tabId) this.settingCache.delete(res);
    }
    this.resources = this.resources.filter((r) => r.tab !== tabId);
    this.seen.delete(tabId);
  }
  patchSettings() {
    const self = this;
    const setting = this.appSetting;
    this.uninstallers.push(
      around(setting, {
        onOpen(next) {
          return function() {
            next.call(this);
            self.mountSearchContainer();
            if (!import_obsidian9.Platform.isMobile) {
              for (const tab of self.appSetting.pluginTabs) {
                if (!self.seen.has(tab.id)) self.indexTab(tab);
              }
              if (!self.nativeSearchPresent) {
                self.search.inputEl.focus();
              }
            }
          };
        }
      })
    );
    this.uninstallers.push(
      around(setting, {
        addSettingTab(next) {
          return function(tab) {
            next.call(this, tab);
            if ((tab == null ? void 0 : tab.id) && !self.seen.has(tab.id)) self.indexTab(tab);
          };
        }
      })
    );
    this.uninstallers.push(
      around(setting, {
        removeSettingTab(next) {
          return function(tab) {
            next.call(this, tab);
            if (setting.isPluginSettingTab(tab)) {
              self.removeTabFromIndex(tab.id);
            }
          };
        }
      })
    );
    this.uninstallers.push(
      around(setting, {
        openTab(next) {
          return function(tab) {
            self.clearSearchState();
            next.call(this, tab);
          };
        },
        openTabById(next) {
          return function(id) {
            self.clearSearchState();
            next.call(this, id);
          };
        },
        onClose(next) {
          return function() {
            if (import_obsidian9.Platform.isMobile) self.detach();
            next.call(this);
          };
        }
      })
    );
  }
  onChange(value) {
    var _a;
    if (!value) {
      this.detach();
      this.plugin.app.keymap.popScope(this.scope);
      return;
    }
    if (!this.searchAppended) {
      this.activeIndex = -1;
      const keymap = this.plugin.app.keymap;
      keymap.popScope(this.scope);
      keymap.pushScope(this.scope);
      if (this.activeSetting) {
        this.activeSetting.settingEl.removeClass("is-active");
        this.activeSetting = null;
      }
      if (!import_obsidian9.Platform.isMobile) {
        (_a = this.appSetting.activeTab) == null ? void 0 : _a.navEl.removeClass("is-active");
        this.appSetting.tabContentContainer.empty();
        this.appSetting.tabContentContainer.append(this.resultsContainerEl);
      } else {
        const headers = this.appSetting.tabHeadersEl.querySelectorAll(
          ".vertical-tab-header-group:not(.settings-search-container)"
        );
        for (const h of Array.from(headers)) {
          this.mobileContainers.push(h);
          h.detach();
        }
        this.appSetting.tabHeadersEl.append(this.resultsContainerEl);
      }
      this.searchAppended = true;
    }
    this.renderResults(this.performSearch(value));
  }
  performSearch(input) {
    var _a;
    const normal = [];
    const hotkeys = [];
    for (const resource of this.resources) {
      const hit = (_a = (0, import_obsidian9.prepareSimpleSearch)(input)(resource.text)) != null ? _a : (0, import_obsidian9.prepareSimpleSearch)(input)(resource.desc);
      if (hit) {
        (resource.tab === "hotkeys" ? hotkeys : normal).push(resource);
      }
    }
    this.results = [...normal, ...hotkeys];
    return this.results;
  }
  renderResults(results) {
    this.resultsEl.empty();
    if (!results.length) {
      this.resultsEl.setText("No results found.");
      return;
    }
    const groups = /* @__PURE__ */ new Map();
    for (const r of results) {
      if (!groups.has(r.tab)) groups.set(r.tab, { name: r.name, items: [] });
      groups.get(r.tab).items.push(r);
    }
    for (const [, group] of groups) {
      const groupEl = this.resultsEl.createDiv("settings-search-result-group");
      new import_obsidian9.Setting(groupEl).setHeading().setName(group.name);
      for (const resource of group.items) {
        groupEl.append(this.getOrBuildCachedSetting(resource).settingEl);
      }
    }
  }
  getOrBuildCachedSetting(resource) {
    if (!this.settingCache.has(resource)) {
      const setting = new import_obsidian9.Setting(createDiv()).setName(resource.text).setDesc(
        createFragment((f) => {
          var _a;
          return f.createDiv().innerHTML = (_a = resource.desc) != null ? _a : "";
        })
      );
      setting.addExtraButton(
        (b) => b.setIcon("arrow-right").setTooltip(`Go to "${resource.text}"`).onClick(() => this.jumpToResult(resource))
      );
      this.settingCache.set(resource, setting);
    }
    return this.settingCache.get(resource);
  }
  jumpToResult(result) {
    var _a;
    this.search.setValue("");
    const keymap = this.plugin.app.keymap;
    keymap.popScope(this.scope);
    this.detach();
    const tab = (_a = this.appSetting.settingTabs.find((t) => t.id === result.tab)) != null ? _a : this.appSetting.pluginTabs.find((t) => t.id === result.tab);
    if (!tab) {
      new import_obsidian9.Notice("Vault Organiser: could not find settings tab.");
      return;
    }
    this.appSetting.openTabById(tab.id);
    setTimeout(() => {
      var _a2, _b;
      try {
        const names = tab.containerEl.querySelectorAll(
          ".setting-item-name"
        );
        const nameEl = Array.from(names).find(
          (n) => {
            var _a3;
            return ((_a3 = n.textContent) == null ? void 0 : _a3.trim()) === result.text;
          }
        );
        if (!nameEl) return;
        const item = nameEl.closest(".setting-item");
        if (!item) return;
        let details = item.closest("details");
        while (details) {
          details.setAttribute("open", "open");
          details = (_b = (_a2 = details.parentElement) == null ? void 0 : _a2.closest("details")) != null ? _b : null;
        }
        item.scrollIntoView({ block: "center" });
        item.addClass("is-flashing");
        setTimeout(() => item.removeClass("is-flashing"), 3e3);
      } catch (e) {
      }
    }, 50);
  }
  detach() {
    if (import_obsidian9.Platform.isDesktop) {
      if (this.searchAppended && this.appSetting.lastTabId) {
        this.appSetting.openTabById(this.appSetting.lastTabId);
      }
    } else {
      this.resultsContainerEl.detach();
      for (const h of this.mobileContainers) {
        this.appSetting.tabHeadersEl.append(h);
      }
      this.mobileContainers = [];
      this.search.setValue("");
    }
    this.searchAppended = false;
  }
  clearSearchState() {
    this.searchAppended = false;
    const keymap = this.plugin.app.keymap;
    keymap.popScope(this.scope);
  }
};

// src/fileicons.ts
var import_obsidian10 = require("obsidian");

// src/fileicons-map.ts
var EXT_ICONS = {
  "+": { f: "fi", c: 60281, col: "#6a9fb5" },
  "-spec._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "-spec.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "-spec.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "-spec.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "-spec.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "-spec.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "-spec.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "-spec.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "-spec.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "-spec.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "-spec.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "-spec.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "-spec.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "-spec.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "-spec.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-spec.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "-spec.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "-spec.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "-spec.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "-spec.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-spec.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-spec.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-spec.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "-spec.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "-spec.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "-spec.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "-spec.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "-specs._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "-specs.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "-specs.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "-specs.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "-specs.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "-specs.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "-specs.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "-specs.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "-specs.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "-specs.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "-specs.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "-specs.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "-specs.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "-specs.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "-specs.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-specs.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "-specs.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "-specs.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "-specs.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "-specs.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-specs.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-specs.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-specs.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "-specs.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "-specs.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "-specs.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "-specs.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "-test._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "-test.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "-test.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "-test.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "-test.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "-test.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "-test.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "-test.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "-test.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "-test.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "-test.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "-test.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "-test.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "-test.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "-test.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-test.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "-test.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "-test.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "-test.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "-test.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-test.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-test.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-test.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "-test.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "-test.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "-test.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "-test.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "-tests._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "-tests.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "-tests.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "-tests.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "-tests.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "-tests.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "-tests.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "-tests.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "-tests.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "-tests.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "-tests.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "-tests.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "-tests.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "-tests.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "-tests.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-tests.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "-tests.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "-tests.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "-tests.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "-tests.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-tests.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-tests.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "-tests.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "-tests.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "-tests.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "-tests.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "-tests.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "1": { f: "fi", c: 59702, col: "#66783e" },
  "1b": { f: "fi", c: 59702, col: "#66783e" },
  "1c": { f: "fi", c: 59702, col: "#66783e" },
  "1has": { f: "fi", c: 59702, col: "#66783e" },
  "1in": { f: "fi", c: 59702, col: "#66783e" },
  "1m": { f: "fi", c: 59702, col: "#66783e" },
  "1s": { f: "fi", c: 59702, col: "#66783e" },
  "1st": { f: "oc", c: 61447, col: "#6a9fb5" },
  "1t": { f: "fi", c: 59702, col: "#66783e" },
  "1x": { f: "fi", c: 59702, col: "#66783e" },
  "2": { f: "fi", c: 59702, col: "#66783e" },
  "2da": { f: "oc", c: 61590, col: "#75b5aa" },
  "3": { f: "fi", c: 59702, col: "#66783e" },
  "3avl": { f: "fi", c: 59702, col: "#66783e" },
  "3bsm": { f: "fi", c: 59702, col: "#66783e" },
  "3c": { f: "fi", c: 59702, col: "#66783e" },
  "3cfgadm": { f: "fi", c: 59702, col: "#66783e" },
  "3dm": { f: "fi", c: 59978, col: "#6a9fb5" },
  "3ds": { f: "fi", c: 59648, col: "#75b5aa" },
  "3gp": { f: "fi", c: 61527, col: "#6a9fb5" },
  "3gpp": { f: "fi", c: 61527, col: "#6a9fb5" },
  "3in": { f: "fi", c: 59702, col: "#66783e" },
  "3m": { f: "fi", c: 59702, col: "#66783e" },
  "3p": { f: "fi", c: 59702, col: "#66783e" },
  "3perl": { f: "fi", c: 59702, col: "#66783e" },
  "3pm": { f: "fi", c: 59702, col: "#66783e" },
  "3qt": { f: "fi", c: 59702, col: "#66783e" },
  "3x": { f: "fi", c: 59702, col: "#66783e" },
  "4": { f: "fi", c: 59702, col: "#66783e" },
  "4dm": { f: "fi", c: 60275, col: "#46788d" },
  "4gl": { f: "mf", c: 61710, col: "#6a9fb5" },
  "4th": { f: "oc", c: 61535, col: "#6a9fb5" },
  "5": { f: "fi", c: 59702, col: "#66783e" },
  "5c": { f: "fi", c: 162, col: "#7f7f7f" },
  "6": { f: "fi", c: 59702, col: "#66783e" },
  "6pl": { f: "fi", c: 59756, col: "#9dc0ce" },
  "6pm": { f: "fi", c: 59756, col: "#4d9085" },
  "7": { f: "fi", c: 59702, col: "#66783e" },
  "7d": { f: "fi", c: 59702, col: "#66783e" },
  "7fs": { f: "fi", c: 59702, col: "#66783e" },
  "7i": { f: "fi", c: 59702, col: "#66783e" },
  "7ipp": { f: "fi", c: 59702, col: "#66783e" },
  "7m": { f: "fi", c: 59702, col: "#66783e" },
  "7p": { f: "fi", c: 59702, col: "#66783e" },
  "7z": { f: "oc", c: 61459, col: "#8f5536" },
  "8": { f: "fi", c: 59702, col: "#66783e" },
  "80386": { f: "fi", c: 60238, col: "#46788d" },
  "8xk": { f: "fa", c: 61932, col: "#8f5536" },
  "8xk.txt": { f: "fa", c: 61932, col: "#8f5536" },
  "8xp": { f: "fa", c: 61932, col: "#8f5536" },
  "8xp.txt": { f: "fa", c: 61932, col: "#8f5536" },
  "9": { f: "fi", c: 59702, col: "#66783e" },
  "9e": { f: "fi", c: 59702, col: "#66783e" },
  "9f": { f: "fi", c: 59702, col: "#66783e" },
  "9p": { f: "fi", c: 59702, col: "#66783e" },
  "9s": { f: "fi", c: 59702, col: "#66783e" },
  "_emacs": { f: "fi", c: 59686, col: "#aa759f" },
  "_js": { f: "mf", c: 61737, col: "#d28445" },
  "_ls": { f: "fi", c: 59668, col: "#46788d" },
  "_spec._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "_spec.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "_spec.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "_spec.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "_spec.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "_spec.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "_spec.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "_spec.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "_spec.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "_spec.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "_spec.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "_spec.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "_spec.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "_spec.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "_spec.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_spec.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "_spec.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "_spec.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "_spec.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "_spec.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_spec.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_spec.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_spec.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "_spec.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "_spec.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "_spec.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "_spec.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "_specs._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "_specs.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "_specs.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "_specs.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "_specs.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "_specs.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "_specs.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "_specs.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "_specs.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "_specs.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "_specs.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "_specs.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "_specs.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "_specs.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "_specs.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_specs.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "_specs.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "_specs.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "_specs.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "_specs.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_specs.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_specs.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_specs.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "_specs.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "_specs.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "_specs.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "_specs.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "_test._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "_test.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "_test.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "_test.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "_test.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "_test.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "_test.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "_test.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "_test.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "_test.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "_test.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "_test.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "_test.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "_test.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "_test.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_test.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "_test.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "_test.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "_test.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "_test.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_test.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_test.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_test.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "_test.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "_test.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "_test.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "_test.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "_tests._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "_tests.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "_tests.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "_tests.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "_tests.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "_tests.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "_tests.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "_tests.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "_tests.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "_tests.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "_tests.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "_tests.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "_tests.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "_tests.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "_tests.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_tests.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "_tests.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "_tests.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "_tests.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "_tests.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_tests.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_tests.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "_tests.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "_tests.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "_tests.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "_tests.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "_tests.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "_tmux.conf": { f: "fi", c: 60044, col: "#90a959" },
  "a": { f: "fi", c: 60239, col: "#90a959" },
  "a+": { f: "fi", c: 60281, col: "#6a9fb5" },
  "a51": { f: "fi", c: 60239, col: "#d28445" },
  "aac": { f: "fa", c: 61480, col: "#4d9085" },
  "ab1": { f: "fi", c: 59982, col: "#90a959" },
  "abap": { f: "fi", c: 59691, col: "#d28445" },
  "abbrev-defs": { f: "fi", c: 59686, col: "#aa759f" },
  "abbrev_defs": { f: "fi", c: 59686, col: "#aa759f" },
  "abc": { f: "fi", c: 59739, col: "#6a9fb5" },
  "abif": { f: "fi", c: 59982, col: "#6a9fb5" },
  "abl": { f: "fi", c: 60124, col: "#90a959" },
  "abnf": { f: "fi", c: 10868, col: "#90a959" },
  "abt": { f: "oc", c: 61457, col: "#825078" },
  "ac3": { f: "fa", c: 61480, col: "#4d9085" },
  "accda": { f: "fi", c: 59882, col: "#7c4426" },
  "accdb": { f: "fi", c: 59882, col: "#8f5536" },
  "accde": { f: "fi", c: 59882, col: "#90a959" },
  "accdr": { f: "fi", c: 59882, col: "#ac4142" },
  "accdt": { f: "fi", c: 59882, col: "#be2f31" },
  "acs": { f: "fi", c: 59995, col: "#6a9fb5" },
  "ad": { f: "fi", c: 60103, col: "#6a9fb5" },
  "ada": { f: "fi", c: 59659, col: "#6a9fb5" },
  "adb": { f: "fi", c: 59659, col: "#6a9fb5" },
  "adml": { f: "oc", c: 61535, col: "#46788d" },
  "admx": { f: "oc", c: 61535, col: "#46788d" },
  "adn": { f: "fi", c: 59882, col: "#be7953" },
  "ado": { f: "fi", c: 59811, col: "#46788d" },
  "adoc": { f: "fi", c: 60103, col: "#6a9fb5" },
  "adp": { f: "fi", c: 59734, col: "#d28445" },
  "ads": { f: "fi", c: 59659, col: "#6a9fb5" },
  "aep": { f: "fi", c: 59891, col: "#cc00a3" },
  "aepx": { f: "oc", c: 61535, col: "#aa759f" },
  "aes": { f: "fi", c: 60274, col: "#cc00a3" },
  "aet": { f: "fi", c: 59891, col: "#825078" },
  "afdesign": { f: "fi", c: 60091, col: "#6a9fb5" },
  "aff": { f: "oc", c: 61590, col: "#ac4142" },
  "affect": { f: "fi", c: 60204, col: "#ff00cc" },
  "afm": { f: "fi", c: 59733, col: "#90a959" },
  "afphoto": { f: "fi", c: 60091, col: "#ff00cc" },
  "afpub": { f: "fi", c: 60091, col: "#ac4142" },
  "agc": { f: "fi", c: 60243, col: "#46788d" },
  "agda": { f: "fi", c: 78170, col: "#4d9085" },
  "ahk": { f: "fi", c: 59698, col: "#46788d" },
  "ahkl": { f: "fi", c: 59698, col: "#825078" },
  "ahu": { f: "fi", c: 60212, col: "#90a959" },
  "ai": { f: "fi", c: 59060, col: "#d28445" },
  "aia": { f: "fi", c: 59060, col: "#f4bf75" },
  "aif": { f: "fa", c: 61480, col: "#aa759f" },
  "aifc": { f: "fa", c: 61480, col: "#aa759f" },
  "aiff": { f: "fa", c: 61480, col: "#aa759f" },
  "ait": { f: "fi", c: 59060, col: "#a35f27" },
  "aj": { f: "dv", c: 59038, col: "#8f5536" },
  "al": { f: "dv", c: 58985, col: "#46788d" },
  "alexignore": { f: "fi", c: 10699, col: "#ac4142" },
  "alexrc": { f: "fi", c: 10699, col: "#ff00cc" },
  "alias": { f: "oc", c: 61616, col: "#6a9fb5" },
  "als": { f: "fi", c: 59701, col: "#ac4142" },
  "am": { f: "oc", c: 61558, col: "#ac4142" },
  "amm": { f: "fi", c: 59733, col: "#90a959" },
  "ampl": { f: "fi", c: 59726, col: "#7c4426" },
  "ana": { f: "fi", c: 60285, col: "#d28445" },
  "angelscript": { f: "fi", c: 59995, col: "#6a9fb5" },
  "anim": { f: "dv", c: 58913, col: "#46788d" },
  "anime": { f: "fi", c: 60141, col: "#d28445" },
  "animeaction": { f: "fi", c: 60141, col: "#6a9fb5" },
  "animebrush": { f: "fi", c: 60141, col: "#8f5536" },
  "animeexport": { f: "fi", c: 60141, col: "#f4bf75" },
  "animeproj": { f: "fi", c: 60141, col: "#d28445" },
  "animestyle": { f: "fi", c: 60141, col: "#aa759f" },
  "anme": { f: "fi", c: 60141, col: "#8f5536" },
  "ans": { f: "oc", c: 61457, col: "#a35f27" },
  "ansible": { f: "fi", c: 9398, col: "#4d9085" },
  "ansible.yaml": { f: "fi", c: 9398, col: "#4d9085" },
  "ansible.yml": { f: "fi", c: 9398, col: "#4d9085" },
  "ansiweatherrc": { f: "fa", c: 61829, col: "#f4bf75" },
  "ant": { f: "fi", c: 59710, col: "#cc00a3" },
  "any": { f: "fi", c: 60111, col: "#be2f31" },
  "apacheconf": { f: "mf", c: 61698, col: "#be2f31" },
  "aph": { f: "fi", c: 60212, col: "#66783e" },
  "apib": { f: "fi", c: 59693, col: "#6a9fb5" },
  "apk": { f: "oc", c: 61459, col: "#ac4142" },
  "apkbuild": { f: "fi", c: 59903, col: "#46788d" },
  "apl": { f: "fi", c: 9035, col: "#4d9085" },
  "apl.history": { f: "fi", c: 9035, col: "#8f5536" },
  "apla": { f: "fi", c: 9035, col: "#4d9085" },
  "aplc": { f: "fi", c: 9035, col: "#4d9085" },
  "aplf": { f: "fi", c: 9035, col: "#4d9085" },
  "apli": { f: "fi", c: 9035, col: "#4d9085" },
  "apln": { f: "fi", c: 9035, col: "#4d9085" },
  "aplo": { f: "fi", c: 9035, col: "#4d9085" },
  "apm": { f: "oc", c: 61458, col: "#ac4142" },
  "apng": { f: "oc", c: 61458, col: "#d28445" },
  "app.src": { f: "dv", c: 59057, col: "#7c4426" },
  "applescript": { f: "fi", c: 59685, col: "#aa759f" },
  "appxmanifest": { f: "oc", c: 61535, col: "#d28445" },
  "arc": { f: "fi", c: 59695, col: "#6a9fb5" },
  "arcconfig": { f: "oc", c: 61487, col: "#46788d" },
  "arm": { f: "fi", c: 60241, col: "#6a9fb5" },
  "arpa": { f: "fa", c: 61612, col: "#90a959" },
  "arr": { f: "fi", c: 9760, col: "#be2f31" },
  "as": { f: "fi", c: 59694, col: "#ac4142" },
  "asax": { f: "dv", c: 59007, col: "#8f5536" },
  "asc": { f: "fi", c: 60103, col: "#6a9fb5" },
  "asciidoc": { f: "fi", c: 60103, col: "#6a9fb5" },
  "ascx": { f: "dv", c: 59007, col: "#66783e" },
  "asf": { f: "fi", c: 61527, col: "#825078" },
  "ash": { f: "oc", c: 61535, col: "#75b5aa" },
  "ashx": { f: "dv", c: 59007, col: "#90a959" },
  "asl": { f: "oc", c: 61535, col: "#6a9fb5" },
  "asm": { f: "fi", c: 60239, col: "#90a959" },
  "asmx": { f: "dv", c: 59007, col: "#4d9085" },
  "asn": { f: "oc", c: 61535, col: "#75b5aa" },
  "asn1": { f: "oc", c: 61535, col: "#75b5aa" },
  "asp": { f: "dv", c: 59007, col: "#46788d" },
  "aspx": { f: "dv", c: 59007, col: "#aa759f" },
  "asset": { f: "dv", c: 58913, col: "#66783e" },
  "asx": { f: "fi", c: 61527, col: "#8f5536" },
  "asy": { f: "fi", c: 60133, col: "#ac4142" },
  "atn": { f: "fi", c: 59064, col: "#46788d" },
  "atomignore": { f: "dv", c: 58980, col: "#90a959" },
  "atomproject.cson": { f: "dv", c: 58980, col: "#66783e" },
  "atomproject.json": { f: "dv", c: 58980, col: "#66783e" },
  "au": { f: "fa", c: 61480, col: "#75b5aa" },
  "au3": { f: "fi", c: 59699, col: "#aa759f" },
  "aug": { f: "fi", c: 59697, col: "#a35f27" },
  "auk": { f: "fi", c: 128039, col: "#75b5aa" },
  "aup": { f: "fi", c: 59897, col: "#f4bf75" },
  "autotest": { f: "fi", c: 60183, col: "#ac4142" },
  "aux": { f: "fi", c: 58880, col: "#90a959" },
  "avcs": { f: "fi", c: 60067, col: "#6a9fb5" },
  "avdl": { f: "fi", c: 60067, col: "#6a9fb5" },
  "avi": { f: "fi", c: 61527, col: "#6a9fb5" },
  "avif": { f: "oc", c: 61458, col: "#d28445" },
  "avr": { f: "fi", c: 60268, col: "#825078" },
  "avsc": { f: "fi", c: 60067, col: "#6a9fb5" },
  "awk": { f: "fi", c: 128039, col: "#6a9fb5" },
  "axd": { f: "dv", c: 59007, col: "#75b5aa" },
  "axf": { f: "oc", c: 61588, col: "#46788d" },
  "axi": { f: "fi", c: 59803, col: "#46788d" },
  "axml": { f: "oc", c: 61535, col: "#46788d" },
  "axs": { f: "fi", c: 59803, col: "#6a9fb5" },
  "b": { f: "fi", c: 59706, col: "#cc00a3" },
  "babel": { f: "fi", c: 59679, col: "#f4bf75" },
  "babelignore": { f: "fi", c: 59679, col: "#ee9e2e" },
  "babelrc": { f: "fi", c: 59679, col: "#f4bf75" },
  "babelrc.cjs": { f: "fi", c: 59679, col: "#f4bf75" },
  "babelrc.js": { f: "fi", c: 59679, col: "#f4bf75" },
  "babelrc.mjs": { f: "fi", c: 59679, col: "#f4bf75" },
  "bak": { f: "fa", c: 61914, col: "#888888" },
  "bal": { f: "fi", c: 60104, col: "#75b5aa" },
  "balx": { f: "fi", c: 60104, col: "#66783e" },
  "baml": { f: "fi", c: 60343, col: "#ac4142" },
  "bas": { f: "dv", c: 58892, col: "#6a9fb5" },
  "bash": { f: "fi", c: 61640, col: "#aa759f" },
  "bat": { f: "dv", c: 58895, col: "#aa759f" },
  "bats": { f: "fi", c: 60003, col: "#7f7f7f" },
  "bazel": { f: "fi", c: 60114, col: "#46788d" },
  "bb": { f: "fi", c: 60325, col: "#75b5aa" },
  "bbl": { f: "fi", c: 58881, col: "#6a9fb5" },
  "bbx": { f: "fi", c: 58881, col: "#d28445" },
  "bc": { f: "oc", c: 61535, col: "#be2f31" },
  "bcmx": { f: "fi", c: 60122, col: "#46788d" },
  "bdf": { f: "fi", c: 60075, col: "#ac4142" },
  "beam": { f: "dv", c: 59057, col: "#be2f31" },
  "befunge": { f: "oc", c: 61535, col: "#d28445" },
  "bemjson": { f: "fi", c: 59993, col: "#8f5536" },
  "bemjson.cjs": { f: "fi", c: 59993, col: "#8f5536" },
  "bemjson.js": { f: "fi", c: 59993, col: "#8f5536" },
  "bemjson.mjs": { f: "fi", c: 59993, col: "#8f5536" },
  "bez": { f: "fi", c: 59733, col: "#ac4142" },
  "bf": { f: "fi", c: 59706, col: "#cc00a3" },
  "bib": { f: "fi", c: 58881, col: "#f4bf75" },
  "bibtex": { f: "fi", c: 58881, col: "#f4bf75" },
  "biml": { f: "fi", c: 60201, col: "#ac4142" },
  "bin": { f: "oc", c: 61588, col: "#a35f27" },
  "binarycookies": { f: "dv", c: 58952, col: "#46788d" },
  "bison": { f: "fi", c: 128002, col: "#ac4142" },
  "bithoundrc": { f: "fi", c: 59946, col: "#ac4142" },
  "blade": { f: "fi", c: 58943, col: "#d28445" },
  "blade.php": { f: "fi", c: 58943, col: "#d28445" },
  "blend": { f: "fi", c: 59898, col: "#d28445" },
  "blend0": { f: "fi", c: 59898, col: "#a35f27" },
  "blend1": { f: "fi", c: 59898, col: "#a35f27" },
  "blend2": { f: "fi", c: 59898, col: "#a35f27" },
  "blend3": { f: "fi", c: 59898, col: "#a35f27" },
  "blend4": { f: "fi", c: 59898, col: "#a35f27" },
  "blend5": { f: "fi", c: 59898, col: "#a35f27" },
  "blend6": { f: "fi", c: 59898, col: "#a35f27" },
  "blend7": { f: "fi", c: 59898, col: "#a35f27" },
  "blend8": { f: "fi", c: 59898, col: "#a35f27" },
  "blend9": { f: "fi", c: 59898, col: "#a35f27" },
  "bmp": { f: "oc", c: 61458, col: "#ac4142" },
  "bmx": { f: "oc", c: 61535, col: "#46788d" },
  "bnf": { f: "fi", c: 10868, col: "#8f5536" },
  "bolt": { f: "fi", c: 9889, col: "#f4bf75" },
  "boo": { f: "fi", c: 59705, col: "#90a959" },
  "boot": { f: "fi", c: 61699, col: "#888888" },
  "bootstraprc": { f: "dv", c: 58951, col: "#d28445" },
  "bpg": { f: "oc", c: 61458, col: "#ac4142" },
  "bphys": { f: "fi", c: 59898, col: "#46788d" },
  "br": { f: "fi", c: 60066, col: "#d28445" },
  "brakeman.yml": { f: "fi", c: 59862, col: "#ac4142" },
  "brd": { f: "oc", c: 61654, col: "#66783e" },
  "brf": { f: "oc", c: 61457, col: "#8f5536" },
  "bro": { f: "fi", c: 59707, col: "#4d9085" },
  "brs": { f: "oc", c: 61535, col: "#46788d" },
  "bs": { f: "fi", c: 128690, col: "#ac4142" },
  "bsdiff": { f: "oc", c: 61588, col: "#a35f27" },
  "bsl": { f: "fi", c: 42474, col: "#ac4142" },
  "bsp": { f: "fi", c: 60290, col: "#d28445" },
  "bsq": { f: "fi", c: 60310, col: "#90a959" },
  "bst": { f: "fi", c: 58881, col: "#90a959" },
  "bsv": { f: "fi", c: 59708, col: "#46788d" },
  "buckconfig": { f: "fi", c: 59974, col: "#6a9fb5" },
  "build": { f: "fi", c: 59873, col: "#d28445" },
  "builder": { f: "oc", c: 61511, col: "#be2f31" },
  "buildpacks": { f: "dv", c: 59003, col: "#c7a4c0" },
  "builds": { f: "dv", c: 58892, col: "#8f5536" },
  "bundle": { f: "fi", c: 59925, col: "#75b5aa" },
  "bz2": { f: "oc", c: 61459, col: "#4d9085" },
  "bzl": { f: "fi", c: 60114, col: "#46788d" },
  "bzrignore": { f: "fi", c: 60109, col: "#f4bf75" },
  "c": { f: "mf", c: 61702, col: "#6a9fb5" },
  "c++": { f: "mf", c: 61707, col: "#6a9fb5" },
  "c++-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "c++objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "c+p": { f: "mf", c: 61707, col: "#6a9fb5" },
  "c+p-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "c+pobjdump": { f: "oc", c: 61588, col: "#a35f27" },
  "c+x": { f: "mf", c: 61707, col: "#6a9fb5" },
  "c+x-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "c+xobjdump": { f: "oc", c: 61588, col: "#a35f27" },
  "c-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "c2hs": { f: "mf", c: 61729, col: "#825078" },
  "c4d": { f: "fi", c: 59880, col: "#46788d" },
  "cabal": { f: "fi", c: 59842, col: "#75b5aa" },
  "caffe2model": { f: "fi", c: 60086, col: "#46788d" },
  "caffemodel": { f: "fi", c: 60058, col: "#8f5536" },
  "cake": { f: "fi", c: 59875, col: "#f4bf75" },
  "calva-repl": { f: "fi", c: 60321, col: "#8f5536" },
  "capnp": { f: "oc", c: 61535, col: "#be2f31" },
  "cargo.lock": { f: "oc", c: 61636, col: "#a35f27" },
  "cargo.toml": { f: "oc", c: 61636, col: "#e1ad83" },
  "cas": { f: "fi", c: 60342, col: "#d28445" },
  "casc": { f: "fi", c: 60342, col: "#d28445" },
  "cats": { f: "mf", c: 61702, col: "#aa759f" },
  "cbl": { f: "fi", c: 59972, col: "#6a9fb5" },
  "cbor": { f: "oc", c: 61590, col: "#75b5aa" },
  "cbx": { f: "fi", c: 58881, col: "#ac4142" },
  "cc": { f: "mf", c: 61707, col: "#6a9fb5" },
  "cclibs": { f: "fi", c: 60254, col: "#ac4142" },
  "ccp": { f: "fi", c: 59972, col: "#6a9fb5" },
  "ccx": { f: "fi", c: 60049, col: "#6a9fb5" },
  "ccxml": { f: "oc", c: 61535, col: "#46788d" },
  "cd5": { f: "oc", c: 61458, col: "#66783e" },
  "cddl": { f: "fi", c: 10868, col: "#7f7f7f" },
  "cdf": { f: "fi", c: 60230, col: "#ac4142" },
  "cdr": { f: "fi", c: 60048, col: "#90a959" },
  "cdrx": { f: "fi", c: 60048, col: "#90a959" },
  "cdt": { f: "fi", c: 60048, col: "#90a959" },
  "ceylon": { f: "fi", c: 59727, col: "#d28445" },
  "cf": { f: "fi", c: 10868, col: "#ee9e2e" },
  "cfc": { f: "fi", c: 59689, col: "#a7d0c9" },
  "cfg": { f: "fi", c: 61564, col: "#f4bf75" },
  "cfignore": { f: "fi", c: 60112, col: "#6a9fb5" },
  "cfl": { f: "fi", c: 60278, col: "#46788d" },
  "cfm": { f: "fi", c: 59689, col: "#75b5aa" },
  "cfml": { f: "fi", c: 59689, col: "#75b5aa" },
  "cgi": { f: "oc", c: 61535, col: "#ac4142" },
  "cginc": { f: "fi", c: 59880, col: "#4d9085" },
  "cgm": { f: "oc", c: 61458, col: "#d28445" },
  "cgt": { f: "fi", c: 10868, col: "#ac4142" },
  "ch": { f: "oc", c: 61535, col: "#ac4142" },
  "changes": { f: "oc", c: 61447, col: "#6a9fb5" },
  "checksum": { f: "fi", c: 61461, col: "#90a959" },
  "checksums": { f: "fi", c: 61461, col: "#90a959" },
  "chem": { f: "fi", c: 59702, col: "#66783e" },
  "chm": { f: "fa", c: 61529, col: "#6a9fb5" },
  "chord": { f: "fa", c: 61441, col: "#d28445" },
  "chpl": { f: "fi", c: 59728, col: "#90a959" },
  "cidmap": { f: "fa", c: 62073, col: "#d28445" },
  "cin": { f: "oc", c: 61458, col: "#d28445" },
  "cir": { f: "oc", c: 61654, col: "#66783e" },
  "cirru": { f: "fi", c: 59729, col: "#ff00cc" },
  "cjs": { f: "mf", c: 61737, col: "#90a959" },
  "cjs.map": { f: "fa", c: 62073, col: "#90a959" },
  "cjs.snap": { f: "fi", c: 59961, col: "#90a959" },
  "cjsx": { f: "fa", c: 61684, col: "#7c4426" },
  "ck": { f: "fi", c: 59715, col: "#90a959" },
  "cksum": { f: "fi", c: 61461, col: "#90a959" },
  "cksums": { f: "fi", c: 61461, col: "#90a959" },
  "ckt": { f: "oc", c: 61654, col: "#66783e" },
  "cl": { f: "fi", c: 59762, col: "#d28445" },
  "cl2": { f: "dv", c: 58984, col: "#aa759f" },
  "clang-format": { f: "fi", c: 59677, col: "#f4bf75" },
  "clang-tidy": { f: "fi", c: 59677, col: "#f4bf75" },
  "class": { f: "mf", c: 61734, col: "#8f5536" },
  "classpath": { f: "dv", c: 59038, col: "#ac4142" },
  "cld": { f: "fi", c: 60102, col: "#d28445" },
  "click": { f: "fi", c: 59740, col: "#f4bf75" },
  "clixml": { f: "oc", c: 61535, col: "#46788d" },
  "clj": { f: "dv", c: 58984, col: "#6a9fb5" },
  "cljc": { f: "dv", c: 58984, col: "#90a959" },
  "cljs": { f: "fi", c: 61700, col: "#6a9fb5" },
  "cljscm": { f: "fi", c: 61700, col: "#6a9fb5" },
  "cljx": { f: "dv", c: 58984, col: "#ac4142" },
  "cloc": { f: "fi", c: 61565, col: "#6a9fb5" },
  "clp": { f: "fi", c: 59712, col: "#66783e" },
  "cls": { f: "fi", c: 58880, col: "#d28445" },
  "clw": { f: "fi", c: 59730, col: "#d28445" },
  "cmake": { f: "fi", c: 59711, col: "#90a959" },
  "cmd": { f: "dv", c: 58895, col: "#aa759f" },
  "cmx": { f: "fi", c: 60049, col: "#6a9fb5" },
  "cnc": { f: "oc", c: 61588, col: "#d28445" },
  "cnf": { f: "fi", c: 61564, col: "#f4bf75" },
  "cob": { f: "fi", c: 59972, col: "#6a9fb5" },
  "cobjdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cobol": { f: "fi", c: 59972, col: "#6a9fb5" },
  "cocci": { f: "oc", c: 61535, col: "#6a9fb5" },
  "codacy.yaml": { f: "fi", c: 60043, col: "#46788d" },
  "codacy.yml": { f: "fi", c: 60043, col: "#46788d" },
  "code-workspace": { f: "dv", c: 58892, col: "#46788d" },
  "codeclimate.yml": { f: "fi", c: 59861, col: "#90a959" },
  "codekit": { f: "fi", c: 59969, col: "#888888" },
  "codoopts": { f: "oc", c: 61487, col: "#8f5536" },
  "coffee": { f: "fa", c: 61684, col: "#8f5536" },
  "coffee.ecr": { f: "fa", c: 61684, col: "#75b5aa" },
  "coffee.erb": { f: "fa", c: 61684, col: "#ac4142" },
  "coffee.md": { f: "fa", c: 61684, col: "#6a9fb5" },
  "coffeelintignore": { f: "fi", c: 60184, col: "#ac4142" },
  "collada": { f: "fi", c: 59896, col: "#d28445" },
  "com": { f: "fi", c: 60102, col: "#d28445" },
  "command": { f: "fi", c: 61640, col: "#aa759f" },
  "comp": { f: "fi", c: 59880, col: "#aa759f" },
  "compilerc": { f: "fi", c: 59943, col: "#46788d" },
  "compilerc.json": { f: "fi", c: 59943, col: "#46788d" },
  "conf": { f: "fi", c: 61564, col: "#f4bf75" },
  "config": { f: "oc", c: 61535, col: "#6a9fb5" },
  "conll": { f: "fi", c: 60070, col: "#6a9fb5" },
  "conllu": { f: "fi", c: 60070, col: "#d28445" },
  "control": { f: "mf", c: 61713, col: "#4d9085" },
  "coq": { f: "fi", c: 59743, col: "#8f5536" },
  "cp": { f: "fi", c: 59714, col: "#8f5536" },
  "cp+": { f: "mf", c: 61707, col: "#6a9fb5" },
  "cp+-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cp+objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cpc": { f: "fi", c: 60301, col: "#6a9fb5" },
  "cpp": { f: "mf", c: 61707, col: "#6a9fb5" },
  "cpp-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cppobjdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cproject": { f: "dv", c: 59038, col: "#46788d" },
  "cps": { f: "fi", c: 59714, col: "#be2f31" },
  "cpuprofile": { f: "fi", c: 61565, col: "#90a959" },
  "cpx": { f: "mf", c: 61707, col: "#6a9fb5" },
  "cpx-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cpxobjdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cpy": { f: "fi", c: 59972, col: "#6a9fb5" },
  "cql": { f: "mf", c: 61710, col: "#46788d" },
  "cr": { f: "fi", c: 59650, col: "#75b5aa" },
  "cr2": { f: "oc", c: 61458, col: "#d28445" },
  "crc32sum": { f: "fi", c: 61461, col: "#90a959" },
  "crc32sums": { f: "fi", c: 61461, col: "#90a959" },
  "crcsum": { f: "fi", c: 61461, col: "#90a959" },
  "crcsums": { f: "fi", c: 61461, col: "#90a959" },
  "crdownload": { f: "fa", c: 61465, col: "#46788d" },
  "crec": { f: "fi", c: 60121, col: "#46788d" },
  "creole": { f: "fi", c: 59742, col: "#6a9fb5" },
  "cross_rubies": { f: "fi", c: 60183, col: "#ac4142" },
  "crt": { f: "oc", c: 61513, col: "#6a9fb5" },
  "crx": { f: "dv", c: 58947, col: "#ac4142" },
  "cs": { f: "mf", c: 61708, col: "#6a9fb5" },
  "cscfg": { f: "oc", c: 61535, col: "#ac4142" },
  "csd": { f: "fi", c: 59888, col: "#7c4426" },
  "csh": { f: "fi", c: 61640, col: "#f4bf75" },
  "cshtml": { f: "fa", c: 61755, col: "#ac4142" },
  "csl": { f: "fi", c: 60314, col: "#6a9fb5" },
  "cson": { f: "oc", c: 61590, col: "#8f5536" },
  "csproj": { f: "dv", c: 58892, col: "#46788d" },
  "css": { f: "fa", c: 61756, col: "#6a9fb5" },
  "css.map": { f: "fa", c: 62073, col: "#6a9fb5" },
  "csslintrc": { f: "oc", c: 61487, col: "#f4bf75" },
  "cstr": { f: "fi", c: 59702, col: "#66783e" },
  "csv": { f: "oc", c: 61507, col: "#c97071" },
  "csx": { f: "fi", c: 59874, col: "#66783e" },
  "ct": { f: "oc", c: 61535, col: "#cc00a3" },
  "ctags": { f: "fi", c: 61461, col: "#6a9fb5" },
  "ctp": { f: "fi", c: 59971, col: "#ac4142" },
  "cts": { f: "fi", c: 678, col: "#6a9fb5" },
  "cu": { f: "fi", c: 59741, col: "#90a959" },
  "cubemap": { f: "dv", c: 58913, col: "#75b5aa" },
  "cuh": { f: "fi", c: 59741, col: "#66783e" },
  "curlrc": { f: "fi", c: 47, col: "#46788d" },
  "curry": { f: "fi", c: 60280, col: "#ac4142" },
  "cvsignore": { f: "fi", c: 128031, col: "#d28445" },
  "cw": { f: "oc", c: 61535, col: "#ac4142" },
  "cwl": { f: "fi", c: 10713, col: "#be2f31" },
  "cx+": { f: "mf", c: 61707, col: "#6a9fb5" },
  "cx+-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cx+objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cxp": { f: "mf", c: 61707, col: "#6a9fb5" },
  "cxp-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cxpobjdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cxx": { f: "mf", c: 61707, col: "#6a9fb5" },
  "cxx-objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cxxobjdump": { f: "oc", c: 61588, col: "#a35f27" },
  "cy": { f: "oc", c: 61535, col: "#66783e" },
  "cyp": { f: "fi", c: 60083, col: "#6a9fb5" },
  "cypher": { f: "fi", c: 60083, col: "#6a9fb5" },
  "d": { f: "dv", c: 59055, col: "#ac4142" },
  "d-objdump": { f: "oc", c: 61588, col: "#46788d" },
  "dae": { f: "fi", c: 59896, col: "#d28445" },
  "dafny": { f: "fi", c: 60300, col: "#f4bf75" },
  "darcspatch": { f: "fi", c: 59748, col: "#90a959" },
  "dart": { f: "dv", c: 59032, col: "#75b5aa" },
  "dat": { f: "oc", c: 61588, col: "#a35f27" },
  "dats": { f: "fi", c: 59700, col: "#ac4142" },
  "db": { f: "fi", c: 59869, col: "#aa759f" },
  "db2": { f: "mf", c: 61710, col: "#aa759f" },
  "db3": { f: "fi", c: 59869, col: "#825078" },
  "dbf": { f: "fi", c: 59889, col: "#ac4142" },
  "dbi": { f: "oc", c: 61590, col: "#d28445" },
  "dbk": { f: "fi", c: 78183, col: "#75b5aa" },
  "dbproj": { f: "dv", c: 58892, col: "#825078" },
  "dc": { f: "fa", c: 61932, col: "#6a9fb5" },
  "dcl": { f: "fi", c: 59739, col: "#75b5aa" },
  "dcm": { f: "oc", c: 61458, col: "#ff00cc" },
  "ddl": { f: "mf", c: 61710, col: "#6a9fb5" },
  "dds": { f: "oc", c: 61458, col: "#66783e" },
  "deb": { f: "mf", c: 61713, col: "#ac4142" },
  "decls": { f: "fi", c: 60325, col: "#90a959" },
  "def": { f: "fi", c: 59798, col: "#90a959" },
  "der": { f: "oc", c: 61513, col: "#aa759f" },
  "desktop": { f: "fi", c: 61564, col: "#f4bf75" },
  "dfm": { f: "fi", c: 59968, col: "#ac4142" },
  "dfont": { f: "fi", c: 60074, col: "#4d9085" },
  "dformat": { f: "fi", c: 59702, col: "#66783e" },
  "dfy": { f: "fi", c: 60300, col: "#f4bf75" },
  "dhall": { f: "fi", c: 128395, col: "#7f7f7f" },
  "di": { f: "dv", c: 59055, col: "#ac4142" },
  "dia": { f: "fi", c: 60085, col: "#75b5aa" },
  "dic": { f: "oc", c: 61590, col: "#90a959" },
  "dict": { f: "oc", c: 61590, col: "#90a959" },
  "dif": { f: "oc", c: 61507, col: "#90a959" },
  "diff": { f: "fi", c: 59744, col: "#d28445" },
  "diffs": { f: "fi", c: 59744, col: "#ac4142" },
  "dig": { f: "fi", c: 60163, col: "#d28445" },
  "dio": { f: "fi", c: 60307, col: "#d28445" },
  "dio.png": { f: "fi", c: 60307, col: "#d28445" },
  "dio.svg": { f: "fi", c: 60307, col: "#d28445" },
  "directory": { f: "fi", c: 61564, col: "#f4bf75" },
  "dit": { f: "oc", c: 61588, col: "#66783e" },
  "dita": { f: "oc", c: 61535, col: "#aa759f" },
  "ditamap": { f: "oc", c: 61535, col: "#825078" },
  "ditaval": { f: "oc", c: 61535, col: "#90a959" },
  "ditroff": { f: "oc", c: 61588, col: "#66783e" },
  "djs": { f: "fi", c: 59718, col: "#f4bf75" },
  "djv": { f: "oc", c: 61458, col: "#aa759f" },
  "djvu": { f: "oc", c: 61458, col: "#aa759f" },
  "dll": { f: "fa", c: 61573, col: "#a35f27" },
  "dlm": { f: "fi", c: 59719, col: "#6a9fb5" },
  "dm": { f: "fi", c: 59746, col: "#6a9fb5" },
  "dmark": { f: "oc", c: 61482, col: "#be2f31" },
  "dmg": { f: "mf", c: 61761, col: "#ac4142" },
  "dnc": { f: "oc", c: 61588, col: "#d28445" },
  "dnh": { f: "fi", c: 9775, col: "#ac4142" },
  "do": { f: "fi", c: 59811, col: "#6a9fb5" },
  "doc": { f: "fi", c: 59885, col: "#6a9fb5" },
  "docbook": { f: "fi", c: 78183, col: "#75b5aa" },
  "dockerfile": { f: "fi", c: 61702, col: "#46788d" },
  "dockerignore": { f: "fi", c: 61702, col: "#46788d" },
  "doclets.yaml": { f: "fi", c: 59967, col: "#b2c38b" },
  "doclets.yml": { f: "fi", c: 59967, col: "#b2c38b" },
  "docm": { f: "fi", c: 59885, col: "#8f5536" },
  "docx": { f: "fi", c: 59885, col: "#46788d" },
  "docxml": { f: "fi", c: 59885, col: "#4d9085" },
  "docz.cjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.config.cjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.config.js": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.config.json": { f: "fi", c: 60193, col: "#d28445" },
  "docz.config.mjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.js": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.json": { f: "fi", c: 60193, col: "#d28445" },
  "docz.mjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.cjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.config.cjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.config.js": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.config.json": { f: "fi", c: 60193, col: "#d28445" },
  "doczrc.config.mjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.js": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.json": { f: "fi", c: 60193, col: "#d28445" },
  "doczrc.mjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "dof": { f: "fi", c: 59968, col: "#6a9fb5" },
  "doh": { f: "fi", c: 59811, col: "#9dc0ce" },
  "dot": { f: "fi", c: 60171, col: "#6a9fb5" },
  "dotm": { f: "fi", c: 59885, col: "#7c4426" },
  "dotsettings": { f: "oc", c: 61535, col: "#be2f31" },
  "dotx": { f: "fi", c: 59885, col: "#75b5aa" },
  "dpatch": { f: "fi", c: 59748, col: "#90a959" },
  "dpr": { f: "fi", c: 59968, col: "#d28445" },
  "dpx": { f: "oc", c: 61458, col: "#a35f27" },
  "drawio": { f: "fi", c: 60307, col: "#d28445" },
  "drawio.png": { f: "fi", c: 60307, col: "#d28445" },
  "drawio.svg": { f: "fi", c: 60307, col: "#d28445" },
  "dri": { f: "oc", c: 61457, col: "#6a9fb5" },
  "drl": { f: "oc", c: 61654, col: "#46788d" },
  "drone.yaml": { f: "fi", c: 59965, col: "#75b5aa" },
  "drone.yml": { f: "fi", c: 59965, col: "#75b5aa" },
  "druby": { f: "fi", c: 59797, col: "#6a9fb5" },
  "ds_store": { f: "fi", c: 59881, col: "#4d9085" },
  "dsc": { f: "mf", c: 61713, col: "#4d9085" },
  "dsk": { f: "oc", c: 61459, col: "#90a959" },
  "dsl": { f: "oc", c: 61535, col: "#6a9fb5" },
  "dsn": { f: "oc", c: 61654, col: "#4d9085" },
  "dsp": { f: "fi", c: 8896, col: "#a35f27" },
  "dsql": { f: "mf", c: 61750, col: "#aa759f" },
  "dtd": { f: "oc", c: 61535, col: "#75b5aa" },
  "dtml": { f: "fa", c: 61755, col: "#6a9fb5" },
  "dts": { f: "fi", c: 59991, col: "#aa759f" },
  "dtsi": { f: "fi", c: 59991, col: "#d28445" },
  "dtx": { f: "fi", c: 58880, col: "#8f5536" },
  "duby": { f: "fi", c: 59797, col: "#6a9fb5" },
  "dust": { f: "mf", c: 61737, col: "#8f5536" },
  "dwg": { f: "fi", c: 59880, col: "#a35f27" },
  "dwl": { f: "fi", c: 60057, col: "#6a9fb5" },
  "dxf": { f: "fi", c: 59880, col: "#d28445" },
  "dyalog": { f: "fi", c: 59660, col: "#d28445" },
  "dyapp": { f: "fi", c: 59660, col: "#ac4142" },
  "dyl": { f: "oc", c: 61535, col: "#6a9fb5" },
  "dylan": { f: "oc", c: 61535, col: "#6a9fb5" },
  "dylib": { f: "fi", c: 59925, col: "#75b5aa" },
  "dzn": { f: "fi", c: 59987, col: "#46788d" },
  "e": { f: "fi", c: 59751, col: "#75b5aa" },
  "eam.fs": { f: "oc", c: 61590, col: "#825078" },
  "ear": { f: "oc", c: 61459, col: "#aa759f" },
  "eb": { f: "fi", c: 60037, col: "#46788d" },
  "ebnf": { f: "fi", c: 10868, col: "#ac4142" },
  "ebuild": { f: "fi", c: 59757, col: "#4d9085" },
  "ec": { f: "fi", c: 59849, col: "#46788d" },
  "ecl": { f: "fi", c: 60288, col: "#6a9fb5" },
  "ecl.txt": { f: "fi", c: 60288, col: "#6a9fb5" },
  "eclass": { f: "fi", c: 59757, col: "#6a9fb5" },
  "eclxml": { f: "oc", c: 61535, col: "#66783e" },
  "eco": { f: "fi", c: 8633, col: "#8f5536" },
  "ecr": { f: "fi", c: 59650, col: "#75b5aa" },
  "ecrc": { f: "fi", c: 59931, col: "#46788d" },
  "ecw": { f: "oc", c: 61458, col: "#9dc0ce" },
  "ed": { f: "oc", c: 61535, col: "#7c4426" },
  "edge": { f: "fi", c: 60024, col: "#a35f27" },
  "editorconfig": { f: "fi", c: 59931, col: "#d28445" },
  "edn": { f: "oc", c: 61590, col: "#aa759f" },
  "eex": { f: "mf", c: 61715, col: "#aa759f" },
  "egg": { f: "oc", c: 61459, col: "#e1ad83" },
  "egt": { f: "fi", c: 10868, col: "#ac4142" },
  "eh": { f: "fi", c: 59849, col: "#825078" },
  "ejs": { f: "fi", c: 59979, col: "#90a959" },
  "ejs.t": { f: "fi", c: 128195, col: "#ff00cc" },
  "ejson": { f: "oc", c: 61590, col: "#be2f31" },
  "el": { f: "fi", c: 59686, col: "#aa759f" },
  "elc": { f: "fi", c: 59686, col: "#825078" },
  "eld": { f: "fi", c: 59686, col: "#825078" },
  "elf": { f: "oc", c: 61588, col: "#90a959" },
  "eliom": { f: "fi", c: 59674, col: "#ac4142" },
  "eliomi": { f: "fi", c: 59674, col: "#be2f31" },
  "elm": { f: "fi", c: 61698, col: "#6a9fb5" },
  "em": { f: "fi", c: 58895, col: "#6a9fb5" },
  "emacs": { f: "fi", c: 59686, col: "#aa759f" },
  "emacs.desktop": { f: "fi", c: 59686, col: "#aa759f" },
  "emberscript": { f: "fi", c: 59752, col: "#ac4142" },
  "emblem": { f: "fi", c: 58895, col: "#6a9fb5" },
  "emf": { f: "oc", c: 61458, col: "#ac4142" },
  "eml": { f: "oc", c: 61499, col: "#6a9fb5" },
  "encodings.dir": { f: "oc", c: 61590, col: "#d28445" },
  "enf": { f: "oc", c: 61447, col: "#6a9fb5" },
  "engine": { f: "fi", c: 61767, col: "#6a9fb5" },
  "enigma": { f: "fa", c: 62073, col: "#aa759f" },
  "enl": { f: "oc", c: 61447, col: "#6a9fb5" },
  "enlp": { f: "oc", c: 61447, col: "#6a9fb5" },
  "enlx": { f: "oc", c: 61447, col: "#6a9fb5" },
  "enq": { f: "oc", c: 61447, col: "#6a9fb5" },
  "ens": { f: "oc", c: 61447, col: "#6a9fb5" },
  "ensime": { f: "fi", c: 60116, col: "#ac4142" },
  "entl": { f: "oc", c: 61447, col: "#6a9fb5" },
  "enw": { f: "oc", c: 61447, col: "#6a9fb5" },
  "enz": { f: "oc", c: 61447, col: "#6a9fb5" },
  "eot": { f: "fi", c: 60074, col: "#b2c38b" },
  "epj": { f: "fi", c: 59750, col: "#6a9fb5" },
  "epp": { f: "fi", c: 61635, col: "#d28445" },
  "eps": { f: "fi", c: 59733, col: "#d28445" },
  "epsf": { f: "fi", c: 59733, col: "#a35f27" },
  "epsi": { f: "fi", c: 59733, col: "#a35f27" },
  "epub": { f: "oc", c: 61459, col: "#90a959" },
  "eq": { f: "fi", c: 59914, col: "#d28445" },
  "eqn": { f: "fi", c: 59702, col: "#66783e" },
  "eqnrc": { f: "fi", c: 59702, col: "#66783e" },
  "eqnrc-end": { f: "fi", c: 59702, col: "#66783e" },
  "erb": { f: "oc", c: 61511, col: "#ac4142" },
  "erl": { f: "dv", c: 59057, col: "#ac4142" },
  "err": { f: "oc", c: 61457, col: "#ac4142" },
  "es": { f: "mf", c: 61737, col: "#f4bf75" },
  "es0": { f: "mf", c: 61737, col: "#f4bf75" },
  "es1": { f: "oc", c: 61447, col: "#6a9fb5" },
  "es2": { f: "mf", c: 61737, col: "#f4bf75" },
  "es3": { f: "mf", c: 61737, col: "#f4bf75" },
  "es4": { f: "mf", c: 61737, col: "#f4bf75" },
  "es5": { f: "mf", c: 61737, col: "#f4bf75" },
  "es6": { f: "mf", c: 61737, col: "#f4bf75" },
  "es7": { f: "mf", c: 61737, col: "#f4bf75" },
  "es8": { f: "mf", c: 61737, col: "#f4bf75" },
  "es9": { f: "mf", c: 61737, col: "#f4bf75" },
  "eskip": { f: "fa", c: 61757, col: "#46788d" },
  "eslintcache": { f: "fi", c: 59919, col: "#aa759f" },
  "eslintignore": { f: "fi", c: 59919, col: "#aa759f" },
  "eslintrc": { f: "fi", c: 59919, col: "#c7a4c0" },
  "etx": { f: "oc", c: 61457, col: "#f4bf75" },
  "eup": { f: "fi", c: 59749, col: "#ac4142" },
  "ex": { f: "mf", c: 61715, col: "#825078" },
  "exe": { f: "dv", c: 58895, col: "#888888" },
  "exp": { f: "fi", c: 59734, col: "#46788d" },
  "exr": { f: "fi", c: 127271, col: "#ff00cc" },
  "exrc": { f: "dv", c: 59077, col: "#90a959" },
  "exs": { f: "mf", c: 61715, col: "#aa759f" },
  "f": { f: "fi", c: 59658, col: "#8f5536" },
  "f03": { f: "fi", c: 59658, col: "#ac4142" },
  "f08": { f: "fi", c: 59658, col: "#6a9fb5" },
  "f4a": { f: "fa", c: 61480, col: "#ac4142" },
  "f4b": { f: "fa", c: 61480, col: "#ac4142" },
  "f77": { f: "fi", c: 59658, col: "#8f5536" },
  "f90": { f: "fi", c: 59658, col: "#90a959" },
  "f95": { f: "fi", c: 59658, col: "#cc00a3" },
  "fa": { f: "fi", c: 9764, col: "#aa759f" },
  "faa": { f: "fi", c: 9764, col: "#d28445" },
  "fab": { f: "oc", c: 61654, col: "#be2f31" },
  "factor": { f: "fi", c: 59754, col: "#d28445" },
  "factor-boot-rc": { f: "fi", c: 59754, col: "#ac4142" },
  "factor-rc": { f: "fi", c: 59754, col: "#a35f27" },
  "fal": { f: "fi", c: 60132, col: "#ac4142" },
  "falcon": { f: "fi", c: 60132, col: "#ac4142" },
  "fan": { f: "fi", c: 59759, col: "#6a9fb5" },
  "fancypack": { f: "fi", c: 59755, col: "#6a9fb5" },
  "faq": { f: "oc", c: 61447, col: "#6a9fb5" },
  "fas": { f: "fi", c: 9764, col: "#aa759f" },
  "fasta": { f: "fi", c: 9764, col: "#aa759f" },
  "fastq": { f: "fi", c: 9764, col: "#90a959" },
  "faunarc": { f: "fi", c: 78184, col: "#46788d" },
  "fbx": { f: "fi", c: 59900, col: "#8f5536" },
  "fcgi": { f: "oc", c: 61535, col: "#6a9fb5" },
  "fdepl": { f: "fi", c: 59990, col: "#8f5536" },
  "fdl": { f: "fi", c: 59990, col: "#d28445" },
  "fdx": { f: "fi", c: 119995, col: "#90a959" },
  "fea": { f: "oc", c: 61590, col: "#9dc0ce" },
  "feature": { f: "fi", c: 61483, col: "#90a959" },
  "ff": { f: "fi", c: 64256, col: "#d28445" },
  "ffn": { f: "fi", c: 9764, col: "#ac4142" },
  "fidl": { f: "oc", c: 61535, col: "#ff00cc" },
  "fig": { f: "oc", c: 61458, col: "#a35f27" },
  "figma": { f: "fi", c: 60346, col: "#ac4142" },
  "filters": { f: "oc", c: 61535, col: "#ff00cc" },
  "firebaserc": { f: "fi", c: 60031, col: "#d28445" },
  "fish": { f: "fi", c: 61640, col: "#90a959" },
  "fit": { f: "oc", c: 61458, col: "#75b5aa" },
  "fits": { f: "oc", c: 61458, col: "#75b5aa" },
  "fla": { f: "fi", c: 60225, col: "#a35f27" },
  "flac": { f: "fa", c: 61480, col: "#be2f31" },
  "flake8": { f: "fi", c: 60181, col: "#46788d" },
  "flc": { f: "fi", c: 61564, col: "#90a959" },
  "flex": { f: "fi", c: 66031, col: "#be2f31" },
  "flf": { f: "fi", c: 60075, col: "#ac4142" },
  "flif": { f: "oc", c: 61458, col: "#be2f31" },
  "flooignore": { f: "fi", c: 60117, col: "#ac4142" },
  "flow": { f: "fi", c: 59681, col: "#d28445" },
  "flowconfig": { f: "fi", c: 59681, col: "#d28445" },
  "flutter-plugins": { f: "fi", c: 60139, col: "#9dc0ce" },
  "flux": { f: "fi", c: 59753, col: "#46788d" },
  "flv": { f: "fi", c: 61527, col: "#ac4142" },
  "fna": { f: "fi", c: 9764, col: "#ff00cc" },
  "fnc": { f: "fi", c: 59880, col: "#46788d" },
  "fnt": { f: "fi", c: 60075, col: "#6a9fb5" },
  "fo": { f: "oc", c: 61535, col: "#ac4142" },
  "fodg": { f: "fi", c: 59876, col: "#a35f27" },
  "fodp": { f: "fi", c: 59876, col: "#ff00cc" },
  "fods": { f: "fi", c: 59876, col: "#4d9085" },
  "fodt": { f: "fi", c: 59876, col: "#825078" },
  "fon": { f: "fi", c: 60075, col: "#be2f31" },
  "fonts.alias": { f: "oc", c: 61590, col: "#ac4142" },
  "fonts.dir": { f: "oc", c: 61590, col: "#ac4142" },
  "fonts.scale": { f: "oc", c: 61590, col: "#ac4142" },
  "for": { f: "fi", c: 59658, col: "#4d9085" },
  "forge.config.js": { f: "fi", c: 59943, col: "#4d9085" },
  "forth": { f: "oc", c: 61535, col: "#6a9fb5" },
  "fossa.yaml": { f: "fi", c: 60099, col: "#6a9fb5" },
  "fossa.yml": { f: "fi", c: 60099, col: "#6a9fb5" },
  "fossaignore": { f: "fi", c: 60099, col: "#46788d" },
  "fossil": { f: "fi", c: 60118, col: "#75b5aa" },
  "fountain": { f: "fi", c: 127285, col: "#6a9fb5" },
  "fp": { f: "fi", c: 60025, col: "#ac4142" },
  "fpp": { f: "fi", c: 59658, col: "#ee9e2e" },
  "fq": { f: "fi", c: 9764, col: "#90a959" },
  "fql": { f: "fi", c: 78184, col: "#46788d" },
  "fr": { f: "fi", c: 59758, col: "#be2f31" },
  "frag": { f: "fi", c: 60025, col: "#ac4142" },
  "frg": { f: "fi", c: 60025, col: "#ac4142" },
  "frm": { f: "dv", c: 58892, col: "#6a9fb5" },
  "frn": { f: "fi", c: 9764, col: "#6a9fb5" },
  "frt": { f: "oc", c: 61535, col: "#825078" },
  "frx": { f: "dv", c: 58892, col: "#6a9fb5" },
  "fs": { f: "dv", c: 59047, col: "#6a9fb5" },
  "fsa": { f: "fi", c: 9764, col: "#aa759f" },
  "fsh": { f: "fi", c: 60025, col: "#ac4142" },
  "fshader": { f: "fi", c: 60025, col: "#ac4142" },
  "fsi": { f: "dv", c: 59047, col: "#6a9fb5" },
  "fsproj": { f: "oc", c: 61535, col: "#be2f31" },
  "fsx": { f: "dv", c: 59047, col: "#6a9fb5" },
  "fth": { f: "oc", c: 61535, col: "#46788d" },
  "fthtml": { f: "fi", c: 60311, col: "#d28445" },
  "ftl": { f: "fi", c: 59760, col: "#6a9fb5" },
  "fts": { f: "oc", c: 61458, col: "#75b5aa" },
  "fun": { f: "oc", c: 61535, col: "#d28445" },
  "fut": { f: "fi", c: 60279, col: "#7c4426" },
  "fx": { f: "fi", c: 59753, col: "#6a9fb5" },
  "fxh": { f: "fi", c: 59880, col: "#4d9085" },
  "fxl": { f: "fi", c: 60192, col: "#75b5aa" },
  "fxml": { f: "oc", c: 61535, col: "#8f5536" },
  "fy": { f: "fi", c: 59755, col: "#46788d" },
  "g": { f: "fi", c: 59692, col: "#ac4142" },
  "g0": { f: "oc", c: 61654, col: "#46788d" },
  "g1": { f: "oc", c: 61654, col: "#46788d" },
  "g2": { f: "oc", c: 61654, col: "#46788d" },
  "g3": { f: "oc", c: 61654, col: "#46788d" },
  "g4": { f: "oc", c: 61654, col: "#46788d" },
  "g5": { f: "oc", c: 61654, col: "#46788d" },
  "g6": { f: "oc", c: 61654, col: "#46788d" },
  "g7": { f: "oc", c: 61654, col: "#46788d" },
  "g8": { f: "oc", c: 61654, col: "#46788d" },
  "g9": { f: "oc", c: 61654, col: "#46788d" },
  "gap": { f: "fi", c: 59761, col: "#f4bf75" },
  "gawk": { f: "fi", c: 128039, col: "#ac4142" },
  "gbl": { f: "oc", c: 61654, col: "#75b5aa" },
  "gbo": { f: "oc", c: 61654, col: "#46788d" },
  "gbp": { f: "oc", c: 61654, col: "#be2f31" },
  "gbr": { f: "oc", c: 61654, col: "#ac4142" },
  "gbs": { f: "oc", c: 61654, col: "#d28445" },
  "gc": { f: "oc", c: 61588, col: "#d28445" },
  "gco": { f: "oc", c: 61588, col: "#d28445" },
  "gcode": { f: "oc", c: 61588, col: "#d28445" },
  "gcx": { f: "fi", c: 128201, col: "#90a959" },
  "gd": { f: "fi", c: 59764, col: "#6a9fb5" },
  "gdb": { f: "fi", c: 59912, col: "#90a959" },
  "gdbinit": { f: "fi", c: 59912, col: "#75b5aa" },
  "gdiagramstyle": { f: "fi", c: 60335, col: "#75b5aa" },
  "gdshader": { f: "fi", c: 59764, col: "#4d9085" },
  "gem": { f: "oc", c: 61459, col: "#ac4142" },
  "gemfile": { f: "fi", c: 59973, col: "#75b5aa" },
  "gemspec": { f: "fi", c: 128142, col: "#ac4142" },
  "gemtest": { f: "fi", c: 60183, col: "#ac4142" },
  "gen": { f: "fi", c: 8767, col: "#90a959" },
  "geo": { f: "fi", c: 59880, col: "#ac4142" },
  "geojson": { f: "fi", c: 60094, col: "#75b5aa" },
  "geom": { f: "fi", c: 59880, col: "#ac4142" },
  "geometry": { f: "fi", c: 59880, col: "#ac4142" },
  "gf": { f: "fi", c: 59768, col: "#ac4142" },
  "ggr": { f: "fi", c: 60040, col: "#d28445" },
  "gi": { f: "fi", c: 59761, col: "#46788d" },
  "gif": { f: "oc", c: 61458, col: "#f4bf75" },
  "gih": { f: "fi", c: 60040, col: "#8f5536" },
  "git-blame-ignore-revs": { f: "dv", c: 58882, col: "#ac4142" },
  "gitattributes": { f: "dv", c: 58882, col: "#ac4142" },
  "gitconfig": { f: "dv", c: 58882, col: "#ac4142" },
  "gitignore": { f: "dv", c: 58882, col: "#ac4142" },
  "gitignore-global": { f: "dv", c: 58882, col: "#ac4142" },
  "gitignore_global": { f: "dv", c: 58882, col: "#ac4142" },
  "gko": { f: "oc", c: 61654, col: "#ac4142" },
  "glade": { f: "fi", c: 59704, col: "#90a959" },
  "glf": { f: "fi", c: 59767, col: "#6a9fb5" },
  "glsl": { f: "fi", c: 60026, col: "#4d9085" },
  "glslv": { f: "fi", c: 60026, col: "#4d9085" },
  "gltf": { f: "fi", c: 60071, col: "#90a959" },
  "glyphs": { f: "fi", c: 71, col: "#90a959" },
  "glyphslicense": { f: "oc", c: 61513, col: "#90a959" },
  "gm0": { f: "oc", c: 61654, col: "#90a959" },
  "gm1": { f: "oc", c: 61654, col: "#90a959" },
  "gm2": { f: "oc", c: 61654, col: "#90a959" },
  "gm3": { f: "oc", c: 61654, col: "#90a959" },
  "gm4": { f: "oc", c: 61654, col: "#90a959" },
  "gm5": { f: "oc", c: 61654, col: "#90a959" },
  "gm6": { f: "oc", c: 61654, col: "#90a959" },
  "gm7": { f: "oc", c: 61654, col: "#90a959" },
  "gm8": { f: "oc", c: 61654, col: "#90a959" },
  "gm9": { f: "oc", c: 61654, col: "#90a959" },
  "gml": { f: "fi", c: 59765, col: "#90a959" },
  "gms": { f: "fi", c: 59763, col: "#be2f31" },
  "gn": { f: "fi", c: 59941, col: "#46788d" },
  "gni": { f: "fi", c: 59941, col: "#6a9fb5" },
  "gnu": { f: "fi", c: 59001, col: "#ac4142" },
  "gnuplot": { f: "fi", c: 128200, col: "#ac4142" },
  "gnuplot_history": { f: "fi", c: 128200, col: "#ac4142" },
  "gnuplotrc": { f: "fi", c: 128200, col: "#ac4142" },
  "gnus": { f: "fi", c: 59686, col: "#ac4142" },
  "gnut": { f: "oc", c: 61618, col: "#ac4142" },
  "go": { f: "fi", c: 60078, col: "#6a9fb5" },
  "god": { f: "oc", c: 61511, col: "#ac4142" },
  "godot": { f: "fi", c: 59764, col: "#46788d" },
  "gohtml": { f: "fa", c: 61755, col: "#46788d" },
  "golo": { f: "fi", c: 59769, col: "#d28445" },
  "gp": { f: "fi", c: 128200, col: "#ac4142" },
  "gpb": { f: "oc", c: 61654, col: "#ee9e2e" },
  "gpi": { f: "fi", c: 8767, col: "#6a9fb5" },
  "gpl": { f: "fi", c: 60040, col: "#90a959" },
  "gplv2": { f: "fi", c: 59001, col: "#ac4142" },
  "gplv3": { f: "fi", c: 59001, col: "#ac4142" },
  "gpt": { f: "oc", c: 61654, col: "#f4bf75" },
  "gql": { f: "fi", c: 59772, col: "#aa759f" },
  "grace": { f: "oc", c: 61535, col: "#aa759f" },
  "gradle": { f: "fi", c: 59651, col: "#6a9fb5" },
  "gradlew": { f: "fi", c: 59651, col: "#825078" },
  "graffle": { f: "fi", c: 60335, col: "#90a959" },
  "grammar": { f: "fi", c: 10868, col: "#75b5aa" },
  "graphql": { f: "fi", c: 59772, col: "#ff00cc" },
  "graphqls": { f: "fi", c: 59772, col: "#ac4142" },
  "gremlin": { f: "oc", c: 61458, col: "#d28445" },
  "grm": { f: "fi", c: 10868, col: "#f4bf75" },
  "grn": { f: "oc", c: 61458, col: "#d28445" },
  "groff": { f: "fi", c: 59702, col: "#66783e" },
  "groovy": { f: "fi", c: 59652, col: "#9dc0ce" },
  "grt": { f: "fi", c: 59652, col: "#9dc0ce" },
  "grxml": { f: "oc", c: 61535, col: "#a35f27" },
  "gs": { f: "fi", c: 59770, col: "#6a9fb5" },
  "gsf": { f: "fi", c: 59733, col: "#a35f27" },
  "gsh": { f: "fi", c: 60026, col: "#4d9085" },
  "gshader": { f: "fi", c: 60026, col: "#4d9085" },
  "gsp": { f: "fi", c: 59652, col: "#9dc0ce" },
  "gspec": { f: "fi", c: 60120, col: "#6a9fb5" },
  "gsrc": { f: "oc", c: 61458, col: "#d28445" },
  "gss": { f: "fi", c: 60286, col: "#d28445" },
  "gst": { f: "fi", c: 59770, col: "#90a959" },
  "gstencil": { f: "fi", c: 60335, col: "#ac4142" },
  "gsx": { f: "fi", c: 59770, col: "#66783e" },
  "gtemplate": { f: "fi", c: 60335, col: "#66783e" },
  "gtest": { f: "fi", c: 60120, col: "#75b5aa" },
  "gtl": { f: "oc", c: 61654, col: "#6a9fb5" },
  "gto": { f: "oc", c: 61654, col: "#8f5536" },
  "gtp": { f: "oc", c: 61654, col: "#a35f27" },
  "gtpl": { f: "fi", c: 59652, col: "#9dc0ce" },
  "gts": { f: "oc", c: 61654, col: "#7c4426" },
  "gv": { f: "fi", c: 59773, col: "#6a9fb5" },
  "gvdesign": { f: "fi", c: 60162, col: "#f4bf75" },
  "gvimrc": { f: "dv", c: 59077, col: "#90a959" },
  "gvy": { f: "fi", c: 59652, col: "#9dc0ce" },
  "gyp": { f: "mf", c: 61772, col: "#90a959" },
  "gypi": { f: "mf", c: 61772, col: "#66783e" },
  "gz": { f: "oc", c: 61459, col: "#46788d" },
  "h": { f: "mf", c: 61702, col: "#aa759f" },
  "h++": { f: "mf", c: 61707, col: "#aa759f" },
  "h+p": { f: "mf", c: 61707, col: "#aa759f" },
  "h+x": { f: "mf", c: 61707, col: "#aa759f" },
  "h264": { f: "fi", c: 61527, col: "#46788d" },
  "hack": { f: "fi", c: 59854, col: "#f4bf75" },
  "hak": { f: "oc", c: 61459, col: "#46788d" },
  "haml": { f: "fi", c: 61787, col: "#f4bf75" },
  "haml.deface": { f: "fi", c: 61787, col: "#ac4142" },
  "hamlc": { f: "fi", c: 61787, col: "#8f5536" },
  "handlebars": { f: "fi", c: 58895, col: "#d28445" },
  "hats": { f: "fi", c: 59700, col: "#6a9fb5" },
  "hb": { f: "fi", c: 59771, col: "#46788d" },
  "hbs": { f: "fi", c: 58895, col: "#d28445" },
  "hbt": { f: "fi", c: 58895, col: "#d28445" },
  "hc": { f: "fi", c: 9878, col: "#f4bf75" },
  "hc.z": { f: "fi", c: 9878, col: "#d28445" },
  "hcl": { f: "fi", c: 59774, col: "#825078" },
  "hdp": { f: "oc", c: 61458, col: "#be2f31" },
  "hdr": { f: "oc", c: 61458, col: "#6a9fb5" },
  "heex": { f: "mf", c: 61715, col: "#aa759f" },
  "heic": { f: "oc", c: 61458, col: "#be2f31" },
  "heif": { f: "oc", c: 61458, col: "#d28445" },
  "heifs": { f: "oc", c: 61458, col: "#d28445" },
  "hgignore": { f: "fi", c: 9791, col: "#7f7f7f" },
  "hgrc": { f: "fi", c: 9791, col: "#7f7f7f" },
  "hgsub": { f: "fi", c: 9791, col: "#4d9085" },
  "hgsubstate": { f: "fi", c: 9791, col: "#75b5aa" },
  "hgtags": { f: "fi", c: 61461, col: "#75b5aa" },
  "hh": { f: "fi", c: 59854, col: "#d28445" },
  "hhi": { f: "fi", c: 59854, col: "#ac4142" },
  "hic": { f: "dv", c: 58984, col: "#ac4142" },
  "hif": { f: "oc", c: 61458, col: "#d28445" },
  "hip": { f: "fi", c: 127744, col: "#d28445" },
  "hipnc": { f: "fi", c: 127744, col: "#d28445" },
  "hjson": { f: "fi", c: 60094, col: "#75b5aa" },
  "hl": { f: "fi", c: 59981, col: "#ac4142" },
  "hlb": { f: "fi", c: 60102, col: "#6a9fb5" },
  "hlean": { f: "fi", c: 76, col: "#be2f31" },
  "hledger": { f: "oc", c: 61507, col: "#90a959" },
  "hlp": { f: "fa", c: 61529, col: "#46788d" },
  "hlsl": { f: "fi", c: 59880, col: "#6a9fb5" },
  "hlsli": { f: "fi", c: 59880, col: "#66783e" },
  "hnc": { f: "oc", c: 61588, col: "#d28445" },
  "hoerc": { f: "fi", c: 60183, col: "#ac4142" },
  "hound.yaml": { f: "fi", c: 60079, col: "#aa759f" },
  "hound.yml": { f: "fi", c: 60079, col: "#aa759f" },
  "hp+": { f: "mf", c: 61707, col: "#aa759f" },
  "hpgl": { f: "fi", c: 13259, col: "#6a9fb5" },
  "hpp": { f: "mf", c: 61707, col: "#aa759f" },
  "hpx": { f: "mf", c: 61707, col: "#aa759f" },
  "hqf": { f: "fi", c: 59813, col: "#be2f31" },
  "hql": { f: "mf", c: 61710, col: "#ac4142" },
  "hqx": { f: "oc", c: 61459, col: "#75b5aa" },
  "hrl": { f: "dv", c: 59057, col: "#8f5536" },
  "hs": { f: "mf", c: 61729, col: "#aa759f" },
  "hs-boot": { f: "mf", c: 61729, col: "#8f5536" },
  "hsc": { f: "mf", c: 61729, col: "#6a9fb5" },
  "hsig": { f: "mf", c: 61729, col: "#8f5536" },
  "hson": { f: "oc", c: 61590, col: "#d28445" },
  "hta": { f: "fa", c: 61755, col: "#a35f27" },
  "htc": { f: "mf", c: 61737, col: "#ee9e2e" },
  "htm": { f: "fa", c: 61755, col: "#d28445" },
  "htm.ecr": { f: "fa", c: 61755, col: "#75b5aa" },
  "htm.erb": { f: "fa", c: 61755, col: "#ac4142" },
  "htm.erb.deface": { f: "fa", c: 61755, col: "#ac4142" },
  "html": { f: "fa", c: 61755, col: "#d28445" },
  "html.ecr": { f: "fa", c: 61755, col: "#75b5aa" },
  "html.eex": { f: "fa", c: 61755, col: "#aa759f" },
  "html.erb": { f: "fa", c: 61755, col: "#ac4142" },
  "html.erb.deface": { f: "fa", c: 61755, col: "#ac4142" },
  "html.heex": { f: "fa", c: 61755, col: "#aa759f" },
  "html.leex": { f: "fa", c: 61755, col: "#aa759f" },
  "htmlhintrc": { f: "oc", c: 61487, col: "#ac4142" },
  "http": { f: "oc", c: 61590, col: "#ac4142" },
  "huskyrc": { f: "fi", c: 128054, col: "#6a9fb5" },
  "huskyrc.cjs": { f: "fi", c: 128054, col: "#90a959" },
  "huskyrc.js": { f: "fi", c: 128054, col: "#d28445" },
  "huskyrc.json": { f: "fi", c: 128054, col: "#f4bf75" },
  "huskyrc.mjs": { f: "fi", c: 128054, col: "#6a9fb5" },
  "huskyrc.yaml": { f: "fi", c: 128054, col: "#ac4142" },
  "huskyrc.yml": { f: "fi", c: 128054, col: "#ac4142" },
  "hx": { f: "fi", c: 59655, col: "#d28445" },
  "hx+": { f: "mf", c: 61707, col: "#aa759f" },
  "hxml": { f: "fi", c: 59655, col: "#d28445" },
  "hxp": { f: "mf", c: 61707, col: "#aa759f" },
  "hxproj": { f: "fi", c: 59963, col: "#6a9fb5" },
  "hxsl": { f: "fi", c: 59655, col: "#d28445" },
  "hxx": { f: "mf", c: 61707, col: "#aa759f" },
  "hy": { f: "fi", c: 59775, col: "#46788d" },
  "hypr": { f: "fi", c: 60329, col: "#fae0bc" },
  "hypr.live": { f: "fi", c: 60329, col: "#a35f27" },
  "hzp": { f: "oc", c: 61535, col: "#46788d" },
  "i": { f: "fi", c: 60239, col: "#75b5aa" },
  "i3": { f: "fi", c: 10104, col: "#6a9fb5" },
  "i386": { f: "fi", c: 60238, col: "#46788d" },
  "i3d": { f: "fi", c: 127744, col: "#d28445" },
  "i7x": { f: "fi", c: 59780, col: "#46788d" },
  "ia-32": { f: "fi", c: 60238, col: "#46788d" },
  "ia-32asm": { f: "fi", c: 60238, col: "#46788d" },
  "ia-64": { f: "fi", c: 60238, col: "#46788d" },
  "ia-64asm": { f: "fi", c: 60238, col: "#46788d" },
  "ia-86": { f: "fi", c: 60238, col: "#46788d" },
  "ia-86asm": { f: "fi", c: 60238, col: "#46788d" },
  "ia32": { f: "fi", c: 60238, col: "#46788d" },
  "ia32asm": { f: "fi", c: 60238, col: "#46788d" },
  "ia64": { f: "fi", c: 60238, col: "#46788d" },
  "ia64asm": { f: "fi", c: 60238, col: "#46788d" },
  "ia86": { f: "fi", c: 60238, col: "#46788d" },
  "ia86asm": { f: "fi", c: 60238, col: "#46788d" },
  "ia_32": { f: "fi", c: 60238, col: "#46788d" },
  "ia_32asm": { f: "fi", c: 60238, col: "#46788d" },
  "ia_64": { f: "fi", c: 60238, col: "#46788d" },
  "ia_64asm": { f: "fi", c: 60238, col: "#46788d" },
  "ia_86": { f: "fi", c: 60238, col: "#46788d" },
  "ia_86asm": { f: "fi", c: 60238, col: "#46788d" },
  "iced": { f: "fa", c: 61684, col: "#6a9fb5" },
  "icl": { f: "fi", c: 59739, col: "#4d9085" },
  "icns": { f: "oc", c: 61458, col: "#ff00cc" },
  "ico": { f: "oc", c: 61458, col: "#6a9fb5" },
  "idc": { f: "mf", c: 61702, col: "#90a959" },
  "idml": { f: "fi", c: 59892, col: "#cc00a3" },
  "idr": { f: "fi", c: 59779, col: "#be2f31" },
  "iff": { f: "oc", c: 61458, col: "#46788d" },
  "ig": { f: "fi", c: 10104, col: "#90a959" },
  "ihlp": { f: "fi", c: 59811, col: "#75b5aa" },
  "ijs": { f: "fi", c: 59703, col: "#9dc0ce" },
  "ik": { f: "fi", c: 59778, col: "#ac4142" },
  "ily": { f: "fi", c: 128174, col: "#66783e" },
  "imba": { f: "fi", c: 9983, col: "#f4bf75" },
  "iml": { f: "oc", c: 61535, col: "#ac4142" },
  "import": { f: "fi", c: 59764, col: "#ac4142" },
  "inc": { f: "dv", c: 58984, col: "#90a959" },
  "indb": { f: "fi", c: 59892, col: "#46788d" },
  "indd": { f: "fi", c: 59892, col: "#cc00a3" },
  "indent.pro": { f: "oc", c: 61487, col: "#6a9fb5" },
  "indl": { f: "fi", c: 59892, col: "#aa759f" },
  "indt": { f: "fi", c: 59892, col: "#825078" },
  "inf": { f: "fi", c: 61564, col: "#f4bf75" },
  "info": { f: "oc", c: 61457, col: "#46788d" },
  "infopathxml": { f: "fi", c: 59957, col: "#825078" },
  "ini": { f: "fi", c: 61564, col: "#f4bf75" },
  "ink": { f: "fi", c: 60110, col: "#46788d" },
  "ink2": { f: "fi", c: 60110, col: "#825078" },
  "inl": { f: "mf", c: 61707, col: "#ac4142" },
  "ino": { f: "fi", c: 59696, col: "#4d9085" },
  "inputrc": { f: "fi", c: 61640, col: "#ac4142" },
  "ins": { f: "fi", c: 58880, col: "#90a959" },
  "install": { f: "fi", c: 61640, col: "#aa759f" },
  "integrity.json": { f: "fi", c: 60203, col: "#90a959" },
  "intr": { f: "oc", c: 61535, col: "#46788d" },
  "inx": { f: "fi", c: 60046, col: "#825078" },
  "io": { f: "fi", c: 59777, col: "#825078" },
  "iol": { f: "fi", c: 60021, col: "#ac4142" },
  "ipf": { f: "fi", c: 59776, col: "#be2f31" },
  "ipp": { f: "mf", c: 61707, col: "#d28445" },
  "ipy": { f: "mf", c: 61772, col: "#6a9fb5" },
  "ipynb": { f: "fi", c: 59783, col: "#a35f27" },
  "irb-history": { f: "oc", c: 61590, col: "#ac4142" },
  "irclog": { f: "oc", c: 61457, col: "#6a9fb5" },
  "iris": { f: "fi", c: 8984, col: "#d28445" },
  "isl": { f: "fi", c: 59781, col: "#75b5aa" },
  "isml": { f: "fa", c: 61755, col: "#6a9fb5" },
  "iso": { f: "oc", c: 61459, col: "#6a9fb5" },
  "isolate": { f: "mf", c: 61772, col: "#66783e" },
  "iss": { f: "fi", c: 59781, col: "#46788d" },
  "it": { f: "fa", c: 61480, col: "#d28445" },
  "iuml": { f: "fi", c: 59773, col: "#d28445" },
  "ivy": { f: "oc", c: 61535, col: "#66783e" },
  "ixx": { f: "mf", c: 61707, col: "#6a9fb5" },
  "j": { f: "fi", c: 59806, col: "#a35f27" },
  "j2": { f: "fi", c: 59716, col: "#ac4142" },
  "j2c": { f: "oc", c: 61458, col: "#66783e" },
  "jade": { f: "fi", c: 59661, col: "#ac4142" },
  "jake": { f: "fi", c: 59720, col: "#f4bf75" },
  "jar": { f: "oc", c: 61459, col: "#cc00a3" },
  "jas": { f: "fi", c: 128006, col: "#f4bf75" },
  "jass": { f: "fi", c: 8546, col: "#ac4142" },
  "java": { f: "mf", c: 61734, col: "#aa759f" },
  "jbuilder": { f: "oc", c: 61511, col: "#be2f31" },
  "jelly": { f: "oc", c: 61535, col: "#f4bf75" },
  "jflex": { f: "oc", c: 61535, col: "#ac4142" },
  "jinja": { f: "fi", c: 59716, col: "#be2f31" },
  "jinja2": { f: "fi", c: 59716, col: "#ac4142" },
  "jison": { f: "fi", c: 59989, col: "#6a9fb5" },
  "jisonlex": { f: "fi", c: 59989, col: "#75b5aa" },
  "jl": { f: "fi", c: 9964, col: "#aa759f" },
  "jlex": { f: "oc", c: 61535, col: "#ac4142" },
  "jmd": { f: "oc", c: 61641, col: "#aa759f" },
  "jng": { f: "oc", c: 61458, col: "#75b5aa" },
  "joboptions": { f: "fa", c: 61487, col: "#be2f31" },
  "jos": { f: "fi", c: 60033, col: "#75b5aa" },
  "journal": { f: "oc", c: 61447, col: "#6a9fb5" },
  "joy": { f: "oc", c: 61535, col: "#f4bf75" },
  "jp2": { f: "oc", c: 61458, col: "#66783e" },
  "jpeg": { f: "oc", c: 61458, col: "#90a959" },
  "jpf": { f: "oc", c: 61458, col: "#66783e" },
  "jpg": { f: "oc", c: 61458, col: "#90a959" },
  "jpm": { f: "oc", c: 61458, col: "#66783e" },
  "jps": { f: "oc", c: 61458, col: "#4d9085" },
  "jpx": { f: "oc", c: 61458, col: "#66783e" },
  "jq": { f: "mf", c: 61710, col: "#6a9fb5" },
  "js": { f: "mf", c: 61737, col: "#f4bf75" },
  "js.ecr": { f: "mf", c: 61737, col: "#75b5aa" },
  "js.erb": { f: "mf", c: 61737, col: "#ac4142" },
  "js.flow": { f: "fi", c: 59681, col: "#d28445" },
  "js.map": { f: "fa", c: 62073, col: "#f4bf75" },
  "jsb": { f: "mf", c: 61737, col: "#8f5536" },
  "jsbeautifyrc": { f: "fi", c: 60186, col: "#f4bf75" },
  "jscad": { f: "fi", c: 59665, col: "#f4bf75" },
  "jscpd": { f: "fi", c: 60309, col: "#7f7f7f" },
  "jscpd.html": { f: "fi", c: 60309, col: "#d28445" },
  "jscpd.json": { f: "fi", c: 60309, col: "#7f7f7f" },
  "jscpd.xml": { f: "fi", c: 60309, col: "#75b5aa" },
  "jscript": { f: "mf", c: 61737, col: "#ac4142" },
  "jscsrc": { f: "fi", c: 60186, col: "#f4bf75" },
  "jse": { f: "mf", c: 61737, col: "#8f5536" },
  "jsfl": { f: "fi", c: 59694, col: "#f4bf75" },
  "jshintrc": { f: "fi", c: 60186, col: "#f4bf75" },
  "jslib": { f: "mf", c: 61737, col: "#ac4142" },
  "jsm": { f: "mf", c: 61737, col: "#6a9fb5" },
  "json": { f: "fi", c: 60094, col: "#75b5aa" },
  "json-tmlanguage": { f: "fi", c: 8482, col: "#aa759f" },
  "json.eex": { f: "oc", c: 61590, col: "#aa759f" },
  "json5": { f: "fi", c: 9336, col: "#ee9e2e" },
  "jsonc": { f: "fi", c: 60094, col: "#46788d" },
  "jsonl": { f: "oc", c: 61590, col: "#a35f27" },
  "jsonld": { f: "fi", c: 59736, col: "#6a9fb5" },
  "jsonnet": { f: "fi", c: 60190, col: "#46788d" },
  "jsont": { f: "fi", c: 59998, col: "#825078" },
  "jsp": { f: "fa", c: 61755, col: "#aa759f" },
  "jspf": { f: "fa", c: 61755, col: "#825078" },
  "jspre": { f: "mf", c: 61737, col: "#d28445" },
  "jsproj": { f: "oc", c: 61535, col: "#ee9e2e" },
  "jspx": { f: "oc", c: 61535, col: "#825078" },
  "jss": { f: "mf", c: 61737, col: "#90a959" },
  "jsx": { f: "fi", c: 59878, col: "#6a9fb5" },
  "jxr": { f: "oc", c: 61458, col: "#be2f31" },
  "k": { f: "fi", c: 60059, col: "#825078" },
  "kazelcfg.json": { f: "fi", c: 9096, col: "#6a9fb5" },
  "key": { f: "oc", c: 61513, col: "#6a9fb5" },
  "keynote": { f: "fi", c: 59877, col: "#6a9fb5" },
  "kicad_dru": { f: "fi", c: 59980, col: "#ac4142" },
  "kicad_mod": { f: "fi", c: 59980, col: "#90a959" },
  "kicad_pcb": { f: "fi", c: 59980, col: "#46788d" },
  "kicad_pcb-bak": { f: "fi", c: 59980, col: "#be2f31" },
  "kicad_prl": { f: "fi", c: 59980, col: "#d28445" },
  "kicad_pro": { f: "fi", c: 59980, col: "#d28445" },
  "kicad_sch": { f: "fi", c: 59980, col: "#66783e" },
  "kicad_sym": { f: "fi", c: 59980, col: "#66783e" },
  "kicad_wks": { f: "fi", c: 59980, col: "#75b5aa" },
  "kick": { f: "fi", c: 60183, col: "#ac4142" },
  "kid": { f: "fi", c: 59766, col: "#ac4142" },
  "kit": { f: "fa", c: 61755, col: "#90a959" },
  "kml": { f: "fa", c: 61612, col: "#90a959" },
  "knc": { f: "oc", c: 61588, col: "#d28445" },
  "knt": { f: "fi", c: 59877, col: "#46788d" },
  "ko": { f: "oc", c: 61588, col: "#66783e" },
  "kojo": { f: "mf", c: 61780, col: "#90a959" },
  "krl": { f: "fi", c: 59784, col: "#6a9fb5" },
  "ks": { f: "fi", c: 107, col: "#66783e" },
  "ksh": { f: "fi", c: 61640, col: "#ee9e2e" },
  "kshrc": { f: "fi", c: 61640, col: "#ee9e2e" },
  "ksy": { f: "fi", c: 12459, col: "#8f5536" },
  "kt": { f: "fi", c: 59785, col: "#46788d" },
  "ktm": { f: "fi", c: 59785, col: "#6a9fb5" },
  "kts": { f: "fi", c: 59785, col: "#d28445" },
  "kusto": { f: "fi", c: 60314, col: "#6a9fb5" },
  "kv": { f: "fi", c: 59649, col: "#7c4426" },
  "kys": { f: "fi", c: 61564, col: "#ac4142" },
  "kys_mac": { f: "fi", c: 61564, col: "#ac4142" },
  "l": { f: "fi", c: 60197, col: "#aa759f" },
  "la": { f: "oc", c: 61588, col: "#be2f31" },
  "laccdb": { f: "fi", c: 59882, col: "#be7953" },
  "lagda": { f: "fi", c: 78170, col: "#75b5aa" },
  "languagebabel": { f: "fi", c: 59679, col: "#f4bf75" },
  "lark": { f: "fi", c: 78187, col: "#46788d" },
  "las": { f: "fi", c: 59788, col: "#46788d" },
  "lasso": { f: "fi", c: 59788, col: "#46788d" },
  "lasso8": { f: "fi", c: 59788, col: "#6a9fb5" },
  "lasso9": { f: "fi", c: 59788, col: "#aa759f" },
  "lassoapp": { f: "fi", c: 59788, col: "#be2f31" },
  "lat": { f: "fi", c: 128038, col: "#6a9fb5" },
  "latte": { f: "fa", c: 61755, col: "#ac4142" },
  "launch": { f: "oc", c: 61535, col: "#6a9fb5" },
  "layout": { f: "fi", c: 60028, col: "#ac4142" },
  "lbm": { f: "oc", c: 61458, col: "#46788d" },
  "lbnf": { f: "fi", c: 10868, col: "#ee9e2e" },
  "lbx": { f: "fi", c: 58880, col: "#6a9fb5" },
  "lcov": { f: "oc", c: 61457, col: "#46788d" },
  "ld": { f: "fi", c: 61564, col: "#be2f31" },
  "ldif": { f: "fi", c: 61564, col: "#66783e" },
  "ldj": { f: "oc", c: 61590, col: "#a35f27" },
  "ldjson": { f: "oc", c: 61590, col: "#a35f27" },
  "ldml": { f: "fi", c: 59788, col: "#ac4142" },
  "lds": { f: "fi", c: 61564, col: "#ac4142" },
  "lean": { f: "fi", c: 76, col: "#825078" },
  "ledger": { f: "oc", c: 61507, col: "#6a9fb5" },
  "leex": { f: "mf", c: 61715, col: "#aa759f" },
  "lektorproject": { f: "fi", c: 60089, col: "#d28445" },
  "less": { f: "fa", c: 61756, col: "#46788d" },
  "lesshst": { f: "oc", c: 61590, col: "#ac4142" },
  "lex": { f: "fi", c: 66031, col: "#75b5aa" },
  "lfe": { f: "fi", c: 59724, col: "#be2f31" },
  "lfm": { f: "fi", c: 59690, col: "#6a9fb5" },
  "lfsconfig": { f: "dv", c: 58882, col: "#ac4142" },
  "lgt": { f: "fi", c: 59789, col: "#ac4142" },
  "lhs": { f: "mf", c: 61729, col: "#46788d" },
  "libsonnet": { f: "fi", c: 60190, col: "#6a9fb5" },
  "licence": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licences": { f: "oc", c: 61447, col: "#6a9fb5" },
  "license": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licenses": { f: "oc", c: 61447, col: "#6a9fb5" },
  "lid": { f: "oc", c: 61535, col: "#aa759f" },
  "lidr": { f: "fi", c: 59779, col: "#8f5536" },
  "liff": { f: "oc", c: 61458, col: "#46788d" },
  "linq": { f: "fi", c: 120524, col: "#cc00a3" },
  "lintstagedrc": { f: "oc", c: 61487, col: "#a35f27" },
  "liquid": { f: "fi", c: 59855, col: "#90a959" },
  "lisp": { f: "fi", c: 59656, col: "#be2f31" },
  "litcoffee": { f: "fa", c: 61684, col: "#be7953" },
  "lkml": { f: "fi", c: 59790, col: "#aa759f" },
  "ll": { f: "fi", c: 59677, col: "#66783e" },
  "lnk": { f: "oc", c: 61616, col: "#6a9fb5" },
  "lo": { f: "oc", c: 61588, col: "#ac4142" },
  "log": { f: "oc", c: 61457, col: "#8f5536" },
  "logtalk": { f: "fi", c: 59789, col: "#ac4142" },
  "lol": { f: "fi", c: 128570, col: "#be2f31" },
  "lookml": { f: "fi", c: 59790, col: "#aa759f" },
  "lp": { f: "oc", c: 61535, col: "#825078" },
  "lpi": { f: "fi", c: 59690, col: "#46788d" },
  "lpk": { f: "fi", c: 59690, col: "#4d9085" },
  "lpr": { f: "fi", c: 59690, col: "#825078" },
  "lps": { f: "fi", c: 59690, col: "#ac4142" },
  "lr": { f: "fi", c: 60089, col: "#825078" },
  "lrs": { f: "fi", c: 59690, col: "#8f5536" },
  "lrt": { f: "fi", c: 59690, col: "#be2f31" },
  "ls": { f: "fi", c: 59668, col: "#6a9fb5" },
  "lsl": { f: "fi", c: 59787, col: "#75b5aa" },
  "lslp": { f: "fi", c: 59787, col: "#4d9085" },
  "lsp": { f: "fi", c: 59656, col: "#ac4142" },
  "lsproj": { f: "dv", c: 58892, col: "#a7d0c9" },
  "lst": { f: "fi", c: 60237, col: "#6a9fb5" },
  "ltx": { f: "fi", c: 58880, col: "#6a9fb5" },
  "lua": { f: "fi", c: 59675, col: "#6a9fb5" },
  "luacheckrc": { f: "fi", c: 59675, col: "#90a959" },
  "lvlib": { f: "fi", c: 59786, col: "#46788d" },
  "lvproj": { f: "fi", c: 59786, col: "#46788d" },
  "lwo": { f: "fi", c: 59899, col: "#ac4142" },
  "lws": { f: "fi", c: 59899, col: "#6a9fb5" },
  "lx": { f: "fi", c: 66031, col: "#75b5aa" },
  "lxo": { f: "fi", c: 61471, col: "#75b5aa" },
  "ly": { f: "fi", c: 128174, col: "#90a959" },
  "lz": { f: "oc", c: 61459, col: "#8f5536" },
  "lzma": { f: "oc", c: 61459, col: "#8f5536" },
  "lzo": { f: "oc", c: 61459, col: "#8f5536" },
  "m": { f: "fi", c: 59986, col: "#ac4142" },
  "m2": { f: "fi", c: 9796, col: "#a7d0c9" },
  "m3": { f: "fi", c: 10104, col: "#46788d" },
  "m4": { f: "oc", c: 61535, col: "#ac4142" },
  "m4a": { f: "fa", c: 61480, col: "#75b5aa" },
  "m4p": { f: "fa", c: 61480, col: "#4d9085" },
  "m4v": { f: "fi", c: 61527, col: "#46788d" },
  "m68k": { f: "fi", c: 60237, col: "#be2f31" },
  "ma": { f: "fi", c: 59792, col: "#d28445" },
  "maff": { f: "oc", c: 61459, col: "#d28445" },
  "mailmap": { f: "dv", c: 58882, col: "#ac4142" },
  "mak": { f: "oc", c: 61558, col: "#f4bf75" },
  "make": { f: "oc", c: 61558, col: "#f4bf75" },
  "makefile": { f: "oc", c: 61558, col: "#f4bf75" },
  "makfile": { f: "oc", c: 61558, col: "#f4bf75" },
  "mako": { f: "fi", c: 59791, col: "#46788d" },
  "man": { f: "fi", c: 59702, col: "#66783e" },
  "mandoc": { f: "fi", c: 59702, col: "#66783e" },
  "manifest": { f: "oc", c: 61535, col: "#6a9fb5" },
  "mao": { f: "fi", c: 59791, col: "#46788d" },
  "map": { f: "fa", c: 62073, col: "#46788d" },
  "mapping": { f: "fa", c: 62073, col: "#46788d" },
  "markdown": { f: "oc", c: 61641, col: "#6a9fb5" },
  "marko": { f: "fi", c: 59680, col: "#6a9fb5" },
  "marko.cjs": { f: "fi", c: 59680, col: "#8f5536" },
  "marko.js": { f: "fi", c: 59680, col: "#8f5536" },
  "marko.mjs": { f: "fi", c: 59680, col: "#8f5536" },
  "mask": { f: "oc", c: 61535, col: "#ac4142" },
  "mat": { f: "dv", c: 58913, col: "#ac4142" },
  "mata": { f: "fi", c: 59811, col: "#4d9085" },
  "matah": { f: "fi", c: 59811, col: "#a7d0c9" },
  "match": { f: "fa", c: 62073, col: "#8f5536" },
  "mathematica": { f: "fi", c: 59792, col: "#be2f31" },
  "matlab": { f: "fi", c: 59793, col: "#f4bf75" },
  "mawk": { f: "fi", c: 128039, col: "#8f5536" },
  "max": { f: "fi", c: 59648, col: "#4d9085" },
  "maxhelp": { f: "fi", c: 59795, col: "#ac4142" },
  "maxpat": { f: "fi", c: 59795, col: "#825078" },
  "maxproj": { f: "fi", c: 59795, col: "#6a9fb5" },
  "mb": { f: "fi", c: 59894, col: "#4d9085" },
  "mbox": { f: "oc", c: 61499, col: "#ac4142" },
  "mbx": { f: "oc", c: 61499, col: "#ac4142" },
  "mce": { f: "fi", c: 59648, col: "#ac4142" },
  "mcf": { f: "fi", c: 61564, col: "#6a9fb5" },
  "mcfi": { f: "fi", c: 59894, col: "#825078" },
  "mcfp": { f: "fi", c: 59894, col: "#825078" },
  "mcfunction": { f: "fi", c: 59868, col: "#b2c38b" },
  "mclevel": { f: "fi", c: 59868, col: "#90a959" },
  "mcpack": { f: "fi", c: 59868, col: "#66783e" },
  "mcr": { f: "fi", c: 59648, col: "#825078" },
  "mcworld": { f: "fi", c: 59868, col: "#6a9fb5" },
  "md": { f: "oc", c: 61641, col: "#6a9fb5" },
  "md5sum": { f: "fi", c: 61461, col: "#90a959" },
  "md5sums": { f: "fi", c: 61461, col: "#90a959" },
  "mdl": { f: "fi", c: 59880, col: "#ac4142" },
  "mdlp": { f: "fi", c: 59793, col: "#ac4142" },
  "mdo": { f: "fi", c: 59944, col: "#ac4142" },
  "mdoc": { f: "fi", c: 59702, col: "#66783e" },
  "mdown": { f: "oc", c: 61641, col: "#6a9fb5" },
  "mdpolicy": { f: "oc", c: 61535, col: "#46788d" },
  "mdtext": { f: "oc", c: 61641, col: "#6a9fb5" },
  "mdtxt": { f: "oc", c: 61641, col: "#6a9fb5" },
  "mdw": { f: "fi", c: 59882, col: "#825078" },
  "mdwn": { f: "oc", c: 61641, col: "#6a9fb5" },
  "mdx": { f: "fi", c: 60087, col: "#d28445" },
  "me": { f: "fi", c: 59702, col: "#66783e" },
  "mediawiki": { f: "fi", c: 59732, col: "#f4bf75" },
  "mel": { f: "fi", c: 59894, col: "#46788d" },
  "menu": { f: "oc", c: 61535, col: "#6a9fb5" },
  "mermaid": { f: "fi", c: 60292, col: "#6a9fb5" },
  "meta": { f: "dv", c: 58913, col: "#be2f31" },
  "metal": { f: "fi", c: 77, col: "#4d9085" },
  "mf": { f: "fi", c: 120236, col: "#66783e" },
  "mg": { f: "fi", c: 10104, col: "#66783e" },
  "mht": { f: "fa", c: 61755, col: "#6a9fb5" },
  "mhtml": { f: "fa", c: 61755, col: "#6a9fb5" },
  "mid": { f: "fa", c: 61441, col: "#46788d" },
  "midi": { f: "fa", c: 61441, col: "#46788d" },
  "mint": { f: "fi", c: 127807, col: "#90a959" },
  "mipage": { f: "fi", c: 59660, col: "#66783e" },
  "mir": { f: "fi", c: 59797, col: "#9dc0ce" },
  "mirah": { f: "fi", c: 59797, col: "#9dc0ce" },
  "mixin.json": { f: "fi", c: 60345, col: "#d28445" },
  "mixins.json": { f: "fi", c: 60345, col: "#d28445" },
  "mj2": { f: "oc", c: 61458, col: "#66783e" },
  "mjml": { f: "fi", c: 60015, col: "#ac4142" },
  "mjmlslim": { f: "fi", c: 60015, col: "#d28445" },
  "mjs": { f: "mf", c: 61737, col: "#6a9fb5" },
  "mjs.map": { f: "fa", c: 62073, col: "#6a9fb5" },
  "mjs.snap": { f: "fi", c: 59961, col: "#6a9fb5" },
  "mk": { f: "oc", c: 61558, col: "#f4bf75" },
  "mk3d": { f: "fi", c: 61527, col: "#aa759f" },
  "mka": { f: "fa", c: 61480, col: "#aa759f" },
  "mkd": { f: "oc", c: 61641, col: "#6a9fb5" },
  "mkdn": { f: "oc", c: 61641, col: "#6a9fb5" },
  "mkdown": { f: "oc", c: 61641, col: "#6a9fb5" },
  "mkfile": { f: "oc", c: 61558, col: "#f4bf75" },
  "mkii": { f: "fi", c: 58880, col: "#d28445" },
  "mkiv": { f: "fi", c: 58880, col: "#d28445" },
  "mks": { f: "fi", c: 61527, col: "#aa759f" },
  "mksh": { f: "fi", c: 61640, col: "#ee9e2e" },
  "mkshrc": { f: "fi", c: 61640, col: "#ee9e2e" },
  "mkv": { f: "fi", c: 61527, col: "#aa759f" },
  "mkvi": { f: "fi", c: 58880, col: "#d28445" },
  "ml": { f: "fi", c: 59674, col: "#d28445" },
  "ml4": { f: "fi", c: 59674, col: "#90a959" },
  "mlappinstall": { f: "fi", c: 59793, col: "#7c4426" },
  "mli": { f: "fi", c: 59674, col: "#a35f27" },
  "mll": { f: "fi", c: 59674, col: "#66783e" },
  "mlpkginstall": { f: "fi", c: 59793, col: "#75b5aa" },
  "mltbx": { f: "fi", c: 59793, col: "#be2f31" },
  "mly": { f: "fi", c: 59674, col: "#ee9e2e" },
  "mm": { f: "mf", c: 61758, col: "#46788d" },
  "mmd": { f: "fi", c: 60292, col: "#6a9fb5" },
  "mmk": { f: "oc", c: 61558, col: "#9dc0ce" },
  "mms": { f: "oc", c: 61558, col: "#6a9fb5" },
  "mn": { f: "fi", c: 59793, col: "#825078" },
  "mng": { f: "oc", c: 61458, col: "#d28445" },
  "mo": { f: "fi", c: 60159, col: "#ac4142" },
  "mocha.opts": { f: "fi", c: 9982, col: "#be7953" },
  "mocharc.cjs": { f: "fi", c: 9982, col: "#8f5536" },
  "mocharc.js": { f: "fi", c: 9982, col: "#8f5536" },
  "mocharc.json": { f: "fi", c: 9982, col: "#8f5536" },
  "mocharc.jsonc": { f: "fi", c: 9982, col: "#8f5536" },
  "mocharc.mjs": { f: "fi", c: 9982, col: "#8f5536" },
  "mocharc.yaml": { f: "fi", c: 9982, col: "#8f5536" },
  "mocharc.yml": { f: "fi", c: 9982, col: "#8f5536" },
  "mod": { f: "fi", c: 59798, col: "#6a9fb5" },
  "mode0v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode1v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode2v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode3v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode4v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode5v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode6v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode7v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode8v3": { f: "dv", c: 58899, col: "#ac4142" },
  "mode9v3": { f: "dv", c: 58899, col: "#ac4142" },
  "modelproj": { f: "dv", c: 58892, col: "#be2f31" },
  "module": { f: "oc", c: 61487, col: "#6a9fb5" },
  "modulefile": { f: "fi", c: 61635, col: "#46788d" },
  "moho": { f: "fi", c: 60142, col: "#d28445" },
  "mohoaction": { f: "fi", c: 60142, col: "#6a9fb5" },
  "mohobrush": { f: "fi", c: 60142, col: "#8f5536" },
  "mohoexport": { f: "fi", c: 60142, col: "#f4bf75" },
  "mohoproj": { f: "fi", c: 60142, col: "#d28445" },
  "mohostyle": { f: "fi", c: 60142, col: "#aa759f" },
  "mom": { f: "fi", c: 59702, col: "#66783e" },
  "monkey": { f: "fi", c: 59799, col: "#8f5536" },
  "moo": { f: "fi", c: 59796, col: "#75b5aa" },
  "moon": { f: "fa", c: 61830, col: "#f4bf75" },
  "more": { f: "oc", c: 61457, col: "#aa759f" },
  "mov": { f: "fi", c: 61527, col: "#75b5aa" },
  "mp": { f: "fi", c: 120236, col: "#be2f31" },
  "mp+": { f: "fa", c: 61480, col: "#66783e" },
  "mp3": { f: "fa", c: 61480, col: "#ac4142" },
  "mp4": { f: "fi", c: 61527, col: "#46788d" },
  "mpc": { f: "fa", c: 61480, col: "#66783e" },
  "mpeg": { f: "fi", c: 61527, col: "#ac4142" },
  "mpfa": { f: "fi", c: 9764, col: "#d28445" },
  "mpg": { f: "fi", c: 61527, col: "#ac4142" },
  "mpo": { f: "oc", c: 61458, col: "#ff00cc" },
  "mpp": { f: "fi", c: 60136, col: "#90a959" },
  "mpt": { f: "fi", c: 60136, col: "#66783e" },
  "mq4": { f: "oc", c: 61535, col: "#46788d" },
  "mq5": { f: "oc", c: 61535, col: "#46788d" },
  "mqh": { f: "oc", c: 61535, col: "#46788d" },
  "mrb": { f: "fi", c: 59928, col: "#ac4142" },
  "mrc": { f: "fi", c: 60218, col: "#ac4142" },
  "ms": { f: "fi", c: 59648, col: "#46788d" },
  "msg": { f: "oc", c: 61457, col: "#d28445" },
  "msi": { f: "dv", c: 58895, col: "#888888" },
  "mspec": { f: "oc", c: 61511, col: "#ac4142" },
  "mss": { f: "fi", c: 59713, col: "#75b5aa" },
  "mt": { f: "fi", c: 59792, col: "#8f5536" },
  "mtl": { f: "fi", c: 59880, col: "#46788d" },
  "mtml": { f: "oc", c: 61535, col: "#46788d" },
  "mtn-ignore": { f: "fi", c: 128e3, col: "#825078" },
  "mts": { f: "fi", c: 678, col: "#6a9fb5" },
  "mu": { f: "fi", c: 59850, col: "#ac4142" },
  "mud": { f: "fi", c: 438, col: "#8f5536" },
  "muf": { f: "oc", c: 61535, col: "#d28445" },
  "mumps": { f: "oc", c: 61535, col: "#ac4142" },
  "muse": { f: "fi", c: 60210, col: "#be2f31" },
  "mustache": { f: "fi", c: 58895, col: "#d28445" },
  "mxml": { f: "oc", c: 61535, col: "#7c4426" },
  "mxt": { f: "fi", c: 59795, col: "#aa759f" },
  "mysql": { f: "mf", c: 61710, col: "#d28445" },
  "myt": { f: "oc", c: 61535, col: "#46788d" },
  "mzn": { f: "fi", c: 59987, col: "#6a9fb5" },
  "n": { f: "fi", c: 59702, col: "#66783e" },
  "n64": { f: "fi", c: 110, col: "#4d9085" },
  "nanorc": { f: "fi", c: 60022, col: "#6a9fb5" },
  "nasl": { f: "fi", c: 9187, col: "#75b5aa" },
  "nasm": { f: "fi", c: 60018, col: "#46788d" },
  "natvis": { f: "oc", c: 61535, col: "#66783e" },
  "nawk": { f: "fi", c: 128039, col: "#90a959" },
  "nb": { f: "fi", c: 59792, col: "#a35f27" },
  "nbib": { f: "oc", c: 61447, col: "#6a9fb5" },
  "nbp": { f: "fi", c: 59792, col: "#be2f31" },
  "nc": { f: "mf", c: 61702, col: "#46788d" },
  "ncl": { f: "fa", c: 61612, col: "#90a959" },
  "ncs": { f: "fi", c: 9215, col: "#be2f31" },
  "ndb": { f: "fi", c: 9215, col: "#8f5536" },
  "ndjson": { f: "oc", c: 61590, col: "#d28445" },
  "ndproj": { f: "fi", c: 60084, col: "#6a9fb5" },
  "neko": { f: "fi", c: 59909, col: "#d28445" },
  "neon": { f: "fi", c: 60302, col: "#7f7f7f" },
  "net": { f: "oc", c: 61654, col: "#46788d" },
  "nexrc": { f: "dv", c: 59077, col: "#90a959" },
  "nf": { f: "fi", c: 60069, col: "#90a959" },
  "nfo": { f: "oc", c: 61457, col: "#46788d" },
  "nginx": { f: "fi", c: 988267, col: "#90a959" },
  "nginxconf": { f: "fi", c: 988267, col: "#90a959" },
  "ni": { f: "fi", c: 59780, col: "#6a9fb5" },
  "nib": { f: "fi", c: 10002, col: "#a35f27" },
  "nim": { f: "fi", c: 59800, col: "#90a959" },
  "nimble": { f: "fi", c: 60293, col: "#7f7f7f" },
  "nimrod": { f: "fi", c: 59800, col: "#90a959" },
  "ninja": { f: "fi", c: 10027, col: "#6a9fb5" },
  "ninja.d": { f: "fi", c: 10027, col: "#4d9085" },
  "nit": { f: "fi", c: 59801, col: "#66783e" },
  "nix": { f: "fi", c: 59802, col: "#75b5aa" },
  "njk": { f: "fi", c: 59731, col: "#66783e" },
  "njs": { f: "dv", c: 58904, col: "#90a959" },
  "njsproj": { f: "dv", c: 58892, col: "#c97071" },
  "nk2": { f: "fi", c: 60122, col: "#be2f31" },
  "nl": { f: "fi", c: 59656, col: "#8f5536" },
  "nlogo": { f: "fi", c: 59804, col: "#ac4142" },
  "no": { f: "oc", c: 61457, col: "#ac4142" },
  "node": { f: "dv", c: 58904, col: "#66783e" },
  "node-version": { f: "dv", c: 58904, col: "#66783e" },
  "node_repl_history": { f: "dv", c: 58904, col: "#66783e" },
  "nodemonignore": { f: "fi", c: 59942, col: "#90a959" },
  "nojekyll": { f: "dv", c: 58893, col: "#90a959" },
  "nomad": { f: "fi", c: 60054, col: "#90a959" },
  "noon": { f: "fi", c: 60211, col: "#7f7f7f" },
  "nproj": { f: "fi", c: 60084, col: "#6a9fb5" },
  "npy": { f: "fi", c: 60328, col: "#75b5aa" },
  "npz": { f: "fi", c: 60328, col: "#4d9085" },
  "nqp": { f: "fi", c: 59756, col: "#825078" },
  "nr": { f: "fi", c: 59702, col: "#66783e" },
  "nroff": { f: "fi", c: 59702, col: "#66783e" },
  "nrrd": { f: "oc", c: 61458, col: "#46788d" },
  "nse": { f: "fi", c: 59725, col: "#46788d" },
  "nsh": { f: "fi", c: 59934, col: "#4d9085" },
  "nsi": { f: "fi", c: 59934, col: "#aa759f" },
  "nss": { f: "fi", c: 9215, col: "#46788d" },
  "nu": { f: "fa", c: 61880, col: "#b2c38b" },
  "numpy": { f: "fi", c: 60328, col: "#46788d" },
  "numpyw": { f: "fi", c: 60328, col: "#6a9fb5" },
  "numsc": { f: "fi", c: 60328, col: "#d28445" },
  "nunjucks": { f: "fi", c: 59731, col: "#66783e" },
  "nupkg": { f: "fi", c: 59865, col: "#aa759f" },
  "nuspec": { f: "fi", c: 59865, col: "#6a9fb5" },
  "nut": { f: "oc", c: 61618, col: "#8f5536" },
  "nvimrc": { f: "dv", c: 59077, col: "#90a959" },
  "nvmrc": { f: "dv", c: 58904, col: "#90a959" },
  "nvram": { f: "fi", c: 59977, col: "#6a9fb5" },
  "nxc": { f: "fi", c: 60011, col: "#d28445" },
  "ny": { f: "fi", c: 59656, col: "#6a9fb5" },
  "o": { f: "oc", c: 61588, col: "#ac4142" },
  "o3": { f: "fi", c: 60330, col: "#7f7f7f" },
  "oab": { f: "fi", c: 60122, col: "#6a9fb5" },
  "ob2": { f: "fi", c: 60223, col: "#aa759f" },
  "obj": { f: "fi", c: 59880, col: "#ac4142" },
  "objdump": { f: "oc", c: 61588, col: "#a35f27" },
  "ocrec": { f: "fi", c: 60121, col: "#46788d" },
  "octave": { f: "fi", c: 59955, col: "#d28445" },
  "octave_hist": { f: "fi", c: 59955, col: "#d28445" },
  "octaverc": { f: "fi", c: 59955, col: "#a35f27" },
  "od": { f: "oc", c: 61590, col: "#7f7f7f" },
  "odb": { f: "fi", c: 59876, col: "#ff4ddb" },
  "odd": { f: "oc", c: 61535, col: "#b2c38b" },
  "odf": { f: "fi", c: 59876, col: "#8f5536" },
  "odg": { f: "fi", c: 59876, col: "#ac4142" },
  "odin": { f: "fi", c: 60214, col: "#6a9fb5" },
  "odp": { f: "fi", c: 59876, col: "#aa759f" },
  "ods": { f: "fi", c: 59876, col: "#90a959" },
  "odt": { f: "fi", c: 59876, col: "#6a9fb5" },
  "oft": { f: "fi", c: 60122, col: "#8f5536" },
  "oga": { f: "fa", c: 61480, col: "#a35f27" },
  "ogg": { f: "fi", c: 61527, col: "#d28445" },
  "ogm": { f: "fi", c: 61527, col: "#d28445" },
  "ogone": { f: "fi", c: 60330, col: "#7f7f7f" },
  "ogv": { f: "fi", c: 61527, col: "#d28445" },
  "ohm": { f: "oc", c: 61535, col: "#ee9e2e" },
  "ol": { f: "fi", c: 60021, col: "#cc00a3" },
  "old": { f: "fa", c: 61914, col: "#888888" },
  "olk14": { f: "fi", c: 60122, col: "#4d9085" },
  "omgrofl": { f: "oc", c: 61535, col: "#825078" },
  "one": { f: "fi", c: 59883, col: "#825078" },
  "onlydata": { f: "oc", c: 61590, col: "#7f7f7f" },
  "ooc": { f: "fi", c: 59851, col: "#90a959" },
  "opa": { f: "fi", c: 9729, col: "#6a9fb5" },
  "opal": { f: "oc", c: 61511, col: "#ac4142" },
  "opencl": { f: "fi", c: 59807, col: "#ac4142" },
  "opts": { f: "fi", c: 61564, col: "#90a959" },
  "opus": { f: "fa", c: 61480, col: "#7c4426" },
  "or": { f: "fi", c: 59690, col: "#6a9fb5" },
  "ora": { f: "oc", c: 61458, col: "#f4bf75" },
  "orc": { f: "fi", c: 59888, col: "#8f5536" },
  "org": { f: "fi", c: 59671, col: "#66783e" },
  "orig": { f: "fa", c: 61914, col: "#888888" },
  "os": { f: "fi", c: 42474, col: "#be2f31" },
  "osm": { f: "oc", c: 61535, col: "#825078" },
  "otf": { f: "fi", c: 60074, col: "#ee9e2e" },
  "otg": { f: "fi", c: 59876, col: "#be2f31" },
  "otm": { f: "fi", c: 60122, col: "#ac4142" },
  "otp": { f: "fi", c: 59876, col: "#cc00a3" },
  "ots": { f: "fi", c: 59876, col: "#66783e" },
  "ott": { f: "fi", c: 59876, col: "#46788d" },
  "out": { f: "oc", c: 61588, col: "#ac4142" },
  "ova": { f: "fi", c: 59966, col: "#6a9fb5" },
  "ovf": { f: "fi", c: 59966, col: "#aa759f" },
  "ovpn": { f: "fi", c: 60147, col: "#d28445" },
  "owl": { f: "fi", c: 59735, col: "#46788d" },
  "ox": { f: "fi", c: 59809, col: "#75b5aa" },
  "oxh": { f: "fi", c: 59809, col: "#90a959" },
  "oxo": { f: "fi", c: 59809, col: "#6a9fb5" },
  "oxygene": { f: "fi", c: 59839, col: "#75b5aa" },
  "oz": { f: "fi", c: 59838, col: "#f4bf75" },
  "p": { f: "fi", c: 60124, col: "#90a959" },
  "p21": { f: "fi", c: 59880, col: "#d28445" },
  "p4": { f: "fi", c: 59984, col: "#825078" },
  "p6": { f: "fi", c: 59756, col: "#9dc0ce" },
  "p6l": { f: "fi", c: 59756, col: "#6a9fb5" },
  "p6m": { f: "fi", c: 59756, col: "#cc00a3" },
  "p8": { f: "fi", c: 60092, col: "#ac4142" },
  "pac": { f: "mf", c: 61737, col: "#aa759f" },
  "packages": { f: "oc", c: 61636, col: "#90a959" },
  "pairs": { f: "oc", c: 61487, col: "#66783e" },
  "pak": { f: "oc", c: 61588, col: "#a35f27" },
  "pan": { f: "fi", c: 59837, col: "#ac4142" },
  "parrot": { f: "fi", c: 59835, col: "#90a959" },
  "pas": { f: "fi", c: 59690, col: "#aa759f" },
  "pascal": { f: "fi", c: 59690, col: "#aa759f" },
  "pasm": { f: "fi", c: 59835, col: "#66783e" },
  "pat": { f: "fi", c: 59795, col: "#90a959" },
  "patch": { f: "fi", c: 59745, col: "#90a959" },
  "pb": { f: "fi", c: 437, col: "#ac4142" },
  "pbi": { f: "fi", c: 437, col: "#a35f27" },
  "pbl": { f: "fi", c: 59924, col: "#6a9fb5" },
  "pbm": { f: "oc", c: 61458, col: "#ff00cc" },
  "pbt": { f: "fi", c: 59924, col: "#46788d" },
  "pbtext": { f: "oc", c: 61590, col: "#4d9085" },
  "pbtxt": { f: "oc", c: 61590, col: "#4d9085" },
  "pbxproj": { f: "dv", c: 58899, col: "#6a9fb5" },
  "pbxuser": { f: "dv", c: 58899, col: "#75b5aa" },
  "pcb": { f: "oc", c: 61654, col: "#90a959" },
  "pcd": { f: "fi", c: 9925, col: "#90a959" },
  "pcf": { f: "fi", c: 60075, col: "#d28445" },
  "pch": { f: "mf", c: 61758, col: "#be2f31" },
  "pck": { f: "mf", c: 61710, col: "#d28445" },
  "pcss": { f: "fi", c: 59664, col: "#be2f31" },
  "pcx": { f: "oc", c: 61458, col: "#46788d" },
  "pd": { f: "fa", c: 61441, col: "#be2f31" },
  "pd_lua": { f: "fi", c: 59675, col: "#46788d" },
  "pdb": { f: "oc", c: 61588, col: "#a35f27" },
  "pde": { f: "fi", c: 59808, col: "#46788d" },
  "pdf": { f: "oc", c: 61460, col: "#ac4142" },
  "pdksh": { f: "fi", c: 61640, col: "#ee9e2e" },
  "pdkshrc": { f: "fi", c: 61640, col: "#ee9e2e" },
  "pe": { f: "fi", c: 64256, col: "#d28445" },
  "pegcoffee": { f: "fi", c: 60020, col: "#8f5536" },
  "peggy": { f: "fi", c: 60020, col: "#ac4142" },
  "pegjs": { f: "fi", c: 60020, col: "#ac4142" },
  "pem": { f: "oc", c: 61513, col: "#d28445" },
  "pep": { f: "mf", c: 61772, col: "#d28445" },
  "per": { f: "mf", c: 61710, col: "#75b5aa" },
  "perl": { f: "dv", c: 58985, col: "#6a9fb5" },
  "pfa": { f: "fi", c: 59733, col: "#46788d" },
  "pfb": { f: "fi", c: 60074, col: "#be2f31" },
  "pfm": { f: "fi", c: 60074, col: "#ac4142" },
  "pfo": { f: "fi", c: 59658, col: "#46788d" },
  "pgf": { f: "fi", c: 58880, col: "#aa759f" },
  "pgm": { f: "oc", c: 61458, col: "#7f7f7f" },
  "pgsql": { f: "mf", c: 61770, col: "#46788d" },
  "ph": { f: "dv", c: 58985, col: "#825078" },
  "phar": { f: "fi", c: 61767, col: "#ac4142" },
  "pho": { f: "oc", c: 61654, col: "#4d9085" },
  "php": { f: "fi", c: 61767, col: "#46788d" },
  "php0": { f: "fi", c: 61767, col: "#46788d" },
  "php1": { f: "fi", c: 61767, col: "#46788d" },
  "php2": { f: "fi", c: 61767, col: "#46788d" },
  "php3": { f: "fi", c: 61767, col: "#46788d" },
  "php4": { f: "fi", c: 61767, col: "#46788d" },
  "php5": { f: "fi", c: 61767, col: "#46788d" },
  "php6": { f: "fi", c: 61767, col: "#46788d" },
  "php7": { f: "fi", c: 61767, col: "#46788d" },
  "php8": { f: "fi", c: 61767, col: "#46788d" },
  "php9": { f: "fi", c: 61767, col: "#46788d" },
  "php_cs": { f: "fi", c: 61767, col: "#46788d" },
  "phps": { f: "fi", c: 61767, col: "#46788d" },
  "phpt": { f: "fi", c: 61767, col: "#46788d" },
  "phtml": { f: "fa", c: 61755, col: "#46788d" },
  "physicmaterial": { f: "dv", c: 58913, col: "#4d9085" },
  "physicmaterial2d": { f: "dv", c: 58913, col: "#4d9085" },
  "physicsmaterial": { f: "dv", c: 58913, col: "#4d9085" },
  "physicsmaterial2d": { f: "dv", c: 58913, col: "#4d9085" },
  "pic": { f: "fi", c: 59702, col: "#66783e" },
  "pickle": { f: "fi", c: 59844, col: "#4d9085" },
  "picnc": { f: "fi", c: 127744, col: "#d28445" },
  "pict": { f: "oc", c: 61458, col: "#c7a4c0" },
  "pid": { f: "fi", c: 61461, col: "#d28445" },
  "pig": { f: "oc", c: 61535, col: "#ff00cc" },
  "pikchr": { f: "fi", c: 59702, col: "#66783e" },
  "pike": { f: "fi", c: 59833, col: "#4d9085" },
  "pine": { f: "fi", c: 60208, col: "#90a959" },
  "pir": { f: "fi", c: 59835, col: "#46788d" },
  "pjs": { f: "mf", c: 61737, col: "#825078" },
  "pkb": { f: "mf", c: 61710, col: "#be2f31" },
  "pkgproj": { f: "fi", c: 59865, col: "#825078" },
  "pkl": { f: "fi", c: 59844, col: "#4d9085" },
  "pks": { f: "mf", c: 61710, col: "#6a9fb5" },
  "pl": { f: "dv", c: 58985, col: "#6a9fb5" },
  "pl6": { f: "fi", c: 59756, col: "#aa759f" },
  "plantuml": { f: "fi", c: 59773, col: "#d28445" },
  "plb": { f: "mf", c: 61710, col: "#aa759f" },
  "plist": { f: "oc", c: 61535, col: "#4d9085" },
  "plot": { f: "fi", c: 128200, col: "#ac4142" },
  "pls": { f: "mf", c: 61710, col: "#ac4142" },
  "plsql": { f: "mf", c: 61710, col: "#ac4142" },
  "plt": { f: "fi", c: 128200, col: "#ac4142" },
  "pluginspec": { f: "oc", c: 61511, col: "#ac4142" },
  "plx": { f: "dv", c: 58985, col: "#aa759f" },
  "plxcopy": { f: "fi", c: 60231, col: "#6a9fb5" },
  "ply": { f: "fi", c: 59880, col: "#be2f31" },
  "pm": { f: "dv", c: 58985, col: "#46788d" },
  "pm6": { f: "fi", c: 59756, col: "#cc00a3" },
  "pmd": { f: "oc", c: 61641, col: "#6a9fb5" },
  "pmod": { f: "fi", c: 59833, col: "#6a9fb5" },
  "png": { f: "oc", c: 61458, col: "#d28445" },
  "png.mcmeta": { f: "fi", c: 59868, col: "#66783e" },
  "pnm": { f: "oc", c: 61458, col: "#6a9fb5" },
  "po": { f: "oc", c: 61590, col: "#ac4142" },
  "pod": { f: "fi", c: 60036, col: "#46788d" },
  "pod6": { f: "fi", c: 59756, col: "#66783e" },
  "podsl": { f: "fi", c: 59656, col: "#aa759f" },
  "podspec": { f: "oc", c: 61511, col: "#ac4142" },
  "pogo": { f: "fi", c: 59832, col: "#d28445" },
  "pony": { f: "fi", c: 59831, col: "#be7953" },
  "postcss": { f: "fi", c: 59664, col: "#be2f31" },
  "postcss.config.js": { f: "fi", c: 59664, col: "#f4bf75" },
  "postcssrc": { f: "fi", c: 59664, col: "#d28445" },
  "postcssrc.cjs": { f: "fi", c: 59664, col: "#d28445" },
  "postcssrc.js": { f: "fi", c: 59664, col: "#d28445" },
  "postcssrc.json": { f: "fi", c: 59664, col: "#d28445" },
  "postcssrc.mjs": { f: "fi", c: 59664, col: "#d28445" },
  "postcssrc.yaml": { f: "fi", c: 59664, col: "#d28445" },
  "postcssrc.yml": { f: "fi", c: 59664, col: "#d28445" },
  "pot": { f: "oc", c: 61590, col: "#ac4142" },
  "potm": { f: "fi", c: 59884, col: "#8f5536" },
  "pov": { f: "fi", c: 80, col: "#46788d" },
  "pp": { f: "fi", c: 61635, col: "#aa759f" },
  "ppd": { f: "fa", c: 61487, col: "#4d9085" },
  "ppm": { f: "oc", c: 61458, col: "#7c4426" },
  "pprx": { f: "fi", c: 59926, col: "#6a9fb5" },
  "pps": { f: "fi", c: 59884, col: "#be2f31" },
  "ppsx": { f: "fi", c: 59884, col: "#d28445" },
  "ppt": { f: "fi", c: 59884, col: "#a35f27" },
  "pptx": { f: "fi", c: 59884, col: "#ac4142" },
  "ppu": { f: "fi", c: 59690, col: "#75b5aa" },
  "prc": { f: "mf", c: 61710, col: "#46788d" },
  "prefab": { f: "dv", c: 58913, col: "#4d9085" },
  "prefs": { f: "fi", c: 61564, col: "#f4bf75" },
  "prel": { f: "fi", c: 59893, col: "#8f5536" },
  "prettierignore": { f: "fi", c: 60065, col: "#ee9e2e" },
  "prettierrc": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettierrc.cjs": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettierrc.js": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettierrc.json": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettierrc.json5": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettierrc.mjs": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettierrc.yaml": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettierrc.yml": { f: "fi", c: 60065, col: "#75b5aa" },
  "prg": { f: "oc", c: 61535, col: "#ac4142" },
  "pri": { f: "oc", c: 61558, col: "#825078" },
  "prisma": { f: "fi", c: 60101, col: "#46788d" },
  "prn": { f: "oc", c: 61507, col: "#46788d" },
  "pro": { f: "dv", c: 59041, col: "#6a9fb5" },
  "profile": { f: "fi", c: 61640, col: "#825078" },
  "proj": { f: "oc", c: 61535, col: "#66783e" },
  "project": { f: "dv", c: 59038, col: "#46788d" },
  "project.clj": { f: "fi", c: 61701, col: "#888888" },
  "prolog": { f: "dv", c: 59041, col: "#75b5aa" },
  "properties": { f: "fi", c: 61564, col: "#aa759f" },
  "props": { f: "oc", c: 61535, col: "#75b5aa" },
  "proselintrc": { f: "fi", c: 60013, col: "#4d9085" },
  "proto": { f: "oc", c: 61590, col: "#4d9085" },
  "prototext": { f: "oc", c: 61590, col: "#4d9085" },
  "prototxt": { f: "oc", c: 61590, col: "#4d9085" },
  "prproj": { f: "fi", c: 59893, col: "#825078" },
  "prw": { f: "fi", c: 60212, col: "#8f5536" },
  "prx": { f: "oc", c: 61588, col: "#aa759f" },
  "ps": { f: "fi", c: 59733, col: "#ac4142" },
  "ps1": { f: "fi", c: 59866, col: "#6a9fb5" },
  "ps1xml": { f: "fi", c: 59866, col: "#825078" },
  "psb": { f: "fi", c: 59064, col: "#825078" },
  "psc": { f: "fi", c: 59836, col: "#90a959" },
  "psc1": { f: "oc", c: 61535, col: "#9dc0ce" },
  "psd": { f: "fi", c: 59064, col: "#6a9fb5" },
  "psd1": { f: "fi", c: 59866, col: "#46788d" },
  "pseudoxml": { f: "oc", c: 61535, col: "#aa759f" },
  "psf": { f: "fi", c: 60075, col: "#75b5aa" },
  "psftx": { f: "fi", c: 60075, col: "#46788d" },
  "psfu": { f: "fi", c: 60075, col: "#75b5aa" },
  "psgi": { f: "dv", c: 58985, col: "#ac4142" },
  "psm1": { f: "fi", c: 59866, col: "#aa759f" },
  "psmdcp": { f: "fi", c: 59865, col: "#66783e" },
  "psq": { f: "fi", c: 59893, col: "#aa759f" },
  "pst": { f: "fi", c: 60122, col: "#6a9fb5" },
  "pt": { f: "oc", c: 61535, col: "#ac4142" },
  "pu": { f: "fi", c: 59773, col: "#d28445" },
  "pub": { f: "oc", c: 61513, col: "#f4bf75" },
  "puff": { f: "oc", c: 61588, col: "#7f7f7f" },
  "pug": { f: "fi", c: 59923, col: "#ac4142" },
  "puml": { f: "fi", c: 59773, col: "#d28445" },
  "pure": { f: "fi", c: 128167, col: "#7f7f7f" },
  "purs": { f: "fi", c: 59826, col: "#825078" },
  "puz": { f: "fi", c: 60125, col: "#4d9085" },
  "pwn": { f: "fi", c: 9823, col: "#d28445" },
  "pxb": { f: "oc", c: 61458, col: "#ac4142" },
  "pxd": { f: "fi", c: 59747, col: "#6a9fb5" },
  "pxg": { f: "oc", c: 61458, col: "#75b5aa" },
  "pxi": { f: "fi", c: 59747, col: "#46788d" },
  "pxls": { f: "oc", c: 61458, col: "#ff00cc" },
  "pxm": { f: "oc", c: 61458, col: "#d28445" },
  "pxr": { f: "oc", c: 61458, col: "#aa759f" },
  "pxs": { f: "oc", c: 61458, col: "#6a9fb5" },
  "py": { f: "mf", c: 61772, col: "#46788d" },
  "py3": { f: "mf", c: 61772, col: "#46788d" },
  "pyc": { f: "oc", c: 61588, col: "#825078" },
  "pyd": { f: "oc", c: 61588, col: "#825078" },
  "pyde": { f: "mf", c: 61772, col: "#d28445" },
  "pydeps": { f: "oc", c: 61590, col: "#46788d" },
  "pyi": { f: "mf", c: 61772, col: "#6a9fb5" },
  "pyo": { f: "oc", c: 61588, col: "#825078" },
  "pyp": { f: "mf", c: 61772, col: "#825078" },
  "pypirc": { f: "mf", c: 61772, col: "#46788d" },
  "pyt": { f: "mf", c: 61772, col: "#66783e" },
  "pytb": { f: "oc", c: 61590, col: "#d28445" },
  "python-venv": { f: "mf", c: 61772, col: "#46788d" },
  "python-version": { f: "fi", c: 60181, col: "#46788d" },
  "python_history": { f: "mf", c: 61772, col: "#46788d" },
  "pythonrc": { f: "mf", c: 61772, col: "#46788d" },
  "pyw": { f: "mf", c: 61772, col: "#8f5536" },
  "pyx": { f: "fi", c: 59747, col: "#d28445" },
  "pyz": { f: "mf", c: 61772, col: "#be2f31" },
  "q": { f: "fi", c: 60059, col: "#6a9fb5" },
  "qasm": { f: "fi", c: 60289, col: "#46788d" },
  "qbs": { f: "fi", c: 60160, col: "#75b5aa" },
  "qhelp": { f: "oc", c: 61535, col: "#aa759f" },
  "qml": { f: "fi", c: 60160, col: "#90a959" },
  "qmlproject": { f: "fi", c: 60160, col: "#66783e" },
  "qs": { f: "fi", c: 60305, col: "#825078" },
  "qvd": { f: "fi", c: 128269, col: "#66783e" },
  "qvw": { f: "fi", c: 128269, col: "#90a959" },
  "r": { f: "fi", c: 59653, col: "#6a9fb5" },
  "r2": { f: "fi", c: 59822, col: "#be2f31" },
  "r3": { f: "fi", c: 59822, col: "#46788d" },
  "ra": { f: "fa", c: 61480, col: "#46788d" },
  "rabl": { f: "oc", c: 61511, col: "#ac4142" },
  "rake": { f: "oc", c: 61511, col: "#ac4142" },
  "raku": { f: "fi", c: 59756, col: "#6a9fb5" },
  "rakumod": { f: "fi", c: 59756, col: "#46788d" },
  "rakutest": { f: "fi", c: 59756, col: "#825078" },
  "raml": { f: "fi", c: 59667, col: "#75b5aa" },
  "rar": { f: "oc", c: 61459, col: "#6a9fb5" },
  "raw": { f: "oc", c: 61458, col: "#a35f27" },
  "rb": { f: "oc", c: 61511, col: "#ac4142" },
  "rbbas": { f: "fi", c: 59823, col: "#90a959" },
  "rbfrm": { f: "fi", c: 59823, col: "#66783e" },
  "rbi": { f: "fi", c: 127846, col: "#aa759f" },
  "rbmnu": { f: "fi", c: 59823, col: "#4d9085" },
  "rbres": { f: "fi", c: 59823, col: "#75b5aa" },
  "rbtbar": { f: "fi", c: 59823, col: "#6a9fb5" },
  "rbuild": { f: "oc", c: 61511, col: "#be2f31" },
  "rbuistate": { f: "fi", c: 59823, col: "#46788d" },
  "rbw": { f: "oc", c: 61511, col: "#be2f31" },
  "rbx": { f: "oc", c: 61511, col: "#be2f31" },
  "rbxs": { f: "fi", c: 59675, col: "#825078" },
  "rc": { f: "fi", c: 61640, col: "#aa759f" },
  "rc_apple_terminal": { f: "fi", c: 61640, col: "#46788d" },
  "rchit": { f: "fi", c: 60026, col: "#4d9085" },
  "rd": { f: "fi", c: 59653, col: "#6a9fb5" },
  "rdata": { f: "fi", c: 60233, col: "#ac4142" },
  "rdb": { f: "fi", c: 60233, col: "#d28445" },
  "rdf": { f: "oc", c: 61535, col: "#be2f31" },
  "rdg": { f: "oc", c: 61535, col: "#825078" },
  "rdoc": { f: "fi", c: 59824, col: "#ac4142" },
  "rds": { f: "fi", c: 60233, col: "#f4bf75" },
  "rdx": { f: "fi", c: 60233, col: "#8f5536" },
  "re": { f: "fi", c: 59933, col: "#ac4142" },
  "react.cjs": { f: "fi", c: 61696, col: "#6a9fb5" },
  "react.js": { f: "fi", c: 61696, col: "#6a9fb5" },
  "react.mjs": { f: "fi", c: 61696, col: "#6a9fb5" },
  "readme": { f: "oc", c: 61447, col: "#6a9fb5" },
  "reason": { f: "fi", c: 60228, col: "#d28445" },
  "reb": { f: "fi", c: 59822, col: "#66783e" },
  "rebol": { f: "fi", c: 59822, col: "#66783e" },
  "red": { f: "fi", c: 60140, col: "#ac4142" },
  "reds": { f: "fi", c: 60140, col: "#c97071" },
  "reek": { f: "fi", c: 60064, col: "#ac4142" },
  "reg": { f: "dv", c: 58895, col: "#6a9fb5" },
  "regex": { f: "fi", c: 42, col: "#90a959" },
  "regexp": { f: "fi", c: 42, col: "#90a959" },
  "rego": { f: "fi", c: 60217, col: "#75b5aa" },
  "rehypeignore": { f: "fi", c: 60189, col: "#ee9e2e" },
  "rei": { f: "fi", c: 59933, col: "#d28445" },
  "remarkignore": { f: "fi", c: 60189, col: "#be2f31" },
  "renovate": { f: "fi", c: 60205, col: "#75b5aa" },
  "renovate.json": { f: "fi", c: 60205, col: "#75b5aa" },
  "renovaterc": { f: "fi", c: 60205, col: "#75b5aa" },
  "renovaterc.json": { f: "fi", c: 60205, col: "#75b5aa" },
  "res": { f: "fi", c: 60290, col: "#75b5aa" },
  "resi": { f: "fi", c: 60327, col: "#ac4142" },
  "rest": { f: "fi", c: 59852, col: "#46788d" },
  "rest.txt": { f: "fi", c: 59852, col: "#46788d" },
  "restql": { f: "fi", c: 60336, col: "#46788d" },
  "resx": { f: "oc", c: 61535, col: "#75b5aa" },
  "retextignore": { f: "fi", c: 60189, col: "#66783e" },
  "rex": { f: "fi", c: 59926, col: "#ac4142" },
  "rexx": { f: "fi", c: 59926, col: "#ac4142" },
  "rg": { f: "dv", c: 58984, col: "#ac4142" },
  "rhashrc": { f: "fi", c: 61564, col: "#46788d" },
  "rhistory": { f: "fi", c: 59653, col: "#6a9fb5" },
  "rhtml": { f: "fa", c: 61755, col: "#ac4142" },
  "ring": { f: "fi", c: 128141, col: "#aa759f" },
  "ris": { f: "oc", c: 61447, col: "#6a9fb5" },
  "ris-rm8": { f: "oc", c: 61447, col: "#6a9fb5" },
  "rkt": { f: "fi", c: 59825, col: "#ac4142" },
  "rktd": { f: "fi", c: 59825, col: "#6a9fb5" },
  "rktl": { f: "fi", c: 59825, col: "#c97071" },
  "rl": { f: "oc", c: 61535, col: "#ac4142" },
  "rlib": { f: "dv", c: 59048, col: "#be7953" },
  "rm": { f: "fa", c: 61480, col: "#46788d" },
  "rmarkdown": { f: "fi", c: 8475, col: "#ac4142" },
  "rmd": { f: "fi", c: 8475, col: "#ac4142" },
  "rmd160sum": { f: "fi", c: 61461, col: "#90a959" },
  "rmd160sums": { f: "fi", c: 61461, col: "#90a959" },
  "rmiss": { f: "fi", c: 60026, col: "#4d9085" },
  "rnh": { f: "fi", c: 59702, col: "#7c4426" },
  "rno": { f: "fi", c: 59702, col: "#7c4426" },
  "rns": { f: "fi", c: 60228, col: "#a35f27" },
  "robot": { f: "fi", c: 60173, col: "#75b5aa" },
  "rockspec": { f: "fi", c: 59675, col: "#aa759f" },
  "rof": { f: "fi", c: 59702, col: "#66783e" },
  "roff": { f: "fi", c: 59702, col: "#66783e" },
  "ron": { f: "oc", c: 61641, col: "#6a9fb5" },
  "rpm": { f: "mf", c: 61774, col: "#ac4142" },
  "rpmmacros": { f: "mf", c: 61774, col: "#ac4142" },
  "rprofile": { f: "fi", c: 59653, col: "#6a9fb5" },
  "rproj": { f: "fi", c: 9415, col: "#9dc0ce" },
  "rpt": { f: "oc", c: 61457, col: "#8f5536" },
  "rpy": { f: "mf", c: 61772, col: "#ff00cc" },
  "rpyb": { f: "oc", c: 61588, col: "#ac4142" },
  "rpyc": { f: "oc", c: 61588, col: "#ac4142" },
  "rq": { f: "fi", c: 59737, col: "#46788d" },
  "rql": { f: "fi", c: 60336, col: "#46788d" },
  "rs": { f: "dv", c: 59048, col: "#8f5536" },
  "rsc": { f: "fi", c: 59940, col: "#f4bf75" },
  "rsh": { f: "fa", c: 61819, col: "#7c4426" },
  "rsj": { f: "fi", c: 60094, col: "#6a9fb5" },
  "rsn": { f: "fi", c: 60228, col: "#d28445" },
  "rspec": { f: "fi", c: 59953, col: "#ac4142" },
  "rsrc": { f: "fi", c: 59881, col: "#46788d" },
  "rss": { f: "fa", c: 61763, col: "#d28445" },
  "rst": { f: "fi", c: 59852, col: "#46788d" },
  "rst.txt": { f: "fi", c: 59852, col: "#46788d" },
  "rsx": { f: "fi", c: 59653, col: "#6a9fb5" },
  "rtf": { f: "oc", c: 61457, col: "#be2f31" },
  "ru": { f: "oc", c: 61511, col: "#ac4142" },
  "ruby": { f: "oc", c: 61511, col: "#ac4142" },
  "run": { f: "fi", c: 59702, col: "#7c4426" },
  "runoff": { f: "fi", c: 59702, col: "#7c4426" },
  "rvb": { f: "fi", c: 59978, col: "#90a959" },
  "rviz": { f: "fi", c: 59880, col: "#46788d" },
  "rx2": { f: "fi", c: 60228, col: "#ac4142" },
  "s": { f: "fi", c: 60239, col: "#66783e" },
  "s3m": { f: "fa", c: 61480, col: "#90a959" },
  "sac": { f: "fi", c: 8252, col: "#f4bf75" },
  "sage": { f: "fi", c: 59819, col: "#6a9fb5" },
  "sagews": { f: "fi", c: 59819, col: "#46788d" },
  "sam": { f: "fi", c: 9764, col: "#ee9e2e" },
  "san": { f: "fi", c: 60134, col: "#75b5aa" },
  "sas": { f: "fi", c: 59738, col: "#6a9fb5" },
  "sass": { f: "dv", c: 58955, col: "#cc00a3" },
  "sats": { f: "fi", c: 59700, col: "#ee9e2e" },
  "sb": { f: "fi", c: 60337, col: "#a35f27" },
  "sb2": { f: "fi", c: 167, col: "#a35f27" },
  "sb3": { f: "fi", c: 167, col: "#d28445" },
  "sbclrc": { f: "fi", c: 59656, col: "#825078" },
  "sbt": { f: "fi", c: 59858, col: "#825078" },
  "sc": { f: "mf", c: 61780, col: "#ac4142" },
  "sc.cjs": { f: "fi", c: 128133, col: "#90a959" },
  "sc.js": { f: "fi", c: 128133, col: "#f4bf75" },
  "sc.jsx": { f: "fi", c: 128133, col: "#6a9fb5" },
  "sc.mjs": { f: "fi", c: 128133, col: "#6a9fb5" },
  "sc.ts": { f: "fi", c: 128133, col: "#6a9fb5" },
  "sc.tsx": { f: "fi", c: 128133, col: "#9dc0ce" },
  "scad": { f: "fi", c: 59665, col: "#d28445" },
  "scala": { f: "mf", c: 61780, col: "#ac4142" },
  "scaml": { f: "fa", c: 61755, col: "#be2f31" },
  "scd": { f: "fi", c: 59810, col: "#ac4142" },
  "sce": { f: "fi", c: 59817, col: "#46788d" },
  "sch": { f: "oc", c: 61654, col: "#ac4142" },
  "schema": { f: "oc", c: 61590, col: "#46788d" },
  "sci": { f: "fi", c: 59817, col: "#825078" },
  "scilla": { f: "fi", c: 60130, col: "#d28445" },
  "scm": { f: "fi", c: 955, col: "#ac4142" },
  "sco": { f: "fi", c: 59888, col: "#46788d" },
  "scpt": { f: "fi", c: 59685, col: "#aa759f" },
  "scrbl": { f: "fi", c: 59825, col: "#46788d" },
  "scrutinizer.yml": { f: "fi", c: 59860, col: "#46788d" },
  "scss": { f: "dv", c: 58955, col: "#ff4ddb" },
  "sct": { f: "oc", c: 61458, col: "#9dc0ce" },
  "scxml": { f: "oc", c: 61535, col: "#a7d0c9" },
  "sdbl": { f: "fi", c: 42474, col: "#a35f27" },
  "sdl": { f: "fi", c: 61564, col: "#6a9fb5" },
  "sdlang": { f: "fi", c: 61564, col: "#6a9fb5" },
  "secret": { f: "oc", c: 61580, col: "#888888" },
  "sed": { f: "oc", c: 61535, col: "#66783e" },
  "self": { f: "fi", c: 59816, col: "#46788d" },
  "sentryclirc": { f: "fi", c: 60188, col: "#ac4142" },
  "seq": { f: "fi", c: 9764, col: "#aa759f" },
  "sequelizerc": { f: "fi", c: 59951, col: "#6a9fb5" },
  "sequelizerc.cjs": { f: "fi", c: 59951, col: "#6a9fb5" },
  "sequelizerc.js": { f: "fi", c: 59951, col: "#6a9fb5" },
  "sequelizerc.json": { f: "fi", c: 59951, col: "#6a9fb5" },
  "sequelizerc.mjs": { f: "fi", c: 59951, col: "#6a9fb5" },
  "serverless.yaml": { f: "fi", c: 60088, col: "#ac4142" },
  "serverless.yml": { f: "fi", c: 60088, col: "#ac4142" },
  "sexp": { f: "fi", c: 59656, col: "#6a9fb5" },
  "sfd": { f: "fi", c: 64256, col: "#46788d" },
  "sfproj": { f: "fi", c: 59867, col: "#e1ad83" },
  "sfv": { f: "fi", c: 61461, col: "#90a959" },
  "sgi": { f: "fi", c: 8984, col: "#d28445" },
  "sgm": { f: "oc", c: 61535, col: "#ee9e2e" },
  "sgml": { f: "oc", c: 61535, col: "#ee9e2e" },
  "sh": { f: "fi", c: 61640, col: "#aa759f" },
  "sh-session": { f: "fi", c: 61640, col: "#f4bf75" },
  "sha": { f: "fi", c: 61461, col: "#90a959" },
  "sha1sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha1sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha224sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha224sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha256": { f: "fi", c: 61461, col: "#90a959" },
  "sha256sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha256sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha2sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha2sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha384sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha384sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha3sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha3sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha512sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha512sums": { f: "fi", c: 61461, col: "#90a959" },
  "shader": { f: "fi", c: 59880, col: "#75b5aa" },
  "shasum": { f: "fi", c: 61461, col: "#90a959" },
  "shasums": { f: "fi", c: 61461, col: "#90a959" },
  "shen": { f: "fi", c: 59815, col: "#4d9085" },
  "shtml": { f: "fa", c: 61755, col: "#75b5aa" },
  "sieve": { f: "fa", c: 61616, col: "#ac4142" },
  "sig": { f: "oc", c: 61535, col: "#be7953" },
  "sigils": { f: "fi", c: 128868, col: "#be2f31" },
  "simplecov": { f: "fi", c: 60183, col: "#ac4142" },
  "sit": { f: "oc", c: 61459, col: "#6a9fb5" },
  "sj": { f: "fi", c: 59806, col: "#be2f31" },
  "sjs": { f: "mf", c: 61737, col: "#ff00cc" },
  "sk": { f: "oc", c: 61535, col: "#9dc0ce" },
  "sk1": { f: "oc", c: 61535, col: "#6a9fb5" },
  "sk2": { f: "oc", c: 61535, col: "#6a9fb5" },
  "sketch": { f: "fi", c: 59687, col: "#d28445" },
  "skim": { f: "fi", c: 61565, col: "#d28445" },
  "skp": { f: "fi", c: 60030, col: "#ac4142" },
  "sl": { f: "fi", c: 59814, col: "#46788d" },
  "slax": { f: "fi", c: 60033, col: "#6a9fb5" },
  "sld": { f: "fi", c: 955, col: "#6a9fb5" },
  "sldd": { f: "fi", c: 59793, col: "#8f5536" },
  "slim": { f: "fi", c: 61565, col: "#d28445" },
  "slk": { f: "oc", c: 61507, col: "#75b5aa" },
  "sln": { f: "dv", c: 58892, col: "#d28445" },
  "sls": { f: "fi", c: 59669, col: "#6a9fb5" },
  "slugignore": { f: "dv", c: 59003, col: "#825078" },
  "slx": { f: "fi", c: 59793, col: "#ac4142" },
  "slxp": { f: "fi", c: 59793, col: "#be2f31" },
  "sma": { f: "dv", c: 58984, col: "#f4bf75" },
  "smali": { f: "fa", c: 61819, col: "#90a959" },
  "smk": { f: "mf", c: 61772, col: "#90a959" },
  "sml": { f: "oc", c: 61535, col: "#ac4142" },
  "smt": { f: "oc", c: 61535, col: "#9dc0ce" },
  "smt2": { f: "oc", c: 61535, col: "#75b5aa" },
  "snap": { f: "fi", c: 59961, col: "#f4bf75" },
  "sndh": { f: "fa", c: 61480, col: "#f4bf75" },
  "snf": { f: "fi", c: 60075, col: "#a35f27" },
  "snip": { f: "oc", c: 61590, col: "#90a959" },
  "snippet": { f: "oc", c: 61590, col: "#90a959" },
  "snippets": { f: "oc", c: 61590, col: "#90a959" },
  "snort": { f: "fi", c: 128061, col: "#c97071" },
  "snupkg": { f: "fi", c: 59865, col: "#90a959" },
  "snyk": { f: "fi", c: 59932, col: "#825078" },
  "so": { f: "oc", c: 61588, col: "#ac4142" },
  "sol": { f: "fi", c: 60038, col: "#4d9085" },
  "solidity": { f: "fi", c: 60038, col: "#4d9085" },
  "solverstate": { f: "fi", c: 60058, col: "#90a959" },
  "son": { f: "oc", c: 61590, col: "#66783e" },
  "soy": { f: "fi", c: 60034, col: "#6a9fb5" },
  "sp": { f: "dv", c: 58984, col: "#f4bf75" },
  "spacemacs": { f: "fi", c: 60068, col: "#aa759f" },
  "sparql": { f: "fi", c: 59737, col: "#6a9fb5" },
  "spc": { f: "fa", c: 61480, col: "#ac4142" },
  "spe": { f: "fi", c: 10703, col: "#6a9fb5" },
  "spec": { f: "mf", c: 61774, col: "#be2f31" },
  "spec._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "spec.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "spec.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "spec.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "spec.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "spec.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "spec.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "spec.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "spec.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "spec.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "spec.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "spec.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "spec.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "spec.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "spec.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "spec.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "spec.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "spec.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "spec.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "spec.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "spec.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "spec.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "spec.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "spec.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "spec.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "spec.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "spec.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "specs._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "specs.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "specs.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "specs.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "specs.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "specs.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "specs.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "specs.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "specs.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "specs.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "specs.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "specs.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "specs.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "specs.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "specs.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "specs.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "specs.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "specs.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "specs.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "specs.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "specs.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "specs.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "specs.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "specs.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "specs.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "specs.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "specs.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "spin": { f: "fi", c: 59829, col: "#d28445" },
  "sps": { f: "fi", c: 955, col: "#aa759f" },
  "spsql": { f: "mf", c: 61710, col: "#90a959" },
  "spthy": { f: "oc", c: 61535, col: "#90a959" },
  "sqf": { f: "fi", c: 59813, col: "#7c4426" },
  "sql": { f: "mf", c: 61710, col: "#d28445" },
  "sqlite": { f: "fi", c: 59869, col: "#6a9fb5" },
  "sqlite3": { f: "fi", c: 59869, col: "#46788d" },
  "sqlite_history": { f: "fi", c: 59869, col: "#4d9085" },
  "sqlproj": { f: "dv", c: 58892, col: "#d28445" },
  "sra": { f: "fi", c: 59924, col: "#6a9fb5" },
  "srdf": { f: "oc", c: 61535, col: "#6a9fb5" },
  "srj": { f: "fi", c: 59924, col: "#aa759f" },
  "srp": { f: "fi", c: 59924, col: "#8f5536" },
  "srt": { f: "oc", c: 61457, col: "#aa759f" },
  "sru": { f: "fi", c: 59924, col: "#d28445" },
  "srw": { f: "fi", c: 59924, col: "#ac4142" },
  "ss": { f: "fi", c: 59392, col: "#6a9fb5" },
  "ssjs": { f: "mf", c: 61737, col: "#ac4142" },
  "ssmssln": { f: "oc", c: 61535, col: "#d28445" },
  "sss": { f: "fi", c: 59664, col: "#cc00a3" },
  "st": { f: "oc", c: 61535, col: "#6a9fb5" },
  "st.css": { f: "fi", c: 60128, col: "#90a959" },
  "stache": { f: "fi", c: 58895, col: "#d28445" },
  "stan": { f: "fi", c: 59812, col: "#ac4142" },
  "star": { f: "fi", c: 60114, col: "#46788d" },
  "stderr": { f: "oc", c: 61457, col: "#ac4142" },
  "stdout": { f: "oc", c: 61457, col: "#ac4142" },
  "stellaris": { f: "oc", c: 61535, col: "#6a9fb5" },
  "stencil": { f: "fi", c: 60053, col: "#d28445" },
  "step": { f: "fi", c: 59880, col: "#d28445" },
  "sthlp": { f: "fi", c: 59811, col: "#aa759f" },
  "stl": { f: "fi", c: 59880, col: "#66783e" },
  "ston": { f: "oc", c: 61590, col: "#8f5536" },
  "stories.cjs": { f: "fi", c: 60127, col: "#d28445" },
  "stories.js": { f: "fi", c: 60127, col: "#d28445" },
  "stories.jsx": { f: "fi", c: 60127, col: "#d28445" },
  "stories.mjs": { f: "fi", c: 60127, col: "#d28445" },
  "stories.ts": { f: "fi", c: 60127, col: "#6a9fb5" },
  "stories.tsx": { f: "fi", c: 60127, col: "#6a9fb5" },
  "story": { f: "fi", c: 59887, col: "#6a9fb5" },
  "story.cjs": { f: "fi", c: 60127, col: "#d28445" },
  "story.js": { f: "fi", c: 60127, col: "#d28445" },
  "story.jsx": { f: "fi", c: 60127, col: "#d28445" },
  "story.mjs": { f: "fi", c: 60127, col: "#d28445" },
  "story.ts": { f: "fi", c: 60127, col: "#6a9fb5" },
  "story.tsx": { f: "fi", c: 60127, col: "#6a9fb5" },
  "storyboard": { f: "oc", c: 61535, col: "#90a959" },
  "stp": { f: "fi", c: 59880, col: "#d28445" },
  "strings": { f: "fi", c: 59872, col: "#ac4142" },
  "struct": { f: "oc", c: 61654, col: "#66783e" },
  "sttheme": { f: "fi", c: 59782, col: "#d28445" },
  "sty": { f: "fi", c: 58880, col: "#ac4142" },
  "styl": { f: "fi", c: 115, col: "#90a959" },
  "style": { f: "fi", c: 60029, col: "#ac4142" },
  "stylelintcache": { f: "fi", c: 59709, col: "#46788d" },
  "stylelintignore": { f: "fi", c: 59709, col: "#46788d" },
  "stylus": { f: "fi", c: 115, col: "#90a959" },
  "sub": { f: "oc", c: 61457, col: "#825078" },
  "sublime-build": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-commands": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-completions": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-keymap": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-macro": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-menu": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-metrics": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-mousemap": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-project": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-session": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-settings": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-snippet": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-syntax": { f: "fi", c: 59782, col: "#a35f27" },
  "sublime-theme": { f: "fi", c: 59782, col: "#d28445" },
  "sublime-workspace": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_build": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_commands": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_completions": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_keymap": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_macro": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_menu": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_metrics": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_mousemap": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_project": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_session": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_settings": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_snippet": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_theme": { f: "fi", c: 59782, col: "#d28445" },
  "sublime_workspace": { f: "fi", c: 59782, col: "#d28445" },
  "sum": { f: "fi", c: 61461, col: "#90a959" },
  "sums": { f: "fi", c: 61461, col: "#90a959" },
  "sv": { f: "fi", c: 59843, col: "#6a9fb5" },
  "svelte": { f: "fi", c: 13276, col: "#d28445" },
  "svg": { f: "mf", c: 61788, col: "#ee9e2e" },
  "svgz": { f: "oc", c: 61458, col: "#d28445" },
  "svh": { f: "fi", c: 59843, col: "#90a959" },
  "swagger-codegen-ignore": { f: "fi", c: 59945, col: "#66783e" },
  "swc": { f: "fi", c: 59694, col: "#be2f31" },
  "swf": { f: "fi", c: 59694, col: "#6a9fb5" },
  "swift": { f: "dv", c: 58965, col: "#d28445" },
  "swig": { f: "fa", c: 61755, col: "#90a959" },
  "swp": { f: "oc", c: 61588, col: "#66783e" },
  "sxt": { f: "fi", c: 60228, col: "#f4bf75" },
  "sy": { f: "oc", c: 61590, col: "#66783e" },
  "syntax": { f: "oc", c: 61590, col: "#6a9fb5" },
  "t": { f: "fi", c: 60005, col: "#6a9fb5" },
  "t6": { f: "fi", c: 59756, col: "#9dc0ce" },
  "tab": { f: "oc", c: 61507, col: "#b2c38b" },
  "tac": { f: "mf", c: 61772, col: "#cc00a3" },
  "tag": { f: "fi", c: 60206, col: "#ac4142" },
  "tags": { f: "fi", c: 61461, col: "#6a9fb5" },
  "tagx": { f: "oc", c: 61535, col: "#aa759f" },
  "tar": { f: "oc", c: 61459, col: "#46788d" },
  "tar.lzma": { f: "oc", c: 61459, col: "#8f5536" },
  "targets": { f: "oc", c: 61535, col: "#ac4142" },
  "taskpaper": { f: "oc", c: 61558, col: "#f4bf75" },
  "tcc": { f: "mf", c: 61707, col: "#ac4142" },
  "tcl": { f: "fi", c: 59734, col: "#a35f27" },
  "tcsh": { f: "fi", c: 61640, col: "#90a959" },
  "tea": { f: "fa", c: 61684, col: "#d28445" },
  "tech": { f: "oc", c: 61654, col: "#66783e" },
  "tera": { f: "oc", c: 61535, col: "#ac4142" },
  "terminal": { f: "fi", c: 61564, col: "#46788d" },
  "terminalrc": { f: "fi", c: 61564, col: "#46788d" },
  "tern-config": { f: "fi", c: 128330, col: "#aa759f" },
  "tern-project": { f: "fi", c: 128330, col: "#6a9fb5" },
  "tesc": { f: "fi", c: 59880, col: "#90a959" },
  "tese": { f: "fi", c: 59880, col: "#90a959" },
  "test": { f: "fi", c: 60003, col: "#90a959" },
  "test._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "test.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "test.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "test.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "test.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "test.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "test.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "test.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "test.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "test.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "test.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "test.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "test.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "test.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "test.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "test.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "test.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "test.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "test.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "test.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "test.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "test.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "test.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "tests._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "tests.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "tests.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "tests.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "tests.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "tests.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "tests.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "tests.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "tests.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "tests.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "tests.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "tests.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "tests.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "tests.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "tests.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "tests.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "tests.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "tests.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "tests.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "tests.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "tests.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "tests.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "tests.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "tests.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "tests.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "tests.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "tests.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "tex": { f: "fi", c: 58880, col: "#6a9fb5" },
  "texi": { f: "fi", c: 58880, col: "#ac4142" },
  "texinfo": { f: "fi", c: 58880, col: "#ac4142" },
  "text": { f: "oc", c: 61457, col: "#6a9fb5" },
  "textile": { f: "fi", c: 116, col: "#d28445" },
  "tf": { f: "fi", c: 59670, col: "#825078" },
  "tf.json": { f: "fi", c: 59670, col: "#f4bf75" },
  "tfignore": { f: "fi", c: 60129, col: "#825078" },
  "tfm": { f: "fi", c: 60074, col: "#66783e" },
  "tfstate": { f: "fi", c: 59670, col: "#75b5aa" },
  "tfstate.backup": { f: "fi", c: 59670, col: "#75b5aa" },
  "tfvars": { f: "fi", c: 59670, col: "#825078" },
  "tga": { f: "oc", c: 61458, col: "#a35f27" },
  "tgn": { f: "oc", c: 61590, col: "#6a9fb5" },
  "tgz": { f: "oc", c: 61459, col: "#46788d" },
  "theme": { f: "oc", c: 61649, col: "#aa759f" },
  "thor": { f: "fi", c: 59864, col: "#d28445" },
  "thrift": { f: "mf", c: 61698, col: "#90a959" },
  "thy": { f: "fi", c: 59717, col: "#be2f31" },
  "tif": { f: "oc", c: 61458, col: "#ac4142" },
  "tiff": { f: "oc", c: 61458, col: "#ac4142" },
  "tikz": { f: "fi", c: 58880, col: "#aa759f" },
  "tiny": { f: "fa", c: 62073, col: "#66783e" },
  "tinyv2": { f: "fa", c: 62073, col: "#90a959" },
  "tipe": { f: "fi", c: 60073, col: "#75b5aa" },
  "tl": { f: "fi", c: 9992, col: "#6a9fb5" },
  "tla": { f: "fi", c: 60082, col: "#8f5536" },
  "tld": { f: "fi", c: 61461, col: "#8f5536" },
  "tlf": { f: "fi", c: 60075, col: "#d28445" },
  "tlpp": { f: "fi", c: 60212, col: "#46788d" },
  "tlz": { f: "oc", c: 61459, col: "#8f5536" },
  "tm": { f: "fi", c: 59734, col: "#ac4142" },
  "tm_properties": { f: "fi", c: 8482, col: "#ff00cc" },
  "tmac": { f: "fi", c: 59702, col: "#66783e" },
  "tmac-u": { f: "fi", c: 59702, col: "#66783e" },
  "tmcg": { f: "fi", c: 8482, col: "#90a959" },
  "tmcommand": { f: "fi", c: 8482, col: "#6a9fb5" },
  "tml": { f: "oc", c: 61535, col: "#66783e" },
  "tmlanguage": { f: "fi", c: 8482, col: "#825078" },
  "tmmacro": { f: "fi", c: 8482, col: "#8f5536" },
  "tmpreferences": { f: "fi", c: 8482, col: "#46788d" },
  "tmproperties": { f: "fi", c: 8482, col: "#ff00cc" },
  "tmsnippet": { f: "fi", c: 8482, col: "#a35f27" },
  "tmtheme": { f: "fi", c: 8482, col: "#ff00cc" },
  "tmux": { f: "fi", c: 61640, col: "#6a9fb5" },
  "tmux.conf": { f: "fi", c: 60044, col: "#90a959" },
  "toc": { f: "fa", c: 61498, col: "#75b5aa" },
  "todo": { f: "oc", c: 61558, col: "#f4bf75" },
  "toml": { f: "fi", c: 127299, col: "#90a959" },
  "tool": { f: "fi", c: 61640, col: "#aa759f" },
  "topojson": { f: "fi", c: 60094, col: "#75b5aa" },
  "tpl": { f: "fa", c: 61675, col: "#f4bf75" },
  "tpp": { f: "mf", c: 61707, col: "#d28445" },
  "tr": { f: "fi", c: 59702, col: "#66783e" },
  "tres": { f: "fi", c: 59764, col: "#75b5aa" },
  "trm": { f: "fi", c: 10547, col: "#ac4142" },
  "troff": { f: "fi", c: 59702, col: "#66783e" },
  "troffrc": { f: "fi", c: 59702, col: "#66783e" },
  "troffrc-end": { f: "fi", c: 59702, col: "#66783e" },
  "ts": { f: "fi", c: 678, col: "#6a9fb5" },
  "ts.snap": { f: "fi", c: 59961, col: "#6a9fb5" },
  "tscn": { f: "fi", c: 59764, col: "#90a959" },
  "tsconfig": { f: "dv", c: 58994, col: "#d28445" },
  "tss": { f: "fa", c: 61756, col: "#be2f31" },
  "tst": { f: "fi", c: 59817, col: "#4d9085" },
  "tsv": { f: "oc", c: 61507, col: "#b2c38b" },
  "tsx": { f: "fi", c: 59879, col: "#9dc0ce" },
  "tsx.snap": { f: "fi", c: 59961, col: "#6a9fb5" },
  "tt": { f: "fi", c: 84, col: "#6a9fb5" },
  "tt2": { f: "fi", c: 84, col: "#6a9fb5" },
  "tt3": { f: "fi", c: 84, col: "#aa759f" },
  "ttc": { f: "fi", c: 60074, col: "#66783e" },
  "ttcn": { f: "fi", c: 9334, col: "#6a9fb5" },
  "ttcn3": { f: "fi", c: 9334, col: "#6a9fb5" },
  "ttf": { f: "fi", c: 60074, col: "#90a959" },
  "ttl": { f: "oc", c: 61590, col: "#75b5aa" },
  "tu": { f: "fi", c: 59830, col: "#ac4142" },
  "tw": { f: "fi", c: 59997, col: "#6a9fb5" },
  "twig": { f: "fi", c: 11801, col: "#90a959" },
  "txi": { f: "fi", c: 58880, col: "#ac4142" },
  "txl": { f: "fi", c: 59841, col: "#d28445" },
  "txt": { f: "oc", c: 61457, col: "#6a9fb5" },
  "typoscript": { f: "dv", c: 58994, col: "#d28445" },
  "u3d": { f: "fi", c: 59880, col: "#d28445" },
  "uasset": { f: "fi", c: 117, col: "#46788d" },
  "uc": { f: "fi", c: 117, col: "#7f7f7f" },
  "udf": { f: "mf", c: 61710, col: "#90a959" },
  "udo": { f: "fi", c: 59888, col: "#a35f27" },
  "ui": { f: "oc", c: 61535, col: "#6a9fb5" },
  "unibeautifyrc": { f: "fi", c: 60100, col: "#4d9085" },
  "unibeautifyrc.cjs": { f: "fi", c: 60100, col: "#d28445" },
  "unibeautifyrc.js": { f: "fi", c: 60100, col: "#d28445" },
  "unibeautifyrc.json": { f: "fi", c: 60100, col: "#d28445" },
  "unibeautifyrc.mjs": { f: "fi", c: 60100, col: "#d28445" },
  "unibeautifyrc.yaml": { f: "fi", c: 60100, col: "#f4bf75" },
  "unibeautifyrc.yml": { f: "fi", c: 60100, col: "#f4bf75" },
  "units": { f: "fa", c: 62030, col: "#90a959" },
  "unity": { f: "dv", c: 58913, col: "#6a9fb5" },
  "unitypackage": { f: "dv", c: 58913, col: "#66783e" },
  "unityproj": { f: "dv", c: 58913, col: "#8f5536" },
  "uno": { f: "fi", c: 59827, col: "#46788d" },
  "unpick": { f: "fa", c: 62073, col: "#a7d0c9" },
  "uof": { f: "oc", c: 61457, col: "#be2f31" },
  "uop": { f: "oc", c: 61457, col: "#aa759f" },
  "uos": { f: "oc", c: 61457, col: "#90a959" },
  "uot": { f: "oc", c: 61457, col: "#6a9fb5" },
  "upc": { f: "mf", c: 61702, col: "#75b5aa" },
  "upp": { f: "fa", c: 61487, col: "#d28445" },
  "ur": { f: "fi", c: 59834, col: "#8f5536" },
  "urdf": { f: "oc", c: 61535, col: "#a35f27" },
  "url": { f: "oc", c: 61616, col: "#46788d" },
  "urs": { f: "fi", c: 59834, col: "#46788d" },
  "utf8": { f: "oc", c: 61457, col: "#75b5aa" },
  "utxt": { f: "oc", c: 61457, col: "#75b5aa" },
  "ux": { f: "oc", c: 61535, col: "#e1ad83" },
  "v": { f: "fi", c: 118, col: "#6a9fb5" },
  "vala": { f: "fi", c: 119985, col: "#aa759f" },
  "vapi": { f: "fi", c: 119985, col: "#825078" },
  "vark": { f: "fi", c: 59770, col: "#46788d" },
  "vash": { f: "fa", c: 61755, col: "#ac4142" },
  "vax": { f: "fi", c: 60232, col: "#8f5536" },
  "vb": { f: "dv", c: 58892, col: "#6a9fb5" },
  "vba": { f: "dv", c: 58892, col: "#6a9fb5" },
  "vbhtml": { f: "dv", c: 58892, col: "#ac4142" },
  "vbox": { f: "fi", c: 59966, col: "#6a9fb5" },
  "vbox-prev": { f: "fi", c: 59966, col: "#6a9fb5" },
  "vbox_version": { f: "fi", c: 59966, col: "#6a9fb5" },
  "vbproj": { f: "dv", c: 58892, col: "#be2f31" },
  "vbr": { f: "fi", c: 60040, col: "#75b5aa" },
  "vbs": { f: "dv", c: 58892, col: "#90a959" },
  "vcg": { f: "fi", c: 59880, col: "#46788d" },
  "vcl": { f: "fi", c: 59828, col: "#46788d" },
  "vcproj": { f: "dv", c: 58892, col: "#825078" },
  "vcxitems": { f: "dv", c: 58892, col: "#aa759f" },
  "vcxproj": { f: "dv", c: 58892, col: "#825078" },
  "vdw": { f: "fi", c: 60035, col: "#825078" },
  "vdx": { f: "fi", c: 60035, col: "#ac4142" },
  "veo": { f: "fi", c: 59721, col: "#ac4142" },
  "vert": { f: "fi", c: 60025, col: "#6a9fb5" },
  "vertex": { f: "fi", c: 60025, col: "#6a9fb5" },
  "vfl": { f: "fi", c: 127744, col: "#75b5aa" },
  "vh": { f: "fi", c: 59843, col: "#75b5aa" },
  "vhd": { f: "fi", c: 59966, col: "#90a959" },
  "vhdl": { f: "fi", c: 59818, col: "#66783e" },
  "vhdx": { f: "fi", c: 59966, col: "#66783e" },
  "vhf": { f: "fi", c: 59818, col: "#46788d" },
  "vhi": { f: "fi", c: 59818, col: "#6a9fb5" },
  "vho": { f: "fi", c: 59818, col: "#825078" },
  "vhost": { f: "mf", c: 61698, col: "#66783e" },
  "vhs": { f: "fi", c: 59818, col: "#aa759f" },
  "vht": { f: "fi", c: 59818, col: "#be2f31" },
  "vhw": { f: "fi", c: 59818, col: "#a35f27" },
  "vim": { f: "dv", c: 59077, col: "#90a959" },
  "vimrc": { f: "dv", c: 59077, col: "#90a959" },
  "viper": { f: "fi", c: 59686, col: "#66783e" },
  "viw": { f: "mf", c: 61710, col: "#4d9085" },
  "vm": { f: "fi", c: 11156, col: "#46788d" },
  "vmasm": { f: "fi", c: 60232, col: "#8f5536" },
  "vmb": { f: "dv", c: 59077, col: "#66783e" },
  "vmdk": { f: "fi", c: 59977, col: "#d28445" },
  "vmf": { f: "fi", c: 60290, col: "#8f5536" },
  "vmsd": { f: "fi", c: 59977, col: "#90a959" },
  "vmsn": { f: "fi", c: 59977, col: "#90a959" },
  "vmss": { f: "fi", c: 59977, col: "#6a9fb5" },
  "vmt": { f: "fi", c: 60290, col: "#6a9fb5" },
  "vmtm": { f: "fi", c: 59977, col: "#ac4142" },
  "vmx": { f: "fi", c: 59977, col: "#d28445" },
  "vmxf": { f: "fi", c: 59977, col: "#d28445" },
  "volt": { f: "fi", c: 59722, col: "#75b5aa" },
  "vpk": { f: "fi", c: 60290, col: "#ac4142" },
  "vrd": { f: "fi", c: 60035, col: "#75b5aa" },
  "vrimg": { f: "fi", c: 9419, col: "#7f7f7f" },
  "vrx": { f: "fi", c: 60025, col: "#6a9fb5" },
  "vscodeignore": { f: "dv", c: 58892, col: "#6a9fb5" },
  "vscodeignore.json": { f: "dv", c: 58892, col: "#6a9fb5" },
  "vsd": { f: "fi", c: 60035, col: "#6a9fb5" },
  "vsdm": { f: "fi", c: 60035, col: "#7c4426" },
  "vsdx": { f: "fi", c: 60035, col: "#46788d" },
  "vsh": { f: "fi", c: 60025, col: "#6a9fb5" },
  "vshader": { f: "fi", c: 60025, col: "#6a9fb5" },
  "vsix": { f: "dv", c: 58892, col: "#75b5aa" },
  "vsixmanifest": { f: "dv", c: 58892, col: "#a35f27" },
  "vsl": { f: "fi", c: 60035, col: "#d28445" },
  "vss": { f: "fi", c: 60035, col: "#46788d" },
  "vssettings": { f: "dv", c: 58892, col: "#66783e" },
  "vssettings.json": { f: "dv", c: 58892, col: "#66783e" },
  "vssm": { f: "fi", c: 60035, col: "#46788d" },
  "vssx": { f: "fi", c: 60035, col: "#46788d" },
  "vst": { f: "fi", c: 60035, col: "#46788d" },
  "vstemplate": { f: "dv", c: 58892, col: "#aa759f" },
  "vstm": { f: "fi", c: 60035, col: "#46788d" },
  "vstx": { f: "fi", c: 60035, col: "#46788d" },
  "vsw": { f: "fi", c: 60035, col: "#90a959" },
  "vsx": { f: "fi", c: 60035, col: "#be2f31" },
  "vtf": { f: "fi", c: 60290, col: "#46788d" },
  "vtfx": { f: "fi", c: 60290, col: "#be2f31" },
  "vtt": { f: "fi", c: 60196, col: "#46788d" },
  "vtx": { f: "fi", c: 60035, col: "#be2f31" },
  "vue": { f: "fi", c: 59654, col: "#b2c38b" },
  "vxml": { f: "oc", c: 61535, col: "#c7a4c0" },
  "vy": { f: "fi", c: 60209, col: "#7f7f7f" },
  "w": { f: "mf", c: 61702, col: "#8f5536" },
  "walt": { f: "fi", c: 60090, col: "#aa759f" },
  "war": { f: "oc", c: 61459, col: "#aa759f" },
  "wasm": { f: "fi", c: 60016, col: "#ac4142" },
  "wast": { f: "fi", c: 60016, col: "#6a9fb5" },
  "wat": { f: "fi", c: 60016, col: "#6a9fb5" },
  "watchmanconfig": { f: "fi", c: 59983, col: "#6a9fb5" },
  "watchr": { f: "oc", c: 61511, col: "#ee9e2e" },
  "wav": { f: "fa", c: 61480, col: "#ee9e2e" },
  "wbm": { f: "oc", c: 61458, col: "#7c4426" },
  "wbmp": { f: "oc", c: 61458, col: "#7f7f7f" },
  "wc3": { f: "fi", c: 8546, col: "#a35f27" },
  "wdl": { f: "fi", c: 60081, col: "#6a9fb5" },
  "wdp": { f: "oc", c: 61458, col: "#be2f31" },
  "webapp": { f: "dv", c: 58949, col: "#d28445" },
  "webarchive": { f: "dv", c: 58952, col: "#6a9fb5" },
  "webarchivexml": { f: "fa", c: 61819, col: "#4d9085" },
  "webgl": { f: "fi", c: 60027, col: "#be2f31" },
  "webidl": { f: "oc", c: 61535, col: "#ac4142" },
  "webm": { f: "fi", c: 61527, col: "#46788d" },
  "webmanifest": { f: "oc", c: 61590, col: "#6a9fb5" },
  "webp": { f: "oc", c: 61458, col: "#46788d" },
  "webpack.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.json": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.jsx": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.litcoffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.tsx": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.json": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.jsx": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.litcoffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.tsx": { f: "fi", c: 60001, col: "#6a9fb5" },
  "weechatlog": { f: "oc", c: 61457, col: "#90a959" },
  "wget-hsts": { f: "fi", c: 60216, col: "#8f5536" },
  "wgetrc": { f: "fi", c: 60216, col: "#aa759f" },
  "wgt": { f: "oc", c: 61459, col: "#6a9fb5" },
  "whl": { f: "oc", c: 61459, col: "#46788d" },
  "wiki": { f: "fi", c: 59732, col: "#d28445" },
  "wisp": { f: "oc", c: 61535, col: "#4d9085" },
  "wix": { f: "fi", c: 60080, col: "#8f5536" },
  "wixobj": { f: "fi", c: 60080, col: "#ac4142" },
  "wixproj": { f: "fi", c: 60080, col: "#d28445" },
  "wl": { f: "fi", c: 128058, col: "#ac4142" },
  "wll": { f: "fi", c: 59885, col: "#46788d" },
  "wlp4": { f: "oc", c: 61535, col: "#6a9fb5" },
  "wlpppp": { f: "oc", c: 61535, col: "#6a9fb5" },
  "wls": { f: "fi", c: 128058, col: "#be2f31" },
  "wlt": { f: "fi", c: 128058, col: "#d28445" },
  "wlua": { f: "fi", c: 59675, col: "#be2f31" },
  "wma": { f: "fa", c: 61480, col: "#6a9fb5" },
  "wmaproj": { f: "dv", c: 58892, col: "#8f5536" },
  "wmf": { f: "oc", c: 61458, col: "#ac4142" },
  "wmv": { f: "fi", c: 61527, col: "#825078" },
  "wmz": { f: "oc", c: 61458, col: "#ac4142" },
  "woff": { f: "fi", c: 60074, col: "#6a9fb5" },
  "woff2": { f: "fi", c: 60074, col: "#46788d" },
  "workbook": { f: "fi", c: 60023, col: "#9dc0ce" },
  "workflow": { f: "fi", c: 59774, col: "#75b5aa" },
  "wri": { f: "fi", c: 59885, col: "#d28445" },
  "wsdl": { f: "oc", c: 61535, col: "#ac4142" },
  "wsf": { f: "oc", c: 61535, col: "#6a9fb5" },
  "wsgi": { f: "mf", c: 61772, col: "#be2f31" },
  "wurst": { f: "fi", c: 127789, col: "#8f5536" },
  "wxi": { f: "fi", c: 60080, col: "#d28445" },
  "wxl": { f: "fi", c: 60080, col: "#8f5536" },
  "wxml": { f: "fa", c: 61911, col: "#90a959" },
  "wxs": { f: "fi", c: 60080, col: "#825078" },
  "wxss": { f: "fa", c: 61911, col: "#6a9fb5" },
  "wy": { f: "fi", c: 35328, col: "#e1ad83" },
  "x": { f: "fi", c: 59880, col: "#90a959" },
  "x10": { f: "fi", c: 8553, col: "#be7953" },
  "x32": { f: "fi", c: 60238, col: "#46788d" },
  "x32asm": { f: "fi", c: 60238, col: "#46788d" },
  "x3d": { f: "oc", c: 61535, col: "#6a9fb5" },
  "x64": { f: "fi", c: 60238, col: "#46788d" },
  "x64asm": { f: "fi", c: 60238, col: "#46788d" },
  "x86": { f: "fi", c: 60238, col: "#46788d" },
  "x86asm": { f: "fi", c: 60238, col: "#46788d" },
  "xacro": { f: "oc", c: 61535, col: "#ac4142" },
  "xaml": { f: "fi", c: 60343, col: "#6a9fb5" },
  "xar": { f: "oc", c: 61459, col: "#a35f27" },
  "xauthority": { f: "mf", c: 61806, col: "#d28445" },
  "xbm": { f: "mf", c: 61702, col: "#d28445" },
  "xc": { f: "fi", c: 88, col: "#d28445" },
  "xccheckout": { f: "dv", c: 58899, col: "#d28445" },
  "xcf": { f: "fi", c: 60040, col: "#ac4142" },
  "xclients": { f: "mf", c: 61806, col: "#d28445" },
  "xcplugindata": { f: "dv", c: 58899, col: "#825078" },
  "xcrequiredplugins": { f: "dv", c: 58899, col: "#4d9085" },
  "xcscheme": { f: "dv", c: 58899, col: "#aa759f" },
  "xcscmblueprint": { f: "dv", c: 58899, col: "#46788d" },
  "xcsettings": { f: "dv", c: 58899, col: "#90a959" },
  "xcuserstate": { f: "dv", c: 58899, col: "#4d9085" },
  "xcworkspacedata": { f: "dv", c: 58899, col: "#be2f31" },
  "xht": { f: "fa", c: 61755, col: "#8f5536" },
  "xhtm": { f: "fa", c: 61755, col: "#d28445" },
  "xhtml": { f: "fa", c: 61755, col: "#d28445" },
  "xi": { f: "fa", c: 61707, col: "#be2f31" },
  "xib": { f: "oc", c: 61535, col: "#825078" },
  "xinitrc": { f: "mf", c: 61806, col: "#d28445" },
  "xinputrc": { f: "mf", c: 61806, col: "#d28445" },
  "xla": { f: "fi", c: 59886, col: "#d28445" },
  "xlam": { f: "fi", c: 59886, col: "#be2f31" },
  "xlf": { f: "oc", c: 61535, col: "#4d9085" },
  "xliff": { f: "oc", c: 61535, col: "#ac4142" },
  "xls": { f: "fi", c: 59886, col: "#a35f27" },
  "xlsb": { f: "fi", c: 59886, col: "#ac4142" },
  "xlsm": { f: "fi", c: 59886, col: "#90a959" },
  "xlsx": { f: "fi", c: 59886, col: "#66783e" },
  "xlt": { f: "fi", c: 59886, col: "#4d9085" },
  "xltm": { f: "fi", c: 59886, col: "#8f5536" },
  "xltx": { f: "fi", c: 59886, col: "#7c4426" },
  "xm": { f: "fa", c: 61707, col: "#46788d" },
  "xmi": { f: "oc", c: 61535, col: "#90a959" },
  "xml": { f: "oc", c: 61535, col: "#6a9fb5" },
  "xmp": { f: "oc", c: 61535, col: "#ac4142" },
  "xojo_code": { f: "fi", c: 59823, col: "#90a959" },
  "xojo_menu": { f: "fi", c: 59823, col: "#6a9fb5" },
  "xojo_report": { f: "fi", c: 59823, col: "#ac4142" },
  "xojo_script": { f: "fi", c: 59823, col: "#66783e" },
  "xojo_toolbar": { f: "fi", c: 59823, col: "#825078" },
  "xojo_window": { f: "fi", c: 59823, col: "#4d9085" },
  "xpi": { f: "oc", c: 61459, col: "#d28445" },
  "xpl": { f: "fi", c: 88, col: "#46788d" },
  "xpm": { f: "mf", c: 61702, col: "#90a959" },
  "xproc": { f: "fi", c: 88, col: "#aa759f" },
  "xprofile": { f: "mf", c: 61806, col: "#d28445" },
  "xproj": { f: "oc", c: 61535, col: "#be2f31" },
  "xps": { f: "fi", c: 9992, col: "#9dc0ce" },
  "xpy": { f: "mf", c: 61772, col: "#f4bf75" },
  "xq": { f: "mf", c: 61710, col: "#be2f31" },
  "xql": { f: "mf", c: 61710, col: "#be2f31" },
  "xqm": { f: "mf", c: 61710, col: "#be2f31" },
  "xquery": { f: "mf", c: 61710, col: "#be2f31" },
  "xqy": { f: "mf", c: 61710, col: "#be2f31" },
  "xresources": { f: "mf", c: 61806, col: "#d28445" },
  "xrl": { f: "dv", c: 59057, col: "#90a959" },
  "xs": { f: "dv", c: 58985, col: "#ac4142" },
  "xscreensaver": { f: "mf", c: 61806, col: "#d28445" },
  "xsd": { f: "oc", c: 61535, col: "#46788d" },
  "xsession-errors": { f: "mf", c: 61806, col: "#d28445" },
  "xsf": { f: "fi", c: 59957, col: "#825078" },
  "xsjs": { f: "mf", c: 61737, col: "#aa759f" },
  "xsjslib": { f: "mf", c: 61737, col: "#6a9fb5" },
  "xsl": { f: "oc", c: 61535, col: "#75b5aa" },
  "xslt": { f: "oc", c: 61535, col: "#4d9085" },
  "xsn": { f: "fi", c: 59957, col: "#825078" },
  "xsp-config": { f: "fi", c: 59845, col: "#6a9fb5" },
  "xsp.metadata": { f: "fi", c: 59845, col: "#46788d" },
  "xspec": { f: "fi", c: 60003, col: "#66783e" },
  "xtend": { f: "fi", c: 59846, col: "#825078" },
  "xtm": { f: "fi", c: 955, col: "#f4bf75" },
  "xtp2": { f: "fi", c: 59957, col: "#825078" },
  "xul": { f: "oc", c: 61535, col: "#d28445" },
  "xwd": { f: "oc", c: 61458, col: "#825078" },
  "xz": { f: "oc", c: 61459, col: "#888888" },
  "xzap": { f: "fi", c: 438, col: "#66783e" },
  "y": { f: "fi", c: 128002, col: "#66783e" },
  "yacc": { f: "fi", c: 128002, col: "#90a959" },
  "yaml": { f: "fi", c: 121, col: "#ac4142" },
  "yaml-tmlanguage": { f: "fi", c: 8482, col: "#d28445" },
  "yaml.mysql": { f: "fi", c: 121, col: "#d28445" },
  "yaml.sed": { f: "fi", c: 121, col: "#66783e" },
  "yang": { f: "fi", c: 9775, col: "#f4bf75" },
  "yaourtrc": { f: "mf", c: 65, col: "#fae0bc" },
  "yap": { f: "dv", c: 59041, col: "#aa759f" },
  "yar": { f: "fi", c: 60063, col: "#ac4142" },
  "yara": { f: "fi", c: 60063, col: "#ac4142" },
  "yardopts": { f: "fi", c: 60183, col: "#ac4142" },
  "yarn-integrity": { f: "fi", c: 59930, col: "#46788d" },
  "yarn-metadata": { f: "fi", c: 59930, col: "#6a9fb5" },
  "yarn-metadata.json": { f: "fi", c: 59930, col: "#6a9fb5" },
  "yarnclean": { f: "fi", c: 59930, col: "#46788d" },
  "yarnrc": { f: "fi", c: 59930, col: "#46788d" },
  "yas": { f: "oc", c: 61590, col: "#90a959" },
  "yasnippet": { f: "oc", c: 61590, col: "#90a959" },
  "yml": { f: "fi", c: 121, col: "#ac4142" },
  "yml.mysql": { f: "fi", c: 121, col: "#d28445" },
  "yml.sed": { f: "fi", c: 121, col: "#66783e" },
  "yo": { f: "oc", c: 61447, col: "#ac4142" },
  "yo-rc.json": { f: "dv", c: 59002, col: "#75b5aa" },
  "yorick": { f: "fi", c: 128128, col: "#d28445" },
  "ypp": { f: "fi", c: 128002, col: "#75b5aa" },
  "yrl": { f: "dv", c: 59057, col: "#66783e" },
  "yy": { f: "fi", c: 128002, col: "#75b5aa" },
  "z": { f: "oc", c: 61459, col: "#888888" },
  "z64": { f: "fi", c: 110, col: "#66783e" },
  "z80": { f: "fi", c: 60231, col: "#f4bf75" },
  "zabst": { f: "fi", c: 438, col: "#ac4142" },
  "zabstr": { f: "fi", c: 438, col: "#ac4142" },
  "zap": { f: "fi", c: 438, col: "#4d9085" },
  "zcml": { f: "oc", c: 61535, col: "#cc00a3" },
  "zep": { f: "fi", c: 59847, col: "#ff00cc" },
  "zig": { f: "fi", c: 122, col: "#d28445" },
  "zil": { f: "fi", c: 438, col: "#46788d" },
  "zimpl": { f: "fi", c: 59848, col: "#d28445" },
  "zip": { f: "oc", c: 61459, col: "#888888" },
  "zmpl": { f: "fi", c: 59848, col: "#d28445" },
  "zn": { f: "fi", c: 8546, col: "#8f5536" },
  "zone": { f: "fa", c: 61612, col: "#6a9fb5" },
  "zpl": { f: "fi", c: 59848, col: "#d28445" },
  "zpr": { f: "fi", c: 59890, col: "#825078" },
  "zs": { f: "fi", c: 60297, col: "#8f5536" },
  "zsh": { f: "fi", c: 61640, col: "#6a9fb5" },
  "zsh-theme": { f: "fi", c: 61640, col: "#6a9fb5" },
  "zsh_history": { f: "fi", c: 61640, col: "#6a9fb5" },
  "ztl": { f: "fi", c: 59890, col: "#ac4142" }
};
var NAME_ICONS = {
  "+contents": { f: "fi", c: 128033, col: "#d28445" },
  "+desc": { f: "fi", c: 128033, col: "#d28445" },
  "+display": { f: "fi", c: 128033, col: "#d28445" },
  "._dir_colors": { f: "fi", c: 61640, col: "#90a959" },
  "._dircolors": { f: "fi", c: 61640, col: "#90a959" },
  ".alacritty.yaml": { f: "fi", c: 60199, col: "#d28445" },
  ".alacritty.yml": { f: "fi", c: 60199, col: "#d28445" },
  ".antigen": { f: "fi", c: 61640, col: "#6a9fb5" },
  ".antwar.conf.cjs": { f: "fi", c: 9617, col: "#825078" },
  ".antwar.conf.js": { f: "fi", c: 9617, col: "#825078" },
  ".antwar.conf.mjs": { f: "fi", c: 9617, col: "#825078" },
  ".antwar.config.cjs": { f: "fi", c: 9617, col: "#825078" },
  ".antwar.config.js": { f: "fi", c: 9617, col: "#825078" },
  ".antwar.config.mjs": { f: "fi", c: 9617, col: "#825078" },
  ".apmrc": { f: "dv", c: 58980, col: "#90a959" },
  ".appveyor.yml": { f: "fi", c: 59683, col: "#6a9fb5" },
  ".bash-history": { f: "fi", c: 61640, col: "#825078" },
  ".bash-login": { f: "fi", c: 61640, col: "#825078" },
  ".bash-logout": { f: "fi", c: 61640, col: "#825078" },
  ".bash-profile": { f: "fi", c: 61640, col: "#825078" },
  ".bash-prompt": { f: "fi", c: 61640, col: "#825078" },
  ".bash_history": { f: "fi", c: 61640, col: "#825078" },
  ".bash_login": { f: "fi", c: 61640, col: "#825078" },
  ".bash_logout": { f: "fi", c: 61640, col: "#825078" },
  ".bash_profile": { f: "fi", c: 61640, col: "#825078" },
  ".bash_prompt": { f: "fi", c: 61640, col: "#825078" },
  ".bashhistory": { f: "fi", c: 61640, col: "#825078" },
  ".bashlogin": { f: "fi", c: 61640, col: "#825078" },
  ".bashlogout": { f: "fi", c: 61640, col: "#825078" },
  ".bashprofile": { f: "fi", c: 61640, col: "#825078" },
  ".bashprompt": { f: "fi", c: 61640, col: "#825078" },
  ".bashrc": { f: "fi", c: 61640, col: "#825078" },
  ".bazelrc": { f: "fi", c: 60114, col: "#66783e" },
  ".bintray.json": { f: "fi", c: 60014, col: "#90a959" },
  ".boringignore": { f: "fi", c: 59748, col: "#66783e" },
  ".bowerrc": { f: "dv", c: 58957, col: "#f4bf75" },
  ".browserslistrc": { f: "fi", c: 60032, col: "#d28445" },
  ".c8rc": { f: "fi", c: 59935, col: "#46788d" },
  ".c8rc.json": { f: "fi", c: 59935, col: "#46788d" },
  ".cfignore": { f: "fi", c: 60112, col: "#6a9fb5" },
  ".codecov.yaml": { f: "fi", c: 9730, col: "#cc00a3" },
  ".codecov.yml": { f: "fi", c: 9730, col: "#cc00a3" },
  ".commitlintrc.js": { f: "fi", c: 127377, col: "#6a9fb5" },
  ".commitlintrc.json": { f: "fi", c: 127377, col: "#6a9fb5" },
  ".commitlintrc.yaml": { f: "fi", c: 127377, col: "#6a9fb5" },
  ".commitlintrc.yml": { f: "fi", c: 127377, col: "#6a9fb5" },
  ".condarc": { f: "fi", c: 60220, col: "#90a959" },
  ".coveragerc": { f: "fi", c: 60181, col: "#46788d" },
  ".coveralls.yaml": { f: "fi", c: 10026, col: "#ac4142" },
  ".coveralls.yml": { f: "fi", c: 10026, col: "#ac4142" },
  ".cshrc": { f: "fi", c: 61640, col: "#d28445" },
  ".csscomb.json": { f: "oc", c: 61487, col: "#f4bf75" },
  ".cz.json": { f: "fi", c: 60339, col: "#825078" },
  ".cz.toml": { f: "fi", c: 60339, col: "#825078" },
  ".cz.yaml": { f: "fi", c: 60339, col: "#825078" },
  ".cz.yml": { f: "fi", c: 60339, col: "#825078" },
  ".dcrc": { f: "fa", c: 61932, col: "#6a9fb5" },
  ".dir_colors": { f: "fi", c: 61640, col: "#90a959" },
  ".dircolors": { f: "fi", c: 61640, col: "#90a959" },
  ".doxyfile": { f: "fi", c: 59688, col: "#6a9fb5" },
  ".drawio": { f: "fi", c: 60307, col: "#d28445" },
  ".env": { f: "fi", c: 60344, col: "#f4bf75" },
  ".esdoc.cjs": { f: "fi", c: 59996, col: "#ac4142" },
  ".esdoc.js": { f: "fi", c: 59996, col: "#ac4142" },
  ".esdoc.json": { f: "fi", c: 59996, col: "#ac4142" },
  ".esdoc.mjs": { f: "fi", c: 59996, col: "#ac4142" },
  ".eshost-config.json": { f: "fi", c: 60186, col: "#f4bf75" },
  ".eshost.json": { f: "fi", c: 60186, col: "#f4bf75" },
  ".eslintrc.cjs": { f: "fi", c: 59919, col: "#c7a4c0" },
  ".eslintrc.js": { f: "fi", c: 59919, col: "#c7a4c0" },
  ".eslintrc.json": { f: "fi", c: 59919, col: "#c7a4c0" },
  ".eslintrc.mjs": { f: "fi", c: 59919, col: "#c7a4c0" },
  ".eslintrc.yaml": { f: "fi", c: 59919, col: "#c7a4c0" },
  ".eslintrc.yml": { f: "fi", c: 59919, col: "#c7a4c0" },
  ".fishrc": { f: "fi", c: 61640, col: "#90a959" },
  ".gazelcfg.json": { f: "fi", c: 60114, col: "#75b5aa" },
  ".gemrc": { f: "oc", c: 61511, col: "#ac4142" },
  ".git-blame-ignore-revs": { f: "dv", c: 58882, col: "#ac4142" },
  ".gitattributes": { f: "dv", c: 58882, col: "#ac4142" },
  ".gitkeep": { f: "dv", c: 58882, col: "#ac4142" },
  ".gitlab-ci.yml": { f: "fi", c: 59964, col: "#d28445" },
  ".gitmodules": { f: "dv", c: 58882, col: "#ac4142" },
  ".gitpod.yaml": { f: "fi", c: 120230, col: "#6a9fb5" },
  ".gitpod.yml": { f: "fi", c: 120230, col: "#6a9fb5" },
  ".global.gitattributes": { f: "dv", c: 58882, col: "#ac4142" },
  ".global.gitignore": { f: "dv", c: 58882, col: "#ac4142" },
  ".goreleaser.yaml": { f: "fi", c: 60304, col: "#6a9fb5" },
  ".goreleaser.yml": { f: "fi", c: 60304, col: "#6a9fb5" },
  ".graphqlrc": { f: "fi", c: 59772, col: "#ff00cc" },
  ".graphqlrc.js": { f: "fi", c: 59772, col: "#ff00cc" },
  ".graphqlrc.json": { f: "fi", c: 59772, col: "#ff00cc" },
  ".graphqlrc.yaml": { f: "fi", c: 59772, col: "#ff00cc" },
  ".graphqlrc.yml": { f: "fi", c: 59772, col: "#ff00cc" },
  ".hintrc": { f: "fi", c: 60213, col: "#825078" },
  ".htaccess": { f: "oc", c: 61487, col: "#ac4142" },
  ".htpasswd": { f: "oc", c: 61487, col: "#d28445" },
  ".hyper.cjs": { f: "fi", c: 60215, col: "#825078" },
  ".hyper.js": { f: "fi", c: 60215, col: "#825078" },
  ".hyper.mjs": { f: "fi", c: 60215, col: "#825078" },
  ".icondb.js": { f: "oc", c: 61590, col: "#be2f31" },
  ".imgbotconfig": { f: "fi", c: 60351, col: "#4d9085" },
  ".install": { f: "mf", c: 65, col: "#825078" },
  ".irbrc": { f: "oc", c: 61511, col: "#ac4142" },
  ".issuetracker": { f: "fi", c: 9282, col: "#6a9fb5" },
  ".jasmine.json": { f: "fi", c: 59962, col: "#aa759f" },
  ".jestrc": { f: "fi", c: 59961, col: "#ac4142" },
  ".jestrc.cjs": { f: "fi", c: 59961, col: "#ac4142" },
  ".jestrc.js": { f: "fi", c: 59961, col: "#ac4142" },
  ".jestrc.json": { f: "fi", c: 59961, col: "#ac4142" },
  ".jestrc.mjs": { f: "fi", c: 59961, col: "#ac4142" },
  ".keep": { f: "dv", c: 58882, col: "#ac4142" },
  ".kitchen.yaml": { f: "fi", c: 59960, col: "#90a959" },
  ".kitchen.yml": { f: "fi", c: 59960, col: "#90a959" },
  ".lesshintrc": { f: "oc", c: 61487, col: "#ee9e2e" },
  ".lgtm.yaml": { f: "fi", c: 128053, col: "#825078" },
  ".lgtm.yml": { f: "fi", c: 128053, col: "#825078" },
  ".lighthouserc.js": { f: "fi", c: 9967, col: "#46788d" },
  ".lighthouserc.json": { f: "fi", c: 9967, col: "#46788d" },
  ".lighthouserc.yaml": { f: "fi", c: 9967, col: "#46788d" },
  ".lighthouserc.yml": { f: "fi", c: 9967, col: "#46788d" },
  ".listing": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.0": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.1": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.2": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.3": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.4": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.5": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.6": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.7": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.8": { f: "fa", c: 61498, col: "#8f5536" },
  ".listing.9": { f: "fa", c: 61498, col: "#8f5536" },
  ".login": { f: "fi", c: 61640, col: "#ac4142" },
  ".manpath": { f: "fi", c: 61564, col: "#66783e" },
  ".mdlrc": { f: "fi", c: 61641, col: "#4d9085" },
  ".mdlrc.rb": { f: "fi", c: 61641, col: "#ac4142" },
  ".mdlrc.style.rb": { f: "fi", c: 61641, col: "#ac4142" },
  ".mention-bot": { f: "fa", c: 61601, col: "#d28445" },
  ".mkdocs.yaml": { f: "fa", c: 61485, col: "#6a9fb5" },
  ".mkdocs.yml": { f: "fa", c: 61485, col: "#6a9fb5" },
  ".nanoc.yaml": { f: "fi", c: 59985, col: "#ac4142" },
  ".nanoc.yml": { f: "fi", c: 59985, col: "#ac4142" },
  ".nokogirirc": { f: "fi", c: 37624, col: "#ac4142" },
  ".nowignore": { f: "fi", c: 9650, col: "#8f5536" },
  ".npmignore": { f: "fi", c: 59676, col: "#ac4142" },
  ".npmrc": { f: "fi", c: 59676, col: "#ac4142" },
  ".nsriignore": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.cjs": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.config.cjs": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.config.js": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.config.mjs": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.js": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.json": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.mjs": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.yaml": { f: "fi", c: 60207, col: "#66783e" },
  ".nsriignore.yml": { f: "fi", c: 60207, col: "#66783e" },
  ".nsrirc": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.cjs": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.config.cjs": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.config.js": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.config.mjs": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.js": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.json": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.mjs": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.yaml": { f: "fi", c: 60207, col: "#90a959" },
  ".nsrirc.yml": { f: "fi", c: 60207, col: "#90a959" },
  ".nycrc": { f: "fi", c: 128332, col: "#d28445" },
  ".nycrc.json": { f: "fi", c: 128332, col: "#d28445" },
  ".nycrc.yaml": { f: "fi", c: 128332, col: "#90a959" },
  ".nycrc.yml": { f: "fi", c: 128332, col: "#90a959" },
  ".p4ignore": { f: "fi", c: 9877, col: "#6a9fb5" },
  ".photorec.cfg": { f: "fi", c: 60352, col: "#90a959" },
  ".phraseapp.yaml": { f: "fi", c: 60123, col: "#6a9fb5" },
  ".phraseapp.yml": { f: "fi", c: 60123, col: "#6a9fb5" },
  ".pre-commit.yaml": { f: "fi", c: 60097, col: "#f4bf75" },
  ".pre-commit.yml": { f: "fi", c: 60097, col: "#f4bf75" },
  ".profile": { f: "fi", c: 61640, col: "#ac4142" },
  ".pryrc": { f: "oc", c: 61511, col: "#ac4142" },
  ".pullapprove.yaml": { f: "fi", c: 10558, col: "#46788d" },
  ".pullapprove.yml": { f: "fi", c: 10558, col: "#46788d" },
  ".pyup": { f: "fi", c: 60198, col: "#4d9085" },
  ".pyup.yaml": { f: "fi", c: 60198, col: "#4d9085" },
  ".pyup.yml": { f: "fi", c: 60198, col: "#4d9085" },
  ".qmake": { f: "oc", c: 61558, col: "#46788d" },
  ".readthedocs.yaml": { f: "fi", c: 9112, col: "#7f7f7f" },
  ".readthedocs.yml": { f: "fi", c: 9112, col: "#7f7f7f" },
  ".rehyperc": { f: "fi", c: 60189, col: "#f4bf75" },
  ".rehyperc.cjs": { f: "fi", c: 60189, col: "#f4bf75" },
  ".rehyperc.js": { f: "fi", c: 60189, col: "#f4bf75" },
  ".rehyperc.json": { f: "fi", c: 60189, col: "#f4bf75" },
  ".rehyperc.mjs": { f: "fi", c: 60189, col: "#f4bf75" },
  ".rehyperc.yaml": { f: "fi", c: 60189, col: "#f4bf75" },
  ".rehyperc.yml": { f: "fi", c: 60189, col: "#f4bf75" },
  ".releaserc": { f: "fi", c: 128973, col: "#7f7f7f" },
  ".releaserc.cjs": { f: "fi", c: 128973, col: "#7f7f7f" },
  ".releaserc.js": { f: "fi", c: 128973, col: "#7f7f7f" },
  ".releaserc.json": { f: "fi", c: 128973, col: "#7f7f7f" },
  ".releaserc.mjs": { f: "fi", c: 128973, col: "#7f7f7f" },
  ".releaserc.yaml": { f: "fi", c: 128973, col: "#7f7f7f" },
  ".releaserc.yml": { f: "fi", c: 128973, col: "#7f7f7f" },
  ".remarkrc": { f: "fi", c: 60189, col: "#ac4142" },
  ".remarkrc.cjs": { f: "fi", c: 60189, col: "#ac4142" },
  ".remarkrc.js": { f: "fi", c: 60189, col: "#ac4142" },
  ".remarkrc.json": { f: "fi", c: 60189, col: "#ac4142" },
  ".remarkrc.mjs": { f: "fi", c: 60189, col: "#ac4142" },
  ".remarkrc.yaml": { f: "fi", c: 60189, col: "#ac4142" },
  ".remarkrc.yml": { f: "fi", c: 60189, col: "#ac4142" },
  ".retextrc": { f: "fi", c: 60189, col: "#90a959" },
  ".retextrc.cjs": { f: "fi", c: 60189, col: "#90a959" },
  ".retextrc.js": { f: "fi", c: 60189, col: "#90a959" },
  ".retextrc.json": { f: "fi", c: 60189, col: "#90a959" },
  ".retextrc.mjs": { f: "fi", c: 60189, col: "#90a959" },
  ".retextrc.yaml": { f: "fi", c: 60189, col: "#90a959" },
  ".retextrc.yml": { f: "fi", c: 60189, col: "#90a959" },
  ".rnd": { f: "oc", c: 61588, col: "#46788d" },
  ".rubocop.yaml": { f: "fi", c: 60126, col: "#be2f31" },
  ".rubocop.yml": { f: "fi", c: 60126, col: "#be2f31" },
  ".rubocop_todo.yaml": { f: "fi", c: 60126, col: "#be2f31" },
  ".rubocop_todo.yml": { f: "fi", c: 60126, col: "#be2f31" },
  ".ruby-gemset": { f: "oc", c: 61511, col: "#ac4142" },
  ".ruby-version": { f: "oc", c: 61511, col: "#ac4142" },
  ".sailsrc": { f: "fi", c: 60295, col: "#6a9fb5" },
  ".sassrc": { f: "dv", c: 58955, col: "#f4bf75" },
  ".sassrc.cjs": { f: "dv", c: 58955, col: "#f4bf75" },
  ".sassrc.js": { f: "dv", c: 58955, col: "#f4bf75" },
  ".sassrc.mjs": { f: "dv", c: 58955, col: "#f4bf75" },
  ".shellcheckrc": { f: "fi", c: 128026, col: "#be7953" },
  ".solidarity": { f: "fi", c: 120294, col: "#be2f31" },
  ".solidarity.json": { f: "fi", c: 120294, col: "#be2f31" },
  ".srcinfo": { f: "mf", c: 65, col: "#7c4426" },
  ".stitches.config.cjs": { f: "fi", c: 60320, col: "#aa759f" },
  ".stitches.config.js": { f: "fi", c: 60320, col: "#aa759f" },
  ".stitches.config.mjs": { f: "fi", c: 60320, col: "#aa759f" },
  ".stitches.config.ts": { f: "fi", c: 60320, col: "#aa759f" },
  ".stylelintrc": { f: "fi", c: 59709, col: "#aa759f" },
  ".stylelintrc.js": { f: "fi", c: 59709, col: "#aa759f" },
  ".stylelintrc.json": { f: "fi", c: 59709, col: "#aa759f" },
  ".stylelintrc.yaml": { f: "fi", c: 59709, col: "#aa759f" },
  ".stylelintrc.yml": { f: "fi", c: 59709, col: "#aa759f" },
  ".stylish-haskell.yaml": { f: "fi", c: 60221, col: "#aa759f" },
  ".stylish-haskell.yml": { f: "fi", c: 60221, col: "#aa759f" },
  ".tailwind.cjs": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.coffee": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.config.cjs": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.config.coffee": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.config.js": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.config.mjs": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.config.ts": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.js": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.mjs": { f: "fi", c: 12316, col: "#75b5aa" },
  ".tailwind.ts": { f: "fi", c: 12316, col: "#75b5aa" },
  ".terserrc": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.0": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.1": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.2": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.3": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.4": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.5": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.6": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.7": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.8": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.9": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc._": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.a": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.b": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.c": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.d": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.e": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.f": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.g": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.h": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.i": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.j": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.k": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.l": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.m": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.n": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.o": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.p": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.q": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.r": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.s": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.t": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.u": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.v": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.w": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.x": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.y": { f: "fi", c: 10028, col: "#d28445" },
  ".terserrc.z": { f: "fi", c: 10028, col: "#d28445" },
  ".testcaferc.json": { f: "fi", c: 10004, col: "#6a9fb5" },
  ".tgitconfig": { f: "fi", c: 60051, col: "#ac4142" },
  ".tkdiffrc": { f: "fi", c: 59734, col: "#be2f31" },
  ".truffle.cjs": { f: "fi", c: 60219, col: "#8f5536" },
  ".truffle.js": { f: "fi", c: 60219, col: "#8f5536" },
  ".truffle.mjs": { f: "fi", c: 60219, col: "#8f5536" },
  ".uglifyrc": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.0": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.1": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.2": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.3": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.4": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.5": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.6": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.7": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.8": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.9": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc._": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.a": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.b": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.c": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.d": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.e": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.f": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.g": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.h": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.i": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.j": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.k": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.l": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.m": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.n": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.o": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.p": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.q": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.r": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.s": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.t": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.u": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.v": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.w": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.x": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.y": { f: "fi", c: 10028, col: "#d28445" },
  ".uglifyrc.z": { f: "fi", c: 10028, col: "#d28445" },
  ".units-history": { f: "fa", c: 62030, col: "#ac4142" },
  ".units_history": { f: "fa", c: 62030, col: "#ac4142" },
  ".unitshistory": { f: "fa", c: 62030, col: "#ac4142" },
  ".vendor_urls": { f: "dv", c: 59003, col: "#825078" },
  ".vercelignore": { f: "fi", c: 9650, col: "#8f5536" },
  ".version": { f: "fi", c: 61461, col: "#f4bf75" },
  ".viminfo": { f: "dv", c: 59077, col: "#66783e" },
  ".vimrc": { f: "dv", c: 59077, col: "#66783e" },
  ".vsts-ci.yaml": { f: "fi", c: 60096, col: "#6a9fb5" },
  ".vsts-ci.yml": { f: "fi", c: 60096, col: "#6a9fb5" },
  ".wallaby.cjs": { f: "fi", c: 8991, col: "#90a959" },
  ".wallaby.js": { f: "fi", c: 8991, col: "#90a959" },
  ".wallaby.mjs": { f: "fi", c: 8991, col: "#90a959" },
  ".xcompose": { f: "fi", c: 61564, col: "#75b5aa" },
  ".yamllint": { f: "fi", c: 60317, col: "#90a959" },
  ".yamllint.yaml": { f: "fi", c: 60317, col: "#90a959" },
  ".yamllint.yml": { f: "fi", c: 60317, col: "#90a959" },
  ".yaspeller.json": { f: "fi", c: 1071, col: "#ac4142" },
  ".yaspellerrc": { f: "fi", c: 1071, col: "#ac4142" },
  ".zlogin": { f: "fi", c: 61640, col: "#6a9fb5" },
  ".zlogout": { f: "fi", c: 61640, col: "#6a9fb5" },
  ".zpreztorc": { f: "fi", c: 61640, col: "#6a9fb5" },
  ".zprofile": { f: "fi", c: 61640, col: "#6a9fb5" },
  ".zshenv": { f: "fi", c: 61640, col: "#6a9fb5" },
  ".zshrc": { f: "fi", c: 61640, col: "#6a9fb5" },
  ".zsrc.json": { f: "fi", c: 60297, col: "#d28445" },
  "_compass.scss": { f: "dv", c: 58977, col: "#ac4142" },
  "_config.yml": { f: "dv", c: 58893, col: "#ac4142" },
  "_curlrc": { f: "fi", c: 47, col: "#46788d" },
  "_dir_colors": { f: "fi", c: 61640, col: "#90a959" },
  "_dircolors": { f: "fi", c: 61640, col: "#90a959" },
  "_emacs": { f: "fi", c: 59686, col: "#aa759f" },
  "_lemonade.scss": { f: "dv", c: 58977, col: "#ac4142" },
  "_osc": { f: "fi", c: 61640, col: "#825078" },
  "_service": { f: "oc", c: 61535, col: "#6a9fb5" },
  "_viminfo": { f: "dv", c: 59077, col: "#66783e" },
  "_vimrc": { f: "dv", c: 59077, col: "#66783e" },
  "abbrev-defs": { f: "fi", c: 59686, col: "#aa759f" },
  "abbrev_defs": { f: "fi", c: 59686, col: "#aa759f" },
  "acre.config": { f: "fi", c: 9082, col: "#6a9fb5" },
  "adobe illustrator cloud prefs": { f: "fi", c: 59060, col: "#d28445" },
  "adobe illustrator prefs": { f: "fi", c: 59060, col: "#d28445" },
  "aiappresources": { f: "fi", c: 59060, col: "#d28445" },
  "alacritty.yaml": { f: "fi", c: 60199, col: "#d28445" },
  "alacritty.yml": { f: "fi", c: 60199, col: "#d28445" },
  "angular.cjs": { f: "dv", c: 58963, col: "#ac4142" },
  "angular.js": { f: "dv", c: 58963, col: "#ac4142" },
  "angular.mjs": { f: "dv", c: 58963, col: "#ac4142" },
  "ansible": { f: "fi", c: 9398, col: "#4d9085" },
  "ansible.yaml": { f: "fi", c: 9398, col: "#4d9085" },
  "ansible.yml": { f: "fi", c: 9398, col: "#4d9085" },
  "ant.xml": { f: "fi", c: 59710, col: "#cc00a3" },
  "antigen": { f: "fi", c: 61640, col: "#6a9fb5" },
  "antwar.conf.cjs": { f: "fi", c: 9617, col: "#825078" },
  "antwar.conf.js": { f: "fi", c: 9617, col: "#825078" },
  "antwar.conf.mjs": { f: "fi", c: 9617, col: "#825078" },
  "antwar.config.cjs": { f: "fi", c: 9617, col: "#825078" },
  "antwar.config.js": { f: "fi", c: 9617, col: "#825078" },
  "antwar.config.mjs": { f: "fi", c: 9617, col: "#825078" },
  "apache.conf": { f: "mf", c: 61698, col: "#ac4142" },
  "apache2.conf": { f: "mf", c: 61698, col: "#ac4142" },
  "api-extractor-base.json": { f: "fi", c: 60313, col: "#9dc0ce" },
  "api-extractor.json": { f: "fi", c: 60313, col: "#9dc0ce" },
  "apkbuild": { f: "fi", c: 59903, col: "#46788d" },
  "apmrc": { f: "dv", c: 58980, col: "#90a959" },
  "apollo.config.js": { f: "fi", c: 127248, col: "#46788d" },
  "appcelerator.cjs": { f: "dv", c: 59051, col: "#ac4142" },
  "appcelerator.js": { f: "dv", c: 59051, col: "#ac4142" },
  "appcelerator.mjs": { f: "dv", c: 59051, col: "#ac4142" },
  "appfile": { f: "oc", c: 61511, col: "#ac4142" },
  "appfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "appraisals": { f: "oc", c: 61511, col: "#ac4142" },
  "appveyor.yml": { f: "fi", c: 59683, col: "#6a9fb5" },
  "aptfile": { f: "dv", c: 59003, col: "#aa759f" },
  "arabicshaping.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "atom_commit_editmsg": { f: "oc", c: 61471, col: "#ac4142" },
  "aurelia.json": { f: "fi", c: 59976, col: "#cc00a3" },
  "authors": { f: "fa", c: 61946, col: "#ac4142" },
  "azure-pipelines.yaml": { f: "fi", c: 128640, col: "#46788d" },
  "azure-pipelines.yml": { f: "fi", c: 128640, col: "#46788d" },
  "babel.config.esm.js": { f: "fi", c: 59679, col: "#f4bf75" },
  "babel.config.js": { f: "fi", c: 59679, col: "#f4bf75" },
  "babel.config.json": { f: "fi", c: 59679, col: "#f4bf75" },
  "backbone-min.cjs": { f: "dv", c: 58962, col: "#46788d" },
  "backbone-min.js": { f: "dv", c: 58962, col: "#46788d" },
  "backbone-min.mjs": { f: "dv", c: 58962, col: "#46788d" },
  "backbone.cjs": { f: "dv", c: 58962, col: "#46788d" },
  "backbone.js": { f: "dv", c: 58962, col: "#46788d" },
  "backbone.min.cjs": { f: "dv", c: 58962, col: "#46788d" },
  "backbone.min.js": { f: "dv", c: 58962, col: "#46788d" },
  "backbone.min.mjs": { f: "dv", c: 58962, col: "#46788d" },
  "backbone.mjs": { f: "dv", c: 58962, col: "#46788d" },
  "backbonedev.cjs": { f: "dv", c: 58962, col: "#46788d" },
  "backbonedev.js": { f: "dv", c: 58962, col: "#46788d" },
  "backbonedev.mjs": { f: "dv", c: 58962, col: "#46788d" },
  "bash-history": { f: "fi", c: 61640, col: "#825078" },
  "bash-login": { f: "fi", c: 61640, col: "#825078" },
  "bash-logout": { f: "fi", c: 61640, col: "#825078" },
  "bash-profile": { f: "fi", c: 61640, col: "#825078" },
  "bash-prompt": { f: "fi", c: 61640, col: "#825078" },
  "bash_history": { f: "fi", c: 61640, col: "#825078" },
  "bash_login": { f: "fi", c: 61640, col: "#825078" },
  "bash_logout": { f: "fi", c: 61640, col: "#825078" },
  "bash_profile": { f: "fi", c: 61640, col: "#825078" },
  "bash_prompt": { f: "fi", c: 61640, col: "#825078" },
  "bashhistory": { f: "fi", c: 61640, col: "#825078" },
  "bashlogin": { f: "fi", c: 61640, col: "#825078" },
  "bashlogout": { f: "fi", c: 61640, col: "#825078" },
  "bashprofile": { f: "fi", c: 61640, col: "#825078" },
  "bashprompt": { f: "fi", c: 61640, col: "#825078" },
  "bashrc": { f: "fi", c: 61640, col: "#825078" },
  "bazel.bazelrc": { f: "fi", c: 60114, col: "#66783e" },
  "bazel.rc": { f: "fi", c: 60114, col: "#66783e" },
  "bc.library": { f: "fa", c: 61932, col: "#ac4142" },
  "behat.yaml": { f: "fi", c: 60041, col: "#75b5aa" },
  "behat.yml": { f: "fi", c: 60041, col: "#75b5aa" },
  "berksfile": { f: "fi", c: 59970, col: "#d28445" },
  "berksfile.lock": { f: "fi", c: 59970, col: "#d28445" },
  "bidibrackets.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "bidicharactertest.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "bidimirroring.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "biditest.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "binder-requirements.in": { f: "fi", c: 60324, col: "#d28445" },
  "binder-requirements.txt": { f: "fi", c: 60324, col: "#d28445" },
  "binder_requirements.in": { f: "fi", c: 60324, col: "#d28445" },
  "binder_requirements.txt": { f: "fi", c: 60324, col: "#d28445" },
  "birthtoken": { f: "oc", c: 61590, col: "#90a959" },
  "bitbucket-pipelines.yaml": { f: "dv", c: 58883, col: "#6a9fb5" },
  "bitbucket-pipelines.yml": { f: "dv", c: 58883, col: "#6a9fb5" },
  "bitcoin.conf": { f: "fa", c: 61786, col: "#d28445" },
  "blocks.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "bootstrap.cjs": { f: "dv", c: 58951, col: "#90a959" },
  "bootstrap.css": { f: "dv", c: 58951, col: "#6a9fb5" },
  "bootstrap.js": { f: "dv", c: 58951, col: "#f4bf75" },
  "bootstrap.less": { f: "dv", c: 58951, col: "#46788d" },
  "bootstrap.mjs": { f: "dv", c: 58951, col: "#6a9fb5" },
  "bootstrap.scss": { f: "dv", c: 58951, col: "#ff4ddb" },
  "bootstrap.styl": { f: "dv", c: 58951, col: "#90a959" },
  "bors.toml": { f: "fi", c: 128065, col: "#825078" },
  "bower.json": { f: "dv", c: 58957, col: "#f4bf75" },
  "bowerfile": { f: "dv", c: 58957, col: "#f4bf75" },
  "brakeman.ignore": { f: "fi", c: 59862, col: "#be2f31" },
  "brewfile": { f: "fi", c: 127866, col: "#d28445" },
  "browser-sync.cjs": { f: "fi", c: 98, col: "#ac4142" },
  "browser-sync.js": { f: "fi", c: 98, col: "#ac4142" },
  "browser-sync.json": { f: "fi", c: 98, col: "#ac4142" },
  "browser-sync.mjs": { f: "fi", c: 98, col: "#ac4142" },
  "browserslist": { f: "fi", c: 60032, col: "#d28445" },
  "brunch-config.cjs": { f: "fi", c: 59975, col: "#90a959" },
  "brunch-config.coffee": { f: "fi", c: 59975, col: "#90a959" },
  "brunch-config.js": { f: "fi", c: 59975, col: "#90a959" },
  "brunch-config.mjs": { f: "fi", c: 59975, col: "#90a959" },
  "brunch-config.ts": { f: "fi", c: 59975, col: "#90a959" },
  "bs-config.cjs": { f: "fi", c: 98, col: "#ac4142" },
  "bs-config.js": { f: "fi", c: 98, col: "#ac4142" },
  "bs-config.json": { f: "fi", c: 98, col: "#ac4142" },
  "bs-config.mjs": { f: "fi", c: 98, col: "#ac4142" },
  "bsdmakefile": { f: "oc", c: 61558, col: "#ac4142" },
  "buck": { f: "fi", c: 59974, col: "#46788d" },
  "bug-report": { f: "oc", c: 61457, col: "#ac4142" },
  "bugs": { f: "oc", c: 61447, col: "#46788d" },
  "build": { f: "fi", c: 60114, col: "#90a959" },
  "build.bazel": { f: "fi", c: 60114, col: "#90a959" },
  "buildfile": { f: "oc", c: 61511, col: "#ac4142" },
  "buildfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "buildozer.spec": { f: "fi", c: 61564, col: "#46788d" },
  "bundled_node_version": { f: "dv", c: 58904, col: "#66783e" },
  "cabal-ghcjs.project": { f: "fi", c: 59842, col: "#f4bf75" },
  "cabal.config": { f: "fi", c: 59842, col: "#aa759f" },
  "cabal.project": { f: "fi", c: 59842, col: "#aa759f" },
  "caddyfile": { f: "fi", c: 128274, col: "#46788d" },
  "cakefile": { f: "fi", c: 59684, col: "#ac4142" },
  "capfile": { f: "oc", c: 61511, col: "#ac4142" },
  "capfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "cartfile": { f: "fi", c: 60056, col: "#cc00a3" },
  "casefolding.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "cask": { f: "fi", c: 59686, col: "#46788d" },
  "chai.coffee": { f: "fi", c: 99, col: "#ac4142" },
  "chai.es": { f: "fi", c: 99, col: "#ac4142" },
  "chai.es6": { f: "fi", c: 99, col: "#ac4142" },
  "chai.js": { f: "fi", c: 99, col: "#ac4142" },
  "chai.jsx": { f: "fi", c: 99, col: "#ac4142" },
  "chai.ts": { f: "fi", c: 99, col: "#ac4142" },
  "chai.tsx": { f: "fi", c: 99, col: "#ac4142" },
  "change-log": { f: "oc", c: 61447, col: "#46788d" },
  "change_log": { f: "oc", c: 61447, col: "#46788d" },
  "changelog": { f: "oc", c: 61447, col: "#46788d" },
  "changes": { f: "oc", c: 61447, col: "#46788d" },
  "chart.bundle.cjs": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.bundle.js": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.bundle.min.cjs": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.bundle.min.js": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.bundle.min.mjs": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.bundle.mjs": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.cjs": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.js": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.min.cjs": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.min.js": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.min.mjs": { f: "fi", c: 59915, col: "#cc00a3" },
  "chart.mjs": { f: "fi", c: 59915, col: "#cc00a3" },
  "checksum": { f: "fi", c: 61461, col: "#90a959" },
  "checksums": { f: "fi", c: 61461, col: "#90a959" },
  "chefignore": { f: "fi", c: 59970, col: "#d28445" },
  "chem.macros": { f: "fi", c: 59702, col: "#66783e" },
  "chocolatey.ps1": { f: "fi", c: 127851, col: "#6a9fb5" },
  "circle.yml": { f: "fi", c: 59922, col: "#90a959" },
  "citation": { f: "oc", c: 61447, col: "#6a9fb5" },
  "citation.cff": { f: "oc", c: 61447, col: "#6a9fb5" },
  "citations": { f: "oc", c: 61447, col: "#6a9fb5" },
  "cjkradicals.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "cksum": { f: "fi", c: 61461, col: "#90a959" },
  "cksums": { f: "fi", c: 61461, col: "#90a959" },
  "click.me": { f: "oc", c: 61447, col: "#6a9fb5" },
  "click.me.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "click.me.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "cmakelists.txt": { f: "fi", c: 59711, col: "#ac4142" },
  "cname": { f: "fa", c: 61612, col: "#46788d" },
  "codecov.yaml": { f: "fi", c: 9730, col: "#cc00a3" },
  "codecov.yml": { f: "fi", c: 9730, col: "#cc00a3" },
  "codegen.json": { f: "fi", c: 60334, col: "#cc00a3" },
  "codegen.yaml": { f: "fi", c: 60334, col: "#cc00a3" },
  "codegen.yml": { f: "fi", c: 60334, col: "#cc00a3" },
  "codemeta.json": { f: "fi", c: 60303, col: "#7f7f7f" },
  "codemeta.jsonld": { f: "fi", c: 60303, col: "#7f7f7f" },
  "codeowners": { f: "fa", c: 61946, col: "#ac4142" },
  "codeship--.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship--.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-..yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-..yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-0.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-0.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-1.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-1.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-2.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-2.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-3.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-3.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-4.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-4.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-5.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-5.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-6.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-6.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-7.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-7.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-8.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-8.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-9.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-9.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-_.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-_.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-a.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-a.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-b.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-b.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-c.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-c.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-d.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-d.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-e.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-e.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-f.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-f.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-g.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-g.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-h.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-h.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-i.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-i.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-j.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-j.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-k.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-k.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-l.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-l.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-m.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-m.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-n.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-n.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-o.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-o.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-p.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-p.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-q.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-q.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-r.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-r.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-s.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-s.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-t.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-t.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-u.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-u.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-v.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-v.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-w.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-w.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-x.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-x.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-y.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-y.yml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-z.yaml": { f: "fi", c: 60010, col: "#46788d" },
  "codeship-z.yml": { f: "fi", c: 60010, col: "#46788d" },
  "coffeelint.json": { f: "fi", c: 60184, col: "#8f5536" },
  "commit_editmsg": { f: "oc", c: 61471, col: "#ac4142" },
  "commitlint.config.js": { f: "fi", c: 127377, col: "#6a9fb5" },
  "compass.scss": { f: "dv", c: 58977, col: "#ac4142" },
  "compile": { f: "fi", c: 61640, col: "#ac4142" },
  "composer.json": { f: "fi", c: 59011, col: "#f4bf75" },
  "composer.lock": { f: "fi", c: 59011, col: "#f4bf75" },
  "composer.phar": { f: "fi", c: 59011, col: "#46788d" },
  "compositionexclusions.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "conan.conf": { f: "fi", c: 60113, col: "#6a9fb5" },
  "conanfile.py": { f: "fi", c: 60113, col: "#6a9fb5" },
  "conanfile.txt": { f: "fi", c: 60113, col: "#6a9fb5" },
  "condarc": { f: "fi", c: 60220, col: "#90a959" },
  "config": { f: "fi", c: 61640, col: "#825078" },
  "config.codekit": { f: "fi", c: 59969, col: "#888888" },
  "config.guess": { f: "fi", c: 61640, col: "#ac4142" },
  "config.rpath": { f: "fi", c: 61640, col: "#ac4142" },
  "config.status": { f: "fi", c: 61640, col: "#ac4142" },
  "config.sub": { f: "fi", c: 61640, col: "#ac4142" },
  "configure": { f: "fi", c: 61640, col: "#ac4142" },
  "configure.ac": { f: "oc", c: 61535, col: "#ac4142" },
  "contrib.mak": { f: "oc", c: 61558, col: "#be2f31" },
  "contrib.make": { f: "oc", c: 61558, col: "#be2f31" },
  "contribute": { f: "oc", c: 61447, col: "#46788d" },
  "contributing": { f: "oc", c: 61447, col: "#46788d" },
  "contributors": { f: "oc", c: 61447, col: "#46788d" },
  "control": { f: "mf", c: 61713, col: "#4d9085" },
  "copying": { f: "oc", c: 61447, col: "#46788d" },
  "copying.regex": { f: "oc", c: 61447, col: "#46788d" },
  "copyright": { f: "oc", c: 61447, col: "#46788d" },
  "copyright.regex": { f: "oc", c: 61447, col: "#46788d" },
  "cordova-0.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-0.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-0.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-1.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-1.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-1.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-2.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-2.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-2.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-3.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-3.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-3.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-4.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-4.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-4.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-5.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-5.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-5.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-6.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-6.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-6.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-7.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-7.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-7.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-8.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-8.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-8.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-9.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-9.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova-9.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova.cjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova.js": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cordova.mjs": { f: "fi", c: 59921, col: "#9dc0ce" },
  "cpanfile": { f: "fi", c: 60039, col: "#46788d" },
  "crc32sum": { f: "fi", c: 61461, col: "#90a959" },
  "crc32sums": { f: "fi", c: 61461, col: "#90a959" },
  "crcsum": { f: "fi", c: 61461, col: "#90a959" },
  "crcsums": { f: "fi", c: 61461, col: "#90a959" },
  "crowdin.yaml": { f: "fi", c: 60115, col: "#90a959" },
  "crowdin.yml": { f: "fi", c: 60115, col: "#90a959" },
  "cshrc": { f: "fi", c: 61640, col: "#d28445" },
  "cstr.54": { f: "fi", c: 59702, col: "#66783e" },
  "curlrc": { f: "fi", c: 47, col: "#46788d" },
  "custom.bootstrap.cjs": { f: "dv", c: 58951, col: "#90a959" },
  "custom.bootstrap.css": { f: "dv", c: 58951, col: "#6a9fb5" },
  "custom.bootstrap.js": { f: "dv", c: 58951, col: "#f4bf75" },
  "custom.bootstrap.less": { f: "dv", c: 58951, col: "#46788d" },
  "custom.bootstrap.mjs": { f: "dv", c: 58951, col: "#6a9fb5" },
  "custom.bootstrap.scss": { f: "dv", c: 58951, col: "#ff4ddb" },
  "custom.bootstrap.styl": { f: "dv", c: 58951, col: "#90a959" },
  "cz.json": { f: "fi", c: 60339, col: "#825078" },
  "cz.toml": { f: "fi", c: 60339, col: "#825078" },
  "cz.yaml": { f: "fi", c: 60339, col: "#825078" },
  "cz.yml": { f: "fi", c: 60339, col: "#825078" },
  "d3.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v0.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v0.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v0.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v1.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v1.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v1.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v2.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v2.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v2.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v3.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v3.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v3.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v4.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v4.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v4.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v5.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v5.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v5.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v6.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v6.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v6.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v7.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v7.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v7.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v8.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v8.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v8.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v9.cjs": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v9.js": { f: "fi", c: 59920, col: "#d28445" },
  "d3.v9.mjs": { f: "fi", c: 59920, col: "#d28445" },
  "d8": { f: "fi", c: 59935, col: "#6a9fb5" },
  "dangerfile": { f: "oc", c: 61511, col: "#ac4142" },
  "dangerfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "dcrc": { f: "fa", c: 61932, col: "#6a9fb5" },
  "delete.me": { f: "oc", c: 61447, col: "#6a9fb5" },
  "delete.me.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "delete.me.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "deliverfile": { f: "oc", c: 61511, col: "#ac4142" },
  "deliverfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "deno.json": { f: "fi", c: 60143, col: "#7f7f7f" },
  "deno.jsonc": { f: "fi", c: 60143, col: "#7f7f7f" },
  "depcomp": { f: "fi", c: 61640, col: "#ac4142" },
  "dependabot.yaml": { f: "fi", c: 60222, col: "#6a9fb5" },
  "dependabot.yml": { f: "fi", c: 60222, col: "#6a9fb5" },
  "deploy.prototxt": { f: "fi", c: 60086, col: "#aa759f" },
  "deps": { f: "oc", c: 61558, col: "#46788d" },
  "derivedage.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedbidiclass.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedbinaryproperties.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedcombiningclass.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedcoreproperties.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "deriveddecompositiontype.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedeastasianwidth.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedgeneralcategory.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedjoininggroup.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedjoiningtype.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedlinebreak.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivedname.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivednormalizationprops.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivednumerictype.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "derivednumericvalues.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "dev-requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "dev-requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "dev_requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "dev_requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "devcontainer.json": { f: "fi", c: 60291, col: "#6a9fb5" },
  "dir_colors": { f: "fi", c: 61640, col: "#90a959" },
  "dircolors": { f: "fi", c: 61640, col: "#90a959" },
  "doc-requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "doc-requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "doc_requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "doc_requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "docker-sync.yml": { f: "fi", c: 61702, col: "#a35f27" },
  "docs-requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "docs-requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "docs_requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "docs_requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "docz.cjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.config.cjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.config.js": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.config.json": { f: "fi", c: 60193, col: "#d28445" },
  "docz.config.mjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.js": { f: "fi", c: 60193, col: "#f4bf75" },
  "docz.json": { f: "fi", c: 60193, col: "#d28445" },
  "docz.mjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.cjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.config.cjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.config.js": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.config.json": { f: "fi", c: 60193, col: "#d28445" },
  "doczrc.config.mjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.js": { f: "fi", c: 60193, col: "#f4bf75" },
  "doczrc.json": { f: "fi", c: 60193, col: "#d28445" },
  "doczrc.mjs": { f: "fi", c: 60193, col: "#f4bf75" },
  "dojo.cjs": { f: "dv", c: 58908, col: "#c97071" },
  "dojo.js": { f: "dv", c: 58908, col: "#c97071" },
  "dojo.mjs": { f: "dv", c: 58908, col: "#c97071" },
  "dosbox.conf": { f: "fi", c: 60146, col: "#d28445" },
  "dosbox_.conf": { f: "fi", c: 60146, col: "#d28445" },
  "dosbox_pref": { f: "fi", c: 60146, col: "#d28445" },
  "dosboxpref": { f: "fi", c: 60146, col: "#d28445" },
  "doxyfile": { f: "fi", c: 59688, col: "#6a9fb5" },
  "dragula.cjs": { f: "fi", c: 128076, col: "#825078" },
  "dragula.css": { f: "fi", c: 128076, col: "#825078" },
  "dragula.js": { f: "fi", c: 128076, col: "#825078" },
  "dragula.min.cjs": { f: "fi", c: 128076, col: "#825078" },
  "dragula.min.css": { f: "fi", c: 128076, col: "#825078" },
  "dragula.min.js": { f: "fi", c: 128076, col: "#825078" },
  "dragula.min.mjs": { f: "fi", c: 128076, col: "#825078" },
  "dragula.mjs": { f: "fi", c: 128076, col: "#825078" },
  "dsc": { f: "mf", c: 61713, col: "#4d9085" },
  "dub.json": { f: "fi", c: 60322, col: "#ac4142" },
  "dub.sdl": { f: "fi", c: 60322, col: "#ac4142" },
  "dub.selections.json": { f: "fi", c: 60322, col: "#ac4142" },
  "dub.selections.sdl": { f: "fi", c: 60322, col: "#ac4142" },
  "eastasianwidth.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "eign": { f: "oc", c: 61590, col: "#be2f31" },
  "el": { f: "fi", c: 59686, col: "#aa759f" },
  "elc": { f: "fi", c: 59686, col: "#825078" },
  "eld": { f: "fi", c: 59686, col: "#825078" },
  "emacs": { f: "fi", c: 59686, col: "#aa759f" },
  "emacs.desktop": { f: "fi", c: 59686, col: "#aa759f" },
  "emakefile": { f: "dv", c: 59057, col: "#66783e" },
  "emojisources.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "encodings.dir": { f: "oc", c: 61590, col: "#d28445" },
  "eqnrc": { f: "fi", c: 59702, col: "#66783e" },
  "eqnrc-end": { f: "fi", c: 59702, col: "#66783e" },
  "equivalentunifiedideograph.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "esdoc.cjs": { f: "fi", c: 59996, col: "#ac4142" },
  "esdoc.js": { f: "fi", c: 59996, col: "#ac4142" },
  "esdoc.json": { f: "fi", c: 59996, col: "#ac4142" },
  "esdoc.mjs": { f: "fi", c: 59996, col: "#ac4142" },
  "eshost-config.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "eshost.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "eth.p": { f: "fi", c: 59702, col: "#66783e" },
  "exrc": { f: "dv", c: 59077, col: "#90a959" },
  "fabfile.py": { f: "fi", c: 59723, col: "#6a9fb5" },
  "fabric.mod.json": { f: "fi", c: 128220, col: "#d28445" },
  "fakefile": { f: "fi", c: 59755, col: "#90a959" },
  "faq": { f: "oc", c: 61447, col: "#46788d" },
  "fastfile": { f: "oc", c: 61511, col: "#ac4142" },
  "fastfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "fc-list": { f: "oc", c: 61590, col: "#d28445" },
  "fdl": { f: "oc", c: 61457, col: "#ac4142" },
  "figmagic": { f: "oc", c: 61590, col: "#aa759f" },
  "firebase.json": { f: "fi", c: 60031, col: "#f4bf75" },
  "firestore.indexes.json": { f: "fi", c: 60031, col: "#f4bf75" },
  "firestore.rule": { f: "fi", c: 60031, col: "#d28445" },
  "firestore.rules": { f: "fi", c: 60031, col: "#d28445" },
  "fixes": { f: "oc", c: 61447, col: "#46788d" },
  "flask-.py": { f: "fi", c: 128772, col: "#46788d" },
  "flask..py": { f: "fi", c: 128772, col: "#46788d" },
  "flask_.py": { f: "fi", c: 128772, col: "#46788d" },
  "flowers": { f: "oc", c: 61590, col: "#90a959" },
  "fontinfo": { f: "fi", c: 59733, col: "#6a9fb5" },
  "fontmap": { f: "fi", c: 59733, col: "#be2f31" },
  "fontmap.gs": { f: "fi", c: 59733, col: "#be2f31" },
  "fonts.alias": { f: "oc", c: 61590, col: "#ac4142" },
  "fonts.dir": { f: "oc", c: 61590, col: "#ac4142" },
  "fonts.scale": { f: "oc", c: 61590, col: "#ac4142" },
  "for-release": { f: "oc", c: 61457, col: "#ac4142" },
  "forge.config.js": { f: "fi", c: 59943, col: "#4d9085" },
  "fp-info-cache": { f: "fi", c: 59980, col: "#8f5536" },
  "fp-lib-table": { f: "fi", c: 59980, col: "#8f5536" },
  "fstab": { f: "oc", c: 61590, col: "#8f5536" },
  "fuelux.cjs": { f: "fi", c: 59913, col: "#d28445" },
  "fuelux.css": { f: "fi", c: 59913, col: "#d28445" },
  "fuelux.js": { f: "fi", c: 59913, col: "#d28445" },
  "fuelux.min.cjs": { f: "fi", c: 59913, col: "#d28445" },
  "fuelux.min.css": { f: "fi", c: 59913, col: "#d28445" },
  "fuelux.min.js": { f: "fi", c: 59913, col: "#d28445" },
  "fuelux.min.mjs": { f: "fi", c: 59913, col: "#d28445" },
  "fuelux.mjs": { f: "fi", c: 59913, col: "#d28445" },
  "fuse.cjs": { f: "fi", c: 60119, col: "#6a9fb5" },
  "fuse.js": { f: "fi", c: 60119, col: "#6a9fb5" },
  "fuse.mjs": { f: "fi", c: 60119, col: "#6a9fb5" },
  "galaxy.ini": { f: "fi", c: 60276, col: "#7f7f7f" },
  "gatsby- .js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby- .ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-!.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-!.ts": { f: "fi", c: 9404, col: "#825078" },
  'gatsby-".js': { f: "fi", c: 9404, col: "#825078" },
  'gatsby-".ts': { f: "fi", c: 9404, col: "#825078" },
  "gatsby-#.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-#.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-$.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-$.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-%.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-%.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-&.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-&.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-'.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-'.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-(.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-(.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-).js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-).ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-*.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-*.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-+.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-+.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-,.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-,.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby--.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby--.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-..js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-..ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-/.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-/.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-0.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-0.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-1.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-1.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-2.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-2.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-3.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-3.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-4.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-4.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-5.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-5.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-6.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-6.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-7.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-7.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-8.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-8.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-9.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-9.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-:.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-:.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-;.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-;.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-<.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-<.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-=.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-=.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby->.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby->.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-?.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-?.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-@.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-@.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-[.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-[.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-\\.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-\\.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-].js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-].ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-^.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-^.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-_.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-_.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-`.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-`.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-a.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-a.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-b.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-b.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-c.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-c.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-d.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-d.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-e.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-e.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-f.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-f.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-g.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-g.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-h.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-h.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-i.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-i.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-j.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-j.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-k.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-k.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-l.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-l.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-m.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-m.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-n.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-n.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-o.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-o.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-p.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-p.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-q.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-q.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-r.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-r.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-s.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-s.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-t.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-t.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-u.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-u.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-v.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-v.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-w.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-w.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-x.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-x.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-y.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-y.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-z.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-z.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-{.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-{.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-|.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-|.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-}.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-}.ts": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-~.js": { f: "fi", c: 9404, col: "#825078" },
  "gatsby-~.ts": { f: "fi", c: 9404, col: "#825078" },
  "gemfile": { f: "fi", c: 59973, col: "#6a9fb5" },
  "gemfile.lock": { f: "fi", c: 59973, col: "#6a9fb5" },
  "gemrc": { f: "oc", c: 61511, col: "#ac4142" },
  "git-credential-osxkeychain": { f: "oc", c: 61513, col: "#90a959" },
  "gitignore": { f: "dv", c: 58882, col: "#ac4142" },
  "gitignore-global": { f: "dv", c: 58882, col: "#ac4142" },
  "gitignore_global": { f: "dv", c: 58882, col: "#ac4142" },
  "gitpod.yaml": { f: "fi", c: 120230, col: "#6a9fb5" },
  "gitpod.yml": { f: "fi", c: 120230, col: "#6a9fb5" },
  "glide.yaml": { f: "fi", c: 60107, col: "#e1ad83" },
  "glide.yml": { f: "fi", c: 60107, col: "#e1ad83" },
  "gnumakefile": { f: "oc", c: 61558, col: "#90a959" },
  "gnuplot_history": { f: "fi", c: 128200, col: "#ac4142" },
  "gnuplotrc": { f: "fi", c: 128200, col: "#ac4142" },
  "go.mod": { f: "fi", c: 60178, col: "#46788d" },
  "go.sum": { f: "fi", c: 60178, col: "#90a959" },
  "grap.defines": { f: "fi", c: 59702, col: "#66783e" },
  "grap.tex.defines": { f: "fi", c: 59702, col: "#66783e" },
  "graphemebreakproperty.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "graphemebreaktest.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "graphql.config.js": { f: "fi", c: 59772, col: "#ff00cc" },
  "greenkeeper.json": { f: "fi", c: 60172, col: "#90a959" },
  "gruntfile.babel.cjs": { f: "fi", c: 58897, col: "#f4bf75" },
  "gruntfile.babel.coffee": { f: "fi", c: 58897, col: "#8f5536" },
  "gruntfile.babel.js": { f: "fi", c: 58897, col: "#f4bf75" },
  "gruntfile.babel.jsx": { f: "fi", c: 58897, col: "#f4bf75" },
  "gruntfile.babel.litcoffee": { f: "fi", c: 58897, col: "#8f5536" },
  "gruntfile.babel.mjs": { f: "fi", c: 58897, col: "#f4bf75" },
  "gruntfile.cjs": { f: "fi", c: 58897, col: "#f4bf75" },
  "gruntfile.coffee": { f: "fi", c: 58897, col: "#8f5536" },
  "gruntfile.js": { f: "fi", c: 58897, col: "#f4bf75" },
  "gruntfile.jsx": { f: "fi", c: 58897, col: "#f4bf75" },
  "gruntfile.litcoffee": { f: "fi", c: 58897, col: "#8f5536" },
  "gruntfile.mjs": { f: "fi", c: 58897, col: "#f4bf75" },
  "gruntfile.ts": { f: "fi", c: 58897, col: "#6a9fb5" },
  "gruntfile.tsx": { f: "fi", c: 58897, col: "#6a9fb5" },
  "guardfile": { f: "oc", c: 61511, col: "#ac4142" },
  "guardfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "gulpfile.babel.cjs": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.babel.coffee": { f: "fi", c: 58896, col: "#8f5536" },
  "gulpfile.babel.js": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.babel.jsx": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.babel.litcoffee": { f: "fi", c: 58896, col: "#8f5536" },
  "gulpfile.babel.mjs": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.cjs": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.coffee": { f: "fi", c: 58896, col: "#8f5536" },
  "gulpfile.esm.cjs": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.esm.coffee": { f: "fi", c: 58896, col: "#8f5536" },
  "gulpfile.esm.js": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.esm.jsx": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.esm.litcoffee": { f: "fi", c: 58896, col: "#8f5536" },
  "gulpfile.esm.mjs": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.js": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.jsx": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.litcoffee": { f: "fi", c: 58896, col: "#8f5536" },
  "gulpfile.mjs": { f: "fi", c: 58896, col: "#ac4142" },
  "gulpfile.ts": { f: "fi", c: 58896, col: "#6a9fb5" },
  "gulpfile.tsx": { f: "fi", c: 58896, col: "#6a9fb5" },
  "gviminfo": { f: "dv", c: 59077, col: "#66783e" },
  "gvimrc": { f: "dv", c: 59077, col: "#66783e" },
  "hacking": { f: "oc", c: 61447, col: "#46788d" },
  "hangulsyllabletype.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "haskellconfig.json": { f: "fi", c: 60180, col: "#aa759f" },
  "hie.yaml": { f: "fi", c: 60331, col: "#825078" },
  "hie.yml": { f: "fi", c: 60331, col: "#825078" },
  "history": { f: "oc", c: 61447, col: "#46788d" },
  "hosts": { f: "oc", c: 61590, col: "#75b5aa" },
  "httpd.conf": { f: "mf", c: 61698, col: "#ac4142" },
  "hyphen.cs": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphen.den": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphen.det": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphen.fr": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphen.sv": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphen.us": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphenex.cs": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphenex.den": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphenex.det": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphenex.fr": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphenex.sv": { f: "fi", c: 58880, col: "#ac4142" },
  "hyphenex.us": { f: "fi", c: 58880, col: "#ac4142" },
  "icomoon.json": { f: "fi", c: 60138, col: "#aa759f" },
  "icon\r": { f: "fi", c: 59881, col: "#6a9fb5" },
  "indep_tr": { f: "fi", c: 59702, col: "#66783e" },
  "index.bt": { f: "oc", c: 61590, col: "#ac4142" },
  "index.db": { f: "oc", c: 61590, col: "#ac4142" },
  "index.dir": { f: "oc", c: 61590, col: "#ac4142" },
  "index.pag": { f: "oc", c: 61590, col: "#ac4142" },
  "index.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "indicpositionalcategory.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "indicsyllabiccategory.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "init_net.pb": { f: "fi", c: 60086, col: "#46788d" },
  "install": { f: "oc", c: 61447, col: "#46788d" },
  "install-sh": { f: "fi", c: 61640, col: "#825078" },
  "installscript.qs": { f: "fi", c: 60160, col: "#f4bf75" },
  "ionic.config.json": { f: "fi", c: 61771, col: "#6a9fb5" },
  "ionic.project": { f: "fi", c: 61771, col: "#6a9fb5" },
  "irbrc": { f: "oc", c: 61511, col: "#ac4142" },
  "jakefile": { f: "fi", c: 59720, col: "#8f5536" },
  "jamo.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "jarfile": { f: "oc", c: 61511, col: "#ac4142" },
  "jarfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "jasmine.-.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.-.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.-.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.-.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.-.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.0.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.0.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.0.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.0.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.0.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.1.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.1.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.1.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.1.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.1.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.2.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.2.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.2.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.2.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.2.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.3.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.3.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.3.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.3.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.3.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.4.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.4.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.4.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.4.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.4.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.5.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.5.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.5.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.5.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.5.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.6.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.6.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.6.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.6.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.6.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.7.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.7.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.7.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.7.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.7.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.8.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.8.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.8.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.8.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.8.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.9.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.9.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.9.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.9.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.9.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine._.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine._.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine._.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine._.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine._.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.a.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.a.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.a.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.a.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.a.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.b.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.b.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.b.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.b.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.b.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.c.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.c.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.c.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.c.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.c.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.d.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.d.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.d.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.d.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.d.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.e.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.e.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.e.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.e.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.e.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.f.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.f.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.f.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.f.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.f.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.g.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.g.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.g.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.g.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.g.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.h.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.h.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.h.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.h.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.h.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.i.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.i.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.i.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.i.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.i.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.j.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.j.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.j.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.j.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.j.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.json": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.k.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.k.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.k.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.k.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.k.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.l.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.l.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.l.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.l.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.l.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.m.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.m.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.m.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.m.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.m.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.n.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.n.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.n.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.n.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.n.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.o.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.o.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.o.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.o.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.o.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.p.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.p.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.p.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.p.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.p.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.q.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.q.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.q.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.q.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.q.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.r.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.r.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.r.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.r.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.r.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.s.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.s.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.s.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.s.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.s.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.t.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.t.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.t.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.t.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.t.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.u.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.u.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.u.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.u.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.u.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.v.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.v.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.v.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.v.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.v.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.w.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.w.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.w.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.w.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.w.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.x.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.x.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.x.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.x.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.x.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.y.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.y.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.y.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.y.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.y.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.z.cjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.z.coffee": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.z.js": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.z.mjs": { f: "fi", c: 59962, col: "#aa759f" },
  "jasmine.z.ts": { f: "fi", c: 59962, col: "#aa759f" },
  "jenkinsfile": { f: "fi", c: 58983, col: "#ac4142" },
  "jest.babel.cjs": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.babel.js": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.babel.json": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.babel.jsx": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.babel.mjs": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.babel.ts": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.babel.tsx": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.cjs": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.babel.cjs": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.babel.js": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.babel.json": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.babel.jsx": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.babel.mjs": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.babel.ts": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.babel.tsx": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.cjs": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.js": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.json": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.jsx": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.mjs": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.ts": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.config.tsx": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.js": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.json": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.jsx": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.mjs": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.ts": { f: "fi", c: 59961, col: "#ac4142" },
  "jest.tsx": { f: "fi", c: 59961, col: "#ac4142" },
  "jquery.coffee": { f: "dv", c: 58960, col: "#46788d" },
  "jquery.es": { f: "dv", c: 58960, col: "#46788d" },
  "jquery.es6": { f: "dv", c: 58960, col: "#46788d" },
  "jquery.js": { f: "dv", c: 58960, col: "#46788d" },
  "jquery.jsx": { f: "dv", c: 58960, col: "#46788d" },
  "jquery.map": { f: "dv", c: 58960, col: "#46788d" },
  "jquery.ts": { f: "dv", c: 58960, col: "#46788d" },
  "jquery.tsx": { f: "dv", c: 58960, col: "#46788d" },
  "jsconfig. .json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.!.json": { f: "fi", c: 60186, col: "#f4bf75" },
  'jsconfig.".json': { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.#.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.$.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.%.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.&.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.'.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.(.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.).json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.*.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.+.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.,.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.-.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig...json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig./.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.0.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.1.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.2.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.3.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.4.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.5.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.6.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.7.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.8.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.9.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.:.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.;.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.<.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.=.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.>.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.?.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.@.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.[.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.\\.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.].json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.^.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig._.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.`.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.a.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.b.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.c.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.d.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.e.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.f.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.g.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.h.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.i.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.j.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.k.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.l.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.m.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.n.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.o.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.p.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.q.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.r.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.s.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.t.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.u.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.v.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.w.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.x.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.y.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.z.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.{.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.|.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.}.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsconfig.~.json": { f: "fi", c: 60186, col: "#f4bf75" },
  "jsxconfig.json": { f: "fi", c: 60182, col: "#6a9fb5" },
  "justfile": { f: "oc", c: 61558, col: "#75b5aa" },
  "karma.conf.cjs": { f: "fi", c: 59853, col: "#75b5aa" },
  "karma.conf.coffee": { f: "fi", c: 59853, col: "#8f5536" },
  "karma.conf.js": { f: "fi", c: 59853, col: "#75b5aa" },
  "karma.conf.mjs": { f: "fi", c: 59853, col: "#75b5aa" },
  "karma.conf.ts": { f: "fi", c: 59853, col: "#75b5aa" },
  "karma.config.cjs": { f: "fi", c: 59853, col: "#75b5aa" },
  "karma.config.coffee": { f: "fi", c: 59853, col: "#8f5536" },
  "karma.config.js": { f: "fi", c: 59853, col: "#75b5aa" },
  "karma.config.mjs": { f: "fi", c: 59853, col: "#75b5aa" },
  "karma.config.ts": { f: "fi", c: 59853, col: "#75b5aa" },
  "kazelcfg.json": { f: "fi", c: 9096, col: "#6a9fb5" },
  "kbuild": { f: "oc", c: 61558, col: "#6a9fb5" },
  "keep.me": { f: "oc", c: 61447, col: "#6a9fb5" },
  "keep.me.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "keep.me.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "keybase.txt": { f: "fi", c: 60152, col: "#6a9fb5" },
  "kitchen.yaml": { f: "fi", c: 59960, col: "#90a959" },
  "kitchen.yml": { f: "fi", c: 59960, col: "#90a959" },
  "kshrc": { f: "fi", c: 61640, col: "#ee9e2e" },
  "kubernetes.yaml": { f: "fi", c: 9096, col: "#6a9fb5" },
  "kubernetes.yml": { f: "fi", c: 9096, col: "#6a9fb5" },
  "lakefile": { f: "fi", c: 59675, col: "#66783e" },
  "language-subtag-registry": { f: "oc", c: 61590, col: "#46788d" },
  "language-subtag-registry.txt": { f: "oc", c: 61590, col: "#46788d" },
  "last used asset export settings": { f: "fi", c: 59060, col: "#d28445" },
  "ld.script": { f: "fi", c: 61564, col: "#d28445" },
  "lefthook-local.yaml": { f: "fi", c: 60299, col: "#ac4142" },
  "lefthook-local.yml": { f: "fi", c: 60299, col: "#ac4142" },
  "lefthook.yaml": { f: "fi", c: 60299, col: "#ac4142" },
  "lefthook.yml": { f: "fi", c: 60299, col: "#ac4142" },
  "lemonade.scss": { f: "dv", c: 58977, col: "#ac4142" },
  "lerna.json": { f: "fi", c: 59959, col: "#6a9fb5" },
  "lesshst": { f: "oc", c: 61590, col: "#ac4142" },
  "lexer.x": { f: "fi", c: 66031, col: "#75b5aa" },
  "lgtm.yaml": { f: "fi", c: 128053, col: "#825078" },
  "lgtm.yml": { f: "fi", c: 128053, col: "#825078" },
  "libtool": { f: "fi", c: 61640, col: "#ac4142" },
  "licence": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licence.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licence.mysql": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licence.mysql.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licence.mysql.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licence.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licences": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licences.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licences.mysql": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licences.mysql.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licences.mysql.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licences.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "license": { f: "oc", c: 61447, col: "#6a9fb5" },
  "license.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "license.mysql": { f: "oc", c: 61447, col: "#6a9fb5" },
  "license.mysql.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "license.mysql.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "license.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licenses": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licenses.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licenses.mysql": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licenses.mysql.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licenses.mysql.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "licenses.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "lighthouserc.js": { f: "fi", c: 9967, col: "#46788d" },
  "lighthouserc.json": { f: "fi", c: 9967, col: "#46788d" },
  "lighthouserc.yaml": { f: "fi", c: 9967, col: "#46788d" },
  "lighthouserc.yml": { f: "fi", c: 9967, col: "#46788d" },
  "linebreak.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "linebreakproperty.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "linebreaktest.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "localtags": { f: "fi", c: 61461, col: "#75b5aa" },
  "login": { f: "fi", c: 61640, col: "#ac4142" },
  "lsd.p": { f: "fi", c: 59702, col: "#66783e" },
  "m3makefile": { f: "fi", c: 10104, col: "#ac4142" },
  "m3overrides": { f: "fi", c: 10104, col: "#ac4142" },
  "magic.mgc": { f: "oc", c: 61590, col: "#aa759f" },
  "maintainers": { f: "oc", c: 61447, col: "#46788d" },
  "makefile": { f: "oc", c: 61558, col: "#f4bf75" },
  "makefile.boot": { f: "fi", c: 61699, col: "#90a959" },
  "makefile.sco": { f: "oc", c: 61558, col: "#ac4142" },
  "man-db.conf": { f: "fi", c: 61564, col: "#66783e" },
  "man-db.config": { f: "fi", c: 61564, col: "#66783e" },
  "man.conf": { f: "fi", c: 61564, col: "#66783e" },
  "man.config": { f: "fi", c: 61564, col: "#66783e" },
  "man.template": { f: "fi", c: 59702, col: "#66783e" },
  "man_db.conf": { f: "fi", c: 61564, col: "#66783e" },
  "man_db.config": { f: "fi", c: 61564, col: "#66783e" },
  "mandb.conf": { f: "fi", c: 61564, col: "#66783e" },
  "mandb.config": { f: "fi", c: 61564, col: "#66783e" },
  "manifest": { f: "oc", c: 61447, col: "#46788d" },
  "manifest.in": { f: "fi", c: 60181, col: "#46788d" },
  "manifest.mf": { f: "oc", c: 61590, col: "#8f5536" },
  "manifest.skip": { f: "fi", c: 60039, col: "#8f5536" },
  "manpath": { f: "fi", c: 61564, col: "#66783e" },
  "manpath.conf": { f: "fi", c: 61564, col: "#66783e" },
  "manpath.config": { f: "fi", c: 61564, col: "#66783e" },
  "master.passwd": { f: "oc", c: 61513, col: "#66783e" },
  "materialize.cjs": { f: "dv", c: 59062, col: "#c97071" },
  "materialize.css": { f: "dv", c: 59062, col: "#c97071" },
  "materialize.js": { f: "dv", c: 59062, col: "#c97071" },
  "materialize.min.cjs": { f: "dv", c: 59062, col: "#c97071" },
  "materialize.min.css": { f: "dv", c: 59062, col: "#c97071" },
  "materialize.min.js": { f: "dv", c: 59062, col: "#c97071" },
  "materialize.min.mjs": { f: "dv", c: 59062, col: "#c97071" },
  "materialize.mjs": { f: "dv", c: 59062, col: "#c97071" },
  "mathjax.cjs": { f: "fi", c: 59910, col: "#66783e" },
  "mathjax.js": { f: "fi", c: 59910, col: "#66783e" },
  "mathjax.mjs": { f: "fi", c: 59910, col: "#66783e" },
  "mavenfile": { f: "oc", c: 61511, col: "#ac4142" },
  "mavenfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "mcmod.info": { f: "fi", c: 59868, col: "#66783e" },
  "md5sum": { f: "fi", c: 61461, col: "#90a959" },
  "md5sums": { f: "fi", c: 61461, col: "#90a959" },
  "mdlrc": { f: "fi", c: 61641, col: "#4d9085" },
  "mdlrc.rb": { f: "fi", c: 61641, col: "#ac4142" },
  "mdlrc.style.rb": { f: "fi", c: 61641, col: "#ac4142" },
  "mdoc.template": { f: "fi", c: 59702, col: "#66783e" },
  "merge_head": { f: "oc", c: 61475, col: "#ac4142" },
  "merge_mode": { f: "oc", c: 61475, col: "#ac4142" },
  "merge_msg": { f: "oc", c: 61475, col: "#ac4142" },
  "meson.build": { f: "fi", c: 59988, col: "#90a959" },
  "meson_options.txt": { f: "fi", c: 59988, col: "#90a959" },
  "meta.json": { f: "fi", c: 60039, col: "#f4bf75" },
  "meta.yml": { f: "fi", c: 60039, col: "#ac4142" },
  "metadata.pb": { f: "oc", c: 61590, col: "#ac4142" },
  "mime.types": { f: "oc", c: 61590, col: "#8f5536" },
  "mimeapps.list": { f: "fi", c: 61564, col: "#6a9fb5" },
  "mix.ex": { f: "mf", c: 61715, col: "#c7a4c0" },
  "mix.exs": { f: "mf", c: 61715, col: "#c7a4c0" },
  "mix.lock": { f: "mf", c: 61715, col: "#c7a4c0" },
  "mk.config": { f: "oc", c: 61558, col: "#90a959" },
  "mkdocs.yaml": { f: "fa", c: 61485, col: "#6a9fb5" },
  "mkdocs.yml": { f: "fa", c: 61485, col: "#6a9fb5" },
  "mkfile": { f: "oc", c: 61558, col: "#f4bf75" },
  "mkpeephole": { f: "fi", c: 59935, col: "#6a9fb5" },
  "mkshrc": { f: "fi", c: 61640, col: "#ee9e2e" },
  "mksnapshot": { f: "fi", c: 59935, col: "#6a9fb5" },
  "mmn": { f: "fi", c: 59702, col: "#66783e" },
  "mmt": { f: "fi", c: 59702, col: "#66783e" },
  "mocha.coffee": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.css": { f: "fi", c: 9982, col: "#ac4142" },
  "mocha.es": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.es6": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.js": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.jsx": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.less": { f: "fi", c: 9982, col: "#ac4142" },
  "mocha.min.coffee": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.min.css": { f: "fi", c: 9982, col: "#ac4142" },
  "mocha.min.es": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.min.es6": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.min.js": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.min.jsx": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.min.less": { f: "fi", c: 9982, col: "#ac4142" },
  "mocha.min.scss": { f: "fi", c: 9982, col: "#ac4142" },
  "mocha.min.styl": { f: "fi", c: 9982, col: "#ac4142" },
  "mocha.min.ts": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.min.tsx": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.scss": { f: "fi", c: 9982, col: "#ac4142" },
  "mocha.styl": { f: "fi", c: 9982, col: "#ac4142" },
  "mocha.ts": { f: "fi", c: 9982, col: "#8f5536" },
  "mocha.tsx": { f: "fi", c: 9982, col: "#8f5536" },
  "moleculer.config.cjs": { f: "fi", c: 60174, col: "#6a9fb5" },
  "moleculer.config.js": { f: "fi", c: 60174, col: "#6a9fb5" },
  "moleculer.config.json": { f: "fi", c: 60174, col: "#6a9fb5" },
  "moleculer.config.mjs": { f: "fi", c: 60174, col: "#6a9fb5" },
  "moleculer.config.ts": { f: "fi", c: 60174, col: "#6a9fb5" },
  "moment-with-locales.cjs": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment-with-locales.js": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment-with-locales.min.cjs": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment-with-locales.min.js": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment-with-locales.min.mjs": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment-with-locales.mjs": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment.cjs": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment.js": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment.min.cjs": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment.min.js": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment.min.mjs": { f: "fi", c: 128344, col: "#75b5aa" },
  "moment.mjs": { f: "fi", c: 128344, col: "#75b5aa" },
  "more.stuff": { f: "oc", c: 61447, col: "#46788d" },
  "morphine.p": { f: "fi", c: 59702, col: "#66783e" },
  "namealiases.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "namedsequences.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "namedsequencesprov.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "nameslist.lst": { f: "fi", c: 60270, col: "#ac4142" },
  "nameslist.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "nametable": { f: "oc", c: 61590, col: "#46788d" },
  "nanoc.yaml": { f: "fi", c: 59985, col: "#ac4142" },
  "nanoc.yml": { f: "fi", c: 59985, col: "#ac4142" },
  "nestconfig.json": { f: "fi", c: 60105, col: "#ac4142" },
  "netlify.toml": { f: "fi", c: 60095, col: "#46788d" },
  "news": { f: "oc", c: 61447, col: "#46788d" },
  "news-": { f: "oc", c: 61447, col: "#46788d" },
  "news--": { f: "oc", c: 61447, col: "#46788d" },
  "news-0": { f: "oc", c: 61447, col: "#46788d" },
  "news-1": { f: "oc", c: 61447, col: "#46788d" },
  "news-2": { f: "oc", c: 61447, col: "#46788d" },
  "news-3": { f: "oc", c: 61447, col: "#46788d" },
  "news-4": { f: "oc", c: 61447, col: "#46788d" },
  "news-5": { f: "oc", c: 61447, col: "#46788d" },
  "news-6": { f: "oc", c: 61447, col: "#46788d" },
  "news-7": { f: "oc", c: 61447, col: "#46788d" },
  "news-8": { f: "oc", c: 61447, col: "#46788d" },
  "news-9": { f: "oc", c: 61447, col: "#46788d" },
  "news.-": { f: "oc", c: 61447, col: "#46788d" },
  "news.0": { f: "oc", c: 61447, col: "#46788d" },
  "news.1": { f: "oc", c: 61447, col: "#46788d" },
  "news.2": { f: "oc", c: 61447, col: "#46788d" },
  "news.3": { f: "oc", c: 61447, col: "#46788d" },
  "news.4": { f: "oc", c: 61447, col: "#46788d" },
  "news.5": { f: "oc", c: 61447, col: "#46788d" },
  "news.6": { f: "oc", c: 61447, col: "#46788d" },
  "news.7": { f: "oc", c: 61447, col: "#46788d" },
  "news.8": { f: "oc", c: 61447, col: "#46788d" },
  "news.9": { f: "oc", c: 61447, col: "#46788d" },
  "news0": { f: "oc", c: 61447, col: "#46788d" },
  "news1": { f: "oc", c: 61447, col: "#46788d" },
  "news2": { f: "oc", c: 61447, col: "#46788d" },
  "news3": { f: "oc", c: 61447, col: "#46788d" },
  "news4": { f: "oc", c: 61447, col: "#46788d" },
  "news5": { f: "oc", c: 61447, col: "#46788d" },
  "news6": { f: "oc", c: 61447, col: "#46788d" },
  "news7": { f: "oc", c: 61447, col: "#46788d" },
  "news8": { f: "oc", c: 61447, col: "#46788d" },
  "news9": { f: "oc", c: 61447, col: "#46788d" },
  "news_-": { f: "oc", c: 61447, col: "#46788d" },
  "news_0": { f: "oc", c: 61447, col: "#46788d" },
  "news_1": { f: "oc", c: 61447, col: "#46788d" },
  "news_2": { f: "oc", c: 61447, col: "#46788d" },
  "news_3": { f: "oc", c: 61447, col: "#46788d" },
  "news_4": { f: "oc", c: 61447, col: "#46788d" },
  "news_5": { f: "oc", c: 61447, col: "#46788d" },
  "news_6": { f: "oc", c: 61447, col: "#46788d" },
  "news_7": { f: "oc", c: 61447, col: "#46788d" },
  "news_8": { f: "oc", c: 61447, col: "#46788d" },
  "news_9": { f: "oc", c: 61447, col: "#46788d" },
  "nexrc": { f: "dv", c: 59077, col: "#90a959" },
  "next.config.cjs": { f: "fi", c: 9411, col: "#7f7f7f" },
  "next.config.js": { f: "fi", c: 9411, col: "#7f7f7f" },
  "next.config.mjs": { f: "fi", c: 9411, col: "#7f7f7f" },
  "nextflow.config": { f: "fi", c: 60069, col: "#66783e" },
  "nginx.conf": { f: "fi", c: 988267, col: "#66783e" },
  "nightwatch.conf.cjs": { f: "fi", c: 60168, col: "#7c4426" },
  "nightwatch.conf.js": { f: "fi", c: 60168, col: "#7c4426" },
  "nightwatch.conf.mjs": { f: "fi", c: 60168, col: "#7c4426" },
  "nightwatch.config.cjs": { f: "fi", c: 60168, col: "#7c4426" },
  "nightwatch.config.js": { f: "fi", c: 60168, col: "#7c4426" },
  "nightwatch.config.mjs": { f: "fi", c: 60168, col: "#7c4426" },
  "nodemon.json": { f: "fi", c: 59942, col: "#90a959" },
  "nokogirirc": { f: "fi", c: 37624, col: "#ac4142" },
  "normalizationcorrections.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "normalizationtest.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "normalize.css": { f: "fi", c: 59908, col: "#ac4142" },
  "normalize.less": { f: "fi", c: 59908, col: "#ac4142" },
  "normalize.min.css": { f: "fi", c: 59908, col: "#ac4142" },
  "normalize.min.less": { f: "fi", c: 59908, col: "#ac4142" },
  "normalize.min.scss": { f: "fi", c: 59908, col: "#ac4142" },
  "normalize.min.styl": { f: "fi", c: 59908, col: "#ac4142" },
  "normalize.scss": { f: "fi", c: 59908, col: "#ac4142" },
  "normalize.styl": { f: "fi", c: 59908, col: "#ac4142" },
  "notebook": { f: "fi", c: 59783, col: "#4d9085" },
  "notes": { f: "oc", c: 61447, col: "#46788d" },
  "notice": { f: "oc", c: 61447, col: "#46788d" },
  "now.json": { f: "fi", c: 9650, col: "#7f7f7f" },
  "npm-debug.log": { f: "fi", c: 59676, col: "#ac4142" },
  "npm-shrinkwrap.json": { f: "fi", c: 59676, col: "#ac4142" },
  "npmrc": { f: "fi", c: 59676, col: "#ac4142" },
  "nukefile": { f: "fa", c: 61880, col: "#66783e" },
  "nushusources.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "nuxt.config.js": { f: "fi", c: 60106, col: "#75b5aa" },
  "nuxt.config.ts": { f: "fi", c: 60106, col: "#75b5aa" },
  "nviminfo": { f: "dv", c: 59077, col: "#66783e" },
  "nvimrc": { f: "dv", c: 59077, col: "#66783e" },
  "nx.json": { f: "fi", c: 60316, col: "#46788d" },
  "nyc.config.cjs": { f: "fi", c: 128332, col: "#90a959" },
  "nyc.config.js": { f: "fi", c: 128332, col: "#f4bf75" },
  "nyc.config.mjs": { f: "fi", c: 128332, col: "#6a9fb5" },
  "openapi.json": { f: "fi", c: 59945, col: "#90a959" },
  "openapi.yaml": { f: "fi", c: 59945, col: "#90a959" },
  "openapi.yml": { f: "fi", c: 59945, col: "#90a959" },
  "owners": { f: "fa", c: 61946, col: "#ac4142" },
  "pack.mcmeta": { f: "fi", c: 59868, col: "#66783e" },
  "package-lock.json": { f: "fi", c: 59676, col: "#ac4142" },
  "package.json": { f: "fi", c: 59676, col: "#ac4142" },
  "pacman.conf": { f: "mf", c: 65, col: "#ee9e2e" },
  "paket.dependencies": { f: "oc", c: 61636, col: "#6a9fb5" },
  "paket.local": { f: "oc", c: 61636, col: "#6a9fb5" },
  "paket.lock": { f: "oc", c: 61636, col: "#6a9fb5" },
  "paket.references": { f: "oc", c: 61636, col: "#6a9fb5" },
  "paket.template": { f: "oc", c: 61636, col: "#6a9fb5" },
  "pamac.conf": { f: "mf", c: 65, col: "#fae0bc" },
  "passwd": { f: "oc", c: 61513, col: "#66783e" },
  "patreon.md": { f: "fi", c: 60226, col: "#d28445" },
  "patrons.md": { f: "fi", c: 60226, col: "#d28445" },
  "pcb.0": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.0.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.0.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.1": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.1.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.1.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.2": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.2.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.2.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.3": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.3.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.3.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.4": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.4.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.4.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.5": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.5.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.5.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.6": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.6.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.6.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.7": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.7.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.7.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.8": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.8.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.8.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.9": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.9.backup": { f: "oc", c: 61654, col: "#66783e" },
  "pcb.9.backup~": { f: "oc", c: 61654, col: "#66783e" },
  "perl-config.json": { f: "fi", c: 60185, col: "#6a9fb5" },
  "perl5-config.json": { f: "fi", c: 60185, col: "#6a9fb5" },
  "perl5config.json": { f: "fi", c: 60185, col: "#6a9fb5" },
  "perl6-config.json": { f: "fi", c: 60185, col: "#6a9fb5" },
  "perl6config.json": { f: "fi", c: 60185, col: "#6a9fb5" },
  "perlconfig.json": { f: "fi", c: 60185, col: "#6a9fb5" },
  "pf.os": { f: "fi", c: 61564, col: "#f4bf75" },
  "phoenix.cjs": { f: "fi", c: 59999, col: "#d28445" },
  "phoenix.ex": { f: "fi", c: 59999, col: "#ac4142" },
  "phoenix.js": { f: "fi", c: 59999, col: "#d28445" },
  "phoenix.mjs": { f: "fi", c: 59999, col: "#d28445" },
  "phpunit.xml": { f: "fi", c: 59954, col: "#aa759f" },
  "pipfile": { f: "fi", c: 127873, col: "#46788d" },
  "pipfile.lock": { f: "fi", c: 127873, col: "#46788d" },
  "pkgbuild": { f: "mf", c: 65, col: "#4d9085" },
  "pkginfo": { f: "oc", c: 61590, col: "#6a9fb5" },
  "platformio.ini": { f: "fi", c: 59948, col: "#d28445" },
  "pnpm-lock.yaml": { f: "fi", c: 60294, col: "#d28445" },
  "pnpm-lock.yml": { f: "fi", c: 60294, col: "#d28445" },
  "pnpm-workspace.yaml": { f: "fi", c: 60294, col: "#d28445" },
  "pnpm-workspace.yml": { f: "fi", c: 60294, col: "#d28445" },
  "pnpmfile.js": { f: "fi", c: 60294, col: "#f4bf75" },
  "podfile": { f: "oc", c: 61511, col: "#ac4142" },
  "podfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "poetry.lock": { f: "fi", c: 60181, col: "#46788d" },
  "policyfile": { f: "fi", c: 59970, col: "#d28445" },
  "policyfile.lock": { f: "fi", c: 59970, col: "#d28445" },
  "polymer.json": { f: "fi", c: 59947, col: "#aa759f" },
  "postcss.config.cjs": { f: "fi", c: 59664, col: "#f4bf75" },
  "postcss.config.js": { f: "fi", c: 59664, col: "#f4bf75" },
  "postcss.config.mjs": { f: "fi", c: 59664, col: "#f4bf75" },
  "predict_net.pb": { f: "fi", c: 60086, col: "#46788d" },
  "prettier.config.cjs": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettier.config.js": { f: "fi", c: 60065, col: "#75b5aa" },
  "prettier.config.mjs": { f: "fi", c: 60065, col: "#75b5aa" },
  "problems": { f: "oc", c: 61447, col: "#46788d" },
  "procfile": { f: "dv", c: 59003, col: "#aa759f" },
  "profile": { f: "fi", c: 61640, col: "#ac4142" },
  "project.ede": { f: "fi", c: 59686, col: "#6a9fb5" },
  "project.pros": { f: "fi", c: 60077, col: "#d28445" },
  "projects": { f: "oc", c: 61447, col: "#46788d" },
  "propertyaliases.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "propertyvaluealiases.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "proplist.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "pryrc": { f: "oc", c: 61511, col: "#ac4142" },
  "pubspec.lock": { f: "oc", c: 61636, col: "#6a9fb5" },
  "pubspec.yaml": { f: "oc", c: 61636, col: "#f4bf75" },
  "pubspec.yml": { f: "oc", c: 61636, col: "#f4bf75" },
  "pullapprove.yaml": { f: "fi", c: 10558, col: "#46788d" },
  "pullapprove.yml": { f: "fi", c: 10558, col: "#46788d" },
  "puppetfile": { f: "oc", c: 61511, col: "#ac4142" },
  "puppetfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "py.typed": { f: "mf", c: 61772, col: "#7f7f7f" },
  "pyproject.toml": { f: "fi", c: 60181, col: "#46788d" },
  "pytest.ini": { f: "fi", c: 60326, col: "#6a9fb5" },
  "python-config.json": { f: "fi", c: 60181, col: "#46788d" },
  "pythonconfig.json": { f: "fi", c: 60181, col: "#46788d" },
  "qmake": { f: "oc", c: 61558, col: "#46788d" },
  "quasar.conf.cjs": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.conf.cts": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.conf.js": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.conf.mjs": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.conf.mts": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.conf.ts": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.config.cjs": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.config.cts": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.config.js": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.config.mjs": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.config.mts": { f: "fi", c: 60108, col: "#6a9fb5" },
  "quasar.config.ts": { f: "fi", c: 60108, col: "#6a9fb5" },
  "rails": { f: "oc", c: 61511, col: "#ac4142" },
  "rakefile": { f: "oc", c: 61511, col: "#ac4142" },
  "rakefile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "raphael.cjs": { f: "dv", c: 58975, col: "#d28445" },
  "raphael.js": { f: "dv", c: 58975, col: "#d28445" },
  "raphael.mjs": { f: "dv", c: 58975, col: "#d28445" },
  "react-.cjs": { f: "fi", c: 61696, col: "#46788d" },
  "react-.js": { f: "fi", c: 61696, col: "#46788d" },
  "react-.mjs": { f: "fi", c: 61696, col: "#46788d" },
  "react.cjs": { f: "fi", c: 61696, col: "#46788d" },
  "react.js": { f: "fi", c: 61696, col: "#46788d" },
  "react.mjs": { f: "fi", c: 61696, col: "#46788d" },
  "read.me": { f: "oc", c: 61447, col: "#6a9fb5" },
  "read.me.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "read.me.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "readme.me": { f: "oc", c: 61447, col: "#6a9fb5" },
  "readme.me.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "readme.me.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "readthedocs.yaml": { f: "fi", c: 9112, col: "#7f7f7f" },
  "readthedocs.yml": { f: "fi", c: 9112, col: "#7f7f7f" },
  "rebar.config.lock": { f: "dv", c: 59057, col: "#ac4142" },
  "rebar.lock": { f: "dv", c: 59057, col: "#ac4142" },
  "release-notes": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes--": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-0": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-1": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-2": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-3": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-4": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-5": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-6": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-7": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-8": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes-9": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.-": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.0": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.1": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.2": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.3": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.4": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.5": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.6": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.7": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.8": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes.9": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes0": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes1": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes2": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes3": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes4": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes5": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes6": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes7": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes8": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes9": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_-": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_0": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_1": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_2": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_3": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_4": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_5": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_6": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_7": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_8": { f: "oc", c: 61447, col: "#46788d" },
  "release-notes_9": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes--": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-0": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-1": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-2": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-3": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-4": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-5": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-6": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-7": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-8": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes-9": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.-": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.0": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.1": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.2": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.3": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.4": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.5": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.6": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.7": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.8": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes.9": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes0": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes1": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes2": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes3": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes4": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes5": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes6": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes7": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes8": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes9": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_-": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_0": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_1": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_2": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_3": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_4": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_5": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_6": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_7": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_8": { f: "oc", c: 61447, col: "#46788d" },
  "release.notes_9": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes--": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-0": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-1": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-2": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-3": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-4": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-5": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-6": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-7": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-8": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes-9": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.-": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.0": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.1": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.2": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.3": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.4": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.5": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.6": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.7": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.8": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes.9": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes0": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes1": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes2": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes3": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes4": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes5": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes6": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes7": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes8": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes9": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_-": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_0": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_1": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_2": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_3": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_4": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_5": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_6": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_7": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_8": { f: "oc", c: 61447, col: "#46788d" },
  "release_notes_9": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes--": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-0": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-1": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-2": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-3": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-4": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-5": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-6": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-7": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-8": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes-9": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.-": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.0": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.1": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.2": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.3": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.4": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.5": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.6": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.7": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.8": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes.9": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes0": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes1": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes2": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes3": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes4": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes5": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes6": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes7": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes8": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes9": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_-": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_0": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_1": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_2": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_3": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_4": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_5": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_6": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_7": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_8": { f: "oc", c: 61447, col: "#46788d" },
  "releasenotes_9": { f: "oc", c: 61447, col: "#46788d" },
  "renovate": { f: "fi", c: 60205, col: "#75b5aa" },
  "renovate.json": { f: "fi", c: 60205, col: "#75b5aa" },
  "renovaterc": { f: "fi", c: 60205, col: "#75b5aa" },
  "renovaterc.json": { f: "fi", c: 60205, col: "#75b5aa" },
  "require-min.cjs": { f: "dv", c: 58992, col: "#6a9fb5" },
  "require-min.js": { f: "dv", c: 58992, col: "#6a9fb5" },
  "require-min.mjs": { f: "dv", c: 58992, col: "#6a9fb5" },
  "require.cjs": { f: "dv", c: 58992, col: "#6a9fb5" },
  "require.js": { f: "dv", c: 58992, col: "#6a9fb5" },
  "require.min.cjs": { f: "dv", c: 58992, col: "#6a9fb5" },
  "require.min.js": { f: "dv", c: 58992, col: "#6a9fb5" },
  "require.min.mjs": { f: "dv", c: 58992, col: "#6a9fb5" },
  "require.mjs": { f: "dv", c: 58992, col: "#6a9fb5" },
  "requiredev.cjs": { f: "dv", c: 58992, col: "#6a9fb5" },
  "requiredev.js": { f: "dv", c: 58992, col: "#6a9fb5" },
  "requiredev.mjs": { f: "dv", c: 58992, col: "#6a9fb5" },
  "requirements-dev.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-dev.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-doc.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-doc.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-docs.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-docs.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-test.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-test.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-tests.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements-tests.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_dev.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_dev.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_doc.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_doc.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_docs.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_docs.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_test.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_test.txt": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_tests.in": { f: "fi", c: 60052, col: "#46788d" },
  "requirements_tests.txt": { f: "fi", c: 60052, col: "#46788d" },
  "restql.yaml": { f: "fi", c: 60336, col: "#75b5aa" },
  "restql.yml": { f: "fi", c: 60336, col: "#75b5aa" },
  "revision": { f: "oc", c: 61447, col: "#46788d" },
  "rexfile": { f: "fi", c: 59756, col: "#90a959" },
  "rhashrc": { f: "fi", c: 61564, col: "#46788d" },
  "riemann.config": { f: "dv", c: 58984, col: "#8f5536" },
  "rmd160sum": { f: "fi", c: 61461, col: "#90a959" },
  "rmd160sums": { f: "fi", c: 61461, col: "#90a959" },
  "robots.txt": { f: "fi", c: 129302, col: "#4d9085" },
  "root": { f: "fi", c: 59717, col: "#46788d" },
  "rpc": { f: "fi", c: 61564, col: "#90a959" },
  "rsyncd.conf": { f: "fi", c: 60318, col: "#825078" },
  "ruby-gemset": { f: "oc", c: 61511, col: "#ac4142" },
  "ruby-version": { f: "oc", c: 61511, col: "#ac4142" },
  "rubyconfig.json": { f: "fi", c: 60183, col: "#ac4142" },
  "rules": { f: "mf", c: 61713, col: "#75b5aa" },
  "run.n": { f: "fi", c: 59909, col: "#a35f27" },
  "rust-toolchain": { f: "dv", c: 59048, col: "#ac4142" },
  "rustconfig.json": { f: "fi", c: 60179, col: "#8f5536" },
  "s4.errors": { f: "fi", c: 438, col: "#66783e" },
  "sconscript": { f: "mf", c: 61772, col: "#66783e" },
  "sconstruct": { f: "mf", c: 61772, col: "#66783e" },
  "scriptextensions.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "scripts.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "sencha.cjs": { f: "dv", c: 59020, col: "#b2c38b" },
  "sencha.js": { f: "dv", c: 59020, col: "#b2c38b" },
  "sencha.min.cjs": { f: "dv", c: 59020, col: "#b2c38b" },
  "sencha.min.js": { f: "dv", c: 59020, col: "#b2c38b" },
  "sencha.min.mjs": { f: "dv", c: 59020, col: "#b2c38b" },
  "sencha.mjs": { f: "dv", c: 59020, col: "#b2c38b" },
  "sentencebreakproperty.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "sentencebreaktest.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "serverless.yaml": { f: "fi", c: 60088, col: "#ac4142" },
  "serverless.yml": { f: "fi", c: 60088, col: "#ac4142" },
  "settings.bsp": { f: "fi", c: 61564, col: "#90a959" },
  "settings.stylecop": { f: "oc", c: 61535, col: "#90a959" },
  "sha": { f: "fi", c: 61461, col: "#90a959" },
  "sha1sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha1sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha224sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha224sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha256": { f: "fi", c: 61461, col: "#90a959" },
  "sha256sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha256sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha2sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha2sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha384sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha384sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha3sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha3sums": { f: "fi", c: 61461, col: "#90a959" },
  "sha512sum": { f: "fi", c: 61461, col: "#90a959" },
  "sha512sums": { f: "fi", c: 61461, col: "#90a959" },
  "shadow-cljs.edn": { f: "fi", c: 60296, col: "#75b5aa" },
  "shasum": { f: "fi", c: 61461, col: "#90a959" },
  "shasums": { f: "fi", c: 61461, col: "#90a959" },
  "shellcheckrc": { f: "fi", c: 128026, col: "#be7953" },
  "shells": { f: "fi", c: 61564, col: "#90a959" },
  "shipitfile.cjs": { f: "fi", c: 9973, col: "#d28445" },
  "shipitfile.js": { f: "fi", c: 9973, col: "#d28445" },
  "shipitfile.mjs": { f: "fi", c: 9973, col: "#d28445" },
  "shippable.yaml": { f: "fi", c: 59949, col: "#75b5aa" },
  "shippable.yml": { f: "fi", c: 59949, col: "#75b5aa" },
  "slakefile": { f: "fi", c: 59668, col: "#90a959" },
  "snakefile": { f: "mf", c: 61772, col: "#90a959" },
  "snap.svg-min.cjs": { f: "dv", c: 58974, col: "#75b5aa" },
  "snap.svg-min.js": { f: "dv", c: 58974, col: "#75b5aa" },
  "snap.svg-min.mjs": { f: "dv", c: 58974, col: "#75b5aa" },
  "snap.svg.cjs": { f: "dv", c: 58974, col: "#75b5aa" },
  "snap.svg.js": { f: "dv", c: 58974, col: "#75b5aa" },
  "snap.svg.min.cjs": { f: "dv", c: 58974, col: "#75b5aa" },
  "snap.svg.min.js": { f: "dv", c: 58974, col: "#75b5aa" },
  "snap.svg.min.mjs": { f: "dv", c: 58974, col: "#75b5aa" },
  "snap.svg.mjs": { f: "dv", c: 58974, col: "#75b5aa" },
  "snapcraft.yaml": { f: "fi", c: 60169, col: "#4d9085" },
  "snapcraft.yml": { f: "fi", c: 60169, col: "#4d9085" },
  "snapfile": { f: "oc", c: 61511, col: "#ac4142" },
  "snapfile.lock": { f: "oc", c: 61511, col: "#ac4142" },
  "snowpack.config.cjs": { f: "fi", c: 127956, col: "#46788d" },
  "snowpack.config.js": { f: "fi", c: 127956, col: "#46788d" },
  "snowpack.config.json": { f: "fi", c: 127956, col: "#46788d" },
  "snowpack.config.mjs": { f: "fi", c: 127956, col: "#46788d" },
  "snowpack.config.ts": { f: "fi", c: 127956, col: "#46788d" },
  "solver.prototxt": { f: "fi", c: 60086, col: "#aa759f" },
  "spacemacs": { f: "fi", c: 60068, col: "#aa759f" },
  "specialcasing.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "standardizedvariants.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "stdlib.cjs": { f: "fi", c: 60272, col: "#d28445" },
  "stdlib.cjs.gz": { f: "fi", c: 60272, col: "#6a9fb5" },
  "stdlib.js": { f: "fi", c: 60272, col: "#d28445" },
  "stdlib.js.gz": { f: "fi", c: 60272, col: "#6a9fb5" },
  "stdlib.mjs": { f: "fi", c: 60272, col: "#d28445" },
  "stdlib.mjs.gz": { f: "fi", c: 60272, col: "#6a9fb5" },
  "stitches.config.cjs": { f: "fi", c: 60320, col: "#aa759f" },
  "stitches.config.js": { f: "fi", c: 60320, col: "#aa759f" },
  "stitches.config.mjs": { f: "fi", c: 60320, col: "#aa759f" },
  "stitches.config.ts": { f: "fi", c: 60320, col: "#aa759f" },
  "stylelint.config.cjs": { f: "fi", c: 59709, col: "#f4bf75" },
  "stylelint.config.js": { f: "fi", c: 59709, col: "#f4bf75" },
  "stylelint.config.mjs": { f: "fi", c: 59709, col: "#f4bf75" },
  "sudo-lecture": { f: "oc", c: 61447, col: "#46788d" },
  "sudo_lecture": { f: "oc", c: 61447, col: "#46788d" },
  "sum": { f: "fi", c: 61461, col: "#90a959" },
  "sums": { f: "fi", c: 61461, col: "#90a959" },
  "swagger.json": { f: "fi", c: 59945, col: "#90a959" },
  "swagger.yaml": { f: "fi", c: 59945, col: "#90a959" },
  "swagger.yml": { f: "fi", c: 59945, col: "#90a959" },
  "sym-lib-table": { f: "fi", c: 59980, col: "#66783e" },
  "tailwind.cjs": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.coffee": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.config.cjs": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.config.coffee": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.config.js": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.config.mjs": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.config.ts": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.js": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.mjs": { f: "fi", c: 12316, col: "#75b5aa" },
  "tailwind.ts": { f: "fi", c: 12316, col: "#75b5aa" },
  "tangutsources.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "terminal": { f: "fi", c: 61564, col: "#46788d" },
  "terminal saved output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminal saved-output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminal saved_output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminal-saved output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminal-saved-output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminal-saved_output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminal_saved output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminal_saved-output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminal_saved_output": { f: "oc", c: 61457, col: "#8f5536" },
  "terminalrc": { f: "fi", c: 61564, col: "#46788d" },
  "terms": { f: "oc", c: 61447, col: "#46788d" },
  "test-._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "test-.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "test-.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "test-.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "test-.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "test-.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "test-.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "test-.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "test-.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "test-.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "test-.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "test-.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "test-.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "test-.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "test-.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test-.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "test-.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "test-.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "test-.pl": { f: "fi", c: 60005, col: "#6a9fb5" },
  "test-.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "test-.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test-.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test-.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test-.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "test-.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "test-.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "test-.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "test-.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "test-requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "test-requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "test.._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "test..c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "test..cjs": { f: "fi", c: 60004, col: "#90a959" },
  "test..es": { f: "fi", c: 60004, col: "#f4bf75" },
  "test..go": { f: "fi", c: 60175, col: "#75b5aa" },
  "test..hs": { f: "fi", c: 60176, col: "#aa759f" },
  "test..hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "test..js": { f: "fi", c: 60004, col: "#f4bf75" },
  "test..jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "test..jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "test..jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "test..jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test..lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "test..mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "test..pl": { f: "fi", c: 60005, col: "#6a9fb5" },
  "test..rb": { f: "fi", c: 60008, col: "#ac4142" },
  "test..react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test..react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test..react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test..ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "test..sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "test..ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "test..tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "test.me": { f: "oc", c: 61447, col: "#6a9fb5" },
  "test.me.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "test.me.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "test_._js": { f: "fi", c: 60004, col: "#f4bf75" },
  "test_.c2hs": { f: "fi", c: 60176, col: "#aa759f" },
  "test_.cjs": { f: "fi", c: 60004, col: "#90a959" },
  "test_.cjsx": { f: "fi", c: 60002, col: "#8f5536" },
  "test_.coffee": { f: "fi", c: 60002, col: "#8f5536" },
  "test_.es": { f: "fi", c: 60004, col: "#f4bf75" },
  "test_.go": { f: "fi", c: 60175, col: "#75b5aa" },
  "test_.hs": { f: "fi", c: 60176, col: "#aa759f" },
  "test_.hsc": { f: "fi", c: 60176, col: "#aa759f" },
  "test_.iced": { f: "fi", c: 60002, col: "#8f5536" },
  "test_.js": { f: "fi", c: 60004, col: "#f4bf75" },
  "test_.jsb": { f: "fi", c: 60004, col: "#f4bf75" },
  "test_.jsm": { f: "fi", c: 60004, col: "#f4bf75" },
  "test_.jss": { f: "fi", c: 60004, col: "#f4bf75" },
  "test_.jsx": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test_.lhs": { f: "fi", c: 60176, col: "#aa759f" },
  "test_.litcoffee": { f: "fi", c: 60002, col: "#8f5536" },
  "test_.mjs": { f: "fi", c: 60004, col: "#6a9fb5" },
  "test_.pl": { f: "fi", c: 60005, col: "#6a9fb5" },
  "test_.rb": { f: "fi", c: 60008, col: "#ac4142" },
  "test_.react.cjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test_.react.js": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test_.react.mjs": { f: "fi", c: 60007, col: "#6a9fb5" },
  "test_.rs": { f: "fi", c: 60177, col: "#8f5536" },
  "test_.ruby": { f: "fi", c: 60008, col: "#ac4142" },
  "test_.sjs": { f: "fi", c: 60004, col: "#f4bf75" },
  "test_.ts": { f: "fi", c: 60009, col: "#6a9fb5" },
  "test_.tsx": { f: "fi", c: 60009, col: "#9dc0ce" },
  "test_requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "test_requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "tests": { f: "oc", c: 61457, col: "#ac4142" },
  "tests-requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "tests-requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "tests_requirements.in": { f: "fi", c: 60052, col: "#46788d" },
  "tests_requirements.txt": { f: "fi", c: 60052, col: "#46788d" },
  "text.enc": { f: "oc", c: 61487, col: "#66783e" },
  "thanks": { f: "oc", c: 61447, col: "#46788d" },
  "thorfile": { f: "fi", c: 59864, col: "#a35f27" },
  "tiltfile": { f: "fi", c: 60298, col: "#90a959" },
  "tmux.conf": { f: "fi", c: 60044, col: "#90a959" },
  "toc.entries": { f: "fi", c: 59702, col: "#66783e" },
  "todo.txt": { f: "oc", c: 61558, col: "#90a959" },
  "toolchain_installscript.qs": { f: "fi", c: 60160, col: "#f4bf75" },
  "tools panel presets": { f: "fi", c: 59060, col: "#d28445" },
  "train_val.prototxt": { f: "fi", c: 60086, col: "#aa759f" },
  "troffrc": { f: "fi", c: 59702, col: "#66783e" },
  "troffrc-end": { f: "fi", c: 59702, col: "#66783e" },
  "truffle.cjs": { f: "fi", c: 60219, col: "#8f5536" },
  "truffle.js": { f: "fi", c: 60219, col: "#8f5536" },
  "truffle.mjs": { f: "fi", c: 60219, col: "#8f5536" },
  "tsconfig. .json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.!.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  'tsconfig.".json': { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.#.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.$.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.%.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.&.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.'.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.(.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.).json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.*.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.+.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.,.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.-.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig...json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig./.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.0.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.1.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.2.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.3.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.4.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.5.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.6.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.7.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.8.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.9.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.:.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.;.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.<.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.=.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.>.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.?.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.@.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.[.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.\\.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.].json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.^.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig._.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.`.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.a.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.b.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.base.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.build.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.c.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.d.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.e.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.es5.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.eslint.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.esm.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.f.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.g.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.h.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.i.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.j.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.k.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.l.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.m.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.n.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.node.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.o.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.p.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.q.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.r.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.s.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.spec.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.t.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.u.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.v.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.w.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.x.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.y.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.z.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.{.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.|.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.}.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tsconfig.~.json": { f: "fi", c: 60187, col: "#6a9fb5" },
  "tslint.json": { f: "fi", c: 60187, col: "#aa759f" },
  "typedoc.json": { f: "fi", c: 59902, col: "#825078" },
  "typings.json": { f: "fi", c: 59871, col: "#8f5536" },
  "ubsan.blacklist": { f: "fi", c: 59677, col: "#ac4142" },
  "uikit.cjs": { f: "dv", c: 58995, col: "#6a9fb5" },
  "uikit.js": { f: "dv", c: 58995, col: "#6a9fb5" },
  "uikit.min.cjs": { f: "dv", c: 58995, col: "#6a9fb5" },
  "uikit.min.js": { f: "dv", c: 58995, col: "#6a9fb5" },
  "uikit.min.mjs": { f: "dv", c: 58995, col: "#6a9fb5" },
  "uikit.mjs": { f: "dv", c: 58995, col: "#6a9fb5" },
  "unibeautify.config.cjs": { f: "fi", c: 60100, col: "#d28445" },
  "unibeautify.config.js": { f: "fi", c: 60100, col: "#d28445" },
  "unibeautify.config.mjs": { f: "fi", c: 60100, col: "#d28445" },
  "unicodedata.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "unihan.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "units-history": { f: "fa", c: 62030, col: "#ac4142" },
  "units.dat": { f: "fa", c: 62030, col: "#90a959" },
  "units.lib": { f: "fa", c: 62030, col: "#90a959" },
  "units_history": { f: "fa", c: 62030, col: "#ac4142" },
  "unitshistory": { f: "fa", c: 62030, col: "#ac4142" },
  "unittab": { f: "fa", c: 62030, col: "#90a959" },
  "unlicence": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicence.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicence.mysql": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicence.mysql.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicence.mysql.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicence.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicences": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicences.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicences.mysql": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicences.mysql.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicences.mysql.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicences.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicense": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicense.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicense.mysql": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicense.mysql.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicense.mysql.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicense.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicenses": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicenses.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicenses.mysql": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicenses.mysql.md": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicenses.mysql.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "unlicenses.txt": { f: "oc", c: 61447, col: "#6a9fb5" },
  "usourcedata.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "v8": { f: "fi", c: 59935, col: "#6a9fb5" },
  "v8-": { f: "fi", c: 59935, col: "#6a9fb5" },
  "v8.": { f: "fi", c: 59935, col: "#6a9fb5" },
  "v8_": { f: "fi", c: 59935, col: "#6a9fb5" },
  "vagrantfile": { f: "fi", c: 86, col: "#75b5aa" },
  "vdev0": { f: "fi", c: 119833, col: "#46788d" },
  "vdev1": { f: "fi", c: 119833, col: "#46788d" },
  "vdev2": { f: "fi", c: 119833, col: "#46788d" },
  "vdev3": { f: "fi", c: 119833, col: "#46788d" },
  "vdev4": { f: "fi", c: 119833, col: "#46788d" },
  "vdev5": { f: "fi", c: 119833, col: "#46788d" },
  "vdev6": { f: "fi", c: 119833, col: "#46788d" },
  "vdev7": { f: "fi", c: 119833, col: "#46788d" },
  "vdev8": { f: "fi", c: 119833, col: "#46788d" },
  "vdev9": { f: "fi", c: 119833, col: "#46788d" },
  "vercel.json": { f: "fi", c: 9650, col: "#7f7f7f" },
  "version": { f: "fi", c: 61461, col: "#f4bf75" },
  "verticalorientation.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "viminfo": { f: "dv", c: 59077, col: "#66783e" },
  "vimrc": { f: "dv", c: 59077, col: "#66783e" },
  "vite.config.js": { f: "fi", c: 9735, col: "#f4bf75" },
  "vite.config.ts": { f: "fi", c: 9735, col: "#f4bf75" },
  "vue.config.cjs": { f: "fi", c: 59654, col: "#b2c38b" },
  "vue.config.js": { f: "fi", c: 59654, col: "#b2c38b" },
  "vue.config.mjs": { f: "fi", c: 59654, col: "#b2c38b" },
  "w3c.json": { f: "fi", c: 60332, col: "#6a9fb5" },
  "warnings": { f: "oc", c: 61447, col: "#46788d" },
  "watchlists": { f: "mf", c: 61772, col: "#90a959" },
  "watchman.json": { f: "fi", c: 59983, col: "#6a9fb5" },
  "web-dev-server.config.cjs": { f: "fi", c: 60319, col: "#6a9fb5" },
  "web-dev-server.config.js": { f: "fi", c: 60319, col: "#6a9fb5" },
  "web-dev-server.config.mjs": { f: "fi", c: 60319, col: "#6a9fb5" },
  "web-test-runner.config.cjs": { f: "fi", c: 60319, col: "#6a9fb5" },
  "web-test-runner.config.js": { f: "fi", c: 60319, col: "#6a9fb5" },
  "web-test-runner.config.mjs": { f: "fi", c: 60319, col: "#6a9fb5" },
  "webpack.analyze.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.base.conf.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.base.conf.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.base.conf.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.base.conf.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.base.conf.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.common.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.common.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.common.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.common.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.common.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.base.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.common.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.dev.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.development.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.prod.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.production.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.staging.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.babel.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.babel.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.babel.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.babel.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.babel.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.test.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.config.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.conf.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.conf.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.conf.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.conf.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.conf.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.dev.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.json": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.jsx": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.litcoffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.main.config.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.main.config.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.main.config.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.main.config.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.main.config.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.mix.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.mix.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.mix.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.mix.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.mix.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.plugins.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.plugins.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.plugins.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.plugins.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.plugins.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.conf.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.conf.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.conf.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.conf.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.conf.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.prod.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.renderer.config.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.renderer.config.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.renderer.config.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.renderer.config.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.renderer.config.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.rules.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.rules.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.rules.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.rules.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.rules.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.test.conf.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.test.conf.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.test.conf.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.test.conf.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.test.conf.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpack.tsx": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.cjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.coffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.js": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.json": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.jsx": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.litcoffee": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.mjs": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.ts": { f: "fi", c: 60001, col: "#6a9fb5" },
  "webpackfile.tsx": { f: "fi", c: 60001, col: "#6a9fb5" },
  "wercker.yaml": { f: "fi", c: 59929, col: "#aa759f" },
  "wercker.yml": { f: "fi", c: 59929, col: "#aa759f" },
  "wgetrc": { f: "fi", c: 60216, col: "#aa759f" },
  "whatis": { f: "oc", c: 61590, col: "#8f5536" },
  "windi.config.js": { f: "fi", c: 128168, col: "#6a9fb5" },
  "windi.config.ts": { f: "fi", c: 128168, col: "#6a9fb5" },
  "wordbreakproperty.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "wordbreaktest.txt": { f: "fi", c: 60270, col: "#ac4142" },
  "workbox-config.cjs": { f: "fi", c: 60072, col: "#d28445" },
  "workbox-config.js": { f: "fi", c: 60072, col: "#d28445" },
  "workbox-config.mjs": { f: "fi", c: 60072, col: "#d28445" },
  "workspace": { f: "fi", c: 60114, col: "#90a959" },
  "workspace.bazel": { f: "fi", c: 60114, col: "#90a959" },
  "wscript": { f: "mf", c: 61772, col: "#7c4426" },
  "xcompose": { f: "fi", c: 61564, col: "#75b5aa" },
  "xmake.lua": { f: "fi", c: 60308, col: "#90a959" },
  "yahoo-.cjs": { f: "fi", c: 59904, col: "#46788d" },
  "yahoo-.js": { f: "fi", c: 59904, col: "#46788d" },
  "yahoo-.mjs": { f: "fi", c: 59904, col: "#46788d" },
  "yarn.lock": { f: "fi", c: 59930, col: "#6a9fb5" },
  "yui.cjs": { f: "fi", c: 59904, col: "#46788d" },
  "yui.js": { f: "fi", c: 59904, col: "#46788d" },
  "yui.mjs": { f: "fi", c: 59904, col: "#46788d" },
  "zlogin": { f: "fi", c: 61640, col: "#6a9fb5" },
  "zlogout": { f: "fi", c: 61640, col: "#6a9fb5" },
  "zork0.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork0.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork0.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork1.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork1.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork2.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork2.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork3.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork3.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork4.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork4.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork5.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork5.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork6.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork6.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork7.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork7.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork8.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork8.z": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.a": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.b": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.c": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.d": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.doc": { f: "oc", c: 61447, col: "#6a9fb5" },
  "zork9.e": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.f": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.g": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.h": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.i": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.j": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.k": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.l": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.m": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.n": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.o": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.p": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.q": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.r": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.s": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.t": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.u": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.v": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.w": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.x": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.y": { f: "oc", c: 61447, col: "#46788d" },
  "zork9.z": { f: "oc", c: 61447, col: "#46788d" },
  "zpreztorc": { f: "fi", c: 61640, col: "#6a9fb5" },
  "zprofile": { f: "fi", c: 61640, col: "#6a9fb5" },
  "zshenv": { f: "fi", c: 61640, col: "#6a9fb5" },
  "zshrc": { f: "fi", c: 61640, col: "#6a9fb5" }
};

// src/fileicons-fonts.ts
var FONT_DATA = {
  fi: "data:font/woff2;base64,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",
  dv: "data:font/woff2;base64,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",
  fa: "data:font/woff2;base64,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",
  mf: "data:font/woff2;base64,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",
  oc: "data:font/woff2;base64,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"
};

// src/fileicons.ts
var CSS_FILE_ICON = "vo-file-icon";
var FONT_STYLE_ID = "vo-file-icons-fonts";
var treeObserver = null;
function installFontFaces(_plugin) {
  if (document.getElementById(FONT_STYLE_ID)) return;
  const faces = Object.entries(FONT_DATA).map(
    ([id, dataUri]) => `@font-face { font-family: "vo-${id}"; src: url("${dataUri}") format("woff2"); font-weight: normal; font-style: normal; }`
  ).join("\n");
  const style = document.createElement("style");
  style.id = FONT_STYLE_ID;
  style.textContent = faces;
  document.head.appendChild(style);
}
function removeFontFaces() {
  var _a;
  (_a = document.getElementById(FONT_STYLE_ID)) == null ? void 0 : _a.remove();
}
function applyFileIcons(plugin, fileExplorerLeaf) {
  var _a, _b, _c;
  const container = (_a = fileExplorerLeaf.view) == null ? void 0 : _a.containerEl;
  if (!container) return;
  for (const titleEl of Array.from(
    container.querySelectorAll(".nav-file-title")
  )) {
    const path = (_b = titleEl.getAttribute("data-path")) != null ? _b : "";
    const file = plugin.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof import_obsidian10.TFile)) continue;
    titleEl.removeAttribute("data-vo-fi-font");
    titleEl.style.removeProperty("--vo-fi-color");
    titleEl.style.removeProperty("--vo-fi-char");
    titleEl.classList.remove(CSS_FILE_ICON);
    const isMarkdown = file.extension === "md";
    if (isMarkdown && !plugin.settings.showMarkdownIcon) continue;
    if (!isMarkdown && !plugin.settings.showFileIcons) continue;
    const entry = (_c = NAME_ICONS[file.name.toLowerCase()]) != null ? _c : EXT_ICONS[file.extension.toLowerCase()];
    if (!entry) continue;
    titleEl.setAttribute("data-vo-fi-font", entry.f);
    titleEl.style.setProperty("--vo-fi-color", entry.col);
    titleEl.style.setProperty("--vo-fi-char", `"${String.fromCodePoint(entry.c)}"`);
    titleEl.classList.add(CSS_FILE_ICON);
  }
}
function installFileIconObserver(plugin) {
  let applying = false;
  const applyWithGuard = (leaf) => {
    var _a;
    if (applying) return;
    applying = true;
    treeObserver == null ? void 0 : treeObserver.disconnect();
    try {
      applyFileIcons(plugin, leaf);
    } finally {
      applying = false;
      const container = (_a = leaf.view) == null ? void 0 : _a.containerEl;
      if (container && treeObserver) {
        treeObserver.observe(container, { childList: true, subtree: true });
      }
    }
  };
  const setup = () => {
    var _a;
    const leaf = plugin.app.workspace.getLeavesOfType("file-explorer")[0];
    if (!leaf) return;
    const container = (_a = leaf.view) == null ? void 0 : _a.containerEl;
    if (!container) return;
    treeObserver == null ? void 0 : treeObserver.disconnect();
    treeObserver = new MutationObserver(() => applyWithGuard(leaf));
    treeObserver.observe(container, { childList: true, subtree: true });
    applyWithGuard(leaf);
  };
  plugin.app.workspace.onLayoutReady(setup);
  plugin.registerEvent(plugin.app.workspace.on("layout-change", setup));
  return () => {
    treeObserver == null ? void 0 : treeObserver.disconnect();
    treeObserver = null;
  };
}
function removeFileIcons(fileExplorerLeaf) {
  var _a;
  const container = (_a = fileExplorerLeaf.view) == null ? void 0 : _a.containerEl;
  if (!container) return;
  for (const el of Array.from(container.querySelectorAll(`.${CSS_FILE_ICON}`))) {
    el.removeAttribute("data-vo-fi-font");
    el.style.removeProperty("--vo-fi-color");
    el.style.removeProperty("--vo-fi-char");
    el.classList.remove(CSS_FILE_ICON);
  }
  treeObserver == null ? void 0 : treeObserver.disconnect();
  treeObserver = null;
}

// src/main.ts
var VaultOrganiserPlugin = class extends import_obsidian11.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULT_SETTINGS;
    /** Paths that should have a divider rendered above them (updated on each sort). */
    this.dividerBeforePaths = /* @__PURE__ */ new Set();
  }
  // ── Lifecycle ─────────────────────────────────────────────────────────────
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new VaultOrganiserSettingTab(this.app, this));
    this.app.workspace.onLayoutReady(() => {
      this.installPatch();
      this.requestFileExplorerSort();
      this.focusPatchUninstaller = installFocusExistingPatch(this);
      this.settingsSearch = new SettingsSearch(this);
      this.settingsSearch.install();
      if (this.settings.showFileIcons || this.settings.showMarkdownIcon) {
        installFontFaces(this);
      }
    });
    if (this.settings.showFileIcons || this.settings.showMarkdownIcon) {
      this.fileIconCleanup = installFileIconObserver(this);
    }
    installNewFilePrefixer(this);
    installNoteTemplate(this);
    installPathHistory(this);
    this.dateLabelCleanup = installDateLabelObserver(this);
    installPathBar(this);
    const debouncedIconRefresh = (0, import_obsidian11.debounce)(() => this.requestIconRefresh(), 300, true);
    this.registerEvent(this.app.vault.on("create", debouncedIconRefresh));
    this.registerEvent(this.app.vault.on("delete", debouncedIconRefresh));
    this.registerEvent(this.app.vault.on("rename", debouncedIconRefresh));
    this.registerEvent(
      this.app.workspace.on("layout-change", () => {
        if (!this.patchUninstaller) this.installPatch();
        this.requestIconRefresh();
      })
    );
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        this.addDividerMenuItems(menu, file);
      })
    );
  }
  onunload() {
    var _a, _b, _c;
    this.removePatch();
    if (this.focusPatchUninstaller) {
      this.focusPatchUninstaller();
      this.focusPatchUninstaller = void 0;
    }
    (_a = this.dateLabelCleanup) == null ? void 0 : _a.call(this);
    (_b = this.fileIconCleanup) == null ? void 0 : _b.call(this);
    (_c = this.settingsSearch) == null ? void 0 : _c.uninstall();
    removeFontFaces();
    const leaf = this.getFileExplorerLeaf();
    if (leaf) removeFileIcons(leaf);
  }
  // ── Settings ──────────────────────────────────────────────────────────────
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  // ── File explorer access ──────────────────────────────────────────────────
  getFileExplorerLeaf() {
    return this.app.workspace.getLeavesOfType("file-explorer")[0];
  }
  // ── Sort patch ────────────────────────────────────────────────────────────
  installPatch() {
    if (this.patchUninstaller) return;
    const leaf = this.getFileExplorerLeaf();
    if (!leaf) return;
    const view = leaf.view;
    if (typeof view.getSortedFolderItems !== "function") {
      console.warn("[vault-organiser] getSortedFolderItems not found \u2014 sorting unavailable");
      return;
    }
    const plugin = this;
    this.patchUninstaller = around(view.constructor.prototype, {
      getSortedFolderItems(original) {
        return function(folder) {
          var _a, _b;
          const originalItems = original.call(this, folder);
          const wrapperByPath = /* @__PURE__ */ new Map();
          for (const wrapper of originalItems) {
            const filePath = (_b = (_a = wrapper == null ? void 0 : wrapper.file) == null ? void 0 : _a.path) != null ? _b : wrapper == null ? void 0 : wrapper.path;
            if (filePath) wrapperByPath.set(filePath, wrapper);
          }
          const { items: sorted, dividerBeforePaths } = sortFolder(
            folder,
            plugin.settings
          );
          for (const p of dividerBeforePaths) plugin.dividerBeforePaths.add(p);
          const result = [];
          for (const item of sorted) {
            const wrapper = wrapperByPath.get(item.path);
            if (wrapper) result.push(wrapper);
          }
          return result;
        };
      }
    });
    this.requestFileExplorerSort();
    setTimeout(() => this.requestIconRefresh(), 150);
  }
  removePatch() {
    var _a, _b;
    if (this.patchUninstaller) {
      this.patchUninstaller();
      this.patchUninstaller = void 0;
    }
    const leaf = this.getFileExplorerLeaf();
    if (leaf) {
      (_b = (_a = leaf.view).requestSort) == null ? void 0 : _b.call(_a);
    }
  }
  // ── Public helpers (called from settings tab) ─────────────────────────────
  /**
   * Adds "Move below divider" / "Remove from below divider" context menu items
   * to any item that is a direct child of the vault root.
   * The belowDivider list lives on the "/" sort config.
   */
  addDividerMenuItems(menu, file) {
    var _a, _b, _c, _d;
    if (!((_a = file.parent) == null ? void 0 : _a.isRoot())) return;
    const rootConfig = (_b = this.settings.sort["/"]) != null ? _b : {};
    const belowDivider = (_c = rootConfig.belowDivider) != null ? _c : [];
    const itemName = file instanceof import_obsidian11.TFolder ? file.name : (_d = file.basename) != null ? _d : file.name;
    const isBelow = belowDivider.includes(file.name) || belowDivider.includes(itemName);
    if (!isBelow) {
      menu.addItem(
        (item) => item.setTitle("Move below folder divider").setIcon("arrow-down-to-line").onClick(async () => {
          rootConfig.belowDivider = [...belowDivider, file.name];
          this.settings.sort["/"] = rootConfig;
          await this.saveSettings();
          this.requestFileExplorerSort();
        })
      );
    } else {
      menu.addItem(
        (item) => item.setTitle("Remove from below folder divider").setIcon("arrow-up-to-line").onClick(async () => {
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
  requestFileExplorerSort() {
    var _a, _b;
    const leaf = this.getFileExplorerLeaf();
    if (!leaf) return;
    this.dividerBeforePaths = /* @__PURE__ */ new Set();
    (_b = (_a = leaf.view).requestSort) == null ? void 0 : _b.call(_a);
    setTimeout(() => this.requestIconRefresh(), 100);
  }
  requestIconRefresh() {
    var _a;
    const leaf = this.getFileExplorerLeaf();
    if (!leaf) return;
    applyIconsAndDividers(leaf, this.settings, this.dividerBeforePaths);
    if (this.settings.showFileIcons || this.settings.showMarkdownIcon) {
      installFontFaces(this);
      applyFileIcons(this, leaf);
    } else {
      (_a = this.fileIconCleanup) == null ? void 0 : _a.call(this);
      this.fileIconCleanup = void 0;
      removeFileIcons(leaf);
    }
  }
  requestDateLabelRefresh() {
    const leaf = this.getFileExplorerLeaf();
    if (!leaf) return;
    applyDateLabels(leaf, this.settings.showDateLabels);
  }
};
