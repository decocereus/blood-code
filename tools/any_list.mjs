// Makes src/any_list_tests.blood: every public function that takes only texts (and yes/no, or numbers) is called with awkward ones.
// It is made again before each run, so a new function is covered at once and one that is gone breaks nothing.
//   node tools/any_list.mjs [folder with src and tools]
// A function whose callers have looked at the form first goes into tools/any_skip.txt, with the reason.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'
const at = process.argv[2] ?? '.', skip = new Map(readFileSync(join(at, 'tools/any_skip.txt'), 'utf8').split('\n').filter(l => l && !l.startsWith('#')).map(l => { const [n, ...why] = l.split(' '); return [n, why.join(' ')] }))
const MADE = { str: 'any_said(mut d)', bool: 'd.roll(2) == 0', i64: 'any_i64(mut d)', u64: 'd.roll(12)', f64: 'any_f64(mut d)' }, KNOWN = new Set(Object.keys(MADE)), tests = []
let count = 0
for (const f of readdirSync(join(at, 'src')).filter(f => f.endsWith('.blood') && !/_tests\.blood$|^any_|^parts|^exports/.test(f)).sort()) {
  const lines = []
  for (const m of readFileSync(join(at, 'src', f), 'utf8').matchAll(/^pub fn ([a-z][a-z0-9_]*)\(([^()]*)\)(?: -> ([^{\n]*?))?(?: (?:needs|fails|requires)[^{\n]*)? \{/gm)) {
    const args = m[2].split(',').map(a => a.trim()).filter(Boolean).map(a => a.replace(/ = .*$/, '').split(': ')), fails = /\) (?:-> [^{]*)?fails/.test(m[0])
    if (!args.length || skip.has(m[1]) || !args.some(([, t]) => t === 'str') || args.some(([n, t]) => n.startsWith('mut ') || n.startsWith('move ') || !KNOWN.has(t)) || /needs|requires/.test(m[0]) || fails) continue
    count++; const call = `${m[1]}(${args.map(([, t]) => MADE[t]).join(', ')})`
    lines.push(m[3] ? `        let _ = ${call}` : `        ${call}`)
  }
  if (lines.length) tests.push(`test "any: ${f} takes any text" (seed: u64) {\n    let d = Dice { n: seed * 6700417 + ${f.length * 977 + tests.length} }\n    for _ in 0..4 {\n${lines.join('\n')}\n    }\n}\n`)
}
const to = join(at, 'src/any_list_tests.blood'), text = `namespace blood_code\n\n// Made by tools/any_list.mjs. Do not edit: a reason not to call a function goes into tools/any_skip.txt.\n\n${tests.join('\n')}`
if (!existsSync(to) || readFileSync(to, 'utf8') !== text) writeFileSync(to, text)
console.log(count, 'functions in', tests.length, 'files')
