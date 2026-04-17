#!/usr/bin/env bash
# Watch src/ and styles.css for changes and rebuild + deploy automatically.
# Requires fswatch: brew install fswatch
set -e

export PATH="/opt/homebrew/bin:$PATH"
PLUGIN_SRC="/Users/tom/src/github/obsidian-plugin-vault-organiser"

if ! command -v fswatch &>/dev/null; then
  echo "fswatch not found — install with: brew install fswatch"
  exit 1
fi

echo "Watching $PLUGIN_SRC/src and styles.css — Ctrl-C to stop"

# Track whether a build is already running to avoid overlapping builds
BUILDING=0

rebuild() {
  if [ "$BUILDING" -eq 1 ]; then return; fi
  BUILDING=1
  echo "[$(date '+%H:%M:%S')] Change detected — rebuilding..."
  bash "$PLUGIN_SRC/deploy.sh" && echo "[$(date '+%H:%M:%S')] Done." || echo "[$(date '+%H:%M:%S')] Build failed."
  BUILDING=0
}

fswatch -o "$PLUGIN_SRC/src" "$PLUGIN_SRC/styles.css" | while read -r _; do
  rebuild
done
