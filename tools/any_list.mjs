// Makes src/any_list_tests.blood: every function that takes only texts (and yes/no, or numbers) is called with awkward ones. Of the private ones those that cut a text.
// The texts are loose signs, and the words the function itself looks for with letters of several bytes between them: that is where a cut goes wrong.
// Run it after adding, changing or removing such a function; check-all.sh says when the list is old.
//   node tools/any_list.mjs [folder with src and tools] [--check]
// A function whose callers have looked at the form first goes into tools/any_skip.txt, with the reason.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'
const words = process.argv.slice(2).filter(a => a !== '--check'), check = process.argv.includes('--check')
const at = words[0] ?? '.', skip = new Set(readFileSync(join(at, 'tools/any_skip.txt'), 'utf8').split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split(' ')[0]))
const MADE = { bool: 'd.roll(2) == 0', i64: 'any_i64(mut d)', u64: 'd.roll(12)', f64: 'any_f64(mut d)' }, KNOWN = new Set([...Object.keys(MADE), 'str', 'view str']), TEXT = new Set(['str', 'view str']), ESCAPE = /\\(?:[\\nrt"']|u\{(?!0*1\})[\da-fA-F]+\})/g, files = []
let count = 0
const CUTS = /\.\.[^\]]*\]|\.byte\(/
/** What a function looks for, as Blood writes it: its short texts and signs, and the words of a list. */
function looksFor(body) {
  const out = new Set()
  for (const m of body.matchAll(/"((?:[^"\\\n]|\\.)*)"|'(\\?.)'/g)) {
    const text = m[2] ? (m[2] === '"' ? '\\"' : m[2] === "\\'" ? "'" : m[2]) : m[1]
    for (const w of /^[\w-]+( [\w-]+)+$/.test(text) ? text.split(' ') : [text]) if (w.trim() && w.length <= 24 && !/\$|\\|\(\)|[{}] | [{}|]/.test(w.replace(ESCAPE, ''))) out.add(w)
  }
  return [...out].slice(0, 40)
}
for (const f of readdirSync(join(at, 'src')).filter(f => f.endsWith('.blood') && !/_tests\.blood$|^any_|^parts|^exports/.test(f)).sort()) {
  const lines = [], source = readFileSync(join(at, 'src', f), 'utf8')
  for (const m of source.matchAll(/^(pub |priv )?fn ([a-z][a-z0-9_]*)\(([^()]*)\)(?: -> ([^{\n]*?))?(?: (?:needs|fails|requires)[^{\n]*)? \{/gm)) {
    const args = m[3].split(',').map(a => a.trim()).filter(Boolean).map(a => a.replace(/ = .*$/, '').split(': '))
    if (!args.some(([, t]) => TEXT.has(t)) || skip.has(m[2]) || args.some(([n, t]) => /^(mut|move) /.test(n) || !KNOWN.has(t)) || /\) [^{]*\b(needs|requires|fails)\b/.test(m[0])) continue
    const line = source.indexOf('\n', m.index), body = source.slice(m.index, /\}\s*$/.test(source.slice(m.index, line)) ? line : source.indexOf('\n}\n', m.index))
    const cuts = CUTS.test(body)
    if (m[1] !== 'pub ' && !cuts) continue
    count++; const near = cuts ? looksFor(body).join('\\u{1}') : '', call = `${m[2]}(${args.map(([, t]) => TEXT.has(t) ? (near ? `any_near(mut d, "${near}")` : 'any_said(mut d)') : MADE[t]).join(', ')})`
    lines.push(m[4] ? `        let _ = ${call}` : `        ${call}`)
  }
  if (lines.length) files.push({ f, n: lines.length, code: `priv fn any_of_${f.slice(0, -6)}(seed: u64) {\n    let d = Dice { n: seed * 6700417 + ${f.length * 977 + files.length} }\n    for _ in 0..8 {\n${lines.join('\n')}\n    }\n}\n` })
}
// A test for each hundred functions or so, not one for each file: the compiler writes the whole program again for every 512 tests, which takes it half a minute.
// Nothing is lost by it, for a crash names the function and its line.
const tests = []
for (let i = 0; i < files.length;) {
  const from = i; let n = 0
  while (i < files.length && n < 100) n += files[i++].n
  const some = files.slice(from, i), name = x => x.f.slice(0, -6)
  tests.push(`${some.map(x => x.code).join('\n')}\ntest "any: ${name(some[0])} to ${name(some.at(-1))} take any text" (seed: u64) {\n${some.map(x => `    any_of_${name(x)}(seed)`).join('\n')}\n}\n`)
}
const to = join(at, 'src/any_list_tests.blood'), text = `namespace blood_code\n\n// Made by tools/any_list.mjs. Do not edit: a reason not to call a function goes into tools/any_skip.txt.\n\n${tests.join('\n')}`
const old = !existsSync(to) || readFileSync(to, 'utf8') !== text
if (old && check) { console.error('src/any_list_tests.blood is old: run node tools/any_list.mjs'); process.exit(1) }
if (old) writeFileSync(to, text)
console.log(count, 'functions of', files.length, 'files in', tests.length, 'tests')
