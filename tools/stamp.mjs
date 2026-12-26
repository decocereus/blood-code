// Gives every file of a build the same version in its address, so that a page never mixes files of two builds: node tools/stamp.mjs <folder>
// A script asks for './fleet.js' as always; the import map in index.html adds the version. What is fetched takes it over from import.meta.url.
// A worker does not see that map, so the version is written into its imports.
import { createHash } from 'node:crypto'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const dir = process.argv[2], page = dir + '/index.html', files = readdirSync(dir).filter(f => !/\.(br|gz)$/.test(f)).sort(), h = createHash('sha256')
for (const f of files) { h.update(f + '\0'); h.update(readFileSync(`${dir}/${f}`)) }
const v = h.digest('hex').slice(0, 10), map = JSON.stringify({ imports: Object.fromEntries(files.filter(f => f.endsWith('.js')).map(f => ['./' + f, `./${f}?v=${v}`])) }); let s = readFileSync(page, 'utf8'), n = 0
if (s.includes('importmap')) throw Error('This build has a version already.')
s = s.replace(/((?:src|href)="\.\/[\w-]+\.(?:js|css))"/g, (_, a) => (n++, `${a}?v=${v}"`)).replace('</title>', () => `</title>\n<script type="importmap">${map}</script>`)
for (const f of new Set(files.filter(f => f.endsWith('.js')).flatMap(f => [...readFileSync(`${dir}/${f}`, 'utf8').matchAll(/new Worker\((?:at|new URL)\('(?:\.\/)?([\w-]+\.js)'/g)].map(m => m[1])))) {
  const code = readFileSync(`${dir}/${f}`, 'utf8'); writeFileSync(`${dir}/${f}`, code.replace(/(from |import\()'(\.\/[\w-]+\.js)'/g, (_, how, to) => `${how}'${to}?v=${v}'`))
}
if (n < 3 || !s.includes('main.js?v=')) throw Error('index.html does not name its files as expected.')
writeFileSync(page, s); console.log('version', v)
