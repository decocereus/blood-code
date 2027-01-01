// What both runners (run.mjs and corpus-sweep.mjs) need: a local server of this folder, one headless Chromium and its page over CDP.
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { keep } from './keeper.mjs'

function findBrowser() {
  const candidates = [process.env.BLOOD_CODE_CHROME]
  const hfDir = join(process.env.HOME ?? '', '.cache/hyperframes/chrome/chrome-headless-shell')
  if (existsSync(hfDir)) {
    try {
      for (const ver of readdirSync(hfDir)) {
        for (const arch of ['chrome-headless-shell-mac-arm64', 'chrome-headless-shell-mac-x64', 'chrome-headless-shell-linux64']) {
          candidates.push(join(hfDir, ver, arch, 'chrome-headless-shell'))
        }
      }
    } catch { }
  }
  candidates.push(
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  )
  for (const c of candidates.filter(Boolean)) {
    if (existsSync(c) && statSync(c).isFile()) return c
  }
  throw new Error('No Chrome/chrome-headless-shell binary found. Set BLOOD_CODE_CHROME or pass --cdp <wsUrl>.')
}

function findBun() {
  const candidates = [process.env.BLOOD_CODE_BUN, join(process.env.HOME ?? '', '.bun/bin/bun'), 'bun'].filter(Boolean)
  for (const c of candidates) if (c === 'bun' || existsSync(c)) return c
  return 'bun'
}

export async function startServer(script, args) {
  const proc = spawn(findBun(), [join(import.meta.dirname, script), ...args, '--port', '0'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  keep({ server: proc, script })
  let errBuf = ''
  proc.stderr.on('data', d => { errBuf += d })
  const info = await new Promise((res, rej) => {
    let buf = ''
    const t = setTimeout(() => rej(new Error(`${script} startup timeout. stderr=${errBuf}`)), 10000)
    proc.stdout.on('data', chunk => {
      buf += chunk
      const line = buf.split('\n').find(l => l.startsWith('READY '))
      if (line) { clearTimeout(t); res(JSON.parse(line.slice(6))) }
    })
    proc.on('exit', code => { clearTimeout(t); rej(new Error(`${script} exited ${code}: ${errBuf}`)) })
  })
  return { proc, ...info }
}

export async function startBrowser() {
  const bin = findBrowser()
  const profileDir = mkdtempSync(join(tmpdir(), 'blood-code-e2e-chrome-'))
  keep({ profileDir })
  const proc = spawn(bin, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    // A machine without a mouse, such as a runner on GitHub, gets the large invisible touch targets, and the tests measure what a mouse sees.
    '--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2',
    '--remote-debugging-port=0',
    `--user-data-dir=${profileDir}`,
    'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] })
  const wsUrl = await new Promise((res, rej) => {
    let err = ''
    // The first start on a machine that has just booted reads all of Chrome from the disk, and took more than 12 seconds.
    const t = setTimeout(() => rej(new Error(`Chrome startup timeout: ${err}`)), 60000)
    proc.stderr.on('data', chunk => {
      err += chunk
      const m = err.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (m) { clearTimeout(t); res(m[1]) }
    })
    proc.on('exit', code => { clearTimeout(t); rej(new Error(`Chrome exited ${code}: ${err}`)) })
  })
  // Get first page target WS URL
  const httpBase = wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '')
  const listResp = await fetch(`${httpBase}/json/list`)
  const targets = await listResp.json()
  let pageTarget = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl)
  if (!pageTarget) {
    const newResp = await fetch(`${httpBase}/json/new?about:blank`, { method: 'PUT' }).catch(() => fetch(`${httpBase}/json/new?about:blank`))
    pageTarget = await newResp.json()
  }
  return { proc, profileDir, wsUrl: pageTarget.webSocketDebuggerUrl }
}

export class CDP {
  // Without `callMs` a call may take as long as it needs: suites wait inside one long eval.
  constructor(wsUrl, callMs = 0) { this.wsUrl = wsUrl; this.callMs = callMs; this.seq = 0; this.pending = new Map(); this.pageErrors = [] }
  async connect() {
    this.ws = new WebSocket(this.wsUrl)
    await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('CDP connect timeout')), 8000)
      this.ws.onopen = () => { clearTimeout(t); res() }
      this.ws.onerror = e => { clearTimeout(t); rej(e) }
    })
    this.ws.onmessage = e => {
      const m = JSON.parse(String(e.data))
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id)
        this.pending.delete(m.id)
        if (m.error) rej(new Error(`${m.error.code}: ${m.error.message}`)); else res(m.result)
      } else if (m.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(m.params?.exceptionDetails?.exception?.description ?? m.params?.exceptionDetails?.text ?? 'exception')
      }
    }
    await this.send('Page.enable')
    await this.send('Runtime.enable')
    await this.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  }
  send(method, params = {}) {
    const id = ++this.seq
    return new Promise((res, rej) => {
      const t = this.callMs && setTimeout(() => { this.pending.delete(id); rej(new Error(`CDP timeout on ${method}`)) }, this.callMs)
      this.pending.set(id, { what: `${method} ${JSON.stringify(params)}`.slice(0, 300), res: v => { clearTimeout(t); res(v) }, rej: e => { clearTimeout(t); rej(e) } })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text ?? 'eval error')
    return r.result?.value
  }
  async waitFor(fnExpr, timeoutMs = 12000, label = 'condition') {
    const t0 = Date.now()
    while (Date.now() - t0 < timeoutMs) {
      const v = await this.eval(`(() => { try { return Boolean(${fnExpr}) } catch { return false } })()`)
      if (v) return Date.now() - t0
      await new Promise(r => setTimeout(r, 40))
    }
    throw new Error(`Timeout waiting for ${label} after ${timeoutMs}ms`)
  }
  async screenshot(path) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' })
    writeFileSync(path, Buffer.from(data, 'base64'))
  }
  close() { try { this.ws?.close() } catch { } }
}
