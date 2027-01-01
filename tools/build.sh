#!/bin/sh
# Builds dist/, the folder T3 Code loads with View > Use Custom Frontend. OUT names another folder, DB another compiler store.
set -e
cd "$(dirname "$0")/.."
turns="$PWD/tools/blood.pl"; blood() { "$turns" "$@"; }
export PATH="/opt/homebrew/opt/lld/bin:$PATH" BLOOD_CC="${BLOOD_CC:-/opt/homebrew/opt/llvm/bin/clang}"
# On Linux: the clang on the PATH, and Rust's own wasm-ld when no lld is installed.
[ -x "$BLOOD_CC" ] || BLOOD_CC=$(command -v clang) || { echo "clang is missing" >&2; exit 1; }
# Blood writes `getelementptr nuw`. An older clang only says "expected type" to that, after more than a minute.
printf 'define ptr @f(ptr %%p) {\n  %%q = getelementptr nuw i8, ptr %%p, i64 1\n  ret ptr %%q\n}\n' | "$BLOOD_CC" -x ir -c -o /dev/null - 2>/dev/null || { echo "Blood needs clang 19 or later, and $BLOOD_CC is older. Name another one with BLOOD_CC." >&2; exit 1; }
command -v wasm-ld >/dev/null || for d in "$HOME"/.rustup/toolchains/*/lib/rustlib/*/bin/gcc-ld; do [ ! -x "$d/wasm-ld" ] || PATH="$d:$PATH"; done
REAL_WASM_LD=$(command -v wasm-ld || true)
if [ -n "$REAL_WASM_LD" ] && [ -x tools/wasm-ld-compress.sh ]; then
  export BLOOD_CODE_REAL_WASM_LD="$REAL_WASM_LD" BLOOD_WASM_LD="$(pwd)/tools/wasm-ld-compress.sh"
fi
out="${OUT:-dist}"
opt="${OPT:-z}"
lto="${LTO:-thin}"
# Nothing of a build that broke off stays.
rm -rf "$out/.new"; mkdir -p "$out/.new"
# The engines and fonts of Office files are not in Git. First, so that a build without a network says so at once.
node tools/office_get.mjs "$out/.new"
# With Binaryen's wasm-split the program is cut in two, by the names of its functions. Without it, it stays one file.
if command -v wasm-split >/dev/null 2>&1; then export BLOOD_CODE_NAMES=1; fi
# When nothing it is made of has changed, the program of an earlier build is used again, with its packed copies. FRESH=1 builds it anyway.
name() { node tools/kept.mjs "$opt" "$lto" "$WHOLE" "$@"; }
key=$(name "$@")
kept=".out/.program/$key"
# Packs run side by side. `packed` waits for all of them and fails if one did.
packs=
pack() { "$@" & packs="$packs $!"; }
packed() { for p in $packs; do wait "$p"; done; packs=; }
if [ -z "$FRESH" ] && [ -f "$kept/blood-code.wasm" ]; then
  echo "program $key: nothing changed, used again"
  touch "$kept"; cp "$kept"/* "$out/.new/"
else
  blood ${DB:+--db "$DB"} build blood-code --release --opt "$opt" --lto "$lto" --emit cdylib --target wasm32-unknown-unknown -o "$out/.new/blood-code.wasm" "$@"
  # The ride into Blood Mode is a program of its own, fetched only when it plays.
  new="$(cd "$out/.new" && pwd)" ride_cc="$(pwd)/tools/ride-cc.sh"
  case "$DB" in /*) ride_db="$DB-ride" ;; *) ride_db="$(pwd)/${DB:-.db}-ride" ;; esac
  (cd ride && RIDE_CC="$BLOOD_CC" BLOOD_CC="$ride_cc" BLOOD_CODE_NAMES= blood --db "$ride_db" build blood-ride --release --opt 3 --emit cdylib --target wasm32-unknown-unknown -o "$new/ride.wasm")
  if [ -n "$BLOOD_CODE_NAMES" ] && [ -z "$WHOLE" ]; then node tools/split.mjs "$out/.new"; fi
  for f in "$out"/.new/blood-code*.wasm "$out/.new/ride.wasm"; do
    if command -v brotli >/dev/null 2>&1; then pack brotli -f -q 9 -k "$f"; fi
    if command -v gzip >/dev/null 2>&1; then pack gzip -f -9 -k "$f"; fi
  done
fi
cp shell/* "$out/.new/"
icons=$(node tools/icons.mjs --folder)
cp "$icons/style/icons.css" "$out/.new/blood-icons.css"
cp "$icons/pack/blood-icons.txt" "$out/.new/"
cat "$icons/LICENSE" "$icons/NOTICE" > "$out/.new/BLOOD-ICONS-LICENSES"
if [ ! -f "$out/.new/blood-icons.txt.br" ] && command -v brotli >/dev/null 2>&1; then pack brotli -f -q 11 -k "$out/.new/blood-icons.txt"; fi
packed
# Kept for the next build, in one move so that nobody finds half of it. The last three stay.
# Not when someone changed the source while the compiler was reading it: nobody can say what this program was made of.
if { [ ! -f "$kept/blood-code.wasm" ] || [ -n "$FRESH" ]; } && [ "$(name "$@")" = "$key" ]; then
  half=".out/.program/.$key.$$"; mkdir -p "$half"
  cp "$out"/.new/blood-code*.wasm* "$out"/.new/ride.wasm* "$half/"; [ ! -f "$out/.new/blood-icons.txt.br" ] || cp "$out/.new/blood-icons.txt.br" "$half/"
  rm -rf "$kept"; mv "$half" "$kept"
  ls -t .out/.program | tail -n +4 | while read -r old; do rm -rf ".out/.program/${old:?}"; done
fi
node tools/stamp.mjs "$out/.new"
find "$out" -mindepth 1 -maxdepth 1 ! -name .new -exec rm -rf {} +
mv "$out"/.new/* "$out/" && rmdir "$out/.new"
ls -l "$out" | awk '{print $5, $9}'
