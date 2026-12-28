// What both fixture servers (mock-server.mjs and corpus-replay-server.mjs) say and serve alike.
import { existsSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

export function sendJson(ws, obj) { if (ws.data?.held) ws.data.held.push(obj); else ws.send(JSON.stringify(obj)) }
export function okExit(id, value) { return { _tag: 'Exit', requestId: id, exit: { _tag: 'Success', value } } }
export function failExit(id, message) { return { _tag: 'Exit', requestId: id, exit: { _tag: 'Failure', cause: [{ _tag: 'Fail', error: { _tag: 'Error', message } }] } } }
export function chunk(id, values) { return { _tag: 'Chunk', requestId: id, values } }

// Serves static files from distDir (supporting nested SPA paths like /<env>/<thread>/main.js -> dist/main.js)
export function serveDist(req, distDir) {
  const { pathname } = new URL(req.url)
  let rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '')
  let filePath = join(distDir, rel)
  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    const baseName = rel.split('/').pop() ?? ''
    const baseFile = baseName ? join(distDir, baseName) : ''
    if (baseFile && existsSync(baseFile) && !statSync(baseFile).isDirectory()) {
      filePath = baseFile
    } else {
      filePath = join(distDir, 'index.html')
    }
  }
  const ext = extname(filePath)
  const ae = req.headers.get('accept-encoding') ?? ''
  if (ext === '.wasm') {
    if (ae.includes('br') && existsSync(filePath + '.br')) {
      return new Response(Bun.file(filePath + '.br'), { headers: { 'content-type': MIME[ext], 'content-encoding': 'br', 'vary': 'Accept-Encoding', 'cache-control': 'no-store' } })
    }
    if (ae.includes('gzip') && existsSync(filePath + '.gz')) {
      return new Response(Bun.file(filePath + '.gz'), { headers: { 'content-type': MIME[ext], 'content-encoding': 'gzip', 'vary': 'Accept-Encoding', 'cache-control': 'no-store' } })
    }
  }
  return new Response(Bun.file(filePath), { headers: { 'content-type': MIME[ext] ?? 'application/octet-stream', 'cache-control': 'no-store' } })
}
