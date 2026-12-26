#!/usr/bin/env node
// One share of the tests, for a machine of its own: node tools/share.mjs 2/4 [more for blood test]. DB names another compiler store than .db.
// The compiler writes the whole program again for every 512 tests, half a minute each time, so a share should not hold more than that.
// It goes by the names of the tests, for some stand in the files they are about and not in a *_tests.blood. A share that ran fewer than it was given fails.
import { spawnSync } from 'node:child_process'; import { readdirSync, readFileSync } from 'node:fs'; import { join } from 'node:path'
const root = join(import.meta.dirname, '..'), [which, ...more] = process.argv.slice(2), [i, n] = (which ?? '').split('/').map(Number)
if (!(i >= 1 && i <= n)) { console.error('Which share? Like 2/4.'); process.exit(2) }
const names = readdirSync(join(root, 'src')).filter(f => f.endsWith('.blood')).sort()
  .flatMap(f => [...readFileSync(join(root, 'src', f), 'utf8').matchAll(/^\s*(?:@.*\s)?test\s*"((?:[^"\\\n]|\\.)*)"/gm)].map(m => m[1].replace(/\\(.)/g, '$1').replaceAll('$$', '$')))
const mine = names.slice(Math.floor(names.length * (i - 1) / n), Math.floor(names.length * i / n))
if (mine.length > 512) console.warn(`${mine.length} tests in a share: with more shares each would be faster.`)
const r = spawnSync(join(root, 'tools/blood.pl'), ['--db', process.env.DB || '.db', 'test', '--exact', ...mine.flatMap(name => ['-k', name]), ...more], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] })
const said = (r.stdout ?? '') + (r.error?.message ?? ''), ran = Number(said.match(/\bpicked=(\d+)/)?.[1] ?? 0)
console.log(r.status === 0 ? said.trimEnd().split('\n').at(-1) : said)
if (ran !== mine.length) console.error(`Share ${which} has ${mine.length} tests, and ${ran} were picked.`)
process.exitCode = r.status || (ran === mine.length ? 0 : 1)
