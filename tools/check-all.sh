#!/bin/sh
# Unified verification & lint gate for Blood Code (blood-code). Without the compiler it takes some seconds.
# DB names another compiler store than .db, BASE another commit than origin/main for what must not be new (tools/new.mjs).
set -e
cd "$(dirname "$0")/.."
turns="$PWD/tools/blood.pl"; blood() { "$turns" "$@"; }
export PATH="$HOME/.blood/bin:$PATH"
echo "==> 1. JS syntax checks"
find shell e2e tools -name node_modules -prune -o \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -P 8 -n 1 node --check
echo "==> 2. Static JS<->Blood bridge contract linter"
node tools/bridge-check.mjs
echo "==> 3. Blood architectural & performance linter"
node tools/blood-lint.mjs
node tools/icons.mjs --check
node tools/has.mjs --check
echo "==> 4. Nothing new that nobody reaches, that may crash or that is not used"
node tools/new.mjs events cuts js copies
echo "==> 5. Blood type & ownership check"
blood --db "${DB:-.db}" check
echo "==> 6. No new dead code, no new test that checks nothing"
node tools/new.mjs program
echo "ALL STATIC GATES PASSED."
