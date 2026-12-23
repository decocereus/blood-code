// Serves dist/ to T3 Code on another device: node tools/dev.mjs, then View > Use Custom Frontend with the address it prints.
// T3 Code checks a signature on every file (its devProxy.ts), and reloads when a build ends the watch stream. Only dist/ is served.
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID, sign } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'; import { networkInterfaces } from 'node:os'; import { extname, join, normalize } from 'node:path'; import { gzipSync } from 'node:zlib'
const root = join(import.meta.dirname, '..'), brush = existsSync(join(root, 'tools/graft.sh')) && existsSync(join(root, 'src/graft.blood')), dist = join(root, 'dist'), file = join(root, '.lab/dev-key.pem'), port = +(process.env.PORT ?? 3897)
const host = process.env.HOST ?? Object.values(networkInterfaces()).flat().find(a => a.family === 'IPv4' && !a.internal && /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(a.address))?.address ?? '127.0.0.1'
if (!existsSync(file)) { mkdirSync(join(root, '.lab'), { recursive: true }); writeFileSync(file, generateKeyPairSync('ml-dsa-44').privateKey.export({ format: 'pem', type: 'pkcs8' }), { mode: 0o600 }) }
const key = createPrivateKey(readFileSync(file)), pub = createPublicKey(key).export({ format: 'der', type: 'spki' }).toString('base64url'), instance = randomUUID(), sha = b => createHash('sha256').update(b).digest('hex')
const seal = (...v) => sign(null, Buffer.from(JSON.stringify(['t3code-frontend-v1', ...v])), key).toString('base64url'), H = 'x-t3code-desktop-frontend', P = 'x-t3code-frontend-proof'
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.wasm': 'application/wasm' }, watchers = new Set(), packed = new Map()
// Files go out compressed: over Wi-Fi that is most of the wait. The signature covers what is inside.
const pack = (at, body) => { const m = statSync(at).mtimeMs, had = packed.get(at); if (had?.m === m) return had.z; const z = gzipSync(body, { level: 6 }); packed.set(at, { m, z }); return z }
createServer((q, r) => {
  const c = q.headers[H]; if (q.method !== 'GET' || typeof c !== 'string' || !/^[a-f0-9]{32}$/.test(c)) return r.writeHead(404).end()
  r.setHeader('Cache-Control', 'no-store, no-transform'); r.setHeader(H, instance)
  if (q.url === '/@t3code/desktop-frontend') { r.writeHead(200, { 'Content-Type': 'text/event-stream', 'x-t3code-frontend-key': pub, [P]: seal(c, instance, undefined, undefined, undefined, undefined) }); r.write(': connected\n\n'); const t = setInterval(() => r.write(': ping\n\n'), 15000); watchers.add(r); r.on('close', () => { clearInterval(t); watchers.delete(r) }); return }
  const path = normalize(decodeURIComponent(q.url.split('?')[0])), at = join(dist, path === '/' ? 'index.html' : path), ok = at.startsWith(dist + '/') && existsSync(at) && statSync(at).isFile()
  if (path === '/graft.json' && brush) { const body = Buffer.from(JSON.stringify({ root })), type = 'application/json; charset=utf-8'; r.setHeader('Content-Type', type); r.setHeader(P, seal(c, instance, q.url, 200, type, sha(body))); return r.end(body) }
  const body = ok ? readFileSync(at) : Buffer.alloc(0), type = ok ? types[extname(at)] ?? 'text/plain; charset=utf-8' : '', status = ok ? 200 : 404
  if (type) r.setHeader('Content-Type', type); r.setHeader(P, seal(c, instance, q.url, status, type, sha(body))); r.statusCode = status; if (!ok || !/\bgzip\b/.test(q.headers['accept-encoding'] ?? '')) return r.end(body); r.setHeader('Content-Encoding', 'gzip'); r.end(pack(at, body))
}).listen(port, host, () => console.log(`http://${host}:${port}\nfingerprint ${sha(pub).slice(0, 24).replace(/.{4}(?=.)/g, '$& ')}`))
let last = 0; setInterval(() => { try { const m = statSync(join(dist, 'index.html')).mtimeMs; if (last && m !== last) for (const w of watchers) w.end(); last = m } catch { } }, 400)
