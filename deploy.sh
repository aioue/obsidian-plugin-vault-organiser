#!/usr/bin/env bash
# Rebuild and deploy vault-organiser into one or more Obsidian vaults.
#
# Target resolution (first match wins for each vault, all sources combined):
#   1. CLI args:          ./deploy.sh ~/notes ~/other-vault
#   2. deploy-targets.local (one vault root per line; copy from deploy-targets.example)
#   3. OBSIDIAN_VAULT_ROOT env var (single vault root)
#
# Each target is the vault root directory that contains .obsidian/
set -euo pipefail

export PATH="/opt/homebrew/bin:${PATH:-/usr/bin:/bin}"
PLUGIN_SRC="$(cd "$(dirname "$0")" && pwd)"
ARTIFACTS=(main.js manifest.json styles.css)
TARGETS=()

add_target() {
  local root="${1%/}"
  [[ -n "$root" ]] || return 0
  [[ "$root" =~ ^# ]] && return 0
  local seen=0 t
  for t in "${TARGETS[@]:-}"; do
    [[ "$t" == "$root" ]] && seen=1 && break
  done
  [[ "$seen" -eq 0 ]] && TARGETS+=("$root")
}

for arg in "$@"; do
  add_target "$arg"
done

if [[ -f "$PLUGIN_SRC/deploy-targets.local" ]]; then
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%%#*}"
    line="$(echo "$line" | xargs)"
    add_target "$line"
  done < "$PLUGIN_SRC/deploy-targets.local"
fi

if [[ -n "${OBSIDIAN_VAULT_ROOT:-}" ]]; then
  add_target "$OBSIDIAN_VAULT_ROOT"
fi

if [[ ${#TARGETS[@]} -eq 0 ]]; then
  cat <<EOF
No deploy targets configured.

  ./deploy.sh /path/to/vault-root [/another/vault ...]
  cp deploy-targets.example deploy-targets.local   # then edit paths
  OBSIDIAN_VAULT_ROOT=/path/to/vault ./deploy.sh

Vault root = directory containing .obsidian/ (not the .obsidian folder itself).
EOF
  exit 1
fi

cd "$PLUGIN_SRC"
npm run build

for VAULT_ROOT in "${TARGETS[@]}"; do
  DEST="$VAULT_ROOT/.obsidian/plugins/vault-organiser"
  if [[ ! -d "$VAULT_ROOT/.obsidian" ]]; then
    echo "⚠ Skipping $VAULT_ROOT (no .obsidian directory)" >&2
    continue
  fi
  mkdir -p "$DEST"
  for f in "${ARTIFACTS[@]}"; do
    cp "$PLUGIN_SRC/$f" "$DEST/"
  done
  touch "$DEST/.hotreload"
  echo "✓ Deployed to $DEST"
done

echo "Reload Obsidian (Cmd+R) or use hot-reload plugin."
