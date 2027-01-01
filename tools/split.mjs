// Cuts blood-code.wasm in two: what a visit needs from the start, and the rest, which shell/program.js fetches once there is something to look at.
//   node tools/split.mjs <folder>            splits <folder>/blood-code.wasm by tools/start.txt
//   node tools/split.mjs <folder> --record   runs the browser tests on a copy that notes what is called, and adds to tools/start.txt what the first pages need after each of them,
//                                            and what all of them use of the libraries
//   node tools/split.mjs <folder> --add <calls>   adds all that another such copy noted: visits to a real server, from the first page to the first messages
// To write the list again, empty it and do both. Then add all that two suites call (e2e/run.mjs --suite <name> --calls <file> on such a copy): `lostWork`, as a page whose line is down
// cannot fetch the late part, `thread-links`, as a paste wants its answer at once, and `scenes`, as those are what conversations hold. What the old list had besides and the program still has is worth keeping.
// It needs the names of the functions, which tools/build.sh keeps for it, and wasm-split and wasm-opt from Binaryen.
import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'
const root = join(import.meta.dirname, '..'), [dir, how] = process.argv.slice(2), whole = join(dir, 'blood-code.wasm'), list = join(root, 'tools/start.txt'), tmp = mkdtempSync(join(tmpdir(), 'blood-split-')), at = n => join(tmp, n)
// What Blood and the browsers T3 Code supports both know.
const KNOWS = ['bulk-memory', 'bulk-memory-opt', 'sign-ext', 'mutable-globals', 'nontrapping-float-to-int', 'multivalue', 'reference-types', 'simd', 'extended-const'].map(f => '--enable-' + f)
const run = (tool, ...args) => execFileSync(tool, ['--mvp-features', ...KNOWS, ...args], { maxBuffer: 1 << 28, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
// A name without what changes from build to build. A function inside another one is named like it, with a number behind.
const plain = n => n.replace(/\.llvm\.\d+$/, '').replace(/\$[0-9a-f]{32}$/, '').replace(/_[0-9a-f]{32,}$/, '').replace(/^blood\$(\w+?)_\1\./, '$1.'), ours = n => /^blood\$(?!std\.)/.test(n), home = n => plain(n).replace(/_[0-9a-f]{12,31}$/, '')
// What any start can need though the tests do not always reach it: a kept draft with its mentions and files, and a short notice. The helpers they call come with them, but not what `App` can do.
const ALWAYS = /_chip$|\.with_chips$|\.p_menus_token$|\.App\.(say|work_say|page_told|held_told|unsent_put|unsent_keep|unsent_do)$/
// What hears, reads and draws a conversation, and says which theme it wears, comes with all it can call, but for what only the settings of another machine ask.
// So does what makes the `App`: a page that lacks any of it there never starts.
// Nobody knows what the next thread holds, and one function that is not there keeps its reader waiting for the whole late part, 20 seconds on a slow line.
const TALK = ['App.new', 'App.talk_shot', 'App.hear_item', 'App.paint_rows', 'App.looks_adopt'], APART = /\.App\.one_route$/
// The names in a file of calls, with those that were there.
const note = (calls, takes) => {
  const said = execFileSync('wasm-split', ['--print-profile=' + calls, '--mvp-features', ...KNOWS, whole], { maxBuffer: 1 << 28, encoding: 'utf8' })
  writeFileSync(list, [...new Set([...readFileSync(list, 'utf8').split('\n'), ...said.split('\n').filter(l => l.startsWith('+ ')).map(l => l.slice(2).trim()).filter(takes).map(plain)])].filter(Boolean).sort().join('\n') + '\n')
}
// How long every function is, by its name.
const sizes = b => {
  let p = 8, codes, names, skip = 0; const num = () => { let v = 0, k = 0, c; do { c = b[p++]; v += (c & 127) * 2 ** k; k += 7 } while (c & 128); return v }, word = () => { const n = num(); return b.toString('utf8', p, p += n) }
  while (p < b.length) {
    const id = b[p++], len = num(), end = p + len
    if (id === 2) for (let n = num(); n--;) { word(); word(); const kind = b[p++]; if (kind === 0) { num(); skip++ } else if (kind === 3) { p++; num() } else { if (kind === 1) p++; const more = num(); num(); if (more & 1) num() } }
    else if (id === 10) codes = Array.from({ length: num() }, () => { const n = num(); p += n; return n })
    else if (id === 0 && word() === 'name') while (p < end) { const kind = b[p++], n = num(), to = p + n; if (kind === 1) names = Array.from({ length: num() }, () => [num(), word()]); p = to }
    p = end
  }
  return new Map(names.filter(([i]) => i >= skip).map(([i, n]) => [n, codes[i - skip]]))
}
// So small that it comes along with what calls it, whether or not a recorded visit needed it: one glyph, one label.
const SMALL = 400
try {
  if (how === '--add') { note(process.argv[4], () => true); console.log(`${list}: ${readFileSync(list, 'utf8').split('\n').length - 1} functions`) } else if (how === '--record') {
    cpSync(dir, at('dist'), { recursive: true }); for (const e of ['.br', '.gz']) rmSync(at('dist/blood-code.wasm' + e), { force: true })
    run('wasm-split', '--instrument', '--profile-export=blood_calls', whole, '-o', at('dist/blood-code.wasm'))
    execFileSync('node', [join(root, 'e2e/run.mjs'), '--dist', at('dist'), '--calls', at('calls'), ...process.argv.slice(4)], { stdio: ['ignore', 'inherit', 'inherit'] })
    note(at('calls'), n => !ours(n)); note(at('calls.starts'), () => true)
    console.log(`${list}: ${readFileSync(list, 'utf8').split('\n').length - 1} functions`)
  } else {
    const start = new Set(readFileSync(list, 'utf8').split('\n')), calls = new Map(), all = new Set()
    for (const l of run('wasm-opt', whole, '--print-call-graph').split('\n')) { const m = /^ {2}"([^"]+)"(?: -> "([^"]+)")?/.exec(l); if (!m) continue; all.add(m[1]); if (m[2]) calls.get(m[1])?.push(m[2]) ?? calls.set(m[1], [m[2]]) }
    // What Blood makes to copy and drop our types has their name. What nothing calls by name is called through a pointer.
    const types = n => /^__blood_\w+_t_/.test(n), named = new Set([...calls.values()].flat())
    const keep = new Set([...all].filter(n => start.has(plain(n)) ? ours(n) || types(n) || !named.has(n) : /^(_|\.L|mem|str)/.test(n) && !types(n)))
    const always = new Set([...all].filter(n => ours(n) && ALWAYS.test(plain(n)))); for (const n of always) { keep.add(n); for (const m of calls.get(n) ?? []) if (!ours(m) || !plain(m).includes('.App.')) always.add(m) }
    // So does what copies and drops our types when it is called through a pointer, by nobody knows whom. `App` is never copied.
    const talk = new Set([...all].filter(n => TALK.includes(plain(n).replace(/^\w+\.(?=App\.)/, '')) || (types(n) && !named.has(n) && !plain(n).endsWith('_App'))))
    const lost = TALK.filter(t => ![...all].some(n => plain(n).endsWith('.' + t))); if (lost.length) throw Error(`the program has no ${lost.join(' and no ')}: say in TALK what does that now`)
    for (const n of talk) { keep.add(n); for (const m of calls.get(n) ?? []) if (!APART.test(plain(m))) talk.add(m) }
    // What a function hands to a library, as the comparison to a sort, is called through a pointer, so the graph does not show it: it comes with the function it is written in.
    const homes = new Set([...keep].map(home)); for (const n of all) if (n.startsWith('qfnthunk_')) for (const m of calls.get(n) ?? []) if (homes.has(home(m))) keep.add(m)
    const long = sizes(readFileSync(whole)); for (const n of [...keep].filter(ours)) for (const m of calls.get(n) ?? []) if (long.get(m) <= SMALL) keep.add(m)
    // All that this can call of the libraries comes along, listed or not, and what they call of ours. A recorded visit shows only the ways it took: a sort takes another from 257 items on, a number with an exponent too.
    for (const n of keep) for (const m of calls.get(n) ?? []) if (!ours(m) || n.startsWith('blood$std.')) keep.add(m)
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
