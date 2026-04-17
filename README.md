# Vault Organiser

An Obsidian plugin that handles file explorer sorting, folder icons, and a few quality-of-life editor improvements — all configured through a single settings tab.

Replaces the `obsidian-custom-sort` and `Iconic` community plugins.

![screenshot](screenshot.png)

---

## Features

### 1. Custom file explorer sorting

Control how files and folders are ordered in the file tree, per folder.

- **Folders-first or interleaved** — root shows folders then files by default; subfolders interleave files and folders by creation date
- **Per-folder sort rules** — configure any folder by its path; use `"*"` as a wildcard default for all unconfigured folders
- **Pin items** — `pinFirst` floats named items to the top; `pinLast` sinks them to the bottom
- **Divider** — items listed under `belowDivider` appear after a horizontal rule at the bottom of the list, for archival/infrequently-used folders

Available sort orders: `name-asc`, `name-desc`, `created-asc`, `created-desc`, `modified-asc`, `modified-desc`.

**Example config (JSON, edited in settings):**

```json
{
  "/": {
    "interleave": false,
    "foldersOrder": "created-desc",
    "filesOrder": "name-desc",
    "pinLast": ["_scratch"],
    "belowDivider": ["_archive", "templates", "Excalidraw", "attachments"]
  },
  "*": {
    "interleave": true,
    "order": "created-desc"
  }
}
```

---

### 2. Folder icons and colours

Apply a Lucide icon and/or CSS colour to any folder in the file tree.

Configured as a map of folder name → `{ icon, color }`:

```json
{
  "Projects": { "icon": "star", "color": "#e8a838" },
  "Work":     { "icon": "briefcase", "color": "#6c9bd2" }
}
```

Any [Lucide icon name](https://lucide.dev/icons/) works. Colours accept any CSS value (`#hex`, `rgb(...)`, `var(--color-orange)`, etc.).

---

### 3. Tree date labels

For files named with a `YYYY-MM-DD_` prefix, the date is stripped from the visible display name and shown as a right-aligned tag — similar to how file extensions are displayed.

Dates are colour-coded by age:
- **Green** — current year
- **Yellow** — last year
- **Grey** — older

Toggle via **Settings → Vault Organiser → Show date labels in file tree**.

---

### 4. Auto date prefix on new notes

When you create a new Markdown note, the plugin automatically renames it from `Untitled.md` to `YYYY-MM-DD_Untitled.md` and focuses the inline title field so you can type your title immediately.

- Files beginning with `_` are skipped (e.g. `_scratch.md`, `_todo.md`)
- Specific folders can be excluded — defaults to `["scratch"]` (where `zk-prefixer` handles naming)
- If a file with the same name already exists, a counter suffix is appended (`2026-04-06_Untitled 2.md`)

Toggle via **Settings → Vault Organiser → Auto date prefix on new notes**.

---

### 5. Focus existing tab

When you open a file that's already open in another tab, the plugin switches to that tab instead of opening a duplicate.

Toggle via **Settings → Vault Organiser → Focus existing tab**.

---

### 6. Persistent path bar

A breadcrumb bar showing the current file's folder path and title is injected immediately above the writing area, where Obsidian normally only shows it on hover.

Right-click the bar to toggle it on or off.

Toggle via **Settings → Vault Organiser → Show path bar**.

---

## Installation

This plugin is not on the community registry. Install manually:

1. Clone this repository and build (requires Node.js):

   ```bash
   git clone https://github.com/aioue/obsidian-plugin-vault-organiser.git
   cd obsidian-plugin-vault-organiser
   npm install
   npm run build
   ```

2. Copy `main.js`, `manifest.json`, and `styles.css` into your vault's plugin folder:

   ```bash
   mkdir -p /path/to/your-vault/.obsidian/plugins/vault-organiser
   cp main.js manifest.json styles.css /path/to/your-vault/.obsidian/plugins/vault-organiser/
   ```

3. In Obsidian: **Settings → Community plugins → Enable → Vault Organiser**

---

## Settings

Open **Settings → Vault Organiser** to configure all features. Sort rules and icon configs can be edited via a simple form or directly as raw JSON for advanced use.

---

## Development

```
src/
  main.ts        — plugin lifecycle, wires up all features
  types.ts       — shared interfaces and default settings
  sort.ts        — sorting logic
  icons.ts       — icon and divider DOM manipulation
  datelabels.ts  — tree date label observer
  newfile.ts     — auto date prefix + cursor placement
  focus.ts       — focus-existing-tab patch
  pathbar.ts     — persistent path bar
  settings.ts    — settings tab UI
styles.css       — CSS for dividers, date tags, path bar
```

Built with [esbuild](https://esbuild.github.io/) targeting CommonJS for Obsidian's Electron environment. Uses [monkey-around](https://github.com/pjeby/monkey-around) to patch internal Obsidian APIs for sorting.
