/**
 * Settings search — ported and updated from javalent/settings-search.
 *
 * Adds a fuzzy-search box to the top of the Obsidian settings sidebar.
 * Indexes every setting item in every core tab and every community plugin tab,
 * and re-indexes whenever a plugin tab is added or removed.
 *
 * Key improvements over the original:
 * - Community plugin settings are indexed properly (including tabs that render
 *   lazily) by iterating app.setting.pluginTabs at open time rather than only
 *   at load time, so tabs installed after the plugin loads are not missed.
 * - Tab name shown in results header is always up-to-date.
 * - No external window global / API surface (not needed here).
 */

import {
  Platform,
  prepareSimpleSearch,
  Scope,
  SearchComponent,
  Setting,
  setIcon,
  Notice,
} from "obsidian";
import { around } from "monkey-around";
import { IVaultOrganiserPlugin } from "./types";

// ─── Obsidian internals (not in public API) ───────────────────────────────────

interface SettingTab {
  id: string;
  name: string;
  navEl: HTMLElement;
  containerEl: HTMLElement;
  display(): void | Promise<void>;
  hide?(): void;
}

interface AppSetting {
  onOpen(): void;
  onClose(): void;
  openTabById(id: string): void;
  openTab(tab: SettingTab): void;
  isPluginSettingTab(tab: SettingTab): boolean;
  addSettingTab(tab: SettingTab): void;
  removeSettingTab(tab: SettingTab): void;
  activeTab: SettingTab | null;
  lastTabId: string;
  pluginTabs: SettingTab[];
  settingTabs: SettingTab[];
  tabContentContainer: HTMLDivElement;
  tabHeadersEl: HTMLDivElement;
}

// ─── Resource ─────────────────────────────────────────────────────────────────

interface Resource {
  /** The settings tab id this item belongs to. */
  tab: string;
  /** Human-readable tab name (used as section header in results). */
  name: string;
  /** The setting item's display name. */
  text: string;
  /** The setting item's description HTML. */
  desc: string;
}

// ─── Main class ───────────────────────────────────────────────────────────────

export class SettingsSearch {
  private plugin: IVaultOrganiserPlugin;
  private appSetting: AppSetting;

  // DOM
  private containerEl: HTMLDivElement;
  private resultsContainerEl: HTMLDivElement;
  private resultsEl: HTMLDivElement;
  private search: SearchComponent;

  // State
  private resources: Resource[] = [];
  private results: Resource[] = [];
  private settingCache = new Map<Resource, Setting>();
  private seen = new Set<string>();
  private searchAppended = false;
  private activeIndex = -1;
  private activeSetting: Setting | null = null;
  private scope: Scope;
  private uninstallers: (() => void)[] = [];
  private mobileContainers: HTMLElement[] = [];

  constructor(plugin: IVaultOrganiserPlugin) {
    this.plugin = plugin;
    this.appSetting = (plugin.app as unknown as { setting: AppSetting }).setting;
    this.scope = new Scope((plugin.app as unknown as { scope: Scope }).scope);
  }

  // ── Lifecycle ───────────────────────────────────────────────────────────────

  install(): void {
    this.buildDom();
    this.buildScope();
    this.buildSearch();
    this.indexAllTabs();
    this.patchSettings();
  }

  uninstall(): void {
    for (const u of this.uninstallers) u();
    this.uninstallers = [];
    this.containerEl?.detach();
    this.resultsContainerEl?.detach();
    this.detach();
  }

  // ── DOM construction ─────────────────────────────────────────────────────────

  private buildDom(): void {
    // Sidebar container (sits above the tab list)
    this.containerEl = createDiv(
      "settings-search-container vertical-tab-header-group"
    );
    const navItem = this.containerEl
      .createDiv("vertical-tab-header-group-items")
      .createDiv("vertical-tab-nav-item settings-search-input");

    // Results pane (swapped into tabContentContainer while searching)
    this.resultsContainerEl = createDiv(
      "settings-search-results-container vertical-tab-content"
    );
    this.resultsContainerEl.createEl("h3", { text: "Settings search results" });
    this.resultsEl = this.resultsContainerEl.createDiv(
      "settings-search-results"
    );
  }

  private buildSearch(): void {
    const tempSetting = new Setting(createDiv()).addSearch((s) => {
      this.search = s;
    });
    // Pull the control element into our nav item, discard the wrapper
    this.containerEl
      .querySelector(".vertical-tab-nav-item")!
      .append(tempSetting.controlEl);
    tempSetting.settingEl.detach();

    this.search.setPlaceholder("Search all settings…");
    this.search.onChange((v) => this.onChange(v));

    // Prepend to the settings sidebar
    this.appSetting.tabHeadersEl.prepend(this.containerEl);
  }

