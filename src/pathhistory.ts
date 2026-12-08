/**
 * Append previous vault paths to frontmatter on rename/move.
 */

import { TFile } from "obsidian";
import { moment } from "./moment";
import { IVaultOrganiserPlugin } from "./types";

export interface PathHistoryEntry {
  path: string;
  moved: string;
}

const PATH_HISTORY_KEY = "path-history";

function normalizeHistory(raw: unknown): PathHistoryEntry[] {
  if (!Array.isArray(raw)) return [];

  const result: PathHistoryEntry[] = [];
  for (const item of raw) {
    if (typeof item === "string" && item.trim()) {
      result.push({ path: item.trim(), moved: "" });
      continue;
    }
    if (!item || typeof item !== "object") continue;
    const path = (item as { path?: unknown }).path;
    if (typeof path !== "string" || !path.trim()) continue;
    const moved = (item as { moved?: unknown }).moved;
    result.push({
      path: path.trim(),
      moved: typeof moved === "string" ? moved : "",
    });
  }
  return result;
}

export async function recordPathHistory(
  plugin: IVaultOrganiserPlugin,
  file: TFile,
  oldPath: string
): Promise<void> {
  if (!plugin.settings.trackPathHistory) return;
  if (file.extension !== "md") return;
  if (!oldPath || oldPath === file.path) return;
  if (oldPath.startsWith(".obsidian/")) return;

  const maxEntries = Math.max(1, plugin.settings.pathHistoryMaxEntries ?? 50);

  try {
    await plugin.app.fileManager.processFrontMatter(file, (frontmatter) => {
      const history = normalizeHistory(frontmatter[PATH_HISTORY_KEY]);
      if (history.some((entry) => entry.path === oldPath)) return;

      history.push({
        path: oldPath,
        moved: moment().format("YYYY-MM-DD HH:mm"),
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

export function installPathHistory(plugin: IVaultOrganiserPlugin): void {
  plugin.registerEvent(
    plugin.app.vault.on("rename", (file, oldPath) => {
      if (!(file instanceof TFile)) return;
      void recordPathHistory(plugin, file, oldPath);
    })
  );
}
