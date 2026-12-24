#!/usr/bin/env node
// Automated real-browser E2E UI-state & functional parity runner for Blood Code (blood-code).
// Zero npm dependencies: talks directly to Chrome DevTools Protocol over native WebSocket.
// Uses ONE browser tab sequentially to keep Mac CPU/RAM minimal, and cleans up ONLY processes it launched.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const args = process.argv.slice(2)
const flag = k => args.includes(k)
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }

const root = resolve(import.meta.dirname, '..')
const distDir = resolve(arg('--dist', join(root, 'dist')))
const suiteFilter = arg('--suite', 'all')
const evidenceDir = arg('--evidence', '')
const externalUrl = arg('--url', '')
const externalCdp = arg('--cdp', '')
const headless = flag('--headless') || !externalCdp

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
  throw new Error(`No Chrome/chrome-headless-shell binary found. Set BLOOD_CODE_CHROME or pass --cdp <wsUrl>.`)
}

function findBun() {
  const candidates = [
    process.env.BLOOD_CODE_BUN,
    join(process.env.HOME ?? '', '.bun/bin/bun'),
    'bun',
  ].filter(Boolean)
  for (const c of candidates) if (c === 'bun' || existsSync(c)) return c
  return 'bun'
}

async function startMockServer() {
  const bun = findBun()
  const proc = spawn(bun, [join(root, 'e2e/mock-server.mjs'), '--dist', distDir, '--port', '0'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let errBuf = ''
  proc.stderr.on('data', d => { errBuf += d })
  const info = await new Promise((res, rej) => {
    let buf = ''
    const t = setTimeout(() => rej(new Error(`Mock server startup timeout. stderr=${errBuf}`)), 10000)
    proc.stdout.on('data', chunk => {
      buf += chunk
      const line = buf.split('\n').find(l => l.startsWith('READY '))
      if (line) { clearTimeout(t); res(JSON.parse(line.slice(6))) }
    })
    proc.on('exit', code => { clearTimeout(t); rej(new Error(`Mock server exited ${code}: ${errBuf}`)) })
  })
  return { proc, ...info }
}

async function startBrowser() {
  const bin = findBrowser()
  const profileDir = mkdtempSync(join(tmpdir(), 'blood-code-e2e-chrome-'))
  const proc = spawn(bin, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    `--user-data-dir=${profileDir}`,
    'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] })
  const wsUrl = await new Promise((res, rej) => {
    let err = ''
    const t = setTimeout(() => rej(new Error(`Chrome startup timeout: ${err}`)), 12000)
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

class CDP {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.seq = 0; this.navSeq = 0; this.pending = new Map(); this.consoleErrors = []; this.pageErrors = [] }
  async connect() {
    this.ws = new WebSocket(this.wsUrl)
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej })
    this.ws.onmessage = e => {
      const m = JSON.parse(String(e.data))
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id)
        this.pending.delete(m.id)
        if (m.error) rej(new Error(m.error.message)); else res(m.result)
      } else if (m.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(m.params?.exceptionDetails?.exception?.description ?? m.params?.exceptionDetails?.text ?? 'exception')
      } else if (m.method === 'Console.messageAdded' && m.params?.message?.level === 'error') {
        this.consoleErrors.push(m.params.message.text)
      }
    }
    await this.send('Page.enable')
    await this.send('Runtime.enable')
    await this.send('Console.enable')
    await this.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  }
  send(method, params = {}) {
    const id = ++this.seq
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text ?? 'eval error')
    return r.result?.value
  }
  async goto(url) {
    this.pageErrors = []
    this.consoleErrors = []
    // Force a fresh document navigation even when only the hash matches the previous suite.
    const [base, hashPart] = url.split('#')
    const sep = base.includes('?') ? '&' : '?'
    const freshUrl = `${base}${sep}_e2e=${++this.navSeq}${hashPart !== undefined ? '#' + hashPart : ''}`
    await this.send('Page.navigate', { url: freshUrl })
    for (let i = 0; i < 100; i++) {
      const ok = await this.eval(`!!(window.bloodCode && document.getElementById('root')?.children.length > 0)`).catch(() => false)
      if (ok) break
      await new Promise(r => setTimeout(r, 80))
    }
    await new Promise(r => setTimeout(r, 250))
  }
  async screenshot(name) {
    if (!evidenceDir) return null
    mkdirSync(evidenceDir, { recursive: true })
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' })
    const out = join(evidenceDir, `${name}.png`)
    writeFileSync(out, Buffer.from(data, 'base64'))
    return out
  }
  close() { try { this.ws?.close() } catch { } }
}

function controls(cdp) {
  const waitFor = async condition => {
    for (let i = 0; i < 60; i++) {
      if (await cdp.eval(condition)) return true
      await new Promise(resolve => setTimeout(resolve, 50))
    }
    return false
  }
  const click = async selector => {
    const point = await cdp.eval(`(() => {
      const e = document.querySelector(${JSON.stringify(selector)})
      if (!e?.offsetWidth) throw Error('Missing visible control: ' + ${JSON.stringify(selector)})
      e.scrollIntoView({block:'nearest', behavior:'instant'})
      const r = e.getBoundingClientRect()
      return {x:r.x + r.width / 2, y:r.y + r.height / 2}
    })()`)
    for (const type of ['mousePressed', 'mouseReleased']) {
      await cdp.send('Input.dispatchMouseEvent', {type, ...point, button:'left', clickCount:1})
    }
  }
  return {click, waitFor}
}

