// Finds what builds and tests left behind in every checkout of this repository, and removes it when asked: node tools/tidy.mjs [--yes] [--days 2] [--gb 8]
// A compiler store takes 0.4 GB after a check and 2.7 after a test run, and grows with every change. `blood cache prune` counts only part of it:
// it left 12.8 of 15.3 GB with --max-gb 1. So a store goes as a whole, once nobody has used it for some days, or once it is too large and at rest.
// Everything here is made again by the next command. dist/, .lab/, links and what else lies in .out/ stay.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readlinkSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const args = process.argv.slice(2), HOUR = 36e5
const number = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]?.trim(), n = Number(v); if (!v || !(n >= 0)) throw Error(`${k} needs a number`); return n }
const days = number('--days', 2), most = number('--gb', 8), yes = args.includes('--yes'), now = Date.now()
const folder = p => { try { return lstatSync(p).isDirectory() } catch { return false } }
const inside = p => { try { return readdirSync(p) } catch { return [] } }
const size = p => Number(/^\d+/.exec(spawnSync('du', ['-sk', p], { encoding: 'utf8' }).stdout)?.[0] ?? 0) / 2 ** 20
// When something in it last changed. The compiler writes into the folders two levels down with every run.
const touched = (p, deep = 2) => { let t; try { t = lstatSync(p).mtimeMs } catch { return 0 } if (deep && folder(p)) for (const n of inside(p)) t = Math.max(t, touched(join(p, n), deep - 1)); return t }
// What the compiler, a build or a test works on stays, also while it waits for its turn. A checkout is left alone as a whole when one of them runs in it,
// or names something in it, from wherever and through whatever link. The shell that called this one is not meant, though it may name them too.
const real = p => { try { return realpathSync(p) } catch { return resolve(p) } }
const holds = (tree, p) => p === tree || p.startsWith(tree + '/')
// The folder a process is in, for each of them. One that cannot be told is missing, unless the process has ended meanwhile.
const places = pids => {
  if (existsSync('/proc/self/cwd')) return new Map(pids.flatMap(p => { try { return [[p, readlinkSync(`/proc/${p}/cwd`)]] } catch (e) { return e.code === 'ENOENT' || e.code === 'ESRCH' ? [[p, '']] : [] } }))
  const ask = tool => spawnSync(tool, ['-nPw', '-a', '-d', 'cwd', '-Fpn', '-p', pids.join()], { encoding: 'utf8', timeout: 2e4 }), at = new Map()
  let out = ask('lsof'), pid; if (out.error?.code === 'ENOENT') out = ask('/usr/sbin/lsof')
  if (!out.error) for (const l of out.stdout.split('\n')) if (l[0] === 'p') pid = l.slice(1); else if (l[0] === 'n') at.set(pid, l.slice(1))
  for (const p of pids) if (!at.has(p)) try { process.kill(Number(p), 0) } catch (e) { if (e.code === 'ESRCH') at.set(p, '') }
  return at
}
const busy = () => {
  const all = execFileSync('ps', ['axww', '-o', 'pid=,ppid=,command='], { encoding: 'utf8', maxBuffer: 2 ** 28 }), own = new Set()
  const every = all.split('\n').map(l => /^\s*(\d+)\s+(\d+) (.*)/.exec(l)).filter(Boolean), up = new Map(every.map(([, pid, parent]) => [pid, parent]))
  for (let p = String(process.pid); p && !own.has(p); p = up.get(p)) own.add(p)
  const rows = every.filter(([, pid, , does]) => !own.has(pid) && /(^|[\s/])blood(\.pl)?(\s|$)|build\.sh|check-all\.sh|store\.sh|e2e\//.test(does)), at = rows.length ? places(rows.map(r => r[1])) : new Map()
  const unknown = rows.some(([, pid]) => !at.has(pid)), builds = rows.some(([, , , does]) => does.includes('build.sh'))
  const named = new Set(rows.flatMap(([, pid, , does]) => [at.get(pid), ...does.split(/[\s='"]+/).filter(w => w.includes('/') || w.startsWith('.')).map(w => resolve(at.get(pid) || '/', w))]).filter(Boolean).map(real))
  return (path, tree) => {
    // A browser is known by the name of its profile, which no other has.
    if (!tree) return every.some(([, pid, , does]) => !own.has(pid) && does.includes(basename(path)))
    // build.sh is told its folder and store where nobody sees it, so a build may be at work in any of them.
    return unknown || builds || every.some(([, pid, , does]) => !own.has(pid) && does.includes(path)) || [...named].some(p => holds(tree, p))
  }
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
const trees = execFileSync('git', ['worktree', 'list', '--porcelain'], { cwd: import.meta.dirname, encoding: 'utf8' }).split('\n').filter(l => l.startsWith('worktree ')).map(l => real(l.slice(9)))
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
