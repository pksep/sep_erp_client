#!/bin/sh
set -eu

# All client replicas share the release directory with the rollout observer.
# During initial installation a container without this mount can still serve the ERP.
root=/var/lib/erp-updates
[ -d "$root" ] || exit 0
mkdir -p "$root/assets"
# Nginx serves the new image only after its complete hashed asset set is available.
# Parallel replicas can stage identical files without exposing partial writes.
cd /usr/share/nginx/html/assets
find . -type f -exec sh -ec '
  root=$1
  shift
  for source do
    target="$root/$source"
    mkdir -p "$(dirname "$target")"
    if [ -f "$target" ]; then
      cmp -s "$source" "$target" || { echo "Asset hash collision: $source" >&2; exit 1; }
      touch "$target"
      continue
    fi
    tmp=$(mktemp "$target.XXXXXX")
    cp "$source" "$tmp"
    chmod 644 "$tmp"
    if ! ln "$tmp" "$target"; then cmp -s "$source" "$target"; fi
    rm -f "$tmp"
  done
' archive "$root/assets" {} +

version=$(sed -n 's/.*<meta name="erp-release" content="\([0-9.]*\)".*/\1/p' /usr/share/nginx/html/index.html)
if printf '%s\n' "$version" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$'; then
  mkdir -p "$root/inventory"
  list=$(mktemp "$root/inventory/.new-XXXXXX")
  find . -type f | sed 's@^\./@@' > "$list"
  chmod 644 "$list"
  mv "$list" "$root/inventory/$version"
fi
