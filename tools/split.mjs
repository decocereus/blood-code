// Cuts blood-code.wasm in two: what a visit needs from the start, and the rest, which shell/program.js fetches once there is something to look at.
//   node tools/split.mjs <folder>            splits <folder>/blood-code.wasm by tools/start.txt
//   node tools/split.mjs <folder> --record   runs the browser tests on a copy that notes what is called, and writes tools/start.txt
//   node tools/split.mjs <folder> --add <calls>   adds what another such copy noted, for instance with a real server
// It needs the names of the functions, which tools/build.sh keeps for it, and wasm-split and wasm-opt from Binaryen.
import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'
const root = join(import.meta.dirname, '..'), [dir, how] = process.argv.slice(2), whole = join(dir, 'blood-code.wasm'), list = join(root, 'tools/start.txt'), tmp = mkdtempSync(join(tmpdir(), 'blood-split-')), at = n => join(tmp, n)
// What Blood and the browsers T3 Code supports both know.
const KNOWS = ['bulk-memory', 'bulk-memory-opt', 'sign-ext', 'mutable-globals', 'nontrapping-float-to-int', 'multivalue', 'reference-types', 'simd', 'extended-const'].map(f => '--enable-' + f)
const run = (tool, ...args) => execFileSync(tool, ['--mvp-features', ...KNOWS, ...args], { maxBuffer: 1 << 28, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
// A name without what changes from build to build. Only our own are listed: what they call from the libraries comes along by itself.
const plain = n => n.replace(/\.llvm\.\d+$/, '').replace(/\$[0-9a-f]{32}$/, '').replace(/_[0-9a-f]{40,}$/, '').replace(/^blood\$(\w+?)_\1\./, '$1.'), ours = n => /^blood\$(?!std\.)/.test(n)
const own = n => ours(n) ? plain(n) : ''
// What any start can need though the tests do not always reach it: a kept draft with its mentions and files, and a short notice. The helpers they call come with them, but not what `App` can do.
const ALWAYS = /_chip$|\.with_chips$|\.p_menus_token$|\.App\.(say|work_say|page_told|held_told|unsent_put|unsent_keep|unsent_do)$/
// The names in a file of calls, with those that were there.
const note = (calls, had) => {
  const said = execFileSync('wasm-split', ['--print-profile=' + calls, '--mvp-features', ...KNOWS, whole], { maxBuffer: 1 << 28, encoding: 'utf8' })
  writeFileSync(list, [...new Set([...had, ...said.split('\n').filter(l => l.startsWith('+ ')).map(l => own(l.slice(2).trim()))])].filter(Boolean).sort().join('\n') + '\n')
}
try {
  if (how === '--add') { note(process.argv[4], readFileSync(list, 'utf8').split('\n')); console.log(`${list}: ${readFileSync(list, 'utf8').split('\n').length - 1} functions`) } else if (how === '--record') {
    cpSync(dir, at('dist'), { recursive: true }); for (const e of ['.br', '.gz']) rmSync(at('dist/blood-code.wasm' + e), { force: true })
    run('wasm-split', '--instrument', '--profile-export=blood_calls', whole, '-o', at('dist/blood-code.wasm'))
    execFileSync('node', [join(root, 'e2e/run.mjs'), '--dist', at('dist'), '--calls', at('calls'), ...process.argv.slice(4)], { stdio: ['ignore', 'inherit', 'inherit'] })
    note(at('calls'), [])
    console.log(`${list}: ${readFileSync(list, 'utf8').split('\n').length - 1} functions`)
  } else {
    const start = new Set(readFileSync(list, 'utf8').split('\n')), calls = new Map(), all = new Set()
    for (const l of run('wasm-opt', whole, '--print-call-graph').split('\n')) { const m = /^ {2}"([^"]+)"(?: -> "([^"]+)")?/.exec(l); if (!m) continue; all.add(m[1]); if (m[2]) calls.get(m[1])?.push(m[2]) ?? calls.set(m[1], [m[2]]) }
    const keep = new Set([...all].filter(n => start.has(own(n)) || /^(_|\.L|mem|str)/.test(n)))
    const always = new Set([...all].filter(n => ALWAYS.test(own(n)))); for (const n of always) { keep.add(n); for (const m of calls.get(n) ?? []) if (!own(m).includes('.App.')) always.add(m) }
    for (const n of keep) for (const m of calls.get(n) ?? []) if (!ours(m)) keep.add(m)
    writeFileSync(at('keep'), [...keep].join('\n'))
    run('wasm-split', whole, '--keep-funcs=@' + at('keep'), '-o1', at('first'), '-o2', at('rest'))
    const rest = readFileSync(at('rest')), name = `blood-code.rest-${createHash('sha256').update(rest).digest('hex').slice(0, 12)}.wasm`
    // The first part says what the other one is called, in a section of its own.
    const text = s => Buffer.from([s.length, ...Buffer.from(s)]), body = Buffer.concat([text('rest'), Buffer.from(name)])
    if (body.length > 127) throw Error('that name is too long'); const first = Buffer.concat([readFileSync(at('first')), Buffer.from([0, body.length]), body])
    for (const b of [first, rest]) new WebAssembly.Module(b)
    writeFileSync(join(dir, name), rest); writeFileSync(whole, first)
    console.log(`${keep.size} of ${all.size} functions from the start: ${(first.length / 1e6).toFixed(1)} MB, then ${(rest.length / 1e6).toFixed(1)} MB`)
  }
} finally { rmSync(tmp, { recursive: true, force: true }) }
