#!/usr/bin/env node
// Strictly READ-ONLY real-thread corpus sweep for Blood Code (blood-code).
// Drives ONE headless Chromium tab sequentially across active, subagent, snoozed, and settled threads
// to measure real load latencies and catch real-world UI/rendering/link-leak/image/WASM regressions.
//
// Two modes (zero npm deps):
//   1. Live read-only mode:
//        node e2e/corpus-sweep.mjs --url http://127.0.0.1:3909 --limit 20 --evidence /tmp/blood-code-corpus
//      Injects a strict WebSocket + Fetch read-only firewall BEFORE app boot so no write RPC can ever leave the browser.
//   2. Replay corpus mode (replays real threads exported via sanctioned t3_thread_list / t3_thread_read):
//        node e2e/corpus-sweep.mjs --corpus /tmp/real-corpus.json --dist dist --limit 20 --evidence /tmp/blood-code-corpus
//      Spins up an ephemeral read-only local replay server that refuses any mutating RPC.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { keep } from './keeper.mjs'

const args = process.argv.slice(2)
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }

const root = resolve(import.meta.dirname, '..')
const distDir = resolve(arg('--dist', join(root, 'dist')))
const corpusPath = arg('--corpus', '')
const externalUrl = arg('--url', '')
const externalCdp = arg('--cdp', '')
const evidenceDir = arg('--evidence', '')
const limit = Math.max(1, Number(arg('--limit', '20')))

if (!corpusPath && !externalUrl) {
  console.error('Usage: node e2e/corpus-sweep.mjs (--url <http://...> | --corpus <corpus.json> [--dist dist]) [--limit 20] [--evidence <dir>] [--cdp <ws://...>]')
  process.exit(2)
}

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

