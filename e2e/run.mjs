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

  async appearance(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const before = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !document.querySelector('[data-input=draft]')?.pen; i++) await new Promise(r => setTimeout(r, 50))
      const pen = document.querySelector('[data-input=draft]').pen
      const draft = pen.said()
      pen.edit(0, draft.length, 'keep my draft')
      return { draft, blood: document.documentElement.dataset.themeId === 'blood', origin: performance.timeOrigin, path: location.pathname }
    })()`)
    const states = []
    for (const blood of [!before.blood, before.blood]) {
      const point = await cdp.eval(`(() => {
        const r = document.querySelector('[data-brand-drop]').getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })()`)
      for (const type of ['mousePressed', 'mouseReleased']) {
        await cdp.send('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount: 1 })
      }
      states.push(await cdp.eval(`(async () => {
        const root = document.documentElement
        for (let i = 0; i < 60; i++) {
          if (!root.dataset.lookShift && (root.dataset.themeId === 'blood') === ${blood}) break
          await new Promise(r => setTimeout(r, 35))
        }
        return { blood: root.dataset.themeId === 'blood', settled: !root.dataset.lookShift,
          origin: performance.timeOrigin, path: location.pathname, brand: document.querySelector('[data-act=look]')?.innerText,
          kept: document.querySelector('[data-input=draft]')?.pen?.said() === 'keep my draft', errors: window.bloodCodeErrors.length }
      })()`))
    }
    await cdp.eval(`(() => {
      const pen = document.querySelector('[data-input=draft]').pen
      pen.edit(0, pen.said().length, ${JSON.stringify(before.draft)})
    })()`)
    return { ok: states.every((s, i) => s.blood === (i === 1 ? before.blood : !before.blood) && s.settled &&
      s.origin === before.origin && s.path === before.path && s.brand === 'Blood Code' && s.kept && !s.errors), states }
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
  if (browser?.proc) { try { browser.proc.kill('SIGTERM') } catch { } }
  if (browser?.profileDir) { try { rmSync(browser.profileDir, { recursive: true, force: true }) } catch { } }
  if (mock?.proc) { try { mock.proc.kill('SIGTERM') } catch { } }
}
