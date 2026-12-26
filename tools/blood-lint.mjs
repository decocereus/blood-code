#!/usr/bin/env node
// Repo-level architectural, performance & safety linter for Blood Code (blood-code).
// Complements Blood 0.0.19's native `blood lint` (which has no custom plugin DSL yet).
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = process.argv[2] ?? join(import.meta.dirname, '..')
const srcDir = join(root, 'src')
const shellDir = join(root, 'shell')

const errors = []
const warnings = []

const LAZY_ONLY_JS = [
  'device_stream.js', 'heic.js', 'panel_pdfjs.js', 'panel_pdfjs_worker.js',
  'diagram.js', 'diagram_math.js', 'panel_sql.js', 'device_view.js',
  'panel_locks.js', 'panel_dmg.js', 'clip.js', 'device_solid.js', 'panel_pdf.js',
]
const LAZY_SET = new Set(LAZY_ONLY_JS)

// 1. Scan production Blood files
let htmlReplaceCount = 0
let ofStrCursorCount = 0
let longLineCount = 0

for (const f of readdirSync(srcDir).sort()) {
  if (!f.endsWith('.blood') || f.endsWith('_tests.blood')) continue
  const text = readFileSync(join(srcDir, f), 'utf8')
  const lines = text.split('\n')
  // These escape the question themselves: a name escaped before shows its `&amp;`.
  lines.forEach((l, i) => { if (/\b(?:v_ask|v_asked|p_menus_confirm)\((?:esc\(|"(?:[^"\\$]|\\.|\$(?!\{esc\())*\$\{esc\()/.test(l) && !/fn (?:v_ask|v_asked|p_menus_confirm)\(/.test(l)) errors.push(`${f}:${i + 1} escapes a name that the question escapes again`) })

  if (/try_box_take<\s*App\s*>|box_new<\s*App\s*>|box_put<\s*App\s*>/.test(text)) {
    errors.push(`src/${f}: direct App value copy in std.hot box (67 KB per call + 200 KB stack); wrap in Vec<App>`)
  }

  lines.forEach((line, idx) => {
    const ln = idx + 1
    const code = line.replace(/\/\/.*$/, '')
    if (/std\.json\.Cursor\.new\(\s*std\.bytes\.of_str\(/.test(code)) {
      ofStrCursorCount++
      errors.push(`src/${f}:${ln}: std.json.Cursor.new(std.bytes.of_str(...)) allocates a full copy; pass str directly (Blood auto-borrows str -> [u8])`)
    }
    if (line.length > 1000) longLineCount++
    for (const _ of code.matchAll(/\.replace\(\s*"</g)) htmlReplaceCount++
  })
}

// 2. Scan handwritten JS shell files for boot/perf regressions
const mainJs = readFileSync(join(shellDir, 'main.js'), 'utf8')
const mainImports = new Map()
for (const m of mainJs.matchAll(/import\(\s*['"](\.\/[a-zA-Z0-9_.-]+\.js)['"]\s*\)/g)) {
  mainImports.set(m[1], (mainImports.get(m[1]) ?? 0) + 1)
}
for (const [mod, count] of mainImports) {
  if (count > 1) errors.push(`shell/main.js: duplicate dynamic import('${mod}') (${count}x)`)
}
if (/fetch\(\s*['"]\.\/blood-code\.wasm['"]\s*\)\)\.arrayBuffer\(\)/.test(mainJs) && !mainJs.includes('compileStreaming')) {
  errors.push(`shell/main.js: fetch('./blood-code.wasm').arrayBuffer() skips streaming compilation & retains 24+ MB buffer; use WebAssembly.compileStreaming`)
}

for (const f of readdirSync(shellDir).sort()) {
  if (!f.endsWith('.js') || LAZY_SET.has(f)) continue
  const p = join(shellDir, f)
  if (!statSync(p).isFile()) continue
  const text = readFileSync(p, 'utf8')
  for (const heavy of LAZY_ONLY_JS) {
    if (f === heavy) continue
    const staticRe = new RegExp(`^\\s*import\\s+[^\\n]*['"]\\./${heavy.replace('.', '\\.')}['"]`, 'm')
    if (staticRe.test(text)) {
      errors.push(`shell/${f}: static import of lazy-only heavy module './${heavy}'; use dynamic import('./${heavy}') on demand`)
    }
  }
}

console.log(`Blood lint metrics: of_str_cursor=${ofStrCursorCount} | html_tag_replaces=${htmlReplaceCount} | lines>1000=${longLineCount}`)
if (warnings.length) {
  console.log('\nWarnings:')
  for (const w of warnings) console.log(`  - ${w}`)
}
if (errors.length) {
  console.log(`\nErrors (${errors.length}):`)
  for (const e of errors) console.log(`  - ${e}`)
  process.exit(1)
}
console.log('OK: all Blood Code architectural & performance lint rules passed.')