// Strict fail-closed browser-side read-only firewall injected BEFORE any app JS executes.
// ONLY explicitly allowlisted read-only WebSocket control/RPC frames and read-only HTTP requests may leave the browser.
// Unknown RPCs, write RPCs, and malformed/non-JSON frames are blocked and recorded in window.__bloodCodeBlockedWrites.
const READ_ONLY_FIREWALL_JS = `(() => {
  const WS_CONTROL_ALLOW = new Set(['Ping', 'Pong', 'Ack', 'Interrupt']);
  const READ_ONLY_ALLOW = new Set([
    'assets.createUrl',
    'orchestration.subscribeShell',
    'orchestration.subscribeThread',
    'orchestration.getTurnItem',
    'orchestration.getThreadFamily',
    'orchestration.getThreadLinkMetadata',
    'orchestration.getWorkflowScript',
    'orchestration.listOlderSettledThreads',
    'orchestration.getOlderSettledThreads',
    'orchestration.subscribePromptSuggestion',
    'peerLinks.names',
    'peerLinks.subscribeThread',
    'peerLinks.threadItem',
    'peerLinks.threadHistoryPage',
    'preview.list',
    'review.getDiffPreview',
    'server.getConfig',
    'subscribeServerConfig',
    'server.subscribeConfig',
    'server.getStorageCleanupReport',
    'server.getProviderRuntimeModeLimits',
    'server.reportClientActivity',
    'server.probe',
    'server.subscribeUsageLimits',
    'server.subscribeBackgroundActivity',
    'server.getProjectFile',
    'homeWidgets.subscribe',
    'subscribeVcsStatus',
    'subscribeProjectClones',
    'subscribeServerLifecycle',
    'subscribeDiscoveredLocalServers',
    'subscribeWorktreeSetup',
    'subscribePreviewEvents',
    'subscribeTerminalMetadata',
    'scheduledTasks.subscribe',
    'pullRequests.list',
    'pullRequests.summary',
    'pullRequests.detail',
    'pullRequests.checks',
    'pullRequests.activity',
    'pullRequests.linkedThreads',
    'pullRequests.filesViewed',
    'pullRequests.subscribeRefreshes',
    'pullRequests.subscribeLinkedThreadRefreshes',
    'issues.list',
    'issues.templates',
    'issues.summaries',
    'issues.linkedThreads',
    'workflows.counts',
    'workflows.list',
    'tools.list',
    'sourceControl.starred',
    'projects.listEntries',
    'projects.searchEntries',
    'scheduledTasks.list',
    'git.status',
    'git.listBranches',
    'vcs.status',
    'vcs.diff',
    'vcs.listRefs',
  ]);
  window.__bloodCodeBlockedWrites = [];
  window.__bloodCodeSuppressedVisits = 0;
  window.__bloodCodeReadOnlyGuard = true;
  window.__bloodCodeThreadSnapshots = Object.create(null);
  window.__bloodCodeThreadSnapErrors = Object.create(null);
  let snapSeq = 0;
  const subByWs = new WeakMap();
  const attachObserver = ws => {
    if (subByWs.has(ws)) return subByWs.get(ws);
    const subs = new Map();
    subByWs.set(ws, subs);
    if (typeof ws.addEventListener === 'function') {
      ws.addEventListener('message', ev => {
        if (typeof ev.data !== 'string') return;
        let frame;
        try { frame = JSON.parse(ev.data); } catch { return; }
        if (!frame || typeof frame !== 'object') return;
        const reqId = String(frame.requestId || '');
        const tid = subs.get(reqId);
        if (!tid) return;
        if (frame._tag === 'Chunk' && Array.isArray(frame.values)) {
          for (const val of frame.values) {
            if (val && val.kind === 'snapshot') {
              const proj = val.projection || {};
              const items = Array.isArray(proj.turnItems) ? proj.turnItems : (Array.isArray(proj.items) ? proj.items : []);
              const visible = Array.isArray(proj.visibleTurnItems) ? proj.visibleTurnItems : [];
              const msgs = Array.isArray(proj.messages) ? proj.messages : [];
              window.__bloodCodeThreadSnapshots[tid] = {
                seq: ++snapSeq,
                itemCount: items.length + visible.length + msgs.length,
                at: Date.now(),
              };
            }
          }
        } else if (frame._tag === 'Exit' && frame.exit && frame.exit._tag === 'Failure') {
          window.__bloodCodeThreadSnapErrors[tid] = { seq: ++snapSeq, at: Date.now() };
        }
      });
    }
    return subs;
  };
  const origSend = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    if (typeof data !== 'string') {
      window.__bloodCodeBlockedWrites.push({ kind: 'ws', tag: '(binary-frame)', at: Date.now() });
      return;
    }
    let msg;
    try { msg = JSON.parse(data); } catch {
      window.__bloodCodeBlockedWrites.push({ kind: 'ws', tag: '(malformed-json)', at: Date.now() });
      return;
    }
    if (!msg || typeof msg !== 'object') {
      window.__bloodCodeBlockedWrites.push({ kind: 'ws', tag: '(invalid-frame)', at: Date.now() });
      return;
    }
    if (WS_CONTROL_ALLOW.has(msg._tag)) {
      return origSend.call(this, data);
    }
    if (msg._tag === 'Request') {
      const tag = String(msg.tag || '');
      // Passive read receipts (thread.visit) are dropped on the wire so the live server stays 100% untouched,
      // without flagging a test failure; EVERY non-allowlisted RPC is blocked AND fails the sweep.
      if (tag === 'orchestration.dispatchCommand' && msg.payload && msg.payload.type === 'thread.visit') {
        window.__bloodCodeSuppressedVisits++;
        return;
      }
      if (READ_ONLY_ALLOW.has(tag)) {
        if ((tag === 'orchestration.subscribeThread' || tag === 'peerLinks.subscribeThread') && msg.payload && msg.payload.threadId) {
          attachObserver(this).set(String(msg.id || ''), String(msg.payload.threadId));
        }
        return origSend.call(this, data);
      }
      window.__bloodCodeBlockedWrites.push({ kind: 'ws', tag, type: msg.payload?.type || '', at: Date.now() });
      return;
    }
    window.__bloodCodeBlockedWrites.push({ kind: 'ws', tag: String(msg._tag || '(unknown-tag)'), at: Date.now() });
  };
  const PERMITTED_AUTH_POST_PATHS = new Set(['/api/auth/websocket-ticket', '/api/auth/session']);
  const origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    const urlStr = typeof input === 'string' ? input : (input && input.url) || '';
    if (method !== 'GET' && method !== 'HEAD') {
      let okPost = false;
      try {
        const parsed = new URL(urlStr, window.location.href);
        okPost = method === 'POST' && parsed.origin === window.location.origin && PERMITTED_AUTH_POST_PATHS.has(parsed.pathname);
      } catch {
        okPost = false;
      }
      if (!okPost) {
        window.__bloodCodeBlockedWrites.push({ kind: 'fetch', method, url: urlStr, at: Date.now() });
        return Promise.reject(new Error('Blocked by Blood Code read-only corpus firewall: ' + method + ' ' + urlStr));
      }
    }
    return origFetch(input, init);
  };
})();`