const SUITES = {
  async cite(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !(document.querySelector('[data-input=draft]')?.pen && document.querySelector('[data-r^="text:"]')); i++) await new Promise(r => setTimeout(r, 100))
      const draft = document.querySelector('[data-input=draft]')
      if (!draft?.pen) return { ok: false, why: 'draft or pen missing' }
      if (Array.isArray(window.bloodCodeErrors)) window.bloodCodeErrors.length = 0
      draft.pen.edit(0, draft.pen.said().length, '')
      await new Promise(r => setTimeout(r, 100))
      const msgEl = document.querySelector('[data-r^="text:"]')
      const mid = msgEl?.dataset.r?.slice(5) ?? 'item-assist-1'
      const sel = JSON.stringify({ text: 'Optional perf/size pass', start: 0, end: 23, prefix: '', suffix: '' })
      const c1 = 'First sentence here. And a second sentence with (parens) and more words that definitely exceed sixty four characters cleanly.'
      const c2 = 'Updated longer comment with [brackets], (parens), and extra detail beyond 64 characters to verify re-edit works!'

      // 1. Fresh cite -> Cancel on empty draft must leave empty draft
      window.bloodCode.event('talk-cite-put', mid, sel)
      await new Promise(r => setTimeout(r, 140))
      document.querySelector('[data-cite=cancel]')?.click()
      await new Promise(r => setTimeout(r, 100))
      const cancelEmpty = draft.pen.said() === ''

      // 2. Fresh cite with existing prefix -> Cancel must restore exact prefix (no stray space)
      draft.pen.edit(0, 0, 'prefix')
      await new Promise(r => setTimeout(r, 80))
      window.bloodCode.event('talk-cite-put', mid, sel)
      await new Promise(r => setTimeout(r, 140))
      document.querySelector('[data-cite=cancel]')?.click()
      await new Promise(r => setTimeout(r, 100))
      const cancelPrefix = draft.pen.said() === 'prefix'

      // 2b. Fresh cite inserted mid-draft ("a| b") -> Cancel must preserve "a b" (not "ab")
      draft.pen.edit(0, draft.pen.said().length, 'a b', 1, 1)
      await new Promise(r => setTimeout(r, 80))
      window.bloodCode.event('talk-cite-put', mid, sel)
      await new Promise(r => setTimeout(r, 140))
      document.querySelector('[data-cite=cancel]')?.click()
      await new Promise(r => setTimeout(r, 100))
      const cancelMidSpace = draft.pen.said() === 'a b'

      // 2c. Duplicate citation inserted before an existing identical citation -> Cancel removes ONLY the new one
      draft.pen.edit(0, draft.pen.said().length, '')
      await new Promise(r => setTimeout(r, 60))
      window.bloodCode.event('talk-cite-put', mid, sel)
      await new Promise(r => setTimeout(r, 140))
      document.querySelector('[data-cite=save]')?.click()
      await new Promise(r => setTimeout(r, 120))
      const existingCite = draft.pen.said()
      draft.pen.edit(0, 0, '', 0, 0)
      await new Promise(r => setTimeout(r, 60))
      window.bloodCode.event('talk-cite-put', mid, sel)
      await new Promise(r => setTimeout(r, 140))
      document.querySelector('[data-cite=cancel]')?.click()
      await new Promise(r => setTimeout(r, 100))
      const cancelDupKeep = draft.pen.said() === existingCite

      // 3. Fresh cite -> long comment1 -> Save -> check pen URL + surviving pencil trigger
      draft.pen.edit(0, draft.pen.said().length, '')
      await new Promise(r => setTimeout(r, 80))
      window.bloodCode.event('talk-cite-put', mid, sel)
      await new Promise(r => setTimeout(r, 140))
      const ta1 = document.querySelector('textarea[placeholder*="comment"]')
      ta1.value = c1
      ta1.dispatchEvent(new Event('input', { bubbles: true }))
      document.querySelector('[data-cite=save]')?.click()
      await new Promise(r => setTimeout(r, 140))
      const raw1 = draft.pen.said()
      const pencil1 = draft.querySelector('[data-citation-comment-trigger]')

      // 4. Re-open pencil -> exact byte-for-byte reload -> edit to c2 -> Save
      pencil1?.click()
      await new Promise(r => setTimeout(r, 140))
      const ta2 = document.querySelector('textarea[placeholder*="comment"]')
      const reloadedExact = ta2?.value === c1
      ta2.value = c2
      ta2.dispatchEvent(new Event('input', { bubbles: true }))
      document.querySelector('[data-cite=save]')?.click()
      await new Promise(r => setTimeout(r, 140))
      const raw2 = draft.pen.said()
      const pencil2 = draft.querySelector('[data-citation-comment-trigger]')

      // 5. Type follow-up after citation -> citation & full comment survive
      draft.pen.edit(raw2.length, raw2.length, 'Follow-up text')
      await new Promise(r => setTimeout(r, 80))
      const finalText = draft.pen.said()
      pencil2?.click()
      await new Promise(r => setTimeout(r, 140))
      const reloaded2 = document.querySelector('textarea[placeholder*="comment"]')?.value === c2
      document.querySelector('[data-cite=cancel]')?.click()
      await new Promise(r => setTimeout(r, 80))

      // 6. Fenced-code literal duplicate MUST NOT be touched when editing the real citation chip after it!
      const rawChipOnly = raw2.trim()
      const fence = String.fromCharCode(96, 96, 96)
      const fencedDraft = fence + '\\n' + rawChipOnly + '\\n' + fence + '\\n' + rawChipOnly + ' '
      draft.pen.edit(0, draft.pen.said().length, fencedDraft)
      await new Promise(r => setTimeout(r, 120))
      const realChip = draft.querySelector('[data-citation-comment-trigger]')
      realChip?.click()
      await new Promise(r => setTimeout(r, 140))
      const ta3 = document.querySelector('textarea[placeholder*="comment"]')
      ta3.value = 'Edited real chip only'
      ta3.dispatchEvent(new Event('input', { bubbles: true }))
      document.querySelector('[data-cite=save]')?.click()
      await new Promise(r => setTimeout(r, 140))
      const afterFencedEdit = draft.pen.said()
      const fencedUntouched = afterFencedEdit.startsWith(fence + '\\n' + rawChipOnly + '\\n' + fence + '\\n') && afterFencedEdit.includes('Edited+real+chip+only')

      // Restore clean final draft for screenshot
      draft.pen.edit(0, draft.pen.said().length, finalText)
      await new Promise(r => setTimeout(r, 80))

      return {
        ok: cancelEmpty && cancelPrefix && cancelMidSpace && cancelDupKeep && !!pencil1 && reloadedExact && !!pencil2 && reloaded2 && fencedUntouched && finalText.includes('Follow-up text') && window.bloodCodeErrors.length === 0,
        cancelEmpty, cancelPrefix, cancelMidSpace, cancelDupKeep, pencil1: !!pencil1, reloadedExact, pencil2: !!pencil2, reloaded2, fencedUntouched,
        hasFollowUp: finalText.includes('Follow-up text'),
        errors: window.bloodCodeErrors,
      }
    })()`)
    await cdp.screenshot('cite-verified')
    return res
  },

  async composer(cdp, baseUrl) {
    await fetch(`${baseUrl}/e2e/reset`, { method: 'POST' })
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !(document.querySelector('[data-input=draft]')?.pen && document.querySelector('[data-r^="text:"]')); i++) await new Promise(r => setTimeout(r, 100))
      const draft = document.querySelector('[data-input=draft]')
      if (!draft?.pen) return { ok: false, why: 'no draft' }
      if (Array.isArray(window.bloodCodeErrors)) window.bloodCodeErrors.length = 0
      // Test optimistic send + deterministic server refusal -> draft must roll back AND show refusal!
      const msg = 'FORCE_REFUSAL verify optimistic rollback'
      draft.pen.edit(0, draft.pen.said().length, msg)
      window.bloodCode.event('draft', '', msg)
      await new Promise(r => setTimeout(r, 80))
      window.bloodCode.event('send', '', '')
      await new Promise(r => setTimeout(r, 450))
      const restoredExact = draft.pen.said().trim() === msg
      const sawRefusal = document.body.textContent.includes('Message not sent') || document.body.textContent.includes('E2E simulated server refusal')
      const restored = restoredExact && sawRefusal
      // Test expanding compacted reasoning item (acceptCompactItemBodies -> orchestration.getTurnItem)
      const foldBtn = document.querySelector('[data-act="fold-turn"]')
      foldBtn?.click()
      await new Promise(r => setTimeout(r, 150))
      const moreBtn = document.querySelector('[data-act="talk-more"]')
      moreBtn?.click()
      await new Promise(r => setTimeout(r, 150))
      const reasonBtn = document.querySelector('[data-act="talk-open"][data-id="item-reason-1"]') ?? [...document.querySelectorAll('[data-act="talk-open"]')].find(b => /Checking parity|Thought/i.test(b.textContent))
      reasonBtn?.click()
      await new Promise(r => setTimeout(r, 400))
      const expandedReasoning = document.body.textContent.includes('Expanded full reasoning text for item-reason-1')
      const unexpectedErrors = window.bloodCodeErrors.filter(e => !String(e).includes('E2E simulated server refusal'))
      return { ok: restored && expandedReasoning && unexpectedErrors.length === 0, restored, restoredExact, sawRefusal, expandedReasoning, hasFold: !!foldBtn, hasMore: !!moreBtn, hasReasonBtn: !!reasonBtn, errors: unexpectedErrors }
    })()`)
    const log = await (await fetch(`${baseUrl}/e2e/log`)).json()
    const gotTurnItem = log.rpcLog.some(r => r.tag === 'orchestration.getTurnItem')
    const sentCompactFlag = log.rpcLog.some(r => r.tag === 'orchestration.subscribeThread' && r.payload?.acceptCompactItemBodies === true)
    return { ...res, ok: res.ok && gotTurnItem && sentCompactFlag, gotTurnItem, sentCompactFlag }
  },

  async subagent(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !document.querySelector('[data-r=list] [data-act=open]'); i++) await new Promise(r => setTimeout(r, 100))
      if (Array.isArray(window.bloodCodeErrors)) window.bloodCodeErrors.length = 0
      // Verify sidebar thread row <li> elements inside side:* regions have non-zero height & sidebar-section metadata (menus_drag compatibility)
      const listEl = document.querySelector('ul[data-r=list]')
      const rowLis = [...(listEl?.children ?? [])].filter(e => e.dataset?.r?.startsWith('side:')).flatMap(e => [...e.children]).filter(e => e.tagName === 'LI')
      const dragRowsValid = rowLis.length > 0 && rowLis.every(li => li.getBoundingClientRect().height > 0 && !!li.dataset.sidebarSection)
      const t0 = performance.now()
      window.bloodCode.event('open', 'e2e-thread-subagent', '')
      for (let i = 0; i < 80; i++) {
        if (document.body.textContent.includes('Independent Audit Complete')) break
        await new Promise(r => setTimeout(r, 25))
      }
      const loadMs = Math.round((performance.now() - t0) * 10) / 10
      const loaded = document.body.textContent.includes('Independent Audit Complete')
      const rows = document.querySelectorAll('.messages-timeline-row-frame').length
      const crashed = document.body.textContent.includes('Blood Code stopped') || document.body.textContent.includes('Something went wrong.')
      return { ok: loaded && dragRowsValid && !crashed && loadMs < 1500 && window.bloodCodeErrors.length === 0, loaded, dragRowsValid, loadMs, rows, crashed, errors: window.bloodCodeErrors }
    })()`)
    await cdp.screenshot('subagent-loaded')
    return res
  },

  async settings(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !window.bloodCode; i++) await new Promise(r => setTimeout(r, 100))
      if (Array.isArray(window.bloodCodeErrors)) window.bloodCodeErrors.length = 0
      const slugs = [
        'general', 'appearance', 'themes', 'threads', 'composer', 'providers', 'models',
        'tools', 'skills', 'keybindings', 'voice', 'notifications', 'projects', 'git',
        'source-control', 'environments', 'access', 'maintenance', 'storage', 'diagnostics',
        'telemetry', 'exports', 'workflows', 'widgets', 'about', 'advanced',
        'snapshot', 'nonexistent-slug-guard',
      ]
      const failed = []
      for (const slug of slugs) {
        window.bloodCode.event('page', 'settings/' + slug, '')
        await new Promise(r => setTimeout(r, 35))
        if (window.bloodCodeErrors.length || document.body.textContent.includes('Blood Code stopped') || document.body.textContent.includes('Something went wrong.')) {
          failed.push(slug)
          break
        }
      }
      // Verify maintenance cleanup report renders
      window.bloodCode.event('page', 'settings/maintenance', '')
      await new Promise(r => setTimeout(r, 150))
      const hasMaint = document.body.textContent.length > 100
      return { ok: failed.length === 0 && hasMaint && window.bloodCodeErrors.length === 0, checkedSlugs: slugs.length, failed, hasMaint, errors: window.bloodCodeErrors }
    })()`)
    await cdp.screenshot('settings-maint')
    return res
  },

  async work(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !window.bloodCode; i++) await new Promise(r => setTimeout(r, 100))
      if (Array.isArray(window.bloodCodeErrors)) window.bloodCodeErrors.length = 0
      for (const p of ['pull-requests', 'issues', 'workflows', 'agents', 'usage']) {
        window.bloodCode.event('page', p, '')
        await new Promise(r => setTimeout(r, 70))
      }
      // Open & close command palette
      window.bloodCode.event('menu-palette', '', '')
      await new Promise(r => setTimeout(r, 90))
      const palOpen = !!document.querySelector('[data-r=layer]')?.firstElementChild
      window.bloodCode.event('layer-close', '', '')
      await new Promise(r => setTimeout(r, 60))
      return { ok: palOpen && window.bloodCodeErrors.length === 0, palOpen, errors: window.bloodCodeErrors }
    })()`)
    return res
  },

  async 'prompt-link'(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !document.querySelector('[data-input=draft]')?.pen; i++) await new Promise(r => setTimeout(r, 100))
      const draft = document.querySelector('[data-input=draft]')
      if (Array.isArray(window.bloodCodeErrors)) window.bloodCodeErrors.length = 0
      // Open a new thread draft with existing user text, then open /new?prompt= with hidden zero-width char -> warning AND replace guard
      window.bloodCode.event('new', '', '')
      await new Promise(r => setTimeout(r, 100))
      const newDraft = document.querySelector('[data-input=draft]')
      newDraft.pen.edit(0, newDraft.pen.said().length, 'Existing user work')
      window.bloodCode.event('draft', '', 'Existing user work')
      await new Promise(r => setTimeout(r, 80))
      window.bloodCode.event('page', 'new?prompt=Hello%E2%80%8Bworld', '')
      await new Promise(r => setTimeout(r, 150))
      const hasWarning = !!document.querySelector('[data-prompt-link-warning]')
      const hasReplace = !!document.querySelector('[data-prompt-link-replace]')
      // Confirm replacement -> draft becomes sanitized "Helloworld"
      document.querySelector('[data-act="pl-replace-draft"]')?.click()
      await new Promise(r => setTimeout(r, 120))
      const replaced = newDraft.pen.said().includes('Helloworld') && !newDraft.pen.said().includes('\\u200B')

      // Test standalone new-thread-link actions: Clone, Reopen, Checkout actually transition out of front & open target UI
      window.bloodCode.event('front', 'new-thread-link', JSON.stringify({ status: 'missing-repository', search: '?repo=https%3A%2F%2Fgithub.com%2Fdecocereus%2Fblood-code&prompt=hi' }))
      await new Promise(r => setTimeout(r, 120))
      document.querySelector('[data-act="pl-clone"]')?.click()
      await new Promise(r => setTimeout(r, 140))
      const cloneOpenedPal = (document.querySelector('[data-input=menus-pal]')?.value ?? '').includes('github.com/decocereus/blood-code')
      window.bloodCode.event('layer-close', '', '')
      await new Promise(r => setTimeout(r, 60))

      window.bloodCode.event('front', 'new-thread-link', JSON.stringify({ status: 'pull-request-checkout', search: '?pr=https%3A%2F%2Fgithub.com%2Fdecocereus%2Fblood-code%2Fpull%2F42' }))
      await new Promise(r => setTimeout(r, 120))
      document.querySelector('[data-act="pl-checkout"]')?.click()
      await new Promise(r => setTimeout(r, 140))
      const checkoutOpenedPr = !document.body.textContent.includes('Check out decocereus/blood-code#42?') && document.body.textContent.includes('Pull requests')

      window.bloodCode.event('front', 'new-thread-link', JSON.stringify({ status: 'opened', search: '?prompt=reopened' }))
      await new Promise(r => setTimeout(r, 120))
      history.replaceState(null, '', '/?prompt=reopened')
      document.querySelector('[data-act="pl-reopen"]')?.click()
      await new Promise(r => setTimeout(r, 160))
      const reopenExitedFront = !document.body.textContent.includes('This link is open')

      return { ok: hasWarning && hasReplace && replaced && cloneOpenedPal && checkoutOpenedPr && reopenExitedFront && window.bloodCodeErrors.length === 0, hasWarning, hasReplace, replaced, cloneOpenedPal, checkoutOpenedPr, reopenExitedFront, errors: window.bloodCodeErrors }
    })()`)
    return res
  },

  async 'thread-links'(cdp, baseUrl) {
    await fetch(`${baseUrl}/e2e/reset`, { method: 'POST' })
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !(document.querySelector('[data-input=draft]')?.pen && document.querySelector('[data-r^="text:"]')); i++) await new Promise(r => setTimeout(r, 100))
      const draft = document.querySelector('[data-input=draft]')
      if (!draft?.pen) return { ok: false, why: 'draft or pen missing' }
      if (Array.isArray(window.bloodCodeErrors)) window.bloodCodeErrors.length = 0

      // Wait briefly for archived thread metadata lookup (orchestration.getThreadLinkMetadata)
      for (let i = 0; i < 30 && !document.body.textContent.includes('Archived Design Thread'); i++) await new Promise(r => setTimeout(r, 50))

      // 1. Rendered user & assistant messages must show styled clickable Thread chips with resolved titles & valid env-scoped hrefs
      const chips = [...document.querySelectorAll('a[data-act="talk-thread-link"][data-slot="context-chip"]')]
      const chipLabels = chips.map(c => c.textContent.trim())
      const chipHrefs = chips.map(c => c.getAttribute('href') ?? '')
      const hasLoadedChips = chips.filter(c => c.textContent.includes('Subagent: Independent Perf Audit (Opus 5.6)')).length >= 2
      const hasArchivedChip = chips.some(c => c.textContent.includes('Archived Design Thread'))
      const validHrefs = chips.length >= 3 && chipHrefs.every(h => /^(\\/|#\\/)env-e2e-local\\//.test(h))
      const rawUrlLeftInMessages = [...document.querySelectorAll('[data-r^="row:"]')].some(r => r.textContent.includes('https://app.t3.codes/threads/'))

      // 2. Pasting a hosted thread URL into the composer must convert it into a styled Thread chip showing the thread title
      draft.pen.edit(0, draft.pen.said().length, '')
      await new Promise(r => setTimeout(r, 80))
      draft.focus({ preventScroll: true })
      const dt = new DataTransfer()
      dt.setData('text/plain', 'https://app.t3.codes/threads/env-e2e-local/e2e-thread-subagent')
      draft.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }))
      await new Promise(r => setTimeout(r, 200))
      const pastedRaw = draft.pen.said()
      const composerChip = draft.querySelector('[data-slot="context-chip"], [data-raw]')
      const composerChipText = composerChip?.textContent?.trim() ?? ''
      const pastedAsChip = pastedRaw.includes('](t3-context://v1/thread/') && composerChipText.includes('Subagent: Independent Perf Audit (Opus 5.6)')

      // 3. Clicking a rendered thread link chip navigates to that thread
      chips[0]?.click()
      for (let i = 0; i < 50; i++) {
        if (document.body.textContent.includes('Independent Audit Complete')) break
        await new Promise(r => setTimeout(r, 40))
      }
      const clickedNavigated = document.body.textContent.includes('Independent Audit Complete')

      return {
        ok: hasLoadedChips && hasArchivedChip && validHrefs && !rawUrlLeftInMessages && pastedAsChip && clickedNavigated && window.bloodCodeErrors.length === 0,
        chipCount: chips.length, hasLoadedChips, hasArchivedChip, validHrefs, rawUrlLeftInMessages, pastedAsChip, composerChipText, clickedNavigated,
        errors: window.bloodCodeErrors,
      }
    })()`)
    const log = await (await fetch(`${baseUrl}/e2e/log`)).json()
    const calledMetaRpc = log.rpcLog.some(r => r.tag === 'orchestration.getThreadLinkMetadata')
    await cdp.screenshot('thread-links-verified')
    return { ...res, ok: Boolean(res?.ok) && calledMetaRpc, calledMetaRpc }
  },

  async activity(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp)
    const set = async value => {
      const response = await fetch(baseUrl+'/e2e/activity?view='+value,{method:'POST'})
      if (!response.ok) throw Error('Fixture refused')
    }
    const results = {}
    const toggle = '[data-pill-toggle]'
    try {
      for (const state of ['working', 'approval', 'question', 'secret']) {
        await set(state)
        await cdp.goto(baseUrl+'/env-e2e-local/e2e-thread-main')
        if (!await waitFor("!!document.querySelector('[data-pill-toggle]')?.offsetWidth")) {
          results[state] = 'missing'
          continue
        }
        const open = "document.querySelector('[data-pill-toggle]')?.ariaExpanded === 'true'"
        const initially = await cdp.eval(open)
        const password = '[data-pill] input[type=password]'
        if (state === 'secret') {
          await click(password)
          await cdp.send('Input.insertText',{text:'fixture-only'})
        }
        await click(toggle)
        const toggled = await waitFor('('+open+') !== '+initially)
        const command = state !== 'working' || await waitFor("document.querySelector('[data-pill-step]')?.textContent.includes('bun test')")
        await click(toggle)
        const restored = await waitFor('('+open+') === '+initially)
        const value = state !== 'secret' || await cdp.eval(`document.querySelector('${password}')?.value === 'fixture-only' && !document.body.innerText.includes('fixture-only')`)
        const one = await cdp.eval("document.querySelectorAll('[data-pill]').length === 1 && !window.bloodCodeErrors.length")
        results[state] = initially === (state !== 'working') && toggled && command && restored && value && one
        await cdp.screenshot('activity-'+state)
      }
    } finally {
      await set('')
    }
    return {ok:Object.values(results).every(v=>v===true),results}
  },

  async appearance(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp)
    const url = baseUrl + '/env-e2e-local/e2e-thread-main'
    const media = value => cdp.send('Emulation.setEmulatedMedia', {features: [
      {name:'prefers-color-scheme', value:'dark'}, {name:'prefers-reduced-motion', value},
    ]})
    await media('no-preference')
    await cdp.goto(url)
    await waitFor("!!document.querySelector('[data-input=draft]')?.pen")
    const before = await cdp.eval(`(() => {
      const pen = document.querySelector('[data-input=draft]').pen
      const draft = pen.said()
      pen.edit(0, draft.length, 'keep my draft')
      window.reveals = 0
      new MutationObserver(mutations => {
        for (const m of mutations) for (const node of m.addedNodes) {
          if (node.classList?.contains('bv')) window.reveals++
        }
      }).observe(document.body, {childList:true})
      return {draft, origin:performance.timeOrigin, path:location.pathname}
    })()`)
    const states = []
    for (const red of [true, false, true, false]) {
      await click('[data-act=look]')
      const settled = await waitFor(`!document.querySelector('.bv') && document.documentElement.style.backgroundColor === '${red ? 'rgb(24, 16, 16)' : 'rgb(16, 16, 16)'}'`)
      const state = await cdp.eval(`({
        blood: document.documentElement.dataset.themeId === 'blood',
        seen: localStorage.getItem('blood:mode-seen') === 'true', reveals:window.reveals,
        origin:performance.timeOrigin, path:location.pathname, brand:document.querySelector('[data-act=look]')?.innerText,
        kept:document.querySelector('[data-input=draft]')?.pen?.said() === 'keep my draft', errors:window.bloodCodeErrors.length
      })`)
      states.push({...state, settled})
    }
    await cdp.eval(`(() => {
      const pen = document.querySelector('[data-input=draft]').pen
      pen.edit(0, pen.said().length, ${JSON.stringify(before.draft)})
      localStorage.removeItem('blood:mode-seen')
    })()`)
    await media('reduce')
    await cdp.goto(url)
    await waitFor("!!document.querySelector('[data-input=draft]')?.pen")
    await click('[data-act=look]')
    const reduced = await waitFor("document.documentElement.style.backgroundColor === 'rgb(24, 16, 16)'") &&
      await cdp.eval("!document.querySelector('.bv') && localStorage.getItem('blood:mode-seen') === 'true'")
    await click('[data-act=look]')
    await cdp.send('Emulation.setEmulatedMedia', {features:[]})
    return {ok:reduced && states.every(s => s.blood && s.settled && s.seen && s.reveals === 1 &&
      s.origin === before.origin && s.path === before.path && s.brand === 'Blood Code' && s.kept && !s.errors), states, reduced}
  },

  async usage(cdp, baseUrl) {
    const url = baseUrl + '/env-e2e-local/e2e-thread-main'
    const {click, waitFor} = controls(cdp)
    const open = async () => {
      await cdp.goto(url)
      if (!await cdp.eval("!!document.querySelector('[data-fleet]')")) await click('[data-act=fleet-toggle]')
      return waitFor("!!document.querySelector('.f-report [data-use-plot]')")
    }
    const check = async (metric, days) => {
      const points = days === 1 ? 24 : days
      const ready = await waitFor(`document.querySelector('.f-report [data-act=set-use-days][aria-pressed=true]')?.dataset.id === '${days}' &&
        document.querySelector('.f-report [data-act=set-use-metric][aria-pressed=true]')?.dataset.id === '${metric}' &&
        document.querySelector('.f-report [data-use-plot]')?.dataset.n === '${points}'`)
      const {rpcLog} = await (await fetch(baseUrl + '/e2e/log')).json()
      const req = rpcLog.filter(r => r.tag === 'server.getUsageSummary').at(-1)?.payload
      const span = req?.resolution === 'hour'
        ? (Date.parse(req.untilTime) - Date.parse(req.sinceTime)) / 86400000
        : (Date.parse(req?.untilDay) - Date.parse(req?.sinceDay)) / 86400000 + 1
      if (!ready || req?.resolution !== (days === 1 ? 'hour' : 'day') || span !== days) {
        const selected = await cdp.eval("document.querySelector('.f-report [data-act=set-use-days][aria-pressed=true]')?.innerText")
        return {ok:false, metric, days, selected, req}
      }
    }
    if (!await open()) return {ok:false, reason:'Usage did not open'}
    // Exercise the same pointer targets across all tabs. Looking up the button
    // afresh for each click would hide a layout jump when the period disappears.
    const targets = await cdp.eval(`[...document.querySelectorAll('.f-report [data-act=set-use-metric]')].map(b => {
      const r = b.getBoundingClientRect()
      return {id:b.dataset.id, x:r.left+r.width/2, y:r.top+r.height/2}
    })`)
    for (const id of ['tokens','limits','cost']) {
      const point = targets.find(t => t.id === id)
      if (!point) return {ok:false, reason:'Missing metric '+id}
      const {x,y} = point
      for (const type of ['mousePressed','mouseReleased']) {
        await cdp.send('Input.dispatchMouseEvent', {type,x,y,button:'left',clickCount:1})
      }
      const fixed = await waitFor(`document.querySelector('.f-report [data-act=set-use-metric][aria-pressed=true]')?.dataset.id === '${id}' &&
        ${JSON.stringify(targets)}.every(t => document.elementFromPoint(t.x,t.y)?.closest('[data-act=set-use-metric]')?.dataset.id === t.id)`)
      if (!fixed) return {ok:false, reason:'Metric targets shifted on '+id}
    }
    for (const metric of ['tokens', 'cost']) {
      await click('.f-report [data-act=set-use-metric][data-id=' + metric + ']')
      for (const days of [7, 30, 90, 1, 30]) {
        await click('.f-report [data-act=set-use-days][data-id="' + days + '"]')
        const failure = await check(metric, days)
        if (failure) return failure
      }
      await click('.f-report [data-act=set-use-metric][data-id=limits]')
      if (!await waitFor("!!document.querySelector('.f-report [data-id=limits][aria-pressed=true]')")) return {ok:false, metric, reason:'Limits'}
      if (!await waitFor("!!document.querySelector('.f-report [data-act=menu-set-use-limit]') && !document.querySelector('.rv, [data-tube]')")) {
        return {ok:false, metric, reason:'Native provider limits'}
      }
      if (metric === 'tokens') {
        await click('.f-report [data-act=menu-set-use-limit]')
        if (!await waitFor("!!document.querySelector('[data-slot=popover-popup]')")) return {ok:false, reason:'Limit detail'}
        for (const type of ['keyDown','keyUp']) {
          await cdp.send('Input.dispatchKeyEvent', {type, key:'Escape', code:'Escape', windowsVirtualKeyCode:27})
        }
        if (!await waitFor("!!document.querySelector('.f-report') && !document.querySelector('[data-slot=popover-popup]')")) {
          return {ok:false, reason:'Escape should close just the account details'}
        }
        const mute = '[data-act=fleet-mute]'
        await click(mute)
        if (!await waitFor("localStorage.getItem('blood:agent-ambience-muted')==='true'")) return {ok:false, reason:'Mute preference'}
        await cdp.goto(baseUrl+'/agents')
        if (!await waitFor("document.querySelector('[data-act=fleet-mute]')?.ariaLabel==='Unmute agent ambience'")) return {ok:false, reason:'Mute on reload'}
        await click(mute)
        if (!await waitFor("document.querySelector('[data-act=fleet-mute]')?.ariaLabel==='Mute agent ambience'")) return {ok:false, reason:'Unmute'}
      }
      await click('.f-report [data-act=set-use-metric][data-id=' + metric + ']')
      const failure = await check(metric, 30)
      if (failure) return failure
    }
    if (cdp.pageErrors.length || !await open()) return {ok:false, reason:'Usage reload'}
    const failure = await check('cost', 30)
    await cdp.screenshot('usage-30-days')
    return failure ?? {ok:await cdp.eval('window.bloodCodeErrors.length === 0'), days:[1, 7, 30, 90], metrics:['tokens','cost'], reloaded:true}
  },

  async groups(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp)
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
    const create = '[aria-label="New thread group"]'
    const name = '[data-input=menus-grp-name]'
    if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'Missing composer'}
    await click(create)
    const ready = await waitFor(`document.activeElement?.dataset.input === 'menus-grp-name' &&
      document.querySelectorAll('[data-input=menus-grp-project]').length === 1 &&
      document.querySelector('[data-act=menus-grp-save]')?.disabled`)
    if (!ready) return {ok:false, reason:'Group dialog'}
    await click(name)
    await cdp.send('Input.insertText', {text:'Release checks'})
    await click('[data-act=menus-grp-save]')
    const draft = await waitFor(`document.querySelector('[data-draft-group]')?.textContent.includes('Release checks') &&
      !!document.querySelector('[data-input=draft]')?.pen`)
    if (!draft) return {ok:false, reason:'Group draft'}
    // No message or attachment yet. A named group is enough to persist the sheet.
    const saved = await waitFor(`JSON.parse(localStorage.getItem('blood:unsent') || '{}').sheets?.some(s =>
      s.join && JSON.parse(s.join).name === 'Release checks')`)
    if (!saved || cdp.pageErrors.length) return {ok:false, reason:'Empty group draft persistence'}
    // Upgrades must ignore a retired status preference, including on reload.
    await cdp.eval("localStorage.setItem('blood:inbox', JSON.stringify('status'))")
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
    await cdp.eval("localStorage.removeItem('blood:inbox')")
    if (await cdp.eval(`!!document.querySelector('[data-k^="shelf:inbox-"]')`)) {
      return {ok:false, reason:'Status sections returned after reload'}
    }
    const row = '[data-act=menu-unsent-open][data-id^="group-draft-"]'
    if (!await waitFor(`!!document.querySelector(${JSON.stringify(row)})`)) return {ok:false, reason:'Group missing after reload'}
    // The sidebar deliberately blocks clicks on rows moved by a snapshot for 500 ms.
    await new Promise(resolve => setTimeout(resolve, 550))
    await click(row)
    if (!await waitFor(`document.querySelector('[data-draft-group]')?.textContent.includes('Release checks')`)) {
      return {ok:false, reason:'Restored group draft'}
    }
    const launches = async () => {
      const {rpcLog} = await (await fetch(baseUrl + '/e2e/log')).json()
      return rpcLog.filter(r => r.tag === 'orchestration.launchThread')
    }
    const before = (await launches()).length
    await click('[data-input=draft]')
    await cdp.send('Input.insertText', {text:'Check the release'})
    if (!await waitFor("!!document.querySelector('button[type=submit]:enabled')")) return {ok:false, reason:'Cannot send draft'}
    await click('button[type=submit]')
    const appeared = await waitFor(`[...document.querySelectorAll('[data-act=fold-group]')].some(e => e.innerText.includes('Release checks'))`)
    const calls = (await launches()).slice(before)
    const payload = calls[0]?.payload
    const ok = appeared && calls.length === 1 && payload?.group?.name === 'Release checks' &&
      !!payload.group.id && payload.projectId === 'proj-alpha' && payload.initialMessage?.text === 'Check the release'
    await cdp.screenshot('thread-group')
    if (!ok) return {ok, appeared, count:calls.length}
    await click('[data-act=menu-scope]')
    if (!await waitFor(`!!document.querySelector('[data-act=menus-scope]')`) ||
        await cdp.eval(`!!document.querySelector('[data-act=menus-scope][data-id="=status"], [data-act=menus-scope][data-id="=groups"]')`)) {
      return {ok:false, reason:'Sidebar filter should only show native choices'}
    }
    await click('[data-act=menus-scope][data-id="*"]')
    return {ok, appeared, count:calls.length}
  },

  async existingGroups(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp)
    const moves = async () => {
      const {rpcLog} = await (await fetch(baseUrl + '/e2e/log')).json()
      return rpcLog.filter(r => r.payload?.type === 'thread.group.set' || r.tag === 'orchestration.launchThread')
    }
    const before = (await moves()).length
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
    const opened = await waitFor("!!document.querySelector('[data-input=draft]')?.pen")
    if (!opened) return {ok:false, reason:'Thread did not open'}
    await click('[aria-label="New thread group"]')
    await click('[data-input=menus-grp-name]')
    await cdp.send('Input.insertText', {text:'Design review'})
    await click('[data-act=menus-grp-source][data-id=existing]')
    const emptyDisabled = await cdp.eval("document.querySelector('[data-act=menus-grp-save]').disabled")
    await click('[data-input=menus-grp-query]')
    await cdp.send('Input.insertText', {text:'Highlight'})
    const option = '[data-act=menus-grp-check][data-id=e2e-thread-main]'
    if (!await waitFor(`!!document.querySelector('${option}')`)) return {ok:false, reason:'Search failed'}
    await click(option)
    await click('[data-act=menus-grp-source][data-id=new]')
    await click('[data-act=menus-grp-source][data-id=existing]')
    if (!await cdp.eval(`document.querySelector('${option}').ariaChecked === 'true'`)) return {ok:false, reason:'Lost selection'}
    if ((await moves()).length !== before) return {ok:false, reason:'Moved before save'}
    await click('[data-act=menus-grp-save]')
    const appeared = await waitFor(`[...document.querySelectorAll('[data-act=fold-group]')].some(e => e.innerText.includes('Design review'))`)
    const calls = (await moves()).slice(before)
    const data = calls[0]?.payload
    const ok = emptyDisabled && appeared && calls.length === 1 && data?.type === 'thread.group.set' &&
      data.threadId === 'e2e-thread-main' && data.expectedGroup === null && data.group?.name === 'Design review'
    return {ok, emptyDisabled, appeared, count:calls.length}
  },

  async auth(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/connect-agent?client_id=e2e-client&redirect_uri=http%3A%2F%2F127.0.0.1%3A4444%2Fcb&response_type=code&scope=read&state=s1`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 40 && !document.body.textContent.includes('E2E MCP Client'); i++) await new Promise(r => setTimeout(r, 100))
      const loaded = document.body.textContent.includes('E2E MCP Client') && document.body.textContent.includes('127.0.0.1:4444')
      return { ok: loaded && (window.bloodCodeErrors ?? []).length === 0, loaded, text: document.body.textContent.trim().slice(0, 140), errors: window.bloodCodeErrors ?? [] }
    })()`)
    return res
  },
}

let mock = null, browser = null, cdp = null
try {
  const baseUrl = externalUrl || (mock = await startMockServer()).url
  const health = await (await fetch(`${baseUrl}/e2e/health`)).json()
  if (!health.ok) throw new Error(`Server health check failed: ${JSON.stringify(health)}`)

  const wsUrl = externalCdp || (browser = await startBrowser()).wsUrl
  cdp = new CDP(wsUrl)
  await cdp.connect()

  const names = suiteFilter === 'all' ? Object.keys(SUITES) : suiteFilter.split(',').map(s => s.trim())
  const report = { startedAt: new Date().toISOString(), baseUrl, wasmBytes: health.wasmBytes, suites: {} }
  let passed = 0, failed = 0

  for (const name of names) {
    if (!SUITES[name]) throw new Error(`Unknown suite: ${name}`)
    const t0 = performance.now()
    const result = await SUITES[name](cdp, baseUrl)
    const ms = Math.round(performance.now() - t0)
    const noUncaught = cdp.pageErrors.length === 0
    const ok = Boolean(result?.ok) && noUncaught
    report.suites[name] = { ...result, ok, ms, pageErrors: cdp.pageErrors }
    if (ok) passed++; else failed++
    console.log(`${ok ? 'PASS' : 'FAIL'} [${name}] (${ms}ms) ${JSON.stringify(result)}`)
  }

  report.summary = { passed, failed, total: passed + failed }
  if (evidenceDir) {
    mkdirSync(evidenceDir, { recursive: true })
    writeFileSync(join(evidenceDir, 'e2e-report.json'), JSON.stringify(report, null, 2))
  }
  console.log(`\nE2E Summary: ${passed}/${passed + failed} suites passed.`)
  process.exitCode = failed > 0 ? 1 : 0
} finally {
  cdp?.close()
  if (browser?.proc) { try { browser.proc.kill('SIGTERM'); browser.proc.stderr.destroy(); browser.proc.stdout.destroy() } catch { } }
  if (browser?.profileDir) { try { rmSync(browser.profileDir, { recursive: true, force: true }) } catch { } }
  if (mock?.proc) { try { mock.proc.kill('SIGTERM'); mock.proc.stderr.destroy(); mock.proc.stdout.destroy() } catch { } }
}
