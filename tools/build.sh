#!/bin/sh
# Builds dist/, the folder T3 Code loads with View > Use Custom Frontend. OUT names another folder, DB another compiler store.
set -e
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:/opt/homebrew/opt/lld/bin:$PATH" BLOOD_CC=/opt/homebrew/opt/llvm/bin/clang
out="${OUT:-dist}"
mkdir -p "$out/.new"
blood ${DB:+--db "$DB"} build hemo --emit cdylib --target wasm32-unknown-unknown -o "$out/.new/hemo.wasm" "$@"
cp shell/* "$out/.new/"
find "$out" -mindepth 1 -maxdepth 1 ! -name .new -exec rm -rf {} +
mv "$out"/.new/* "$out/" && rmdir "$out/.new"
ls -l "$out" | awk '{print $5, $9}'
