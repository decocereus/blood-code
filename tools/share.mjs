#!/usr/bin/env node
// One share of the tests, for a machine of its own: node tools/share.mjs 2/4 [more for blood test]. DB names another compiler store than .db.
// The compiler writes the whole program again for every 512 tests, half a minute each time, so a share should not hold more than that.
// The names come from the compiler, so no test can be missed for the way it is written. A share that ran fewer than it was given fails.
import { spawnSync } from 'node:child_process'; import { join } from 'node:path'
const root = join(import.meta.dirname, '..'), [which, ...more] = process.argv.slice(2), [i, n] = (which ?? '').split('/').map(Number)
if (!(Number.isInteger(i) && Number.isInteger(n) && i >= 1 && i <= n)) { console.error('Which share? Like 2/4.'); process.exit(2) }
const blood = (...args) => { const r = spawnSync(join(root, 'tools/blood.pl'), ['--db', process.env.DB || '.db', 'test', ...args], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] })
  return { ok: r.status === 0, said: (r.stdout ?? '') + (r.error?.message ?? '') } }
const count = (said, what) => Number(said.match(new RegExp(`\\b${what}=(\\d+)`))?.[1] ?? -1)
const list = blood('--list'), all = [...list.said.matchAll(/^\w+\.(.+) \(depth \d+, \w+\) \w+$/gm)].map(m => m[1]).sort()
if (!list.ok || !all.length || all.length !== count(list.said, 'listed')) { console.error(list.said, `\nRead ${all.length} names in the list of the tests.`); process.exit(1) }
// Two tests of one name go to the same share, for a name picks both.
const names = [...new Set(all)], mine = new Set(names.slice(Math.floor(names.length * (i - 1) / n), Math.floor(names.length * i / n))), due = all.filter(name => mine.has(name)).length
if (due > 512) console.warn(`${due} tests in a share: with more shares each would be faster.`)
const run = blood('--exact', ...[...mine].flatMap(name => ['-k', name]), ...more), ran = count(run.said, 'picked')
console.log(run.ok ? run.said.trimEnd().split('\n').at(-1) : run.said)
if (ran !== due) console.error(`Share ${which} has ${due} tests, and ${ran} were picked.`)
process.exitCode = run.ok && ran === due ? 0 : 1
