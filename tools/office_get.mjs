// The engines and fonts of Office files. They are too large for Git: tools/office_assets.txt says which files of which npm packages they are, and this brings them.
//   node tools/office_get.mjs <folder>           puts them into <folder> under the names shell/office_*.js ask for (tools/build.sh)
//   node tools/office_get.mjs                    only fills the cache
//   node tools/office_get.mjs --from <folder>    fills the cache from a folder with node_modules, without the network
// The cache is .out/.office, or the folder OFFICE_CACHE names. A file there is called by its sha256, so several versions can share one.
// No script of a package runs: its archive is checked against the hash in the list, and only the files that are listed leave it.
import { createHash } from 'node:crypto'
import { constants, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
const root = join(import.meta.dirname, '..'), LIST = 'tools/office_assets.txt', cache = resolve(root, process.env.OFFICE_CACHE || '.out/.office'), args = process.argv.slice(2), from = args[0] === '--from' ? args[1] : '', out = from ? '' : args[0]
const stop = why => { if (why) console.error(why); process.exit(1) }
if (args[0]?.startsWith('-') && !from) stop('Usage: node tools/office_get.mjs [<folder> | --from <folder with node_modules>]')
const hash = (kind, b, as) => createHash(kind).update(b).digest(as)

// A line that begins at the edge names a package; those under it, two blanks in, the files wanted from it.
const packs = []
for (const [i, line] of readFileSync(join(root, LIST), 'utf8').split('\n').entries()) {
  if (!line || line[0] === '#') continue
  const pack = /^((?:@[a-z0-9-]+\/)?[a-z0-9-]+) (\d+\.\d+\.\d+) (sha512-[A-Za-z0-9+/]{86}==)$/.exec(line), file = /^ {2}(office_(?:engine|font)_[\w-]+(?:\.[\w-]+)+) (\d+) ([0-9a-f]{64}) (\S+)$/.exec(line)
  if (pack) packs.push({ name: pack[1], version: pack[2], integrity: pack[3], files: [] })
  else if (file && packs.length) packs.at(-1).files.push({ name: file[1], size: +file[2], sha: file[3], path: file[4] })
  else stop(`${LIST}:${i + 1} is not understood: ${line}`)
}
const good = (b, f) => b.length === f.size && hash('sha256', b, 'hex') === f.sha
// Written beside its place and then moved there, so nobody ever finds half a file.
const settle = (to, put) => { const half = `${to}.${process.pid}`; try { put(half); renameSync(half, to) } finally { rmSync(half, { force: true }) } }
const held = f => join(cache, f.sha), has = f => existsSync(held(f)) && good(readFileSync(held(f)), f), keep = (f, b) => settle(held(f), half => writeFileSync(half, b))

// The wanted files of an unpacked npm archive, by their path in the package. Nothing is written by a name that stands in the archive.
function* entries(tar) {
  const text = (at, n) => { const b = tar.subarray(at, at + n), end = b.indexOf(0); return b.toString('utf8', 0, end < 0 ? n : end) }; let long = ''
  for (let at = 0; at + 512 <= tar.length && tar[at];) {
    const size = parseInt(text(at + 124, 12).trim() || '0', 8), kind = String.fromCharCode(tar[at + 156] || 48), from = at + 512, before = text(at + 257, 5) === 'ustar' ? text(at + 345, 155) : ''
    if (!(size >= 0) || from + size > tar.length) throw Error('the archive is damaged')
    const body = tar.subarray(from, from + size); at = from + Math.ceil(size / 512) * 512
    if (kind === 'x') { long = /(?:^|\n)\d+ path=([^\n]*)/.exec(body.toString('utf8'))?.[1] ?? ''; continue } if (kind === 'L') { long = body.toString('utf8').replace(/\0.*$/s, ''); continue } if (kind === 'g') continue
    const name = long || (before ? before + '/' : '') + text(at - Math.ceil(size / 512) * 512 - 512, 100); long = ''
    if (kind === '0') yield [name.slice(name.indexOf('/') + 1), body]
  }
}
const load = async url => {
  for (let again = false; ; again = true) try {
    const r = await fetch(url, { signal: AbortSignal.timeout(300000) }); if (!r.ok) throw Object.assign(Error(`the answer was ${r.status}`), { said: r.status < 500 }); return Buffer.from(await r.arrayBuffer())
  } catch (e) { if (again || e.said) throw e }
}
async function bring(p, missing) {
  const url = `https://registry.npmjs.org/${p.name}/-/${p.name.split('/').pop()}-${p.version}.tgz`, what = `${p.name} ${p.version}`; let packed
  try { packed = await load(url) } catch (e) { throw Object.assign(Error(`${what} (${e.cause?.code ?? e.cause?.message ?? e.message})`), { away: true }) }
  if ('sha512-' + hash('sha512', packed, 'base64') !== p.integrity) throw Error(`The archive of ${what} is not the one ${LIST} names, so nothing of it was used.`)
  const want = new Map(missing.map(f => [f.path, f]))
  for (const [path, body] of entries(gunzipSync(packed, { maxOutputLength: 2 ** 30 }))) { const f = want.get(path); if (!f) continue; if (!good(body, f)) throw Error(`${path} of ${what} is not the file ${LIST} names.`); keep(f, body); want.delete(path) }
  if (want.size) throw Error(`${what} has no ${[...want.keys()].join(', ')}.`)
  console.log(`office: ${what}, ${(packed.length / 1e6).toFixed(1)} MB downloaded, ${missing.length} files taken`)
}

mkdirSync(cache, { recursive: true })
const lacks = packs.map(p => [p, p.files.filter(f => !has(f))]).filter(([, missing]) => missing.length)
if (from) for (const [p, missing] of lacks) for (const f of missing) { const at = join(resolve(from), 'node_modules', p.name, f.path), b = existsSync(at) && readFileSync(at); if (!b || !good(b, f)) stop(`${at} is not the file ${LIST} names.`); keep(f, b) }
else {
  const bad = (await Promise.allSettled(lacks.map(([p, missing]) => bring(p, missing)))).filter(r => r.status === 'rejected'); const away = bad.filter(r => r.reason.away).map(r => r.reason.message)
  if (away.length) console.error(`Could not download the engines and fonts of Office files from registry.npmjs.org: ${away.join(', ')}. They are not all in ${cache} either. Connect to the internet and run this again, or name a filled folder with OFFICE_CACHE.`)
  if (bad.length) stop(bad.filter(r => !r.reason.away).map(r => r.reason.message).join('\n'))
}
const all = packs.flatMap(p => p.files)
if (out) { mkdirSync(out, { recursive: true }); for (const f of all) settle(join(out, f.name), half => copyFileSync(held(f), half, constants.COPYFILE_FICLONE)) }
console.log(`office: ${all.length} files, ${(all.reduce((n, f) => n + f.size, 0) / 1e6).toFixed(1)} MB in ${out || cache}`)
