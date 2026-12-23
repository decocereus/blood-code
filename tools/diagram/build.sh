#!/bin/sh
# Writes shell/diagram.js and shell/diagram_math.js, the only library code in the page. Run it to take a newer version of one.
# The versions are the ones T3 Code uses. Both files are loaded by shell/media.js when a diagram needs them.
set -e
cd "$(dirname "$0")"
here=$PWD; tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp diagram.js diagram_math.js "$tmp/"; cd "$tmp"
echo '{"private":true}' > package.json
bun add --exact --ignore-scripts pele@1.8.0 dompurify@3.4.17 katex@0.18.10 >/dev/null 2>&1
notice() { echo "/*! $1"; cat "node_modules/$2/LICENSE"; echo "*/"; }
bun build diagram.js --target browser --minify --outfile a.js >/dev/null
bun build diagram_math.js --target browser --minify --outfile b.js >/dev/null
{ notice "pele 1.8.0, https://pele.run" pele; echo "/*! DOMPurify 3.4.17, (c) Cure53 and other contributors, Apache License 2.0 or Mozilla Public License 2.0, https://github.com/cure53/DOMPurify/blob/3.4.17/LICENSE */"; cat a.js; } > "$here/../../shell/diagram.js"
{ notice "KaTeX 0.18.10, https://katex.org" katex; cat b.js; } > "$here/../../shell/diagram_math.js"
ls -l "$here"/../../shell/diagram*.js | awk '{print $5, $9}'
