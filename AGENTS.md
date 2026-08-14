# AGENTS.md — vault-organiser Obsidian Plugin

## What this is

A custom Obsidian plugin that replaces `obsidian-custom-sort` and `Iconic`. Source lives at `/Users/tom/src/github/obsidian-plugin-vault-organiser/`.

## Source map

| File | Purpose |
|------|---------|
| `src/main.ts` | Plugin entry point — lifecycle, settings load/save, wires up all features, installs the `getSortedFolderItems` monkey-patch |
| `src/types.ts` | Shared interfaces (`PluginSettings`, `IVaultOrganiserPlugin`, `FolderSortConfig`, `FolderIconConfig`) and `DEFAULT_SETTINGS` |
| `src/sort.ts` | Sorting logic — returns `SortResult { items, dividerBeforePaths }` with only real `TAbstractFile` instances |
| `src/icons.ts` | DOM manipulation: folder icons (Lucide via `setIcon`) and divider sticky wrapper |
| `src/settings.ts` | Settings tab UI and declarative settings definitions |
| `src/focus.ts` | "Focus existing tab" — monkey-patches `workspace.openLinkText` |
| `src/newfile.ts` | Create dated note command + inline-title focus |
| `src/newfile-logic.ts` | Pure helpers for dated paths (unit-tested) |
| `src/notetemplate.ts` | Apply `templates/note.md` to new empty notes (replaced Templater) |
| `src/pathhistory.ts` | Append previous paths to `path-history` frontmatter on rename/move |
| `src/datelabels.ts` | Tree date labels — strips `YYYY-MM-DD_` from display, shows coloured date tag |
| `src/pathbar.ts` | Persistent path bar below the view header, with right-click hide/show |
| `src/settingssearch.ts` | Tom settings search (DOM scrape; deconflicted with native 1.13 search) |
| `styles.css` | CSS for divider sticky wrapper, date tags, path bar, file-type icons, settings UI |
| `src/fileicons.ts` | File-type icons in the tree (vscode/file-icons font set) |
| `src/fileicons-map.ts` | Extension-to-icon mapping table |
| `deploy.sh` | Build + copy to both vault plugin dirs |
| `esbuild.config.mjs` | ESBuild bundler config (CJS output, external obsidian) |

## New note templates (replaced Templater, 2026-08)

Vault Organiser applies `templates/note.md` to new empty `.md` files (`applyNoteTemplate` + `noteTemplatePath` in settings). This replaced Templater's "trigger on file creation", which Tom only used for that one template.

