import './press.js'; import './popped.js'; import { boot } from './shell.js'; import { load } from './program.js'; import { wearCss } from './themecss.js'; import { enable, coming, lost, machines, pair, place, request, served, sit, unpair } from './link.js'; import { arrived, hash, usePaths, write } from './address.js'; import * as page from './front.js'; import { lights, reveal } from './reveal.js'; import { wear } from './side_width.js'
// A reader who shares the screen is covered before anything is drawn.
try { if (localStorage.getItem('blood:broadcast')) import('./broadcast.js') } catch { }
const doc = document.documentElement, sheet = new CSSStyleSheet(); document.adoptedStyleSheets = [sheet]
// How tall the message box and the status over it are. Only the space under the conversation and the way back to its end use this, so only they
// are told: on the root element every line typed would restyle the whole page. So would a rule here that ends in `*`.
const below = new CSSStyleSheet(), high = {}; document.adoptedStyleSheets.push(below)
export const under = (name, px, at = '[data-r=rows] [style*="--chat-tail"],[data-r=end]') => { const own = high[at] ??= {}; if (own[name] === px) return; own[name] = px; below.replaceSync(Object.entries(high).map(([at, own]) => `${at}{${Object.entries(own).map(([k, n]) => `${k}:${n}px;`).join('')}}`).join('')) }
// Splits at the first line break. Saves a blob, or what is at an address, as a file.
export const cut = v => { const i = v.indexOf('\n'); return [v.slice(0, i), v.slice(i + 1)] }
export const save = (name, blob) => { const a = document.createElement('a'); a.href = typeof blob === 'string' ? blob : URL.createObjectURL(blob); a.download = name; a.click(); if (typeof blob !== 'string') setTimeout(() => URL.revokeObjectURL(a.href), 30000) }
const errors = window.bloodCodeErrors = [], find = s => document.querySelector(s), nonce = crypto.randomUUID().slice(0, 8)
let scCache = null
const draft = () => app.place('draft', 'data-input')
export const scroller = () => { if (scCache && scCache.isConnected) return scCache; let e = app.place('rows'); while (e && !/auto|scroll/.test(getComputedStyle(e).overflowY)) e = e.parentElement; return (scCache = e) }
const bottom = () => { const s = scroller(); if (s) s.scrollTop = s.scrollHeight }, near = () => { const s = scroller(); return !s || s.scrollHeight - s.scrollTop - s.clientHeight < 80 }
// What an area needs from the browser: its own shell/<area>.js puts functions here and Blood calls them with tell('J', name, value).
// Blood may ask for something before the script that does it has loaded: it flushes the exact microtask its handler registers (0ms latency).
let early = [], earlyScheduled = false
// One that fails says so and does not take what was asked for after it along.
const ask = (k, v) => { try { extraBase[k](v) } catch (e) { reportError(e) } }
const flushEarly = () => {
  earlyScheduled = false
  if (!early?.length) return
  const l = early; early = []
  for (const [k, v] of l) if (extraBase[k]) ask(k, v); else early.push([k, v])
}
const extraBase = {}
export const hello = []
export const extra = new Proxy(extraBase, {
  set(t, k, v) {
    t[k] = v
    if (early?.length && typeof v === 'function' && !earlyScheduled) { earlyScheduled = true; queueMicrotask(flushEarly) }
    return true
  },
})
Object.assign(extra, {
  'side-reveal': reveal, 'side-light': lights,
  // The address keeps the open thread, so a reload comes back to it.
  here: id => { if (at) write('#/' + encodeURIComponent(at.id) + (id ? '/' + encodeURIComponent(id) : '')) },
  // And the page open in place of it or over it.
  page: p => { const at = hash().split('?')[0]; write(p ? (at || '#') + '?' + p : at) },
  // After sleep the socket may only look open: it is let go and made again at once. One that was up is lost like any other, so what was on its way ends.
  afresh: () => { const was = ws; if (was?.up) { was.onclose(); was.close(); app.event('conn-retry', at?.id) } else { ws = undefined; was?.close(); clearTimeout(timer); connect() } },
  base: () => ws ? new URL(ws.url.replace(/^ws/, 'http')).origin : location.origin,
  // Machines: Blood draws the list, the sign-in happens in link.js.
  pair: async link => { try { await pair(link); app.event('machine-added'); if (at) await pick(); else connect() } catch (e) { app.event('machine-wrong', '', e.why ? JSON.stringify(e.why) : e.message ?? String(e)) } },
  repick: () => at ? pick().catch(() => { }) : connect(), hereNow: () => at?.id,
  unpair: id => { unpair(id); app.event('machine-forget', id); if (at?.id === id) leave(); else pick().catch(() => { }) },
  // When the next attempt is due, in milliseconds. src/connect.blood decides it.
  redial: ms => { clearTimeout(timer); timer = setTimeout(connect, +ms) },
  machineOff: id => switchTo(id, false), machineOn: id => switchTo(id, true),
  // Another machine is in use from now on. Its open socket is taken over; the one before stays a moment, so what was just sent still arrives.
  seat: id => {
    const m = list.find(m => m.id === id); if (!m) return; const was = ws, s = extra.fleetTake?.(id); at = m; clearTimeout(timer); localStorage.setItem('blood:machine', id)
    if (was) setTimeout(() => was.close(), 2000); if (s) adopt(s); else { ws = undefined; queueMicrotask(connect) }
    extra.here(''); queueMicrotask(() => { for (const f of hello) f() })
  },
  // The older part of a thread. It is long and Blood reads bytes, so it is never made into text.
  past: async v => { const [id, from, env, gen, to] = v.split('\n'); let raw = ''; try { raw = await request(`/api/orchestration/threads/${encodeURIComponent(id)}/history?cursor=${encodeURIComponent(from)}${to ? '&throughEntryId=' + encodeURIComponent(to) : ''}`, '', 'GET', '', true) } catch (e) { on.E(String(e)) } stick(() => app.event('past', `${env}\t${id}\t${gen}`, raw)) },
  'past-on': () => setTimeout(() => stick(() => app.event('past-on'))),
})
let ws
const on = {
  E: e => { errors.push(e); console.warn('blood-code', e) }, B: () => requestAnimationFrame(bottom), Y: async t => { try { await navigator.clipboard.writeText(t) } catch { app.event('copy-no') } },
  C: () => { const d = draft(); if (d?.pen) d.pen.set(''); else if (d) d.textContent = ''; requestAnimationFrame(bottom) }, F: k => find(`[data-input=${k || 'draft'}]`)?.focus(), J: (k, v) => { if (extra[k]) ask(k, v); else early?.push([k, v]) }, T: k => { if (extra.enter) return extra.enter(k); const f = one && frameElement; if (f && 'quiet' in f.dataset) return void delete f.dataset.quiet; early?.push(['entered', k]); draft()?.focus() }, R: () => { const s = ws; ws = undefined; s?.close(); queueMicrotask(() => app.event('conn-lost', at?.id)) }, Q: () => window.desktopBridge?.restoreBundledFrontend?.(),
  V: (k, v) => { doc.style.setProperty(k, v); if (k === 'background-color') document.body.style.backgroundColor = v }, H: (k, v) => k === 'class' ? doc.classList.toggle('dark', v === 'dark') : doc.setAttribute(k, v),
  K: css => wearCss(sheet, css),
}
// Kick off EVERY independent boot fetch, IPC, discovery, and WebSocket handshake in parallel at t=0.
const front = page.front.name
// A chat beside this one is the same app in a frame: it takes the program this page already has.
const one = parent !== window && new URLSearchParams(location.search).get('one'), build = window.bloodCodeBuild = new URL(import.meta.url).search
// Only from a page of the same build: the one around it may have been open since before an update.
const lent = () => { try { return one && parent.bloodCodeBuild === build ? parent.bloodCodeProgram : undefined } catch { } }
const wasmPromise = window.bloodCodeProgram = lent() ?? load()
const servedPromise = served()
const initialSettingsPromise = window.desktopBridge?.getClientSettings?.().catch(() => null) ?? Promise.resolve(null)
const marksPromise = fetch('./marks.svg').then(r => r.ok ? r.text() : '').catch(() => '')
const guestPromise = front === 'guest' ? import('./guest.js') : Promise.resolve(undefined)

