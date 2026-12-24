#!/bin/sh
# Changes Blood Code while someone is using it. An agent runs these; src/graft.blood tells it to.
#   begin              remembers the source as it is now, so this change alone can be undone
#   apply ID "TITLE"   checks, tests, builds and starts the change, then puts it live in dist/
#   undo ID            puts back the build and the source from before the last change
set -e
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
G=.graft; mkdir -p "$G"
fail() { echo "NOT LIVE: $1" >&2; exit 1; }
until mkdir "$G/lock" 2>/dev/null; do
  [ -z "$(find "$G/lock" -maxdepth 0 -mmin +3 2>/dev/null)" ] || { rmdir "$G/lock"; continue; }
  sleep 1
done
trap 'rmdir "$G/lock" 2>/dev/null' EXIT
copy() { rm -rf "$1"; mkdir -p "$1"; cp -R src shell tools blood-icons workspace.blood package.blood package.lock "$1/"; }
publish() { mkdir -p dist; rsync -a --delete --exclude index.html "$1/" dist/; cp "$1/index.html" dist/.index && mv dist/.index dist/index.html; }
last() { ls "$G" | grep -E '^[0-9]+$' | sort -n | tail -1; }
case "$1" in
begin) copy "$G/base"; echo "Ready. Make the change, then run apply." ;;
apply)
  [ -n "$2" ] && [ -n "$3" ] || fail 'say which change: apply ID "what changed"'
  [ -d "$G/base" ] || fail "run ./tools/graft.sh begin before changing anything"
  mkdir -p "$G/log"
  blood --db .db-graft-test test > "$G/log/test" 2>&1 & tests=$!
  # The compiler may never finish testing what it cannot build, so nothing here waits for that.
  OUT="$G/out" DB=.db-graft ./tools/build.sh > "$G/log/build" 2>&1 || { kill $tests 2>/dev/null; tail -40 "$G/log/build"; fail "it does not build"; }
  i=0; while kill -0 $tests 2>/dev/null; do [ $i -lt 360 ] || kill $tests; i=$((i + 1)); sleep .5; done
  wait $tests || { grep -vE '^(ok|pass)' "$G/log/test" | tail -40; fail "a test does not pass"; }
  node tools/boot.mjs "$G/out" "$2" "$3" || fail "it builds but does not start"
  n=$(( $(last || echo 0) + 1 )); mkdir -p "$G/$n"
  [ ! -d dist ] || cp -R dist "$G/$n/dist"
  copy "$G/now.$$"
  (cd "$G" && diff -ruN base "now.$$" > "$n/patch") || true
  rm -rf "$G/now.$$"; printf '%s\n' "$3" > "$G/$n/title"
  publish "$G/out"
  for old in $(ls "$G" | grep -E '^[0-9]+$' | sort -n | sed '$d' | tail -r 2>/dev/null | tail -n +20); do rm -rf "${G:?}/$old"; done
  echo "Live: $3" ;;
undo)
  n=$(last); [ -n "$n" ] && [ -d "$G/$n/dist" ] || fail "there is nothing to undo"
  state=undone
  if [ -s "$G/$n/patch" ]; then
    if patch -R -p1 -s -f --dry-run < "$G/$n/patch" > "$G/undo.log" 2>&1; then patch -R -p1 -s -f < "$G/$n/patch"; find src shell tools blood-icons -name '*.orig' -newer "$G/undo.log" -delete; else state=stuck; fi
  fi
  node tools/boot.mjs "$G/$n/dist" "$2" "$(cat "$G/$n/title")" "$state"
  publish "$G/$n/dist"; rm -rf "$G/undone"; mv "$G/$n" "$G/undone"
  echo "Back to before: $(cat "$G/undone/title") ($state)" ;;
*) sed -n 2,5p "$0"; exit 1 ;;
esac
