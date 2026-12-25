#!/bin/sh
# Linker wrapper passing --compress-relocations to wasm-ld (-1.14 MB raw / -118 KB gz on blood-code.wasm).
# With BLOOD_CODE_NAMES the functions keep their names, for tools/split.mjs.
if [ -n "$BLOOD_CODE_NAMES" ]; then for a; do shift; [ "$a" = --strip-all ] && a=--strip-debug; set -- "$@" "$a"; done; fi
exec "${BLOOD_CODE_REAL_WASM_LD:-wasm-ld}" --compress-relocations "$@"
