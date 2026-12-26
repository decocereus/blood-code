#!/usr/bin/env node
// Static JS <-> Blood WASM bridge contract & composer DOM-safety linter.
// Catches unwired dom.tell('J', ...) commands, unhandled app.event(...) names,
// and direct DOM mutations on ProseMirror-owned composer chips.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { VENDORED } from './vendored.mjs'

const root = process.argv[2] ?? join(import.meta.dirname, '..')
const srcDir = join(root, 'src')
const shellDir = join(root, 'shell')

const bloodTells = new Map()
const bloodStrings = new Set()
const jsHandlers = new Set()
const jsEvents = new Map()
const domViolations = []
const goneFiles = []

for (const f of readdirSync(srcDir)) {
  if (!f.endsWith('.blood') || f.endsWith('_tests.blood')) continue
  const lines = readFileSync(join(srcDir, f), 'utf8').split('\n')
  lines.forEach((line, idx) => {
    for (const m of line.matchAll(/\.tell\(\s*'J'\s*,\s*"([^"$]+)"/g)) {
      const k = m[1]
      if (!bloodTells.has(k)) bloodTells.set(k, [])
      bloodTells.get(k).push(`${f}:${idx + 1}`)
    }
    for (const m of line.matchAll(/"([a-zA-Z0-9_.:-]{2,64})"/g)) {
      bloodStrings.add(m[1])
    }
  })
}