// Eagerly discover machines & pre-open the WebSocket while blood-code.wasm downloads and compiles!
const hintSeat = place()
let preConnect = null
// How long this computer's server may take to start before the page goes on without it. A server that updates its database says so, and may take longer.
const PATIENCE = 15000; let until = 0, again = 0, gaveUp = 0, tries = 0, partly = false
const waits = () => { if (!coming()) { until = 0; return false } until ||= performance.now() + PATIENCE; return performance.now() < until }
// The machines there are. A list read while this computer's server was still coming is behind once it is there: it is read again before a machine is chosen.
const found = async () => { const early = coming(); return Object.assign(await machines(), { early }) }
// One of which a part could not be read is read again, later each time; the one that is wanted is waited for only at first.
const behind = l => (l.early && !coming()) || (l.part && tries < 4 && !gaveUp)
if (!front) {
  preConnect = (async () => {
    const discovered = await found()
    const chosen = starts(discovered, hintSeat)
    if (!chosen) return { list: discovered, at: undefined, ws: null, earlyFrames: [], err: null }
    try {
      const to = await chosen.socket()
      const s = new WebSocket(to)
      const earlyFrames = []
      const state = { list: discovered, at: chosen, ws: s, to, earlyFrames, opened: false, closed: false, err: null, slow: setTimeout(() => { s.silent = true; s.close() }, 15000) }
      s.onopen = () => { clearTimeout(state.slow); state.opened = true; s.up = true }
      s.onmessage = e => earlyFrames.push(e.data)
      s.onclose = () => { clearTimeout(state.slow); state.closed = true }
      return state
    } catch (err) {
      return { list: discovered, at: chosen, ws: null, earlyFrames: [], err }
    }
  })().catch(() => null)
}

