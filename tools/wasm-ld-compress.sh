#!/bin/sh
# Linker wrapper passing --compress-relocations to wasm-ld (-1.14 MB raw / -118 KB gz on blood-code.wasm).
exec "${BLOOD_CODE_REAL_WASM_LD:-wasm-ld}" --compress-relocations "$@"