async function startCorpusReplayServer(corpusFile) {
  const bun = findBun()
  const proc = spawn(bun, [join(root, 'e2e/corpus-replay-server.mjs'), '--dist', distDir, '--corpus', resolve(corpusFile), '--port', '0'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  keep({ server: proc, script: 'corpus-replay-server.mjs' })
  let errBuf = ''
  proc.stderr.on('data', d => { errBuf += d })
  const info = await new Promise((res, rej) => {
    let buf = ''
    const t = setTimeout(() => rej(new Error(`Replay server startup timeout. stderr=${errBuf}`)), 10000)
    proc.stdout.on('data', chunk => {
      buf += chunk
      const line = buf.split('\n').find(l => l.startsWith('READY '))
      if (line) { clearTimeout(t); res(JSON.parse(line.slice(6))) }
    })
    proc.on('exit', code => { clearTimeout(t); rej(new Error(`Replay server exited ${code}: ${errBuf}`)) })
  })
  return { proc, ...info }
}

async function startBrowser() {
  const bin = findBrowser()
  const profileDir = mkdtempSync(join(tmpdir(), 'blood-code-corpus-chrome-'))
  keep({ profileDir })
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
  const httpBase = wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '')
  const listResp = await fetch(`${httpBase}/json/list`)
  const targets = await listResp.json()
  let pageTarget = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl)
  if (!pageTarget) {
    const newResp = await fetch(`${httpBase}/json/new?about:blank`, { method: 'PUT' }).catch(() => fetch(`${httpBase}/json/new?about:blank`))
    pageTarget = await newResp.json()
  }
  return { proc, profileDir, pageWsUrl: pageTarget.webSocketDebuggerUrl }
}

