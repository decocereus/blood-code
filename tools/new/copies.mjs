// Code that was copied since the merge base, 70 tokens or more. jscpd finds it. Only a warning: about 7 in 10 are real, and two thirds of what
// says the same in other words stays unseen. It reads Blood as Kotlin, which cuts it into the same tokens. Lines are long here, so one is enough.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { VENDORED } from '../vendored.mjs'
import { fromNpm } from './npm.mjs'

export function find(tree, base) {
  const out = mkdtempSync(join(tmpdir(), 'blood-copies-'))
  try {
    const skip = ['**/*_tests.blood', '**/parts*.blood', '**/icons_built_in.blood', ...[...VENDORED].map(f => `**/shell/${f}`)]
    const r = spawnSync(fromNpm('jscpd'), ['src', 'shell', '--formats-exts', 'kotlin:blood', '--format', 'kotlin,javascript', '--min-tokens', '70', '--min-lines', '1', '--max-lines', '100000', '--max-size', '5mb',
      '--ignore', skip.join(), '--no-tips', '--reporters', 'json', '--output', out, '--new-only', '--baseline-from-ref', base], { cwd: tree, encoding: 'utf8', maxBuffer: 1 << 28 })
    if (r.error || r.status) throw Error(`jscpd did not run: ${r.error ?? r.stderr + r.stdout}`)
    const said = JSON.parse(readFileSync(join(out, 'jscpd-report.json'), 'utf8')), place = f => `${f.name}:${f.start}`
    return { looked: said.statistics.total.sources, found: said.duplicates.map(d => ({ key: `${d.firstFile.name} ${d.secondFile.name} ${d.fragment}`, at: place(d.secondFile), say: `The same ${d.tokens} tokens stand at ${place(d.firstFile)}. Share one function, unless they are alike by chance.` })) }
  } finally { rmSync(out, { recursive: true, force: true }) }
}
