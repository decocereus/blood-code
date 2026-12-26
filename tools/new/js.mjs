// JavaScript nobody uses: names that are declared, imported or given and never read, and code after a return. oxlint finds it.
// The comments that switch oxlint off count as findings of their own.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { VENDORED } from '../vendored.mjs'
import { fromNpm } from './npm.mjs'

const WHERE = ['shell', 'tools', 'e2e'], RULES = ['no-unused-vars', 'no-unreachable', 'no-dupe-keys']

export function find(tree) {
  const skip = [...VENDORED].map(f => `shell/${f}`)
  const r = spawnSync(fromNpm('oxlint'), ['--disable-nested-config', '--no-ignore=vcs', '-A', 'all', ...RULES.flatMap(n => ['-D', n]), ...[...skip, '**/node_modules/**'].flatMap(f => ['--ignore-pattern', f]), '-f', 'json', ...WHERE], { cwd: tree, encoding: 'utf8', maxBuffer: 1 << 28 })
  if (r.error || r.status > 1) throw Error(`oxlint did not run: ${r.error ?? r.stderr + r.stdout}`)
  const said = JSON.parse(r.stdout)
  const found = said.diagnostics.map(d => ({ file: d.filename, key: d.message, at: `${d.filename}:${d.labels?.[0]?.span.line ?? 1}`, say: `${d.message}${/never|unreachable/i.test(d.message) ? ' Delete it.' : ''}` }))
  for (const dir of WHERE) for (const f of existsSync(join(tree, dir)) ? readdirSync(join(tree, dir), { recursive: true }) : []) {
    const p = `${dir}/${f}`
    if (!/\.(m?js|ts)$/.test(p) || p.includes('node_modules/') || skip.includes(p)) continue
    readFileSync(join(tree, p), 'utf8').split('\n').forEach((l, i) => { if (/(?:\/\/|\/\*)\s*(?:es|ox)lint-disable/.test(l)) found.push({ file: p, key: `off ${l.trim()}`, at: `${p}:${i + 1}`, say: 'This comment switches the check off. Delete what nobody uses instead.' }) })
  }
  return { looked: said.number_of_files, found }
}
