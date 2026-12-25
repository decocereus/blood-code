#!/bin/bash
# pr.sh <name> <command...>: runs it on this commit, then on the sources of a real pull request (#12) with what the first run left
n=$1; shift
.github/measure/took.sh "$n-cold" "$@" || exit 1
git fetch -q --depth=1 origin fix/text-crashes && git checkout -q FETCH_HEAD -- src package.blood package.lock && git diff --cached --stat | tail -1
.github/measure/took.sh "$n-pr" "$@"