class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl
    this.id = 0
    this.pending = new Map()
    this.exceptions = []
    this.consoleErrors = []
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl)
    await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('CDP connect timeout')), 8000)
      this.ws.onopen = () => { clearTimeout(t); res() }
      this.ws.onerror = e => { clearTimeout(t); rej(e) }
    })
    this.ws.onmessage = ev => {
      const msg = JSON.parse(String(ev.data))
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id)
        this.pending.delete(msg.id)
        if (msg.error) rej(new Error(`${msg.error.code}: ${msg.error.message}`))
        else res(msg.result)
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params?.exceptionDetails
        this.exceptions.push(d?.exception?.description ?? d?.text ?? 'Unknown exception')
      } else if (msg.method === 'Console.messageAdded' && msg.params?.message?.level === 'error') {
        this.consoleErrors.push(msg.params.message.text)
      }
    }
    await this.send('Page.enable')
    await this.send('Runtime.enable')
    await this.send('Console.enable')
    await this.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  }
  send(method, params = {}) {
    const id = ++this.id
    return new Promise((res, rej) => {
      const t = setTimeout(() => { this.pending.delete(id); rej(new Error(`CDP timeout on ${method}`)) }, 15000)
      this.pending.set(id, { res: v => { clearTimeout(t); res(v) }, rej: e => { clearTimeout(t); rej(e) } })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text ?? 'Eval exception')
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

async function inspectCurrentThread(cdp) {
  return cdp.eval(`(() => {
    const bodyText = document.body?.innerText ?? '';
    const crash = bodyText.includes('Blood Code stopped') || bodyText.includes('Something went wrong.');
    const rowsRoot = document.querySelector('[data-r="rows"]');
    const frames = rowsRoot ? rowsRoot.querySelectorAll('.messages-timeline-row-frame').length : 0;
    const rawLeaks = [];
    const tmplWarnings = [];
    const RAW_RE = /(?:https:\\/\\/app\\.t3\\.codes\\/threads\\/|t3-thread:\\/\\/v[12]\\/|t3-context:\\/\\/v1\\/|t3-citation:\\/\\/v1\\/)/;
    if (rowsRoot) {
      const w = document.createTreeWalker(rowsRoot, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const el = n.parentElement;
        if (!el || el.closest('code, pre, kbd, samp, script, style, textarea, input')) continue;
        const txt = n.textContent || '';
        if (RAW_RE.test(txt)) rawLeaks.push(txt.trim().slice(0, 140));
        if (/\\$\\{[a-zA-Z0-9_.()]+\\}/.test(txt)) tmplWarnings.push(txt.trim().slice(0, 120));
      }
    }
    const imgs = rowsRoot ? [...rowsRoot.querySelectorAll('img')] : [];
    const brokenImages = imgs.filter(img => img.complete && img.naturalWidth === 0).map(img => img.getAttribute('src') || '(no src)');
    const sideLis = [...document.querySelectorAll('[data-r="list"] > li')];
    const zeroBoxLis = sideLis.filter(li => {
      const cs = getComputedStyle(li);
      if (cs.display === 'none') return false;
      return cs.display === 'contents' || li.getBoundingClientRect().height === 0;
    }).length;
    const features = {
      threadChips: rowsRoot ? rowsRoot.querySelectorAll('[data-act="talk-thread-link"], [data-slot="context-chip"]').length : 0,
      codeBlocks: rowsRoot ? rowsRoot.querySelectorAll('pre').length : 0,
      reasoningBlocks: rowsRoot ? rowsRoot.querySelectorAll('[data-act="fold-think"], [data-act="think-open"], [data-reasoning]').length : 0,
      toolRows: rowsRoot ? rowsRoot.querySelectorAll('[data-act="fold-work"], [data-act="fold-turn"], [data-act="tool-open"], [data-tool-row]').length : 0,
      errorCards: rowsRoot ? rowsRoot.querySelectorAll('[data-kind="error"], .text-destructive').length : 0,
      prBadges: document.querySelectorAll('[data-pr-chip], [data-act="work-pr"], [data-act="tie-pr"]').length,
    };
    return {
      hash: location.hash,
      pathname: location.pathname,
      crumbText: (document.querySelector('[data-r="crumb"]')?.innerText || '').trim().replace(/\\s+/g, ' '),
      activeRowId: document.querySelector('[data-act="open"][aria-current="page"], [data-act="open"].bg-sidebar-row-active')?.getAttribute('data-id') || '',
      renderedRowIds: rowsRoot ? [...rowsRoot.querySelectorAll('[data-r^="row:"]')].map(el => (el.getAttribute('data-r') || '').slice(4)).slice(0, 64) : [],
      crash,
      frames,
      rowsScrollHeight: rowsRoot ? rowsRoot.scrollHeight : 0,
      rowsTextLen: rowsRoot ? (rowsRoot.innerText || '').trim().length : 0,
      rawLeaks: rawLeaks.slice(0, 5),
      tmplWarnings: tmplWarnings.slice(0, 3),
      brokenImages: brokenImages.slice(0, 5),
      zeroBoxLis,
      sideLiCount: sideLis.length,
      bloodCodeErrors: (window.bloodCodeErrors || []).slice(0, 5),
      blockedWrites: (window.__bloodCodeBlockedWrites || []).slice(0, 10),
      suppressedVisits: window.__bloodCodeSuppressedVisits || 0,
      features,
    };
  })()`)
}

async function main() {
  if (evidenceDir) mkdirSync(evidenceDir, { recursive: true })
  let replaySrv = null
  let browser = null
  let cdp = null
  try {
    let baseUrl = externalUrl
    if (corpusPath) {
      replaySrv = await startCorpusReplayServer(corpusPath)
      baseUrl = replaySrv.url
      console.log(`Started read-only corpus replay server at ${baseUrl} (${replaySrv.threadCount} threads, env=${replaySrv.envId})`)
    }
    let pageWsUrl = externalCdp
    if (!pageWsUrl) {
      browser = await startBrowser()
      pageWsUrl = browser.pageWsUrl
    }
    cdp = new CDP(pageWsUrl)
    await cdp.connect()
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: READ_ONLY_FIREWALL_JS })

    const bootT0 = Date.now()
    await cdp.send('Page.navigate', { url: baseUrl })
    await cdp.waitFor(`typeof window.bloodCode !== 'undefined' && document.querySelector('[data-r="list"]') && document.querySelectorAll('[data-act="open"]').length > 0`, 15000, 'Blood Code boot + sidebar threads')
    const bootMs = Date.now() - bootT0

    // Expand Snoozed & Settled shelves (and any collapsed groups) so real historical threads appear in the sidebar!
    const expandedShelves = await cdp.eval(`(() => {
      let clicked = [];
      for (const btn of document.querySelectorAll('[data-act="fold-shelf"][aria-expanded="false"], [data-act="fold-group"][aria-expanded="false"]')) {
        const label = (btn.innerText || '').trim().replace(/\\s+/g, ' ');
        btn.click();
        clicked.push(label);
      }
      return clicked;
    })()`)
    if (expandedShelves.length) await new Promise(r => setTimeout(r, 250))

    // Collect candidate threads visible in the sidebar (+ any corpus threads not immediately visible in sidebar, e.g. subagents!)
    const sidebarThreads = await cdp.eval(`(() => {
      const seen = new Set();
      const out = [];
      for (const el of document.querySelectorAll('[data-act="open"][data-id]')) {
        const id = el.getAttribute('data-id') || '';
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const li = el.closest('li');
        const section = li?.getAttribute('data-sidebar-section') || (el.closest('[data-settled]') ? 'settled' : 'active');
        const titleEl = el.querySelector('.text-sm');
        const title = ((titleEl ? titleEl.innerText : el.innerText) || '').trim().replace(/\\s+/g, ' ').slice(0, 80);
        out.push({ id, title, section, via: 'click' });
      }
      return out;
    })()`)

    // In corpus replay mode, prioritize threads with full real transcripts (including subagents & settled threads) first!
    const targets = [...sidebarThreads]
    const targetIds = new Set(targets.map(t => t.id))
    let detailIds = new Set()
    if (corpusPath) {
      const rawCorpus = JSON.parse(readFileSync(resolve(corpusPath), 'utf8'))
      detailIds = new Set(Object.keys(rawCorpus.details ?? {}))
      for (const t of rawCorpus.threads ?? []) {
        const id = t.threadId || t.id
        if (!id || targetIds.has(id)) continue
        targetIds.add(id)
        targets.push({
          id,
          title: String(t.title || id).slice(0, 80),
          section: t.relationshipToParent === 'subagent' ? 'subagent' : (t.settled ? 'settled' : (t.snoozed ? 'snoozed' : 'active')),
          via: 'hash',
          envId: rawCorpus.envId || replaySrv.envId,
        })
      }
      // Tag detailed sidebar entries with accurate section metadata too
      const rawById = new Map((rawCorpus.threads ?? []).map(t => [t.threadId || t.id, t]))
      for (const x of targets) {
        const meta = rawById.get(x.id)
        if (meta) {
          x.title = String(meta.title || x.title).slice(0, 80)
          x.section = meta.relationshipToParent === 'subagent' ? 'subagent' : (meta.settled ? 'settled' : (meta.snoozed ? 'snoozed' : 'active'))
        }
        x.hasDetail = detailIds.has(x.id)
        const det = rawCorpus.details?.[x.id]
        if (det) {
          // Extract exact expected item IDs from the corpus detail transcript (matching corpus-replay-server makeProjection)
          const msgs = Array.isArray(det.messages) ? det.messages : []
          const rawItems = Array.isArray(det.items) ? det.items : []
          const expIds = []
          for (let i = 0; i < rawItems.length && expIds.length < 32; i++) {
            const it = rawItems[i]
            const iid = it?.itemId || it?.id || `${x.id}-item-${i}`
            if (iid) expIds.push(String(iid))
          }
          for (let i = 0; i < msgs.length && expIds.length < 32; i++) {
            const m = msgs[i]
            const mid = m?.messageId || m?.id || `${x.id}-msg-${i}`
            if (mid) expIds.push(String(mid))
          }
          x.expectedRowIds = expIds
        } else {
          x.expectedRowIds = []
        }
      }
      targets.sort((a, b) => Number(Boolean(b.hasDetail)) - Number(Boolean(a.hasDetail)))
    }

    // Prioritize diverse coverage: take active, subagent, settled, snoozed up to `limit`
    const selected = targets.slice(0, limit)
    console.log(`Booted in ${bootMs}ms | expanded shelves: ${expandedShelves.length} | sweeping ${selected.length}/${targets.length} threads`)

    const routeMatchesThread = (pathname, hash, targetId) => {
      const decodeStrict = s => { try { return decodeURIComponent(s) } catch { return null } }
      const segsOf = raw => String(raw || '').replace(/^#/, '').split('?')[0].split('/').filter(Boolean)
      const candidates = []
      const hSegs = segsOf(hash)
      if (hSegs.length) candidates.push(hSegs[hSegs.length - 1])
      const pSegs = segsOf(pathname)
      if (pSegs.length) candidates.push(pSegs[pSegs.length - 1])
      const wantRaw = String(targetId)
      for (const seg of candidates) {
        const dec = decodeStrict(seg)
        if (dec !== null && dec === wantRaw) return true
      }
      return false
    }

    const results = []
    let failures = 0
    const shotsTaken = []

    for (let idx = 0; idx < selected.length; idx++) {
      const target = selected[idx]
      cdp.exceptions = []
      await cdp.eval(`if (Array.isArray(window.bloodCodeErrors)) window.bloodCodeErrors.length = 0`)
      // Capture rendered content signature + last seen snapshot seq STRICTLY excluding URL!
      const before = await cdp.eval(`(() => {
        const r = document.querySelector('[data-r="rows"]');
        const rowIds = r ? [...r.querySelectorAll('[data-r^="row:"]')].map(el => el.getAttribute('data-r')).join(',') : '';
        const textHead = r ? (r.innerText || '').trim().slice(0, 240) : '';
        const frames = r ? r.querySelectorAll('.messages-timeline-row-frame').length : 0;
        const snapSeq = window.__bloodCodeThreadSnapshots?.[${JSON.stringify(target.id)}]?.seq || 0;
        const errSeq = window.__bloodCodeThreadSnapErrors?.[${JSON.stringify(target.id)}]?.seq || 0;
        return { contentSig: frames + '|' + rowIds + '|' + textHead, frames, snapSeq, errSeq };
      })()`)

      const t0 = Date.now()
      if (target.via === 'click') {
        const clicked = await cdp.eval(`(() => {
          const el = [...document.querySelectorAll('[data-act="open"][data-id]')].find(x => x.getAttribute('data-id') === ${JSON.stringify(target.id)});
          if (!el) return false;
          el.scrollIntoView({ block: 'nearest' });
          el.click();
          return true;
        })()`)
        if (!clicked) {
          await cdp.eval(`window.bloodCode.event('open', ${JSON.stringify(target.id)}, '')`)
        }
      } else {
        await cdp.eval(`window.bloodCode.event('open', ${JSON.stringify(target.id)}, '')`)
      }

      // Require:
      // 1) exact decoded route-segment match (`decodeURIComponent(seg) === wantId`, never matching both literal & decoded),
      // 2) target-specific DOM header/active-row match,
      // 3) a fresh destination thread snapshot arriving from the server after navigation began (`snap.seq > before.snapSeq`),
      // 4) rendered row evidence whenever the destination snapshot has items (or `expectedRowIds` are known);
      //    0 rows is accepted ONLY when the server explicitly returned a confirmed empty snapshot (`snap.itemCount === 0`)!
      let timedOut = false
      const expectNonEmpty = Boolean(target.hasDetail)
      const expectedRowIds = Array.isArray(target.expectedRowIds) ? target.expectedRowIds : []
      const normTitle = String(target.title || '').trim().replace(/\s+/g, ' ')
      try {
        await cdp.waitFor(`(() => {
          const decodeStrict = s => { try { return decodeURIComponent(s); } catch { return null; } };
          const segsOf = raw => String(raw || '').replace(/^#/, '').split('?')[0].split('/').filter(Boolean);
          const cands = [];
          const hSegs = segsOf(location.hash);
          if (hSegs.length) cands.push(hSegs[hSegs.length - 1]);
          const pSegs = segsOf(location.pathname);
          if (pSegs.length) cands.push(pSegs[pSegs.length - 1]);
          const wantId = ${JSON.stringify(target.id)};
          const onTarget = cands.some(seg => { const d = decodeStrict(seg); return d !== null && d === wantId; });
          const r = document.querySelector('[data-r="rows"]');
          if (!onTarget || !r) return false;
          const activeId = document.querySelector('[data-act="open"][aria-current="page"], [data-act="open"].bg-sidebar-row-active')?.getAttribute('data-id') || '';
          const crumb = (document.querySelector('[data-r="crumb"]')?.innerText || '').trim().replace(/\\s+/g, ' ');
          const wantTitle = ${JSON.stringify(normTitle)};
          const domTargetMatched = activeId === wantId || (wantTitle.length > 0 && crumb.includes(wantTitle));
          if (!domTargetMatched) return false;
          const snap = window.__bloodCodeThreadSnapshots?.[wantId];
          if (!snap || snap.seq <= ${before.snapSeq}) return false;
          const renderedIds = [...r.querySelectorAll('[data-r^="row:"]')].map(el => (el.getAttribute('data-r') || '').slice(4));
          const frames = r.querySelectorAll('.messages-timeline-row-frame').length;
          const textHead = (r.innerText || '').trim().slice(0, 240);
          const contentSig = frames + '|' + renderedIds.map(x => 'row:' + x).join(',') + '|' + textHead;
          const expectedIds = ${JSON.stringify(expectedRowIds)};
          if (expectedIds.length > 0) {
            const expSet = new Set(expectedIds);
            return frames > 0 && renderedIds.some(id => expSet.has(id));
          }
          if (${expectNonEmpty} || snap.itemCount > 0) {
            return frames > 0 && renderedIds.length > 0 && (contentSig !== ${JSON.stringify(before.contentSig)} || ${idx === 0});
          }
          // Confirmed empty snapshot (snap.itemCount === 0): ensure stale non-empty rows from previous thread are gone.
          return frames === 0;
        })()`, 4500, `render thread ${target.id}`)
      } catch {
        timedOut = true
      }
      await cdp.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`)
      const loadMs = Date.now() - t0

      const check = await inspectCurrentThread(cdp)
      const snapInfo = await cdp.eval(`({ snap: window.__bloodCodeThreadSnapshots?.[${JSON.stringify(target.id)}] || null, err: window.__bloodCodeThreadSnapErrors?.[${JSON.stringify(target.id)}] || null })`)
      const gotFreshSnap = Boolean(snapInfo?.snap && snapInfo.snap.seq > before.snapSeq)
      const gotSnapErr = Boolean(snapInfo?.err && snapInfo.err.seq > before.errSeq)
      const routeMatched = routeMatchesThread(check.pathname, check.hash, target.id)
      const domTargetMatched = check.activeRowId === target.id || (normTitle.length > 0 && check.crumbText.includes(normTitle))
      const expectedSet = new Set(expectedRowIds)
      const detailEvidenceOk = expectedRowIds.length === 0 || check.renderedRowIds.some(id => expectedSet.has(id))
      const issues = []
      if (timedOut) issues.push('nav_timeout')
      if (!gotFreshSnap) issues.push('no_destination_snapshot')
      if (gotSnapErr) issues.push('subscribe_thread_failed')
      if (!routeMatched) issues.push(`routeMismatch:${(check.pathname + '|' + check.hash).slice(0, 80)}`)
      if (!domTargetMatched) issues.push(`domTargetMismatch:${check.crumbText.slice(0, 60)}`)
      if ((expectNonEmpty || (gotFreshSnap && snapInfo.snap.itemCount > 0)) && (check.frames === 0 || check.renderedRowIds.length === 0)) issues.push('empty_detail_thread')
      if (expectNonEmpty && !detailEvidenceOk) issues.push('missing_target_rows')
      if (check.crash) issues.push('crash_screen')
      if (check.bloodCodeErrors.length) issues.push(`bloodCodeErrors:${check.bloodCodeErrors.length}`)
      if (cdp.exceptions.length) issues.push(`pageExceptions:${cdp.exceptions.length}`)
      if (check.blockedWrites.length) issues.push(`blockedWrites:${check.blockedWrites.map(w => w.tag || w.url).join(',')}`)
      if (check.rawLeaks.length) issues.push(`rawLinkLeak:${check.rawLeaks[0]}`)
      if (check.brokenImages.length) issues.push(`brokenImages:${check.brokenImages.length}`)
      if (check.zeroBoxLis > 0) issues.push(`zeroBoxSidebarLis:${check.zeroBoxLis}`)

      const ok = issues.length === 0
      if (!ok) failures++

      const rec = {
        id: target.id,
        title: target.title,
        section: target.section,
        via: target.via,
        ok,
        routeMatched,
        timedOut,
        loadMs,
        frames: check.frames,
        rowsTextLen: check.rowsTextLen,
        features: check.features,
        issues,
        warnings: check.tmplWarnings.length ? [`templateSyntaxInText:${check.tmplWarnings[0]}`] : [],
        bloodCodeErrors: check.bloodCodeErrors,
        pageExceptions: cdp.exceptions,
      }
      results.push(rec)
      console.log(`  [${ok ? 'PASS' : 'FAIL'}] (${target.section}) ${target.title.slice(0, 52)} — ${loadMs}ms, ${check.frames} rows${issues.length ? ' | ' + issues.join('; ') : ''}`)

      if (evidenceDir && (shotsTaken.length < 4 && (idx === 0 || target.section === 'subagent' || target.section === 'settled' || !ok))) {
        const shotName = `corpus-${idx}-${target.section}.png`
        await cdp.screenshot(join(evidenceDir, shotName))
        shotsTaken.push(shotName)
      }
    }

    // Verify replay server saw zero write RPCs if running in corpus mode
    let replayWriteAttempts = []
    if (replaySrv) {
      const logResp = await fetch(`${replaySrv.url}/e2e/log`).then(r => r.json()).catch(() => ({}))
      replayWriteAttempts = logResp.writeAttempts ?? []
      if (replayWriteAttempts.length > 0) failures++
    }

    const loadTimes = results.map(r => r.loadMs).sort((a, b) => a - b)
    const p50 = loadTimes[Math.floor(loadTimes.length * 0.5)] ?? 0
    const p95 = loadTimes[Math.min(loadTimes.length - 1, Math.floor(loadTimes.length * 0.95))] ?? 0
    const maxMs = loadTimes[loadTimes.length - 1] ?? 0

    const summary = {
      ok: failures === 0,
      mode: corpusPath ? 'corpus-replay' : 'live-readonly',
      bootMs,
      expandedShelves,
      totalThreadsDiscovered: targets.length,
      swept: results.length,
      passed: results.filter(r => r.ok).length,
      failed: failures,
      latencyMs: { p50, p95, max: maxMs },
      replayWriteAttempts,
      screenshots: shotsTaken,
      results,
    }
    if (evidenceDir) {
      writeFileSync(join(evidenceDir, 'corpus-report.json'), JSON.stringify(summary, null, 2))
    }
    console.log(`\nCorpus sweep summary: ${summary.passed}/${summary.swept} passed | p50=${p50}ms p95=${p95}ms max=${maxMs}ms | writeAttempts=${replayWriteAttempts.length}`)
    if (!summary.ok) process.exitCode = 1
  } finally {
    cdp?.close()
    if (browser?.proc) { try { browser.proc.kill('SIGTERM') } catch { } }
    if (browser?.profileDir) { try { rmSync(browser.profileDir, { recursive: true, force: true }) } catch { } }
    if (replaySrv?.proc) { try { replaySrv.proc.kill('SIGTERM') } catch { } }
  }
}

main().catch(err => {
  console.error(err?.stack || String(err))
  process.exit(1)
})
