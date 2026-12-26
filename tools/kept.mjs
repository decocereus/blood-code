// What the program is made of, as one short name: node tools/kept.mjs [anything else that changes it]...
// tools/build.sh keeps a finished program under this name. While the name stays the same, the compiler has nothing to do: a change in shell/ alone is only a copy.
import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { readFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path'
const root = join(import.meta.dirname, '..'), h = createHash('sha256'), add = (name, what) => h.update(`${name}\0${what.length}\0`).update(what)
// All of src/ and of the ride, the tests too: nothing here decides what the compiler reads. The packages are fixed by package.lock, with their hashes.
const files = ['src', 'ride/src'].flatMap(d => readdirSync(join(root, d), { recursive: true, withFileTypes: true })).filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(root.length + 1)).sort()
for (const f of [...files, 'package.blood', 'package.lock', 'workspace.blood', 'ride/package.blood', 'ride/workspace.blood', 'tools/build.sh', 'tools/kept.mjs', 'tools/ride-cc.sh', 'tools/split.mjs', 'tools/start.txt', 'tools/wasm-ld-compress.sh']) add(f, readFileSync(join(root, f)))
// The tools that make it. One that is not there changes the name as well.
for (const [tool, ...args] of [[join(root, 'tools/blood.pl'), '--version'], [process.env.BLOOD_CC || 'clang', '--version'], ['wasm-ld', '--version'], ['wasm-split', '--version'], ['brotli', '--version'], ['gzip', '--version']]) {
  let said = 'none'; try { said = execFileSync(tool, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }) } catch { }
  add(args.length && tool.endsWith('blood.pl') ? 'blood' : tool, said)
}
// Every setting of the compiler, but not how many of it may run at once.
for (const [k, v] of Object.entries(process.env).filter(([k]) => /^BLOOD_/.test(k) && !/^BLOOD_(JOBS|SLOT|TOOLCHAIN|WASM_LD|CODE_REAL_WASM_LD)$/.test(k)).sort()) add(k, v)
for (const a of process.argv.slice(2)) add('with', a)
console.log(h.digest('hex').slice(0, 20))