  // ── Keyboard scope ────────────────────────────────────────────────────────────

  private buildScope(): void {
    const move = (delta: 1 | -1) => {
      this.activeSetting?.settingEl.removeClass("is-active");
      const len = this.results.length;
      this.activeIndex = (((this.activeIndex + delta) % len) + len) % len;
      const result = this.results[this.activeIndex];
      this.activeSetting = this.getOrBuildCachedSetting(result);
      this.activeSetting.settingEl.addClass("is-active");
      this.activeSetting.settingEl.scrollIntoView({
        behavior: "auto",
        block: "nearest",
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

  // ── Indexing ─────────────────────────────────────────────────────────────────

  /**
   * Index all currently registered tabs — core tabs first, then plugin tabs.
   * Staggered with setTimeout so we don't block the UI thread at open time.
   */
  private indexAllTabs(): void {
    const coreTabs = [...this.appSetting.settingTabs];
    const pluginTabs = [...this.appSetting.pluginTabs];
    const all = [...coreTabs, ...pluginTabs];

    let i = 0;
    const next = () => {
      if (i >= all.length) return;
      const tab = all[i++];
      if (!this.seen.has(tab.id)) {
        this.indexTab(tab);
      }
      setTimeout(next, 0);
    };
    setTimeout(next, 0);
  }

  private async indexTab(tab: SettingTab): Promise<void> {
    try {
      await tab.display();
    } catch {
      return;
    }

    const items = tab.containerEl.querySelectorAll<HTMLElement>(
      ".setting-item:not(.setting-item-header)"
    );

    for (const el of Array.from(items)) {
      const text = el.querySelector(".setting-item-name")?.textContent?.trim();
      if (!text) continue;
      const desc =
        el.querySelector(".setting-item-description")?.innerHTML ?? "";
      const resource: Resource = { tab: tab.id, name: tab.name, text, desc };
      this.resources.push(resource);
    }

    this.seen.add(tab.id);

    // Detach the rendered tab content — we only needed it for the DOM scrape
    if (this.appSetting.activeTab?.id !== tab.id) {
      tab.containerEl.detach();
      tab.hide?.();
    }
  }

  private removeTabFromIndex(tabId: string): void {
    // Remove all cached settings for this tab
    for (const [res] of this.settingCache) {
      if (res.tab === tabId) this.settingCache.delete(res);
    }
    this.resources = this.resources.filter((r) => r.tab !== tabId);
    this.seen.delete(tabId);
  }

  // ── Monkey-patches ────────────────────────────────────────────────────────────

  private patchSettings(): void {
    const self = this;
    const setting = this.appSetting;

    // Focus search input when settings open (desktop only)
    this.uninstallers.push(
      around(setting as unknown as Record<string, unknown>, {
        onOpen(next: () => void) {
          return function (this: unknown) {
            (next as () => void).call(this);
            if (!Platform.isMobile) {
              // Re-index any plugin tabs added since last open
              for (const tab of self.appSetting.pluginTabs) {
                if (!self.seen.has(tab.id)) self.indexTab(tab);
              }
              self.search.inputEl.focus();
            }
          };
        },
      } as Parameters<typeof around>[1])
    );

    // Index newly added plugin tabs
    this.uninstallers.push(
      around(setting as unknown as Record<string, unknown>, {
        addSettingTab(next: (tab: SettingTab) => void) {
          return function (this: unknown, tab: SettingTab) {
            (next as (t: SettingTab) => void).call(this, tab);
            if (tab?.id && !self.seen.has(tab.id)) {
              self.indexTab(tab);
            }
          };
        },
      } as Parameters<typeof around>[1])
    );

    // Remove de-registered plugin tabs from index
    this.uninstallers.push(
      around(setting as unknown as Record<string, unknown>, {
        removeSettingTab(next: (tab: SettingTab) => void) {
          return function (this: unknown, tab: SettingTab) {
            (next as (t: SettingTab) => void).call(this, tab);
            if ((setting as AppSetting).isPluginSettingTab(tab)) {
              self.removeTabFromIndex(tab.id);
            }
          };
        },
      } as Parameters<typeof around>[1])
    );

    // Clear search state when a real tab is opened
    this.uninstallers.push(
      around(setting as unknown as Record<string, unknown>, {
        openTab(next: (tab: SettingTab) => void) {
          return function (this: unknown, tab: SettingTab) {
            self.clearSearchState();
            (next as (t: SettingTab) => void).call(this, tab);
          };
        },
        openTabById(next: (id: string) => void) {
          return function (this: unknown, id: string) {
            self.clearSearchState();
            (next as (id: string) => void).call(this, id);
          };
        },
        onClose(next: () => void) {
          return function (this: unknown) {
            if (Platform.isMobile) self.detach();
            (next as () => void).call(this);
          };
        },
      } as Parameters<typeof around>[1])
    );
  }

  // ── Search & results ─────────────────────────────────────────────────────────

  private onChange(value: string): void {
    if (!value) {
      this.detach();
      (this.plugin.app as unknown as { keymap: { popScope(s: Scope): void } })
        .keymap.popScope(this.scope);
      return;
    }

    if (!this.searchAppended) {
      this.activeIndex = -1;
      const keymap = (
        this.plugin.app as unknown as {
          keymap: { pushScope(s: Scope): void; popScope(s: Scope): void };
        }
      ).keymap;
      keymap.popScope(this.scope);
      keymap.pushScope(this.scope);

      if (this.activeSetting) {
        this.activeSetting.settingEl.removeClass("is-active");
        this.activeSetting = null;
      }

      if (!Platform.isMobile) {
        this.appSetting.activeTab?.navEl.removeClass("is-active");
        this.appSetting.tabContentContainer.empty();
        this.appSetting.tabContentContainer.append(this.resultsContainerEl);
      } else {
        const headers = this.appSetting.tabHeadersEl.querySelectorAll<HTMLElement>(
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

  private performSearch(input: string): Resource[] {
    const normal: Resource[] = [];
    const hotkeys: Resource[] = [];
    for (const resource of this.resources) {
      const hit =
        prepareSimpleSearch(input)(resource.text) ??
        prepareSimpleSearch(input)(resource.desc);
      if (hit) {
        (resource.tab === "hotkeys" ? hotkeys : normal).push(resource);
      }
    }
    this.results = [...normal, ...hotkeys];
    return this.results;
  }

  private renderResults(results: Resource[]): void {
    this.resultsEl.empty();

    if (!results.length) {
      this.resultsEl.setText("No results found.");
      return;
    }

    // Group by tab, preserving result order
    const groups = new Map<string, { name: string; items: Resource[] }>();
    for (const r of results) {
      if (!groups.has(r.tab)) groups.set(r.tab, { name: r.name, items: [] });
      groups.get(r.tab)!.items.push(r);
    }

    for (const [, group] of groups) {
      const groupEl = this.resultsEl.createDiv(
        "settings-search-result-group"
      );
      new Setting(groupEl).setHeading().setName(group.name);
      for (const resource of group.items) {
        groupEl.append(this.getOrBuildCachedSetting(resource).settingEl);
      }
    }
  }

  private getOrBuildCachedSetting(resource: Resource): Setting {
    if (!this.settingCache.has(resource)) {
      const setting = new Setting(createDiv())
        .setName(resource.text)
        .setDesc(
          createFragment((f) => (f.createDiv().innerHTML = resource.desc ?? ""))
        );

      setting.addExtraButton((b) =>
        b
          .setIcon("arrow-right")
          .setTooltip(`Go to "${resource.text}"`)
          .onClick(() => this.jumpToResult(resource))
      );

      this.settingCache.set(resource, setting);
    }
    return this.settingCache.get(resource)!;
  }

  // ── Navigation ────────────────────────────────────────────────────────────────

  private jumpToResult(result: Resource): void {
    this.search.setValue("");
    const keymap = (
      this.plugin.app as unknown as {
        keymap: { popScope(s: Scope): void };
      }
    ).keymap;
    keymap.popScope(this.scope);
    this.detach();

    const tab =
      this.appSetting.settingTabs.find((t) => t.id === result.tab) ??
      this.appSetting.pluginTabs.find((t) => t.id === result.tab);

    if (!tab) {
      new Notice("Vault Organiser: could not find settings tab.");
      return;
    }

    this.appSetting.openTabById(tab.id);

    // Highlight the matching setting item after the tab renders
    setTimeout(() => {
      try {
        const names = tab.containerEl.querySelectorAll<HTMLElement>(
          ".setting-item-name"
        );
        const nameEl = Array.from(names).find(
          (n) => n.textContent?.trim() === result.text
        );
        if (!nameEl) return;

        const item = nameEl.closest<HTMLElement>(".setting-item");
        if (!item) return;

        // Expand any <details> ancestors
        let details = item.closest("details");
        while (details) {
          details.setAttribute("open", "open");
          details = details.parentElement?.closest("details") ?? null;
        }

        item.scrollIntoView({ block: "center" });
        item.addClass("is-flashing");
        setTimeout(() => item.removeClass("is-flashing"), 3000);
      } catch {
        // Non-fatal — tab may have re-rendered
      }
    }, 50);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────────

  private detach(): void {
    if (Platform.isDesktop) {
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

  private clearSearchState(): void {
    this.searchAppended = false;
    const keymap = (
      this.plugin.app as unknown as {
        keymap: { popScope(s: Scope): void };
      }
    ).keymap;
    keymap.popScope(this.scope);
  }
}
