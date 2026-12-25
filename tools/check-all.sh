#!/bin/sh
# Unified verification & lint gate for Blood Code (blood-code).
set -e
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
echo "==> 1. JS syntax checks"
for f in shell/shell.js shell/main.js shell/device.js shell/talk.js shell/work.js shell/comp.js shell/linked.js shell/chat_cite.js shell/mark.js shell/ride*.js; do
  node --check "$f"
done
echo "==> 2. Static JS<->Blood bridge contract linter"
node tools/bridge-check.mjs
echo "==> 3. Blood architectural & performance linter"
node tools/blood-lint.mjs
node tools/icons.mjs --check
node tools/has.mjs --check
echo "==> 4. Blood type & ownership check"
blood --db .db check
(cd ride && blood --db ../.db-ride check)
echo "ALL STATIC GATES PASSED."
