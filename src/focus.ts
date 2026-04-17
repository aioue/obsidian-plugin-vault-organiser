import { TFile, WorkspaceLeaf, MarkdownView } from "obsidian";
import { around } from "monkey-around";
import { IVaultOrganiserPlugin } from "./types";

/**
 * Focus an existing tab that already has this file open, instead of
 * opening a duplicate.  Returns true if an existing leaf was found and
 * focused (caller should then skip opening a new one).
 */
export function focusExistingLeaf(
  plugin: IVaultOrganiserPlugin,
  file: TFile
): boolean {
  const { workspace } = plugin.app;

  let existingLeaf: WorkspaceLeaf | null = null;

  workspace.iterateAllLeaves((leaf) => {
    if (existingLeaf) return;
    const view = leaf.view;
    if (view instanceof MarkdownView && view.file?.path === file.path) {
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

/**
 * Install a monkey-patch on WorkspaceLeaf.prototype.openFile so that
 * any attempt to open a file that is already visible in another leaf
 * redirects to that leaf instead.
 *
 * Returns an uninstaller function.
 */
export function installFocusExistingPatch(plugin: IVaultOrganiserPlugin): () => void {
  const { workspace } = plugin.app;
  const uninstall = around(workspace.constructor.prototype, {
    openLinkText(
      original: (
        linktext: string,
        sourcePath: string,
        newLeaf?: unknown,
        openViewState?: unknown
      ) => Promise<void>
    ) {
      return async function (
        this: typeof workspace,
        linktext: string,
        sourcePath: string,
        newLeaf?: unknown,
        openViewState?: unknown
      ): Promise<void> {
        // Only intercept when NOT explicitly requesting a new pane/split
        if (newLeaf && newLeaf !== false) {
          return original.call(this, linktext, sourcePath, newLeaf, openViewState);
        }

        // Only intercept if the feature is enabled
        if (!plugin.settings.focusExistingTab) {
          return original.call(this, linktext, sourcePath, newLeaf, openViewState);
        }

        // Resolve the link to a TFile
        const file = plugin.app.metadataCache.getFirstLinkpathDest(
          linktext.split("#")[0],  // strip heading anchors
          sourcePath
        );

        if (file instanceof TFile) {
          if (focusExistingLeaf(plugin, file)) return;
        }

        return original.call(this, linktext, sourcePath, newLeaf, openViewState);
      };
    },
  });

  return uninstall;
}
