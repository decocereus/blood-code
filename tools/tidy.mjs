// Finds what builds and tests left behind in every checkout of this repository, and removes it when asked: node tools/tidy.mjs [--yes] [--days 2] [--gb 8]
// A compiler store takes 0.4 GB after a check and 2.7 after a test run, and grows with every change. `blood cache prune` counts only part of it:
// it left 12.8 of 15.3 GB with --max-gb 1. So a store goes as a whole, once nobody has used it for some days, or once it is too large and at rest.
// Everything here is made again by the next command. dist/, .lab/, links and what else lies in .out/ stay.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readlinkSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const args = process.argv.slice(2), HOUR = 36e5
const number = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]?.trim(), n = Number(v); if (!v || !(n >= 0)) throw Error(`${k} needs a number`); return n }
const days = number('--days', 2), most = number('--gb', 8), yes = args.includes('--yes'), now = Date.now()
const folder = p => { try { return lstatSync(p).isDirectory() } catch { return false } }
const inside = p => { try { return readdirSync(p) } catch { return [] } }
const size = p => Number(/^\d+/.exec(spawnSync('du', ['-sk', p], { encoding: 'utf8' }).stdout)?.[0] ?? 0) / 2 ** 20
// When something in it last changed. The compiler writes into the folders two levels down with every run.
const touched = (p, deep = 2) => { let t; try { t = lstatSync(p).mtimeMs } catch { return 0 } if (deep && folder(p)) for (const n of inside(p)) t = Math.max(t, touched(join(p, n), deep - 1)); return t }
// What the compiler, a build or a test works on stays, also while it waits for its turn. Most name their store from the folder they are in, so a
// checkout in which one of them runs is left alone as a whole. The shell that called this one is not meant, though it may name them too.
const busy = () => {
  const all = execFileSync('ps', ['axww', '-o', 'pid=,ppid=,command='], { encoding: 'utf8', maxBuffer: 2 ** 28 }), pids = [], own = new Set()
  const rows = all.split('\n').map(l => /^\s*(\d+)\s+(\d+) (.*)/.exec(l) ?? []), up = new Map(rows.map(([, pid, parent]) => [pid, parent]))
  for (let p = String(process.pid); p && !own.has(p); p = up.get(p)) own.add(p)
  for (const [, pid, , does] of rows) if (!own.has(pid) && /(^|[\s/])blood(\.pl)?(\s|$)|build\.sh|check-all\.sh|store\.sh|e2e\//.test(does ?? '')) pids.push(pid)
  let at = []
  if (existsSync('/proc/self/cwd')) at = pids.map(p => { try { return readlinkSync(`/proc/${p}/cwd`) } catch { return '' } })
  else if (pids.length) at = (spawnSync('lsof', ['-a', '-d', 'cwd', '-Fn', '-p', pids.join()], { encoding: 'utf8' }).stdout ?? '').split('\n').filter(l => l[0] === 'n').map(l => l.slice(1))
  return (path, tree) => rows.some(([, pid, , does]) => !own.has(pid) && does?.includes(path)) || !!tree && at.some(d => d === tree || d.startsWith(tree + '/'))
}
const running = busy()

const found = []
const look = (path, idle, why, tree, big = Infinity) => {
  if (!folder(path)) return
  if (running(path, tree)) return void kept.add(tree ?? path)
  const rest = now - touched(path), gb = size(path)
  if (rest >= idle) found.push({ path, tree, gb, why: why(rest) })
  else if (gb > big && rest >= HOUR) found.push({ path, tree, gb, why: `over ${big} GB` })
}
const kept = new Set()
const trees = execFileSync('git', ['worktree', 'list', '--porcelain'], { cwd: import.meta.dirname, encoding: 'utf8' }).split('\n').filter(l => l.startsWith('worktree ')).map(l => l.slice(9))
const unused = rest => `not used for ${Math.floor(rest / 24 / HOUR)} days`
for (const tree of trees) {
  for (const n of inside(tree)) if (n === '.db' || n.startsWith('.db-')) look(join(tree, n), days * 24 * HOUR, unused, tree, most)
  for (const n of inside(join(tree, '.out'))) if (existsSync(join(tree, '.out', n, 'blood-code.wasm'))) look(join(tree, '.out', n), days * 24 * HOUR, unused, tree)
}
// Browser profiles of tests that were killed before they could remove them.
for (const n of inside(tmpdir())) if (/^blood-code-(e2e|corpus)-chrome-\w{6}$/.test(n)) look(join(tmpdir(), n), HOUR, () => 'left by a test')

found.sort((a, b) => b.gb - a.gb)
const few = found.filter(f => f.tree), rest = found.filter(f => !f.tree), sum = all => all.reduce((n, f) => n + f.gb, 0).toFixed(1)
for (const f of few) console.log(`${f.gb.toFixed(1).padStart(6)} GB  ${f.path}  (${f.why})`)
if (rest.length) console.log(`${sum(rest).padStart(6)} GB  ${rest.length} browser profiles left by tests`)
if (kept.size) console.log(`Left alone, because something runs there: ${[...kept].join(', ')}`)
// It took a while to measure all this, and something may have started since.
const gone = []
if (yes) for (let i = 0, now; i < found.length; i++) { if (i % 20 === 0 || found[i].tree) now = busy(); if (now(found[i].path, found[i].tree)) continue; rmSync(found[i].path, { recursive: true, force: true }); gone.push(found[i]) }
console.log(!found.length ? 'Nothing to remove.' : yes ? `Removed ${sum(gone)} GB.${gone.length < found.length ? ` ${found.length - gone.length} are in use by now and stay.` : ''}` : `${sum(found)} GB can go: node tools/tidy.mjs --yes`)