// Extract top-level property keys from an object literal starting at `{`
function extractObjKeys(src, openIdx) {
  let depth = 0, i = openIdx, inStr = null, esc = false
  const keys = []
  let lineStart = true
  while (i < src.length) {
    const ch = src[i]
    if (inStr) {
      if (esc) esc = false
      else if (ch === '\\') esc = true
      else if (ch === inStr) inStr = null
      i++; continue
    }
    if (ch === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue }
    if (ch === '/' && src[i + 1] === '*') { i += 2; while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue }
    if (ch === '\'' || ch === '"' || ch === '`') { inStr = ch; i++; continue }
    if (ch === '{') {
      depth++
      if (depth === 1) {
        const rest = src.slice(i + 1)
        const m = rest.match(/^\s*(?:['"]([a-zA-Z0-9_.:-]+)['"]|([a-zA-Z_$][a-zA-Z0-9_$]*))\s*(?::|\(|,|\})/)
        if (m) keys.push(m[1] || m[2])
      }
      i++; continue
    }
    if (ch === '}') {
      depth--
      if (depth === 0) break
      i++; continue
    }
    if (depth === 1 && (ch === ',' || ch === '\n')) {
      const rest = src.slice(i + 1)
      const m = rest.match(/^[ \t]*(?:\/\/[^\n]*\n[ \t]*)*(?:['"]([a-zA-Z0-9_.:-]+)['"]|([a-zA-Z_$][a-zA-Z0-9_$]*))\s*(?::|\(|,|\})/)
      if (m) {
        const k = m[1] || m[2]
        if (k && !['if', 'else', 'for', 'while', 'return', 'const', 'let', 'var', 'try', 'catch'].includes(k)) keys.push(k)
      }
    }
    i++
  }
  return keys
}

// Whether the function around line `at` has left before it when an editor holds the text: `if (d?.pen) { ... return }` above it, in the same block or one
// around it. There a chip is ours to move. A line further out than the guard, in between, ends the block the guard is in.
function leftForPen(lines, at) {
  let from = at
  while (from > 0 && !/^[^\s})\]]/.test(lines[from])) from--
  for (let i = from; i < at; i++) {
    const open = /^(\s*)if \(\w+(?:\?)?\.pen\) \{$/.exec(lines[i])
    if (!open) continue
    const end = lines.findIndex((l, k) => k > i && l === `${open[1]}}`)
    if (end > 0 && end < at && lines[end - 1].trim() === 'return' && !lines.slice(end + 1, at + 1).some(l => l.trim() && l.search(/\S/) < open[1].length)) return true
  }
  return false
}

for (const f of readdirSync(shellDir)) {
  if (!f.endsWith('.js') || VENDORED.has(f)) continue
  const p = join(shellDir, f)
  if (!statSync(p).isFile()) continue
  const text = readFileSync(p, 'utf8')
  for (const m of text.matchAll(/\bextra\s*\[\s*['"]([^'"]+)['"]\s*\]\s*=/g)) jsHandlers.add(m[1])
  for (const m of text.matchAll(/\bextra\.([a-zA-Z0-9_$]+)\s*=/g)) jsHandlers.add(m[1])
  for (const m of text.matchAll(/(?:Object\.assign\(\s*extra\s*,|export\s+const\s+(?:extra|acts)\s*=)\s*\{/g)) {
    for (const k of extractObjKeys(text, m.index + m[0].length - 1)) jsHandlers.add(k)
  }
  // Recognize `const <ident> = { ... }` merged via `Object.assign(extra, <ident>)` (e.g. shell/guest.js `does`)
  for (const m of text.matchAll(/Object\.assign\(\s*extra\s*,\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\)/g)) {
    const decl = new RegExp(`(?:const|let|var)\\s+${m[1]}\\s*=\\s*\\{`)
    const dm = decl.exec(text)
    if (dm) for (const k of extractObjKeys(text, dm.index + dm[0].length - 1)) jsHandlers.add(k)
  }
  // Also recognize `Object.assign(extra, { ... })` with inline arrow/shorthand properties
  for (const m of text.matchAll(/(?:^|\n|\{)\s*['"]([a-zA-Z0-9_.:-]+)['"]\s*:/g)) {
    if (text.includes('Object.assign(extra') || text.includes('export const extra') || text.includes('export const acts')) jsHandlers.add(m[1])
  }
  const lines = text.split('\n')
  lines.forEach((line, idx) => {
    for (const m of line.matchAll(/(?:\bimport\(|\bfrom |\bimport )\s*'\.\/([\w.-]+)'/g)) if (!existsSync(join(shellDir, m[1]))) goneFiles.push(`${f}:${idx + 1}: ${m[1]}`)
    for (const m of line.matchAll(/\b(?:app|bloodCode)\.event\(\s*['"]([a-z][a-zA-Z0-9_:-]+)['"]/g)) {
      const k = m[1]
      if (!jsEvents.has(k)) jsEvents.set(k, [])
      jsEvents.get(k).push(`${f}:${idx + 1}`)
    }
    if (/\b(?:chip|e)\.replaceWith\(|\bchip\.(?:remove\(|(?:inner|outer)HTML\s*=[^=])/.test(line) && f !== 'shell.js' && !leftForPen(lines, idx)) {
      domViolations.push(`${f}:${idx + 1}: ${line.trim()}`)
    }
  })
}

const missingJsHandlers = [...bloodTells.entries()].filter(([k]) => !jsHandlers.has(k)).sort()
const missingBloodEvents = [...jsEvents.entries()].filter(([k]) => {
  if (bloodStrings.has(k)) return false
  // Allow prefix-matched events (e.g. `web-far-` matched via starts_with("web-far-"))
  for (const s of bloodStrings) if (s.endsWith('-') && k.startsWith(s)) return false
  return true
}).sort()

console.log(`Blood J-commands: ${bloodTells.size} | JS extra handlers: ${jsHandlers.size} | JS->Blood events: ${jsEvents.size}`)
if (missingJsHandlers.length) {
  console.log(`\nMissing JS handlers for Blood tell('J', ...) (${missingJsHandlers.length}):`)
  for (const [k, locs] of missingJsHandlers) console.log(`  - ${k}  (${locs.slice(0, 3).join(', ')})`)
}
if (missingBloodEvents.length) {
  console.log(`\nUnhandled JS app.event(...) in Blood (${missingBloodEvents.length}):`)
  for (const [k, locs] of missingBloodEvents) console.log(`  - ${k}  (${locs.slice(0, 3).join(', ')})`)
}
if (domViolations.length) {
  console.log(`\nChips changed in the page while the editor may hold them; use pen.edit(), or leave the function first when there is a pen (${domViolations.length}):`)
  for (const v of domViolations) console.log(`  - ${v}`)
}
if (goneFiles.length) {
  console.log(`\nImports of a file that is not in shell/ (${goneFiles.length}):`)
  for (const v of goneFiles) console.log(`  - ${v}`)
}
if (!missingJsHandlers.length && !missingBloodEvents.length && !domViolations.length && !goneFiles.length) {
  console.log('OK: all J-commands, JS->Blood events, imports, and composer chip mutations clean.')
}
process.exit(missingJsHandlers.length || missingBloodEvents.length || domViolations.length || goneFiles.length ? 1 : 0)
