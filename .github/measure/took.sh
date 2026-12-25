#!/bin/bash
# took.sh <name> <command...>: runs it, and says how long it took and how much memory all blood processes held together at the peak, with swap.
name=$1; shift
peak=$(mktemp); echo 0 > "$peak"
used() { awk '/^MemTotal/{t=$2} /^MemAvailable/{a=$2} /^SwapTotal/{st=$2} /^SwapFree/{sf=$2} END{print int((t-a+st-sf)/1024)}' /proc/meminfo; }
before=$(used)
( while :; do n=$(used); [ "$n" -le "$(cat "$peak")" ] || echo "$n" > "$peak"; sleep 0.3; done ) & watch=$!
s=$(date +%s.%N); "$@" > "$name.log" 2>&1; code=$?; e=$(date +%s.%N)
kill $watch
line=$(printf '%s | exit %s | %.0f s | peak %s MB (machine at rest %s)' "$name" "$code" "$(echo "$e - $s" | bc)" "$(cat "$peak")" "$before")
echo "TOOK $line"; echo "- $line" >> "$GITHUB_STEP_SUMMARY"
grep -aE 'passed|failed|error|refused|unknown' "$name.log" | grep -av '^  pass' | tail -15
echo "::group::end of $name.log"; tail -60 "$name.log"; echo "::endgroup::"
exit $code