**Consider re-enabling [Templater](https://github.com/SilentVoid13/Templater) if you need:**

- Different default templates per folder (`personal/` vs `ei/` vs `cloudhaul/`)
- Regex/filename-based template rules (e.g. auto-scaffold `*_meeting.md`)
- Interactive prompts or suggesters at creation time
- User scripts, system commands, or `tp.web` / dynamic JS inside templates

Template syntax: `date.now("FORMAT")` in the template file (moment format tokens, via Obsidian's `moment` export). Legacy `<% tp.date.now(...) %>` is still expanded for compatibility.

Skipped folders: `templates/`, plus any folder in `autoDatePrefixExcludeFolders` (default: `scratch`).

## TODO / future ideas

- [ ] **Project picker on new note** - "Which project?" dropdown/suggester at creation; auto-fill frontmatter and target folder/path.
- [ ] **Template user functions** - Reusable helpers templates can call (e.g. `getOpenTickets()` pulling live task/checkbox data into a weekly review note).
- [ ] **Web fetch in templates** - Optional `fetch()`-style helpers for external data at template apply time (quotes, APIs, etc.).

**Path history** (`trackPathHistory`): on `vault.rename`, appends `{ path, moved }` entries to a `path-history` frontmatter list (max `pathHistoryMaxEntries`, default 50). Markdown only.

## Build & deploy

```bash
cd /Users/tom/src/github/obsidian-plugin-vault-organiser
bash deploy.sh
```

Copies `main.js`, `manifest.json`, `styles.css` to vault plugin dirs via `deploy.sh`.

```bash
cd /Users/tom/src/github/obsidian-plugin-vault-organiser
cp deploy-targets.example deploy-targets.local   # once per machine
bash deploy.sh                                   # or: ./deploy.sh /path/to/vault-root
```

`deploy-targets.local` is gitignored. Each line is an Obsidian **vault root** (directory containing `.obsidian/`). Also accepts CLI args or `OBSIDIAN_VAULT_ROOT`.

**Always do a full Obsidian restart after changes to sort/icon logic** to avoid stale hot-reload handler accumulation. CSS-only changes are safe to pick up with Cmd+R.

```bash
osascript -e 'tell application "Obsidian" to quit' && sleep 2 && open -a Obsidian --args --remote-debugging-port=9222
```

## Remote debugging

```bash
curl -s http://localhost:9222/json   # get page ID (changes on each restart)
```

Connect via the WebSocket snippets in `obsidian-mods.md`. The `ws` npm package must be available:

```bash
export PATH="/opt/homebrew/bin:$PATH"
export NODE_PATH="$(npm root -g)"
```

## Architecture decisions

### Divider approach: sticky wrapper (no JS measurement)

Early versions injected sentinel objects (crashed Obsidian) then used a JS-measured spacer div (caused a visible one-frame jump on expand/collapse because `MutationObserver` fires after the browser paints the intermediate layout).

**Current approach (2026-04-12):** `sortFolder` returns `{ items: TAbstractFile[], dividerBeforePaths: Set<string> }` where `dividerBeforePaths` contains the paths of **all** below-divider items. `applyDividerClasses` in `icons.ts`:

1. Creates a `<div class="vo-below-divider-group">` wrapper
2. Moves all below-divider `.tree-item` nodes into it (found by matching `[data-path]` against `dividerBeforePaths`)
3. Appends the wrapper at the end of the items root

CSS does the rest - no observers, no JS measurement:
- `margin-top: auto` pushes the wrapper to the bottom when content is shorter than the viewport (flexbox)
- `position: sticky; bottom: 0` keeps it pinned when content overflows and the user scrolls
- `background: var(--background-secondary)` matches the sidebar background so items blend seamlessly
- `::before` draws the divider line

On teardown (next `applyDividerClasses` call), items are moved back out of the wrapper before it's removed.

**Key learnings:**
- `--background-primary` is the editor/content area; the file tree sidebar uses `--background-secondary` - using the wrong one creates a visible highlight
- `position: sticky; bottom: 0` alone does nothing when content doesn't overflow - `margin-top: auto` in a flex column is needed for short-content pinning
- `dividerBeforePaths` must contain ALL below-divider paths, not just the first one, because the DOM pass needs to find and move every item into the wrapper

### Icon application timing

`applyIconsAndDividers` is called with a `setTimeout(..., 100–150ms)` after `requestSort()` to allow Obsidian to repaint the DOM first. Icons are re-applied on `vault create/delete/rename` events (debounced 300ms) and on `layout-change`.

`setIcon(collapseIcon, iconName)` replaces the collapse indicator's innerHTML with the Lucide SVG. Colour is set via `collapseIcon.style.color`; CSS forces `stroke: currentColor` on the SVG inside `.vault-organiser-custom-icon`.

### Patch lifecycle

The `getSortedFolderItems` patch is installed on the file-explorer view's **prototype** (via `monkey-around`), so it applies to all folder renders. It is uninstalled on `onunload`. If the file explorer leaf doesn't exist at load time, the patch is deferred to `layout-change`.

## Settings structure

Stored in `data.json` via Obsidian's `loadData`/`saveData`. Key fields:

- `sort`: `Record<string, FolderSortConfig>` — keyed by folder path (`"/"` = root, `"*"` = wildcard default)
- `icons`: `Record<string, FolderIconConfig>` — keyed by folder name or full path
- `focusExistingTab`, `autoDatePrefix`, `autoDatePrefixExcludeFolders`, `showDateLabels`, `showPathBar`, `showFileIcons`, `showMarkdownIcon`

`DEFAULT_SETTINGS` in `types.ts` is the source of truth for initial config. No `data.json` exists in the test vault — it always runs from defaults.

## Known gotchas

- **Folder `.stat`**: `TFolder` doesn't expose `.stat` in Obsidian's public API. The plugin's `folderStat()` helper walks all descendants recursively to find max ctime/mtime, so folder sorts by modified/created do work.
- **`dividerBeforePaths` accumulation**: `getSortedFolderItems` is called once per visible folder on each sort cycle. The patch accumulates paths into `plugin.dividerBeforePaths` using `Set.add`. `requestFileExplorerSort` clears this set before triggering a new sort cycle.
- **Icon persistence**: Obsidian re-renders collapse indicators on expand/collapse. Icons are re-applied via the debounced vault event listeners, but there can be a brief flash. If this becomes annoying, a `MutationObserver` on the file explorer container would be the fix.
- **Sticky wrapper re-application**: If Obsidian re-renders tree items from scratch (e.g. on sort), it undoes the DOM moves into the wrapper. The existing `requestIconRefresh` call chain (triggered by vault events and `layout-change`) re-applies the wrapper. If items briefly appear outside the wrapper, a `MutationObserver` on the items root may be needed.
- **CSS variables for backgrounds**: The file tree sidebar uses `--background-secondary`, not `--background-primary`. Any opaque background on divider/wrapper elements must use `--background-secondary` to blend with the sidebar.
