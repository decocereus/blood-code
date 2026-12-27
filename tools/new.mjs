#!/usr/bin/env node
// Fails on what this checkout adds since it left main: dead code, events nobody sends, risky cuts in texts, tests that check nothing, unused JavaScript.
// What was there before never fails, and there is no list of it that could be edited: the same checks look at the merge base, and only what they do not
// find there counts. Changes that are not committed count too.
//   node tools/new.mjs [events] [cuts] [js] [copies] [program]    all of them without a name. `program` runs the compiler
//   BASE=<branch or commit> compares with another one than origin/main, DB=<store> names another compiler store than .db
// It ends in 1 when something is new, and in 2 when a check could not run. A check that did not run never counts as passed.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..'), self = import.meta.filename
const ALL = ['events', 'cuts', 'js', 'copies', 'program'], WARN = new Set(['copies'])

const git = (...args) => gitWith({}, ...args)
function gitWith(env, ...args) {
  const r = spawnSync('git', ['-C', root, ...args], { env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 1 << 28 })
  if (r.error || r.status) throw Error(`git ${args[0]}: ${(r.error?.message ?? r.stderr).trim()}`)
  return r.stdout.trim()
}
// What runs now. Each one leads a process group of its own, so that what it started can be stopped with it.
const running = new Set()
let tmp, stopping = 0
/** Runs a command and gives what it printed. Once the run is being stopped nothing starts, and nothing comes back. */
const start = (name, cmd, args, opts = {}) => new Promise((done, fail) => {
  if (stopping) return
  const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], detached: true, ...opts })
  let out = '', err = ''
  running.add(p); p.on('error', e => { running.delete(p); fail(e) })
  p.stdout.on('data', d => { out += d }); p.stderr.on('data', d => { err += d; if (/waiting for a turn|^Installing/.test(d)) process.stderr.write(d) })
  p.on('close', (code, signal) => {
    running.delete(p); if (stopping) return running.size || leave()
    if (code === 0) return done(out)
    // What Node says of an error begins with the place in the file. Before it stands what the command itself said, as blood.pl does when it cannot start.
    const [, own, why] = err.match(/^([\s\S]*?)^file:\/\/[\s\S]*?^Error: ([\s\S]*?)\n    at /m) ?? [, err, signal ?? `it ended in ${code}`]
    fail(Error(`${name} did not run: ${[why, own.replace(/^waiting for a turn.*\n/gm, '').trim().slice(-2000)].filter(Boolean).join('\n')}`))
  })
})
const tell = signal => { for (const p of running) try { process.kill(-p.pid, signal) } catch { /* it has just ended */ } }
const clear = () => { if (tmp) rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }) }
const leave = () => { clear(); process.exit(stopping) }
/** The first signal asks everything that runs to end, a second one does not ask. */
function stop(signal, n) {
  tell(stopping ? 'SIGKILL' : 'SIGTERM')
  stopping = 128 + n
  if (!running.size) leave()
}
const look = async (tree, name, base, db) => JSON.parse(await start(name, process.execPath, [self, '--on', tree, name, base, db, tmp]))

/** The files that have another name now: old -> new. In a copy of the index files that Git does not know yet can be added, and the real one stays as it is. */
function renamed(base) {
  const index = { GIT_INDEX_FILE: join(tmp, 'index') }
  copyFileSync(resolve(root, git('rev-parse', '--git-path', 'index')), index.GIT_INDEX_FILE)
  gitWith(index, 'add', '--intent-to-add', '.')
  return new Map(gitWith(index, '-c', 'core.quotePath=false', 'diff', '-M', '--diff-filter=R', '--name-status', base).split('\n').filter(Boolean).map(l => l.split('\t').slice(1)))
}

/** What was not there at the merge base. A finding goes by what it is, not by its line, so that code can move. Its file may have another name now, and so may
    the function around a cut: the same cut in the same file is the old one when the old function is gone from there. */
function fresh(before, now, moved) {
  const here = file => moved.get(file) ?? file, place = f => f.at.replace(/:\d+$/, ''), left = new Map()
  for (const f of before) { const k = `${here(f.file)} ${f.key}`; left.set(k, [...left.get(k) ?? [], f]) }
  const rest = now.filter(f => !left.get(`${f.file} ${f.key}`)?.pop()), old = [...left.values()].flat().filter(f => f.of)
  const gone = (name, file) => !readFileSync(join(root, file), 'utf8').split(/\b(?:fn|const|test) /).some(t => t.startsWith(name) && !/^[\w.]/.test(t.slice(name.length)))
  return rest.filter(f => {
    const i = f.of ? old.findIndex(o => o.of.cut === f.of.cut && here(place(o)) === place(f) && gone(o.of.name, place(f))) : -1
    if (i >= 0) old.splice(i, 1)
    return i < 0
  })
}

