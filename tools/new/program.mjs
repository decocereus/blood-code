// What `blood lint --dead` says about our own code: definitions that nothing reaches or only tests reach, tests that check nothing, and names nobody reads.
// Its report also lists some 2,400 definitions of the packages, and always ends in 1. This leaves them out.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const RULES = ['assertless_test', 'conditional_assert', 'unused_local'], short = n => n.replace(/^blood_code\./, '')
const KEEP = 'tools/new/dead_keep.txt'

export function find(tree, base, db) {
  const r = spawnSync(join(import.meta.dirname, '../blood.pl'), ['--db', db, 'lint', '--dead', '--json'], { cwd: tree, encoding: 'utf8', maxBuffer: 1 << 29, stdio: ['ignore', 'pipe', 'inherit'] })
  let said
  try { said = JSON.parse(r.stdout) } catch { throw Error(`blood lint --dead did not run in ${tree}:\n${r.error ?? r.stdout.slice(-2000)}`) }
  if (!said.dead && said.diagnostics?.length) throw Error(`the program in ${tree} does not compile: ${said.diagnostics[0].message ?? JSON.stringify(said.diagnostics[0])}`)
  if (!Array.isArray(said.dead?.dead) || !Array.isArray(said.dead.test_only) || !Array.isArray(said.findings)) throw Error('blood lint --dead --json looks different from what this script reads. Has the version of Blood changed?')
  const ours = d => d.file.startsWith('src/'), found = []
  const add = (list, what) => { for (const d of list.filter(ours)) found.push({ key: `dead ${short(d.name)}`, at: `${d.file}:${d.line}`, say: `${short(d.name)} (${d.lines} lines): ${what}, call it from the app, or put it into ${KEEP} with the reason.` }) }
  add(said.dead.dead, 'nothing uses it. Delete it')
  add(said.dead.test_only, 'only tests use it. Delete it with the tests that only call it')

  // These tests call every function with made-up text. That none of them stops is what they check.
  const text = new Map(readdirSync(join(tree, 'src')).filter(f => /_tests\.blood$/.test(f)).map(f => [f, readFileSync(join(tree, 'src', f), 'utf8')]))
  for (const f of said.findings.filter(f => RULES.includes(f.rule))) {
    const name = short(f.def_name), file = f.span?.file ?? [...text].filter(([, t]) => t.includes(`test "${name}"`)).map(([n]) => `src/${n}`)[0] ?? 'src'
    if (f.rule === 'assertless_test' && /^src\/any_\w+_tests\.blood$/.test(file)) continue
    const line = f.span?.line ?? ((text.get(file.slice(4)) ?? '').split(`test "${name}"`)[0].split('\n').length)
    found.push({ key: `${f.rule} ${name} ${f.rule === 'unused_local' ? f.message : ''}`, at: `${file}:${line}`, say: `${f.message.replaceAll('blood_code.', '')}. To do: ${f.suggestion}.` })
  }
  return { looked: said.dead.dead_count + said.dead.test_only_count + said.findings.length, found }
}

/** What dead_keep.txt lets stay, and what is wrong with the list itself. */
export function keep(root, found) {
  const p = join(root, KEEP), lines = existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')) : [], kept = new Set(), wrong = []
  const dead = new Set(found.map(f => f.key))
  for (const l of lines) {
    const [, name, why] = l.match(/^(\S+)\s*(.*)$/)
    if (!why) wrong.push({ key: `keep ${name}`, at: KEEP, say: `${name} has no reason. Write one after the name.` })
    else if (!dead.has(`dead ${name}`)) wrong.push({ key: `keep ${name}`, at: KEEP, say: `${name} is used now, or gone. Take it off the list.` })
    else kept.add(`dead ${name}`)
  }
  return { kept, wrong }
}