// The picture of the last page (boot_ghost.js), once the program and the connection are on their way, at the latest right before the program runs.
const showPicture = () => window.__bloodGhostShow?.(); preConnect?.then(showPicture); setTimeout(showPicture, 40)
const fails = e => { window.__bloodFailed?.(e); throw e }
const [wasm, ownServed, guest] = await Promise.all([wasmPromise, servedPromise, guestPromise]).catch(fails); showPicture()
const isServed = !!ownServed
if (isServed) usePaths()
const root = document.getElementById('root')
let app, over = false
// Blood stopped: what was being written goes where the next page looks for it, and a new copy of the app draws the page that says so.
on.dead = e => {
  over = true; const s = ws, d = draft(), text = (d?.value ?? d?.innerText ?? '').trim(), [, id, thread = ''] = hash().split('?')[0].split('/'); ws = undefined; s?.close(); clearTimeout(timer); errors.push(e)
  if (text && id) try { const k = 'blood:replies', tid = (() => { try { return decodeURIComponent(thread) } catch { return thread } })(); localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k) || '{}'), [`draft:${decodeURIComponent(id)}/${tid}`]: text })); window.desktopBridge?.flushLocalStorage?.().catch(() => { }) } catch { }
  const bridge = window.desktopBridge, report = ['Blood Code', `Path: ${hash() || location.pathname}`, `Time: ${new Date().toISOString()}`, '', e.stack ?? String(e)].join('\n')
  setTimeout(async () => {
    root.replaceChildren(); extra['front-reload'] = () => location.reload()
    app = window.bloodCode = await boot(wasm, { root, send: () => { }, on: { ...on, dead: undefined } }).catch(fails); app.event('front', 'broken', JSON.stringify({ why: 'Blood Code stopped because of an error.', report, usual: String(bridge?.isCustomFrontend?.() === true), kept: String(!!(text && id)) }))
    const { command, copy } = await import('./failed.js'); app.event('broken-line', '', await command())
    extra['broken-line-copy'] = () => copy(find('[data-broken-line]'), () => app.event('broken-line-copied', '', '1'), keys => app.event('broken-line-copied', '', keys))
  })
}
// The server has another build than this page began with.
on.stale = () => { const k = 'blood:again'; try { if (sessionStorage.getItem(k) > Date.now() - 6e4) return false; sessionStorage.setItem(k, Date.now()) } catch { return false } location.reload(); return true }
app = window.bloodCode = await boot(wasm, { root, send: s => guest ? guest.send(s) : ws?.readyState === 1 && ws.send(s), on }).catch(fails)
// Most of what comes in, and every tick, leaves the conversation alone. Going to its end then would lay out the whole page for nothing.
const timeline = new MutationObserver(() => {})
// The end is found together with everything else the next frame lays out, unless the reader has gone up by then.
let ending = 0
const stick = f => {
  const s = scroller(), top = s && !ending ? s.scrollTop : 0, end = ending || near(), was = app.place('rows'); if (end && was) timeline.observe(was, { childList: true, subtree: true, characterData: true, attributes: true })
  try { f() } finally {
    const grew = timeline.takeRecords().length; timeline.disconnect()
    if (end && app.place('rows') !== was) bottom()
    else if (end && grew && document.hidden) bottom()
    else if (end && grew) ending ||= requestAnimationFrame(() => { ending = 0; if (scroller() === s && s?.scrollTop >= top - 1) bottom() })
  }
}
// The desktop app gives a custom frontend T3's own origin, so what the reader chose there is here too.
let firstLook = true
async function look({ clientSettings } = {}) {
  const get = k => { const v = localStorage.getItem(k); if (v?.[0] !== '"' && /^(t3code:theme|t3code:theme-appearance-mode|blood:look)$/.test(k)) return v; try { return JSON.parse(v) } catch { return v } }, b = window.desktopBridge
  const settings = clientSettings ?? (firstLook ? (firstLook = false, await initialSettingsPromise) : await b?.getClientSettings?.().catch(() => null))
  const chosen = window.__bloodBoot?.chosen()
  app.event('look', '', JSON.stringify({ look: get('blood:look') ?? '', bloodPalette: get('blood:palette') ?? '', icons: get('blood:icons') ?? '', iconWeight: get('blood:icon-weight') ?? '', marks: get('blood:lucide-marks') ?? '', theme: get('t3code:theme') ?? 'system', mode: get('t3code:theme-appearance-mode') ?? '', follow: get('t3code:theme-follow-system') === true, halves: get('t3code:theme-halves:v1'), themes: [get('t3code:environment-themes:v1') ?? [], get('t3code:themes:v1') ?? []], editor: get('t3code:last-editor'), settings: settings ?? get('t3code:client-settings:v1') ?? {}, dark: matchMedia('(prefers-color-scheme: dark)').matches }))
  wear()
  // The look may need the late part of the program (program.js). A look that brings no colour of its own leaves the one the page began with, which goes.
  await app.ready()
  for (const e of [doc, document.body]) if (e.style.backgroundColor.includes('--boot-paper')) e.style.backgroundColor = ''
  window.__bloodWorn?.(chosen)
}
if (window.desktopBridge || window.webkit?.messageHandlers?.blood) { doc.classList.add('electron'); if (/Mac/.test(navigator.platform)) doc.classList.add('mac'); if (/^win/i.test(navigator.platform)) doc.classList.add('electron-windows') }
// On Windows and Linux the buttons of the window lie over the page, which leaves them their corner.
const caption = navigator.windowControlsOverlay, corner = () => { const on = !!caption?.visible; doc.classList.toggle('wco', on); if (on) doc.style.setProperty('--titlebar', `${caption.getTitlebarAreaRect().bottom}px`); else if (!doc.matches('.mac')) doc.style.removeProperty('--titlebar') }; corner(); caption?.addEventListener('geometrychange', corner)
extra.look = look; matchMedia('(prefers-color-scheme: dark)').addEventListener('change', look)
if (front) app.event('front', front, JSON.stringify(await page.about(extra)))
if (isServed) app.event('talk-paths', '1', '')
// A chat beside this one says so before anything is drawn. shell/panel.js does the rest.
if (one) app.event('panel-one', '', one)
app.tick(); await look()
// The first page may have needed the late part of the program (program.js).
await app.ready()
const area = front ? document.body : find('[data-chat-canvas]'), room = () => app.event('room', '', `${area.clientWidth} ${Math.round(area.querySelector('[class*="--chat-content-max-width"]')?.getBoundingClientRect().width ?? 784)}`); new ResizeObserver(room).observe(area); room()
setInterval(() => stick(app.tick), 1000)
// Whether something changed inside `place`. Hundreds of changes in a row are often to the same element, which is asked once.
export function within(records, place) { let was; for (const m of records) { const t = m.target; if (brings(m, place)) return true; if (t === was) continue; was = t; if (t.closest?.(place)) return true } return false }
// What is new comes with everything in it, as one change to the element around it.
function brings(m, s) { for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches(s) || (n.firstElementChild && n.querySelector(s)))) return true; return false }
/** Whether something changed in one of these places. `own` says which changed attributes count. */
export function touches(records, places, own) {
  let was
  for (const m of records) {
    const el = m.target.nodeType === 1 ? m.target : m.target.parentElement
    if (m.type === 'childList' && brings(m, places)) return true
    if (!el || (el === was && m.type === 'childList')) continue
    was = el
    if (m.type === 'attributes') { if (own(el, m.attributeName)) return true; continue }
    if (el.id === 'root' || el.closest?.(places)) return true
  }
  return false
}
/** True when something changed outside the two long lists, the sidebar's and that of all agents. Nothing in them concerns the parts that ask, and to search the whole page for it takes longer than the change. */
export function beyond(records) { let was, at; for (const { target: t } of records) { if (t === was) continue; was = t; at = (t.nodeType === 1 ? t : t.parentElement)?.closest('[data-r=list],[data-r=fleet]'); if (!at) return true } return false }
// The page without its two long lists. With thousands of rows they are most of it, and to search them for something that is never there takes longer than the change that asked.
let threads, agents
const within1 = (parts, s) => { for (const [e, whole] of parts) { if (e.matches(s)) return e; const got = whole && e.firstElementChild && e.querySelector(s); if (got) return got } return null }
function walk(at, skip, out) { for (const e of at.children) if (e !== skip) { const part = !!skip && e.contains(skip); out.push([e, !part]); if (part) walk(e, skip, out) } return out }
function places() {
  if (!threads?.isConnected) threads = app.place('list')
  const parts = walk(document.body, threads, []); if (!agents?.isConnected) agents = within1(parts, '[data-r=fleet]')
  return agents ? parts.flatMap(p => p[0] === agents ? [] : p[1] && p[0].contains(agents) ? [[p[0]], ...walk(p[0], agents, [])] : [p]) : parts
}
/** Every element outside the lists that `s` names, in the page's order. */
export function around(s) { if (app.nowhere(s)) return []; const out = []; for (const [e, whole] of places()) { if (e.matches(s)) out.push(e); if (whole && e.firstElementChild) out.push(...e.querySelectorAll(s)) } return out }
/** The first of them. */
export function aside(s) {
  if (app.nowhere(s)) return null
  if (s === '[data-input=draft]') return app.place('draft', 'data-input')
  // A place that Blood made is known by its name.
  const m = /^\[data-r=([\w-]+)\](?: ((?:[^,()]|\([^()]*\))+))?$/.exec(s), e = m && app.place(m[1])
  if (e) return m[2] ? e.querySelector(m[2]) : e
  return within1(places(), s)
}
// Where a click was, so Blood can put a menu next to it.
const at_ = e => { const r = e.getBoundingClientRect(); app.event('at', '', [r.x, r.y, r.width, r.height, innerWidth, innerHeight].map(Math.round).join(' ')) }
const layer = () => app.place('layer')?.firstElementChild
// One long press of Escape closes one thing: what lies under it stays. A terminal and a device hear every repeat.
window.addEventListener('keydown', e => { if (e.key === 'Escape' && e.repeat && !e.target.closest?.('[data-term],x-device,x-far,webview')) { e.preventDefault(); e.stopImmediatePropagation() } }, true)
document.addEventListener('pointerdown', e => { if (layer() && !e.target.closest('[data-r=layer]')) { if (e.target.closest('[data-act^="menu"]')) return; app.event('layer-close') } }, true)
// Windows sends this when the key that opened a menu is let go, with the menu under it.
document.addEventListener('contextmenu', e => { if (e.button !== 2 && !e.ctrlKey && !e.pointerType && e.target.closest?.('[role=menu]') && layer()?.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation() } }, true)
document.addEventListener('contextmenu', e => { const b = e.target.closest('[data-menu]'); if (!b) return; e.preventDefault(); app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event(b.dataset.menu, b.dataset.id ?? '') })
// A key held on a row of the sidebar picks it (src/menus_picks.blood).
const held = (e, b) => !b.closest('ul[data-r=list]') ? '' : e.shiftKey ? 'to' : e.metaKey || e.ctrlKey ? 'pick' : ''
document.addEventListener('click', e => {
  const any = e.target.closest('button,[role=button],[data-act]'), b = e.target.closest('[data-act]'); if (!any || any.type === 'submit') return
  // A handle that is dragged and a button that its own script hears do nothing here.
  if (!b || (any !== b && b.contains(any))) return
  const a = b.dataset.act, box = b.closest('[data-code-block], .chat-markdown-codeblock') ?? b.parentElement?.parentElement
  if (a === 'copy-code') navigator.clipboard.writeText(box.querySelector('pre').textContent); else if (a === 'wrap-code') box.querySelector('pre').style.whiteSpace = box.querySelector('pre').style.whiteSpace ? '' : 'pre-wrap'
  else if (a === 'look') { e.preventDefault(); app.event('toggle-look') }
  else { e.preventDefault(); at_(b); app.event(a, b.dataset.id ?? '', a === 'new' ? 'click' : a === 'open' ? held(e, b) : '') }
})
document.addEventListener('input', e => { const k = e.target.dataset?.input; if (k) app.event(k, '', e.target.pen?.said() ?? e.target.value ?? e.target.innerText.replace(/\n$/, '')) })
document.addEventListener('submit', e => { e.preventDefault(); app.event(e.target.dataset.submit ?? 'send') })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && find('[data-machines]')) { e.preventDefault(); return app.event('machine-close') }
  if (layer() && e.key === 'Enter' && (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) && /^(menus-find|panel-find-ref)$/.test(e.target.dataset?.input)) return
  if (layer() && /^Arrow(Up|Down)$/.test(e.key) && (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) && e.target.matches?.('input')) return
  if (e.key === 'Escape' && (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) && find('[data-page-big]')) return
  if (layer() && ['Escape', 'ArrowDown', 'ArrowUp', 'Enter', 'Tab'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); return app.event(e.key === 'Escape' ? 'layer-close' : 'layer-key', e.key) }
  if (e.target.dataset?.input === 'draft' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && !extra.holds?.(e)) { e.preventDefault(); app.event('send') }
  if ((e.metaKey || e.ctrlKey) && e.key === 'n') { e.preventDefault(); app.event('new') }
})
// One machine is in use at a time; shell/fleet.js watches the others. It starts with the one T3 Code had open, then the one chosen here, then this device.
let list = [], at, seat = place(), timer, first = arrived()
function starts(all, seat, now) {
  const live = all.filter(m => !m.off), want = [now, seat.thread && seat.machine, localStorage.getItem('blood:machine'), seat.machine]
  // The one that is wanted may be the one that still starts.
  const hit = w => live.find(m => m.id === w); if ((waits() || behind(all)) && !hit(want.find(Boolean))) return
  return want.map(hit).find(Boolean) ?? live[0]
}
// Looks until this computer's server is there, and takes it in.
async function lookAgain() {
  if (await window.desktopBridge?.getDatabaseMigrationProgress?.().catch(() => null)) until = performance.now() + PATIENCE
  if (over) return
  const late = performance.now() >= until; again = coming() ? setTimeout(lookAgain, late ? 2000 : 250) : 0
  if (!again) return at ? pick() : connect()
  // What else is there takes over, or the page asks for a machine: once, and again while a part of the list could not be read.
  if (late && (partly || (!at && gaveUp !== until))) { gaveUp = until; await (at ? pick() : connect()) }
}
function applyPicked(discovered) {
  partly = !!discovered.part
  if (!discovered.part) tries = 0
  // What is only missing from a list that is not whole stays as it was, and above all the one in use: its socket is open.
  for (const m of list) if (!discovered.some(x => x.id === m.id) && !lost(discovered, m)) discovered.push(m)
  if (coming() || behind(discovered) || discovered.part) again ||= setTimeout(lookAgain, coming() ? 250 : discovered.part ? Math.min(500 * 2 ** tries++, 30000) : 0)
  const next = starts(discovered, seat, at?.id); if (!next && (waits() || behind(discovered))) return
  list = discovered; at = next; window.__bloodGhostAt?.(at?.id)
  const primary = list.find(m => m.primary) ?? list.find(m => m.local)
  if (primary) app.event('place-primary', primary.id)
  // While this computer's server is still coming, or a part could not be read, the list may be without one.
  app.event('machines', coming() || discovered.early || discovered.part ? 'part' : '', JSON.stringify(list.map(m => ({ id: m.id, label: m.label, about: m.about ?? (m.local ? 'This device' : 'From T3 Code'), on: m === at, back: m.backendId, distro: m.distro, ours: !!m.ours, off: !!m.off, relay: !!m.relay })))); if (!at) app.event('machine-none', window.desktopBridge?.getLocalEnvironmentEnabled?.() === false ? 'off' : '')
}
// The picture of the sidebar for the next start (boot_ghost.js), only of a machine that is still in use.
function picture() { window.__bloodGhostSave?.(ws?.up ? at?.id : '') }
// The page starts over without the machine it had, and without a picture of it, once what goes with that machine is gone from this device.
async function leave() { at = undefined; over = true; await Promise.race([extra.keptRest?.(), new Promise(ok => setTimeout(ok, 3000))]); location.reload() }
async function pick() {
  if (over) return
  const l = await found()
  // One is known to be gone also while another part of the list could not be read.
  for (const m of list) if (lost(l, m)) app.event('machine-forget', m.id)
  // The one in use is not among them any more: no other takes its place on this page.
  if (at && (lost(l, at) || l.some(m => m.id === at.id && m.off))) return leave()
  applyPicked(l)
}
function onSocketReady(s, mine) {
  s.up = true; if (ws !== s) return
  app.event('place-failed-url', mine.id, ''); app.event('conn-up', mine.id); app.start(nonce); window.ready = mine.label
  if (seat.far) { app.event('lk-open', seat.far); seat = { machine: seat.machine, thread: '' } }
  if (seat.thread) { if (!seat.machine || seat.machine === at.id) app.event('open', seat.thread); else if (list.some(m => m.id === seat.machine && !m.off)) app.event('menus-walk', `${encodeURIComponent(seat.machine)}/${encodeURIComponent(seat.thread)}`); else app.event('astray', seat.thread); seat = { machine: seat.machine, thread: '' } }
  if (first) app.event('address', '', first); first = ''
  setTimeout(picture, 1500)
}
async function connect() {
  if (over) return
  clearTimeout(timer); let mine
  const pre = preConnect; preConnect = null
  try {
    if (pre) {
      const st = await pre
      if (st?.list) {
        applyPicked(st.list)
        if (!at) return
        mine = at
        if (st.at === at && st.ws && !st.closed) {
          app.event('conn-try', mine.id); adopt(st.ws); app.event('panel-server', '', window.bloodCodeServer)
          if (st.opened || st.ws.readyState === 1) {
            clearTimeout(st.slow); onSocketReady(st.ws, mine)
            if (st.earlyFrames.length) stick(() => { for (const d of st.earlyFrames) if (ws === st.ws) app.frame(d) })
          } else {
            st.ws.onopen = () => { clearTimeout(st.slow); onSocketReady(st.ws, mine) }
          }
          return
        }
        if (st.at === at && st.err) throw st.err
      }
    }
    if (!mine) { await pick(); if (!at) return; mine = at }
    app.event('conn-try', mine.id); const to = await mine.socket(); if (at !== mine) return; const s = new WebSocket(to), slow = setTimeout(() => { s.silent = true; s.close() }, 15000); adopt(s); app.event('panel-server', '', window.bloodCodeServer)
    s.onopen = () => { clearTimeout(slow); onSocketReady(s, mine) }
  } catch (e) { if (at !== mine) return; window.__bloodGhostAt?.(); on.E(String(e)); if (e.why?.url) app.event('place-failed-url', at?.id ?? '', e.why.url); app.event('conn-miss', at?.id, JSON.stringify(e.why ?? { step: 'other-end', detail: e.message ?? String(e) })) }
}
// Takes a socket as the one in use. Coalesces bursts into one animation frame (or timer when hidden) so streaming triggers at most one layout per frame.
// Reschedules pending work on visibility changes and drains received frames for the active socket before processing close.
let wsCleanup = null
function adopt(s) {
  wsCleanup?.()
  ws = s; s.up ||= s.readyState === 1; sit(s.url); window.bloodCodeServer = new URL(s.url).origin.replace(/^ws/, 'http')
  let q = [], raf = 0, hiddenTimer = 0; const after = new MessageChannel()
  const cancel = () => {
    if (raf) { cancelAnimationFrame(raf); raf = 0 }
    if (hiddenTimer) { clearTimeout(hiddenTimer); hiddenTimer = 0 }
  }
  const flush = () => {
    cancel()
    if (ws !== s || !q.length) { q = []; return }
    const batch = q; q = []
    stick(() => app.frames(batch))
  }
  const schedule = () => {
    if (raf || hiddenTimer) return
    if (document.hidden) hiddenTimer = setTimeout(flush, 16)
    // After the frame is on screen, not before: a scroll or a letter in the same frame does not wait for what the server said.
    else raf = requestAnimationFrame(() => { after.port1.onmessage = () => { if (raf) flush() }; after.port2.postMessage(0) })
  }
  const onVis = () => {
    if (ws !== s || !q.length) return
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; schedule() }
    else if (!document.hidden && hiddenTimer) { clearTimeout(hiddenTimer); hiddenTimer = 0; schedule() }
  }
  document.addEventListener('visibilitychange', onVis)
  wsCleanup = () => { cancel(); document.removeEventListener('visibilitychange', onVis); after.port1.close(); q = [] }
  s.onmessage = e => {
    if (ws !== s) return
    q.push(e.data)
    schedule()
  }
  s.onclose = () => {
    cancel(); document.removeEventListener('visibilitychange', onVis)
    if (ws !== s) { q = []; return }
    if (q.length) flush()
    if (ws !== s) return
    after.port1.close(); wsCleanup = null; ws = undefined; q = []; window.__bloodGhostAt?.()
    s.up ? app.event('conn-lost', at?.id) : app.event('conn-miss', at?.id, JSON.stringify({ step: 'socket', kind: s.silent ? 'timeout' : '' }))
  }
}
// A machine that is switched off leaves the page. When it was the one in use, the next one takes over.
async function switchTo(id, on) { try { await enable(id, on); if (at?.id === id && !on) { localStorage.removeItem('blood:machine'); write(''); leave() } else await pick() } catch (e) { app.event('say', 'error', on ? 'Could not reconnect environment. ' + e.message : 'Could not disconnect server. ' + e.message) } }
addEventListener('online', () => app.event('conn-net', '', 'on')); addEventListener('offline', () => app.event('conn-net', '', 'off')); if (!navigator.onLine) app.event('conn-net', '', 'off')
// From one network to another, a phone never says it was offline. The same event also tells of a new guess of the speed.
const net = navigator.connection; let road = net?.type; if (road !== undefined) net.addEventListener('change', () => { if (net.type !== road) { road = net.type; app.event('conn-wake') } })
document.addEventListener('visibilitychange', () => { if (!document.hidden) app.event('conn-wake') }); window.desktopBridge?.onSystemResume?.(() => app.event('conn-wake'))
// Before anything is drawn, as it decides how every shortcut is written.
const system = () => app.event('set-mac', /mac|iphone|ipad|ipod/i.test(navigator.platform) ? 'yes' : 'no', /linux/i.test(navigator.platform) ? 'linux' : ''); system()
hello.push(system, look, () => app.event('panel-server', '', window.bloodCodeServer ?? ''))
if (front) { for (const f of ['talk', 'media', 'chat_page']) import(`./${f}.js`); fetch('./panel_icons.svg').then(r => r.text()).then(t => { const e = document.createElement('div'); e.innerHTML = t; e.firstElementChild.style.position = 'absolute'; document.body.append(e.firstElementChild) }).catch(() => {}); page.open({ pair, extra }) } else {
connect()
const core = Promise.allSettled([
  import('./talk.js'), import('./status_pill.js'), import('./menus.js'), import('./comp.js'), import('./snap.js'), import('./comp_mic.js'),
  import('./panel.js'), import('./settings.js'), import('./work.js'), import('./toasts.js'), import('./git.js'), import('./fleet.js'),
])
core.then(() => { import('./desktop.js'); import('./browser.js') })
import('./chat_page.js'); import('./media.js'); import('./sidebar.js'); import('./crumb.js'); import('./chat.js') }
// What the first picture does not need comes when the page has a moment. What Blood asks of it before that waits in `early`.
const moment = new Promise(ok => window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 2000 }) : setTimeout(ok, 400))
moment.then(() => Promise.allSettled([import('./update.js'), import('./welcome.js'), import('./home.js'), import('./linked.js'),
  ...(front ? [] : [import('./flow.js'), import('./mcp_app.js'), import('./mcp_use.js'), import('./device.js')])])).then(() => setTimeout(() => { early = undefined }, 15000))
// Blood Code's own Mac app: the bar at the top moves the window.
if (window.webkit?.messageHandlers?.blood) document.addEventListener('mousedown', e => { if (e.button === 0 && e.clientY < 52 && !e.target.closest('button,a,input,nav,[data-act],[role=button],[role=separator],[data-drag],[data-work-grip],[data-machines] form')) window.webkit.messageHandlers.blood.postMessage(e.detail > 1 ? 'zoom' : 'drag') })

addEventListener('pagehide', picture)

// Marks that are pictures, once for the whole page.
marksPromise.then(t => { if (t) document.body.insertAdjacentHTML('beforeend', t) }).catch(() => {})
// edit_far.js puts its own part around what this one does, so it is here first.
import('./places.js')
// The account at T3 Connect. A sign-out takes its machines away; when the one in use was among them, the page starts over.
Promise.all([import('./account.js'), import('./account_link.js')]).then(([a, l]) => { Object.assign(extra, a.acts, l.acts); if (front) return; l.listen(pick); a.start(pick) })
