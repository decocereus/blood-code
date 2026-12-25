// shard.mjs <i> <n>: the test files of share i of n, by their length, the longest first onto the lightest share
import { readdirSync, readFileSync } from 'node:fs'
const [i, n] = process.argv.slice(2).map(Number), shares = Array.from({ length: n }, () => ({ w: 0, f: [] }))
for (const [f, w] of readdirSync('src').filter(f => f.endsWith('_tests.blood')).map(f => [`src/${f}`, readFileSync(`src/${f}`, 'utf8').length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))) { const s = shares.reduce((a, b) => b.w < a.w ? b : a); s.w += w; s.f.push(f) }
console.log(shares[i - 1].f.join(' '))
