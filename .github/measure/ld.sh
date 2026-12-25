#!/bin/sh
# In place of wasm-ld: says how long the link took. LD_MORE adds arguments.
s=$(date +%s); /usr/bin/env wasm-ld-21 "$@" $LD_MORE; c=$?; echo "LINK $(( $(date +%s) - s )) s, exit $c, $LD_MORE" >> "$GITHUB_WORKSPACE/link.txt"
echo "$@" | tr ' ' '\n' | grep -aE '^--?(thin|lto|O|threads|mllvm|j)' | sort -u | tr '\n' ' ' >> "$GITHUB_WORKSPACE/link.txt"; echo >> "$GITHUB_WORKSPACE/link.txt"; exit $c
