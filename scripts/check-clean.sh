#!/usr/bin/env bash
# Fails if the repository contains binaries, configs, keys or secret-looking
# content. Runs in CI on every push and pull request (.github/workflows/hygiene.yml).
set -euo pipefail
cd "$(dirname "$0")/.."
fail=0
files="$(git ls-files 2>/dev/null || find . -type f -not -path './.git/*')"
while IFS= read -r f; do
  [[ -z "$f" ]] && continue
  case "$f" in
    *.exe|*.zip|*.dll|*.conf|*.toml|*.ini|*.key|*.pem|*.p12|*.pfx|*.ovpn|.env|.env.*|*/.env|config.json|*/config.json|pending.json|*/pending.json|state.json|*/state.json|known_hosts|*/known_hosts|id_rsa*|id_ed25519*)
      echo "not allowed in this repo: $f" >&2; fail=1 ;;
  esac
done <<< "$files"
patterns=(
  '-----BEGIN [A-Z ]*PRIVATE KEY-----'
  '"(private_key|access_token|license|endpoint_pub_key)"[[:space:]]*:[[:space:]]*"[^"[:space:]]{12,}"'
  'PrivateKey[[:space:]]*=[[:space:]]*[A-Za-z0-9+/]{42,}={0,2}'
  'vless://[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}@'
)
for p in "${patterns[@]}"; do
  if hits="$(printf '%s\n' "$files" | grep -v '^scripts/check-clean.sh$' | tr '\n' '\0' | xargs -0 grep -a -l -E -- "$p" 2>/dev/null)"; then
    echo "secret-looking content ($p) in: $hits" >&2; fail=1
  fi
done
[[ $fail -eq 0 ]] && echo "Repository is clean." || { echo "Hygiene check failed." >&2; exit 1; }
