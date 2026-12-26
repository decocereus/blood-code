#!/bin/sh
# Gives you a compiler store of your own that already knows the program: ./tools/store.sh <name>, then tools/blood.pl --db .db-<name> check, or DB=.db-<name> ./tools/build.sh
# It copies the types and compiled functions of the store used last, from this checkout or another worktree of it. On APFS, Btrfs and XFS the copy shares
# its blocks with the first one and takes no time. What changed since is compiled as always. FROM=<store> names another one to copy.
# Test programs and their results stay behind: they are large, and hold only in the folder they were made in.
set -e
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
case "$1" in ''|*[!A-Za-z0-9_-]*) sed -n 2p "$0"; exit 1 ;; esac
to=".db-$1"
[ ! -e "$to" ] || { echo "$to is there already."; exit 0; }
cold() { rm -rf "$half"; echo "$to starts empty: $1"; exit 0; }
half=".db-.$1.$$"; trap 'rm -rf "$half"' EXIT
# The store of the program, not of another one in this repository, by the folder the compiler wrote into it.
from="$FROM"
[ -n "$from" ] || from=$(git worktree list --porcelain | sed -n 's/^worktree //p' | while read -r tree; do
  for s in "$tree"/.db "$tree"/.db-*; do
    if [ -f "$s/k2/HEAD" ] && [ "$(cat "$s/k2-cache/checkout-root.main" 2>/dev/null)" = "$tree" ]; then printf '%s\n' "$s"; fi
  done
done | while read -r s; do printf '%s %s\n' "$(stat -f %m "$s/k2/HEAD" 2>/dev/null || stat -c %Y "$s/k2/HEAD")" "$s"; done | sort -rn | head -1 | cut -d' ' -f2-)
[ -n "$from" ] || cold "no other store to copy"
[ -f "$from/k2/HEAD" ] || cold "$from is not a store"
if [ "$(uname)" = Darwin ]; then share=-cR; else share="--reflink=always -R"; fi
# A store that a command is writing to right now is no use: what it looks like must be the same before and after.
look() { (cd "$from" && find k2 k2-cache -type f -exec ls -ln {} + | cksum); }
before=$(look); mkdir "$half"
for part in k2 k2-cache k2-objects; do [ ! -d "$from/$part" ] || cp $share "$from/$part" "$half/" 2>/dev/null || cold "this disk cannot share blocks"; done
[ "$before" = "$(look)" ] || cold "$from is in use"
# Where the first one lives. The compiler writes it anew.
rm -f "$half"/k2-cache/checkout-*.main
mv "$half" "$to"
echo "$to starts from $from"
