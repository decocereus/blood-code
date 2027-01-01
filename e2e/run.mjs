#!/usr/bin/env node
// Automated real-browser E2E UI-state & functional parity runner for Blood Code (blood-code).
// Zero npm dependencies: talks directly to Chrome DevTools Protocol over native WebSocket.
// Uses ONE browser tab sequentially to keep Mac CPU/RAM minimal, or one per worker with --jobs N, and cleans up ONLY processes it launched.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { CDP, startBrowser, startServer } from './browser.mjs'
import { SCENES } from './scenes.mjs'

const args = process.argv.slice(2)
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }

const root = resolve(import.meta.dirname, '..')
const distDir = resolve(arg('--dist', join(root, 'dist')))
const suiteFilter = arg('--suite', 'all')
const evidenceDir = arg('--evidence', '')
const externalUrl = arg('--url', '')
const externalCdp = arg('--cdp', '')

// With --calls a build made by tools/split.mjs says which of its functions ran. What every page of the run called is put together in that file,
// and in <file>.starts only what the first pages call, opened again after each test with all that it left behind.
const callsFile = arg('--calls', ''), calls = {}
function noteCalls() {
  let last = 0
  const tell = () => { const x = window.bloodCode?.exports; if (!x?.blood_calls) return; const n = x.blood_calls(0, 0), p = x.blood_alloc(n, 16) >>> 0; x.blood_calls(p, n); const b = new Uint8Array(x.memory.buffer, p, n).slice(); x.blood_free(p, n); let k = 0; for (let i = 8; i < n; i++) if (b[i]) k++; if (k === last) return; last = k; let s = ''; for (const c of b) s += String.fromCharCode(c); window.bloodCalls(btoa(s)) }
  setInterval(tell, 250); addEventListener('pagehide', tell)
}
function addCalls(b, file = callsFile) { const all = calls[file]; if (!all) calls[file] = Buffer.from(b); else for (let i = 8; i < b.length; i += 4) if (!all.readUInt32LE(i)) b.copy(all, i, i, i + 4); writeFileSync(file, calls[file]) }
async function noteStarts(cdp, baseUrl) {
  for (const path of ['/env-e2e-local/e2e-thread-main', '/agents']) {
    await cdp.goto(baseUrl + path); await new Promise(r => setTimeout(r, 700))
    addCalls(Buffer.from(await cdp.eval("(() => { const x = window.bloodCode.exports, n = x.blood_calls(0, 0), p = x.blood_alloc(n, 16) >>> 0; x.blood_calls(p, n); let s = ''; for (const c of new Uint8Array(x.memory.buffer, p, n)) s += String.fromCharCode(c); x.blood_free(p, n); return btoa(s) })()"), 'base64'), callsFile + '.starts')
  }
}

class Page extends CDP {
  navSeq = 0
  async connect() {
    await super.connect()
    this.ws.addEventListener('message', e => { const m = JSON.parse(String(e.data)); if (m.method === 'Fetch.requestPaused') setTimeout(() => this.send('Fetch.continueRequest', { requestId: m.params.requestId }).catch(() => { }), this.late ?? 300) })
    if (!callsFile) return
    this.ws.addEventListener('message', e => { const m = JSON.parse(String(e.data)); if (m.method === 'Runtime.bindingCalled') addCalls(Buffer.from(m.params.payload, 'base64')) })
    await this.send('Runtime.addBinding', { name: 'bloodCalls' }); await this.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${noteCalls})()` })
  }
  async goto(url) {
    this.pageErrors = []
    // Force a fresh document navigation even when only the hash matches the previous suite.
    const [base, hashPart] = url.split('#')
    const sep = base.includes('?') ? '&' : '?'
    const freshUrl = `${base}${sep}_e2e=${++this.navSeq}${hashPart !== undefined ? '#' + hashPart : ''}`
    // Chrome now and then drops a load that follows right on another one, and never answers.
    const load = () => this.send('Page.navigate', { url: freshUrl }).then(() => true)
    for (let n = 1; !await Promise.race([load(), pause(10000)]); n++) {
      console.log(`Chrome did not answer load ${n} of ${freshUrl}`)
      if (n === 5) throw new Error('Chrome answers no load')
      await this.send('Page.stopLoading')
    }
    for (let i = 0; i < 100; i++) {
      const ok = await this.eval(`!!(window.bloodCode && document.getElementById('root')?.children.length > 0)`).catch(() => false)
      if (ok) break
      await new Promise(r => setTimeout(r, 80))
    }
    await new Promise(r => setTimeout(r, 250))
  }
  async screenshot(name) {
    if (!evidenceDir) return
    mkdirSync(evidenceDir, { recursive: true })
    await super.screenshot(join(evidenceDir, `${name}.png`))
  }
}

// Three groups and three threads by themselves, as a server keeps them, for the suites of groups.
async function groupList(baseUrl, pins = {}) {
  const at = n => new Date(Date.parse('2026-12-24T04:00:00.000Z') - 60000 * n).toISOString(), project = (id, title) => ({ kind:'project.updated', project:{ id, title, workspaceRoot:'/tmp/e2e/' + title, createdAt:at(0), updatedAt:at(0), isScratch:false, archivedAt:null } })
  const G = { c:{ id:'gc', name:'Crew', icon:null }, f:{ id:'gf', name:'Field guide', icon:{ kind:'lucide', name:'shell', color:'orange' } }, o:{ id:'go', name:'Opening night', icon:{ kind:'lucide', name:'moon-star', color:'blue' } } }
  // The later one in the list was made earlier; the threads of groups come before all others.
  let n = 0; const thread = (id, projectId, title, g) => { n++; return { kind:'thread.updated', thread:{ id, projectId, title, providerInstanceId:'claudeAgent', modelSelection:{ instanceId:'claudeAgent', model:'claude-opus-5-6' }, runtimeMode:'auto-accept-edits', interactionMode:'default', branch:'main', worktreePath:null, status:'completed', createdAt:at(g ? 100 - n : n), updatedAt:at(n), lastVisitedAt:at(0), archivedAt:null, settledAt:null, ...(g ? { group:G[g] } : {}), ...(pins[id] ? { pinnedAt:at(0), pinOrderKey:pins[id] } : {}) } } }
  await post(baseUrl + '/e2e/list', null)
  await post(baseUrl + '/e2e/list', { changes:[project('proj-alpha', 'night-walk'), project('proj-beta', 'tidepool'), thread('t1', 'proj-beta', 'Send the door list to the crew', 'c'), thread('t2', 'proj-beta', 'Fix the tide chart labels', 'f'), thread('t3', 'proj-beta', 'Write the low tide guide', 'f'), thread('e2e-thread-main', 'proj-alpha', 'Show moonrise times on the site', 'o'), thread('t4', 'proj-alpha', 'Design the poster', 'o'), thread('t7', 'proj-alpha', 'Draw the trail map'), thread('t8', 'proj-alpha', 'Book the brass band'), thread('t9', 'proj-beta', 'Pick the lantern colors')] })
}
const groupsOff = async (cdp, baseUrl) => { await cdp.eval(`['blood:group-marks', 'blood:look', 't3code:client-settings:v1'].forEach(k => localStorage.removeItem(k))`).catch(() => {}); await post(baseUrl + '/e2e/list', null) }

function controls(cdp) {
  const waitFor = async condition => {
    for (const end = Date.now() + 12000; Date.now() < end;) {
      if (await cdp.eval(condition)) return true
      await new Promise(resolve => setTimeout(resolve, 50))
    }
    return false
  }
  const click = async selector => {
    // Not before it is there and has stood still: a list that is still filling moves it away from under the mouse, and a row of the sidebar takes no
    // press in the half second after it moved (shell/menus_drag.js).
    await cdp.eval("window.stood_ = ['', 0]")
    const still = await waitFor(`(() => { const e = document.querySelector(${JSON.stringify(selector)}), r = e?.getBoundingClientRect(), at = r?.width ? [r.x, r.y, r.width, r.height].join() : '', now = performance.now()
      if (!at || at !== stood_[0]) stood_ = [at, now]; return !!at && now - stood_[1] > (e.closest('[data-r=list]') ? 600 : 80) })()`)
    const point = await cdp.eval(`(() => {
      const e = document.querySelector(${JSON.stringify(selector)})
      if (!e?.offsetWidth) throw Error('Missing visible control: ' + ${JSON.stringify(selector)})
      if (!${still}) throw Error('Never stands still: ' + ${JSON.stringify(selector)})
      e.scrollIntoView({block:'nearest', behavior:'instant'})
      const r = e.getBoundingClientRect()
      return {x:r.x + r.width / 2, y:r.y + r.height / 2}
    })()`)
    for (const type of ['mousePressed', 'mouseReleased']) {
      await cdp.send('Input.dispatchMouseEvent', {type, ...point, button:'left', clickCount:1})
    }
  }
  // The shell loads most of its files after the first picture. What a page asks of one before that waits, and a test of it must not begin then.
  const loaded = file => cdp.eval(`(async () => { for (const end = Date.now() + 12000; Date.now() < end; await new Promise(r => setTimeout(r, 50))) {
    const at = performance.getEntriesByType('resource').find(e => new URL(e.name).pathname.endsWith('/${file}'))?.name; if (at) return !!await import(at) } return false })()`)
  // Real keys, so a button is pressed by Enter and Tab moves the focus as they do for a person.
  const press = async (key, modifiers = 0) => {
    const [code, text] = {Enter:[13, '\r'], ' ':[32, ' '], Tab:[9], Escape:[27], ArrowUp:[38], ArrowDown:[40], ArrowRight:[39], ArrowLeft:[37], b:[66], c:[67], k:[75], o:[79]}[key]
    const all = {key, code:key === ' ' ? 'Space' : /^[a-z]$/.test(key) ? 'Key' + key.toUpperCase() : key, windowsVirtualKeyCode:code, modifiers}
    await cdp.send('Input.dispatchKeyEvent', {type:text ? 'keyDown' : 'rawKeyDown', ...all, ...(text ? {text} : {})})
    await cdp.send('Input.dispatchKeyEvent', {type:'keyUp', ...all})
    await new Promise(resolve => setTimeout(resolve, 40))
  }
  const move = async (selector, off = 0) => {
    const point = await cdp.eval(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x + r.width / 2 + ${off}, y:r.y + r.height / 2} })()`)
    await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', ...point})
  }
  // A press at a place, whatever is there.
  const tap = async (x, y, button = 'left', clickCount = 1) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', {type, x, y, button:type === 'mouseMoved' ? 'none' : button, clickCount}); await pause(40) }
  // A real drag of an edge. `during` looks at the page before the pointer is let go. Without a way to go it is a click, or a double one.
  const drag = async (selector, dx, dy = 0, during, clicks = 1) => {
    const {x, y} = await cdp.eval(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x + r.width / 2, y:r.y + r.height / 2} })()`), send = (type, x, y, clickCount = 0, buttons = 1) => cdp.send('Input.dispatchMouseEvent', {type, x, y, buttons, clickCount, button:type === 'mouseMoved' && !buttons ? 'none' : 'left'})
    await send('mouseMoved', x, y, 0, 0)
    for (let n = 1; n <= clicks; n++) { await send('mousePressed', x, y, n); if (dx || dy) for (let i = 1; i <= 8; i++) { await send('mouseMoved', x + dx * i / 8, y + dy * i / 8); await pause(12) } await during?.(); await send('mouseReleased', x + dx, y + dy, n, 0) }
    await pause(80)
  }
  // What the first condition that does not hold is called, or nothing.
  const failing = async checks => {
    for (const [name, condition] of checks) if (!await waitFor(condition)) return name
    return ''
  }
  return {click, waitFor, loaded, press, move, failing, tap, drag}
}
// Every page from now on keeps what its shell tells Blood in `e2eSaid`, as name, id and value. The answer ends that. `more` runs before the page.
async function listen(cdp, more = '') {
  const {identifier} = await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `{ let app; const said = window.e2eSaid = []; Object.defineProperty(window, 'bloodCode', { get: () => app, set: v => { app = v; const event = v.event; v.event = (...a) => { said.push(a); return event.apply(v, a) } } }) } ${more}` })
  return () => cdp.send('Page.removeScriptToEvaluateOnNewDocument', { identifier })
}
// Two servers of a test alone, `own` with the page and `far` paired with it, both with every permission. What it kept is gone with them: their address is no other's.
async function ownPair(cdp, test) {
  const bad = [], [own, far] = await Promise.all([['env-e2e-own', 'Own'], ['env-e2e-two', 'Second', '--second']].map(([id, label, ...more]) => startServer('mock-server.mjs', ['--dist', distDir, '--env-id', id, '--label', label, ...more])))
  const may = ['orchestration:read', 'orchestration:operate', 'settings:write', 'filesystem:read', 'filesystem:write', 'source-control:write', 'terminal:operate']
  const deaf = await listen(cdp, `localStorage.setItem('blood:pairs', ${JSON.stringify(JSON.stringify([{id:'env-e2e-two', label:'Second', http:far.url, until:Date.now() + 1e9, token:'e2e'}]))})
    const real = window.fetch; window.fetch = async (to, o) => new URL(to?.url ?? to, location.href).pathname === '/api/auth/session' ? new Response(JSON.stringify({authenticated:true, permissions:${JSON.stringify(may)}, scopes:${JSON.stringify(may)}}), {headers:{'content-type':'application/json'}}) : real(to, o)`)
  try { await test({own, far, bad, ...controls(cdp)}); return {ok: !bad.length && !cdp.pageErrors.length, bad} }
  catch (e) { await cdp.screenshot('own-pair-stop'); return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { await deaf(); own.proc.kill(); far.proc.kill() }
}
const post = (url, body) => fetch(url, {method:'POST', ...(body === undefined ? {} : {body:JSON.stringify(body)})})
const pause = ms => new Promise(resolve => setTimeout(resolve, ms))

// ⌘ on a Mac and Ctrl elsewhere, as the page sees it.
const modKey = async cdp => await cdp.eval('/mac/i.test(navigator.platform)') ? 4 : 2
// Real T3 delegated-task ids carry literal `%3A` segments; keeping one here catches double-decoding regressions in frames and links.
const THREAD_SUB = 'thread:delegated-task:command%3Amcp%3Ae2e-subagent'

// Of a program that is cut in two (tools/split.mjs): whether it is not, and whether the page waits for the late part.
const isWhole = async baseUrl => !WebAssembly.Module.customSections(new WebAssembly.Module(await (await fetch(baseUrl + '/blood-code.wasm')).arrayBuffer()), 'rest').length
const HELD = "Promise.race([bloodCode.ready().then(() => false), new Promise(r => setTimeout(r, 60, true))])", isHeld = cdp => cdp.eval(HELD)

const SUITES = {
  async cite(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !(document.querySelector('[data-input=draft]')?.pen && document.querySelector('[data-r^="text:"]')); i++) await new Promise(r => setTimeout(r, 100))
      const draft = document.querySelector('[data-input=draft]')
      if (!draft?.pen) return { ok: false, why: 'draft or pen missing' }
      draft.pen.edit(0, draft.pen.said().length, '')
      await new Promise(r => setTimeout(r, 100))
      const msgEl = document.querySelector('[data-r^="text:"]')
      const mid = msgEl?.dataset.r?.slice(5) ?? 'item-assist-1'
      const sel = JSON.stringify({ text: 'Optional perf/size pass', start: 0, end: 23, prefix: '', suffix: '' })
      const c1 = 'First sentence here. And a second sentence with (parens) and more words that definitely exceed sixty four characters cleanly.'
      const c2 = 'Updated longer comment with [brackets], (parens), and extra detail beyond 64 characters to verify re-edit works!'
      const cite = async button => {
        window.bloodCode.event('talk-cite-put', mid, sel)
        await new Promise(r => setTimeout(r, 140))
        document.querySelector('[data-cite=' + button + ']')?.click()
        await new Promise(r => setTimeout(r, 120))
      }
      const save = async words => {
        const box = document.querySelector('textarea[placeholder*="comment"]')
        box.value = words
        box.dispatchEvent(new Event('input', { bubbles: true }))
        document.querySelector('[data-cite=save]')?.click()
        await new Promise(r => setTimeout(r, 140))
      }

      // 1. Fresh cite -> Cancel on empty draft must leave empty draft
      await cite('cancel')
      const cancelEmpty = draft.pen.said() === ''

      // 2. Fresh cite with existing prefix -> Cancel must restore exact prefix (no stray space)
      draft.pen.edit(0, 0, 'prefix')
      await new Promise(r => setTimeout(r, 80))
      await cite('cancel')
      const cancelPrefix = draft.pen.said() === 'prefix'

      // 2b. Fresh cite inserted mid-draft ("a| b") -> Cancel must preserve "a b" (not "ab")
      draft.pen.edit(0, draft.pen.said().length, 'a b', 1, 1)
      await new Promise(r => setTimeout(r, 80))
      await cite('cancel')
      const cancelMidSpace = draft.pen.said() === 'a b'

      // 2c. Duplicate citation inserted before an existing identical citation -> Cancel removes ONLY the new one
      draft.pen.edit(0, draft.pen.said().length, '')
      await new Promise(r => setTimeout(r, 60))
      await cite('save')
      const existingCite = draft.pen.said()
      draft.pen.edit(0, 0, '', 0, 0)
      await new Promise(r => setTimeout(r, 60))
      await cite('cancel')
      const cancelDupKeep = draft.pen.said() === existingCite

      // 3. Fresh cite -> long comment1 -> Save -> check pen URL + surviving pencil trigger
      draft.pen.edit(0, draft.pen.said().length, '')
      await new Promise(r => setTimeout(r, 80))
      window.bloodCode.event('talk-cite-put', mid, sel)
      await new Promise(r => setTimeout(r, 140))
      await save(c1)
      const raw1 = draft.pen.said()
      const pencil1 = draft.querySelector('[data-citation-comment-trigger]')

      // 4. Re-open pencil -> exact byte-for-byte reload -> edit to c2 -> Save
      pencil1?.click()
      await new Promise(r => setTimeout(r, 140))
      const ta2 = document.querySelector('textarea[placeholder*="comment"]')
      const reloadedExact = ta2?.value === c1
      await save(c2)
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
      await save('Edited real chip only')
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
      const subId = ${JSON.stringify(THREAD_SUB)}
      for (let i = 0; i < 60 && !document.querySelector('[data-r=list] [data-act=open]'); i++) await new Promise(r => setTimeout(r, 100))
      // Verify sidebar thread row <li> elements inside side:* regions have non-zero height & sidebar-section metadata (menus_drag compatibility)
      const listEl = document.querySelector('ul[data-r=list]')
      const rowLis = [...(listEl?.children ?? [])].filter(e => e.dataset?.r?.startsWith('side:')).flatMap(e => [...e.children]).filter(e => e.tagName === 'LI')
      const dragRowsValid = rowLis.length > 0 && rowLis.every(li => li.getBoundingClientRect().height > 0 && !!li.dataset.sidebarSection)

      // Open the %3A subagent in a right-panel tab and verify its frame loads the agent's own conversation and shares the compiled WASM program.
      const pt0 = performance.now()
      window.bloodCode.event('panel-tab', 'chat:' + subId, '')
      let frame = null, frameText = ''
      for (let i = 0; i < 120; i++) {
        frame = document.querySelector('[data-side-chat-pane] iframe')
        frameText = frame?.contentDocument?.body?.textContent ?? ''
        if (frameText.includes('Independent Audit Complete')) break
        await new Promise(r => setTimeout(r, 25))
      }
      const panelTabMs = Math.round((performance.now() - pt0) * 10) / 10
      const panelTabLoaded = frameText.includes('Independent Audit Complete')
      const panelTabNotParent = !frameText.includes('Here are the three next steps:')
      const panelTabNotGone = !frameText.includes('This thread is no longer available.')
      const panelTabSharedWasm = !!frame?.contentWindow && frame.contentWindow.bloodCodeProgram === window.bloodCodeProgram
      const panelTabErrors = [...(frame?.contentWindow?.bloodCodeErrors ?? [])]
      window.bloodCode.event('panel-close', 'chat:' + subId, '')
      await new Promise(r => setTimeout(r, 60))

      const t0 = performance.now()
      window.bloodCode.event('open', subId, '')
      for (let i = 0; i < 80; i++) {
        if (document.body.textContent.includes('Independent Audit Complete')) break
        await new Promise(r => setTimeout(r, 25))
      }
      const loadMs = Math.round((performance.now() - t0) * 10) / 10
      const loaded = document.body.textContent.includes('Independent Audit Complete')
      const rows = document.querySelectorAll('.messages-timeline-row-frame').length
      const crashed = document.body.textContent.includes('Blood Code stopped') || document.body.textContent.includes('Something went wrong.')
      return {
        ok: panelTabLoaded && panelTabNotParent && panelTabNotGone && panelTabSharedWasm && panelTabErrors.length === 0 && loaded && dragRowsValid && !crashed && loadMs < 1500 && window.bloodCodeErrors.length === 0,
        panelTabLoaded, panelTabNotParent, panelTabNotGone, panelTabSharedWasm, panelTabMs, panelTabErrors,
        loaded, dragRowsValid, loadMs, rows, crashed, errors: window.bloodCodeErrors,
      }
    })()`)
    await cdp.screenshot('subagent-loaded')
    return res
  },

  async settings(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      const slugs = [
        // Every name of page_name in src/settings_kit.blood, then two that are no page.
        'general', 'appearance', 'chat', 'diffs', 'keybindings', 'voice', 'snap-shot', 'providers', 'tools', 'threads',
        'browser', 'devices', 'scheduled-tasks', 'projects', 'source-control', 'worktrees', 'connections', 'access', 'secrets',
        'maintenance', 'labs', 'blood-code', 'about', 'archived', 'diagnostics', 'open-source-licenses',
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
      // The report of the last cleanup, which nothing else on any page draws
      window.bloodCode.event('page', 'settings/maintenance', '')
      const maint = () => { const e = document.getElementById('storage-cleanup-last-run'); return !!e?.checkVisibility() && e.textContent.includes('2 removed, 1 kept') }
      for (let i = 0; i < 40 && !maint(); i++) await new Promise(r => setTimeout(r, 50))
      const hasMaint = maint()
      return { ok: failed.length === 0 && hasMaint && window.bloodCodeErrors.length === 0, checkedSlugs: slugs.length, failed, hasMaint, errors: window.bloodCodeErrors }
    })()`)
    await cdp.screenshot('settings-maint')
    return res
  },

  async work(cdp, baseUrl) {
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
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
    const {waitFor, click} = controls(cdp), said = "document.querySelector('[data-input=draft]')?.pen?.said()"
    // The address of a shared link opens a new thread with its words, without the hidden character, and says so.
    await post(baseUrl + '/e2e/helps?is=1') // only then can a thread start without a project
    await cdp.goto(`${baseUrl}/new?prompt=Hello%E2%80%8Bworld`)
    const cleaned = await waitFor(`${said} === 'Helloworld'`)
    const hasWarning = await waitFor(`document.body.textContent.includes('This prompt had hidden characters, it may be malicious')`)
    // A link to a thread where something is written asks before it replaces that.
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    await waitFor(`!!document.querySelector('[data-input=draft]')?.pen && !!document.querySelector('[data-r^="text:"]')`)
    await cdp.eval(`(async () => {
      const { pen } = document.querySelector('[data-input=draft]'), { link } = await import(new URL('desktop.js', document.querySelector('script[type=module]').src))
      pen.edit(0, pen.said().length, 'Existing user work'); window.bloodCode.event('draft', '', 'Existing user work')
      link('https://app.t3.codes/threads/env-e2e-local/e2e-thread-main?prompt=Second%E2%80%8Bprompt')
    })()`)
    const asked = await waitFor(`!!document.querySelector('[data-act=desk-prompt]') && ${said} === 'Existing user work'`)
    if (asked) await click('[data-act=desk-prompt]')
    const replaced = asked && await waitFor(`${said} === 'Secondprompt' && !document.querySelector('[data-act=desk-prompt]')`), errors = await cdp.eval('window.bloodCodeErrors'); await post(baseUrl + '/e2e/helps?is=0')
    return {ok:cleaned && hasWarning && replaced && !errors.length, cleaned, hasWarning, asked, replaced, errors}
  },

  async 'thread-links'(cdp, baseUrl) {
    await fetch(`${baseUrl}/e2e/reset`, { method: 'POST' })
    await cdp.goto(`${baseUrl}/env-e2e-local/e2e-thread-main`)
    const res = await cdp.eval(`(async () => {
      for (let i = 0; i < 60 && !(document.querySelector('[data-input=draft]')?.pen && document.querySelector('[data-r^="text:"]')); i++) await new Promise(r => setTimeout(r, 100))
      const draft = document.querySelector('[data-input=draft]')
      if (!draft?.pen) return { ok: false, why: 'draft or pen missing' }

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
      dt.setData('text/plain', 'https://app.t3.codes/threads/env-e2e-local/' + encodeURIComponent(${JSON.stringify(THREAD_SUB)}))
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
      // A long branch shrinks before either action moves. Restore still uses the full name.
      await set('branch')
      await cdp.goto(baseUrl+'/env-e2e-local/e2e-thread-main')
      await click('[data-input=draft]')
      await cdp.send('Input.insertText', {text:'Check the branch'})
      const branch = '[data-pill-notice=branch]'
      await cdp.waitFor(`document.querySelector('${branch} code')?.offsetWidth`, 12000, 'branch notice')
      const {name, aligned, truncated} = await cdp.eval(`(() => {
        const row = document.querySelector('${branch}'), code = row.querySelector('code')
        const middle = e => { const r = e.getBoundingClientRect(); return r.y + r.height / 2 }
        const aligned = [...row.querySelectorAll('[data-slot=composer-banner-icon], button')].every(e => Math.abs(middle(e) - middle(code)) < 1)
        const truncated = code.scrollWidth > code.clientWidth && getComputedStyle(code).textOverflow === 'ellipsis'
        return {name:code.textContent, aligned, truncated:truncated && code.title.includes(code.textContent)}
      })()`)
      await cdp.screenshot('activity-branch')
      await post(baseUrl+'/e2e/mute?tags=vcs.switchRef')
      await click(branch+' [data-act=talk-note-branch]')
      const restoring = await waitFor("document.querySelector('[data-act=talk-note-branch]:disabled')?.textContent === 'Restoring...'")
      await post(baseUrl+'/e2e/mute')
      const {rpcLog} = await (await fetch(baseUrl+'/e2e/log')).json()
      await click(branch+' [data-act=talk-note-close]')
      const dismissed = await waitFor(`!document.querySelector('${branch}')`)
      results.branch = aligned && truncated && restoring && dismissed && rpcLog.some(r => r.tag === 'vcs.switchRef' && r.payload.refName === name)
      // A lost connection is the pill itself: its icon stands level with its words.
      await set('working'); await cdp.goto(baseUrl+'/env-e2e-local/e2e-thread-main'); await waitFor("!!document.querySelector('[data-pill-toggle]')?.offsetWidth")
      await cdp.eval("window.WebSocket = class { constructor(url) { this.url = url; this.readyState = 0 } send() {} close() {} }, 0"); await fetch(baseUrl+'/e2e/drop',{method:'POST'})
      const middle = e => `(r => r.y + r.height / 2)(document.querySelector('[data-pill-notice=conn] ${e}').getBoundingClientRect())`
      results.lost = await waitFor("!!document.querySelector('[data-pill-notice=conn] svg')") && await cdp.eval(`Math.abs(${middle('[data-slot=composer-banner-icon] svg')} - ${middle('[data-slot=composer-banner-content]')}) < 1`)
      await cdp.screenshot('activity-lost')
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
      const settled = await waitFor(`!document.querySelector('.bv, .bc-ride') && document.documentElement.style.backgroundColor === '${red ? 'rgb(24, 16, 16)' : 'rgb(16, 16, 16)'}'`)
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

  async fleetLimits(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp)
    const reset = () => cdp.eval("localStorage.removeItem('blood:fleet'); localStorage.removeItem('t3code:usage-page-preferences:v1')")
    await cdp.goto(baseUrl + '/agents')
    await reset()
    await post(baseUrl + '/e2e/reset')
    await cdp.goto(baseUrl + '/agents')
    try {
      const summary = "document.querySelector('.fu-summary')?.textContent"
      if (!await waitFor(`${summary}?.includes('0%')`)) return {ok:false, reason:'No folded summary'}
      const folded = await cdp.eval(summary)
      const {rpcLog} = await (await fetch(baseUrl + '/e2e/log')).json()
      if (rpcLog.some(r => r.tag === 'server.getUsageSummary' || (r.tag === 'server.refreshProviders' && r.payload?.limitsOnly))) return {ok:false, reason:'Usage scan while folded'}
      await click('[data-act=fleet-usage]')
      if (!await waitFor("document.querySelector('[data-act=fleet-limits-view][aria-pressed=true]')?.dataset.id === 'capillaries'")) return {ok:false, reason:'Default view'}
      await click('[data-act=fleet-limits-fold]')
      if (!await waitFor("document.querySelectorAll('.fu-track').length === 2")) return {ok:false, reason:'Missing secondary limit'}
      if (!await waitFor("!!document.querySelector('[data-fed] .fu-actions .fu-key') && !!document.querySelector('.fu-fill[data-fleet-meter]')")) return {ok:false, reason:'Capillary flow'}
      await cdp.screenshot('fleet-capillaries')
      await click('[data-act=fleet-limits-all]')
      if (!await waitFor("document.querySelectorAll('.fu-track').length === 1")) return {ok:false, reason:'Collapse all'}
      await click('[data-act=fleet-limits-view][data-id=resets]')
      if (!await waitFor("document.querySelectorAll('[data-act=fleet-limits-time]').length === 1")) return {ok:false, reason:'Spent week should hold both limits until the weekly reset'}
      await click('[data-act=fleet-limits-time]')
      if (!await waitFor("document.querySelectorAll('.fu-schedule [data-act=menu-set-use-limit]').length === 2")) return {ok:false, reason:'Limits with a shared reset'}
      if (!await waitFor("!!document.querySelector('[data-fed] .fu-scale[data-fleet-meter]') && !!document.querySelector('.fu-select [data-fleet-meter]')")) return {ok:false, reason:'Reset flow'}
      await cdp.screenshot('fleet-resets')
      await click('[data-act=fleet-usage]')
      if (!await waitFor(`${summary} === ${JSON.stringify(folded)} && !document.querySelector('[data-fed]')`)) return {ok:false, reason:'Fold changed with view'}
      await click('[data-act=fleet-usage]')
      await click('[data-act=fleet-limits-view][data-id=capillaries]')
      return {ok:await waitFor("!!document.querySelector('.fu-stack .fu-fold') && !bloodCodeErrors.length")}
    } finally { await reset() }
  },

  async usage(cdp, baseUrl) {
    const url = baseUrl + '/env-e2e-local/e2e-thread-main'
    const {click, waitFor, tap, press} = controls(cdp)
    const open = async () => {
      await cdp.goto(url)
      if (!await cdp.eval("!!document.querySelector('[data-fleet]')")) await click('[data-act=fleet-toggle]')
      if (!await waitFor("!!document.querySelector('[data-act=fleet-usage]')")) return false
      if (await cdp.eval("document.querySelector('[data-act=fleet-usage]').ariaExpanded === 'false'")) await click('[data-act=fleet-usage]')
      return waitFor("!!document.querySelector('.f-report [data-use-plot], .f-report [data-act=fleet-limits-view]')")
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
      await tap(point.x, point.y)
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
        await press('Escape')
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
    if (failure) return failure
    // Another tab chose 7 days meanwhile. A choice made here keeps that.
    await cdp.eval(`(() => { const k = 't3code:usage-page-preferences:v1'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), windowDays: 7 })) })()`)
    await click('.f-report [data-act=set-use-metric][data-id=tokens]')
    if (!await waitFor(`(() => { const now = JSON.parse(localStorage.getItem('t3code:usage-page-preferences:v1')); return now.metric === 'tokens' && now.windowDays === 7 })()`)) return {ok:false, reason:'A choice of another tab was overwritten'}
    return {ok:await cdp.eval('window.bloodCodeErrors.length === 0'), days:[1, 7, 30, 90], metrics:['tokens','cost'], reloaded:true}
  },

  // All agents: only who works or waits is there. The machines stand below, each opens to what it does now, and nobody is asked once it is closed.
  async allAgents(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp), bad = [], want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }, pause = ms => new Promise(r => setTimeout(r, ms))
    const asked = async tag => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === tag).length, box = '.f-mach h3 button', open = s => `document.querySelector('${s}')?.ariaExpanded === 'true'`
    try {
      await cdp.goto(baseUrl + '/agents'); await cdp.eval("localStorage.removeItem('blood:fleet')"); await post(baseUrl + '/e2e/reset'); await post(baseUrl + '/e2e/crowd?n=2&old=1&run=1'); await cdp.goto(baseUrl + '/agents')
      await want('who works is there', "document.querySelectorAll('.f-soul:not(.f-mach)').length === 2 && !document.querySelector('.f-col').innerText.includes('Highlight and cite')")
      await want('machines are the last group', "[...document.querySelectorAll('.f-nest')].at(-1)?.ariaLabel === 'Machines' && document.querySelector('.f-mach .f-time').textContent === '2 agents'")
      await want('usage is closed', "document.querySelector('[data-act=fleet-usage]')?.ariaExpanded === 'false' && !document.querySelector('.f-report .usage-tools')?.checkVisibility()")
      await want('how hard it works is on its line', "/\\d+%/.test(document.querySelector('.f-load')?.innerText) && document.querySelector('.f-load').innerText.includes('of 32.0 GB') && document.querySelector('.f-load').innerText.includes('120 GB free')")
      const first = await cdp.eval("document.querySelector('.f-load').innerText"); await want('its numbers move', `document.querySelector('.f-load').innerText !== ${JSON.stringify(first)}`)
      if (await asked('subscribeResourceTelemetry') || !await cdp.eval("(([n, l]) => l.left > n.right && Math.abs(l.top - n.top) < 8)(['h3', '.f-load'].map(q => document.querySelector('.f-mach ' + q).getBoundingClientRect()))")) bad.push('closed it is one line, and nobody asks what runs there')
      await cdp.screenshot('all-agents')
      await click('.f-load'); await want('one click shows what runs there', "(t => t?.includes('claude × 2') && t.includes('Server on port 5733') && t.includes('5.00 GB'))(document.querySelector('.f-runs')?.innerText)")
      await pause(700); await cdp.screenshot('all-agents-machine')
      const n = await asked('server.getHostResources'); await pause(10500); const more = await asked('server.getHostResources') - n; if (more < 1 || more > 3) bad.push(`asked ${more} times in ten seconds`)
      await cdp.eval(`document.querySelector('${box}').focus()`); await press('ArrowLeft'); await want('the left arrow closes it', `!(${open(box)})`); await press('ArrowRight'); await want('the right arrow opens it', open(box))
      await click('.f-nest[aria-label=Machines] h2 button'); await pause(1200); const last = await asked('server.getHostResources'); await pause(6000); if (await asked('server.getHostResources') !== last) bad.push('asked after the group closed')
      await want('no errors', 'bloodCodeErrors.length === 0')
      return {ok:!bad.length, bad, more}
    } finally { await cdp.eval("localStorage.removeItem('blood:fleet')").catch(() => {}); await post(baseUrl + '/e2e/crowd?n=0') }
  },

  // Blood Mode: every icon has blood in it, more of it flows on the page of all agents, and what was counted is red there and in Usage.
  async bloodMode(cdp, baseUrl) {
    const {waitFor} = controls(cdp), red = c => { const m = /oklch\(([\d.]+) ([\d.]+) ([\d.]+)/.exec(c); return !!m && m[2] > .15 && m[3] > 15 && m[3] < 30 }
    const read = () => cdp.eval(`(async () => {
      await bloodCode.ready(); const all = [...document.querySelectorAll('svg.blood-icon')], ink = q => { const e = document.querySelector(q); return e ? getComputedStyle(e).color : '' }
      const x = bloodCode.exports, n = x.blood_code_flow_size() >>> 0, p = x.blood_alloc(n * 4, 16) >>> 0, at = document.querySelector('[data-fleet-scroll]').scrollTop; let f
      for (let i = 0; i < 240; i++) x.blood_code_flow(bloodCode.handle, .0167, at, -128, 1156, p, n)
      f = new Float32Array(x.memory.buffer, p, n); const B = 24 + 88 * 28 * 8, out = {icons:all.length, dry:all.filter(e => e.classList.contains('blood-icon-dry') && !/fill-current|blood-icon-full|bc-dry/.test(e.getAttribute('class'))).length, cells:f[2], hard:f[6], heart:[0, 1, 2, 3, 4].map(i => +(f[B + i * 8 + 2] / f[B + 2]).toFixed(3))}
      x.blood_free(p, n * 4); return {...out, total:ink('.f-report .text-4xl'), metric:ink('.f-report dd'), label:ink('.f-report dt'), errors:bloodCodeErrors.length}
    })()`)
    const wear = async on => { await cdp.eval(`localStorage.setItem('t3code:usage-page-preferences:v1', '{"metric":"tokens"}'); localStorage.setItem('blood:palette', '${on ? 'mode' : ''}'); localStorage.setItem('blood:fleet', '{"turned":["usage"]}')`); await cdp.goto(baseUrl + '/agents'); return waitFor("!!document.querySelector('.f-report [data-use-plot]') && !!document.querySelector('.f-report .text-4xl')") }
    await cdp.goto(baseUrl + '/agents')
    try {
      if (!await wear(false)) return {ok:false, reason:'All agents'}
      const plain = await read(); if (!await wear(true)) return {ok:false, reason:'All agents in Blood Mode'}
      const blood = await read(); await cdp.screenshot('blood-mode-agents'); await cdp.eval("document.querySelector('.f-report').scrollIntoView()"); await cdp.screenshot('blood-mode-usage')
      await wear(false); const after = await read()
      const ok = plain.dry > 0 && blood.dry === 0 && after.dry === plain.dry && plain.hard === 0 && blood.hard === 1 && blood.cells >= plain.cells && String(blood.heart) === String(plain.heart) &&
        red(blood.total) && red(blood.metric) && !red(blood.label) && !red(plain.total) && !red(plain.metric) && blood.errors === 0
      return {ok, plain, blood}
    } finally { await cdp.eval("localStorage.removeItem('blood:palette'); localStorage.removeItem('t3code:usage-page-preferences:v1')").catch(() => {}) }
  },

  // The late part of the program: what needs it while it is still on its way comes when it is there, and nothing is lost. When the server has no such file the page starts again, once.
  async latePart(cdp, baseUrl) {
    const {waitFor} = controls(cdp), url = baseUrl + '/env-e2e-local/e2e-thread-main', pen = "!!document.querySelector('[data-input=draft]')?.pen", rest = is => post(baseUrl + '/e2e/rest?is=' + is)
    if (await isWhole(baseUrl)) return {ok:true, whole:true}
    const held = () => isHeld(cdp)
    try {
      await rest('hold'); await cdp.goto(url); if (!await waitFor(pen)) return {ok:false, reason:'The first page waits for the late part'}
      const early = await held(); await cdp.eval("(() => { const p = document.querySelector('[data-input=draft]').pen; p.edit(0, p.said().length, 'kept through it') })()")
      await cdp.eval("void bloodCode.event('page', 'settings/diagnostics', '')"); await cdp.eval("new Promise(r => setTimeout(r, 1200))"); const waits = await held()
      // What happens in the meantime is not lost either.
      await cdp.eval("void bloodCode.event('page', 'settings/keybindings', '')"); const before = await cdp.eval("!!document.querySelector('[data-set-pane]')")
      await rest(''); const came = await waitFor("location.pathname.endsWith('/settings/keybindings') && !!document.querySelector('[data-set-pane]')"), free = !await held()
      await cdp.eval("void bloodCode.event('page-close', '', '')"); const kept = await waitFor("document.querySelector('[data-input=draft]')?.pen?.said() === 'kept through it'")
      const errors = await cdp.eval('bloodCodeErrors.length')
      // The same while a kept draft is on its way into the box: what was typed over it wins, in the box and in what is kept.
      const old = 'an older draft', set = "(v => { const p = document.querySelector('[data-input=draft]').pen; p.edit(0, p.said().length, v); p.tell() })"
      await rest('hold'); await cdp.goto(url); await waitFor(pen); await cdp.eval("void bloodCode.event('page', 'settings/diagnostics', '')"); const stuck = await held()
      await cdp.eval(`void bloodCode.event('draft', '', '${old}'); document.querySelector('[data-input=draft]').pen.set('${old}'); ${set}('typed over it')`); await rest('')
      await waitFor("location.pathname.endsWith('/settings/diagnostics')"); await cdp.eval("void bloodCode.event('page-close', '', '')")
      const over = stuck && await waitFor("document.querySelector('[data-input=draft]')?.pen?.said() === 'typed over it'")
      // A server with another build.
      await cdp.eval("sessionStorage.removeItem('blood:again')"); await rest('gone'); await cdp.goto(url); await waitFor(pen); const born = await cdp.eval('performance.timeOrigin')
      await cdp.eval("void bloodCode.event('page', 'settings/diagnostics', '')").catch(() => {}); let again = false
      for (let i = 0; i < 60 && !again; i++) { await new Promise(r => setTimeout(r, 100)); again = await cdp.eval(`performance.timeOrigin !== ${born}`).catch(() => false) }
      return {ok:!early && waits && !before && came && free && kept && over && errors === 0 && again, early, over, waits, before, came, free, kept, errors, again}
    } finally { await rest(''); await cdp.goto(url); await cdp.eval("sessionStorage.removeItem('blood:again')").catch(() => {}); cdp.pageErrors.length = 0 }
  },

  // The memory of the program only ever grows, so what the first drawing of a long list takes stays with the page. What it writes for the shell is read in pieces, and nothing between two of them is lost.
  async leanMemory(cdp, baseUrl) {
    const {waitFor} = controls(cdp), url = baseUrl + '/env-e2e-local/e2e-thread-main', whole = await isWhole(baseUrl), many = 1500, some = 200, rest = (is = '') => whole || post(baseUrl + '/e2e/rest?is=' + is)
    const listed = n => waitFor(`document.querySelectorAll('[data-slot=sidebar] [data-act=open][data-id^=e2e-crowd-]').length === ${n}`), memory = () => cdp.eval('bloodCode.exports.memory.buffer.byteLength / 1048576'), errors = () => cdp.eval('bloodCodeErrors.length')
    try {
      // With the late part held back, a new copy of the program hears all of it again, piece by piece, and has to stand where the first one stood.
      await rest('hold'); await post(baseUrl + '/e2e/crowd?n=' + some); await cdp.goto(url); const first = await listed(some), few = await memory()
      await cdp.eval("void bloodCode.event('page', 'settings/diagnostics', '')"); await rest()
      const again = await waitFor("location.pathname.endsWith('/settings/diagnostics') && !!document.querySelector('[data-set-pane]')"); await cdp.eval("void bloodCode.event('page-close', '', '')")
      const kept = await listed(some) && await errors() === 0
      await post(baseUrl + '/e2e/crowd?n=' + many); await cdp.goto(url); const all = await listed(many), full = await memory(), each = (full - few) * 1024 / (many - some)
      return {ok:first && again && kept && all && await errors() === 0 && each < 34, first, again, kept, all, few, full, kilobytesEach:+each.toFixed(1)}
    } finally { await rest(); await post(baseUrl + '/e2e/crowd?n=0'); await cdp.goto(url) }
  },

  // Whatever the open conversation holds, it is read and drawn by the first part of the program: with the late one held back all of it is there, and the page answers.
  // One that waits calls something tools/split.mjs left out: see TALK there, and how tools/start.txt is written.
  async scenes(cdp, baseUrl) {
    const {waitFor} = controls(cdp), whole = await isWhole(baseUrl), waits = [], ask = (path, body) => post(baseUrl + '/e2e/' + path, body), second = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second'])
    const failed = (kind, message) => ({ run: 'run-failed', class: kind, code: 'x', message }), wide = [1440, 900], phone = [390, 844]
    const T3 = {'blood:look':'t3'}, light = {'t3code:theme-appearance-mode':'light'}, own = {'t3code:theme':'meadow', 't3code:themes:v1':JSON.stringify([{id:'meadow', label:'Meadow', appearance:'light', colors:{chrome:'#e4f0e2', canvas:'#f4faf3'}}])}
    // The library sorts more than 256 threads another way than a few, and reads a number with an exponent by a function that no other needs.
    const fine = {'t3code:theme':'fine', 't3code:themes:v1':JSON.stringify([{id:'fine', label:'Fine', appearance:'light', colors:{chrome:'oklch(0.94 2.1e-7 145)', canvas:'#f4faf3'}}])}
    const two = {'blood:pairs':JSON.stringify([{id:'env-e2e-two', label:'Second', http:second.url, until:Date.now() + 1e9, token:'e2e'}])}
    // A color of the reader's own for a group.
    const dyed = {'blood:group-marks':JSON.stringify({g2:{hue:'#2a7ff0'}})}
    const visits = [...Object.keys(SCENES).map(name => ({ name })), { name: 'work', size: phone, keep: T3 }, { name: 'talk', size: phone, keep: light }, { name: 'talk', keep: {...T3, ...light} }, { name: 'work', keep: {...T3, ...own} }, { name: 'talk', keep: {'blood:palette':'"red"'} }, { name: 'talk', keep: {...T3, ...fine} }, { name: 'talk', crowd: 300 }, { name: 'talk', keep: two }, { name: 'talk', keep: two, crowd: 300 }, { name: 'list', keep: dyed }, { name: 'list', keep: {...dyed, ...light} }, { name: 'list', keep: T3 },
      ...['working', 'approval', 'question', 'secret'].map(activity => ({ name: 'talk', activity })), { name: 'work', fault: failed('provider', 'It **broke** at `a`') }, { name: 'work', fault: failed('usage_limit', 'Limit reached') }]
    const keys = [...new Set(visits.flatMap(v => Object.keys(v.keep ?? {})))], clear = `for (const k of ${JSON.stringify(keys)}) localStorage.removeItem(k)`
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!whole) await ask('rest?is=hold')
      for (const { name, size = wide, keep = {}, activity = '', fault = null, crowd = 0 } of visits) {
        await ask('scene?is=' + name); await ask('crowd?n=' + crowd); await ask('activity?view=' + activity); await ask('fault', fault)
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: size === phone })
        await cdp.eval(`${clear}; for (const [k, v] of Object.entries(${JSON.stringify(keep)})) localStorage.setItem(k, v)`)
        await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
        const shown = `(document.querySelector('[data-r=rows]')?.textContent.includes('${SCENES[name].end}') && !!document.querySelector('[data-input=draft]')?.pen && document.querySelectorAll('[data-r="side:e2e-crowd-${crowd - 1}"]').length === ${crowd ? 1 : 0})`
        await waitFor(`(async () => ${shown} || await ${HELD})()`)
        // The answers to what the page asks for on its way come after the conversation.
        await pause(500); if (!await cdp.eval(shown) || await isHeld(cdp) || cdp.pageErrors.length) waits.push([name, size[0], ...Object.values(keep), activity, fault?.class, crowd && crowd + ' threads', ...cdp.pageErrors].filter(Boolean).join(' '))
      }
      return {ok: waits.length === 0, visits: visits.length, whole, waits}
    } finally {
      second.proc.kill()
      for (const path of ['rest', 'scene', 'crowd', 'activity?view=']) await ask(path); await ask('fault', null)
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
      await cdp.eval(clear).catch(() => {})
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
    }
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

  // A browser that is new to the machine: a wrong code is told, and a link with the right one leads into the app and stays signed in.
  async pairHere(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), bad = [], own = await startServer('mock-server.mjs', ['--dist', distDir]), app = `!!document.querySelector('[data-input=draft]')?.pen`, asks = `location.pathname === '/pair' && !!document.querySelector('[data-input="pairing-token"]')`
    try {
      await post(own.url + '/e2e/lock?code=GOODCODE1')
      await cdp.goto(own.url + '/'); if (!await waitFor(asks)) throw Error('A new browser is not asked for a code')
      await click('[data-input="pairing-token"]'); await cdp.send('Input.insertText', {text:'WRONGCODE'}); await click('form [type=submit]')
      if (!await waitFor(`document.body.innerText.includes('Invalid pairing token. Check the token and try again.')`)) bad.push('a wrong code is not told')
      await cdp.goto(own.url + '/pair#token=GOODCODE1'); if (!await waitFor(app)) throw Error('The link does not lead into the app')
      await cdp.goto(own.url + '/'); if (!await waitFor(app)) bad.push('signed out after a reload')
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: [...cdp.pageErrors]}
    } catch (e) { return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally {
      // The page still loads its last files, so it goes before its server does. What it said until then is in the answer.
      await cdp.goto(baseUrl + '/'); own.proc.kill(); cdp.pageErrors.length = 0; await cdp.send('Network.clearBrowserCookies').catch(() => {})
    }
  },

  // "New thread in group", by mouse: it never starts in a project that was archived, and on the machine that was clicked.
  async groupHomes(cdp, baseUrl) {
    const {click, waitFor, move} = controls(cdp), bad = [], at = '2026-12-24T04:00:00.000Z', second = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second'])
    const list = (body, to = baseUrl) => post(to + '/e2e/list', body), HEAD = '[data-group="active:gh"]', NEW = '[data-r=layer] [data-id^="new"]', kid = (host, project) => `[data-r=layer] [data-id="new:${host}\t${project}"]`
    const project = (id, gone) => ({kind:'project.updated', project:{id, title:id.slice(5), workspaceRoot:'/tmp/e2e/' + id, createdAt:at, updatedAt:at, isScratch:false, archivedAt:gone ? at : null}})
    const thread = (id, projectId) => ({kind:'thread.updated', thread:{id, projectId, title:'Boat ' + id, providerInstanceId:'claudeAgent', modelSelection:{instanceId:'claudeAgent', model:'claude-opus-5-6'}, runtimeMode:'auto-accept-edits', interactionMode:'default', branch:'main', worktreePath:null, status:'completed', createdAt:at, updatedAt:at, lastVisitedAt:at, archivedAt:null, settledAt:null, group:{id:'gh', name:'Boats', icon:{kind:'lucide', name:'folder', color:'sky'}}}})
    const launches = async (of = baseUrl) => (await (await fetch(of + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.launchThread').map(r => r.payload)
    const open = async () => { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!await waitFor(`!!document.querySelector('${HEAD}') && !!document.querySelector('[data-input=draft]')?.pen`)) throw Error('No group in the list'); return menu() }
    const menu = async () => { await move(HEAD); await click(HEAD + ' [data-act=menu-group]'); if (!await waitFor(`!!document.querySelector('${NEW}')`)) throw Error('No menu') }
    const send = async words => { if (!await waitFor(`!document.querySelector('[data-r^="text:"]') && document.querySelector('[data-input=draft]')?.pen?.said() === ''`)) { bad.push(words + ': no page to write on'); return } await click('[data-input=draft]'); await cdp.send('Input.insertText', {text:words}); if (!await waitFor("!!document.querySelector('button[type=submit]:enabled')")) { bad.push(words + ': cannot send'); return } await click('button[type=submit]') }
    const went = async (words, of, projectId) => { for (const end = Date.now() + 8000; Date.now() < end; await pause(50)) { const l = (await launches(of)).find(p => p.initialMessage?.text === words); if (l) { if (l.projectId !== projectId || l.group?.id !== 'gh') bad.push(`${words}: went to ${l.projectId}`); return } } bad.push(words + ': never sent') }
    try {
      // Most of the group is in the archived project, the rest in one that is there: a single place, without a list.
      await list({changes:[project('proj-alpha', true), project('proj-beta'), thread('b1', 'proj-alpha'), thread('b2', 'proj-alpha'), thread('b3', 'proj-beta')]})
      await open(); await cdp.screenshot('group-new-one'); await click(NEW); await send('One place'); await went('One place', baseUrl, 'proj-beta')
      // Two that are there: the reader chooses.
      await list({changes:[project('proj-alpha', false)]}); await open(); await click(NEW)
      if (!await waitFor(`!!document.querySelector(${JSON.stringify(kid('', 'proj-alpha'))}) && !!document.querySelector(${JSON.stringify(kid('', 'proj-beta'))})`)) bad.push('two places: no list')
      await cdp.screenshot('group-new-two'); await click(kid('', 'proj-alpha')); await send('Two places'); await went('Two places', baseUrl, 'proj-alpha')
      // Neither is there: nothing can be chosen, and a click does nothing.
      await list({changes:[project('proj-alpha', true), project('proj-beta', true)]}); await open(); const before = (await launches()).length
      if (!await cdp.eval(`document.querySelector('${NEW}').closest('[data-disabled]') !== null`)) bad.push('no place: can be chosen')
      await cdp.screenshot('group-new-none'); await click(NEW); await pause(200)
      if (!await cdp.eval(`!!document.querySelector('[data-r^="text:"]')`) || (await launches()).length !== before) bad.push('no place: something started')
      // The same ids on another machine, where the other one is archived.
      await list({changes:[project('proj-alpha', false)]}); await list({changes:[project('proj-alpha', true), project('proj-beta'), thread('b4', 'proj-alpha'), thread('b5', 'proj-beta')]}, second.url)
      await cdp.eval(`localStorage.setItem('blood:pairs', ${JSON.stringify(JSON.stringify([{id:'env-e2e-two', label:'Second', http:second.url, until:Date.now() + 1e9, token:'e2e'}]))})`)
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!await waitFor(`!!document.querySelector('[data-r="side:b5"]')`)) throw Error('No second machine')
      await menu(); await click(NEW)
      if (!await waitFor(`document.querySelectorAll('[data-r=layer] [data-id^="new:"]').length >= 2`)) bad.push('two machines: no list')
      const kids = await cdp.eval(`[...document.querySelectorAll('[data-r=layer] [data-id^="new:"]')].map(e => e.dataset.id + ' ' + e.innerText.replace(/\\s+/g, ' ').trim())`)
      if (kids.length !== 2 || !kids[0].startsWith('new:\tproj-alpha') || !kids[1].startsWith('new:env-e2e-two\tproj-beta') || !kids[1].includes('Second')) bad.push(['two machines', kids])
      await cdp.screenshot('group-new-machines'); await click(kid('env-e2e-two', 'proj-beta')); await send('Other machine'); await went('Other machine', second.url, 'proj-beta')
      if ((await launches()).some(p => p.initialMessage?.text === 'Other machine')) bad.push('other machine: also here')
      return {ok: !bad.length && !cdp.pageErrors.length, bad, kids, errors: cdp.pageErrors}
    } catch (e) { return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { second.proc.kill(); await cdp.eval(`['blood:pairs', 'blood:unsent'].forEach(k => localStorage.removeItem(k))`).catch(() => {}); await list(null) }
  },

  // In the desktop app, a link to this computer made while a thread of another machine is open: it has the addresses of this computer.
  async linkHere(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), bad = [], [own, far] = await Promise.all([['env-e2e-two', 'Second'], ['env-e2e-far', 'Far']].map(([id, label]) => startServer('mock-server.mjs', ['--dist', distDir, '--env-id', id, '--label', label, '--second'])))
    const there = {id:'far-boat', projectId:'proj-alpha', title:'Boat far away', providerInstanceId:'claudeAgent', modelSelection:{instanceId:'claudeAgent', model:'claude-opus-5-6'}, runtimeMode:'auto-accept-edits', interactionMode:'default', branch:'main', worktreePath:null, status:'completed', createdAt:'2026-12-24T04:00:00.000Z', updatedAt:'2026-12-24T04:00:00.000Z', lastVisitedAt:'2026-12-24T04:00:00.000Z', archivedAt:null, settledAt:null}
    const deaf = await listen(cdp, `localStorage.setItem('blood:pairs', ${JSON.stringify(JSON.stringify([{id:'env-e2e-far', label:'Far', http:far.url, until:Date.now() + 1e9, token:'e2e'}]))})
      const net = { mode:'local-only', endpointUrl:null, advertisedHost:null, tailscaleServeEnabled:false, tailscaleServePort:443 }
      window.desktopBridge = { getLocalEnvironmentEnabled: () => true, getLocalEnvironmentBearerToken: async () => 'e2e', getHostEnvironmentId: async () => 'env-e2e-two', getLocalEnvironmentBootstraps: () => [{ id: 'primary', label: 'Second', httpBaseUrl: '${own.url}', wsBaseUrl: '${own.url.replace('http', 'ws')}', bootstrapToken: 'e2e' }],
        getServerExposureState: async () => net, getAdvertisedEndpoints: async () => [], setServerExposureMode: async () => net, setTailscaleServeEnabled: async () => net }`)
    try {
      await post(far.url + '/e2e/list', {changes:[{kind:'thread.updated', thread:there}]})
      await cdp.goto(baseUrl + '/'); await waitFor(`e2eSaid.some(s => s[0] === 'desk-near' && s[1] === 'env-e2e-two')`)
      await click('[data-r="side:far-boat"] [data-act=open]')
      // Now this computer is the one that is connected on the side.
      if (!await waitFor(`e2eSaid.some(s => s[0] === 'fleet-up' && s[1] === 'env-e2e-two')`)) throw Error('The thread of the other machine did not open')
      await cdp.eval(`bloodCode.event('page', 'settings/access', '')`); await click('[data-act=menu-share-at]'); await click('[data-act=share-at][data-id="env-e2e-two"]')
      if (!await waitFor(`!!document.querySelector('[aria-label="Enable network access"][data-act=menu-mac-net]')`)) bad.push('no switch for the network')
      await click('[data-act=menu-set-link]'); await click('[data-act=set-link-make]')
      if (!await waitFor(`!!document.querySelector('[data-r=layer] [data-act=share-link]')`)) bad.push('no link')
      if (!await waitFor(`!!document.querySelector('[data-r=layer] svg[aria-label^="Pairing link. Scan"]')`)) bad.push('no code to scan')
      const said = await cdp.eval(`document.querySelector('[data-r=layer]').innerText`); await cdp.screenshot('link-here')
      if (!said.includes('http://192.168.7.7:3773/pair#token=E2ECODE') || said.includes('reachable host')) bad.push(['link', said])
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: cdp.pageErrors}
    } catch (e) { await cdp.screenshot('link-here-stop'); return {ok:false, bad: [...bad, e.message.split('\n')[0]], said: await cdp.eval('e2eSaid.map(s => s.join(" ").slice(0, 90)).slice(-25)').catch(() => 0)} } finally { await deaf(); own.proc.kill(); far.proc.kill(); await cdp.goto(baseUrl + '/'); await cdp.eval("['blood:pairs', 'blood:machine'].forEach(k => localStorage.removeItem(k))").catch(() => {}); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); cdp.pageErrors.length = 0 }
  },

  // In the desktop app on Windows, a server runs in WSL beside this one: its row in Sharing & access, its question, the palette's entry, and the path of a folder there.
  async wslRow(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), bad = [], [own, linux] = await Promise.all([['env-e2e-two', 'Windows'], ['env-e2e-wsl', 'Ubuntu box']].map(([id, label]) => startServer('mock-server.mjs', ['--dist', distDir, '--env-id', id, '--label', label, '--second'])))
    const deaf = await listen(cdp, `Object.defineProperty(navigator, 'platform', { get: () => 'Win32' })
      const wsl = { enabled:true, distro:null, available:true, wslOnly:false, preflightError:null, distros:[{ name:'Ubuntu', isDefault:true, version:2 }, { name:'Debian', isDefault:false, version:2 }] }, set = k => async v => { wslSaid.push([k, v]); wsl[k] = v; return { ...wsl } }
      window.wslSaid = []
      window.desktopBridge = { getClientPlatform: () => 'win32', getLocalEnvironmentEnabled: () => true, getLocalEnvironmentBearerToken: async () => 'e2e', getHostEnvironmentId: async () => 'env-e2e-two',
        getLocalEnvironmentBootstraps: () => [{ id:'primary', label:'Windows', httpBaseUrl:'${own.url}', wsBaseUrl:'${own.url.replace('http', 'ws')}', bootstrapToken:'e2e' }, { id:'wsl:Ubuntu', label:'Ubuntu box', runningDistro:'Ubuntu', httpBaseUrl:'${linux.url}', wsBaseUrl:'${linux.url.replace('http', 'ws')}', bootstrapToken:'e2e' }],
        getWslState: async () => ({ ...wsl }), setWslBackendEnabled: set('enabled'), setWslDistro: set('distro'), setWslOnly: set('wslOnly'), pickFolder: async o => { wslSaid.push(['pick', JSON.stringify(o)]); return null } }`)
    try {
      await cdp.goto(baseUrl + '/'); if (!await waitFor(`e2eSaid.some(s => s[0] === 'desk-near' && s[1] === 'env-e2e-two') && e2eSaid.some(s => s[0] === 'fleet-up' && s[1] === 'env-e2e-wsl')`)) throw Error('The two servers of this computer did not connect')
      await cdp.eval(`bloodCode.event('page', 'settings/access', '')`); await click('[data-act=menu-share-at]'); await click('[data-act=share-at][data-id="env-e2e-two"]')
      if (!await waitFor(`document.querySelector('#wsl-backend')?.innerText.includes('Ubuntu')`)) throw Error('no row')
      await click('#wsl-backend [role=combobox]'); await cdp.screenshot('wsl-list'); await click('[data-act=mac-wsl-pick][data-id="Debian"]')
      if (!await waitFor(`document.querySelector('[data-r=layer]').innerText.includes('Switch WSL distro?')`)) bad.push('no question')
      await cdp.screenshot('wsl-ask'); await click('[data-r=layer] [data-act=mac-wsl-go]')
      if (!await waitFor(`wslSaid.some(s => s[0] === 'distro' && s[1] === 'Debian') && document.querySelector('#wsl-backend').innerText.includes('Debian')`)) bad.push(['not changed', await cdp.eval('JSON.stringify(wslSaid)')])
      await cdp.screenshot('wsl-row')
      await cdp.goto(baseUrl + '/'); await waitFor(`e2eSaid.some(s => s[0] === 'fleet-up' && s[1] === 'env-e2e-wsl')`)
      await cdp.eval(`bloodCode.event('menu-palette', '', '')`); await cdp.eval(`bloodCode.event('menus-pal', '', 'wsl')`); await click('[data-act=menus-pal-pick][data-id="wsl-folder"]')
      // The button moves once the folders were read.
      if (!await waitFor(`document.querySelector('[data-r=layer]').innerText.includes('Create & Add')`)) bad.push('the folders are not read'); await click('[data-act=desk-pick]')
      if (!await waitFor(`wslSaid.some(s => s[0] === 'pick' && s[1].includes('"targetEnvironmentId":"wsl:Ubuntu"'))`)) bad.push(['the window is not for WSL', await cdp.eval('JSON.stringify(wslSaid)')])
      await cdp.screenshot('wsl-folder')
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: cdp.pageErrors}
    } catch (e) { await cdp.screenshot('wsl-row-stop'); return {ok:false, bad: [...bad, e.message.split('\n')[0]], said: await cdp.eval('e2eSaid.map(s => s.join(" ").slice(0, 90)).slice(-25)').catch(() => 0)} } finally { await deaf(); own.proc.kill(); linux.proc.kill(); await cdp.goto(baseUrl + '/'); await cdp.eval("localStorage.removeItem('blood:machine')").catch(() => {}); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); cdp.pageErrors.length = 0 }
  },

  // Off a Mac every shortcut is written with words and Ctrl stands for mod: a tooltip, the palette, the settings, and the key itself. A line of the table for a Mac does not count there.
  async otherSystem(cdp, baseUrl) {
    const {press, waitFor} = controls(cdp), bad = [], mac = {type:'identifier', name:'isMac'}, rule = (command, key, more) => ({command, shortcut:{key, modKey:true, metaKey:false, ctrlKey:false, shiftKey:false, altKey:false, ...more?.keys}, ...(more?.when ? {whenAst:more.when} : {})})
    const own = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-own', '--label', 'Own', '--keys', JSON.stringify([rule('commandPalette.toggle', 'k'), rule('chat.new', 'o', {keys:{shiftKey:true}, when:{type:'not', node:mac}}), rule('chat.new', 'j', {when:mac})])])
    const deaf = await listen(cdp, "Object.defineProperty(navigator, 'platform', { get: () => 'Win32' })"), SIGNS = /[⌘⇧⌥⌃]/, want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }
    try {
      await cdp.goto(own.url + '/'); await want('the system is told before the first thread', `e2eSaid.some(s => s[0] === 'set-mac' && s[1] === 'no') && !!document.querySelector('[data-r=list] [data-act=open]')`)
      const tips = `[...document.querySelectorAll('[aria-label="Toggle main sidebar"],[aria-label="New thread"]')].flatMap(e => [...e.attributes].map(a => a.value)).join(' ')`
      await want('the tooltip of the sidebar', `${tips}.includes('Toggle main sidebar (Ctrl+B)')`); await want('the rule for this system', `${tips}.includes('New thread (Ctrl+Shift+O)')`)
      // The Windows key opens nothing, Ctrl does.
      await press('k', 4); if (await cdp.eval("!!document.querySelector('[data-input=menus-pal]')")) bad.push('Meta+K opened the palette')
      await press('k', 2); await want('Ctrl+K opens the palette', "!!document.querySelector('[data-input=menus-pal]')")
      await want('the palette', "[...document.querySelectorAll('[data-r=layer] [data-slot=command-item],[data-r=layer] [data-act=menus-pal-pick]')].some(e => /All agents/.test(e.innerText) && /Ctrl\\s*E/.test(e.innerText))")
      const list = await cdp.eval("document.querySelector('[data-r=layer]').innerText"); if (SIGNS.test(list)) bad.push(['a Mac sign in the palette', list.split('\n').filter(l => SIGNS.test(l))]); await cdp.screenshot('other-system-palette')
      await press('Escape'); await cdp.eval(`void bloodCode.event('page', 'settings/keybindings', '')`)
      await want('the row in the settings', "[...document.querySelectorAll('[data-set-pane] *')].some(e => e.children.length === 0 && e.textContent.trim() === 'Ctrl')")
      const keys = await cdp.eval("document.querySelector('[data-set-pane]').innerText"); if (SIGNS.test(keys)) bad.push(['a Mac sign in the shortcuts', keys.split('\n').filter(l => SIGNS.test(l))]); await cdp.screenshot('other-system-keys')
      await cdp.eval(`void bloodCode.event('page', 'settings/chat', '')`); await want('the settings of the chat', "document.querySelector('[data-set-pane]')?.innerText.includes('Ctrl-click or middle-click')")
      const chat = await cdp.eval("document.querySelector('[data-set-pane]').innerText"); if (SIGNS.test(chat)) bad.push(['a Mac sign in the chat settings', chat.split('\n').filter(l => SIGNS.test(l))])
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: cdp.pageErrors}
    } catch (e) { await cdp.screenshot('other-system-stop'); return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { await deaf(); own.proc.kill(); await cdp.goto(baseUrl + '/') }
  },

  // A paste with nothing focused goes to the end of the message: words, and a picture as a picture. Not while a field or a button has the focus, or something lies over the conversation.
  async pasteAnywhere(cdp, baseUrl) {
    const {click, press, waitFor} = controls(cdp), bad = [], PEN = `document.querySelector('[data-input=draft]')?.pen`, want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, deaf = await listen(cdp)
    // `what` fills the clipboard `d`; the paste is made on `at`.
    const paste = (what, at = 'document.body') => cdp.eval(`(() => { const d = new DataTransfer(), png = (name, size) => d.items.add(new File([new Uint8Array(size)], name, {type:'image/png'})); ${what}; ${at}.dispatchEvent(new ClipboardEvent('paste', {clipboardData:d, bubbles:true, cancelable:true})) })()`)
    const words = t => `d.setData('text/plain', ${JSON.stringify(t)})`, away = () => cdp.eval('document.activeElement.blur()'), taken = `e2eSaid.filter(s => s[0] === 'comp-prep').length`
    const nothing = async (name, act) => { const was = await cdp.eval(`${PEN}.said() + ${taken}`); await act(); await pause(150); if (await cdp.eval(`${PEN}.said() + ${taken}`) !== was) bad.push(name) }
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!await waitFor(`!!${PEN} && !!window.e2eSaid`)) throw Error('No message box')
      await cdp.eval(`import('./paste.js')`); await cdp.eval(`${PEN}.set('before '); ${PEN}.edit(0, 0, '', 0, 0)`); await away()
      await paste(words('from nowhere')); await want('words go to the end', `${PEN}.said() === 'before from nowhere' && document.activeElement?.dataset.input === 'draft'`)
      await away(); await paste(`${words('from a document')}; d.setData('text/html', '<p>from a document</p>'); png('words.png', 9)`); await want('a picture of the words is left out', `${PEN}.said().endsWith('nowherefrom a document') && ${taken} === 0`)
      await away(); await paste(`png('late.png', 0)`); await want('a picture on its way is said', `document.body.innerText.includes('The pasted image has not finished copying')`)
      await cdp.eval(`${PEN}.set('')`); await away()
      await cdp.eval(`(async () => { const c = Object.assign(document.createElement('canvas'), {width:200, height:120}); c.getContext('2d').fillRect(0, 0, 200, 120); window.e2eShot = new File([await new Promise(r => c.toBlob(r))], 'shot.png', {type:'image/png'}) })()`)
      await paste('d.items.add(e2eShot)'); await want('a picture is attached', `${taken} === 1 && !!document.querySelector('[aria-label="Preview shot.png"]') && document.activeElement?.dataset.input === 'draft'`); await cdp.screenshot('paste-anywhere')
      await nothing('a button with the focus keeps its paste', () => paste(words('no'), `(b => (b.focus(), b))(document.querySelector('[data-right-panel-toggle]'))`)); await away()
      await cdp.eval(`bloodCode.event('menu-palette', '', '')`); await want('the search is open', `document.activeElement?.dataset.input === 'menus-pal'`)
      await nothing('a search field keeps its paste', () => paste(words('no'), 'document.activeElement')); await nothing('what lies under the palette gets nothing', () => paste(words('no')))
      await press('Escape'); await want('the search is closed', `!document.querySelector('[data-command-palette]')`); await away(); await paste(words('after')); await want('and words come in again', `${PEN}.said().endsWith('after')`)
      // Real presses. A letter that no one else has goes there as well, and so do the next ones.
      const type = async (key, modifiers = 0) => { const all = {key, code:key === ' ' ? 'Space' : /\d/.test(key) ? 'Digit' + key : 'Key' + key.toUpperCase(), windowsVirtualKeyCode:key.toUpperCase().charCodeAt(0), modifiers}; await cdp.send('Input.dispatchKeyEvent', {type:modifiers ? 'rawKeyDown' : 'keyDown', ...all, ...(modifiers ? {} : {text:key})}); await cdp.send('Input.dispatchKeyEvent', {type:'keyUp', ...all}) }
      const quiet = (name, key, modifiers) => nothing(name, () => type(key, modifiers)), here = `document.activeElement?.dataset.input === 'draft'`, mine = (to, attrs) => cdp.eval(`(() => { const b = Object.assign(document.createElement('div'), {id:'e2e-own', tabIndex:0}); for (const [k, v] of Object.entries(${JSON.stringify(attrs)})) b.setAttribute(k, v); document.querySelector('[data-workspace-area=${to}]').append(b); b.focus() })()`), gone = () => cdp.eval(`document.getElementById('e2e-own').remove()`)
      await cdp.eval(`${PEN}.set('so '); ${PEN}.edit(0, 0, '', 0, 0)`); await away(); for (const k of 'it is') await type(k); await want('letters go to the end', `${PEN}.said() === 'so it is' && ${here}`)
      await away(); await type(' '); await want('a space too', `${PEN}.said() === 'so it is ' && ${here}`); await cdp.screenshot('type-anywhere')
      await away(); await quiet('a letter with ⌘ or Ctrl stays a shortcut', 'y', 4); await quiet('with Alt as well', 'y', 1)
      await nothing('a letter that is still being composed stays out', () => cdp.eval(`document.body.dispatchEvent(new KeyboardEvent('keydown', {key:'a', code:'KeyA', isComposing:true, bubbles:true}))`)); if (await cdp.eval(here)) bad.push('a composed letter moved the focus')
      await cdp.eval(`document.querySelector('[data-right-panel-toggle]').focus()`); await quiet('a button with the focus keeps its letter', 'a')
      await mine('conversation', {'aria-keyshortcuts':'J Shift+Space'}); await quiet('what has the focus keeps a key it names', 'j'); await type('k'); await want('and gives the others', `${PEN}.said() === 'so it is k' && ${here}`); await gone()
      await mine('conversation', {'data-pending-user-input-options':'2'}); await quiet('the number of an answer is no text', '2'); await type('3'); await want('a number without one is', `${PEN}.said() === 'so it is k3'`); await gone(); await away()
      await cdp.eval(`document.querySelector('[data-input=draft]').parentElement.inert = true`); await quiet('a box that takes no words gets none', 'a'); await cdp.eval(`document.querySelector('[data-input=draft]').parentElement.inert = false`)
      await cdp.eval(`bloodCode.event('menu-palette', '', '')`); await want('the search is open again', `document.activeElement?.dataset.input === 'menus-pal'`); await quiet('a letter typed there stays there', 'z'); await want('and searches', `document.activeElement.value === 'z'`); await away(); await quiet('under the palette nothing is typed', 'z'); await press('Escape'); await want('it is closed again', `!document.querySelector('[data-command-palette]')`)
      await click('[data-act=menus-model], [data-act=menu-model]'); await want('a menu is open', `!!document.querySelector('[data-r=layer] [data-slot$=-popup]')`); await quiet('a letter in an open menu stays there', 'z'); await away(); await quiet('and does not get past it', 'z'); await press('Escape'); await want('the menu is closed', `!document.querySelector('[data-r=layer] [data-slot$=-popup]')`)
      // The letters of the empty panel open its parts, also with the focus elsewhere; the others are text.
      await click('[data-right-panel-toggle]'); await want('the panel offers its parts', `!!document.querySelector('[data-surface-launcher-keys]')?.checkVisibility()`); await away(); await type('x'); await want('a letter it does not know is text', `${PEN}.said() === 'so it is k3x'`)
      await away(); const key = (await cdp.eval(`document.querySelector('[data-surface-launcher-keys]').dataset.surfaceLauncherKeys.match(/[FDT]/)?.[0]`) ?? 'F').toLowerCase(); await quiet('one it knows is not', key); await want('and opens that part', `!document.querySelector('[data-surface-launcher-keys]')`); await click('[data-right-panel-toggle]')
      // On a list of its own a letter does what it did.
      await cdp.eval(`bloodCode.event('page', 'issues', '')`); await want('the issues are open', `!!document.querySelector('[data-r=work-list]')?.firstElementChild`); await away(); await quiet('on a page without the box nothing is typed', 'j'); await cdp.eval(`bloodCode.event('page-close', '', '')`); await want('the thread is back', `document.querySelector('[data-input=draft]')?.checkVisibility()`)
      // Back in the window the box has the focus again, unless something was marked or the focus was put elsewhere.
      const back = async () => { await cdp.eval(`dispatchEvent(new Event('blur')); dispatchEvent(new Event('focus'))`); await pause(120) }
      await away(); await back(); await want('coming back gives the box the focus', here)
      await away(); await cdp.eval(`getSelection().selectAllChildren(document.querySelector('[data-r=rows]'))`); await back(); if (await cdp.eval(here)) bad.push('coming back lost what was marked'); await cdp.eval('getSelection().removeAllRanges()')
      await cdp.eval(`bloodCode.event('menu-palette', '', '')`); await want('the search is open once more', `document.activeElement?.dataset.input === 'menus-pal'`); await back(); if (await cdp.eval(here)) bad.push('coming back left the search'); await press('Escape')
      // Marking text from the conversation down does not run into the box.
      const held = `document.querySelector('[data-chat-composer-overlay]').hasAttribute('data-timeline-selection-drag')`, at = await cdp.eval(`(r => ({x:r.x + r.width / 2, y:r.y + 80}))(document.querySelector('[data-workspace-area=conversation]').getBoundingClientRect())`), mouse = type => cdp.send('Input.dispatchMouseEvent', {type, ...at, button:'left', clickCount:1})
      await mouse('mousePressed'); if (!await cdp.eval(`${held} && getComputedStyle(document.querySelector('[data-input=draft]')).userSelect === 'none'`)) bad.push('the box can be marked from above'); await mouse('mouseReleased'); if (await cdp.eval(held)) bad.push('the box stays shut for marking')
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: cdp.pageErrors}
    } catch (e) { await cdp.screenshot('paste-anywhere-stop'); return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { await cdp.eval(`document.querySelector('[data-input=draft]')?.pen?.set('')`).catch(() => {}); await pause(700); await deaf() }
  },

  // A start that fails and a crash say so, and name the command that helps with what the app says about its own `t3`. Copying it is seen, also when the browser refuses.
  async startFails(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, page = baseUrl + '/env-e2e-local/e2e-thread-main', line = `"'/Applications/a b/t3' triage"`
    const deaf = await listen(cdp, `window.wrote = []; window.mayCopy = true; navigator.clipboard.writeText = async t => { if (!mayCopy) throw Error('no'); wrote.push(t) }; document.execCommand = () => false
      window.desktopBridge = { cliCommand: { getState: async () => ({ launcherPath:'/Applications/a b/t3', onPath:false }) }, isCustomFrontend: () => true }`)
    try {
      for (const [name, url] of [['the program', '*blood-code*.wasm*'], ['its script', '*/main.js*']]) {
        await cdp.send('Network.enable'); await cdp.send('Network.setBlockedURLs', {urls:[url]}); await cdp.send('Page.navigate', {url: page + '?' + name.length})
        await want(name + ': said', `document.querySelector('#boot-error h1')?.textContent === 'Blood Code failed to start' && document.querySelector('#boot-error-command code').textContent === ${line}`)
        if (name === 'the program') await cdp.screenshot('start-fails')
        if (await cdp.eval(`!document.querySelector('#boot-error details').open`)) await click('#boot-error summary'); await click('#boot-error-command button')
        await want(name + ': copied', `wrote[0] === ${line} && !!document.querySelector('#boot-error-command [aria-label=Copied]')`)
        await cdp.eval('mayCopy = false'); await click('#boot-error-command button'); await want(name + ': the keys are said', `/^Press .*C to copy$/.test(document.querySelector('#boot-error-command button').textContent) && getSelection().toString() === ${line}`)
        if (name === 'the program') await cdp.screenshot('start-fails-more')
        if (await cdp.eval(`document.querySelector('#boot-error-details').textContent.includes(location.host)`)) bad.push(name + ': the address is in the report')
      }
      await cdp.send('Network.setBlockedURLs', {urls:[]}); await cdp.goto(page)
      await cdp.eval(`(() => { const x = bloodCode.exports; for (const k in x) if (k === 'blood_code_event') x[k](...Array(x[k].length || 7).fill(0xfffffff0)) })()`)
      await want('the crash is said', `document.body.innerText.includes('Something went wrong.')`); await want('with the command', `document.querySelector('[data-broken-line]')?.textContent === ${line}`); await cdp.screenshot('crash')
      await click('[data-act=broken-line-copy]'); await want('which is copied', `wrote[0] === ${line} && !!document.querySelector('[data-act=broken-line-copy][aria-label=Copied]')`)
      return {ok: !bad.length, bad}
    } catch (e) { await cdp.screenshot('start-fails-stop'); return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { await cdp.send('Network.setBlockedURLs', {urls:[]}).catch(() => {}); await deaf() }
  },

  // An address of a machine that is switched off, with words for its thread: this one has a thread of the same id, and neither it nor its box is touched. Back to such an address says the same.
  async linkOff(cdp, baseUrl) {
    const {waitFor} = controls(cdp), bad = [], far = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second'])
    const own = baseUrl + '/env-e2e-local/e2e-thread-main', away = `document.body.innerText.includes('This thread is on an environment this app is not connected to.')`, box = `document.querySelector('[data-input=draft]')?.pen`
    try {
      await cdp.goto(own); await cdp.eval(`localStorage.setItem('blood:pairs', ${JSON.stringify(JSON.stringify([{id:'env-e2e-two', label:'Second', http:far.url, until:Date.now() + 1e9, token:'e2e'}]))}); localStorage.setItem('blood:off', '["env-e2e-two"]')`)
      await cdp.goto(baseUrl + '/env-e2e-two/e2e-thread-main?prompt=For%20the%20other')
      if (!await waitFor(away)) bad.push('the thread is not said to be away')
      if (!await waitFor(`document.body.innerText.includes('This device is not connected to that machine.')`)) bad.push('the link is not said to be for another machine')
      await cdp.screenshot('link-off')
      if (await cdp.eval(`location.search.includes('prompt') || document.body.innerText.includes('Replace draft') || (${box}?.said() ?? '').includes('For the other')`)) bad.push('the words went somewhere')
      await cdp.goto(own); if (!await waitFor(`!!${box}`)) bad.push('no box'); if (await cdp.eval(`(${box}?.said() ?? '').includes('For the other')`)) bad.push('the words are in the box of this machine')
      await cdp.eval(`history.pushState(null, '', '/env-e2e-two/e2e-thread-main'); history.pushState(null, '', '/env-e2e-local/e2e-thread-main'); history.back()`)
      if (!await waitFor(away)) bad.push('back: not said to be away')
      await cdp.eval('history.forward()'); if (!await waitFor(`!(${away})`)) bad.push('forward: still away')
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: cdp.pageErrors}
    } catch (e) { await cdp.screenshot('link-off-stop'); return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { far.proc.kill(); await cdp.eval("['blood:pairs', 'blood:off'].forEach(k => localStorage.removeItem(k))").catch(() => {}); await cdp.goto(own); cdp.pageErrors.length = 0 }
  },

  // Sharing & access of a machine that is not in use: the switches of T3 Connect are there and change that machine, no thread opens, and a reload shows the same machine.
  async accessFar(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), bad = [], far = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second'])
    const text = () => cdp.eval(`document.querySelector('#connections-environment')?.closest('section, [data-slot]')?.parentElement.innerText ?? document.body.innerText`)
    // The machine answers for its link; nobody is really signed in, so T3 Connect itself is never asked.
    const deaf = await listen(cdp, `localStorage.setItem('blood:pairs', ${JSON.stringify(JSON.stringify([{id:'env-e2e-two', label:'Second', http:far.url, until:Date.now() + 1e9, token:'e2e'}]))})
      const link = window.e2eLink = { linked:true, cloudUserId:'u', managedTunnelActive:true, publishAgentActivity:false, holdWebhooksWhileOffline:false, linkRevoked:false, linkableHere:true, reachability:{status:'reachable', readyConnections:4, protocol:'quic'} }, sent = window.e2eSent = [], real = window.fetch
      const may = ['access:read', 'access:write', 'relay:read', 'relay:write', 'relay:configure', 'orchestration:read', 'orchestration:operate', 'settings:write']
      window.fetch = async (to, o) => {
        const u = new URL(to?.url ?? to, location.href), json = v => new Response(JSON.stringify(v), {headers:{'content-type':'application/json'}})
        if (u.pathname === '/api/connect/link-state') return json(u.origin === '${far.url}' ? link : {...link, linked:false, managedTunnelActive:false})
        if (u.pathname.startsWith('/api/connect/')) { sent.push(u.origin + u.pathname); if (u.pathname.endsWith('/unlink')) Object.assign(link, {linked:false, managedTunnelActive:false, reachability:undefined}); return json({}) }
        if (u.pathname === '/api/auth/session') return json({authenticated:true, permissions:may, scopes:may})
        return real(to, o)
      }`)
    const TUNNEL = '[data-act=link-tunnel][data-id="env-e2e-two"]', signed = () => cdp.eval(`bloodCode.event('acct', 'in', '{"id":"u"}')`)
    // Suites before this one in the same browser may have started threads.
    const launched = async () => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.launchThread').length, before = await launched()
    try {
      await cdp.goto(baseUrl + '/settings/access'); await waitFor(`e2eSaid.some(s => s[0] === 'fleet-up' && s[1] === 'env-e2e-two')`); await signed()
      await click('[data-act=menu-share-at]'); await click('[data-act=share-at][data-id="env-e2e-two"]')
      if (!await waitFor(`document.querySelector('${TUNNEL}')?.ariaChecked === 'true' && !document.querySelector('${TUNNEL}').disabled`)) throw Error('No T3 Connect switch: ' + (await text()).slice(0, 600))
      const said = await text(); for (const w of ['This environment is available to your other devices through T3 Connect.', 'Tunnel connected · 4 connections · QUIC', 'Publish agent activity', 'Hold webhooks while offline', 'Use in another app (MCP)']) if (!said.includes(w) && !await cdp.eval(`document.body.innerText.includes(${JSON.stringify(w)})`)) bad.push(['missing', w])
      await cdp.screenshot('access-far'); await click(TUNNEL)
      if (!await waitFor(`document.querySelector('${TUNNEL}')?.ariaChecked === 'false'`)) bad.push(['still on', (await text()).slice(0, 600)])
      const sent = await cdp.eval('e2eSent'); if (sent.length !== 1 || sent[0] !== far.url + '/api/connect/unlink') bad.push(['sent', sent])
      const at = await cdp.eval('location.pathname + location.search'); if (at !== '/settings/access?machine=env-e2e-two') bad.push(['address', at])
      if (await launched() !== before) bad.push('a thread was started')
      await cdp.goto(baseUrl + '/settings/access?machine=env-e2e-two'); await waitFor(`e2eSaid.some(s => s[0] === 'fleet-up' && s[1] === 'env-e2e-two')`); await signed()
      if (!await waitFor(`!!document.querySelector('${TUNNEL}')`)) bad.push('lost after a reload')
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: cdp.pageErrors}
    } catch (e) { await cdp.screenshot('access-far-stop'); return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { await deaf(); far.proc.kill(); await cdp.eval("['blood:pairs', 'blood:machine'].forEach(k => localStorage.removeItem(k))").catch(() => {}); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); cdp.pageErrors.length = 0 }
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
    if (!await waitFor("document.activeElement?.dataset.input === 'menus-grp-name'")) return {ok:false, reason:'Group dialog'}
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

  // The find shortcut opens its bar, leaves a menu alone, and an Enter held with another key is no step in the bar.
  async findKeys(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, BAR = `!!document.querySelector('[data-input=menus-hunt]')`
    const mod = await cdp.eval('/Mac/.test(navigator.platform)') ? 4 : 2, find = async () => { for (const type of ['rawKeyDown', 'keyUp']) await cdp.send('Input.dispatchKeyEvent', {type, key:'f', code:'KeyF', windowsVirtualKeyCode:70, modifiers:mod}) }
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
    if (!await waitFor(`!!document.querySelector('[data-r^="row:"]')`)) return {ok:false, reason:'No thread'}
    await find(); await want('the bar opens', BAR)
    await cdp.eval(`(() => { const real = window.bloodCode.event; window.__steps = 0; window.bloodCode.event = (name, ...rest) => { if (name === 'menus-hunt-step') window.__steps++; return real(name, ...rest) } })()`)
    await cdp.eval(`document.querySelector('[data-input=menus-hunt]').focus()`); await press('Enter', mod); await press('Enter')
    await want('only the plain Enter steps', 'window.__steps === 1')
    await press('Escape'); await want('Escape closes it', `!(${BAR})`)
    await click('[data-act=menu-model]'); await want('a menu is open', `!!document.querySelector('[data-r=layer]')?.firstElementChild`)
    await find(); await new Promise(r => setTimeout(r, 200)); await want('no bar over a menu', `!(${BAR}) && !!document.querySelector('[data-r=layer]')?.firstElementChild`)
    return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), reason:bad.join(', ')}
  },

  // A color of the reader's own for a group: chosen by mouse and by hex, kept on this device, and told to the server by its nearest name.
  async groupColor(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, q = s => `document.querySelector(${JSON.stringify(s)})`
    const HEAD = '[data-group="active:gf"]', BOX = '[data-r=layer] [role=dialog]', HUES = '[data-act=menus-grp-hues]', HEX = '[data-input=menus-grp-hex]', paint = `(e => e ? getComputedStyle(e).getPropertyValue('--bc-tone').trim() : '')(${q(HEAD + ' .bc-tone')})`
    const edit = async () => { await move(HEAD); await click(HEAD + ' [data-act=menu-group]'); await click('[data-r=layer] [data-id=edit]'); return waitFor(`!!${q('[data-input=menus-grp-name]')}`) }, move = controls(cdp).move
    try {
      await groupList(baseUrl); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      if (!await waitFor(`!!${q(HEAD)}`) || !await edit()) return {ok:false, reason:'No window'}
      await want('name has the focus', `document.activeElement === ${q('[data-input=menus-grp-name]')} && ${q('[data-input=menus-grp-name]')}.value === 'Field guide'`)
      await want('it is small', `(r => r.height > 300 && r.height < 480 && r.width < 500)(${q(BOX)}.getBoundingClientRect())`)
      await cdp.screenshot('group-window')
      // A category shows its icons only, from the top.
      await cdp.eval(`${q('[data-form-grid]')}.scrollTop = 200`); await click('[data-act=menus-grp-part-of][data-id=Animals]')
      await want('one category', `${q('[data-form-grid]')}.scrollTop === 0 && ${q('[data-act=menus-grp-part-of][data-id=Animals]')}.ariaPressed === 'true' && !${q('[data-act=menus-grp-icon][data-id=rocket]')}`)
      await click(HUES); await want('colors', `document.querySelectorAll('[data-act=menus-grp-color]').length === 18`)
      // The square is taken by the mouse, and the color follows it.
      const before = await cdp.eval(`${q(HEX)}.value`), plane = await cdp.eval(`(r => [r.x, r.y, r.width, r.height])(${q('[data-r=layer] [aria-label^="Group color"]')}.getBoundingClientRect())`)
      await cdp.send('Input.dispatchMouseEvent', {type:'mousePressed', x:plane[0] + plane[2] * .8, y:plane[1] + plane[3] * .2, button:'left', buttons:1, clickCount:1})
      await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:plane[0] + plane[2] * .5, y:plane[1] + plane[3] * .3, button:'left', buttons:1})
      await cdp.send('Input.dispatchMouseEvent', {type:'mouseReleased', x:plane[0] + plane[2] * .5, y:plane[1] + plane[3] * .3, button:'left', clickCount:1})
      await want('the square changes it', `/^#[0-9a-f]{6}$/.test(${q(HEX)}.value) && ${q(HEX)}.value !== '${before}'`)
      await cdp.eval(`${q(HEX)}.focus(); ${q(HEX)}.select()`); await cdp.send('Input.insertText', {text:'#13c2a8'})
      await want('the icon wears it', `getComputedStyle(${q('[data-icon-preview] .blood-icon')}).getPropertyValue('--bc-tone').trim() === '#13c2a8'`)
      await cdp.screenshot('group-window-colors')
      await press('Escape'); await want('Escape closes the colors', `!${q(HEX)} && !!${q('[data-act=menus-grp-save]')}`)
      await click('[data-act=menus-grp-save]'); await want('closed', `!${q(BOX)}`); await want('the heading wears it', `${paint} === '#13c2a8'`)
      const {rpcLog} = await (await fetch(baseUrl + '/e2e/log')).json(), sent = rpcLog.filter(r => r.payload?.type === 'thread.group.set' && r.payload.group?.id === 'gf').at(-1)?.payload.group.icon
      if (sent?.color !== 'teal') bad.push('the server got ' + JSON.stringify(sent))
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want('after a reload', `!!${q(HEAD)} && ${paint} === '#13c2a8'`)
      await cdp.eval(`localStorage.setItem('blood:look', 't3')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want("T3's look has T3's color", `!!${q(HEAD)} && ${paint} === ''`)
      if (!await edit()) bad.push("no window in T3's look"); else await want("T3's window", `!${q('.bc-form')} && !${q(HUES)}`)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await groupsOff(cdp, baseUrl) }
  },

  // Add to group from the keyboard alone: find one, make one.
  async groupJoin(cdp, baseUrl) {
    const {click, waitFor, press, tap} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, q = s => `document.querySelector(${JSON.stringify(s)})`
    const row = id => `ul[data-r=list] [data-act=open][data-id="${id}"]`, lit = `${q('[role=option][aria-selected=true]')}?.innerText ?? ''`
    const order = `[...document.querySelectorAll('ul[data-r=list] [data-act=open]')].map(e => e.dataset.id).join(' ')`
    const open = async id => { await pause(700); const [x, y] = await cdp.eval(`(r => [r.x + 40, r.y + r.height / 2])(${q(row(id))}.getBoundingClientRect())`); await tap(x, y, 'right'); await click('[data-r=layer] [data-id=organize]'); await click('[data-r=layer] [data-id=group]'); return waitFor(`document.activeElement === ${q('[data-input=menus-name]')}`) }
    try {
      await groupList(baseUrl); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!await waitFor(`!!${q(row('t7'))}`)) return {ok:false, reason:'No list'}
      if (!await open('t7')) return {ok:false, reason:'No field'}
      await want('three groups', `document.querySelectorAll('[role=option]').length === 3 && !${q('[data-act=menus-sure]')}`); await want('the first is lit', `(${lit}).startsWith('Crew')`)
      await press('ArrowDown'); await want('down', `(${lit}).startsWith('Field guide')`); await press('ArrowUp'); await press('ArrowUp'); await want('round', `(${lit}).startsWith('Opening night')`)
      await cdp.screenshot('group-join')
      await cdp.send('Input.insertText', {text:'fie'}); await want('found', `document.querySelectorAll('[role=option]').length === 2 && (${lit}).startsWith('Field guide')`)
      await press('Enter'); await want('it moved', `!${q('[data-r=layer] [role=dialog]')} && ${order} === 'e2e-thread-main t4 t2 t3 t7 t1 t8 t9'`)
      if (!await open('t8')) return {ok:false, reason:'No field again', bad}
      await cdp.send('Input.insertText', {text:'Night market'}); await want('one to make', `document.querySelectorAll('[role=option]').length === 1 && (${lit}).includes('Create “Night market”')`)
      await pause(250); await click('[role=option]'); await want('it was made', `[...document.querySelectorAll('ul[data-r=list] [data-act=fold-group]')].some(e => e.innerText.includes('Night market')) && !!${q(row('t8'))}.closest('li').querySelector('.bc-link')`)
      if (!await open('t9')) return {ok:false, reason:'No field at last', bad}
      await press('Escape'); await want('Escape closes', `!${q('[data-r=layer] [role=dialog]')}`)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await groupsOff(cdp, baseUrl) }
  },

  // What came over from T3 Code's Nightly 7019 and is done by mouse and keys: pinned threads between folders, a color by three digits, the page behind a phrase, held keys and the empty panel.
  async nightly7019(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, q = s => `document.querySelector(${JSON.stringify(s)})`
    const row = id => `ul[data-r=list] [data-act=open][data-id="${id}"]`, at = s => cdp.eval(`(r => [r.x + 60, r.y + r.height / 2])(${q(s)}.getBoundingClientRect())`), mouse = (type, x, y) => cdp.send('Input.dispatchMouseEvent', {type, x, y, button:'left', buttons:type === 'mouseReleased' ? 0 : 1, clickCount:1})
    const drag = async (id, to, by = 0) => { await pause(560); const [x, y] = await at(row(id)); await mouse('mousePressed', x, y); await mouse('mouseMoved', x, y + 10); await pause(60); const [, end] = await at(to); for (let i = 1; i <= 12; i++) { await mouse('mouseMoved', x, y + 10 + (end + by - y - 10) * i / 12); await pause(16) } return () => mouse('mouseReleased', x, end + by) }
    const pins = `[...document.querySelectorAll('ul[data-r=list] [data-act=open]')].map(e => e.dataset.id).slice(0, 3).join(' ')`
    try {
      await groupList(baseUrl); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!await waitFor(`!!${q(row('t9'))}`)) return {ok:false, reason:'No list'}
      for (const look of ['blood', 't3']) {
        await groupList(baseUrl, {t7:'a1', t8:'a2', t9:'a3'})
        await cdp.eval(`localStorage.setItem('t3code:client-settings:v1', '{"boringSidebarEnabled":true}'); localStorage.setItem('blood:look', '${look}')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
        await want(look + ': pinned over the folders', `${pins} === 't7 t8 t9' && !!${q('[data-act=fold-group][data-id^="folder:"]')}`)
        let drop = await drag('t9', row('t7'), -6); await want(look + ': the row is lifted', `!!${q('[data-drag-on]')} && !!${q('[data-drag-mark="pinned-divider"]')} && !${q('[data-drag-mark="active-placeholder"]')}`)
        await cdp.screenshot('folders-pinned-' + look); await drop(); await want(look + ': it is first', `${pins} === 't9 t7 t8' && !${q('[data-drag-on]')}`)
        await want(look + ': nothing is left moved', `[...document.querySelectorAll('ul[data-r=list] li')].every(e => !e.style.visibility && !e.style.transform)`)
        // Down into the folders it changes nothing of the order, and over the folder of another project it asks to move.
        const other = await cdp.eval(`(() => { const own = 'tidepool', f = [...document.querySelectorAll('[data-act=fold-group][data-id^="folder:"]')].find(e => e.innerText.includes(own)); return f.dataset.id })()`)
        drop = await drag('t7', `[data-act=fold-group][data-id="${other}"]`); await want(look + ': the folder is marked', `${q(`[data-act=fold-group][data-id="${other}"]`)}.hasAttribute('data-thread-move-over')`); await cdp.screenshot('folders-over-' + look)
        await drop(); await want(look + ': it asks to move', `!!${q('[data-r=layer] [role=dialog]')}`); await press('Escape'); await want(look + ': the order stays', `${pins} === 't9 t7 t8'`)
      }
      await cdp.eval(`['blood:look', 't3code:client-settings:v1'].forEach(k => localStorage.removeItem(k))`); await groupList(baseUrl); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want('groups', `!!${q('[data-group="active:gf"]')}`)
      // Three digits wait for Enter.
      await controls(cdp).move('[data-group="active:gf"]'); await click('[data-group="active:gf"] [data-act=menu-group]'); await click('[data-r=layer] [data-id=edit]'); await click('[data-act=menus-grp-hues]')
      const HEX = '[data-input=menus-grp-hex]', tone = `getComputedStyle(${q('[data-icon-preview] .blood-icon')}).getPropertyValue('--bc-tone').trim()`; await want('the field', `!!${q(HEX)}`)
      const was = await cdp.eval(tone); await cdp.eval(`${q(HEX)}.focus(); ${q(HEX)}.select()`); await cdp.send('Input.insertText', {text:'1ca'}); await pause(120); if (await cdp.eval(tone) !== was) bad.push('three digits were taken at once')
      await press('Enter'); await want('Enter takes three digits and closes the colors', `${tone} === '#11ccaa' && !${q(HEX)}`)
      await click('[data-act=menus-grp-hues]'); await want('it is written out', `${q(HEX)}.value === '#11ccaa'`); await cdp.eval(`${q(HEX)}.focus(); ${q(HEX)}.select()`); await cdp.send('Input.insertText', {text:'2040ff'}); await want('six without a sign', `${tone} === '#2040ff'`)
      await press('Escape'); await press('Escape')
      // The empty panel by the arrow keys.
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await click('[data-right-panel-toggle]'); const LAUNCH = '[data-surface-launcher-keys]', can = `[...document.querySelectorAll('${LAUNCH} [data-act=panel-open]')]`
      if (await waitFor(`!!${q(LAUNCH)}`)) {
        await cdp.eval(`${q(LAUNCH)}.focus()`); await press('ArrowDown'); await want('down goes to the first', `document.activeElement === ${can}[0]`); await cdp.eval(`window.bloodCode && import('./main.js').then(m => { m.extra['panel-focus']('${LAUNCH}'); return new Promise(r => requestAnimationFrame(() => r())) })`); await want('a late focus leaves it there', `document.activeElement === ${can}[0]`); await press('ArrowDown'); await want('and to the second', `document.activeElement === ${can}[1]`)
        await press('ArrowUp'); await press('ArrowUp'); await want('round at the end', `${q(LAUNCH)}.contains(document.activeElement) && document.activeElement !== ${can}[0]`)
      } else bad.push('no empty panel')
      // A pasted list is taken back in one step, and what was typed before it stays.
      const PEN = `${q('[data-input=draft]')}.pen`; await want('the message box', `!!${PEN}`); await cdp.eval(`${PEN}.set(''); ${q('[data-input=draft]')}.focus()`); await cdp.send('Input.insertText', {text:'before '}); await pause(700)
      await cdp.eval(`(() => { const d = new DataTransfer(); d.setData('text/plain', '- one\\n- two\\n  - deeper'); ${q('[data-input=draft]')}.dispatchEvent(new ClipboardEvent('paste', { clipboardData:d, bubbles:true, cancelable:true })) })()`); await want('a pasted list', `${PEN}.said() === 'before \\n- one\\n- two\\n  - deeper' && document.querySelectorAll('[data-input=draft] li').length === 3`)
      const mac = await cdp.eval('/Mac/.test(navigator.platform)'); for (const type of ['rawKeyDown', 'keyUp']) await cdp.send('Input.dispatchKeyEvent', {type, key:'z', code:'KeyZ', windowsVirtualKeyCode:90, modifiers:mac ? 4 : 2})
      await want('one step back', `${PEN}.said() === 'before '`); await cdp.eval(`${PEN}.set('')`)
      // The caret stays where it was in a draft that is left and opened again, and the box takes no keys while settings are over it.
      await cdp.eval(`${q('[data-input=draft]')}.focus(); ${PEN}.edit(0, 0, 'one two', 3, 3)`); await want('the caret is set', `${PEN}.range().start === 3`); await pause(300)
      await click(row('t7')); await want('another thread', `!location.pathname.includes('e2e-thread-main') && ${PEN}.said() === ''`); await cdp.eval('history.back()'); await want('the caret is where it was', `${PEN}.said() === 'one two' && ${PEN}.range().start === 3 && ${PEN}.range().end === 3`)
      await cdp.eval(`void window.bloodCode.event('page', 'settings', '')`); await want('the box is shut behind settings', `!!${q('[data-app-modal]')} && !!${q('[data-input=draft]')}.closest('[inert]')`)
      await cdp.eval(`void window.bloodCode.event('page-close', '', '')`); await want('and open after them', `!${q('[data-app-modal]')} && !${q('[data-input=draft]')}.closest('[inert]')`); await cdp.eval(`${PEN}.set('')`)
      // The page behind a phrase.
      const FIND = '[data-input=settings-find]', type = async text => { await cdp.eval(`${q(FIND)}.focus(); ${q(FIND)}.select()`); await cdp.send('Input.insertText', {text}) }
      await cdp.goto(baseUrl + '/settings/labs'); await want('Labs', `!!${q(FIND)}`); if (await cdp.eval(`document.body.innerText.includes('Fold background updates')`)) bad.push('the hidden part is there')
      await type('i love slop'); await want('the phrase shows it', `JSON.parse(localStorage.getItem('t3code:client-settings:v1') ?? '{}').hiddenSettingsUnlocked === true`)
      await cdp.goto(baseUrl + '/settings/labs'); await want('it is there', `document.body.innerText.includes('REALLY EARLY BE WARNED') && document.body.innerText.includes('Hide again')`); await cdp.screenshot('labs-hidden')
      await click('[data-act=set-slop-hide]'); await want('hidden again', `!document.body.innerText.includes('Hide again')`)
      // Reading aloud goes on behind settings and ends when its thread is left, for another thread or a page. The voice only counts.
      await cdp.eval(`localStorage.setItem('t3code:client-settings:v1', '{"readAloud":{"provider":"system","voice":"","speed":1,"skipCodeBlocks":true}}')`)
      const SAY = '[data-act=aloud-toggle]', BAR = '[data-act=aloud-stop]', on = `!!${q(BAR)} && window.saying === true`, off = `!${q(BAR)} && window.saying === false`
      const read = async name => { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want(name + ': the button', `!!${q(SAY)}`); await cdp.eval(`speechSynthesis.speak = () => { window.saying = true }; speechSynthesis.cancel = () => { window.saying = false }`); await click(SAY); await want(name + ': it reads', on) }
      await read('thread'); await click('[data-act=page][data-id=settings]'); await want('settings are open', `location.pathname.startsWith('/settings')`); await pause(200); if (!await cdp.eval(`window.saying === true`)) bad.push('settings ended the reading')
      await press('Escape'); await want('it still reads after settings', on); await click(row('t7')); await want('another thread ends it', off)
      const found = await cdp.eval(`import('./panel_pdf.js').then(m => JSON.stringify([m.holds(['co\\u00adop', 'er'], 'cooper'), m.holds(['x\\u0332-', '\\n', 'ray'], 'x\\u0332ray'), m.holds(['12-', '\\n', '13'], '12-13')]))`); if (found !== '[[true,true],[true,false,true],[true,false,true]]') bad.push('words in a PDF: ' + found)
      await read('page'); await cdp.eval(`window.bloodCode.event('page', 'pull-requests', '')`); await want('a page ends it', `window.saying === false`)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await cdp.eval(`['blood:panel', 'blood:unsent', 't3code:client-settings:v1'].forEach(k => localStorage.removeItem(k))`).catch(() => {}); await groupsOff(cdp, baseUrl) }
  },

  // Threads picked with Cmd and Shift, and dragged by one of them into a group, with the real mouse.
  async groupPick(cdp, baseUrl) {
    const {waitFor, press} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, q = s => `document.querySelector(${JSON.stringify(s)})`
    const row = id => `ul[data-r=list] [data-act=open][data-id="${id}"]`, picked = `[...document.querySelectorAll('ul[data-r=list] [data-picked]')].map(e => e.dataset.id).join(' ')`, order = `[...document.querySelectorAll('ul[data-r=list] [data-act=open]')].map(e => e.dataset.id).join(' ')`
    const at = s => cdp.eval(`(r => [r.x + 60, r.y + r.height / 2])(${q(s)}.getBoundingClientRect())`), mouse = (type, x, y, o) => cdp.send('Input.dispatchMouseEvent', {type, x, y, button:'left', buttons:type === 'mouseReleased' ? 0 : 1, clickCount:1, ...o})
    const hit = async (id, modifiers) => { await pause(560); const [x, y] = await at(row(id)); await mouse('mousePressed', x, y, {modifiers}); await mouse('mouseReleased', x, y, {modifiers}) }
    const drag = async (id, to, by = 0) => { await pause(560); const [x, y] = await at(row(id)), [, end] = await at(to); await mouse('mousePressed', x, y); for (let i = 1; i <= 12; i++) { await mouse('mouseMoved', x, y + (end + by - y) * i / 12); await pause(16) } return () => mouse('mouseReleased', x, end + by) }
    try {
      await groupList(baseUrl); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!await waitFor(`!!${q(row('t9'))}`)) return {ok:false, reason:'No list'}
      const first = await cdp.eval(order), open = `location.pathname + location.hash`, here = await cdp.eval(open)
      await hit('t7', 4); await want('Cmd takes the open one along', `${picked} === 'e2e-thread-main t7'`)
      await hit('e2e-thread-main', 4); await want('and gives it back', `${picked} === 't7'`); await hit('t9', 8); await want('Shift takes all between', `${picked}.split(' ').length > 1`)
      if (await cdp.eval(open) !== here) bad.push('a click with a key opened a thread')
      await press('Escape'); await want('Escape lets them go', `${picked} === ''`)
      await hit('t7', 4); await hit('e2e-thread-main', 4); await hit('t8', 4); await hit('t9', 4); await want('three', `${picked} === 't7 t8 t9'`)
      await cdp.screenshot('group-picked')
      let drop = await drag('t8', row('t3'), 6); await want('one stands for three', `${q('[data-drag-on] .bc-count')}?.innerText === '3' && !!${q('[data-group="active:gf"].bc-over, [data-group="active:gf"] .bc-over')}`)
      await want('the others are out of sight', `['t7', 't9'].every(id => getComputedStyle(document.querySelector('ul[data-r=list] [data-act=open][data-id=' + id + ']')).visibility === 'hidden')`)
      await cdp.screenshot('group-dragged'); await press('Escape'); await drop(); await want('Escape puts them back', `${order} === '${first}' && !${q('[data-drag-on]')}`)
      drop = await drag('t8', row('t3'), 6); await drop()
      await want('all three are in', `(l => l.slice(l.indexOf('t7'), l.indexOf('t7') + 3).join() === 't7,t8,t9' && l.indexOf('t7') > l.indexOf('t2'))(${order}.split(' ')) && ${picked} === ''`)
      await want('nothing is left hidden', `[...document.querySelectorAll('ul[data-r=list] li')].every(e => !e.style.visibility && !e.style.transform)`)
      await pause(400); const moved = await cdp.eval(order), {rpcLog} = await (await fetch(baseUrl + '/e2e/log')).json(), sets = rpcLog.filter(r => r.payload?.type === 'thread.group.set').slice(-3).map(r => r.payload.threadId + ':' + r.payload.group?.id).sort().join(' ')
      if (sets !== 't7:gf t8:gf t9:gf') bad.push('sent ' + sets)
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want('after a reload', `${order} === '${moved}'`)
      await hit('t2', 0); await want('a plain click opens', `(${open}).endsWith('t2')`)
      // In T3's look a key picks as well.
      await cdp.eval(`localStorage.setItem('blood:look', 't3')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor(`!!${q(row('t2'))}`); await hit('t2', 4); await want("T3's look picks it", `!(${open}).endsWith('t2') && ${picked}.includes('t2')`)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await groupsOff(cdp, baseUrl) }
  },

  // The menu of threads that are picked, the question before they are deleted, and the card beside a row, with the real mouse.
  async sideMany(cdp, baseUrl) {
    const {waitFor, press, click} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, q = s => `document.querySelector(${JSON.stringify(s)})`
    const row = id => `ul[data-r=list] [data-act=open][data-id="${id}"]`, at = s => cdp.eval(`(r => [r.x + 60, r.y + r.height / 2])(${q(s)}.getBoundingClientRect())`), layer = `${q('[data-r=layer]')}.innerText`, card = `${q('[data-slot=tooltip-popup]')}`
    const hit = async (id, modifiers, button = 'left') => { await pause(560); const [x, y] = await at(row(id)); for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', {type, x, y, button, clickCount:1, modifiers}) }
    const log = async () => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog, before = (await log()).length
    try {
      // The look is kept by the page of this address.
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      for (const look of ['', 't3']) {
        await groupList(baseUrl); await cdp.eval(look ? `localStorage.setItem('blood:look', '${look}')` : `localStorage.removeItem('blood:look')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want(look + ' list', `!!${q(row('t9'))}`)
        // The pointer rests on a row: its card stands beside it, with the branch that is checked out there instead.
        const [x, y] = await at(row('t2')); await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:x + 1, y})
        await want(look + ' card', `(t => t.includes('Fix the tide chart labels') && t.includes('tidepool') && t.includes("You're currently checked out on another branch."))(${card}.innerText)`)
        await want(look + ' card beside the row', `${card}.getBoundingClientRect().left >= ${q(row('t2'))}.getBoundingClientRect().right`); await cdp.screenshot('side-card' + look)
        await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:900, y:20}); await want(look + ' card goes', `!${card}`)
        await hit('t7', 4); await hit('t8', 4); await hit('t8', 0, 'right')
        await want(look + ' menu of many', `/Settle \\(\\d\\)/.test(${layer}) && /Delete \\(\\d\\)/.test(${layer})`); await cdp.screenshot('side-many' + look)
        await click('[data-r=layer] [data-id=picks-delete]'); await want(look + ' asks once', `/Delete \\d threads\\?/.test(${layer})`); await press('Escape'); await want(look + ' asks no more', `!${layer}.includes('Delete')`)
      }
      const rpcLog = (await log()).slice(before); if (rpcLog.some(r => r.payload?.type === 'thread.delete')) bad.push('deleted without a yes')
      if (!rpcLog.some(r => r.tag === 'subscribeVcsBranch')) bad.push('no branch was followed')
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await groupsOff(cdp, baseUrl) }
  },

  // A machine that is away after a reload: its rows come from the copy on this device and say so, and nothing of it stays once it is removed.
  async sideKept(cdp, baseUrl) {
    const {waitFor, click, move} = controls(cdp), bad = [], at = '2026-12-24T04:00:00.000Z', second = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second']), url = baseUrl + '/env-e2e-local/e2e-thread-main'
    const want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, row = `document.querySelector('ul[data-r=list] [data-act=open][data-id="k1"]')`, ready = `!!document.querySelector('[data-input=draft]')?.pen`
    // Looks without making the store, and answers the machines that are kept.
    const kept = `indexedDB.databases().then(all => !all.some(d => d.name === 'blood-lists') ? '' : new Promise(ok => { const r = indexedDB.open('blood-lists'); r.onerror = () => ok(''); r.onsuccess = () => { const db = r.result, k = db.transaction('lists').objectStore('lists').getAllKeys(); k.onsuccess = () => { db.close(); ok(k.result.join(' ')) } } }))`
    const keeps = async (name, is) => { for (const end = Date.now() + 15000; Date.now() < end; await pause(100)) if ((await cdp.eval(kept)).split(' ').includes('env-e2e-two') === is) return; bad.push(name) }
    try {
      await post(second.url + '/e2e/list', {changes:[{kind:'project.updated', project:{id:'proj-kept', title:'harbor', workspaceRoot:'/tmp/e2e/harbor', createdAt:at, updatedAt:at, isScratch:false, archivedAt:null}},
        {kind:'thread.updated', thread:{id:'k1', projectId:'proj-kept', title:'Mend the far pier', providerInstanceId:'claudeAgent', modelSelection:{instanceId:'claudeAgent', model:'claude-opus-5-6'}, runtimeMode:'auto-accept-edits', interactionMode:'default', branch:'main', worktreePath:null, status:'completed', createdAt:at, updatedAt:at, lineage:{relationshipToParent:null, parentThreadId:null}}}]})
      await cdp.goto(url); await cdp.eval(`localStorage.setItem('blood:pairs', ${JSON.stringify(JSON.stringify([{id:'env-e2e-two', label:'Second', http:second.url, until:Date.now() + 1e9, token:'e2e'}]))})`)
      await cdp.goto(url); await want('the second machine is listed', `!!${row}`); await keeps('its list is kept', true)
      second.proc.kill(); await cdp.goto(url); await want('its row is there after a reload', `!!${row}`)
      await cdp.screenshot('side-kept')
      if (!await cdp.eval(`${row}?.innerText.includes('Mend the far pier') && document.querySelector('ul[data-r=list]').innerText.includes('Second')`)) bad.push('its row is not whole')
      // With a full storage a change is refused, and with room it waits. By mouse, on the row's own button.
      const settle = '[data-act=settle][data-id="k1"]', full = is => cdp.eval(is ? `void (window.e2eSet = Storage.prototype.setItem, Storage.prototype.setItem = function (k, v) { if (k.startsWith('blood:triage:')) throw new DOMException('full', 'QuotaExceededError'); return window.e2eSet.call(this, k, v) })` : `void (Storage.prototype.setItem = window.e2eSet)`)
      await full(true); await move('[data-act=open][data-id="k1"]'); await click(settle); await want('a full storage is told', `document.body.innerText.includes('Failed to settle thread')`)
      if (await cdp.eval(`/Pending/.test(${row}?.closest('li').innerText ?? '')`)) bad.push('a change that is not kept says Pending')
      await full(false); await move('[data-act=open][data-id="k1"]'); await click(settle); await want('a change is kept', `Object.keys(localStorage).some(k => k.startsWith('blood:triage:'))`)
      await cdp.eval(`localStorage.removeItem('blood:pairs')`); await cdp.goto(url); await want('the page is there', ready); await keeps('nothing of a removed machine stays', false)
      if (await cdp.eval(`!!${row}`)) bad.push('the row of a removed machine is there')
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await cdp.eval(`Object.keys(localStorage).filter(k => k === 'blood:pairs' || k.startsWith('blood:triage:')).forEach(k => localStorage.removeItem(k))`).catch(() => {}); await cdp.goto(baseUrl + '/'); second.proc.kill(); cdp.pageErrors.length = 0 }
  },

  // The messages of a machine that is away after a reload come from this device: of a thread that was read, and of one that finished while nobody read it. Nothing of them stays once the machine is removed.
  async sideTalks(cdp, baseUrl) {
    const {waitFor, click} = controls(cdp), bad = [], at = '2026-12-24T04:00:00.000Z', second = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second']), url = baseUrl + '/env-e2e-local/e2e-thread-main', read = 'e2e-crowd-k1', left = 'e2e-crowd-k2'
    const want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, row = id => `ul[data-r=list] [data-act=open][data-id="${id}"]`, ready = `!!document.querySelector('[data-input=draft]')?.pen`
    const shows = id => `location.pathname.endsWith('/env-e2e-two/${id}') && !!document.querySelector('[data-r=rows]')?.innerText.includes('Here are the three next steps')`
    const thread = (id, more) => ({kind:'thread.updated', thread:{id, projectId:'proj-talks', title:id === read ? 'Chart the shoals' : 'Count the gulls', providerInstanceId:'claudeAgent', modelSelection:{instanceId:'claudeAgent', model:'claude-opus-5-6'}, runtimeMode:'auto-accept-edits', interactionMode:'default', branch:'main', worktreePath:null, status:'completed', createdAt:at, updatedAt:at, latestRunId:'run-1', lineage:{relationshipToParent:null, parentThreadId:null}, ...more}})
    // Looks without making the store, and answers the threads that are kept.
    const kept = `indexedDB.databases().then(all => !all.some(d => d.name === 'blood-talks') ? '' : new Promise(ok => { const r = indexedDB.open('blood-talks'); r.onerror = () => ok(''); r.onsuccess = () => { const db = r.result, k = db.transaction('talks').objectStore('talks').getAllKeys(); k.onsuccess = () => { db.close(); ok(k.result.join('\\n')) } } }))`
    const keeps = async (name, key, is) => { for (const end = Date.now() + 15000; Date.now() < end; await pause(100)) if ((await cdp.eval(kept)).includes(key) === is) return; bad.push(name) }
    try {
      const harbor = more => post(second.url + '/e2e/list', {changes:[{kind:'project.updated', project:{id:'proj-talks', title:'harbor', workspaceRoot:'/tmp/e2e/harbor', createdAt:at, updatedAt:at, isScratch:false, archivedAt:null}}, thread(read, {latestRunCompletedAt:at}), thread(left, more)]})
      await harbor({status:'running', activeRunId:'run-1'})
      await cdp.goto(url); await cdp.eval(`localStorage.setItem('blood:pairs', ${JSON.stringify(JSON.stringify([{id:'env-e2e-two', label:'Second', http:second.url, until:Date.now() + 1e9, token:'e2e'}]))})`)
      await cdp.goto(url); await want('the second machine is listed', `!!document.querySelector('${row(read)}')`); await pause(3500)
      await harbor({latestRunCompletedAt:at}); await post(second.url + '/e2e/tell', [thread(left, {latestRunCompletedAt:at})]); await keeps('a thread that finished unread is kept', 'env-e2e-two\t' + left, true)
      await click(row(read)); await want('its messages are there', shows(read)); await keeps('a thread that was read is kept', 'env-e2e-two\t' + read, true)
      // The list is written every 10 seconds at most. Until then it says that the other one is still at work.
      const list = `new Promise(ok => { const r = indexedDB.open('blood-lists'); r.onerror = () => ok(''); r.onupgradeneeded = () => r.transaction.abort(); r.onsuccess = () => { const db = r.result, v = db.transaction('lists').objectStore('lists').get('env-e2e-two'); v.onsuccess = () => { db.close(); ok(v.result ?? 'running') } } })`; for (const end = Date.now() + 15000; Date.now() < end && (await cdp.eval(list)).includes('running'); await pause(100));
      second.proc.kill(); await cdp.goto(url); await want('its row is there after a reload', `!!document.querySelector('${row(read)}')`)
      await click(row(read)); await want('what was read shows while its machine is away', shows(read)); await cdp.screenshot('side-talks')
      await click(row(left)); await want('what finished unread shows too', shows(left))
      await cdp.eval(`localStorage.removeItem('blood:pairs')`); await cdp.goto(url); await want('the page is there', ready); await keeps('nothing of a removed machine stays', 'env-e2e-two', false)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await cdp.eval(`localStorage.removeItem('blood:pairs')`).catch(() => {}); await cdp.goto(baseUrl + '/'); second.proc.kill(); cdp.pageErrors.length = 0 }
  },

  // The desktop app cannot read its list of machines for a moment: nothing of a saved machine goes, and the list is read again. Once it is read and names the machine no more, all of it goes.
  async sideGone(cdp, baseUrl) {
    const {waitFor} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, url = baseUrl + '/env-e2e-local/e2e-thread-main', here = JSON.stringify([{id:'env-e2e-local', label:'E2E', http:baseUrl, until:Date.now() + 1e9, token:'e2e'}])
    const list = names => JSON.stringify({targets:names.map(id => ({_tag:'BearerConnectionTarget', connectionId:'bearer:' + id, environmentId:id, label:id})), profiles:names.map(id => ({_tag:'BearerConnectionProfile', connectionId:'bearer:' + id, environmentId:id, label:id, httpBaseUrl:'http://127.0.0.1:9/', wsBaseUrl:'ws://127.0.0.1:9/'})), credentials:[]})
    // Asked before the app made its store: none is made here, and there is nothing in it.
    const lists = `new Promise(ok => { const r = indexedDB.open('blood-lists'); r.onerror = () => ok(''); r.onupgradeneeded = () => r.transaction.abort(); r.onsuccess = () => { const db = r.result, k = db.transaction('lists').objectStore('lists').getAllKeys(); k.onsuccess = () => { db.close(); ok(k.result.join(' ')) } } })`
    // A copy of a machine that is not listed. The app lets it go once it reads it, as it holds nothing, so it is put there anew for each case.
    const seed = `new Promise(ok => { const r = indexedDB.open('blood-lists', 1); r.onupgradeneeded = () => r.result.createObjectStore('lists').createIndex('about', 'about'); r.onsuccess = () => { const db = r.result, s = db.transaction('lists', 'readwrite').objectStore('lists'); s.put('{"v":1}', 'env-e2e-gone').onsuccess = () => { db.close(); ok() } } })`
    const waits = `Object.keys(localStorage).some(k => k === 'blood:triage:e2e-gone')`, told = of => `e2eSaid.filter(s => s[0] === 'machines' && ${of}).length`
    await cdp.goto(url); await want('the page is there', `!!document.querySelector('[data-input=draft]')?.pen`)
    for (const end = Date.now() + 15000; Date.now() < end && !(await cdp.eval(lists)).includes('env-e2e-local'); await pause(100));
    await cdp.eval(seed)
    await cdp.eval(`localStorage.setItem('blood:pairs', ${JSON.stringify(here)}); localStorage.setItem('e2e:catalog', 'no'); localStorage.setItem('blood:triage:e2e-gone', JSON.stringify({id:'e2e-gone', host:'env-e2e-gone', thread:'g1', nap:'', at:Date.now(), seen:'', tried:false}))`)
    const deaf = await listen(cdp, `window.desktopBridge = { getConnectionCatalog: async () => { const c = localStorage.getItem('e2e:catalog'); if (c === 'no') throw Error('busy'); return c || null }, getLocalEnvironmentBootstraps: () => JSON.parse(localStorage.getItem('e2e:wsl') ?? '[]'), getLocalEnvironmentEnabled: () => !!localStorage.getItem('e2e:starts') }`)
    try {
      // This computer's server never starts, and the list cannot be read: after a while the machine paired here takes over.
      await cdp.eval(`localStorage.setItem('e2e:starts', '1')`); await cdp.goto(url); for (const end = Date.now() + 25000; Date.now() < end && !await cdp.eval(told(`s[2].includes('"on":true')`)); await pause(200));
      if (!await cdp.eval(told(`s[2].includes('"on":true')`))) bad.push('the page waits for good for a server that never starts'); await cdp.eval(`localStorage.removeItem('e2e:starts')`)
      await cdp.goto(url); await want('it is read again and again', `${told(`s[1] === 'part'`)} > 1`)
      if (await cdp.eval(told(`s[1] !== 'part'`))) bad.push('a list that was not read counts as whole')
      if (!(await cdp.eval(lists)).includes('env-e2e-gone') || !await cdp.eval(waits)) bad.push('something went while the list could not be read')
      await cdp.eval(`localStorage.setItem('e2e:catalog', ${JSON.stringify(list(['env-e2e-gone']))})`); for (const end = Date.now() + 35000; Date.now() < end && !await cdp.eval(told(`s[1] !== 'part' && s[2].includes('env-e2e-gone')`)); await pause(200));
      if (!await cdp.eval(told(`s[1] !== 'part' && s[2].includes('env-e2e-gone')`))) bad.push('it is not found again'); if (!await cdp.eval(waits)) bad.push('what waits for it went')
      // The app gives nothing while its safe is shut, and names a server that still starts without an address. Neither says that a machine was removed.
      for (const [name, catalog, wsl] of [['a shut safe', '', '[]'], ['a server that starts', list([]), '[{"id":"wsl:e2e","label":"WSL","httpBaseUrl":null,"wsBaseUrl":null}]']]) {
        await cdp.eval(`localStorage.setItem('e2e:catalog', ${JSON.stringify(catalog)}); localStorage.setItem('e2e:wsl', ${JSON.stringify(wsl)})`); await cdp.eval(seed); await cdp.goto(url); await want(name + ' leaves a part', `${told(`s[1] === 'part'`)} > 0`)
        if (await cdp.eval(told(`s[1] !== 'part'`)) || await cdp.eval(`e2eSaid.some(s => s[0] === 'machine-forget')`) || !(await cdp.eval(lists)).includes('env-e2e-gone') || !await cdp.eval(waits)) bad.push(name + ' counts as a removal')
      }
      await cdp.eval(`['e2e:wsl', 'blood:wsl'].forEach(k => localStorage.removeItem(k))`)
      await cdp.eval(`localStorage.setItem('e2e:catalog', ${JSON.stringify(list([]))})`); await cdp.eval(seed); await cdp.goto(url); await want('what waited for it goes', `!(${waits})`)
      for (const end = Date.now() + 15000; Date.now() < end && (await cdp.eval(lists)).includes('env-e2e-gone'); await pause(100)); if ((await cdp.eval(lists)).includes('env-e2e-gone')) bad.push('its list stays')
      return {ok:!bad.length, bad}
    } finally { await deaf(); await cdp.eval(`['blood:pairs', 'e2e:catalog', 'e2e:wsl', 'e2e:starts', 'blood:listed', 'blood:wsl', 'blood:triage:e2e-gone'].forEach(k => localStorage.removeItem(k))`).catch(() => {}); await cdp.goto(baseUrl + '/'); cdp.pageErrors.length = 0 }
  },

  // Pull requests that were read stand on the page at once after a reload, which says that they are being read again. The host's answer then takes their place.
  async sideAnswers(cdp, baseUrl) {
    const {waitFor} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, at = '2026-12-24T04:00:00.000Z'
    const pull = (number, title) => ({provider:'github', host:'github.com', projectId:'proj-alpha', projectTitle:'alpha', repository:'decocereus/blood-code', number, title, url:'https://github.com/decocereus/blood-code/pull/' + number, author:{login:'mira'}, headBranch:'b' + number, baseBranch:'main', state:'open', isDraft:false, mergeability:'mergeable', additions:3, deletions:1, createdAt:at, updatedAt:at, viewerReviewRequested:false, labels:[]})
    const text = `(document.querySelector('[data-r=work-list]') ?? document.body).innerText`, busy = `document.querySelector('[data-act=work-refresh][aria-label="Refresh pull requests"]')`
    const kept = `indexedDB.databases().then(all => !all.some(d => d.name === 'blood-answers') ? '' : new Promise(ok => { const r = indexedDB.open('blood-answers'); r.onerror = () => ok(''); r.onsuccess = () => { const db = r.result, k = db.transaction('answers').objectStore('answers').getAllKeys(); k.onsuccess = () => { db.close(); ok(k.result.join('\\n')) } } }))`
    try {
      await post(baseUrl + '/e2e/pulls', {entries:[pull(7, 'Chart the shoals'), pull(8, 'Count the gulls')]})
      await cdp.goto(baseUrl + '/pull-requests'); await want('the pull requests are listed', `${text}.includes('Chart the shoals') && ${text}.includes('Count the gulls')`)
      let there = false; for (const end = Date.now() + 15000; !there && Date.now() < end; await pause(100)) there = (await cdp.eval(kept)).includes('pullRequests.list\t'); if (!there) bad.push('they are kept')
      await post(baseUrl + '/e2e/pulls', {entries:[pull(9, 'Mend the nets')], slow:true}); await cdp.goto(baseUrl + '/pull-requests')
      await want('they are there before the host answers', `${text}.includes('Chart the shoals') && ${text}.includes('Count the gulls') && !${text}.includes('Mend the nets')`)
      await want('the page says that it reads them', `!!${busy}?.disabled && !!${busy}.querySelector('.animate-spin')`); await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:5, y:5}); await cdp.screenshot('side-answers')
      await post(baseUrl + '/e2e/pulls', {entries:[pull(9, 'Mend the nets')]})
      await want('the live ones take their place', `${text}.includes('Mend the nets') && !${text}.includes('Chart the shoals') && !${busy}?.disabled`)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await post(baseUrl + '/e2e/pulls', {}); await cdp.goto(baseUrl + '/') }
  },

  // Rows of groups: title first, the way to the open thread, and the stack of a closed group. T3's look has none of it.
  async groupRows(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, q = s => `document.querySelector(${JSON.stringify(s)})`, row = id => `ul[data-r=list] [data-act=open][data-id="${id}"]`
    const load = async (settings, look) => { await cdp.eval(`localStorage.setItem('t3code:client-settings:v1', ${JSON.stringify(JSON.stringify(settings))}); ${look ? `localStorage.setItem('blood:look', '${look}')` : `localStorage.removeItem('blood:look')`}`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); return waitFor(`!!${q(row('t9'))}`) }
    try {
      await groupList(baseUrl); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!await load({})) return {ok:false, reason:'No list'}
      // The card is T3's: a thread of its own names its project over the title, one under a heading has only the project's icon, and both say the machine.
      await want('project over the title', `(t => t.indexOf('night-walk') >= 0 && t.indexOf('night-walk') < t.indexOf('Draw the trail map') && t.includes('E2E Local'))(${q(row('t7'))}.innerText)`)
      await want('no project under a heading', `(t => t.includes('E2E Local') && !/night-walk|lantern|tidepool/.test(t))(${q(row('t2'))}.innerText)`)
      await want('the way is lit', `!!${q(row('e2e-thread-main'))}.closest('li').querySelector('.bc-lit') && !${q(row('t2'))}.closest('li').querySelector('.bc-lit')`)
      await click('[data-act=fold-group][data-id="group:go"]'); await want('a stack', `!!${q(row('e2e-thread-main'))}.closest('li').querySelector('.bc-pile') && !${q(row('t4'))}`)
      await cdp.screenshot('group-rows'); await click('[data-act=fold-group][data-id="group:go"]'); await want('no stack', `!${q('.bc-pile')} && !!${q(row('t4'))}`)
      if (!await load({}, 't3')) return {ok:false, reason:"No list in T3's look", bad}
      await want("T3's look is T3's", `!document.querySelector('ul[data-r=list] :is(.bc-way,.bc-lit,.bc-pile)') && ${q(row('t7'))}.innerText.includes('E2E Local')`)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await groupsOff(cdp, baseUrl) }
  },

  // Blood and Motion for the icon of one group: the picker, its list, and every place that shows the group, after a reload too.
  async groupIconControls(cdp, baseUrl) {
    const {click, waitFor, press, move} = controls(cdp), bad = [], want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }
    const media = (motion, scheme = 'dark') => cdp.send('Emulation.setEmulatedMedia', {features:[{name:'prefers-color-scheme', value:scheme}, {name:'prefers-reduced-motion', value:motion}]})
    const KEY = 'blood:group-marks', BAR = '[data-icon-preview]', SW = '[data-r=layer] [role=switch]', BLOOD = SW + '[aria-label=Blood]', MOTION = SW + '[aria-label=Motion]', PLAY = '[data-act=menus-grp-play]', PICK = n => `[data-act=menus-grp-icon][data-id="${n}"]`
    const q = s => `document.querySelector(${JSON.stringify(s)})`, art = s => q(s + ' .blood-icon:not(.lucide-chevron-down)')
    const playing = s => `(${art(s)}?.getAnimations({subtree:true}) ?? []).filter(a => a.animationName && a.playState === 'running').length`
    const kept = () => cdp.eval(`JSON.parse(localStorage.getItem('${KEY}') ?? '{}')`)
    const away = () => cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:1430, y:890})
    const load = async (path = '/env-e2e-local/e2e-thread-main') => { await away(); await cdp.goto(baseUrl + path); return waitFor(path === '/agents' ? `!!${q('.f-nest')}` : `!!${q('[data-input=draft]')}?.pen`) }
    const row = g => `[data-group="active:${g}"]`, head = g => row(g) + ' [data-act=fold-group]'
    // The heading's own button shows when the heading is pointed at, then Edit group.
    const edit = async g => { await move(row(g)); await click(row(g) + ' [data-act=menu-group]'); if (!await waitFor(`!!${q('[data-r=layer] [data-id=edit]')}`)) return false; await click('[data-r=layer] [data-id=edit]'); await away(); return waitFor(`!!${q('[data-act=menus-grp-kind]')}`) }
    const save = async () => { await click('[data-act=menus-grp-save]'); return waitFor(`!${q('[data-act=menus-grp-save]')}`) }
    const tab = id => click(`[data-act=menus-grp-kind][data-id=${id}]`)
    const wet = s => `(e => !!e && !e.classList.contains('blood-icon-dry') && [...e.querySelectorAll('.bi-blood,.bi-wet')].some(b => getComputedStyle(b).display !== 'none'))(${art(s)})`
    const dry = s => `(e => !!e && e.classList.contains('blood-icon-dry') && !e.querySelector('.bi-blood,.bi-wet,[clip-path]'))(${art(s)})`
    const still = s => `!!${art(s)}?.classList.contains('blood-icon-still')`, checked = (s, on) => `${q(s)}?.ariaChecked === '${on}'`
    const icon = (name, color) => ({kind:'lucide', name, color})
    const groups = {'e2e-crowd-0':{id:'ga', name:'Alpha group', icon:icon('folder', 'sky')}, 'e2e-crowd-1':{id:'gb', name:'Beta group', icon:icon('folder', 'sky')}, 'e2e-crowd-2':{id:'gc', name:'Odd group', icon:icon('no-such-icon', 'sky')}, 'e2e-crowd-3':{id:'gd', name:'Bell group', icon:icon('bell', 'gray')}}
    await post(baseUrl + '/e2e/crowd?n=4&old=1'); await post(baseUrl + '/e2e/groups', groups); await media('no-preference')
    try {
      await cdp.eval(`['${KEY}', 'blood:unsent', 'blood:lucide-marks'].forEach(k => localStorage.removeItem(k))`).catch(() => {})
      if (!await load() || !await waitFor(`!!${q(head('ga'))} && !!${q(head('gd'))}`)) return {ok:false, reason:'No groups'}
      await want('nothing chosen follows the lists', `${dry(head('ga'))} && ${still(head('ga'))} && ${wet(head('gd'))} && !${still(head('gd'))}`)

      // The switches are on the Blood tab and on no other.
      if (!await edit('ga')) return {ok:false, reason:'No picker', bad}
      await want('switches on Blood', `(() => { const l = [...document.querySelectorAll('${SW}')], r = ${art(BAR)}?.getBoundingClientRect(); return l.map(e => e.ariaLabel).join() === 'Blood,Motion' && l.every(e => !e.disabled && e.ariaChecked === 'false' && e.checkVisibility()) && r.width >= 32 && r.width <= 40 })()`)
      for (const id of ['lucide', 'emoji', 'monogram']) { await tab(id); await want('none on ' + id, `${q(`[data-act=menus-grp-kind][data-id=${id}]`)}.ariaPressed === 'true' && !!${q(BAR)} && !${q(SW)}`) }
      await tab('blood'); await want('back on Blood', `!!${q(BLOOD)}`)
      await want('the pack is here', `!!${art(PICK('kanban'))} && !document.querySelector('[data-act=menus-grp-icon] svg:not(.blood-icon)')`)
      await cdp.screenshot('group-icon-dry')

      // From the keyboard: Tab from Remove icon, then Space and Enter. The window stays.
      await cdp.eval(`${q('[data-act=menus-grp-bare]')}.focus()`); await press('Tab')
      await want('Tab reaches Blood', `document.activeElement === ${q(BLOOD)}`)
      const all = on => `[...document.querySelectorAll('[data-act=menus-grp-icon] .blood-icon')].every(e => e.classList.contains('blood-icon-dry') === ${!on} && !!e.querySelector('.bi-blood,.bi-wet') === ${on} && !e.classList.contains('blood-icon-still'))`
      await want('the list is dry', all(false))
      await press(' '); await want('Space fills', `${checked(BLOOD, true)} && ${wet(BAR)} && ${all(true)} && document.activeElement === ${q(BLOOD)}`)
      await press('Enter'); await want('Enter empties', `${checked(BLOOD, false)} && ${dry(BAR)} && ${all(false)} && !!${q('[data-act=menus-grp-save]')}`)
      await press(' '); await want('Space fills again', checked(BLOOD, true))
      await cdp.screenshot('group-icon-filled')

      // The list moves when pointed at or focused, with Motion off, and the preview does not.
      await want('Motion is off and quiet', `${checked(MOTION, false)} && ${still(BAR)} && ${playing(BAR)} === 0`)
      await move(PICK('kanban')); await want('pointing plays', `${playing(PICK('kanban'))} > 0 && ${playing(PICK('trophy'))} === 0`); await away()
      await cdp.eval(`${q(PICK('briefcase'))}.focus()`); await press('Tab')
      await want('focus plays', `(e => e?.matches(':focus-visible') && e.dataset.act === 'menus-grp-icon' && e.querySelector('.blood-icon').getAnimations({subtree:true}).some(a => a.animationName))(document.activeElement)`)
      await move(BAR + ' .blood-icon'); await pause(120); if (await cdp.eval(playing(BAR))) bad.push('the preview moved with Motion off'); await away()

      // Motion on plays the preview at once, and it can be played again.
      await cdp.eval(`${q(BLOOD)}.focus()`); await press('Tab'); await want('Tab reaches Motion', `document.activeElement === ${q(MOTION)}`)
      await press('Enter'); await want('Motion plays at once', `${checked(MOTION, true)} && ${playing(BAR)} > 0`)
      await want('and ends', `${playing(BAR)} === 0 && !${art(BAR)}.classList.contains('blood-icon-go')`)
      await move(PLAY); await want('pointing plays the preview', `${playing(BAR)} > 0`); await want('that ends too', `${playing(BAR)} === 0`)
      await click(PLAY); await want('a click plays it again', `${playing(BAR)} > 0`); await away()

      // With less motion nothing moves, whatever is on.
      await media('reduce'); await want('nothing runs', `${playing(BAR)} === 0`)
      const watch = async (name, s, act) => { await act(); for (let i = 0; i < 5; i++) { if (await cdp.eval(playing(s))) { bad.push('reduced: ' + name); return } await pause(30) } }
      await watch('list', PICK('kanban'), () => move(PICK('kanban'))); await watch('preview', BAR, () => move(PLAY)); await watch('click', BAR, () => click(PLAY))
      await click(MOTION); await watch('switch', BAR, () => click(MOTION)); await want('Motion is on', checked(MOTION, true))
      await media('no-preference'); await away()

      // Every color on every surface: the blood stands out from what is behind it, and is not the color of the line.
      const seen = {}
      const colors = async look => {
        const list = [], open = '[data-act=menus-grp-hues]'; if (await cdp.eval(`${q(open)}.ariaExpanded`) !== 'true') await click(open)
        await want(look + ' colors', `document.querySelectorAll('[data-act=menus-grp-color]').length === 18`)
        for (const color of await cdp.eval(`[...document.querySelectorAll('[data-act=menus-grp-color]')].map(e => e.dataset.id)`)) {
          await click(`[data-act=menus-grp-color][data-id=${color}]`); await want(look + ' ' + color, `${q(`[data-act=menus-grp-color][data-id=${color}]`)}.ariaPressed === 'true'`)
          list.push([color, ...await cdp.eval(`(() => {
            const c = document.createElement('canvas').getContext('2d', {willReadFrequently:true}); c.canvas.width = c.canvas.height = 1
            const over = l => { c.clearRect(0, 0, 1, 1); for (const f of l) { c.fillStyle = f; c.fillRect(0, 0, 1, 1) } return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4) }
            const light = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b, ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05) }
            const lab = ([r, g, b]) => { const [l, m, s] = [.4122 * r + .5363 * g + .0515 * b, .2119 * r + .6807 * g + .1074 * b, .0883 * r + .2817 * g + .63 * b].map(Math.cbrt); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s] }, apart = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]))
            const under = e => { const l = []; for (; e; e = e.parentElement) l.unshift(getComputedStyle(e).backgroundColor); return [document.documentElement.classList.contains('dark') ? '#000' : '#fff', ...l] }
            return ['${BAR}', '[data-act=menus-grp-icon][aria-pressed=true]'].flatMap(s => { const e = document.querySelector(s + ' .blood-icon'), b = under(e), blood = over([...b, getComputedStyle(e.querySelector('.bi-blood')).fill]), line = over([...b, getComputedStyle(e.querySelector('.bi-ink')).fill]); return [ratio(blood, over(b)), apart(blood, over(b)), apart(blood, line)] }).map(n => Math.round(n * 100) / 100)
          })()`)])
        }
        seen[look] = list; await click(`[data-act=menus-grp-color][data-id=sky]`); await cdp.screenshot('group-icon-' + look)
        if (list.length !== 18) bad.push(look + ' has not all colors')
        // The preview, then the chosen icon in the list on its own surface: contrast with the surface, and how far apart the colors are.
        for (const [color, ...n] of list) if (n[0] < 1.5 || n[3] < 1.3 || [n[1], n[2], n[4], n[5]].some(v => v < .1)) bad.push(`${look} ${color} ${n}`)
      }
      for (const scheme of ['dark', 'light']) { await media('no-preference', scheme); await want(scheme + ' look', `document.documentElement.classList.contains('dark') === ${scheme === 'dark'}`); await pause(250); await colors(scheme) }
      await media('no-preference'); await click('[data-act=menus-grp-color][data-id=sky]'); await press('Escape'); await want('Escape closes only the colors', `!${q('[data-act=menus-grp-color]')} && !!${q('[data-act=menus-grp-save]')}`)
      if (!await save()) return {ok:false, reason:'Not saved', bad}
      // Dark Blood, where the chosen icon in the list lies on red.
      await cdp.eval(`localStorage.setItem('blood:palette', JSON.stringify('mode'))`); if (!await load() || !await edit('ga')) return {ok:false, reason:'No picker in Dark Blood', bad}
      await want('Dark Blood', `document.documentElement.dataset.themeId === 'blood' && ${checked(BLOOD, true)} && ${checked(MOTION, true)}`); await colors('dark-blood')
      await press('Escape'); await press('Escape'); await cdp.eval(`localStorage.removeItem('blood:palette')`); if (!await load()) return {ok:false, reason:'Reload after Dark Blood', bad}

      // The other group has the same icon and says no to both.
      if (!await edit('gb')) return {ok:false, reason:'No picker for the second', bad}
      await want('the second starts as its icon', `${checked(BLOOD, false)} && ${checked(MOTION, false)}`)
      for (const s of [BLOOD, MOTION]) { await click(s); await want('on', checked(s, true)); await click(s); await want('off', checked(s, false)) }
      if (!await save()) return {ok:false, reason:'Second not saved', bad}
      const marks = await kept(); if (JSON.stringify(marks) !== '{"ga":{"blood":true,"motion":true},"gb":{"blood":false,"motion":false}}') bad.push('kept ' + JSON.stringify(marks))
      // An icon nobody drew can do neither.
      if (!await edit('gc')) return {ok:false, reason:'No picker for the odd one', bad}
      await want('both disabled', `[...document.querySelectorAll('${SW}')].filter(e => e.disabled && e.ariaChecked === 'false').length === 2`); await press('Escape'); await want('closed', `!${q(BAR)}`)

      const differ = async (where, at, point) => {
        await want(where + ': first is filled', `${wet(at('ga'))} && !${still(at('ga'))}`); await want(where + ': second is dry', `${dry(at('gb'))} && ${still(at('gb'))}`)
        await want(where + ' is at rest', `${playing(at('ga'))} === 0 && !document.getAnimations().some(a => a.animationName?.startsWith('bi-'))`)
        await pause(560); await move(point('gb')); await pause(120); if (await cdp.eval(playing(at('gb')))) bad.push(where + ': second moved')
        await move(point('ga')); await want(where + ': first moves', `${playing(at('ga'))} > 0`); await want(where + ': once', `${playing(at('ga'))} === 0`); await away()
      }
      const name = g => `.f-over h2 button[data-id$="/g:${g}"]`, nest = g => name(g) + ' .f-organ'
      await differ('sidebar', head, head); if (!await load()) return {ok:false, reason:'Reload', bad}; await want('groups again', `!!${q(head('ga'))}`)
      await differ('sidebar after a reload', head, head); await cdp.screenshot('group-icon-sidebar')
      await post(baseUrl + '/e2e/crowd?n=4&old=1&run=1'); if (!await load('/agents')) return {ok:false, reason:'No agents page', bad}
      await want('groups among agents', `!!${q(nest('ga'))} && !!${q(nest('gb'))}`)
      await differ('all agents', nest, name); await cdp.eval(`${q(name('ga'))}.focus({focusVisible:true})`); await want('all agents: focus moves', `${playing(nest('ga'))} > 0`); await cdp.screenshot('group-icon-agents'); await post(baseUrl + '/e2e/crowd?n=4&old=1')

      // A new group has its choice from the draft on: through a reload and the first message.
      if (!await load()) return {ok:false, reason:'Reload for the draft', bad}
      await click('[aria-label="New thread group"]'); await click('[data-input=menus-grp-name]'); await cdp.send('Input.insertText', {text:'Fresh group'})
      await cdp.eval(`(e => { e.value = 'proj-alpha'; e.dispatchEvent(new Event('input', {bubbles:true})); e.dispatchEvent(new Event('change', {bubbles:true})) })(${q('[data-input=menus-grp-project]')})`)
      await click(PICK('folder-code')); await click(BLOOD); await click(MOTION); await want('new: both on', `${checked(BLOOD, true)} && ${checked(MOTION, true)} && !${q('[data-act=menus-grp-save]')}.disabled`)
      if (!await save()) return {ok:false, reason:'New group not saved', bad}
      const DRAFT = '[data-draft-group]', filled = `${wet(DRAFT)} && !${still(DRAFT)}`
      await want('the draft shows it', filled); await want('the draft is kept', `(localStorage.getItem('blood:unsent') ?? '').includes('Fresh group')`)
      if (!await load()) return {ok:false, reason:'Reload of the draft', bad}
      const sheet = '[data-act=menu-unsent-open][data-id^="group-draft-"]'; if (!await waitFor(`!!${q(sheet)}`)) return {ok:false, reason:'No draft after the reload', bad}
      await pause(560); await click(sheet); await want('the draft shows it again', filled)
      await click('[data-input=draft]'); await cdp.send('Input.insertText', {text:'Begin'}); await want('can send', `!!${q('button[type=submit]:enabled')}`); await click('button[type=submit]')
      await want('launched', `[...document.querySelectorAll('[data-act=fold-group]')].some(e => e.innerText.includes('Fresh group'))`)
      const {rpcLog} = await (await fetch(baseUrl + '/e2e/log')).json(), sent = rpcLog.filter(r => r.tag === 'orchestration.launchThread').at(-1)?.payload?.group
      if (sent?.name !== 'Fresh group' || JSON.stringify((await kept())[sent.id]) !== '{"blood":true,"motion":true}') bad.push('launched as ' + JSON.stringify(sent))
      if (sent?.id) await want('its heading shows it', `${wet(head(sent.id))} && !${still(head(sent.id))}`)

      // What is broken on the device does no harm, and Lucide's look has no switches.
      await cdp.eval(`localStorage.setItem('${KEY}', '{"ga":{"blood":true')`); if (!await load()) return {ok:false, reason:'Broken choice', bad}
      await want('a broken choice is left out', `${dry(head('gb'))}`)
      await cdp.eval(`localStorage.setItem('blood:icons', JSON.stringify('lucide'))`); await load(); await want('groups in Lucide', `!!${q(head('ga'))}`)
      if (!await edit('ga')) return {ok:false, reason:'No picker in Lucide', bad}
      await want('no switches in Lucide', `!${q(SW)}`)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad, contrast:seen}
    } finally {
      await cdp.eval(`['${KEY}', 'blood:icons', 'blood:unsent', 'blood:palette'].forEach(k => localStorage.removeItem(k))`).catch(() => {})
      await cdp.send('Emulation.setEmulatedMedia', {features:[]}); await post(baseUrl + '/e2e/groups', null); await post(baseUrl + '/e2e/crowd?n=0')
    }
  },

  // A first message leaves the sidebar where it is; a thread that is looked for still comes into view.
  // A first message whose worktree is not waited for goes again by itself, once, with its own words, and what is typed meanwhile stays in the box.
  async workLocally(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), thread = baseUrl + '/env-e2e-local/e2e-thread-main', log = async tag => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === tag)
    const sent = async () => (await log('orchestration.dispatchCommand')).filter(r => r.payload.type === 'message.dispatch').map(r => r.payload)
    try {
      await post(baseUrl + '/e2e/setup?is=running'); await post(baseUrl + '/e2e/reset')
      await cdp.goto(thread)
      if (!await waitFor("!!document.querySelector('[data-act=talk-setup-local]') && !!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'No Work locally'}
      await click('[data-input=draft]'); await cdp.send('Input.insertText', {text:'and then a crane'})
      await click('[data-act=talk-setup-local]')
      for (let i = 0; i < 50 && !(await sent()).length; i++) await pause(100)
      // Nothing may follow it.
      await pause(1500)
      const all = await sent(), asked = (await log('worktreeSetup.cancel')).length, left = await cdp.eval("document.querySelector('[data-input=draft]').pen.said()")
      const mine = all.length === 1 && all[0].threadId === 'e2e-thread-main' && all[0].text.startsWith('Summarize the three next steps') && all[0].modelSelection?.instanceId === 'claudeAgent'
      return {ok: mine && asked === 1 && left === 'and then a crane' && !cdp.pageErrors.length, sent: all.length, asked, left}
    } finally { await post(baseUrl + '/e2e/setup'); await cdp.goto(thread) }
  },

  async firstSend(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp)
    const list = `document.querySelector('ul[data-r=list]').closest('[data-slot=scroll-area-viewport]')`
    const row = id => `document.querySelector('[data-slot=sidebar] [data-act=open][data-id="${id}"]')`
    const inView = id => `(() => { const r = ${row(id)}?.getBoundingClientRect(), v = ${list}.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1 })()`
    const seen = []
    await post(baseUrl + '/e2e/crowd?n=60')
    try {
      for (const [name, from, old] of [['row below the fold', 0, 1], ['row above', 400, 0]]) {
        await post(baseUrl + '/e2e/crowd?n=60&old=' + old)
        await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
        if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen") || !await waitFor(`${list}.scrollHeight > ${list}.clientHeight + 900`)) return {ok:false, reason:'No long list'}
        await click('[data-act=new][aria-label^="New thread in"]')
        if (!await waitFor(`!location.pathname.includes('e2e-thread-main') && !!document.querySelector('[data-input=draft]')?.pen`)) return {ok:false, reason:'No new thread'}
        await click('[data-input=draft]')
        await cdp.send('Input.insertText', {text:'First words ' + name})
        await cdp.eval(`${list}.scrollTop = ${from}`)
        await pause(150)
        // Every place the list was in, from before the message until after its turn.
        await cdp.eval(`(() => { const v = ${list}; window.moved = { tops: [v.scrollTop], on: true }; const look = () => { if (v.scrollTop !== moved.tops.at(-1)) moved.tops.push(v.scrollTop); if (moved.on) requestAnimationFrame(look) }; look() })()`)
        const before = (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.launchThread').length
        await press('Enter')
        await pause(200)
        const calls = (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.launchThread')
        if (calls.length !== before + 1) return {ok:false, reason:'Not sent', name}
        const id = 'e2e-draft-' + calls.at(-1).id
        if (!await waitFor(`!!${row(id)} && !!document.querySelector('[data-r="row:${id}-u"]')`)) return {ok:false, reason:'New thread did not open', name}
        await pause(400)
        const during = await cdp.eval('moved.tops.slice()'), hidden = !await cdp.eval(inView(id))
        await post(baseUrl + '/e2e/finish')
        if (!await waitFor(`document.querySelector('[data-r=rows]').textContent.includes('Done.')`)) return {ok:false, reason:'Turn did not end', name}
        await pause(400)
        const {tops} = await cdp.eval('(moved.on = false, moved)')
        seen.push({name, from, during, tops, hidden})
        await cdp.screenshot('first-send-' + (old ? 'below' : 'above'))
      }
      // The palette and an address still bring a thread into view.
      await cdp.eval(`bloodCode.event('menu-palette', '', '')`)
      if (!await waitFor(`document.activeElement?.dataset.input === 'menus-pal'`)) return {ok:false, reason:'No palette', seen}
      await cdp.send('Input.insertText', {text:'Crowd thread 55'})
      if (!await waitFor(`document.querySelector('[data-command-palette] [data-id="open:e2e-crowd-55"]')?.ariaSelected === 'true'`)) return {ok:false, reason:'Palette did not find it', seen}
      await press('Enter')
      const byPalette = await waitFor(inView('e2e-crowd-55'))
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-crowd-40')
      const byAddress = await waitFor(`${list}.scrollTop > 0 && ${inView('e2e-crowd-40')}`)
      // What to look at when it is not there: a script that failed, a list that is not drawn, or a row that has no place.
      const page = byAddress ? undefined : await cdp.eval(`(() => { const r = ${row('e2e-crowd-40')}?.getBoundingClientRect(), v = ${list}; return {top:v?.scrollTop, room:v?.clientHeight, high:v?.scrollHeight, row:r && [r.top, r.height], rows:document.querySelectorAll('[data-slot=sidebar] [data-act=open]').length, at:Math.round(performance.now()), errors:window.bloodCodeErrors} })()`).then(p => ({...p, uncaught:cdp.pageErrors.slice(0, 3)}))
      // Hidden: the row is out of view, so a list that looked for it would have moved.
      const still = seen.every(s => s.tops.length === 1 && s.tops[0] === s.from && s.hidden)
      return {ok:still && byPalette && byAddress, still, byPalette, byAddress, ...(page && {page}), seen}
    } finally { await post(baseUrl + '/e2e/crowd?n=0') }
  },

  // In a long list the rows far from the view are drawn light. However the view moves, no frame shows one, and all of them are there for find in page.
  async farRows(cdp, baseUrl) {
    const {waitFor} = controls(cdp), bad = []
    const list = `document.querySelector('ul[data-r=list]').closest('[data-slot=scroll-area-viewport]')`, rows = `[...document.querySelectorAll('[data-r=list] li[data-sidebar-section]')]`, isLight = `e.dataset.light !== undefined`
    const load = async n => { await post(baseUrl + '/e2e/crowd?n=' + n); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); return waitFor(`${rows}.length >= ${n}`) }
    // Looks after each frame was painted until it is told to stop: how many frames had a light row in the view, or one without its icons. Where the list was moved
    // since then no frame shows it yet, so that is not looked at.
    const watch = () => cdp.eval(`(() => { const v = ${list}, w = window.farRows = {on: true, frames: 0, light: 0}, c = new MessageChannel, next = () => requestAnimationFrame(() => { w.top = v.scrollTop; c.port2.postMessage(0) })
      c.port1.onmessage = () => { const b = v.getBoundingClientRect(); if (v.scrollTop === w.top) { w.frames++; if (${rows}.some(e => { const r = e.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom && (${isLight} || !e.querySelector('svg')) })) w.light++ } if (w.on) next() }; next() })()`)
    const seen = async name => { const w = await cdp.eval('(farRows.on = false, farRows)'); if (w.frames < 5 || w.light) bad.push([name, w.frames, w.light]) }
    try {
      if (!await load(60)) return {ok:false, reason:'No short list'}
      await pause(200)
      const few = await cdp.eval(`${rows}.filter(e => ${isLight}).length`)
      if (!await load(300)) return {ok:false, reason:'No long list'}
      await pause(200)
      const at = await cdp.eval(`(() => { const all = ${rows}, v = ${list}, b = v.getBoundingClientRect(); return {light: all.filter(e => ${isLight}).length, near: all.filter(e => { const r = e.getBoundingClientRect(); return ${isLight} && r.top < b.bottom + innerHeight }).length, high: v.scrollHeight, x: b.x + b.width / 2, y: b.y + b.height / 2} })()`)
      await watch()
      await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:at.x, y:at.y})
      for (let i = 0; i < 15; i++) { await cdp.send('Input.dispatchMouseEvent', {type:'mouseWheel', x:at.x, y:at.y, deltaX:0, deltaY:400}); await pause(16) }
      await pause(200); await seen('wheel')
      await watch()
      for (const part of [1, .5, .8, 0]) { await cdp.eval(`${list}.scrollTop = ${list}.scrollHeight * ${part}`); await pause(80) }
      await seen('jumps')
      const left = await cdp.eval(`${rows}.filter(e => ${isLight}).length`)
      if (!left) return {ok:false, reason:'No row is light', few, ...at, left, bad}
      // A light row is found by its words and is whole when the page stands there.
      const far = await cdp.eval(`${rows}.findLast(e => ${isLight}).querySelector('[data-act=open]').dataset.id`), title = 'Crowd thread ' + far.split('-').pop()
      await watch()
      const found = await cdp.eval(`(getSelection().removeAllRanges(), window.find(${JSON.stringify(title)}, true, false, true))`); await pause(200); await seen('find')
      const there = await cdp.eval(`(() => { const e = document.querySelector('[data-r=list] [data-act=open][data-id="${far}"]').closest('li'), r = e.getBoundingClientRect(), b = ${list}.getBoundingClientRect(); return !(${isLight}) && r.top >= b.top - 1 && r.bottom <= b.bottom + 1 })()`)
      const high = await cdp.eval(`${list}.scrollHeight`)
      return {ok: few === 0 && at.light > 200 && at.near === 0 && left > 0 && left < at.light && found && there && high === at.high && !bad.length, few, ...at, left, title, found, there, end: high, bad}
    } finally { await post(baseUrl + '/e2e/crowd?n=0') }
  },

  // After a drop the list is asked for from where it was heard, and is then the one that a reload gives, whatever the server answers.
  async missedList(cdp, baseUrl) {
    const {waitFor} = controls(cdp), got = {}
    const list = body => post(baseUrl + '/e2e/list', body), at = '2026-12-24T04:00:00.000Z'
    const asks = async () => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.subscribeShell').map(r => r.payload)
    const drop = async (ups = 1) => { await cdp.eval("window.ups = 0, window.tapped ??= (bloodCode.event = (e => (...a) => { if (a[0] === 'conn-up') ups++; return e.apply(bloodCode, a) })(bloodCode.event), 1)"); await post(baseUrl + '/e2e/drop'); return waitFor(`ups >= ${ups}`) }
    // What a reader sees of it: the rows in their order, with their state and their project.
    const seen = `[...document.querySelectorAll('[data-slot=sidebar] [data-act=open]')].map(e => e.dataset.id + '|' + e.innerText.replace(/\\s+/g, ' ')).join('\\n')`, has = words => waitFor(`(${seen}).includes(${JSON.stringify(words)})`)
    const thread = (id, title, more = {}) => ({kind:'thread.updated', thread:{id, projectId:'proj-alpha', title, providerInstanceId:'claudeAgent', runtimeMode:'auto-accept-edits', interactionMode:'default', branch:'main', worktreePath:null, status:'completed', createdAt:at, updatedAt:at, lastVisitedAt:at, archivedAt:null, settledAt:null, ...more}})
    // A page of its own for each case: the wait before dialling again doubles with every drop.
    const load = async () => { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await has('Highlight and cite') }
    const same = async () => { await pause(300); const now = await cdp.eval(seen); await load(); await pause(300); const fresh = await cdp.eval(seen); return now === fresh || {now, fresh} }
    try {
      await post(baseUrl + '/e2e/crowd?n=6'); await list({})
      // Neither the first list nor what was missed may wait for the late part of the program (tools/start.txt), which is held back until both are there.
      await post(baseUrl + '/e2e/rest?is=hold'); await load()
      if (!await has('Crowd thread 5')) return {ok:false, reason:'No list without the late part'}
      await list({changes:[thread('e2e-crowd-0', 'Renamed while away'), {kind:'thread.removed', threadId:'e2e-crowd-1'}, thread('e2e-crowd-2', 'Crowd thread 2', {settledAt:at, settledOverride:'settled'}), {kind:'project.updated', project:{id:'proj-gamma', title:'gamma', workspaceRoot:'/tmp/e2e/gamma', createdAt:at, updatedAt:at, isScratch:false}},
        thread('e2e-crowd-3', 'Crowd thread 3', {projectId:'proj-gamma'}), thread('e2e-new', 'Made while away'), {kind:'project.updated', project:{id:'proj-alpha', title:'alpha two', workspaceRoot:'/tmp/e2e/one', createdAt:at, updatedAt:at, isScratch:false}}, {kind:'project.removed', projectId:'proj-beta'}]})
      await drop(); got.told = await has('Made while away'); await post(baseUrl + '/e2e/rest')
      const ask = (await asks()).at(-1); got.from = ask.afterSequence === 7 && ask.eventLogId === 'log-1' && ask.requestCompletionMarker === true
      await cdp.screenshot('missed-list'); got.same = await same()
      // The connection goes again in the middle of what was missed: the rest comes on the next one.
      await list({as:'torn', changes:[thread('e2e-crowd-4', 'First of two'), thread('e2e-crowd-5', 'Second of two')]})
      await drop(2); got.torn = await has('First of two') && await has('Second of two'); got.rest = (await asks()).at(-1).afterSequence === 16
      // A server that does not know the number is asked once more, for everything. One that ignores it sends everything by itself.
      for (const as of ['refuse', 'old']) {
        await load(); await list({as, changes:[thread('e2e-new', 'Told by ' + as)]}); const before = (await asks()).length
        await drop(); const told = await has('Told by ' + as); await pause(500); const all = (await asks()).slice(before)
        got[as] = told && all.length === (as === 'old' ? 1 : 2) && all.filter(a => a.afterSequence === undefined).length === (as === 'old' ? 0 : 1)
      }
      // Another run of the server has another log.
      await load(); await list({as:'', run:'log-2', changes:[thread('e2e-new', 'Told by the next one')]}); await drop(); got.anew = await has('Told by the next one')
      await drop(); got.on = (await asks()).at(-1).eventLogId === 'log-2'
      got.last = await same(); got.errors = await cdp.eval('window.bloodCodeErrors.length') === 0
      return {ok:Object.values(got).every(v => v === true), ...got}
    } finally { await post(baseUrl + '/e2e/rest'); await list(null); await post(baseUrl + '/e2e/crowd?n=0') }
  },

  // A clock that stood still for a minute, as in a tab nobody looks at, is no reason to connect again: the line is asked first, and one that died meanwhile
  // is given up in seconds. After a sleep there is a new connection at once.
  async quietLine(cdp, baseUrl) {
    const {waitFor} = controls(cdp), got = {}
    const asks = async () => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.subscribeShell').length
    const sleep = ms => cdp.eval(`window.slept ??= (now => { Date.now = () => now() + slept; return 0 })(Date.now), slept += ${ms}, 0`)
    const back = async (ms, most) => { await cdp.eval('window.back = 0'); await post(baseUrl + '/e2e/deaf'); await sleep(ms); const from = await cdp.eval('performance.now()'); return await waitFor('back > 0') && Math.round(await cdp.eval('back') - from) < most }
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
    if (!await waitFor("!!document.querySelector('[data-slot=sidebar] [data-act=open]')")) return {ok:false, reason:'No list'}
    await pause(1500); const before = await asks()
    for (let i = 0; i < 3; i++) { await sleep(60000); await pause(1500) }
    await pause(3500); got.kept = await asks() === before
    await cdp.eval("bloodCode.event = (e => (...a) => { if (a[0] === 'conn-up') back = performance.now(); return e.apply(bloodCode, a) })(bloodCode.event), 0")
    got.minute = await back(60000, 8000); await pause(1500); got.sleep = await back(3600000, 3000)
    return {ok:Object.values(got).every(v => v === true), ...got}
  },

  // A list that takes most of a minute to arrive comes on the line it was asked on. On a slow line nothing else is heard until all of it is there, not even the answer to a Ping.
  async slowLine(cdp, baseUrl) {
    const {waitFor} = controls(cdp), got = {}
    const asks = async () => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.subscribeShell').length
    const later = ms => cdp.eval(`window.slept ??= (now => { Date.now = () => now() + slept; return 0 })(Date.now), slept += ${ms}, 0`)
    try {
      await post(baseUrl + '/e2e/hold?is=1'); const before = await asks()
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      for (let i = 0; i < 50 && await asks() === before; i++) await pause(100)
      // In steps of less than a clock that stood still.
      for (let i = 0; i < 5; i++) { await pause(1100); await later(9000) }
      got.waits = await cdp.eval("!document.querySelector('[data-slot=sidebar] [data-act=open]') && !document.body.innerText.includes('reconnecting')")
      await post(baseUrl + '/e2e/hold'); got.list = await waitFor("!!document.querySelector('[data-slot=sidebar] [data-act=open]')")
      got.once = await asks() === before + 1; got.errors = await cdp.eval('window.bloodCodeErrors.length') === 0
      return {ok:Object.values(got).every(v => v === true), ...got}
    } finally { await post(baseUrl + '/e2e/hold') }
  },

  // What was typed is still there after the connection dropped, after a reply from the page of all agents, and after a reload.
  async lostWork(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp)
    const said = words => `document.querySelector('[data-input=draft]')?.pen?.said() === ${JSON.stringify(words)}`
    const sent = async tag => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === tag)
    const drop = async () => { await cdp.eval("window.dropped = 0, bloodCode.event = (e => (...a) => { if (a[0] === 'conn-lost') dropped = 1; if (a[0] === 'conn-up' && dropped) dropped = 2; return e.apply(bloodCode, a) })(bloodCode.event)"); await post(baseUrl + '/e2e/drop'); return waitFor('dropped === 2') }
    const write = async text => { await click('[data-input=draft]'); await cdp.send('Input.insertText', {text}) }
    const thread = baseUrl + '/env-e2e-local/e2e-thread-main', got = {}
    try {
      await cdp.goto(thread)
      if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'Missing composer'}
      await click('[data-act=new][aria-label^="New thread in"]')
      if (!await waitFor(`!location.pathname.includes('e2e-thread-main') && !!document.querySelector('[data-input=draft]')?.pen`)) return {ok:false, reason:'No new thread'}
      // The first message of a thread goes out, and the connection drops before the answer.
      await post(baseUrl + '/e2e/mute?tags=orchestration.launchThread'); await write('Fold a boat'); await pause(150)
      const before = (await sent('orchestration.launchThread')).length
      await press('Enter'); await pause(200)
      if ((await sent('orchestration.launchThread')).length !== before + 1) return {ok:false, reason:'Not sent'}
      got.again = await drop(); got.back = await waitFor(said('Fold a boat')); got.told = await waitFor("document.body.innerText.includes('The connection was lost.')"); await cdp.screenshot('lost-work')
      got.once = (await sent('orchestration.launchThread')).length === before + 1
      await post(baseUrl + '/e2e/mute'); await click('[data-input=draft]'); await press('Enter'); await pause(200)
      const calls = await sent('orchestration.launchThread')
      got.sends = calls.length === before + 2 && calls.at(-1).payload.initialMessage?.text === 'Fold a boat'
      // A tab that is reloaded before the connection is back still has the words.
      await cdp.goto(thread); if (!await waitFor("!!document.querySelector('[data-act=new][aria-label^=\"New thread in\"]')")) return {ok:false, reason:'No sidebar', got}
      await click('[data-act=new][aria-label^="New thread in"]')
      if (!await waitFor(`!location.pathname.includes('e2e-thread-main') && !!document.querySelector('[data-input=draft]')?.pen`)) return {ok:false, reason:'No other new thread', got}
      await post(baseUrl + '/e2e/mute?tags=orchestration.launchThread'); await write('Fold a crane'); await pause(150); await press('Enter'); await pause(300)
      got.gone = await cdp.eval(said(''))
      await cdp.eval("window.WebSocket = class { constructor(url) { this.url = url; this.readyState = 0 } send() {} close() {} }, 0"); await post(baseUrl + '/e2e/drop')
      got.held = await waitFor("(localStorage.getItem('blood:unsent') ?? '').includes('Fold a crane')")
      await post(baseUrl + '/e2e/mute'); await cdp.goto(baseUrl); got.reloaded = await waitFor(said('Fold a crane'))
      // A reply to an agent leaves the drafts of the threads alone.
      await post(baseUrl + '/e2e/activity?view=working'); await cdp.goto(thread)
      if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'Missing composer', got}
      await write('a long unsent thought')
      got.kept = await waitFor("(localStorage.getItem('blood:unsent') ?? '').includes('a long unsent thought')")
      // An earlier suite may have left a draft there, so this is what the box holds and not only what was typed now.
      const words = await cdp.eval("document.querySelector('[data-input=draft]').pen.said()")
      await cdp.eval("void bloodCode.event('fleet-toggle')")
      if (!await waitFor("!!document.querySelector('[data-act=fleet-reply]')?.offsetWidth")) return {ok:false, reason:'No agent to reply to', got}
      await click('[data-act=fleet-reply]')
      if (!await waitFor("document.activeElement?.matches('[data-fleet-say]')")) return {ok:false, reason:'No reply field', got}
      const told = (await sent('orchestration.dispatchCommand')).length
      await cdp.send('Input.insertText', {text:'go on'}); await press('Enter'); await pause(500)
      got.replied = (await sent('orchestration.dispatchCommand')).slice(told).some(r => r.payload.text === 'go on')
      // One whose connection drops before the answer is back in its field, and goes out again only when the reader sends it.
      const replies = async words => (await sent('orchestration.dispatchCommand')).filter(r => r.payload.text === words).length, field = "document.querySelector('[data-fleet-say]')"
      await post(baseUrl + '/e2e/mute?tags=orchestration.dispatchCommand'); await click('[data-act=fleet-reply]')
      if (!await waitFor("document.activeElement?.matches('[data-fleet-say]')")) return {ok:false, reason:'No second reply field', got}
      await cdp.send('Input.insertText', {text:'and fold it twice'}); await press('Enter'); await pause(300)
      got.away = await replies('and fold it twice') === 1 && await cdp.eval(`!${field}`)
      await drop(); got.returned = await waitFor(`${field}?.value === 'and fold it twice' && document.querySelector('.f-wrong')?.innerText === 'The connection was lost.'`); await cdp.screenshot('lost-work-reply')
      got.unsent = await replies('and fold it twice') === 1
      await post(baseUrl + '/e2e/mute')
      if (got.returned) { await click('[data-fleet-say]'); await press('Enter'); await pause(300); got.resent = await replies('and fold it twice') === 2 }
      // One that comes back while the next is typed stands above it, and the cursor stays where it was.
      await post(baseUrl + '/e2e/mute?tags=orchestration.dispatchCommand'); await click('[data-act=fleet-reply]'); if (!await waitFor("document.activeElement?.matches('[data-fleet-say]')")) return {ok:false, reason:'No third reply field', got}
      await cdp.send('Input.insertText', {text:'first one'}); await press('Enter'); await pause(300); await click('[data-act=fleet-reply]'); if (!await waitFor("document.activeElement?.matches('[data-fleet-say]')")) return {ok:false, reason:'No fourth reply field', got}
      await cdp.send('Input.insertText', {text:'and that'}); await cdp.eval(`${field}.setSelectionRange(3, 3)`); await drop()
      got.above = await waitFor(`${field}?.value === 'first one\\n\\nand that'`); got.caret = await cdp.eval(`document.activeElement === ${field} && ${field}.selectionStart === 14`); await cdp.screenshot('lost-work-above'); await post(baseUrl + '/e2e/mute')
      await cdp.goto(thread); got.stays = words.includes('a long unsent thought') && await waitFor(said(words)); if (!got.stays) got.reason = 'The box held ' + JSON.stringify(words) + ', then ' + JSON.stringify(await cdp.eval("document.querySelector('[data-input=draft]')?.pen?.said()"))
      // After a reload the message box has the cursor, not the side chat beside it. The page does not remember who typed last.
      await cdp.eval(`void bloodCode.event('panel-tab', 'chat:' + ${JSON.stringify(THREAD_SUB)}, '')`)
      const beside = "!!document.querySelector('[data-side-chat-pane] iframe')?.contentDocument?.querySelector('[data-input=draft]')?.pen"
      if (!await waitFor(beside)) return {ok:false, reason:'No side chat', got}
      await pause(300); await click('[data-input=draft]'); await pause(100); await cdp.goto(thread)
      if (!await waitFor(beside)) return {ok:false, reason:'No side chat after a reload', got}
      await pause(600); got.cursor = await cdp.eval("!!document.activeElement?.matches('[data-input=draft]')")
      await cdp.screenshot('lost-work-beside')
      return {ok:!got.reason && Object.values(got).every(Boolean), ...got}
    } finally {
      await post(baseUrl + '/e2e/mute'); await post(baseUrl + '/e2e/activity?view=')
      await cdp.eval("['blood:unsent', 'blood:replies', 'blood:panel'].forEach(k => localStorage.removeItem(k))").catch(() => {})
    }
  },

  // What is written for one machine stays with it, and a socket that is let go by the page itself is a lost one.
  async lostSeat(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp), got = {}, two = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second'])
    const said = words => `document.querySelector('[data-input=draft]')?.pen?.said() === ${JSON.stringify(words)}`, on = id => `localStorage.getItem('blood:machine') === '${id}'`, shows = text => `document.body.innerText.includes(${JSON.stringify(text)})`
    const write = async text => { await click('[data-input=draft]'); await cdp.send('Input.insertText', {text}); await waitFor(said(text)) }
    const starts = async url => (await (await fetch(url + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.launchThread').length
    const thread = baseUrl + '/env-e2e-local/e2e-thread-main', main = '[data-slot=sidebar] [data-act=open][data-id=e2e-thread-main]', row = '[data-act=menu-unsent-open]'
    const fresh = async () => { await click('[data-act=new][aria-label^="New thread in"]'); return waitFor(`!location.pathname.includes('e2e-thread-main') && !!document.querySelector('[data-input=draft]')?.pen`) }
    try {
      await cdp.goto(baseUrl)
      await cdp.eval(`localStorage.setItem('blood:pairs', ${JSON.stringify(JSON.stringify([{id:'env-e2e-two', label:'Second', http:two.url, until:Date.now() + 1e9, token:'e2e'}]))})`)
      await cdp.goto(thread)
      if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen") || !await fresh()) return {ok:false, reason:'No new thread'}
      // Let go as after sleep: the message that was on its way is back, once, on one new socket.
      const before = await starts(baseUrl), sockets = async () => (await (await fetch(baseUrl + '/e2e/health')).json()).sockets
      await post(baseUrl + '/e2e/mute?tags=orchestration.launchThread'); await write('Fold a boat'); await press('Enter'); await pause(300)
      got.sent = await starts(baseUrl) === before + 1
      await cdp.eval("window.heard = [], bloodCode.event = (e => (...a) => { if (/^conn-(lost|up)$/.test(a[0]) && a[1] === 'env-e2e-local') heard.push(a[0]); return e.apply(bloodCode, a) })(bloodCode.event)")
      await cdp.eval("import(performance.getEntriesByType('resource').find(r => r.name.includes('/main.js')).name).then(m => m.extra.afresh())")
      got.back = await waitFor(said('Fold a boat')) && await waitFor(shows('The connection was lost.')); await pause(1200)
      got.heard = String(await cdp.eval('heard.join()')) === 'conn-lost,conn-up'; got.sockets = await sockets() === 1; got.once = await starts(baseUrl) === before + 1
      await post(baseUrl + '/e2e/mute'); await cdp.screenshot('lost-seat-afresh')
      if (!got.back) return {ok:false, reason:'The message did not come back', ...got, box:await cdp.eval("document.querySelector('[data-input=draft]')?.pen?.said()"), heardAll:await cdp.eval('heard.join()')}
      // The page goes to the other machine and is left there; its draft opens there again.
      // Its projects have no known repository, so no button offers the way there: this is what a row of "Run on" sends.
      for (let i = 0; i < 40 && !(await (await fetch(two.url + '/e2e/health')).json()).sockets; i++) await pause(100)
      await pause(500); await cdp.eval("void bloodCode.event('menus-run-on', 'env-e2e-two', '')")
      got.moved = await waitFor(`${on('env-e2e-two')} && ${said('Fold a boat')}`)
      await click(main); got.left = await waitFor(`${on('env-e2e-local')} && location.pathname.includes('e2e-thread-main') && !!document.querySelector('${row}')`)
      await waitFor(`${said('')}`); await pause(1500)
      await click(row); got.opens = await waitFor(`${on('env-e2e-two')} && ${said('Fold a boat')}`); await cdp.screenshot('lost-seat-draft')
      const there = await starts(two.url), here = await starts(baseUrl)
      await pause(1500); await click('[data-input=draft]'); await press('Enter'); await pause(500)
      got.goes = await starts(two.url) === there + 1 && await starts(baseUrl) === here
      // Written on the first machine and loaded again on the other, whose list is there before what was kept is read: that one can send at once, and the draft waits for its own.
      const last = async url => (await (await fetch(url + '/e2e/log')).json()).rpcLog.filter(r => r.tag === 'orchestration.launchThread').at(-1)?.payload
      await click(main); await waitFor(on('env-e2e-local')); await pause(500)
      if (!await fresh()) return {ok:false, reason:'No new thread to load again', ...got}
      await write('Fold a lamp'); await pause(500)
      await cdp.eval("localStorage.setItem('blood:machine', 'env-e2e-two')")
      const {identifier} = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {source:`{ const get = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { if (k === 'blood:unsent') window.listFirst = !!window.listSeen; return get.call(this, k) }
        const Old = WebSocket; window.WebSocket = class extends Old { constructor(...a) { super(...a); this.addEventListener('message', e => { if (String(e.data).includes('proj-second')) setTimeout(() => { window.listSeen = true }, 200) }) } } }`})
      cdp.late = 2500; await cdp.send('Fetch.enable', {patterns:[{urlPattern:'*/menus_keep.js*'}]})
      await cdp.goto(baseUrl)
      got.waits = await waitFor(`${on('env-e2e-two')} && !!document.querySelector('${row}')?.innerText.includes('Fold a lamp') && ${said('')}`)
      got.late = !!await cdp.eval('window.listFirst'); await cdp.screenshot('lost-seat-reload')
      await cdp.send('Fetch.disable'); delete cdp.late; await cdp.send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
      const two1 = await starts(two.url), one1 = await starts(baseUrl)
      await write('Paint a gull'); await press('Enter'); await pause(500)
      got.atOnce = await starts(two.url) === two1 + 1 && await starts(baseUrl) === one1 && (await last(two.url)).projectId === 'proj-second'
      await pause(1500); await click(row); got.home = await waitFor(`${on('env-e2e-local')} && ${said('Fold a lamp')}`); await pause(1500)
      await click('[data-input=draft]'); await press('Enter'); await pause(500)
      const own = await last(baseUrl)
      got.itsOwn = await starts(baseUrl) === one1 + 1 && own.initialMessage?.text === 'Fold a lamp' && own.projectId !== 'proj-second'
      // With that machine away it stays in the list, and the reader is told.
      if (!await fresh()) return {ok:false, reason:'No other new thread', got}
      await pause(1000); await cdp.eval("void bloodCode.event('menus-run-on', 'env-e2e-two', '')"); await waitFor(on('env-e2e-two'))
      // The list of the machine it left comes once more, without what was started there. A press just before that is drawn hits a row that moves away.
      await write('Fold a crane'); got.gone = await waitFor(`!document.querySelector('[data-r=list]').innerText.includes('Fold a lamp')`); await click(main); await waitFor(`${on('env-e2e-local')} && !!document.querySelector('${row}')`); await pause(1500)
      two.proc.kill('SIGTERM'); await pause(500); await click(row)
      got.away = await waitFor(shows('Could not open draft')) && await waitFor(shows('Second is not connected.')) && await cdp.eval(`${on('env-e2e-local')} && location.pathname.includes('e2e-thread-main') && !!document.querySelector('${row}')`); await cdp.screenshot('lost-seat-away')
      return {ok:Object.values(got).every(Boolean), ...got}
    } finally {
      try { two.proc.kill('SIGTERM'); two.proc.stderr.destroy(); two.proc.stdout.destroy() } catch { }
      await post(baseUrl + '/e2e/mute')
      await cdp.eval("['blood:unsent', 'blood:pairs', 'blood:machine'].forEach(k => localStorage.removeItem(k))").catch(() => {})
    }
  },

  // Permissions and right-click menus from the keyboard and the pointer, with the focus where Base UI puts it.
  async menuKeys(cdp, baseUrl) {
    const {click, waitFor, press, move, failing} = controls(cdp)
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
    if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'Missing composer'}
    await click('[data-act=new][aria-label^="New thread in"]')
    if (!await waitFor(`!location.pathname.includes('e2e-thread-main')`)) return {ok:false, reason:'No new thread'}
    const button = '[data-act=menu-access]', on = 'document.activeElement', menu = `document.querySelector('[data-r=layer] [role=menu]')`, lit = `document.querySelectorAll('[data-r=layer] [data-highlighted]')`
    const label = said => `document.querySelector('${button}')?.ariaLabel === 'Permissions: ${said}'`
    if (!await waitFor(`!!document.querySelector('${button}')?.offsetWidth`)) return {ok:false, reason:'No permissions button'}
    await click(button)
    const pointer = await failing([['pointer: focus on the menu', `!!${menu} && ${on} === ${menu}`], ['pointer: nothing lit', `${lit}.length === 0`]])
    if (pointer) return {ok:false, reason:pointer}
    // The pointer lights its row, and rests where the menu will open again.
    await move('[data-r=layer] [data-hover=full-access]')
    if (!await waitFor(`${on}.dataset.hover === 'full-access' && ${on}.hasAttribute('data-highlighted')`)) return {ok:false, reason:'pointer: focus on the row under it'}
    await click('[data-r=layer] [data-hover=full-access]')
    const picked = await failing([['picked by pointer', label('Full access')], ['closed', `!${menu}`]])
    if (picked) return {ok:false, reason:picked}
    await cdp.eval(`document.querySelector('${button}').focus()`)
    await press('Enter')
    const opened = await failing([['name of the menu', `${menu}?.ariaLabel === 'Permissions: Full access'`], ['first row has the focus', `${on}.role === 'menuitemradio' && ${on}.ariaLabel === 'Supervised' && ${on}.hasAttribute('data-highlighted')`]])
    if (opened) return {ok:false, reason:opened, on:await cdp.eval(`${on}.outerHTML.slice(0, 200)`)}
    await cdp.screenshot('menu-keys')
    await press('ArrowDown')
    if (!await waitFor(`${on}.ariaLabel === 'Auto-accept edits' && ${lit}.length === 1`)) return {ok:false, reason:'Focus did not follow'}
    await press('Enter')
    const second = await failing([['Enter, ArrowDown, Enter picks Auto-accept edits', label('Auto-accept edits')], ['closed after the pick', `!${menu}`]])
    if (second) return {ok:false, reason:second, said:await cdp.eval(`document.querySelector('${button}').ariaLabel`)}
    // A pointer that picked a row and has not moved since leaves the light to the keys. Moved, it lights the row it is on.
    const auto = '[data-r=layer] [data-hover=auto-accept-edits]'
    await click(button)
    if (!await waitFor(`!!document.querySelector('${auto}')`)) return {ok:false, reason:'No Auto-accept edits row'}
    await click(auto)
    await waitFor(`!${menu}`)
    await cdp.eval(`document.querySelector('${button}').focus()`)
    await press('Enter')
    await pause(200)
    const rest = await failing([['resting pointer: first row lit', `${on}.ariaLabel === 'Supervised' && ${lit}.length === 1`]])
    if (rest) return {ok:false, reason:rest, on:await cdp.eval(`${on}.outerHTML.slice(0, 200)`)}
    await move(auto, 6)
    if (!await waitFor(`${on}.ariaLabel === 'Auto-accept edits' && ${lit}.length === 1`)) return {ok:false, reason:'A moved pointer does not light its row'}
    await press('Escape')
    await waitFor(`!${menu}`)
    // Escape gives the focus back to the button; the arrow keys open it at either end; Space picks.
    await cdp.eval(`document.querySelector('${button}').focus()`)
    await press('ArrowUp')
    if (!await waitFor(`${on}.ariaLabel === 'Full access'`)) return {ok:false, reason:'ArrowUp does not open at the last'}
    await press('Escape')
    const back = await failing([['Escape closes', `!${menu}`], ['Escape returns the focus', `${on} === document.querySelector('${button}')`]])
    if (back) return {ok:false, reason:back, on:await cdp.eval(`${on}.outerHTML.slice(0, 200)`)}
    await press('ArrowDown')
    await press(' ')
    if (!await waitFor(`${label('Supervised')} && !${menu}`)) return {ok:false, reason:'Space does not pick'}
    // The shortcut opens it on what is set.
    await click(button)
    await press('ArrowDown')
    if (!await waitFor(`${on}.ariaLabel === 'Supervised'`)) return {ok:false, reason:'ArrowDown after a click does not start at the first'}
    await click(button)
    // A right click: a name, the focus inside, along with the rows, into the menu beside it, and back.
    const thread = '[data-slot=sidebar] [data-act=open][data-id=e2e-thread-main]'
    await pause(550)
    await cdp.eval(`document.querySelector('[data-input=draft]').focus()`)
    const {x, y} = await cdp.eval(`(() => { const r = document.querySelector('${thread}').getBoundingClientRect(); return {x:r.x + 60, y:r.y + r.height / 2} })()`)
    for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', {type, x, y, button:'right', buttons:type === 'mousePressed' ? 2 : 0, clickCount:1})
    const right = await failing([['right click: name', `${menu}?.ariaLabel === 'Context menu'`], ['right click: focus inside', `${on} === ${menu}`]])
    if (right) return {ok:false, reason:right, on:await cdp.eval(`${on}.outerHTML.slice(0, 200)`)}
    await press('ArrowDown')
    const walked = await failing([['right click: focus on the lit row', `${on}.role === 'menuitem' && ${on} === ${lit}[0] && ${lit}.length === 1`]])
    if (walked) return {ok:false, reason:walked}
    await cdp.screenshot('context-menu-keys')
    for (let i = 0; i < 20 && !await cdp.eval(`${on}.ariaHasPopup === 'menu'`); i++) await press('ArrowDown')
    const parent = await cdp.eval(`${on}.ariaHasPopup === 'menu' ? ${on}.ariaLabel : ''`)
    if (parent) {
      await press('ArrowRight')
      const beside = await failing([['menu beside: name and focus', `${on}.closest('[role=menu]')?.ariaLabel === ${JSON.stringify(parent)}`]])
      if (beside) return {ok:false, reason:beside, parent}
      await press('Escape')
      if (!await waitFor(`document.querySelectorAll('[data-r=layer] [role=menu]').length === 1 && ${on}.closest('[role=menu]') === ${menu}`)) return {ok:false, reason:'Escape in the menu beside'}
    }
    await press('Escape')
    const closed = await failing([['right click: closed', `!${menu}`], ['right click: focus out of the menu', `${on} !== document.body`]])
    return {ok:!closed, reason:closed, parent, after:await cdp.eval(`${on}.dataset.act ?? ${on}.dataset.input ?? ${on}.localName`)}
  },

  // A failed turn floats over the conversation until it is put away; a new one comes back.
  async errorBanner(cdp, baseUrl) {
    const {click, waitFor, failing} = controls(cdp)
    const lane = `document.querySelector('[data-r=alert] [role=alert]')`, main = baseUrl + '/env-e2e-local/e2e-thread-main'
    const busy = {run:'run-f1', class:'provider_error', message:JSON.stringify({error:{message:'Overloaded <now>', type:'busy'}})}
    try {
      await post(baseUrl + '/e2e/fault', busy)
      await cdp.goto(main)
      const shown = await failing([['shown', `${lane}?.dataset.variant === 'error'`], ['words inside the JSON', `${lane}.textContent.includes('Overloaded <now>') && !${lane}.textContent.includes('busy')`], ['button', `!!${lane}.querySelector('[aria-label="Dismiss error"]')?.offsetWidth`]])
      if (shown) return {ok:false, reason:shown}
      const floats = await cdp.eval(`(() => { const a = ${lane}.getBoundingClientRect(), t = document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2); return !!t.closest('[role=alert]') && getComputedStyle(document.querySelector('[data-r=alert]')).position === 'absolute' && document.querySelectorAll('[role=alert]').length === 1 })()`)
      await cdp.screenshot('error-banner')
      await click('[data-r=alert] [aria-label="Dismiss error"]')
      if (!await waitFor(`!${lane}`)) return {ok:false, reason:'Not put away'}
      // Another thread and back: it stays away. The same words from another turn are new.
      await cdp.eval(`bloodCode.event('open', ${JSON.stringify(THREAD_SUB)}, '')`)
      await pause(300)
      await cdp.eval(`bloodCode.event('open', 'e2e-thread-main', '')`)
      await waitFor(`!!document.querySelector('[data-r=rows]')?.textContent.includes('Overloaded')`)
      await pause(300)
      if (await cdp.eval(`!!${lane}`)) return {ok:false, reason:'Came back by itself'}
      await post(baseUrl + '/e2e/fault', {...busy, run:'run-f2'})
      if (!await waitFor(`${lane}?.textContent.includes('Overloaded')`)) return {ok:false, reason:'A new failure is not shown'}
      await post(baseUrl + '/e2e/fault', {run:'run-f3', class:'usage_limit', message:'Out of turns'})
      const limit = await failing([['limit warns', `${lane}?.dataset.variant === 'warning' && ${lane}.textContent.includes('Out of turns')`]])
      await cdp.screenshot('error-banner-limit')
      return {ok:floats && !limit, floats, reason:limit}
    } finally { await post(baseUrl + '/e2e/fault', null) }
  },

  // The drop stands on the page before the program has loaded, and is gone once Blood has drawn. From the first frame on, what covers the page has
  // the colour the page ends with, whatever the reader chose and whatever the system has. The script after the drop comes late here.
  async bootDrop(cdp, baseUrl) {
    const {waitFor} = controls(cdp), url = baseUrl + '/env-e2e-local/e2e-thread-main', seen = []
    const meadow = JSON.stringify([{id:'meadow', label:'Meadow', appearance:'light', colors:{chrome:'#e4f0e2', canvas:'#f4faf3'}}])
    const cases = [['nothing chosen', 'light', {}], ['light in a dark system', 'dark', {'t3code:theme-appearance-mode':'light'}], ['dark in a light system', 'light', {'t3code:theme-appearance-mode':'dark'}],
      ['light Blood Mode', 'dark', {'t3code:theme-appearance-mode':'light', 'blood:palette':'"red"'}], ['light T3 Code look', 'dark', {'blood:look':'t3', 't3code:theme':'light'}],
      ['a theme that is only light', 'dark', {'blood:look':'t3', 't3code:theme':'meadow', 't3code:theme-appearance-mode':'dark', 't3code:themes:v1':meadow}],
      ['Blood Mode over the T3 Code look', 'light', {'blood:look':'t3', 'blood:palette':'"mode"', 't3code:theme':'grove'}], ['light, and follows a dark system', 'dark', {'t3code:theme':'light', 't3code:theme-follow-system':'true'}]]
    const keys = [...new Set(cases.flatMap(c => Object.keys(c[2]))), 'blood:boot-paper'], clear = `for (const k of ${JSON.stringify(keys)}) localStorage.removeItem(k); sessionStorage.removeItem('blood:boot-ghost:v1')`
    // The first frame that counts is the first with the drop, or with the app in its place: on a busy machine one comes before the page is read that far.
    // Chrome lets go of the system it plays a moment before a page is left. The page would follow, and keep its colour for a system nobody has.
    const {identifier} = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {source:`{ MediaQueryList.prototype.addEventListener = () => {}; const drop = () => document.getElementById('boot-shell'); let n = 0; window.__boot = {colours:[]}
      const look = () => { const d = drop(), top = d ?? document.body, app = document.getElementById('root')?.firstElementChild; n++; if (!('there' in __boot) && (d || app)) Object.assign(__boot, {there:!!d?.querySelector('svg')?.getBoundingClientRect().width, early:!app, dark:document.documentElement.classList.contains('dark')})
        if (top) { const c = getComputedStyle(top).backgroundColor; if (__boot.colours.at(-1) !== c) __boot.colours.push(c) } if (n < 600) requestAnimationFrame(look) }; requestAnimationFrame(look) }`})
    try {
      await cdp.send('Fetch.enable', {patterns:[{urlPattern:'*/boot_ghost.js*'}]})
      for (const [name, scheme, chosen] of cases) {
        await cdp.send('Emulation.setEmulatedMedia', {features:[{name:'prefers-color-scheme', value:scheme}]})
        // Gone before the page that writes on leaving is left, and set by the next one before anything else runs.
        const set = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {source:`if (parent === window) { ${clear}; for (const [k, v] of Object.entries(${JSON.stringify(chosen)})) localStorage.setItem(k, v) }`})
        await cdp.goto(url); await cdp.send('Page.removeScriptToEvaluateOnNewDocument', set)
        for (const again of [false, true]) {
          if (again) await cdp.goto(url)
          await waitFor(`!!document.querySelector('[data-slot=sidebar-wrapper]') && !document.getElementById('boot-shell')`)
          const at = await cdp.eval(`({...window.__boot, left:!!document.getElementById('boot-shell'), night:document.documentElement.classList.contains('dark'), page:getComputedStyle(document.body).backgroundColor})`)
          // The first time, the colour of a palette or a theme of one's own is not known yet, only whether it is dark. Of the theme not even that.
          const right = at.colours.length === 1 && at.colours[0] === at.page
          seen.push({name, again, ok:at.there && at.early && !at.left && (right || !again && (/Mode/.test(name) && at.dark === at.night || /only/.test(name))), ...at})
        }
      }
      const pages = seen.filter(x => x.again).map(x => x.page), want = ['rgb(246, 246, 246)', 'rgb(246, 246, 246)', 'rgb(16, 16, 16)', 'rgb(253, 249, 248)', 'rgb(255, 255, 255)', 'oklch(0.942292 0.022533 141.233)', 'rgb(24, 16, 16)', 'rgb(246, 246, 246)']
      return {ok:seen.every(x => x.ok) && pages.join() === want.join(), pages, wrong:seen.filter(x => !x.ok)}
    } finally {
      await cdp.send('Fetch.disable'); await cdp.send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
      await cdp.send('Emulation.setEmulatedMedia', {features:[]}); await cdp.eval(clear).catch(() => {})
    }
  },

  // The picture of the sidebar that stands after a reload until the real list is there (shell/boot_ghost.js).
  async bootPicture(cdp, baseUrl) {
    const {waitFor, click} = controls(cdp), KEY = 'blood:boot-ghost:v1', said = 'a draft nobody else reads', apart = 'a thread not begun yet', rows = `!!document.querySelector('#root [data-r=list] [data-r^="side:"] li')`, out = {}, was = cdp.late, pause = ms => new Promise(r => setTimeout(r, ms))
    // What each frame shows.
    const {identifier} = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {source:`{ const seen = window.__seen = {frames:[], from:performance.now()}
      const look = () => { const g = document.getElementById('blood-boot-ghost'), bare = g && getComputedStyle(g).visibility === 'visible' && [...g.contentDocument.querySelectorAll('link')].some(l => !l.sheet); if (bare) seen.bare = (seen.bare ?? 0) + 1; if (g) seen.stood = getComputedStyle(g).visibility === 'visible'
        const now = (g ? 'picture' : '') + (${rows} ? ' rows' : '') + (document.getElementById('boot-shell') ? ' drop' : ''); if (seen.frames.at(-1)?.[1] !== now) seen.frames.push([Math.round(performance.now()), now]); requestAnimationFrame(look) }; requestAnimationFrame(look) }`})
    const reload = async (late = 0) => { cdp.late = late; if (late) await cdp.send('Fetch.enable', {patterns:[{urlPattern:'*/main.js*'}]}); await cdp.send('Page.reload'); await pause(late ? Math.min(late, 700) : 300) }
    const there = `!!document.getElementById('blood-boot-ghost')`, began = `(window.__seen?.frames ?? []).some(f => f[1].startsWith('picture'))`
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor(rows); await waitFor(`!!document.querySelector('[data-input=draft]')?.pen`)
      // One draft has a row of its own in the list, the other is of the open thread.
      await click('[data-act=new][aria-label^="New thread in"]'); await waitFor(`!location.pathname.includes('e2e-thread-main') && !!document.querySelector('[data-input=draft]')?.pen`); await click('[data-input=draft]'); await cdp.send('Input.insertText', {text:apart})
      await click('[data-slot=sidebar] [data-act=open][data-id=e2e-thread-main]'); out.drafts = await waitFor(`location.pathname.includes('e2e-thread-main') && document.querySelector('#root [data-r=list] [data-act=menu-unsent-open]')?.textContent.includes('${apart}')`)
      await cdp.eval(`document.querySelector('[data-input=draft]').pen.set(${JSON.stringify(said)})`); await waitFor(`!!sessionStorage.getItem('${KEY}')`)
      const words = await cdp.eval(`[...document.querySelectorAll('[data-r=rows] p')].map(e => e.textContent).filter(t => t.length > 12)`)
      // Before the program runs there is only the picture and the drop.
      await reload(2500); await waitFor(there)
      out.alone = await cdp.eval(`(() => { const g = document.getElementById('blood-boot-ghost'); if (!g) return null; const d = g.contentDocument.body, li = d.querySelector('li[class]'), r = li.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        return {rows:d.querySelectorAll('li').length, tall:r.height > 20, drop:!!document.getElementById('boot-shell'), quiet:g.inert && g.getAttribute('aria-hidden') === 'true' && hit !== g, program:!!document.getElementById('root').firstElementChild,
          names:d.querySelectorAll('[data-r],[data-k],[data-input],[data-act]:not([data-act=look]),[data-id],[data-menu],[aria-label],[title],a[href],input,textarea,script,iframe').length + [...d.querySelectorAll('*')].filter(e => e.id && !e.id.startsWith('boot-') || [...e.attributes].some(a => /^on/i.test(a.name))).length,
          kept:sessionStorage.getItem('${KEY}').length} })()`)
      const kept = String(await cdp.eval(`(document.getElementById('blood-boot-ghost')?.contentDocument?.body.textContent ?? '') + sessionStorage.getItem('${KEY}')`))
      out.told = [said, apart, ...words].filter(w => kept.includes(w))
      await waitFor(`${rows} && !${there} && !__seen.frames.at(-1)[1].includes('picture')`); const seen = await cdp.eval('__seen'); out.frames = seen.frames.map(f => f[1])
      // From the first frame with the picture there is always the picture or the real list.
      const from = out.frames.findIndex(f => f.startsWith('picture')); out.whole = from >= 0 && out.frames.slice(from).every(f => /picture|rows/.test(f)) && !out.frames.at(-1).includes('picture')
      await cdp.send('Fetch.disable'); await pause(300)
      // The desktop app keeps no file of a frontend, so the styles come late here, for the page and once more for the picture. Without them nobody sees it.
      cdp.late = 400; await cdp.send('Network.setCacheDisabled', {cacheDisabled:true}); await cdp.send('Fetch.enable', {patterns:[{urlPattern:'*.css*'}, {urlPattern:'*/blood-code*.wasm*'}]}); await post(baseUrl + '/e2e/mute?tags=orchestration.subscribeShell'); await cdp.send('Page.reload'); await pause(300)
      out.styled = await waitFor('!!window.__seen?.stood') && !await cdp.eval('__seen.bare ?? 0'); await post(baseUrl + '/e2e/mute'); await cdp.send('Fetch.disable'); await cdp.send('Network.setCacheDisabled', {cacheDisabled:false}); cdp.late = 0
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor(rows)
      // A server that takes the connection and says nothing: the picture fades and goes, and what it was made from stays for a better moment.
      await post(baseUrl + '/e2e/mute?tags=orchestration.subscribeShell'); await reload()
      out.fades = await waitFor(`${there} && +getComputedStyle(document.getElementById('blood-boot-ghost')).opacity < .6`); out.goes = await waitFor(`!${there}`); out.empty = !await cdp.eval(rows); await post(baseUrl + '/e2e/mute')
      // One that is gone: at once.
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor(rows)
      const dead = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {source:`window.WebSocket = class { constructor(url) { this.url = url; this.readyState = 0; setTimeout(() => this.onclose?.({}), 50) } send() {} close() {} }`})
      await reload(); await waitFor(`!!document.getElementById('root').firstElementChild && !${there} && !__seen.frames.at(-1)?.[1].startsWith('picture')`); out.dead = await cdp.eval(`({was:${began}, left:Math.round((__seen.frames.find(f => !f[1].startsWith('picture') && f[0] > (__seen.frames.find(x => x[1].startsWith('picture'))?.[0] ?? 1e9))?.[0] ?? 1e9) - __seen.from)})`)
      await cdp.send('Page.removeScriptToEvaluateOnNewDocument', dead)
      // Another look, another machine, or the machine taken away: no picture.
      out.none = {}
      for (const [name, change, back] of [['look', `localStorage['t3code:theme-appearance-mode'] = 'dark'`, `delete localStorage['t3code:theme-appearance-mode']`], ['machine', `localStorage['blood:machine'] = 'env-other'`, `delete localStorage['blood:machine']`]]) {
        await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor(rows)
        const {identifier:id} = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {source:change}); await reload(); await waitFor(rows); out.none[name] = await cdp.eval(began); await cdp.send('Page.removeScriptToEvaluateOnNewDocument', {identifier:id}); await cdp.eval(back)
      }
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor(rows); await cdp.eval(`(async () => { const m = await import(performance.getEntriesByType('resource').find(e => new URL(e.name).pathname.endsWith('/main.js')).name); setTimeout(() => m.extra.unpair(m.extra.hereNow())) })()`)
      await pause(400); await waitFor('!!window.__seen && !!window.bloodCode'); out.none.unpaired = await cdp.eval(began)
      const a = out.alone
      return {ok:!!a && a.rows > 0 && a.tall && a.drop && a.quiet && !a.program && a.names === 0 && a.kept < 150000 && words.length > 0 && out.drafts && !out.told.length && out.whole && out.styled && out.fades && out.goes && out.empty && out.dead.was && out.dead.left < 2000 && Object.values(out.none).every(x => x === false), words:words.length, ...out}
    } finally {
      cdp.late = was; await cdp.send('Fetch.disable').catch(() => {}); await cdp.send('Network.setCacheDisabled', {cacheDisabled:false}).catch(() => {}); await post(baseUrl + '/e2e/mute'); await cdp.send('Page.removeScriptToEvaluateOnNewDocument', {identifier}); await cdp.eval(`sessionStorage.removeItem('${KEY}'); document.querySelector('[data-input=draft]')?.pen?.set('')`).catch(() => {})
    }
  },

  async downloads(cdp, baseUrl) {
    const {waitFor} = controls(cdp), names = ['day1.md', 'paper.pdf', 'people.csv', 'a "b" <c> & d.md']
    await post(baseUrl + '/e2e/files', names)
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      await waitFor(`document.querySelectorAll('[data-act=talk-download]').length === 4`)
      const said = await cdp.eval(`[...document.querySelectorAll('[data-act=talk-download]')].map(e => e.getAttribute('aria-label'))`)
      await cdp.screenshot('downloads')
      return {ok:JSON.stringify(said) === JSON.stringify(names.map(n => 'Download ' + n)), said}
    } finally { await post(baseUrl + '/e2e/files', []) }
  },

  // Settings > Blood Code: reached with the mouse, says the version and the one that is out, and its switches are the settings of the other pages.
  async bloodSettings(cdp, baseUrl) {
    const {waitFor, click} = controls(cdp), page = '[data-r=set-page] ', store = k => `localStorage.getItem('${k}')`, missed = []
    const want = async (what, condition) => { if (!await waitFor(condition)) missed.push(what) }
    const list = {listings:[{slug:'decocereus/blood-code', install:{url:'https://example.test/v99.0.0/blood-code.tar.gz', builds:{}}, t3Versions:[]}]}
    const script = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {source:`{ const real = window.fetch; window.fetch = (url, how) => String(url).includes('t3extensions.com') ? Promise.resolve(Response.json(${JSON.stringify(list)})) : real(url, how) }`})
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      await click('[data-slot=sidebar] [data-act=page][data-id=settings]')
      await click('[data-act=page][data-id="settings/blood-code"]')
      await want('version', `document.querySelector('#blood-code-version')?.textContent.includes(document.querySelector('meta[name=version]').content)`)
      await want('the version that is out', `document.querySelector('#blood-code-version').textContent.includes('99.0.0 is available')`)
      await want('its place in the list', `document.querySelector('[data-id="settings/blood-code"]')?.getAttribute('aria-current') === 'page'`)
      await click(page + '#blood-code-theme [data-id^=dark]'); await want('Dark Blood', `${store('t3code:theme-appearance-mode')}?.includes('dark') && document.documentElement.classList.contains('dark')`)
      await pause(400); await cdp.screenshot('blood-settings-dark')
      await click('[data-pane-up]'); await want('note in the list', `document.querySelector('[data-id="settings/blood-code"] [data-pane-note]')?.textContent === '99.0.0 is available'`)
      await cdp.screenshot('blood-settings-list'); await click('[data-act=page][data-id="settings/blood-code"]')
      const harness = id => '[data-act=set-fleet-harness][data-id="' + id + '"]'
      await click(page + '#usage-harnesses [data-act=menu-set-harnesses]')
      await want('default harnesses', `JSON.stringify([...document.querySelectorAll('[data-act=set-fleet-harness][aria-checked=true]')].map(b => b.dataset.id)) === '["codex","claudeAgent","antigravity"]'`)
      await click(harness('antigravity'))
      await click(harness('opencode'))
      await want('collapsed usage saved', `JSON.stringify(JSON.parse(${store('blood:usage-harnesses')})) === '["codex","claudeAgent","opencode"]'`)
      await cdp.screenshot('blood-settings-harnesses')
      await controls(cdp).press('Escape')
      await click(page + '#usage-harnesses [data-act=set-reset]')
      await want('collapsed usage reset', `document.querySelector('#usage-harnesses')?.textContent.includes('Codex, Claude, Antigravity')`)
      await click(page + '#agent-ambience [role=switch]'); await want('ambience off', `${store('blood:agent-ambience-muted')} === 'true'`)
      await click(page + '#agent-ambience [role=switch]'); await want('ambience on', `${store('blood:agent-ambience-muted')} === 'false'`)
      await click(page + '#icons [data-slot=select-trigger]'); await click('[data-set-list] [data-id$="lucide"]'); await want('icons', `${store('blood:icons')}?.includes('lucide')`)
      await cdp.eval(`localStorage.setItem('blood:mode-seen', 'true')`)
      await click(page + '#blood-mode [role=switch]'); await want('no transformation', `${store('blood:mode-scare')}?.includes('off')`)
      await click(page + '#blood-mode-on [role=switch]'); await want('Blood Mode on', `${store('blood:palette')}?.includes('mode') && !!document.querySelector('#blood-mode-on [role=switch][data-checked]')`)
      await pause(400); await cdp.screenshot('blood-settings-mode')
      await click(page + '#blood-mode-on [role=switch]'); await want('Blood Mode off', `!${store('blood:palette')}?.includes('mode')`)
      await click(page + '#blood-code-theme [data-id^=light]'); await want('Light Blood', `${store('t3code:theme-appearance-mode')}?.includes('light')`)
      await pause(400); await cdp.screenshot('blood-settings-light')
      await cdp.eval(`document.querySelector('#typography').scrollIntoView()`); await pause(200); await cdp.screenshot('blood-settings-fonts')
      await click(page + '#blood-code-theme [data-id="settings/appearance"]'); await want('Appearance has the same icons', `document.querySelector('#theme') && document.querySelector('#icons')?.textContent.includes('Lucide')`)
      // In T3 Code's own look the page is there too, and one press brings Blood Code's back. Narrow, nothing is wider than the page.
      await cdp.eval(`localStorage.setItem('blood:look', 't3'); localStorage.setItem('t3code:theme', 'dark'); localStorage.setItem('t3code:theme-appearance-mode', 'dark'); localStorage.setItem('t3code:client-settings:v1', '{"appearanceContrast":170}')`)
      await cdp.send('Emulation.setDeviceMetricsOverride', {width:480, height:900, deviceScaleFactor:1, mobile:false})
      await cdp.goto(baseUrl + '/settings/blood-code'); await want('narrow', `(e => !!e && e.scrollWidth <= e.clientWidth)(document.querySelector('[data-settings-page-scroll]'))`); await pause(400); await cdp.screenshot('blood-settings-narrow')
      await cdp.send('Emulation.setDeviceMetricsOverride', {width:1440, height:900, deviceScaleFactor:1, mobile:false}); await pause(400); await cdp.screenshot('blood-settings-t3')
      await click(page + '#blood-code-theme [data-id^=dark]'); await want('back from the look of T3 Code', `${store('blood:look')} !== 't3'`)
      const errors = await cdp.eval('window.bloodCodeErrors')
      return {ok:!missed.length && !errors.length, missed, errors}
    } finally { await cdp.send('Emulation.setDeviceMetricsOverride', {width:1440, height:900, deviceScaleFactor:1, mobile:false}); await cdp.send('Page.removeScriptToEvaluateOnNewDocument', {identifier:script.identifier}); await cdp.eval('localStorage.clear()') }
  },

  // Settings as a dialog, wide and narrow: Tab stays inside, Escape gives the focus back.
  async settingsKeys(cdp, baseUrl) {
    const {waitFor, press, loaded} = controls(cdp)
    const pane = `document.querySelector('[data-set-pane]')`, opener = '[data-slot=sidebar] [data-act=page][data-id=settings]', out = []
    try {
      for (const [name, width, height, page] of [['wide', 1440, 900, 'settings/chat'], ['narrow list', 480, 800, 'settings'], ['narrow page', 480, 800, 'settings/chat']]) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor:1, mobile:false})
        await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
        if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'Missing composer', name}
        if (!await loaded('settings.js')) return {ok:false, reason:'settings.js did not load', name}
        const from = await cdp.eval(`(() => { const b = document.querySelector('${opener}'), e = b?.checkVisibility() && ${width} > 1000 ? b : document.querySelector('[data-input=draft]'); e.focus(); window.opener_ = e; return e.dataset.act ?? e.dataset.input })()`)
        if (from === 'page') await press('Enter'); else await cdp.eval(`bloodCode.event('page', 'settings', '')`)
        if (!await waitFor(`${pane}?.role === 'dialog' && ${pane}.ariaModal === 'true' && ${pane}.ariaLabel === 'Settings' && ${pane}.contains(document.activeElement)`)) return {ok:false, reason:'Not a dialog with the focus in it', name, from}
        if (page !== 'settings') { await cdp.eval(`bloodCode.event('page', '${page}', '')`); await pause(200) }
        const walk = async back => {
          const places = []
          for (let i = 0; i < 90; i++) { await press('Tab', back ? 8 : 0); const at = await cdp.eval(`(() => { const e = document.activeElement; if (!${pane}.contains(e) || e === ${pane}) return ''; window.stops ??= new Map(); if (!stops.has(e)) stops.set(e, stops.size + 1); return stops.get(e) })()`); if (!at) return {left:i}; if (places.includes(at) && at === places[0]) return {stops:places.length}; places.push(at) }
          return {stops:places.length, whole:false}
        }
        await cdp.eval('window.stops = undefined'); const ahead = await walk(false), back = await walk(true)
        if (ahead.left !== undefined || back.left !== undefined || ahead.stops < 2) return {ok:false, reason:'Tab left Settings', name, ahead, back}
        await cdp.screenshot('settings-' + name.replace(' ', '-'))
        await cdp.eval(`${pane}.focus()`)
        await press('Escape')
        if (!await waitFor(`!${pane}`)) return {ok:false, reason:'Escape does not close', name}
        const home = await waitFor('document.activeElement === opener_')
        out.push({name, from, ahead:ahead.stops, back:back.stops, home})
      }
      return {ok:out.every(o => o.home), out}
    } finally { await cdp.send('Emulation.setDeviceMetricsOverride', {width:1440, height:900, deviceScaleFactor:1, mobile:false}) }
  },

  // In a narrow window the sidebar is a sheet over the page. Its button, ⌘B, Escape, a press beside it and going somewhere close it, and the wide sidebar never hears of it.
  async mobileSidebar(cdp, baseUrl) {
    const {click:hit, waitFor, press, move, tap} = controls(cdp), bad = [], click = q => hit(q).catch(e => bad.push(String(e.message).split('\n')[0])), mod = await modKey(cdp)
    const size = (width, height = 844) => cdp.send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor:1, mobile:false})
    const SIDE = '#root [data-slot=sidebar]', OUTER = '[data-sidebar-control] [aria-label="Toggle main sidebar"]', INNER = SIDE + ' [aria-label="Toggle main sidebar"]'
    const want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }
    const wrap = `document.querySelector('#root [data-slot=sidebar-wrapper]').dataset.sidebarState`, side = `document.querySelector('${SIDE}')`
    const opened = `(() => { const s = ${side}, r = s.getBoundingClientRect(), b = document.querySelector('${INNER}'); return ${wrap} === 'expanded' && s.dataset.mobile === 'true' && s.role === 'dialog' && s.ariaModal === 'true' && s.ariaLabel === 'Sidebar' && r.x === 0 && Math.abs(r.width - innerWidth + 12) < 1 && r.height === innerHeight && b.ariaPressed === 'true' && b.ariaExpanded === 'true' && s.contains(document.activeElement) && !document.querySelector('[data-slot=sheet-backdrop]').hidden && !document.querySelector('${OUTER}').checkVisibility() })()`
    const closed = `(() => { const b = document.querySelector('${OUTER}'); return ${wrap} === 'collapsed' && !${side}.checkVisibility() && document.querySelector('[data-slot=sheet-backdrop]').hidden && b.checkVisibility() && b.ariaPressed === 'false' && b.ariaExpanded === 'false' && !document.querySelector('main').inert })()`
    const onButton = `document.activeElement === document.querySelector('${OUTER}')`, unkept = `localStorage.getItem('blood:sidebar') === null`
    const shown = `(() => { const s = ${side}, r = s.querySelector('[data-slot=sidebar-container]').getBoundingClientRect(); return ${wrap} === 'expanded' && !s.dataset.mobile && !s.role && !s.ariaModal && r.x === 0 && r.width >= 208 && r.width < 400 && !document.querySelector('main').inert })()`
    const load = async (width, thread = 'e2e-thread-main') => { await size(width); await cdp.goto(baseUrl + '/env-e2e-local/' + thread); await want(width + ' loads', "!!document.querySelector('[data-input=draft]')?.pen && document.querySelectorAll('[data-slot=sidebar] [data-act=open]').length > 40") }
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await cdp.eval(`localStorage.removeItem('blood:sidebar')`); await post(baseUrl + '/e2e/crowd?n=60')
    try {
      for (const width of [390, 720, 767]) {
        await load(width); await want(width + ' begins closed', closed)
        const at = await cdp.eval(`(() => { const r = document.querySelector('${OUTER}').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
        await tap(...at); await want(width + ' button opens', opened)
        await cdp.screenshot('mobile-sidebar-' + width)
        await tap(...at); await want(width + ' button closes', `${closed} && ${onButton}`)
        await press('b', mod); await want(width + ' keys open', opened)
        await press('b', mod); await want(width + ' keys close', `${closed} && ${onButton}`)
        await press('b', mod); await want(width + ' keys open again', opened)
        await press('Escape'); await want(width + ' Escape closes', `${closed} && ${onButton}`)
        await want(width + ' is not kept', unkept)
      }
      // The keyboard stays inside, both ways round.
      await load(390); await click(OUTER); await want('opens', opened)
      const inside = `${side}.contains(document.activeElement)`, first = 'document.activeElement === document.querySelector(' + JSON.stringify(INNER) + ')'
      await press('Tab', 8); if (!await cdp.eval(`${inside} && !(${first})`)) bad.push('Shift+Tab goes round')
      await press('Tab'); if (!await cdp.eval(first)) bad.push('Tab goes round')
      for (let i = 0; i < 12; i++) { await press('Tab'); if (!await cdp.eval(inside)) { bad.push('Tab left after ' + i); break } }
      // The open thread is in view once there is a list to see, and a row's menu lies over the sheet: Escape and a press beside it take the menu alone.
      await load(390, 'e2e-crowd-40'); await click(OUTER); await want('opens on a long list', opened)
      const row = id => `document.querySelector('${SIDE} [data-act=open][data-id="${id}"]')`
      await want('open thread in view', `(() => { const r = ${row('e2e-crowd-40')}.getBoundingClientRect(), v = ${row('e2e-crowd-40')}.closest('[data-slot=scroll-area-viewport]').getBoundingClientRect(); return r.height > 0 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1 })()`)
      const menu = `(() => { const m = document.querySelector('[data-r=layer] [role=menu]'); if (!m) return false; const r = m.getBoundingClientRect(); return m.contains(document.elementFromPoint(r.x + r.width / 2, r.y + 20)) })()`, noMenu = `!document.querySelector('[data-r=layer]').firstElementChild`
      const right = async () => { const [x, y] = await cdp.eval(`(() => { const r = ${row('e2e-crowd-40')}.getBoundingClientRect(); return [r.x + 60, r.y + r.height / 2] })()`); await tap(x, y, 'right') }
      const whole = n => `(() => { const all = [...document.querySelectorAll('[data-r=layer] [role=menu]')].map(e => e.getBoundingClientRect()); return all.length === ${n} && all.every(r => r.left >= 4 && r.right <= innerWidth - 4 && r.bottom <= innerHeight) })()`
      await right(); await want('menu over the sheet', menu); await want('menu is whole', whole(1)); await cdp.screenshot('mobile-sidebar-menu')
      await move('[data-r=layer] [role=menu] [aria-haspopup=menu]'); await want('a menu beside it is whole', whole(2)); await cdp.screenshot('mobile-sidebar-menu-2'); await press('Escape'); await want('Escape takes the second menu first', whole(1))
      await press('Escape'); await want('Escape takes the menu alone', `${noMenu} && ${wrap} === 'expanded'`)
      await right(); await want('menu again', menu); await tap(385, 500); await want('a press beside takes the menu alone', `${noMenu} && ${wrap} === 'expanded'`)
      await tap(385, 500); await want('a press beside closes', closed)
      // Search keeps Escape while it has words.
      await click(OUTER); await click(SIDE + ' [data-input=search]'); await cdp.send('Input.insertText', {text:'Crowd'}); await pause(150)
      const box = `document.querySelector('${SIDE} [data-input=search]').value`, found = `!!document.querySelector('#sidebar-thread-search-results')`
      await want('search finds', found); await press('Escape'); await want('Escape empties the search first', `${box} === '' && ${wrap} === 'expanded'`)
      await press('Escape'); await want('then puts its list away', `!${found} && ${wrap} === 'expanded'`); await press('Escape'); await want('then closes the sheet', closed)
      // Going somewhere closes it.
      await click(OUTER); await want('opens for a row', opened); await click(`${SIDE} [data-act=open][data-id="e2e-crowd-41"]`); await want('a row opens and closes', `${closed} && location.pathname.endsWith('/e2e-crowd-41')`)
      await click(OUTER); await want('opens for the same row', opened); await click(`${SIDE} [data-act=open][data-id="e2e-crowd-41"]`); await want('the open row closes too', closed)
      await click(OUTER); await want('opens for a new thread', opened); await click(`${SIDE} [data-act=new][aria-label^="New thread"]`); await pause(150)
      if (await cdp.eval(`!!document.querySelector('[data-r=layer]').firstElementChild`)) { await press('Enter') }
      await want('a new thread closes', `${closed} && !location.pathname.includes('crowd-41')`)
      await load(390); await click(OUTER); await want('opens for Settings', opened); await click(SIDE + ' [data-act=page][data-id=settings]'); await want('Settings opens and closes', `${closed} && !!document.querySelector('[data-set-pane]')?.checkVisibility()`)
      await want('nothing was kept', unkept)
      // Wide and narrow again. The sheet stays as it was left.
      await load(1000); await want('1000 shows', shown); await size(740); await want('740 is closed', closed); await click(OUTER); await want('740 opens', opened); await press('Escape'); await want('740 closes', closed); await size(1000); await want('1000 shows again', shown)
      await size(740); await click(OUTER); await want('740 opens again', opened); await size(1000); await want('1000 shows beside', shown); await size(740); await want('740 still open', opened); await size(768); await want('768 is wide', shown); await size(767); await want('767 is a sheet', opened)
      await size(1000); await want('1000 once more', shown); await press('b', mod); await want('1000 keys put away', `${wrap} === 'collapsed' && ${side}.dataset.collapsible === 'offcanvas' && localStorage['blood:sidebar'] === 'closed'`)
      await size(740); await want('740 keeps its own', opened); await press('Escape'); await want('740 closes its own', `${closed} && localStorage['blood:sidebar'] === 'closed'`)
      await size(1000); await press('b', mod); await want('1000 keys bring back', `${shown} && localStorage['blood:sidebar'] === 'open'`)
      for (const width of [768, 1000]) { await load(width); await want(width + ' begins wide', shown); await click(OUTER); await want(width + ' button puts away', `${wrap} === 'collapsed'`); await click(OUTER); await want(width + ' button brings back', shown) }
      return {ok:!bad.length, bad}
    } finally { await cdp.eval(`localStorage.removeItem('blood:sidebar')`).catch(() => {}); await post(baseUrl + '/e2e/crowd?n=0'); await size(1440, 900) }
  },

  // The button of the thread's details closes what it opened, and says so, wherever they lie over the page. With room they are a card beside the conversation.
  async narrowDetails(cdp, baseUrl) {
    const {click:hit, waitFor, press, tap} = controls(cdp), bad = [], click = q => hit(q).catch(e => bad.push(String(e.message).split('\n')[0])), B = '[aria-label="Toggle thread details panel"]'
    const want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }
    const pop = open => `(() => { const all = [...document.querySelectorAll('${B}')].filter(e => e.checkVisibility()), b = all[0], l = document.querySelector('[data-r=layer]'); return all.length === 1 && b.ariaExpanded === '${open}' && b.ariaPressed === '${open}' && !!l.querySelector('[data-thread-details-block-id]')?.checkVisibility() === ${open} && !!l.firstElementChild === ${open} })()`
    const card = open => `(() => { const b = [...document.querySelectorAll('${B}')].find(e => e.checkVisibility()); return b.ariaPressed === '${open}' && b.dataset.act === 'details' && !!document.querySelector('[data-r=aside]').firstElementChild?.checkVisibility() === ${open} && !document.querySelector('[data-r=layer]').firstElementChild })()`
    try {
      for (const [width, away] of [[390], [700], [900], [1000], [1200], [1200, true]]) {
        const name = width + (away ? ' without the sidebar' : '')
        await cdp.send('Emulation.setDeviceMetricsOverride', {width, height:844, deviceScaleFactor:1, mobile:false})
        await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await cdp.eval(`localStorage.setItem('blood:sidebar', '${away ? 'closed' : 'open'}')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
        if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'Missing composer', name}
        if (away) { await want(name + ' card', card(true)); await click(B); await want(name + ' card put away', card(false)); await click(B); await want(name + ' card back', card(true)); continue }
        await want(name + ' begins closed', pop(false))
        for (const round of [1, 2]) { await click(B); await want(`${name} opens ${round}`, pop(true)); if (round === 1) await cdp.screenshot('details-' + width); await click(B); await want(`${name} closes ${round}`, pop(false)) }
        await click(B); await want(name + ' opens for Escape', pop(true)); await press('Escape'); await want(name + ' Escape closes', pop(false))
        await click(B); await want(name + ' opens for a press', pop(true)); await tap(20, 420); await want(name + ' a press beside closes', pop(false))
      }
      // Beside an open right panel the button stands in the conversation's header, and does the same.
      await cdp.send('Emulation.setDeviceMetricsOverride', {width:1440, height:900, deviceScaleFactor:1, mobile:false})
      await cdp.eval(`localStorage.removeItem('blood:sidebar')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want('1440 card', `!!document.querySelector('[data-input=draft]')?.pen && ${card(true)}`)
      await click('[data-right-panel-toggle]'); await want('panel opens', `!!document.querySelector('[data-workspace-area=panel]')?.checkVisibility() && ${pop(false)}`)
      await click(B); await want('beside the panel opens', pop(true)); await click(B); await want('beside the panel closes', pop(false)); await click('[data-right-panel-toggle]'); await want('card is back', card(true))
      return {ok:!bad.length, bad}
    } finally { await cdp.eval(`localStorage.removeItem('blood:sidebar')`).catch(() => {}); await cdp.send('Emulation.setDeviceMetricsOverride', {width:1440, height:900, deviceScaleFactor:1, mobile:false}) }
  },

  // When the list changes, a row slides from where it was if the reader can see any of its way, and rows far outside stand at their new place at once.
  async listMotion(cdp, baseUrl) {
    const {waitFor} = controls(cdp), bad = [], seen = []
    // Motions stand still at their first moment until they are let go, so the place they begin at can be read.
    const {identifier} = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {source:`window.held = []; const real = Element.prototype.animate; Element.prototype.animate = function (k, o) { const a = real.call(this, k, o); if (o?.duration === 150 && this.matches('ul[data-r=list] li')) { a.pause(); held.push(a) } return a }`})
    const list = `document.querySelector('ul[data-r=list]')`, view = `${list}.closest('[data-slot=scroll-area-viewport]')`
    // Each thread's row: where it is on the screen, and whether something moves it.
    const look = () => cdp.eval(`(() => { const v = ${view}.getBoundingClientRect(); return {top:v.top, bottom:v.bottom, rows:Object.fromEntries([...${list}.querySelectorAll('[data-act=open]')].map(o => { const e = o.closest('li'), r = e.getBoundingClientRect(); return [o.dataset.id, {top:r.top, bottom:r.bottom, moves:e.getAnimations().some(a => held.includes(a))}] }))} })()`)
    const rest = async () => { await cdp.eval(`held.splice(0).forEach(a => a.finish())`); await pause(80) }
    const compare = (name, was, now, moved) => {
      const half = (now.bottom - now.top) / 2; let slid = 0, far = 0
      for (const [id, r] of Object.entries(now.rows)) {
        const old = was.rows[id]; if (!old || id === moved) continue
        if (r.bottom > now.top && r.top < now.bottom && Math.abs(r.top - old.top) > 1) bad.push(`${name}: ${id} jumps from ${old.top} to ${r.top}`)
        if (r.moves) { slid++; if (r.top > now.bottom + half + 200 || r.bottom < now.top - half - 200) bad.push(`${name}: ${id} moves far outside`) } else if (Math.abs(r.top - old.top) > 1) far++
      }
      seen.push({name, slid, far}); if (!slid || !far) bad.push(`${name}: ${slid} slid, ${far} did not`)
    }
    await post(baseUrl + '/e2e/crowd?n=60')
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      if (!await waitFor(`!!document.querySelector('[data-input=draft]')?.pen && ${view}.scrollHeight > ${view}.clientHeight * 3`)) return {ok:false, reason:'No long list'}
      // The first thread that works brings a shelf with it, and then nothing slides.
      await post(baseUrl + '/e2e/turn?id=e2e-crowd-1&on=1'); await waitFor(`!${list}.querySelector('[data-id=e2e-crowd-1]')`); await pause(700); await rest()
      for (const [name, id, on, scroll] of [['starts in view', 'e2e-crowd-10', 1, 0], ['ends in view', 'e2e-crowd-10', 0, 0], ['starts in the middle', 'e2e-crowd-24', 1, 1200], ['ends in the middle', 'e2e-crowd-24', 0, 1200], ['starts above', 'e2e-crowd-10', 1, 1200]]) {
        await cdp.eval(`${view}.scrollTop = ${scroll}`); await pause(100)
        const was = await look(); await post(`${baseUrl}/e2e/turn?id=${id}&on=${on}`)
        if (!await waitFor('held.length > 0')) { bad.push(name + ': nothing moves'); continue }
        await pause(60); compare(name, was, await look(), id); await rest()
      }
      return {ok:!bad.length, bad:bad.slice(0, 8), seen}
    } finally { await cdp.send('Page.removeScriptToEvaluateOnNewDocument', {identifier}); await post(baseUrl + '/e2e/crowd?n=0'); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main') }
  },

  // While the open thread's agent works, the light on the stop button and on the workspace moves 20 times a second at most, both in the same frames.
  async calmLight(cdp, baseUrl) {
    const {waitFor} = controls(cdp), bad = [], seen = {}
    // The angle of the one and the place of the other in every frame of two of the line's rounds.
    const watch = async () => JSON.parse(await cdp.eval(`(async () => { const at = (s, k) => { const e = document.querySelector(s); return e ? getComputedStyle(e, '::after')[k] : '' }, got = []
      for (const end = performance.now() + 5300; performance.now() < end;) { await new Promise(requestAnimationFrame); got.push([at('[data-act=stop]', 'transform'), at('section[aria-label=Workspace]', 'transform') + at('section[aria-label=Workspace]', 'opacity')]) }
      const turns = i => got.flatMap((g, n) => n && g[i] !== got[n - 1][i] ? [n] : []), ring = turns(0), line = turns(1); return JSON.stringify({frames:got.length, ring:ring.length, line:line.length, apart:line.filter(n => !ring.includes(n)).length}) })()`))
    // A draft that an earlier suite left behind makes the button Send again, so the box is emptied first.
    const open = async () => { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return false
      await cdp.eval("(pen => pen.edit(0, pen.said().length, ''))(document.querySelector('[data-input=draft]').pen)"); return waitFor("!!document.querySelector('[data-act=stop]')?.offsetWidth") }
    const here = "performance.getEntriesByType('resource').some(e => e.name.includes('/chat.js') && e.responseEnd > 0)", lights = "document.getAnimations().filter(a => /^(blood-orbit|bc-workspace)$/.test(a.animationName) && a.effect.getTiming().iterations === Infinity)"
    await post(baseUrl + '/e2e/activity?view=working'); await cdp.goto(baseUrl)
    try {
      for (const [name, media, mode] of [['own look', 'no-preference', ''], ['Blood Mode', 'no-preference', '"mode"'], ['less motion', 'reduce', '']]) {
        await cdp.send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion', value:media}]})
        await cdp.eval(`localStorage.setItem('blood:palette', ${JSON.stringify(mode)})`)
        if (!await open()) { bad.push(name + ': no agent at work'); continue }
        await waitFor(here); const s = seen[name] = await watch(), still = media === 'reduce'
        // Fewer than 50 changes would mean that it hardly moves on a machine that draws all its frames.
        if (still ? s.ring : s.ring > 110 || s.ring < Math.min(50, s.frames / 4)) bad.push(`${name}: the ring moved ${s.ring} times in 5.3 s`)
        if (still || mode ? s.line : s.line > 50 || s.line < 10) bad.push(`${name}: the line moved ${s.line} times in 5.3 s`)
        // A frame drawn right at a step can hold the new place of one and the old one of the other. On clocks of their own it is most of the 44.
        if (s.apart > 2) bad.push(`${name}: the line moved ${s.apart} times without the ring`)
      }
      // The script that slows them comes long after they began, as on a slow line. Until then they run as fast as the screen.
      await cdp.send('Emulation.setEmulatedMedia', {features:[]}); cdp.late = 3000; await cdp.send('Fetch.enable', {patterns:[{urlPattern:'*/chat.js*'}]})
      if (!await open()) bad.push('late script: no agent at work'); else {
        if (!await waitFor(`!(${here}) && ${lights}.length === 2 && ${lights}.every(a => a.effect.getTiming().easing === 'linear')`)) bad.push('late script: it was not late')
        await waitFor(here); await pause(300); const s = seen['late script'] = await watch()
        if (s.ring > 110 || s.ring < Math.min(50, s.frames / 4) || s.line > 50 || s.line < 10 || s.apart > 2) bad.push(`late script: ${JSON.stringify(s)}`)
        // Whatever makes a light anew: each time all that run are in steps, on one clock.
        const calm = n => `(l => l.length === ${n} && l.every(a => a.effect.getTiming().easing.startsWith('steps(') && Math.abs(a.startTime / 50 - Math.round(a.startTime / 50)) < .001))(${lights})`, want = async (name, n) => { if (!await waitFor(calm(n))) bad.push(name + ': ' + await cdp.eval(`JSON.stringify(${lights}.map(a => [a.animationName, a.effect.getTiming().easing, a.startTime]))`)) }
        const wear = more => cdp.eval(`bloodCode.event('look', '', ${JSON.stringify(JSON.stringify({theme:'system', mode:'dark', ...more}))})`), write = text => cdp.eval(`(pen => pen.edit(0, pen.said().length, ${JSON.stringify(text)}))(document.querySelector('[data-input=draft]').pen)`)
        await wear({bloodPalette:'mode'}); await want('into Blood Mode', 1); await wear({look:'t3'}); await want("into T3 Code's look", 0); await wear({}); await want('back in the own look', 2)
        await write('a word'); await want('Send in place of Stop', 1); await write(''); await want('Stop again', 2)
        const line = `${lights}.find(a => a.animationName === 'bc-workspace')`; await cdp.eval(`void (window.lineWas = ${line})`)
        await post(baseUrl + '/e2e/drop'); if (!await waitFor(`${line} && ${line} !== window.lineWas`)) bad.push('the connection is not back'); await want('after a lost connection', 2)
      }
      return {ok:!bad.length, bad, seen}
    } finally { await cdp.send('Fetch.disable').catch(() => {}); delete cdp.late; await cdp.eval("localStorage.removeItem('blood:palette')").catch(() => {}); await cdp.send('Emulation.setEmulatedMedia', {features:[]}); await post(baseUrl + '/e2e/activity?view=') }
  },

  // Every edge that can be dragged, with a real pointer: the main sidebar with its bounds, its handle and its double click, the right panel and the terminal drawer.
  async panelResize(cdp, baseUrl) {
    const {click:hit, waitFor, press, drag} = controls(cdp), bad = [], click = q => hit(q).catch(e => bad.push(String(e.message).split('\n')[0]))
    const want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }
    const size = width => cdp.send('Emulation.setDeviceMetricsOverride', {width, height:900, deviceScaleFactor:1, mobile:false})
    const load = async () => { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want('loads', "!!document.querySelector('[data-input=draft]')?.pen && document.querySelectorAll('[data-slot=sidebar] [data-act=open]').length > 20 && !!document.querySelector('[data-slot=sidebar-rail]')") }
    const box = `document.querySelector('[data-slot=sidebar-container]').getBoundingClientRect()`, own = `document.querySelector('[data-slot=sidebar-wrapper]').style.getPropertyValue('--sidebar-width')`, state = `document.querySelector('[data-slot=sidebar-wrapper]').dataset`
    const RAIL = '[data-slot=sidebar-rail]', HANDLE = '[data-slot=sidebar-restore-handle]', KEY = 'chat_thread_sidebar_width'
    // The whole page agrees on where the sidebar ends, and nothing in it is cut or runs over.
    const wide = w => `(() => { const b = ${box}, c = document.querySelector('[data-slot=sidebar-container]'), m = document.querySelector('main').getBoundingClientRect(), k = document.querySelector('[data-sidebar-control] button').getBoundingClientRect(), rows = [...c.querySelectorAll('[data-act=open],[data-stage-head] a,[data-stage-head] button')].filter(e => e.checkVisibility()); return b.x === 0 && Math.abs(b.width - ${w}) < 1 && ${own} === '${w}px' && Math.abs(m.x - ${w}) < 1 && !${state}.sidebarDragState && Math.abs(k.right - ${w} + 8) < 1 && rows.length > 20 && rows.every(e => e.getBoundingClientRect().right <= ${w} + .5) && (i => i.scrollWidth <= i.clientWidth)(c.querySelector('[data-slot=sidebar-inner]')) })()`
    const kept = w => `localStorage['${KEY}'] === '${w}'`
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await cdp.eval(`['${KEY}', 'blood:sidebar', 'blood:panel'].forEach(k => localStorage.removeItem(k))`); await post(baseUrl + '/e2e/crowd?n=30')
    try {
      await size(1440); await load(); await want('begins at 256', wide(256))
      await want('the edge is 16px and shows its line', `(() => { const r = document.querySelector('${RAIL}').getBoundingClientRect(), e = document.querySelector('${RAIL}'); return r.width === 16 && Math.abs(r.x + 8 - 256) <= 1 && e.tabIndex === -1 && getComputedStyle(e).cursor === 'col-resize' && document.elementFromPoint(262, 450) === e && document.elementFromPoint(250, 450) === e })()`)
      // Until it is let go only the two boxes change.
      await drag(RAIL, 90, 0, async () => { await want('follows the pointer', `(() => { const g = document.querySelector('[data-slot=sidebar-gap]'); return Math.abs(${box}.width - 346) < 1 && Math.abs(g.getBoundingClientRect().width - 346) < 1 && ${own} === '256px' && localStorage['${KEY}'] === undefined && ${state}.sidebarDragState === 'expanded' && document.body.style.cursor === 'col-resize' })()`) })
      await want('346 after +90', `${wide(346)} && ${kept(346)} && document.body.style.cursor === ''`); await load(); await want('346 after a reload', wide(346))
      await drag(RAIL, 0, 0, null, 2); await want('double click is 256', `${wide(256)} && ${kept(256)}`); await load(); await want('256 after a reload', wide(256))
      await drag(RAIL, 900); await want('at most 800', `${wide(800)} && ${kept(800)}`)
      // The width that was chosen comes back with the room for it.
      await size(1000); await want('1000 has room for 360', `${wide(360)} && ${kept(800)}`); await size(1440); await want('800 again', wide(800))
      await drag(RAIL, -300); await want('500', wide(500)); await cdp.screenshot('sidebar-500')
      await drag(RAIL, -420); await want('at least 208', `${wide(208)} && ${kept(208)}`); await cdp.screenshot('sidebar-208')
      await size(1000); await drag(RAIL, 900); await want('at most 360 at 1000', wide(360)); await size(1440)
      // Escape lets a drag go on. The window losing the focus ends it where it is.
      await drag(RAIL, -60, 0, async () => { await press('Escape') }); await want('Escape does not stop it', wide(300))
      await drag(RAIL, 80, 0, async () => { await cdp.eval(`dispatchEvent(new Event('blur'))`); await want('kept after blur', `${wide(380)} && ${kept(380)}`) }); await want('and it stays', `${wide(380)} && ${kept(380)}`); await drag(RAIL, -80); await want('300 again', wide(300))
      // Far enough in, it goes away and its handle takes its place.
      await drag(RAIL, -240, 0, async () => { await want('60 is not far enough', `${state}.sidebarDragState === 'expanded' && Math.abs(${box}.width - 208) < 1`) }); await want('208 from 60', wide(208))
      const away = `(() => { const s = document.querySelector('#root [data-slot=sidebar]'); return ${state}.sidebarState === 'collapsed' && s.inert && ${box}.right <= 0 && document.querySelector('main').getBoundingClientRect().x === 0 && localStorage['blood:sidebar'] === 'closed' })()`, show = o => `(() => { const e = document.querySelector('${HANDLE}'), r = e.getBoundingClientRect(); return r.x === 8 && r.width === 16 && r.height === 64 && Math.abs(r.y + 32 - innerHeight / 2) < 1 && getComputedStyle(e).opacity === '${o}' })()`
      await drag(RAIL, -170, 0, async () => { await want('says it will go', `${state}.sidebarDragState === 'collapsed' && ${box}.right <= 0`) }); await want('goes away', `${away} && ${kept(208)}`)
      await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:700, y:300}); await want('handle is not seen', show(0)); await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:16, y:450}); await want('handle is seen when near', show(1)); await cdp.screenshot('sidebar-handle')
      await drag(HANDLE, 40); await want('40 is not enough', away)
      await drag(HANDLE, 300, 0, async () => { await want('comes with the pointer', `${state}.sidebarDragState === 'expanded' && ${box}.x === 0`) }); await want('300 from the handle', `${wide(300)} && ${kept(300)} && localStorage['blood:sidebar'] === 'open'`)
      await drag(RAIL, -290); await want('away again', away); await drag(HANDLE, 0); await want('a click brings it back', `${state}.sidebarState === 'expanded' && ${wide(208)}`)
      // Settings use the same sidebar.
      await click('[data-slot=sidebar] [data-act=page][data-id=settings]'); await want('Settings', `!!document.querySelector('[data-set-pane]')`)
      await cdp.screenshot('sidebar-settings-208'); await cdp.eval(`bloodCode.event('page-close', '', '')`)
      // The right panel.
      const PANEL = '[data-workspace-area=panel]', EDGE = PANEL + ' > [role=separator]', wideOf = q => cdp.eval(`Math.round(document.querySelector('${q}').getBoundingClientRect().width)`)
      await drag(RAIL, 0, 0, null, 2); await click('[data-right-panel-toggle]'); await want('panel opens', `!!document.querySelector('${EDGE}')?.checkVisibility()`)
      await want('its edge is 8px', `(() => { const e = document.querySelector('${EDGE}'), r = e.getBoundingClientRect(); return r.width === 8 && [1, 4, 7].every(x => e.contains(document.elementFromPoint(r.x + x, 450)) && e.contains(document.elementFromPoint(r.x + x, 20))) })()`)
      const was = await wideOf(PANEL); await drag(EDGE, -90); const now = await wideOf(PANEL); if (now !== was + 90) bad.push(`panel ${was} to ${now}`)
      // A narrow window takes from it. With the room back it has its first width, not the wider one that was chosen.
      const at = w => `Math.round(document.querySelector('${PANEL}').getBoundingClientRect().width) === ${w}`
      await size(1000); await want('the panel leaves the page 360 at 1000', at(1000 - 256 - 360)); await size(1440); await want('the panel has its first width again', at(was)); await drag(EDGE, -90); await want('and can be widened', at(now))
      await load(); await want('panel after a reload', `Math.round(document.querySelector('${PANEL}')?.getBoundingClientRect().width) === ${now}`); await click('[data-right-panel-toggle]')
      // The terminal drawer.
      const DRAWER = '[data-drag=panel-drawer]', tall = () => cdp.eval(`Math.round(document.querySelector('${DRAWER}').parentElement.getBoundingClientRect().height)`)
      await click('[aria-label="Toggle terminal drawer"]'); await want('drawer opens', `!!document.querySelector('${DRAWER}')?.checkVisibility()`)
      const low = await tall(); await drag(DRAWER, 0, -90); const high = await tall(); if (high !== low + 90) bad.push(`drawer ${low} to ${high}`)
      await load(); await want('drawer after a reload', `Math.round(document.querySelector('${DRAWER}')?.parentElement.getBoundingClientRect().height) === ${high}`)
      return {ok:!bad.length, bad, panel:[was, now], drawer:[low, high]}
    } finally { await cdp.eval(`['${KEY}', 'blood:sidebar', 'blood:panel'].forEach(k => localStorage.removeItem(k))`).catch(() => {}); await post(baseUrl + '/e2e/crowd?n=0'); await size(1440) }
  },

  // What the reader is at stays with what it is about: a name being typed, a comment on lines of a file, and the box beside a quote.
  async staysPut(cdp, baseUrl) {
    const {click, waitFor, press, tap, loaded} = controls(cdp), bad = [], want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }, tell = changes => post(baseUrl + '/e2e/tell', changes)
    const url = baseUrl + '/env-e2e-local/e2e-thread-main', pen = `document.querySelector('[data-input=draft]')?.pen`, at = '2026-12-24T04:00:00.000Z', FIELD = '[data-slot=sidebar] input[data-input=menus-title]'
    const thread = (n, more) => ({kind:'thread.updated', thread:{id:'put' + n, projectId:'proj-alpha', title:'Boat ' + n, providerInstanceId:'claudeAgent', modelSelection:{instanceId:'claudeAgent', model:'claude-opus-5-6'}, runtimeMode:'auto-accept-edits', interactionMode:'default', branch:'main', worktreePath:null, createdAt:at, updatedAt:at, status:'completed', ...more}})
    const middle = q => cdp.eval(`(() => { const r = (${q}).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.y] })()`), rows = () => cdp.eval(`[...document.querySelectorAll('[data-slot=sidebar] [data-r^="side:put"]')].map(e => e.dataset.r.slice(5)).join(' ')`)
    try {
      await post(baseUrl + '/e2e/reads?is=1&write=1'); await cdp.goto(url); if (!await waitFor(`!!${pen}`)) throw Error('No page')
      for (const f of ['menus.js', 'panel.js']) await loaded(f)
      // The thread settles and starts to work while its name is typed.
      await tell([1, 2, 3].map(n => thread(n))); if (!await waitFor(`document.querySelectorAll('[data-slot=sidebar] [data-r^="side:put"]').length === 3`)) throw Error('No rows')
      await pause(650) // A row takes no press in the half second after it moved (shell/menus_drag.js).
      const was = await rows(), id = was.split(' ')[1], n = +id.slice(3), [x, y] = await middle(`document.querySelector('[data-slot=sidebar] [data-act=open][data-id="${id}"]')`)
      await tap(x, y, 'right'); await want('the menu', `!!document.querySelector('[data-r=layer] [data-id^="rename"]')`); await click('[data-r=layer] [data-id^="rename"]'); if (!await waitFor(`document.activeElement?.matches('${FIELD}')`)) throw Error('No field for the name')
      await cdp.eval(`document.activeElement.select()`); await cdp.send('Input.insertText', {text:'Sail '})
      for (const [name, more] of [['works', {status:'running', activeRunId:'r', latestRunStartedAt:at, latestRunRequestedAt:at}], ['settles', {settledOverride:'settled', settledAt:at}], ['is pinned', {pinnedAt:at}]]) {
        await tell([thread(n, more)]); await pause(120); await cdp.send('Input.insertText', {text:name[0]})
        if (await rows() !== was || !await cdp.eval(`document.activeElement?.matches('${FIELD}')`)) bad.push('the name while the thread ' + name)
      }
      await want('the words typed', `document.querySelector('${FIELD}')?.value === 'Sail wsi'`); await cdp.screenshot('stays-name')
      await press('Escape'); await want('the row moves after', `!document.querySelector('${FIELD}') && [...document.querySelectorAll('[data-slot=sidebar] [data-r^="side:put"]')].map(e => e.dataset.r.slice(5)).join(' ') !== '${was}'`)
      // A comment on line 3 of a file, and then a line more above it, and that taken back.
      const said = `(${pen}?.said() ?? '')`, code = `[...document.querySelectorAll('[data-watch=panel-file] diffs-container')].at(-1)?.shadowRoot`, num = k => `${code}?.querySelector('[data-gutter] > [data-column-number="${k}"]')`
      await cdp.eval(`bloodCode.event('panel-tab', 'file:notes.txt', '')`); if (!await waitFor(`!!${num(3)}`)) throw Error('No file')
      const three = await middle(num(3)); await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:three[0], y:three[1]}); await pause(80); await tap(three[0], three[1])
      if (!await waitFor(`document.activeElement?.matches('[data-input=panel-note-text]')`)) { const plus = await cdp.eval(`(() => { const r = document.querySelector('[data-watch=panel-file] [data-utility-button]')?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2] })()`); if (plus) await tap(...plus) }
      if (!await waitFor(`document.activeElement?.matches('[data-input=panel-note-text]')`)) throw Error('No comment box')
      await cdp.send('Input.insertText', {text:'Look here'}); await press('Enter', await modKey(cdp)); await want('the comment is in the message', `/line 3|L3/i.test(${said})`)
      const one = await middle(num(1)); await tap(one[0] + 120, one[1]); await press('Enter'); await want('the comment moved with its line', `/line 4|L4/i.test(${said})`); await cdp.screenshot('stays-comment')
      await cdp.eval(`document.execCommand('undo')`); await want('and back', `/line 3|L3/i.test(${said})`)
      return {ok: !bad.length && !cdp.pageErrors.length, bad, said: await cdp.eval(said), errors: cdp.pageErrors}
    } catch (e) { await cdp.screenshot('stays-stop').catch(() => {}); return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { await post(baseUrl + '/e2e/reads'); await cdp.goto(url); await cdp.eval(`${pen} && ${pen}.edit(0, ${pen}.said().length, '')`).catch(() => {}) }
  },

  // A press on a picture in the Files panel opens it large, as T3 Code does; the size it has in the panel stays.
  async panelPicture(cdp, baseUrl) {
    const {click, waitFor, press, loaded} = controls(cdp), PICTURE = '[data-media-one]', big = `!!document.querySelector('[data-media-view] [role=dialog]')`, bad = []
    const want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }
    const size = () => cdp.eval(`(() => { const r = document.querySelector('${PICTURE} img').getBoundingClientRect(); return [r.width, r.height].join() })()`)
    // The sign-in of the pretend server covers files only for this page.
    await post(baseUrl + '/e2e/reads?is=1')
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'Missing composer'}
      if (!await loaded('panel.js')) return {ok:false, reason:'panel.js did not load'}
      await cdp.eval(`bloodCode.event('panel-tab', 'file:picture.png', '')`)
      if (!await waitFor(`document.querySelector('${PICTURE} img')?.getBoundingClientRect().width > 0 && !document.querySelector('[aria-label="Zoom in"]').disabled`)) return {ok:false, reason:'No picture'}
      await pause(300)
      const was = await size()
      await click(PICTURE); await want('opens large', `${big} && document.querySelector('[data-media-view] img')?.naturalWidth > 0`); await cdp.screenshot('panel-picture')
      await press('Escape'); await want('Escape closes it', `!${big}`)
      await want('the picture has the focus again', `document.activeElement === document.querySelector('${PICTURE}')`)
      if (await size() !== was) bad.push('size changed')
      await click('[aria-label="Zoom in"]'); await want('Zoom in still makes it larger', `document.querySelector('${PICTURE} img').getBoundingClientRect().width > ${was.split(',')[0]}`)
      await press('Escape')
      // A picture in the draft can be drawn on: the arrows pick a colour of the pen, and Escape ends only the drawing.
      const INK = '[data-act="media-ink-color"]', HELD = '[aria-label="Preview shot.png"]'
      await cdp.eval(`(async () => { const c = Object.assign(document.createElement('canvas'), {width:200, height:120}), g = c.getContext('2d'); g.fillRect(0, 0, 200, 120); const b = await new Promise(r => c.toBlob(r)), d = new DataTransfer()
        d.items.add(new File([b], 'shot.png', {type:'image/png'})); document.querySelector('[data-input=draft]').dispatchEvent(new ClipboardEvent('paste', { clipboardData:d, bubbles:true, cancelable:true })) })()`)
      if (!await waitFor(`!!document.querySelector('${HELD}')`)) { await cdp.screenshot('draft'); return {ok:false, bad:[...bad, 'no picture in the draft']} }
      await click(HELD); await want('the pen can be picked', `${big} && document.querySelector('[aria-label="Draw on image"]')?.disabled === false`)
      await click('[aria-label="Draw on image"]'); await want('the pen has one colour for Tab', `document.querySelectorAll('${INK}[tabindex="0"]').length === 1`)
      // The pen takes the focus one picture of the screen later. An arrow there has nothing to turn to.
      await want('the pen has the focus', `document.activeElement?.dataset.act === 'media-ink-done'`); await press('ArrowRight'); await want('an arrow leaves the pen open', `!!document.querySelector('${INK}')`)
      await cdp.eval(`document.querySelector('${INK}[tabindex="0"]').focus()`); await press('ArrowRight'); await want('an arrow picks the next colour', `document.activeElement?.ariaLabel === 'Red' && document.activeElement.ariaChecked === 'true'`); await cdp.screenshot('draw-pen')
      await press('ArrowLeft'); await want('and back', `document.activeElement?.ariaLabel === 'Theme color'`)
      await press('Escape'); await want('Escape ends the drawing', `${big} && !document.querySelector('${INK}')`)
      await press('Escape'); await want('Escape closes the draft picture', `!${big}`)
      return {ok:!bad.length, bad, was}
    } finally { await post(baseUrl + '/e2e/reads') }
  },

  // Office files as T3 Code shows them: cells that are chosen, copied and followed, sheets by their tabs, and a letter whose link goes to its last page. Nothing of the engines comes before the first file.
  async office(cdp, baseUrl) {
    const {click, waitFor, press, loaded} = controls(cdp), GRID = 'x-sheet[role=grid]', bad = [], want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }
    const engines = `performance.getEntriesByType('resource').filter(r => /office_|panel_office/.test(r.name)).length`, tap = async (x, y) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', {type, x, y, button:type === 'mouseMoved' ? 'none' : 'left', clickCount:1}) }
    const cell = (x, y) => cdp.eval(`(() => { const r = document.querySelector('${GRID}').getBoundingClientRect(); return [r.x + ${x}, r.y + ${y}] })()`), on = name => `document.querySelector('${GRID}')?.getAttribute('aria-activedescendant') === 'office-cell-${name}'`
    await post(baseUrl + '/e2e/reads?is=1')
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen") || !await loaded('panel.js')) return {ok:false, reason:'No page'}
      if (await cdp.eval(engines)) bad.push('an engine came before a file was opened')
      await cdp.eval(`bloodCode.event('panel-tab', 'file:boat.xlsx', '')`); await want('the cells are there', `document.querySelector('#office-cell-0-0')?.textContent === 'Sail' && document.querySelector('${GRID} canvas').width > 0`); await want('the sheets are counted', `[...document.querySelectorAll('[aria-live=polite]')].some(n => n.textContent === '2 sheets')`)
      await pause(300); await tap(...await cell(70, 30)); await want('a press chooses a cell', on('0-0')); await press('ArrowDown'); await want('an arrow goes on', on('1-0')); await cdp.screenshot('office-cells')
      await cdp.eval(`window.e2eCopied = ''; navigator.clipboard.writeText = async t => { e2eCopied = t }`); await press('c', await modKey(cdp)); await want('a cell is copied', `e2eCopied === 'Rope'`)
      await tap(...await cell(70, 70)); await want('a link goes to its cell on the other sheet', `${on('1-1')} && document.querySelector('[data-office-tabs] [aria-selected=true]')?.textContent === 'Notes' && document.activeElement?.matches('${GRID}')`)
      await click('[data-office-tabs] [role=tab]'); await want('a tab brings its sheet', `document.querySelector('${GRID}')?.ariaLabel === 'Costs'`)
      await cdp.eval(`bloodCode.event('panel-tab', 'file:letter.docx', '')`); await want('the letter has three pages', `[...document.querySelectorAll('[aria-live=polite]')].some(n => n.textContent === '3 pages · Fit to width') && document.querySelectorAll('x-leaf').length === 3`)
      await want('its words can be marked', `document.querySelector('x-leaf')?.textContent.includes('Dear reader')`); await cdp.screenshot('office-letter'); await click('x-leaf [role=link]'); await want('its link goes to the last page', `document.querySelector('x-leaf[data-at="2"]')?.getBoundingClientRect().top < innerHeight && document.querySelector('[data-office-pages]').scrollTop > 200`)
      return {ok:!bad.length && !cdp.pageErrors.length, bad, errors:cdp.pageErrors}
    } finally { await post(baseUrl + '/e2e/reads') }
  },

  // The project's files: several chosen in the tree, one dragged into the message, words found in drawn Markdown, a table with its size, and a book read aloud.
  async panelFiles(cdp, baseUrl) {
    const {click, waitFor, press, loaded} = controls(cdp), bad = [], want = async (name, condition) => { if (!await waitFor(condition)) bad.push(name) }, mod = await modKey(cdp)
    const TREE = `document.querySelector('file-tree-container')?.shadowRoot`, row = id => `${TREE}?.querySelector('[data-act=panel-node][data-id="${id}"]')`, key = async (k, code) => { for (const type of ['rawKeyDown', 'keyUp']) await cdp.send('Input.dispatchKeyEvent', {type, key:k, code:'Key' + k.toUpperCase(), windowsVirtualKeyCode:code, modifiers:mod}); await pause(60) }
    const hit = async (id, modifiers) => { const p = await cdp.eval(`(() => { const r = ${row(id)}.getBoundingClientRect(); return {x:r.x + 60, y:r.y + r.height / 2} })()`); for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', {type, ...p, button:'left', clickCount:1, modifiers}); await pause(150) }
    const show = name => cdp.eval(`bloodCode.event('panel-tab', ${JSON.stringify('file:' + name)}, '')`), book = `document.querySelector('x-book iframe')?.contentDocument`
    await post(baseUrl + '/e2e/reads?is=1'); await post(baseUrl + '/e2e/shelf?is=1')
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen") || !await loaded('panel_tree.js')) return {ok:false, reason:'No page'}
      await show('plain.txt'); await want('the tree has its files', `!!${row('ropes.csv')}`); if (bad.length) return {ok:false, bad, errors:cdp.pageErrors}
      await pause(300); await hit('plain.txt', 0); await hit('tide notes.md', mod); await want('two files are chosen', `!!document.querySelector('[aria-label="Save 2 files"]')`); await cdp.screenshot('panel-files-chosen')
      await hit('ropes.csv', 0); await want('a plain press chooses one', `!document.querySelector('[aria-label^="Save 2"]')`)
      await cdp.eval(`(() => { const d = new DataTransfer(), say = (n, type) => { const r = n.getBoundingClientRect(); n.dispatchEvent(new DragEvent(type, {bubbles:true, composed:true, cancelable:true, dataTransfer:d, clientX:r.x + 20, clientY:r.y + 10})) }, to = document.querySelector('[data-chat-composer-surface]'); say(${row('ropes.csv')}, 'dragstart'); say(to, 'dragover'); say(to, 'drop') })()`)
      await want('a dragged file is mentioned', `document.querySelector('[data-input=draft]').textContent.includes('ropes.csv')`)
      await want('the table says its size', `[...document.querySelectorAll('[role=status]')].some(n => n.textContent.startsWith('2 rows · 2 columns · '))`)
      await cdp.eval(`(() => { const t = document.querySelector('[data-watch=panel-look] table, [data-watch=panel-look-list] table'), s = getSelection(), rows = [...t.rows].slice(-2); s.setBaseAndExtent(rows[0].cells[rows[0].cells.length - 2], 0, rows[1].cells[rows[1].cells.length - 1], 1); addEventListener('copy', e => { window.e2eCopied = e.clipboardData.getData('text/plain') }, {once:true}); document.execCommand('copy') })()`)
      await want('cells are copied with a tab between them', `window.e2eCopied === 'sheet\\t12\\r\\nhalyard\\t20'`)
      // A Markdown file opens as its source: the eye over it draws it.
      await show('tide notes.md'); await click('[data-act=panel-file-page]'); await want('the notes are drawn', `!!document.querySelector('[data-page-find] h1')`); await click('[data-page-find] h1'); await key('f', 70)
      await want('the find bar has the keyboard', `document.activeElement?.dataset.input === 'panel-page-find'`); await cdp.send('Input.insertText', {text:'boat'})
      const at = n => `document.querySelector('[data-page-find-bar] [role=status]')?.textContent === '${n}/3'`; await want('the places are counted', at(1)); await press('Enter'); await want('Enter goes on and opens what hides the place', `${at(2)} && document.querySelector('[data-page-find] details')?.open`)
      await press('Enter', 8); await press('Enter', 8); await want('back goes round', at(3)); await cdp.screenshot('panel-files-find'); await press('Escape'); await want('Escape puts it away', `!document.querySelector('[data-page-find-bar]')`)
      await show('tide.epub'); await want('the book has its own styles', `${book}?.querySelector('h1')?.textContent === 'Low water' && ${book}.defaultView.getComputedStyle(${book}.querySelector('h1')).color === 'rgb(1, 2, 3)'`)
      await click('[data-act=panel-look-voice]'); await want('the spoken passage is marked', `${book}?.querySelector('#b')?.classList.contains('t3-epub-narration-active')`); await cdp.screenshot('panel-files-book')
      await show('picture.png'); await want('the picture is there', `document.querySelector('[data-watch=panel-image] img')?.naturalWidth > 0`); await pause(200)
      const wide = `document.querySelector('[data-watch=panel-image] img').getBoundingClientRect().width`, was = await cdp.eval(wide), p = await cdp.eval(`(() => { const r = document.querySelector('[data-watch=panel-image]').getBoundingClientRect(); return {x:r.x + r.width / 2, y:r.y + r.height / 2} })()`)
      await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', ...p}); for (let i = 0; i < 4; i++) await cdp.send('Input.dispatchMouseEvent', {type:'mouseWheel', ...p, deltaX:0, deltaY:-25, modifiers:2}); await want('a pinch makes the picture larger', `${wide} > ${was} * 1.5`)
      return {ok:!bad.length && !cdp.pageErrors.length, bad, errors:cdp.pageErrors}
    } finally { await post(baseUrl + '/e2e/reads'); await post(baseUrl + '/e2e/shelf') }
  },

  // A folder among the crumbs comes into the tab and the crumbs below it stay, also after a reload and after the tab was closed. One outside the project is listed from itself.
  async folderTabs(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, TREE = `document.querySelector('file-tree-container')?.shadowRoot`, row = id => `${TREE}?.querySelector('[data-act=panel-node][data-id="${id}"]')`
    const tab = name => `document.querySelector('[data-r=panel-tabs] [data-active-tab=true]')?.closest('[data-panel-tab]')?.dataset.panelTab === '${name}'`, crumbs = text => `[...document.querySelectorAll('[data-file-crumb]')].map(e => (e.dataset.currentFileCrumb === 'true' ? '*' : '') + e.textContent.trim()).join(' ') === '${text}'`
    const crumb = id => `[data-file-crumb] [data-act=panel-crumb][data-id="${id}"]`, hit = async id => { await want('a row ' + id, `!!${row(id)}`); const p = await cdp.eval(`(() => { const r = ${row(id)}?.getBoundingClientRect(); return r && {x:r.x + 60, y:r.y + r.height / 2} })()`); if (p) for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', {type, ...p, button:'left', clickCount:1}) }
    const page = async () => { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); return await waitFor("!!document.querySelector('[data-input=draft]')?.pen") }
    await post(baseUrl + '/e2e/reads?is=1'); await post(baseUrl + '/e2e/folders?is=1')
    try {
      if (!await page()) return {ok:false, reason:'No page'}
      await cdp.eval(`bloodCode.event('media-link', '/tmp/e2e/one/src/tide/low.txt', '')`); await want('the file is there', `${tab('file:src/tide/low.txt')} && ${crumbs('alpha src tide *low.txt')}`); if (bad.length) return {ok:false, bad, errors:cdp.pageErrors}
      await click(crumb('src')); await want('its folder comes beside the file', `${tab('file:src')} && ${crumbs('alpha *src tide low.txt')} && document.querySelectorAll('[data-panel-tab]').length === 2`)
      await want('the tree fills the tab', `!!${row('src/main.txt')} && !document.querySelector('[aria-label="Resize file explorer"]') && !document.querySelector('[data-act=panel-file-wrap]') && ${row('src/')}?.getAttribute('aria-selected') === 'true'`); await cdp.screenshot('folder-tabs-project')
      await click('[data-file-crumb] [data-act=menu-panel-crumb][data-id="src"]'); await want('the arrow still lists what a folder holds', `!!document.querySelector('[data-act=panel-crumb-file][data-id="src/main.txt"]')`); await cdp.eval(`bloodCode.event('layer-close', '', '')`)
      if (!await page()) return {ok:false, reason:'No page after the reload'}
      await want('it is there after a reload', `${tab('file:src')} && ${crumbs('alpha *src tide low.txt')}`)
      await cdp.eval(`bloodCode.event('panel-close', 'file:src', '')`); await want('it closes', `!(${tab('file:src')})`); for (const type of ['keyDown', 'keyUp']) await cdp.send('Input.dispatchKeyEvent', {type, key:'T', code:'KeyT', windowsVirtualKeyCode:84, modifiers:8 + await modKey(cdp)}); await want('and comes back with its crumbs', `${tab('file:src')} && ${crumbs('alpha *src tide low.txt')}`)
      await click(crumb('')); await want('the project shows the crumbs too', `${tab('files')} && ${crumbs('*alpha src tide low.txt')}`)
      await click(crumb('src/tide/low.txt')); await want('the last crumb leads back', `${tab('file:src/tide/low.txt')} && document.querySelectorAll('[data-panel-tab]').length === 1`)
      // Outside the project.
      await cdp.eval(`bloodCode.event('media-link', '/srv/charts/', '')`); await want('a link opens a folder of the machine', `${tab('file:/srv/charts')} && ${crumbs('srv *charts')} && !!${row('key.txt')} && !document.querySelector('[data-act=menu-panel-crumb]') && !document.querySelector('[aria-label="Expand all folders"]')`); await cdp.screenshot('folder-tabs-machine')
      await hit('north/'); await hit('north/fjord.txt'); await want('its files open whole and alone', `${tab('file:/srv/charts/north/fjord.txt')} && ${crumbs('srv charts north *fjord.txt')} && !document.querySelector('file-tree-container')`)
      await click(crumb('/srv')); await want('above it the next folder is chosen', `${tab('file:/srv')} && ${crumbs('*srv charts north fjord.txt')} && ${row('charts/')}?.getAttribute('aria-selected') === 'true'`)
      const asked = await (await fetch(baseUrl + '/e2e/folders')).json(); for (const one of ['/srv/charts ', '/srv/charts north', '/srv ']) if (!asked.includes(one)) bad.push('not asked: ' + one)
      return {ok:!bad.length && !cdp.pageErrors.length, bad, errors:cdp.pageErrors}
    } finally { await cdp.eval("['blood:closed', 'blood:panel'].forEach(k => localStorage.removeItem(k))").catch(() => {}); await post(baseUrl + '/e2e/reads'); await post(baseUrl + '/e2e/folders') }
  },

  // A book and a letter closed while their viewer still loads leave no worker behind.
  async viewerGone(cdp, baseUrl) {
    const {waitFor, loaded} = controls(cdp), left = {}
    await post(baseUrl + '/e2e/reads?is=1')
    try {
      for (const [name, file] of [['tide.epub', 'panel_book.js'], ['letter.docx', 'panel_office.js']]) {
        await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
        if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen") || !await loaded('panel_look.js')) return {ok:false, reason:'No page'}
        await cdp.eval(`(() => { const W = Worker, app = bloodCode, event = app.event, tab = 'file:${name}'; window.e2eWorkers = []; window.Worker = class extends W { constructor(u, o) { super(u, o); e2eWorkers.push(String(u)) } }
          app.event = (...a) => { const r = event(...a); if (a[0] === 'panel-look' && a[2].startsWith('size')) queueMicrotask(() => { window.e2eShut = true; event('panel-close', tab, '') }); return r }; event('panel-tab', tab, '') })()`)
        if (!await waitFor(`window.e2eShut && performance.getEntriesByType('resource').some(r => r.name.includes('/${file}') && r.responseEnd)`)) return {ok:false, reason:'Never closed: ' + name}
        await pause(500); left[name] = await cdp.eval('e2eWorkers')
      }
      return {ok:Object.values(left).every(l => !l.length) && !cdp.pageErrors.length, left, errors:cdp.pageErrors}
    } finally { await post(baseUrl + '/e2e/reads') }
  },

  async paletteNames(cdp, baseUrl) {
    const {waitFor, press} = controls(cdp)
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
    if (!await waitFor("!!document.querySelector('[data-input=draft]')?.pen")) return {ok:false, reason:'Missing composer'}
    await cdp.eval(`bloodCode.event('menu-palette', '', '')`)
    const read = () => cdp.eval(`(() => { const f = document.querySelector('[data-input=menus-pal]'), l = document.getElementById(f.getAttribute('aria-controls')), r = document.getElementById(f.getAttribute('aria-activedescendant')), on = [...document.querySelectorAll('[data-command-palette] [role=option][aria-selected=true]')]; return {field:f.role, open:f.ariaExpanded, focus:document.activeElement === f, list:l?.role, row:r?.id, right:on.length === 1 && on[0] === r && l.contains(r), rows:l?.querySelectorAll('[role=option][id^=palette-item-]').length} })()`)
    if (!await waitFor(`!!document.querySelector('#palette-item-1') && document.activeElement?.dataset.input === 'menus-pal'`)) return {ok:false, reason:'No rows'}
    const steps = [await read()]
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp']) { await press(key); steps.push(await read()) }
    await cdp.screenshot('palette-names')
    const ok = steps.every(s => s.field === 'combobox' && s.open === 'true' && s.focus && s.list === 'listbox' && s.right) && steps.map(s => s.row).join() === [0, 1, 2, 1].map(i => 'palette-item-' + i).join()
    await press('Escape')
    return {ok, steps}
  },

  // A start says what this device keeps in one order, the settings first, and says nothing of a filter that is empty.
  async startOrder(cdp, baseUrl) {
    const {waitFor} = controls(cdp), KEYS = ['t3code:client-settings:v1', 'blood:scopes', 'blood:hides', 'blood:editor'], names = ['menus-settings', 'menus-scopes', 'menus-hides', 'menus-editor-is']
    const deaf = await listen(cdp)
    const start = async () => { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor(`e2eSaid.some(s => s[0] === 'menus-editor-is')`); return cdp.eval(`[...new Set(e2eSaid.map(s => s[0]))].filter(n => ${JSON.stringify(names)}.includes(n))`) }
    const keep = (scopes, hides) => cdp.eval(`(() => { const v = ['{}', ${JSON.stringify(scopes)}, ${JSON.stringify(hides)}, 'cursor']; ${JSON.stringify(KEYS)}.forEach((k, i) => localStorage.setItem(k, v[i])); sessionStorage.removeItem('blood:scopes') })()`)
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      await keep('[]', '[]'); const empty = await start()
      await keep('["e2e-proj"]', '[]'); const full = await start()
      return {ok: empty.join() === 'menus-settings,menus-hides,menus-editor-is' && full.join() === names.join(), empty, full}
    } finally {
      await deaf()
      await cdp.eval(`${JSON.stringify(KEYS)}.forEach(k => localStorage.removeItem(k)); sessionStorage.removeItem('blood:scopes')`).catch(() => {})
    }
  },

  // The desktop app opens its window before the server of this computer is up. The page waits for that one, asks for a machine only when it takes very long, and takes it in when it comes.
  async lateServer(cdp, baseUrl) {
    const waitFor = (c, ms) => cdp.waitFor(c, ms).then(() => true, () => false), two = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second']), got = {}
    // `ms` is when the server is there, or a condition: once the program is loaded, the list of machines read before it is out of date.
    const visit = async (ms, far) => {
      const deaf = await listen(cdp, `localStorage.removeItem('blood:machine'); localStorage.setItem('blood:pairs', '${far ? JSON.stringify([{id:'env-e2e-far', label:'Far', http:'http://127.0.0.1:9', until:Date.now() + 1e9, token:'e2e'}]) : '[]'}'); window.desktopBridge = { getLocalEnvironmentEnabled: () => true, getLocalEnvironmentBearerToken: async () => 'e2e', getLocalEnvironmentBootstraps: () => [{ id: 'primary', label: 'Second', httpBaseUrl: '${two.url}', wsBaseUrl: '${two.url.replace('http', 'ws')}', ...(${typeof ms === 'string' ? ms : `performance.now() >= ${ms}`} ? { bootstrapToken: 'e2e' } : {}) }] }`)
      try {
        await cdp.goto(baseUrl + '/'); const said = n => `e2eSaid.some(s => s[0] === '${n}')`, box = "!!document.querySelector('[data-no-machine]')", asks = ms > 15000 && await waitFor(box, 20000)
        const up = await waitFor(`e2eSaid.some(s => s[0] === 'conn-up' && s[1] === 'env-e2e-two')`, 10000); await pause(300)
        return {asks, up, asked:await cdp.eval(said('machine-none')), box:await cdp.eval(box), elsewhere:await cdp.eval("e2eSaid.some(s => s[0] === 'conn-try' && s[1] !== 'env-e2e-two')")}
      } finally { await deaf() }
    }
    try {
      got.soon = await visit(2500); got.beside = await visit(2500, true); got.between = await visit('window.bloodCode', true); got.late = await visit(17000)
      const calm = v => v.up && !v.asked && !v.box && !v.elsewhere
      return {ok: calm(got.soon) && calm(got.beside) && calm(got.between) && got.late.asks && got.late.up && !got.late.box, ...got}
    } finally { two.proc.kill(); await cdp.goto(baseUrl + '/'); await cdp.eval("localStorage.removeItem('blood:pairs')").catch(() => {}); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); cdp.pageErrors.length = 0 }
  },

  // A new Blood Code is found while the app stays open: when the reader comes back after a while, not each time. A list that does not come leaves the button.
  async ownUpdate(cdp, baseUrl) {
    const waitFor = (c, ms = 10000) => cdp.waitFor(c, ms).then(() => true, () => false), two = await startServer('mock-server.mjs', ['--dist', distDir, '--env-id', 'env-e2e-two', '--label', 'Second', '--second']), got = {}, button = "!!document.querySelector('[data-sidebar-update] [aria-label=\"Update Blood Code to 99.0.0\"]')"
    const deaf = await listen(cdp, `{ const real = window.fetch, clock = Date.now; window.later = 0; window.asked = 0; window.newest = '1.0.0'; Date.now = () => clock() + window.later
      window.fetch = (url, how) => { if (String(url).includes('t3ext-manifest.json')) return Promise.resolve(Response.json({slug:'decocereus/blood-code'})); if (!String(url).includes('t3extensions.com')) return real(url, how)
        window.asked++; return newest ? Promise.resolve(Response.json({listings:[{slug:'decocereus/blood-code', t3Versions:['0.1.17'], install:{url:'https://x.test/v' + newest + '/blood-code.tar.gz'}}]})) : Promise.reject(Error('No line')) }
      window.desktopBridge = { isCustomFrontend: () => true, getUpdateState: async () => ({enabled:true, status:'up-to-date', currentVersion:'0.1.18'}), getLocalEnvironmentEnabled: () => true, getLocalEnvironmentBearerToken: async () => 'e2e', getLocalEnvironmentBootstraps: () => [{ id: 'primary', label: 'Second', httpBaseUrl: '${two.url}', wsBaseUrl: '${two.url.replace('http', 'ws')}', bootstrapToken: 'e2e' }] } }`)
    const back = async (minutes, newest) => { await cdp.eval(`window.later += ${minutes} * 60e3; window.newest = '${newest}'; dispatchEvent(new Event('focus'))`); await pause(300); return cdp.eval('asked') }
    try {
      await cdp.goto(baseUrl + '/'); got.first = await waitFor('asked === 1', 15000) && !await cdp.eval(button)
      got.soon = await back(5, '99.0.0') === 1
      got.later = await back(6, '99.0.0') === 2 && await waitFor(button)
      if (got.later) await cdp.screenshot('own-update')
      got.failed = await back(11, '') === 3; got.again = await back(0, '') === 4; got.stays = await waitFor(button)
      return {ok:Object.values(got).every(Boolean), ...got}
    } finally { two.proc.kill(); await deaf(); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); cdp.pageErrors.length = 0 }
  },

  // Addresses typed in the browser: a page that is nowhere says so, and a link with a prompt fills the message box, also over a thread, without sending.
  async linkAddresses(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, text = 'document.body.innerText', draft = "document.querySelector('[data-input=draft]').innerText"
    const sent = async () => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => /launchThread|dispatchCommand/.test(r.tag) && JSON.stringify(r.payload).includes('from a link')).length
    try {
      await cdp.goto(baseUrl + '/nowhere/at/all'); await want('not found', `${text}.includes('Page not found')`); await cdp.screenshot('address-lost')
      await click('[data-act=page-home]'); await want('goes home', `!${text}.includes('Page not found') && location.pathname === '/'`)
      await cdp.goto(baseUrl + '/new'); await want('no prompt', `${text}.includes('This link has no prompt.')`)
      await cdp.goto(baseUrl + '/new?repo=someone/nowhere&prompt=Hi'); await want('no project', `${text}.includes("You don't have someone/nowhere") && ${text}.includes('Use without project')`); await cdp.screenshot('address-missing')
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main?prompt=Words%20from%20a%20link'); await want('words', `${draft}.includes('Words from a link') && !location.search`)
      if (await sent()) bad.push('was sent by itself')
      return {ok: !bad.length, bad}
    } finally { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor("!!document.querySelector('[data-input=draft]')?.pen"); await cdp.eval("bloodCode.event('draft', '', '')").catch(() => {}); cdp.pageErrors.length = 0 }
  },

  // The app for phones: each store's button opens a code beside it, Escape closes it, and the link in it leads to the store.
  async storeCodes(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, pop = "document.querySelector('[data-r=layer] [data-slot=popover-popup]')"
    try {
      await cdp.goto(baseUrl + '/settings/about'); await want('loads', "!!document.querySelector('[data-act=menu-set-store][data-id=ios]')")
      for (const [id, name, place] of [['ios', 'App Store', 'apps.apple.com'], ['android', 'Google Play', 'play.google.com']]) {
        const button = `[data-act=menu-set-store][data-id=${id}]`; await cdp.eval(`document.querySelector('${button}').scrollIntoView({block:'center'})`); await click(button)
        await want(name, `${pop}.innerText.includes('Scan with your phone camera.') && !!${pop}.querySelector('svg[aria-label="${name} link"] path') && ${pop}.querySelector('a').host === '${place}'`)
        await want(name + ' is on the page', `(r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight)(${pop}.getBoundingClientRect())`)
        await cdp.screenshot('store-' + id); await press('Escape'); await want(name + ' closes', `!${pop}`)
      }
      return {ok: !bad.length, bad}
    } finally { await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main') }
  },

  // A project on two machines: the thread's menu takes an action over from the t3.json, and the page changes actions, repositories and worktree commands where they are.
  async projectsFar(cdp) { return ownPair(cdp, async ({own, far, click, waitFor, bad}) => {
    const sent = async (of, tag) => (await (await fetch(of.url + '/e2e/log')).json()).rpcLog.filter(r => r.tag === tag).map(r => r.payload)
    const until = async (name, test) => { for (const end = Date.now() + 8000; Date.now() < end; await pause(50)) if (await test()) return; bad.push(name) }
    const acts = async of => (await sent(of, 'server.updateSettings')).flatMap(p => p.patch.projectSettingsOverrides?.['proj-alpha']?.defaultProjectScripts ?? []).map(a => a.id)
    const type = async (input, text) => { await click(`[data-input=${input}]`); await cdp.send('Input.insertText', {text}) }
    const at = '2026-12-24T04:00:00.000Z', project = workspaceRoot => ({kind:'project.updated', project:{id:'proj-alpha', title:'alpha', workspaceRoot, createdAt:at, updatedAt:at, isScratch:false, repositoryIdentity:{canonicalKey:'github.com/e2e/alpha'}}})
    for (const [of, root] of [[own, '/tmp/e2e/one'], [far, '/srv/alpha']]) { await post(of.url + '/e2e/list', {changes:[project(root)]}); await post(of.url + '/e2e/t3json', {scripts:[{name:'Dev', command:'bun dev'}]}) }
    await cdp.goto(own.url + '/env-e2e-own/e2e-thread-main'); await waitFor(`e2eSaid.some(s => s[0] === 'fleet-up' && s[1] === 'env-e2e-two')`)
    await click('[aria-label="Choose project action"]'); await cdp.screenshot('actions-offered'); await click('[data-act=menus-act-import]')
    await until('the offered action was not taken over', async () => (await acts(own)).join() === 'dev'); if ((await acts(far)).length) bad.push('the other machine was changed too')
    if (!await waitFor(`!!document.querySelector('[aria-label="Run Dev"]')`)) bad.push('the action has no button')
    await cdp.goto(own.url + '/settings/projects'); await waitFor(`e2eSaid.some(s => s[0] === 'fleet-up' && s[1] === 'env-e2e-two')`)
    await click('[data-act=menu-set-scope]'); await click('[data-act=set-scope][data-id*="github.com/e2e/alpha"]')
    if (!await waitFor(`document.body.innerText.includes('Different actions across checkouts')`)) bad.push('different actions are not told')
    await cdp.screenshot('projects-far'); await click('[data-act=menu-home-act]'); await type('menus-act-name', 'Run tests'); await type('menus-act-command', 'bun test'); await click('[data-act=menus-act-save]')
    for (const of of [own, far]) await until('no new action on ' + (of === own ? 'this' : 'the other') + ' machine', async () => (await acts(of)).includes('run-tests'))
    if (!await waitFor(`!document.querySelector('[data-input=menus-act-name]')`)) bad.push('the window stays')
    await click('[data-act=home-untrack][data-id$="/srv/tools"]'); await until('the folder stays', async () => (await sent(far, 'projects.mutate')).some(p => p.untrackFolders?.[0] === '/srv/tools'))
    await click('[data-act=home-approve]'); await until('the command is not allowed', async () => (await sent(far, 'workspace.approveLayoutCommands')).length === 1)
    if ((await sent(own, 'projects.mutate')).length || (await sent(own, 'workspace.approveLayoutCommands')).length) bad.push('this machine was asked instead')
    await type('settings-find', 'translate to'); if (!await waitFor(`document.body.innerText.includes('Translate to English')`)) bad.push('the search does not find Translate to English')
    await cdp.screenshot('settings-find-translate')
  }) },

  // A saved view of both lists: chosen it has a star once the list is another, takes that over, and gets another name.
  async savedViews(cdp) { return ownPair(cdp, async ({own, click, waitFor, bad}) => {
    for (const [page, kind, search] of [['pull-requests', 'pullRequests', 'work-search'], ['issues', 'issues', 'work-isearch']]) {
      const want = async (name, condition) => { if (!await waitFor(condition)) bad.push(page + ': ' + name) }, VIEWS = '[data-act=menu-work-views]', star = `!!document.querySelector('${VIEWS} [aria-label="Modified view"]')`
      const type = async (input, text) => { await click(`[data-input=${input}]`); await cdp.send('Input.insertText', {text}) }
      await cdp.goto(own.url + '/' + page); await click(VIEWS); await click('[data-act=menu-work-view-save]'); await type('work-view-name', 'Mine'); await click('[data-r=layer] form button[type=submit]')
      await want('not chosen after it was saved', `document.querySelector('${VIEWS}')?.innerText.trim() === 'Mine' && !(${star})`)
      await type(search, 'boat'); await want('no star', star); await cdp.screenshot('saved-view-' + kind)
      await click(VIEWS); await click('[data-act=work-view-set]'); await want('the star stays', `!(${star}) && localStorage.getItem('t3.${kind}.savedViews')?.includes('boat')`)
      await click(VIEWS); await click('[data-act=menu-work-view-name]'); await type('work-view-name', ' too'); await click('[data-r=layer] form button[type=submit]')
      await want('the old name', `document.querySelector('${VIEWS}')?.innerText.trim() === 'Mine too' && localStorage.getItem('t3.${kind}.savedViews')?.includes('Mine too')`)
    }
  }) },

  // What the desktop app saved about other machines reaches Blood with its addresses as the browser writes them, and one that is no address as it is.
  async savedWays(cdp, baseUrl) {
    const {waitFor} = controls(cdp), way = (id, tag, connectionId) => ({ _tag: tag + 'ConnectionTarget', environmentId: id, label: id, ...(connectionId ? { connectionId } : {}) }), bearer = (connectionId, httpBaseUrl, wsBaseUrl) => ({ _tag: 'BearerConnectionProfile', ...(connectionId ? { connectionId } : {}), httpBaseUrl, wsBaseUrl })
    const kept = { targets: [way('odd', 'Bearer', 'c1'), way('bad', 'Bearer', 'c2'), way('loose', 'Bearer')], profiles: [bearer('', 'http://loose.test', 'ws://loose.test'), bearer('c1', 'HTTP://[0:0:0:0:0:0:0:1]:9/', 'ws://[0:0:0:0:0:0:0:1]:9/'), bearer('c2', 'ftp://bad.test', 'ws://bad.test')], credentials: [] }
    const deaf = await listen(cdp, `window.desktopBridge = { getConnectionCatalog: async () => ${JSON.stringify(JSON.stringify(kept))} }`)
    try {
      await cdp.goto(baseUrl + '/settings/connections')
      if (!await waitFor(`e2eSaid.some(s => s[0] === 'routing-ends' && s[2].includes('odd'))`)) return {ok:false, reason:'The ways were not told'}
      const all = JSON.parse(await cdp.eval(`e2eSaid.findLast(s => s[0] === 'routing-ends')[2]`)), of = id => all.find(w => w.target.environmentId === id)?.profile, odd = of('odd'), bad = of('bad')
      return {ok: odd?.httpBaseUrl === 'http://[::1]:9' && odd.wsBaseUrl === 'ws://[::1]:9' && bad?.httpBaseUrl === 'ftp://bad.test' && of('loose') === null, odd, bad, loose: of('loose')}
    } finally { await deaf() }
  },

  // ChatGPT for Codex: a connected plan is greeted once, however the window is closed, and an answer brought back in the address goes to its machine.
  async codexBack(cdp, baseUrl) {
    const {waitFor, press} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(`(() => { try { return ${c} } catch { return false } })()`)) bad.push(name) }, KEY = 't3:chatgpt-sharing-welcome:v1'
    const plan = is => post(`${baseUrl}/e2e/plan?is=${is}`), hello = `document.body.innerText.includes('Your ChatGPT plan is connected')`
    try {
      await plan(1); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await cdp.eval(`localStorage.removeItem('${KEY}')`)
      for (const look of ['blood', 't3']) {
        await cdp.eval(`localStorage.removeItem('${KEY}'); localStorage.setItem('blood:look', '${look}')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
        await want(look + ': the greeting', hello); await cdp.screenshot('chatgpt-hello-' + look); await press('Escape'); await want(look + ': it closes', `!(${hello}) && JSON.parse(localStorage.getItem('${KEY}')).length === 1`)
      }
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await want('the thread', `!!document.querySelector('[data-input=draft]')`); await pause(2500); if (await cdp.eval(hello)) bad.push('it came twice')
      const came = encodeURIComponent(JSON.stringify({environmentId:'env-e2e-local', instanceId:'codex', flowId:'flow-e2e', callbackUrl:'http://localhost:1455/auth/callback?code=c&state=s', returnHash:''}))
      await cdp.goto(baseUrl + '/settings/providers#codex-auth=' + came); await want('the address is clean', `!location.href.includes('codex-auth')`)
      let sent = []; for (let i = 0; i < 40 && !sent.length; i++) { sent = (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(l => l.tag === 'provider.auth.complete'); await pause(100) }
      if (sent.length !== 1) bad.push(`the answer was sent ${sent.length} times`)
      return {ok:!bad.length && await cdp.eval('window.bloodCodeErrors.length === 0'), bad}
    } finally { await plan(0); await cdp.eval(`['blood:look', '${KEY}'].forEach(k => localStorage.removeItem(k))`).catch(() => {}) }
  },

  // Broadcast mode covers what a viewer must not read, in text as it comes, across several spans, in fields and in what is private as a whole. The text itself stays.
  async broadcast(cdp, baseUrl) {
    const {waitFor} = controls(cdp), got = {}, KEYS = `['t3code:client-settings:v1', 'blood:broadcast'].forEach(k => localStorage.removeItem(k))`
    const covered = `[...(CSS.highlights.get('broadcast') ?? [])].map(r => r.startContainer.textContent.slice(r.startOffset, r.endOffset)).sort().join('|')`
    const draft = `document.querySelector('[data-input=draft]')`
    try {
      await cdp.eval(KEYS).catch(() => {}); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      if (!await waitFor(`!!${draft}?.pen`)) return {ok:false, reason:'Missing composer'}
      await cdp.eval(`${draft}.pen.set('Mail demo@example.org'), 0`); got.off = await cdp.eval(`!CSS.highlights.has('broadcast')`)
      await cdp.eval(`localStorage.setItem('t3code:client-settings:v1', '{"broadcastMode":true}')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      if (!await waitFor(`!!${draft}?.pen && CSS.highlights.has('broadcast')`)) return {ok:false, reason:'Not on', ...got}
      await cdp.eval(`${draft}.pen.set('Mail demo@example.org or 192.0.2.1'), 0`); got.typed = await waitFor(`${covered} === '192.0.2.1|demo@example.org'`)
      got.kept = await cdp.eval(`${draft}.innerText.trim() === 'Mail demo@example.org or 192.0.2.1'`)
      await cdp.screenshot('broadcast'); await cdp.eval(`${draft}.pen.set(''), 0`); got.gone = await waitFor(`${covered} === ''`)
      got.spans = await cdp.eval(`(async () => {
        const box = document.body.appendChild(document.createElement('div')); box.innerHTML = '<p>demo@<b>example.org</b></p><input><input data-broadcast-field value="x"><i data-broadcast-private>x</i>'
        const [field, whole] = box.querySelectorAll('input'); field.value = 'sk-ant-api03-fakeSecret'; field.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 50))
        const dots = e => getComputedStyle(e).webkitTextSecurity === 'disc', all = ${covered}, ok = all === 'demo@|example.org' && dots(field) && dots(whole) && getComputedStyle(box.querySelector('i')).visibility === 'hidden'
        box.remove(); await new Promise(r => setTimeout(r, 50)); return ok && ${covered} === '' })()`)
      await cdp.eval(`localStorage.setItem('t3code:client-settings:v1', '{}')`); await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      got.ends = await waitFor(`!!${draft}?.pen && !CSS.highlights.has('broadcast') && localStorage.getItem('blood:broadcast') === null`)
      got.errors = await cdp.eval('window.bloodCodeErrors.length') === 0
      return {ok:Object.values(got).every(v => v === true), ...got}
    } finally { await cdp.eval(KEYS).catch(() => {}) }
  },

  // The ways to another thread beside a plain click, a closed tab after a reload, and what waits on the icon of the tab.
  async sideWays(cdp, baseUrl) {
    const {click, waitFor} = controls(cdp), got = {}, at = id => baseUrl + '/env-e2e-local/' + encodeURIComponent(id), main = at('e2e-thread-main')
    const ready = () => waitFor("!!document.querySelector('[data-input=draft]')?.pen"), up = '[data-r=crumb] [data-act=talk-up]', side = `[data-act=talk-side][data-side=""]`, tab = `document.querySelector('[data-side-chat-pane] iframe')`
    const mouse = async (selector, button) => { const {x, y} = await cdp.eval(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x + r.width / 2, y:r.y + r.height / 2} })()`); for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', {type, x, y, button, buttons:type === 'mousePressed' ? (button === 'right' ? 2 : 4) : 0, clickCount:1}) }
    const shows = (...words) => waitFor(`(() => { const t = document.querySelector('[data-r=layer]')?.innerText ?? ''; return ${JSON.stringify(words)}.every(w => t.includes(w)) })()`)
    try {
      await cdp.goto(at(THREAD_SUB)); if (!await ready() || !await waitFor(`!!document.querySelector('${up}')?.offsetWidth`)) return {ok:false, reason:'No parent above the conversation'}
      got.named = await cdp.eval(`document.querySelector('${up}').ariaLabel.startsWith('Open parent thread: ')`)
      await mouse(up, 'right'); got.parentMenu = await shows('Archive thread') && await cdp.eval("!document.querySelector('[data-r=layer]').innerText.includes('Find in thread')"); await cdp.screenshot('side-ways-parent')
      await cdp.eval("void bloodCode.event('layer-close')"); await click(up); got.parentOpens = await waitFor("location.pathname.endsWith('e2e-thread-main')")
      const open = async () => { await waitFor("!!document.querySelector('[data-act=talk-kin-prev]')?.offsetWidth"); if (!await cdp.eval(`!!document.querySelector('${side}')?.offsetWidth`)) await click('[data-act=talk-kin-prev]'); return waitFor(`!!document.querySelector('${side}')?.offsetWidth`) }
      if (!await open()) return {ok:false, reason:'No subagent to open', ...got}
      await mouse(side, 'right'); got.sideMenu = await shows('Open in side panel', 'Open in main view'); await cdp.screenshot('side-ways-menu')
      await click('[data-r=layer] [role=menuitem]'); got.beside = await waitFor(`!!${tab}`) && await cdp.eval("location.pathname.endsWith('e2e-thread-main')")
      await cdp.eval(`void bloodCode.event('panel-close', 'chat:' + ${JSON.stringify(THREAD_SUB)}, '')`); got.closed = await waitFor(`!${tab} && (localStorage.getItem('blood:closed') ?? '').includes('chat:')`)
      await cdp.goto(main); await ready(); await open()
      const mac = await cdp.eval("/mac/i.test(navigator.platform)")
      for (const type of ['keyDown', 'keyUp']) await cdp.send('Input.dispatchKeyEvent', {type, key:'T', code:'KeyT', windowsVirtualKeyCode:84, modifiers:8 + (mac ? 4 : 2)})
      got.reopened = await waitFor(`!!${tab}`); await cdp.screenshot('side-ways-reopened')
      const icon = "document.querySelector('link[rel=icon]')?.sizes.value === '64x64'"
      await cdp.eval(`(async () => { window.Notification = Object.assign(class extends EventTarget { close() {} }, { permission: 'granted' }); Object.defineProperty(document, 'hasFocus', { value: () => false, configurable: true })
        const { extra } = await import(performance.getEntriesByType('resource').find(r => r.name.includes('/main.js')).name); extra.note(JSON.stringify({ mode: 'notifications', kind: 'completion', place: 'x', id: 'y', title: 'Done', text: '' })) })()`)
      got.counted = await cdp.eval(icon); await cdp.eval("void dispatchEvent(new Event('focus'))"); got.plain = !await cdp.eval(icon)
      got.errors = await cdp.eval('(window.bloodCodeErrors ?? []).length') === 0
      return {ok:Object.values(got).every(Boolean), ...got}
    } finally { await cdp.eval("['blood:closed', 'blood:panel'].forEach(k => localStorage.removeItem(k))").catch(() => {}) }
  },

  // On Windows the app shows the notes of threads, with a stand-in for it here: what it is given, a click that opens the thread, what it cannot show, and what it kept over a reload.
  async appNotes(cdp, baseUrl) {
    const {waitFor} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, KEY = 't3code:client-settings:v1', env = 'env-e2e-local', main = 'e2e-thread-main', soon = Date.now() + 1e9
    await cdp.goto(`${baseUrl}/${env}/${main}`); const was = await cdp.eval(`localStorage.getItem('${KEY}')`), deaf = await listen(cdp, `if (parent === window) {
      localStorage.setItem('${KEY}', JSON.stringify({...JSON.parse(localStorage.getItem('${KEY}') || '{}'), notificationMode:'notifications'}))
      const app = window.e2eApp = {shown:[], closed:[], ready:0, takes:true}, web = window.e2eWeb = []
      const bridge = {getClientPlatform:() => 'win32', setNotificationBadge:async b => { app.badge = b.count }, revealWindow:async () => {}, threadNotifications:{show:async n => { app.shown.push(n); return app.takes }, close:async id => { app.closed.push(id) }, setReady:async on => { app.ready += on ? 1 : 0 }, onEvent:f => { app.tell = f; return () => {} }}}
      Object.defineProperty(window, 'desktopBridge', {configurable:true, get:() => Error().stack.includes('/prefs.js') ? bridge : undefined}); document.hasFocus = () => false
      window.Notification = Object.assign(class extends EventTarget { constructor(title) { super(); web.push(title) } close() {} }, {permission:'granted'}) }`)
    const note = (id, title) => cdp.eval(`import('./main.js').then(({extra}) => extra.note(${JSON.stringify(JSON.stringify({mode:'notifications', kind:'completion', env, place:'', id, up:'', visited:5, title, text:'A thread'}))}))`), last = 'e2eApp.shown.at(-1)'
    try {
      await cdp.goto(`${baseUrl}/${env}/${encodeURIComponent(THREAD_SUB)}`); await want('the app is told once that the page listens', '!!window.e2eApp && e2eApp.ready === 1')
      await note(main, 'Done'); await want('the app shows it', `e2eApp.shown.length === 1 && /^[a-f0-9]{16}$/.test(${last}.tag) && ${last}.id.length === 36 && ${last}.environmentId === '${env}' && ${last}.threadId === '${main}' && ${last}.sideChatParentId === null && ${last}.completion && ${last}.visitedAtMs === 5 && !e2eWeb.length && e2eApp.badge === 1`)
      await note(main, 'Again'); await want('a new one takes the place of the last', `e2eApp.shown.length === 2 && e2eApp.closed[0] === e2eApp.shown[0].id && e2eApp.shown[0].tag === ${last}.tag && e2eApp.badge === 1`)
      await cdp.eval(`e2eApp.tell({type:'activated', target:{id:${last}.id, environmentId:'${env}', threadId:'${main}', sideChatParentId:null}})`); await want('a click opens the thread', `location.pathname.endsWith('/${main}') && e2eApp.badge === 0`)
      await cdp.eval('e2eApp.takes = false'); await note(main, 'Refused'); await want('one the app does not take is shown by the page', `e2eWeb.join() === 'Refused' && e2eApp.badge === 1`)
      await cdp.eval('e2eApp.takes = true'); await note('e2e-other', 'Late'); await cdp.eval(`e2eApp.tell({type:'failed', notification:${last}})`); await want('and one that failed later', `e2eWeb.join() === 'Refused,Late' && e2eApp.badge === 2`)
      await cdp.eval(`dispatchEvent(new Event('focus'))`); await want('all go when the reader is back', 'e2eApp.badge === 0')
      await cdp.eval(`e2eApp.tell({type:'restore', notifications:[{id:'kept', tag:'a', environmentId:'${env}', threadId:'${main}', visitedAtMs:${soon}}, {id:'gone', tag:'b', environmentId:'${env}', threadId:'no-such-thread', visitedAtMs:null}]})`); await want('what the app kept is known again, and goes when its thread is gone', `e2eApp.closed.includes('gone') && !e2eApp.closed.includes('kept') && e2eApp.badge === 1`)
      await cdp.eval(`dispatchEvent(new Event('focus'))`); await want('the kept one goes too', `e2eApp.closed.includes('kept') && e2eApp.badge === 0`)
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: cdp.pageErrors}
    } catch (e) { return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { await deaf(); await cdp.eval(was === null ? `localStorage.removeItem('${KEY}')` : `localStorage.setItem('${KEY}', ${JSON.stringify(was)})`).catch(() => {}) }
  },

  // What comes back late belongs to the message it was asked for. The app's answers are given here, by a stand-in for it.
  async lateAnswers(cdp, baseUrl) {
    const {waitFor} = controls(cdp), bad = [], want = async (name, c) => { if (!await waitFor(c)) bad.push(name) }, main = 'e2e-thread-main', PEN = `document.querySelector('[data-input=draft]')?.pen`, shot = `document.querySelector('[aria-label="Preview image.png"]')`
    const deaf = await listen(cdp, `{ const asked = window.e2eAsked = [], bridge = {takeWslImagePaste:() => new Promise(ok => asked.push(ok)), getPathForFile:() => '/w/a.bin', getLocalEnvironmentBootstraps:() => [{id:'wsl', runningDistro:'Ubuntu', httpBaseUrl:null, bootstrapToken:null}]}
      Object.defineProperty(window, 'desktopBridge', {configurable:true, get:() => /\\/(wsl|comp_files)\\.js/.test(Error().stack) ? bridge : undefined}) }`)
    const open = async id => { await cdp.eval(`bloodCode.event('open', '${id}', '')`); await want('the thread ' + id, `decodeURIComponent(location.pathname).endsWith('/${id}') && !!${PEN}`) }
    const paste = () => cdp.eval(`document.querySelector('[data-input=draft]').dispatchEvent(Object.assign(new ClipboardEvent('paste', {clipboardData:new DataTransfer(), bubbles:true, cancelable:true}), {real:true}))`)
    const png = `(async () => { const c = new OffscreenCanvas(20, 20); c.getContext('2d').fillRect(0, 0, 20, 20); return new Uint8Array(await (await c.convertToBlob()).arrayBuffer()) })()`, off = `e2eSaid.filter(s => s[0] === 'comp-prep-off').length`
    try {
      await cdp.goto(`${baseUrl}/env-e2e-local/${main}`); if (!await waitFor(`!!${PEN} && !!window.e2eAsked`)) throw Error('No message box')
      await paste(); await want('the app is asked for the picture', 'e2eAsked.length === 1'); await open(THREAD_SUB)
      await cdp.eval(`${png}.then(e2eAsked[0])`); await want('the picture came', `${off} === 2`); await pause(150); if (await cdp.eval(`!!${shot}`)) bad.push('the thread that is open now got it')
      await open(main); await want('the one it was pasted in has it', `!!${shot}`); await cdp.screenshot('late-picture')
      await paste(); await cdp.eval('e2eAsked[1](null)'); await want('an empty clipboard holds nothing back', `${off} === 3`)
      // A server of WSL that only starts has no address yet.
      await cdp.eval(`import('./comp_files.js').then(({held}) => import('./main.js').then(({extra}) => { const was = window.bloodCodeServer; window.bloodCodeServer = 'http://10.0.0.9:1'; held.set('e2e-no', new File(['x'], 'a.bin')); extra['file-no']('e2e-no\\nNo room for it'); setTimeout(() => { window.bloodCodeServer = was }, 50) }))`)
      await want('a file that is not taken says so', `e2eSaid.some(s => s[0] === 'talk-note-pill-wrong' && s[1] === 'No room for it')`)
      return {ok: !bad.length && !cdp.pageErrors.length, bad, errors: cdp.pageErrors}
    } catch (e) { return {ok:false, bad: [...bad, e.message.split('\n')[0]]} } finally { await deaf() }
  },

  // Every button and handle that carries no `data-act` of its own must be heard by something: it is pressed with the mouse, and a press that neither a
  // script takes, nor Blood hears, nor the page shows twice is one that does nothing.
  async bareButtons(cdp, baseUrl) {
    const {waitFor} = controls(cdp), dead = [], seen = new Set(), ask = (path, body) => post(baseUrl + '/e2e/' + path, body); let pressed = 0
    const watch = `{ window.e2eTook = 0; window.open = () => null
      for (const [of, name] of [[Event.prototype, 'preventDefault'], [Event.prototype, 'stopPropagation'], [Event.prototype, 'stopImmediatePropagation'], [Element.prototype, 'setPointerCapture']]) { const was = of[name]; of[name] = function (...a) { if (!(this instanceof Event) || /^(click|pointerdown|mousedown|pointerup)$/.test(this.type)) window.e2eTook++; return was.apply(this, a) } }
      window.e2eBare = () => [...document.querySelectorAll('button,[role=button],[data-card-grip],[data-layout-key]')].filter(e => !e.closest('[data-act]') && e.type !== 'submit' && !e.matches(':disabled,[aria-disabled=true]') && !e.closest('[inert]') && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 1)
      window.e2eSign = e => [e.localName, e.getAttribute('aria-label') ?? e.textContent.trim().slice(0, 40), [...e.attributes].map(a => a.name).filter(a => a.startsWith('data-')).join(' '), e.className].join('|').replace(/\\d+/g, '#') }`
    const stop = await listen(cdp, watch)
    // Presses the button with this sign. "" when it is gone or covered, "dead" when nothing came of it, and what came of it otherwise.
    const once = async sign => {
      const at = await cdp.eval(`(async () => { const e = e2eBare().find(e => e2eSign(e) === ${JSON.stringify(sign)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', behavior: 'instant' }); await new Promise(r => setTimeout(r, 30))
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return e.contains(document.elementFromPoint(x, y)) ? { x, y } : null })()`)
      if (!at) return ''
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at }); await pause(60)
      await cdp.eval(`window.e2eTook = 0; e2eSaid.length = 0; window.e2eMoved = 0; window.e2eEye?.disconnect(); (window.e2eEye = new MutationObserver(l => { e2eMoved += l.filter(m => !m.target.closest?.('[data-tip],[role=tooltip]')).length })).observe(document.getElementById('root'), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-expanded', 'aria-pressed', 'aria-selected', 'data-open', 'open', 'hidden'] })`)
      for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', { type, ...at, button: 'left', clickCount: 1 })
      await pause(90)
      return cdp.eval("e2eTook ? 'taken' : e2eSaid.some(s => !/^(at|now|tick)$/.test(s[0])) ? 'told' : e2eMoved ? 'shown' : 'dead'")
    }
    const look = async (name, url, ready, page = '') => {
      const open = async () => { await cdp.goto(baseUrl + url); await waitFor(ready); if (page) await cdp.eval(`void bloodCode.event('page', ${JSON.stringify(page)}, '')`); await pause(350) }
      await open()
      for (const sign of await cdp.eval('e2eBare().map(e2eSign)')) {
        if (seen.has(sign)) continue
        seen.add(sign)
        let got = await once(sign); if (!got) { seen.delete(sign); continue }
        // What moved may have moved by itself: then it has to do so again.
        if (got === 'shown') got = await once(sign) || got
        pressed++; if (got === 'dead') dead.push(name + ': ' + sign.split('|').slice(0, 3).join('|'))
        await open()
      }
    }
    const thread = '/env-e2e-local/e2e-thread-main', pen = "!!document.querySelector('[data-input=draft]')?.pen", any = "document.getElementById('root').textContent.length > 40"
    try {
      for (const name of ['talk', 'work', 'list']) { await ask('scene?is=' + name); await look(name, thread, `document.querySelector('[data-r=rows]')?.textContent.includes('${SCENES[name].end}') && ${pen}`) }
      await ask('scene')
      await look('start', '/', any); await look('agents', '/agents', any)
      for (const page of ['usage', 'pull-requests', 'issues', ...['', '/general', '/appearance', '/chat', '/diffs', '/keybindings', '/voice', '/snap-shot', '/providers', '/tools', '/threads', '/browser', '/devices', '/scheduled-tasks', '/projects', '/source-control', '/worktrees', '/connections', '/access', '/secrets', '/maintenance', '/labs', '/blood-code', '/about', '/archived', '/diagnostics', '/open-source-licenses'].map(p => 'settings' + p)]) await look(page, thread, pen, page)
      return { ok: !dead.length && pressed > 0 && !cdp.pageErrors.length, pressed, dead }
    } finally { await stop(); await ask('scene'); await cdp.goto(baseUrl + thread) }
  },

  // The notices at the top right, with a real mouse and real keys.
  async toastStack(cdp, baseUrl) {
    const {click, waitFor, loaded, press} = controls(cdp), got = {}, say = (kind, what) => cdp.eval(`void bloodCode.event('say', ${JSON.stringify(kind)}, ${JSON.stringify(what)})`)
    const all = '[data-slot=toast-viewport] > [data-toast]:not([data-ending-style])', away = () => cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 400, y: 600 })
    const place = (n, more = '') => cdp.eval(`(() => { const e = document.querySelectorAll('${all}')[${n}]${more}, r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, top: r.top, right: innerWidth - r.right } })()`)
    await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main'); await waitFor("!!document.querySelector('[data-input=draft]')?.pen"); await loaded('toasts.js'); await away()
    for (const n of [1, 2, 3, 4]) await say('error', `Boat ${n} leaks\nWater in hull ${n}.`)
    got.four = await waitFor(`document.querySelectorAll('${all}').length === 4`); await pause(600)
    got.front = await cdp.eval(`(() => { const f = document.querySelectorAll('${all}'), shown = [...f].filter(e => +getComputedStyle(e).opacity > 0); return f[0].textContent.includes('Boat 4') && shown.length === 3 })()`)
    const corner = await place(0); got.corner = corner.top < 120 && corner.right > 0 && corner.right < 60
    got.noWayBack = await cdp.eval("!document.querySelector('[data-r=notice]').textContent.includes('Back to T3 Code')")
    // Over them they open, and their time stands still.
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: corner.x, y: corner.y }); await pause(700)
    got.open = await cdp.eval(`(() => { const r = [...document.querySelectorAll('${all}')].map(e => e.getBoundingClientRect()); return r[1].top >= r[0].bottom - 1 && r[2].top >= r[1].bottom - 1 })()`)
    await pause(5200); got.waits = await cdp.eval(`document.querySelectorAll('${all}').length === 4`)
    await cdp.eval("navigator.clipboard.writeText = async v => { window.e2eCopied = v }")
    await click(`${all} [aria-label="Copy error"]`); got.copy = await waitFor("window.e2eCopied === 'Water in hull 4.' && !!document.querySelector('[aria-label=\"Copied error\"]')")
    // A swipe to the right puts the first away.
    const at = await place(0, ".querySelector('[data-slot=toast-icon]')"); await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y }); await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', clickCount: 1 })
    for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x + i * 12, y: at.y, button: 'left', buttons: 1 })
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x + 72, y: at.y, button: 'left', clickCount: 1 })
    got.swipe = await waitFor(`document.querySelectorAll('${all}').length === 3 && !document.querySelector('${all}').textContent.includes('Boat 4')`)
    await click(`${all} [data-act=toast-off]`); got.close = await waitFor(`document.querySelectorAll('${all}').length === 2`)
    // F6 goes there from the message, Tab to the first, Escape puts it away.
    await away(); await click('[data-input=draft]')
    for (const type of ['rawKeyDown', 'keyUp']) await cdp.send('Input.dispatchKeyEvent', { type, key: 'F6', code: 'F6', windowsVirtualKeyCode: 117 })
    got.f6 = await cdp.eval("document.activeElement?.dataset.slot === 'toast-viewport'")
    await press('Tab'); await press('Escape'); got.escape = await waitFor(`document.querySelectorAll('${all}').length === 1`)
    await press('Escape'); got.none = await waitFor(`!document.querySelector('${all}')`)
    await say('success', 'Boat is dry'); got.comes = await waitFor(`!!document.querySelector('${all}[data-type=success]')`); got.goes = await waitFor(`!document.querySelector('${all}')`)
    return { ok: Object.values(got).every(Boolean) && !cdp.pageErrors.length, ...got }
  },

  // A skill after a colon goes in as its words, a recording is a player in the message box, and a problem with T3 Code opens a thread with its playbook.
  async chatHelps(cdp, baseUrl) {
    const {click, waitFor, press} = controls(cdp), got = {}, draft = `document.querySelector('[data-input=draft]')`
    const asked = async tag => (await (await fetch(baseUrl + '/e2e/log')).json()).rpcLog.filter(r => r.tag === tag)
    const sent = async () => (await asked('orchestration.dispatchCommand')).filter(r => r.payload?.type === 'message.dispatch').length, before = await sent()
    await post(baseUrl + '/e2e/helps?is=1'); await post(baseUrl + '/e2e/mute?tags=attachments.createUploadUrl')
    try {
      await cdp.goto(baseUrl + '/env-e2e-local/e2e-thread-main')
      if (!await waitFor(`!!${draft}?.pen`)) return {ok:false, reason:'Missing composer'}
      await click('[data-input=draft]'); await cdp.send('Input.insertText', {text:'First at 12:30'}); await pause(150)
      got.time = await cdp.eval(`!document.body.textContent.includes('Tide Check')`)
      await cdp.send('Input.insertText', {text:' :tide'}); got.list = await waitFor(`document.body.textContent.includes('Tide Check')`)
      await cdp.screenshot('chat-helps-skill'); await press('Enter')
      got.words = await waitFor(`${draft}.innerText.includes('First at 12:30 Look at the tide first.') && !${draft}.innerText.includes(':tide') && !${draft}.innerText.includes('name: tide-check')`)
      got.unsent = await sent() === before

      await cdp.eval(`${draft}.pen.set(''), 0`)
      await cdp.eval(`(() => { const n = 32000, b = new DataView(new ArrayBuffer(44 + n * 2)), at = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)))
        at(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); at(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); at(36, 'data'); b.setUint32(40, n * 2, true)
        for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.sin(i / 9) * 9000 * i / n, true)
        const d = new DataTransfer(); d.items.add(new File([b], 'recording-1766476800000.wav', { type: 'audio/wav' })); ${draft}.dispatchEvent(new DragEvent('drop', { dataTransfer: d, bubbles: true, cancelable: true })) })()`)
      const chip = `[data-input=draft] [data-voice]`, play = chip + ' [data-voice-play]', slider = `document.querySelector('${chip} [data-voice-at]')`
      got.player = await waitFor(`document.querySelector('${play}')?.ariaLabel === 'Play recording' && !document.querySelector('${play}').disabled && document.querySelector('${chip} [data-voice-time]').textContent === '0:02'`)
      got.bars = await waitFor(`(() => { const b = [...document.querySelectorAll('${chip} [data-voice-bars-of] > span')].map(e => e.getBoundingClientRect().height); return b.length === 36 && b[35] > b[2] + 8 })()`)
      await cdp.screenshot('chat-helps-voice'); await click(play); got.plays = await waitFor(`document.querySelector('${play}')?.ariaLabel === 'Pause recording' && ${slider}.value > 0`)
      await click(play); got.pauses = await waitFor(`document.querySelector('${play}')?.ariaLabel === 'Play recording'`)
      await cdp.eval(`${slider}.focus()`); await press('ArrowLeft'); got.back = await cdp.eval(`+${slider}.value === 0`)
      await click(`${chip} [aria-label="Discard recording"]`); got.gone = await waitFor(`!document.querySelector('${chip}')`)

      await cdp.eval(`bloodCode.event('menu-palette', '', '')`)
      if (!await waitFor(`document.activeElement?.dataset.input === 'menus-pal'`)) return {ok:false, reason:'No palette', ...got}
      await cdp.send('Input.insertText', {text:'Triage'}); await waitFor(`document.querySelector('[data-command-palette] [role=option][aria-selected=true]')?.textContent.includes('Triage an issue')`); await press('Enter')
      got.triage = await waitFor(`document.querySelector('[data-triage-hero]')?.textContent.includes('What went wrong?') && ${draft}.innerText.includes('triage-playbook.md')`)
      got.once = (await asked('server.prepareTriage')).length === 1; await cdp.screenshot('chat-helps-triage')
      await cdp.eval(`${draft}.pen.set(''), bloodCode.event('draft', '', ''), 0`); got.plain = await waitFor(`!document.querySelector('[data-triage-hero]')`)
      const errors = await cdp.eval('window.bloodCodeErrors')
      return {ok:Object.values(got).every(v => v === true) && !errors.length, ...got, errors}
    } finally { await post(baseUrl + '/e2e/helps?is=0'); await post(baseUrl + '/e2e/mute?tags=') }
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

// Each worker has a server and a browser of its own, so tests that change what the server holds or the page keeps never meet.
const wanted = suiteFilter === 'all' ? Object.keys(SUITES) : suiteFilter.split(',').map(s => s.trim())
for (const name of wanted) if (!SUITES[name]) throw new Error(`Unknown suite: ${name}`)
// The longest first, so that none of them is left to run alone at the end.
const LONG = ['bareButtons', 'scenes', 'groupIconControls', 'lostSeat', 'mobileSidebar', 'panelResize', 'settingsKeys', 'lostWork', 'narrowDetails', 'firstSend', 'farRows', 'cite', 'usage', 'activity', 'appearance', 'groups', 'menuKeys']
const rank = name => { const i = LONG.indexOf(name); return i < 0 ? LONG.length : i }
// These look at the very first frame, which comes too early on a busy machine: they run after all others, with nothing beside them.
const ALONE = new Set(['bootDrop', 'bootPicture'])
// --share 2/3 is the second of three shares, for a machine of its own. The long ones are dealt out first, and what runs alone goes to the last share.
const [share, shares] = arg('--share', '1/1').split('/').map(Number)
if (!(Number.isInteger(share) && Number.isInteger(shares) && share >= 1 && share <= shares)) throw new Error('Which share? Like 2/3.')
const dealt = [...wanted.filter(n => !ALONE.has(n)).sort((a, b) => rank(a) - rank(b)), ...wanted.filter(n => ALONE.has(n))]
const names = shares === 1 ? wanted : dealt.filter((n, i) => (ALONE.has(n) ? shares : i % shares + 1) === share)
// A given server or browser, and a recording of calls, are one thing that all tests share: they stay in one tab.
const jobs = externalUrl || externalCdp || callsFile ? 1 : Math.max(1, Math.min(names.length, Number(arg('--jobs', '1')) || 1))
const all = names.map((name, i) => [name, i]), queue = jobs > 1 ? all.filter(([n]) => !ALONE.has(n)).sort((a, b) => rank(a[0]) - rank(b[0])) : all
const last = jobs > 1 ? all.filter(([n]) => ALONE.has(n)) : []
const report = { startedAt: new Date().toISOString(), baseUrl: externalUrl, wasmBytes: 0, jobs, suites: {} }, results = []

async function worker(others) {
  let mock = null, browser = null, cdp = null
  try {
    const baseUrl = externalUrl || (mock = await startServer('mock-server.mjs', ['--dist', distDir])).url
    const health = await (await fetch(`${baseUrl}/e2e/health`)).json()
    if (!health.ok) throw new Error(`Server health check failed: ${JSON.stringify(health)}`)
    report.baseUrl ||= baseUrl; report.wasmBytes = health.wasmBytes

    const wsUrl = externalCdp || (browser = await startBrowser()).wsUrl
    cdp = new Page(wsUrl)
    await cdp.connect()

    const run = async ([name, at]) => {
      // What the one before kept in the browser is not for this one. A server or browser that was given keeps what it has.
      if (!externalUrl && !externalCdp) { await cdp.send('Page.navigate', { url: 'about:blank' }); await cdp.send('Storage.clearDataForOrigin', { origin: new URL(baseUrl).origin, storageTypes: 'all' }); await pause(250) }
      const t0 = performance.now()
      // One that never ends is named, and does not take the time of the whole job.
      let late; const end = new Promise((_, no) => { late = setTimeout(() => no(new Error(`no end after three minutes, asked last: ${[...cdp.pending.values()].map(p => p.what).join(' | ') || 'nothing'}`)), 180000) })
      const result = await Promise.race([SUITES[name](cdp, baseUrl), end]).finally(() => clearTimeout(late)).catch(e => { throw new Error(`[${name}] broke off: ${e?.message ?? e}`, { cause: e }) })
      const ms = Math.round(performance.now() - t0)
      const noUncaught = cdp.pageErrors.length === 0
      const ok = Boolean(result?.ok) && noUncaught
      results[at] = [name, { ...result, ok, ms, pageErrors: cdp.pageErrors }]
      console.log(`${ok ? 'PASS' : 'FAIL'} [${name}] (${ms}ms) ${JSON.stringify(result)}`)
      if (callsFile) { await noteStarts(cdp, baseUrl); cdp.pageErrors.length = 0 }
    }
    while (queue.length) await run(queue.shift())
    if (others) { await others; while (last.length) await run(last.shift()) }
  } catch (e) {
    // Something broke, which is more than a test that fails: the others stop after the test they are in.
    queue.length = last.length = 0
    throw e
  } finally {
    cdp?.close()
    if (browser?.proc) { try { browser.proc.kill('SIGTERM'); browser.proc.stderr.destroy(); browser.proc.stdout.destroy() } catch { } }
    if (browser?.profileDir) { try { rmSync(browser.profileDir, { recursive: true, force: true }) } catch { } }
    if (mock?.proc) { try { mock.proc.kill('SIGTERM'); mock.proc.stderr.destroy(); mock.proc.stdout.destroy() } catch { } }
  }
}

// All of them clean up before a failure is told.
const beside = Array.from({ length: jobs - 1 }, () => worker())
const broken = (await Promise.allSettled([worker(Promise.allSettled(beside)), ...beside])).find(r => r.status === 'rejected')
if (broken) throw broken.reason

for (const [name, result] of results) report.suites[name] = result
const passed = results.filter(([, r]) => r.ok).length
report.summary = { passed, failed: results.length - passed, total: results.length }
if (evidenceDir) {
  mkdirSync(evidenceDir, { recursive: true })
  writeFileSync(join(evidenceDir, 'e2e-report.json'), JSON.stringify(report, null, 2))
}
console.log(`\nE2E Summary: ${passed}/${results.length} suites passed.`)
process.exitCode = passed < results.length ? 1 : 0
