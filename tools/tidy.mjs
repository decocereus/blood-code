// Finds what builds and tests left behind in every checkout of this repository, and removes it when asked: node tools/tidy.mjs [--yes] [--days 2] [--gb 8]
// A compiler store takes 0.4 GB after a check and 2.7 after a test run, and grows with every change. `blood cache prune` counts only part of it:
// it left 12.8 of 15.3 GB with --max-gb 1. So a store goes as a whole, once nobody has used it for some days, or once it is too large and at rest.
// Everything here is made again by the next command. dist/, .lab/, links and what else lies in .out/ stay.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const args = process.argv.slice(2), HOUR = 36e5
const number = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const n = Number(args[i + 1]); if (!(n >= 0) || args[i + 1] === undefined) throw Error(`${k} needs a number`); return n }
const days = number('--days', 2), most = number('--gb', 8), yes = args.includes('--yes'), now = Date.now()
const folder = p => { try { return lstatSync(p).isDirectory() } catch { return false } }
const inside = p => { try { return readdirSync(p) } catch { return [] } }
const size = p => Number(/^\d+/.exec(spawnSync('du', ['-sk', p], { encoding: 'utf8' }).stdout)?.[0] ?? 0) / 2 ** 20
// When something in it last changed. The compiler writes into the folders two levels down with every run.
const touched = (p, deep = 2) => { let t; try { t = lstatSync(p).mtimeMs } catch { return 0 } if (deep && folder(p)) for (const n of inside(p)) t = Math.max(t, touched(join(p, n), deep - 1)); return t }
const running = execFileSync('ps', ['-axww', '-o', 'command='], { encoding: 'utf8', maxBuffer: 2 ** 28 })

const found = []
const look = (path, idle, why, big = Infinity) => {
  if (!folder(path) || running.includes(path)) return
  const rest = now - touched(path), gb = size(path)
  if (rest >= idle) found.push({ path, gb, why: why(rest) })
  else if (gb > big && rest >= HOUR) found.push({ path, gb, why: `over ${big} GB` })
}
const trees = execFileSync('git', ['worktree', 'list', '--porcelain'], { cwd: import.meta.dirname, encoding: 'utf8' }).split('\n').filter(l => l.startsWith('worktree ')).map(l => l.slice(9))
const unused = rest => `not used for ${Math.floor(rest / 24 / HOUR)} days`
for (const tree of trees) {
  for (const n of inside(tree)) if (n === '.db' || n.startsWith('.db-')) look(join(tree, n), days * 24 * HOUR, unused, most)
  for (const n of inside(join(tree, '.out'))) if (existsSync(join(tree, '.out', n, 'blood-code.wasm'))) look(join(tree, '.out', n), days * 24 * HOUR, unused)
}
// Browser profiles of tests that were killed before they could remove them.
for (const n of inside(tmpdir())) if (/^blood-code-(e2e|corpus)-chrome-\w{6}$/.test(n)) look(join(tmpdir(), n), HOUR, () => 'left by a test')

found.sort((a, b) => b.gb - a.gb)
const few = found.filter(f => f.gb >= 0.05), rest = found.filter(f => f.gb < 0.05), sum = all => all.reduce((n, f) => n + f.gb, 0).toFixed(1)
for (const f of few) console.log(`${f.gb.toFixed(1).padStart(6)} GB  ${f.path}  (${f.why})`)
if (rest.length) console.log(`${sum(rest).padStart(6)} GB  ${rest.length} small ones, most of them browser profiles`)
if (yes) for (const f of found) rmSync(f.path, { recursive: true, force: true })
console.log(!found.length ? 'Nothing to remove.' : yes ? `Removed ${sum(found)} GB.` : `${sum(found)} GB can go: node tools/tidy.mjs --yes`)
