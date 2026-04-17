#!/usr/bin/env bash
# Rebuild and redeploy vault-organiser into the vault(s)
set -e

export PATH="/opt/homebrew/bin:$PATH"
PLUGIN_SRC="/Users/tom/src/github/obsidian-plugin-vault-organiser"
DESTINATIONS=(
  "/Users/tom/notes/notes/.obsidian/plugins/vault-organiser"
  "/Users/tom/notes/plugin-development/.obsidian/plugins/vault-organiser"
)

cd "$PLUGIN_SRC"
npm run build

for DEST in "${DESTINATIONS[@]}"; do
  mkdir -p "$DEST"
  cp main.js manifest.json styles.css "$DEST/"
  # Sentinel file that tells the hot-reload plugin to watch this plugin
  touch "$DEST/.hotreload"
  echo "✓ Deployed to $DEST"
done

echo "  Reload Obsidian (Cmd+R) or use hot-reload plugin."
