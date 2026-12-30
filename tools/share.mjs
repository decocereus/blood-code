#!/usr/bin/env node
// One share of the tests, for a machine of its own: node tools/share.mjs 2/4 [more for blood test]. DB names another compiler store than .db.
// The compiler writes the whole program again for every 512 tests, half a minute each time, so a share should not hold more than that.
// It goes by the names of the tests, for some stand in the files they are about and not in a *_tests.blood. A share that ran fewer than it was given fails.
// --check compares those names with the list of the compiler, so that none is left out of all shares. A share does not ask for that list itself: with an
// empty store the compiler checks the whole program first, which takes a minute, and check-all.sh has done that anyway.
import { spawnSync } from 'node:child_process'; import { readdirSync, readFileSync } from 'node:fs'; import { join } from 'node:path'
const root = join(import.meta.dirname, '..'), [which, ...more] = process.argv.slice(2), [i, n] = (which ?? '').split('/').map(Number)
const blood = (...args) => { const r = spawnSync(join(root, 'tools/blood.pl'), ['--db', process.env.DB || '.db', 'test', ...args], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] })
  return { ok: r.status === 0, said: (r.stdout ?? '') + (r.error?.message ?? '') } }
const count = (said, what) => Number(said.match(new RegExp(`\\b${what}=(\\d+)`))?.[1] ?? -1)
const names = readdirSync(join(root, 'src')).filter(f => f.endsWith('.blood')).sort()
  .flatMap(f => [...readFileSync(join(root, 'src', f), 'utf8').matchAll(/^\s*(?:@.*\s)?test\s*"((?:[^"\\\n]|\\.)*)"/gm)].map(m => m[1].replace(/\\(.)/g, '$1').replaceAll('$$', '$')))
if (which === '--check') {
  const { ok, said } = blood('--list'), all = [...said.matchAll(/^\w+\.(.+) \(depth \d+, \w+\)(?: \w+)?$/gm)].map(m => m[1])
  if (!ok || !all.length || all.length !== count(said, 'listed')) { console.error(said, `\nRead ${all.length} names in the list of the compiler.`); process.exit(1) }
  const less = (a, b) => { const left = [...b]; return a.filter(x => { const at = left.indexOf(x); if (at >= 0) left.splice(at, 1); return at < 0 }) }
  const missed = less(all, names), extra = less(names, all)
  for (const name of missed) console.error(`No share runs this test, or two have its name: ${name}`)
  for (const name of extra) console.error(`The compiler has no such test: ${name}`)
  if (!missed.length && !extra.length) console.log(`shares: all ${all.length} tests are in one`)
  process.exit(missed.length || extra.length ? 1 : 0)
}
if (!(Number.isInteger(i) && Number.isInteger(n) && i >= 1 && i <= n)) { console.error('Which share? Like 2/4.'); process.exit(2) }
const mine = names.slice(Math.floor(names.length * (i - 1) / n), Math.floor(names.length * i / n))
if (mine.length > 512) console.warn(`${mine.length} tests in a share: with more shares each would be faster.`)
const { ok, said } = blood('--exact', ...mine.flatMap(name => ['-k', name]), ...more), ran = count(said, 'picked')
console.log(ok ? said.trimEnd().split('\n').at(-1) : said)
if (ran !== mine.length) console.error(`Share ${which} has ${mine.length} tests, and ${ran} were picked.`)
process.exitCode = ok && ran === mine.length ? 0 : 1