async function main() {
  const asked = process.argv.slice(2), names = asked.length ? asked : ALL, ref = process.env.BASE || 'origin/main', db = resolve(root, process.env.DB || '.db')
  for (const n of names) if (!ALL.includes(n)) throw Error(`there is no check "${n}", only ${ALL.join(', ')}`)
  let base
  try { base = git('merge-base', ref, 'HEAD') } catch (e) { throw Error(`cannot find where this branch left ${ref} (${e.message}). Fetch it with its history, or name another commit with BASE=.`) }
  // On the disk of the checkout, where a copy of the store shares its blocks with the first one.
  mkdirSync(join(root, '.out/new'), { recursive: true })
  tmp = mkdtempSync(join(root, '.out/new/run-'))
  const was = join(tmp, 'base')
  process.on('SIGHUP', stop); process.on('SIGINT', stop); process.on('SIGTERM', stop)
  try {
    const { installed, installing } = await import('./new/npm.mjs')
    if (names.some(n => n === 'js' || n === 'copies') && !installed()) await start('npm', ...installing(join(root, '.out/new/npm.lock')))
    mkdirSync(was)
    const there = git('ls-tree', '--name-only', base).split('\n').filter(f => ['src', 'shell', 'tools', 'e2e', 'package.blood', 'package.lock', 'workspace.blood'].includes(f))
    git('archive', '-o', join(tmp, 'base.tar'), base, ...there)
    if (spawnSync('tar', ['-xf', join(tmp, 'base.tar'), '-C', was]).status) throw Error('tar could not unpack the merge base')
    const moved = renamed(base)
    const done = await Promise.all(names.map(async name => {
      const t = performance.now()
      const [before, now, note] = name === 'copies' ? [[], await look(root, name, base, db)] : name === 'program' ? await program(base, was, db) : await Promise.all([look(was, name, base, db), look(root, name, base, db)])
      return { name, before, now, added: fresh(before, now, moved), note, s: ((performance.now() - t) / 1000).toFixed(1) }
    }))
    let bad = 0
    for (const { name, before, now, added, note, s } of done) {
      const only = WARN.has(name)
      console.log(`${name}: ${note ?? (only ? `${added.length} new, only a warning` : `${added.length} new, ${before.length} at the merge base, ${now.length} here`)} (${s} s)`)
      for (const f of added) console.log(`  ${f.at}: ${f.say}`)
      if (!only) bad += added.length
    }
    if (bad) console.log(`\n${bad} to fix. They are new since ${base.slice(0, 9)}, where this branch left ${ref}.`)
    process.exitCode = bad ? 1 : 0
  } finally { tell('SIGTERM'); clear() }
}

/** The merge base has to be compiled too. What was found there is kept in .out/, by its commit and by what makes the answer. */
async function program(base, was, db) {
  const made = ['src', 'package.blood', 'package.lock', 'workspace.blood', 'tools/new']
  if (!git('diff', '--name-only', base, '--', ...made) && !git('ls-files', '--others', '--exclude-standard', '--', ...made)) return [[], [], 'the program is the one at the merge base']
  const { keep } = await import('./new/program.mjs')
  const pin = readFileSync(join(root, 'workspace.blood'), 'utf8'), key = createHash('sha256').update(base).update(pin).update(process.env.BLOOD_TOOLCHAIN ?? '').update(readFileSync(join(import.meta.dirname, 'new/program.mjs'))).digest('hex').slice(0, 20)
  const file = join(root, `.out/new/${key}.json`), known = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
  // Its own copy of the store, so that the two do not refuse each other. The compiler takes over what both have in common.
  if (!known) {
    const oldPin = readFileSync(join(was, 'workspace.blood'), 'utf8')
    // The merge base may be older than the pin.
    if (!/toolchain:/.test(oldPin)) writeFileSync(join(was, 'workspace.blood'), pin)
    // Only reuse the store when the merge base uses the same Blood toolchain; a newer store vintage cannot be read by an older compiler.
    if (!/toolchain:/.test(oldPin) || oldPin === pin) {
      for (const part of ['k2', 'k2-cache', 'k2-objects']) if (existsSync(join(db, part))) cpSync(join(db, part), join(was, '.db', part), { recursive: true, mode: 2 /* COPYFILE_FICLONE */, filter: p => !/checkout-.*\.main$/.test(p) })
    }
    if (existsSync(join(root, '.blood'))) cpSync(join(root, '.blood'), join(was, '.blood'), { recursive: true })
    if (existsSync(join(was, 'package.lock')) && existsSync(join(root, 'package.lock')) && readFileSync(join(was, 'package.lock'), 'utf8') !== readFileSync(join(root, 'package.lock'), 'utf8')) {
      await start('base pkg fetch', join(import.meta.dirname, 'blood.pl'), ['pkg', 'fetch'], { cwd: was })
    }
  }
  const [before, now] = await Promise.all([known ?? look(was, 'program', base, join(was, '.db')), look(root, 'program', base, db)])
  if (!known) { writeFileSync(`${file}.${process.pid}`, JSON.stringify(before)); renameSync(`${file}.${process.pid}`, file) }
  const { kept, wrong } = keep(root, now)
  return [before, [...now.filter(f => !kept.has(f.key)), ...wrong]]
}

// One check on one tree, in a process of its own: node tools/new.mjs --on <tree> <check> <base> <store> <folder for what it writes>
if (process.argv[2] === '--on') {
  const [, , , tree, name, base, db, out] = process.argv
  const { looked, found } = (await import(`./new/${name}.mjs`)).find(tree, base, db, out)
  if (!looked) throw Error(`${name} saw nothing at all in ${tree}`)
  process.stdout.write(JSON.stringify(found)); process.exitCode = 0
} else await main().catch(e => { console.error(`new: ${e.message}`); process.exitCode = 2 })
