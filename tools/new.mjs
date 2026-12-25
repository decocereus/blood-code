#!/usr/bin/env node
// Fails on what this checkout adds since it left main: dead code, events nobody sends, risky cuts in texts, tests that check nothing, unused JavaScript.
// What was there before never fails, and there is no list of it that could be edited: the same checks look at the merge base, and only what they do not
// find there counts. Changes that are not committed count too.
//   node tools/new.mjs [events] [cuts] [js] [copies] [program]    all of them without a name. `program` runs the compiler
//   BASE=<branch or commit> compares with another one than origin/main, DB=<store> names another compiler store than .db
// It ends in 1 when something is new, and in 2 when a check could not run. A check that did not run never counts as passed.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..'), self = import.meta.filename
const ALL = ['events', 'cuts', 'js', 'copies', 'program'], WARN = new Set(['copies'])

function git(...args) {
  const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 })
  if (r.error || r.status) throw Error(`git ${args[0]}: ${(r.error?.message ?? r.stderr).trim()}`)
  return r.stdout.trim()
}
const look = (tree, name, base, db) => new Promise((done, fail) => {
  const p = spawn(process.execPath, [self, '--on', tree, name, base, db], { stdio: ['ignore', 'pipe', 'pipe'] })
  let out = '', err = ''
  p.stdout.on('data', d => { out += d }); p.stderr.on('data', d => { err += d; if (/waiting for a turn/.test(d)) process.stderr.write(d) }); p.on('error', fail)
  p.on('close', code => { try { if (code) throw Error(err.match(/^Error: ([\s\S]*?)\n    at /m)?.[1] ?? err); done(JSON.parse(out)) } catch (e) { fail(Error(`${name} did not run: ${e.message}`)) } })
})

async function main() {
  const asked = process.argv.slice(2), names = asked.length ? asked : ALL, ref = process.env.BASE || 'origin/main', db = resolve(root, process.env.DB || '.db')
  for (const n of names) if (!ALL.includes(n)) throw Error(`there is no check "${n}", only ${ALL.join(', ')}`)
  let base
  try { base = git('merge-base', ref, 'HEAD') } catch (e) { throw Error(`cannot find where this branch left ${ref} (${e.message}). Fetch it with its history, or name another commit with BASE=.`) }
  const tmp = mkdtempSync(join(tmpdir(), 'blood-new-')), was = join(tmp, 'base')
  const stop = () => { rmSync(tmp, { recursive: true, force: true }); process.exit(130) }
  process.once('SIGINT', stop); process.once('SIGTERM', stop)
  try {
    if (names.some(n => n === 'js' || n === 'copies')) (await import('./new/npm.mjs')).install()
    mkdirSync(was)
    const there = git('ls-tree', '--name-only', base).split('\n').filter(f => ['src', 'shell', 'tools', 'e2e', 'package.blood', 'package.lock', 'workspace.blood'].includes(f))
    git('archive', '-o', join(tmp, 'base.tar'), base, ...there)
    if (spawnSync('tar', ['-xf', join(tmp, 'base.tar'), '-C', was]).status) throw Error('tar could not unpack the merge base')
    const done = await Promise.all(names.map(async name => {
      const t = performance.now()
      const [before, now, note] = name === 'copies' ? [[], await look(root, name, base, db)] : name === 'program' ? await program(base, was, db) : await Promise.all([look(was, name, base, db), look(root, name, base, db)])
      // A finding goes by what it is, not by its line, so that code can move.
      const left = new Map()
      for (const f of before) left.set(f.key, (left.get(f.key) ?? 0) + 1)
      const fresh = now.filter(f => { const n = left.get(f.key) ?? 0; left.set(f.key, n - 1); return n < 1 })
      return { name, before, now, fresh, note, s: ((performance.now() - t) / 1000).toFixed(1) }
    }))
    let bad = 0
    for (const { name, before, now, fresh, note, s } of done) {
      const only = WARN.has(name)
      console.log(`${name}: ${note ?? (only ? `${fresh.length} new, only a warning` : `${fresh.length} new, ${before.length} at the merge base, ${now.length} here`)} (${s} s)`)
      for (const f of fresh) console.log(`  ${f.at}: ${f.say}`)
      if (!only) bad += fresh.length
    }
    if (bad) console.log(`\n${bad} to fix. They are new since ${base.slice(0, 9)}, where this branch left ${ref}.`)
    process.exitCode = bad ? 1 : 0
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}

/** The merge base has to be compiled too. What was found there is kept in .out/, by its commit and by what makes the answer. */
async function program(base, was, db) {
  const made = ['src', 'package.blood', 'package.lock', 'workspace.blood', 'tools/new']
  if (!git('diff', '--name-only', base, '--', ...made) && !git('ls-files', '--others', '--exclude-standard', '--', ...made)) return [[], [], 'the program is the one at the merge base']
  const { keep } = await import('./new/program.mjs')
  const pin = readFileSync(join(root, 'workspace.blood'), 'utf8'), key = createHash('sha256').update(base).update(pin).update(readFileSync(join(import.meta.dirname, 'new/program.mjs'))).digest('hex').slice(0, 20)
  const file = join(root, `.out/new/${key}.json`), known = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
  // Its own copy of the store, so that the two do not refuse each other. The compiler takes over what both have in common.
  if (!known) {
    for (const part of ['k2', 'k2-cache', 'k2-objects']) if (existsSync(join(db, part))) cpSync(join(db, part), join(was, '.db', part), { recursive: true, mode: 2 /* COPYFILE_FICLONE */, filter: p => !/checkout-.*\.main$/.test(p) })
    if (existsSync(join(root, '.blood'))) cpSync(join(root, '.blood'), join(was, '.blood'), { recursive: true })
    // The merge base may be older than the pin.
    if (!/toolchain:/.test(readFileSync(join(was, 'workspace.blood'), 'utf8'))) writeFileSync(join(was, 'workspace.blood'), pin)
  }
  const [before, now] = await Promise.all([known ?? look(was, 'program', base, join(was, '.db')), look(root, 'program', base, db)])
  if (!known) { mkdirSync(join(root, '.out/new'), { recursive: true }); writeFileSync(`${file}.${process.pid}`, JSON.stringify(before)); renameSync(`${file}.${process.pid}`, file) }
  const { kept, wrong } = keep(root, now)
  return [before, [...now.filter(f => !kept.has(f.key)), ...wrong]]
}

// One check on one tree, in a process of its own: node tools/new.mjs --on <tree> <check> <base> <store>
if (process.argv[2] === '--on') {
  const [, , , tree, name, base, db] = process.argv
  const { looked, found } = (await import(`./new/${name}.mjs`)).find(tree, base, db)
  if (!looked) throw Error(`${name} saw nothing at all in ${tree}`)
  process.stdout.write(JSON.stringify(found)); process.exitCode = 0
} else await main().catch(e => { console.error(`new: ${e.message}`); process.exitCode = 2 })
