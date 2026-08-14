/**
 * New-note template application (replaces Templater "trigger on file creation").
 *
 * Future: if you need folder-specific templates, regex rules, interactive
 * prompts, user scripts, or tp.web-style dynamic content, Templater may be
 * worth re-enabling. See AGENTS.md § New note templates.
 */

import { moment, TFile, TFolder } from "obsidian";
import { IVaultOrganiserPlugin } from "./types";

const TEMPLATER_DATE_RE = /<%\s*tp\.date\.now\(["']([^"']+)["']\)\s*%>/g;
const TEMPLATER_CURSOR_RE = /<%\s*tp\.file\.cursor\([^)]*\)\s*%>\n?/g;
/** Plain date.now("FORMAT") in templates - expanded via Obsidian's moment export. */
const DATE_NOW_RE = /date\.now\(["']([^"']+)["']\)/g;

const ALWAYS_EXCLUDED_FOLDERS = new Set(["templates"]);

export function shouldSkipNewNoteAutomationForFolder(
  plugin: IVaultOrganiserPlugin,
  folder: TFolder
): boolean {
  if (ALWAYS_EXCLUDED_FOLDERS.has(folder.name)) return true;

  const excluded = new Set(
    plugin.settings.autoDatePrefixExcludeFolders ?? ["scratch"]
  );
  return excluded.has(folder.name);
}

export function shouldSkipNewNoteAutomation(
  plugin: IVaultOrganiserPlugin,
  file: TFile
): boolean {
  if (file.extension !== "md") return true;
  if (file.basename.startsWith("_")) return true;

  const parent = file.parent;
  if (!parent) return true;
  return shouldSkipNewNoteAutomationForFolder(plugin, parent);
}

function expandTemplate(raw: string): string {
  let expanded = raw.replace(TEMPLATER_CURSOR_RE, "");
  const expandDate = (_match: string, fmt: string) => moment().format(fmt);
  expanded = expanded.replace(DATE_NOW_RE, expandDate);
  expanded = expanded.replace(TEMPLATER_DATE_RE, expandDate);
  return expanded;
}

export async function loadNoteTemplate(
  plugin: IVaultOrganiserPlugin
): Promise<string | null> {
  const path = plugin.settings.noteTemplatePath?.trim();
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

/** Template body for a new note, or empty string when none applies. */
export async function getInitialNoteContent(
  plugin: IVaultOrganiserPlugin,
  folder: TFolder
): Promise<string> {
  if (!plugin.settings.applyNoteTemplate) return "";
  if (shouldSkipNewNoteAutomationForFolder(plugin, folder)) return "";
  return (await loadNoteTemplate(plugin)) ?? "";
}

export async function applyNoteTemplateIfEmpty(
  plugin: IVaultOrganiserPlugin,
  file: TFile
): Promise<boolean> {
  if (!plugin.settings.applyNoteTemplate) return false;
  if (shouldSkipNewNoteAutomation(plugin, file)) return false;

  let content: string;
  try {
    content = await plugin.app.vault.read(file);
  } catch {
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

export function installNoteTemplate(plugin: IVaultOrganiserPlugin): void {
  plugin.registerEvent(
    plugin.app.vault.on("create", (abstractFile) => {
      if (!(abstractFile instanceof TFile)) return;
      void applyNoteTemplateIfEmpty(plugin, abstractFile);
    })
  );
}
