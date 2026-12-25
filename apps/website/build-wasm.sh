#!/bin/sh
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:/opt/homebrew/opt/lld/bin:$PATH"
if [ -x /opt/homebrew/opt/llvm/bin/clang ]; then export BLOOD_CC="${BLOOD_CC:-/opt/homebrew/opt/llvm/bin/clang}"; fi
blood --db .db build circulation --release --opt 3 --lto thin --emit cdylib --target wasm32-unknown-unknown -o static/circulation.wasm
