// The pages of the browser tab. T3 Code's desktop app draws a page in a <webview>; this holds one for each, lays it over the place Blood keeps free, and passes on what the app says about it.
// Which pages there are and what happens to them is decided in src/browser.blood. In a plain browser only the row above a page needs this; its pages are streamed by browser_far.js.
import { extra, hello, aside, brings } from './main.js'; import './link_in.js'; import { apiAt, baseAt } from './link.js'; import { filmed, onFilm } from './browser_film.js'; import { held, laid, shapes } from './float.js'; import { floats, pass, point } from './browser_far.js'
const app = window.bloodCode, main = window.desktopBridge, bridge = main?.preview, find = q => document.querySelector(q), all = q => [...document.querySelectorAll(q)], quiet = p => { p?.catch?.(() => { }) }
const tabs = new Map(), GONE = -100000
let env = '', wants = new Set()
const later = {}, zoom = () => { try { return main?.getWindowZoomFactor?.() || 1 } catch { return 1 } }

// Calls about one tab go one after the other, the first of them makes it.
const line = (t, f) => { const p = (t.last ?? Promise.resolve()).catch(() => { }).then(f); t.last = p; p.catch(() => { }); return p }
const box = () => { let e = find('#web-pages'); if (!e) { e = document.createElement('div'); e.id = 'web-pages'; e.className = 'contents'; e.dataset.electronBrowserHost = 'true'; document.body.append(e) } return e }

async function open(want, home) {
  const t = { id: want.id, env: home, want, tries: 0, since: 0, shown: false, size: null }
  tabs.set(want.id, t)
  line(t, () => bridge.createTab(t.id, { ...want.start, ...(want.driven ? { serverTab: { threadId: want.thread, tabId: want.tab } } : {}) }))
  if (want.driven) paintOn(t, want)
  try { t.config = await bridge.getPreviewConfig(home, want.who, want.tunnel) } catch { return }
  if (tabs.get(t.id) !== t) return
  t.wrap = document.createElement('div'); t.wrap.id = 'browser-surface-' + encodeURIComponent(t.id); t.wrap.className = 'fixed overflow-hidden'; t.wrap.style.overscrollBehavior = 'contain'; t.wrap.dataset.previewViewport = t.id
  // The side buttons of a mouse go back and forward.
  t.wrap.addEventListener('mousedown', e => { if (e.button > 2) e.preventDefault() }); t.wrap.addEventListener('mouseup', e => { if (e.button < 3) return; e.preventDefault(); quiet(e.button === 3 ? bridge.goBack(t.id) : bridge.goForward(t.id)) })
  t.guards = [-1, 1].map(edge => guard(t, edge)); t.wrap.append(...t.guards)
  box().append(t.wrap); fill(t, want.url || 'about:blank')
}
// A new page for the tab: the first one, or one in place of a page that crashed.
function fill(t, url) {
  t.view?.remove(); const v = t.view = document.createElement('webview'), c = t.config
  v.setAttribute('allowpopups', 'true'); v.setAttribute('partition', c.partition); v.setAttribute('webpreferences', c.webPreferences); if (c.preloadUrl) v.setAttribute('preload', c.preloadUrl); v.setAttribute('src', url); v.dataset.previewTab = t.id; if (t.want.driven) v.dataset.previewServerTab = t.want.tab
  let known = 0; t.lost = () => { if (known) { known = 0; again() } }
  const here = () => line(t, async () => { if (t.view !== v) return; const n = v.getWebContentsId(); if (!(n > 0)) return; await bridge.registerWebview(t.id, n); known = n; if (t.want.driven) await bridge.setShown?.(t.id, t.shown) })
  const again = () => { if (t.view !== v || t.wait) return; const now = Date.now(); if (now - t.since >= 30000) { t.since = now; t.tries = 0 } if (t.tries >= 3) return; t.wait = setTimeout(() => { t.wait = 0; if (tabs.get(t.id) === t) fill(t, t.want.url || 'about:blank') }, 250 * 2 ** t.tries++) }
  // A press inside a page never reaches this document, so it is said again here: open menus close on it.
  const press = () => v.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }))
  v.addEventListener('did-attach', here); v.addEventListener('dom-ready', here); v.addEventListener('render-process-gone', again); v.addEventListener('focus', press); v.addEventListener('ipc-message', e => { if (e.channel === 'preview:pointer-down') press() })
  t.guards[1].before(v); t.drawn = ''; place()
}
onFilm(() => follow())

// Tab goes from the row above into the page and out of it again, as if the page stood in its place. An unseen stop at each edge is where the focus crosses.
// The app never sees the keys of a page. So focus that reaches a stop came from the app only if the app saw the Tab.
const GUARD = '[data-browser-surface-guard]', HOST = '[data-electron-browser-host]'
let entering = false, tabbing = false
const stops = e => e.tabIndex >= 0 && !e.matches(':disabled') && !e.closest('[inert],' + HOST) && e.checkVisibility({ visibilityProperty: true })
const beside = (from, by) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, e => stops(e) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
  w.currentNode = from; let to = by > 0 ? w.nextNode() : w.previousNode()
  if (!to) { w.currentNode = document.body; if (by > 0) to = w.nextNode(); else for (let e = w.lastChild(); e; e = w.lastChild()) to = e }
  return to
}
const slotOf = t => t.env === env ? find(`[data-browser-surface-slot="${CSS.escape(t.id)}"]`) : null
function guard(t, edge) {
  const g = document.createElement('span'); g.ariaHidden = 'true'; g.tabIndex = 0; g.hidden = true; g.className = 'pointer-events-none fixed top-0 left-0 opacity-0'; g.style.width = g.style.height = '1px'; g.dataset.browserSurfaceGuard = ''
  g.addEventListener('focus', () => { if (entering) return; if (tabbing) { beside(box(), -edge)?.focus(); return } const slot = slotOf(t); if (slot) beside(slot, edge)?.focus() })
  return g
}
addEventListener('keydown', e => {
  if (e.key !== 'Tab' || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !tabs.size) return
  const on = document.activeElement; tabbing = !on?.closest('[data-preview-viewport]')
  for (const t of tabs.values()) {
    const g = t.guards?.[e.shiftKey ? 1 : 0], slot = g && !g.hidden && slotOf(t); if (!slot || beside(slot, e.shiftKey ? 1 : -1) !== on) continue
    // The key goes on from here, into the page's own first or last stop.
    entering = true; g.focus({ preventScroll: true }); entering = tabbing = false; return
  }
})
addEventListener('focus', e => { if (e.target instanceof Element && !e.target.matches(GUARD)) tabbing = false }, true)
function shut(t) { tabs.delete(t.id); clearTimeout(t.wait); t.wrap?.remove(); line(t, () => bridge.closeTab(t.id)) }
const paintOn = (t, w) => { if (w.look !== t.look) { t.look = w.look; line(t, () => bridge.setColorScheme(t.id, w.look)) } if (w.zoom !== t.zoom) { t.zoom = w.zoom; line(t, () => bridge.setZoomFactor(t.id, w.zoom)) } }

const sizeOf = t => { const w = t.want, by = w.by / zoom(); return w.mode === 'fill' ? t.size ?? { w: 1280, h: 800 } : { w: w.w * by, h: w.h * by } }
shapes.web = id => { const t = tabs.get(id); if (!t) return null; const { w, h } = sizeOf(t); return { width: w, height: h } }
laid.push(() => { if (tabs.size) place() })
// Where every page is: over its place, behind the app while it is captured, or far away.
function place() {
  const slots = new Map(all('[data-browser-surface-slot]').map(e => [e.dataset.browserSurfaceSlot, e])), pulled = !!pull || held()
  for (const t of tabs.values()) {
    if (!t.view) continue
    const slot = t.env === env ? slots.get(t.id) : null, r = slot?.getBoundingClientRect(), on = !!r && r.width > 0 && r.height > 0 && slot.checkVisibility?.() !== false, live = !!t.state?.capturing || filmed(t.id) || !!t.state?.pictureInPicture, w = t.want, by = w.by / zoom()
    // In the small window over the chat a page keeps the size it had beside it, only smaller.
    const small = on && slot.dataset.fit !== undefined, whole = small ? sizeOf(t) : null, scale = small ? r.width / whole.w : on ? (+slot.dataset.scale || 1) / (slot.dataset.framed === undefined ? 1 : 1e5) : 1
    const size = small ? whole : on ? { w: r.width / scale, h: r.height / scale } : w.mode !== 'fill' ? { w: w.w * by, h: w.h * by } : t.state?.viewerSize && !live ? { w: t.state.viewerSize.width / w.by * by, h: t.state.viewerSize.height / w.by * by } : t.size ?? { w: 1280, h: 800 }
    if (on && !small) t.size = size
    for (const g of t.guards) if (g.hidden === on) g.hidden = !on
    const fit = on ? scale : Math.min(1, (innerWidth || size.w) / size.w, (innerHeight || size.h) / size.h), depth = Math.sqrt(Math.max(0, 1 - fit * fit))
    const turn = fit === 1 ? 'none' : live && fit < 1 ? `matrix3d(${fit},0,${depth},0,0,${fit},${depth},0,0,0,1,0,0,0,0,1)` : `scale(${fit})`, framed = w.mode !== 'fill' && !small
    const drawn = JSON.stringify([on && [r.x, r.y, r.width, r.height], live, size, turn, framed, small, pulled, w.key])
    if (drawn !== t.drawn) {
      t.drawn = drawn; t.scale = scale; t.small = small; aim(t); const s = t.wrap.style, v = t.view.style; t.wrap.dataset.previewRendering = on || live ? 'active' : 'suspended'
      Object.assign(s, on ? { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: small ? 48 : 30, borderRadius: small ? '12px' : '', pointerEvents: pulled ? 'none' : 'auto', visibility: 'visible', opacity: 1, overflow: framed ? 'visible' : 'hidden' } : { left: (live ? 0 : GONE) + 'px', top: (live ? 0 : GONE) + 'px', width: size.w + 'px', height: size.h + 'px', zIndex: -1, pointerEvents: 'none', visibility: live ? 'visible' : 'hidden', opacity: live ? .01 : 1, overflow: 'hidden' })
      t.view.className = 'absolute top-0 left-0 flex overflow-hidden bg-white' + (framed ? ' ring-1 ring-border/70 shadow-sm' : ''); Object.assign(v, { width: size.w + 'px', height: size.h + 'px', transformOrigin: 'left top', transform: turn })
      t.view.ariaHidden = on ? null : 'true'; Object.assign(t.view.dataset, { previewViewportMode: w.mode, previewViewportKey: w.key, previewCssWidth: Math.round(framed ? w.w : size.w / by), previewCssHeight: Math.round(framed ? w.h : size.h / by) })
    }
    if (!on && document.fullscreenElement === t.view) quiet(document.exitFullscreen())
    const seen = on || !!t.state?.pictureInPicture; if (seen !== t.shown) { t.shown = seen; if (w.driven) line(t, () => bridge.setShown?.(t.id, seen)) }
    if (live !== !!t.full) { t.full = live; if (w.driven) { cancelAnimationFrame(t.frame); if (live) t.frame = requestAnimationFrame(() => { t.frame = requestAnimationFrame(() => line(t, () => bridge.setCaptureDrawn?.(t.id, true))) }); else line(t, () => bridge.setCaptureDrawn?.(t.id, false)) } }
  }
}
const aim = (t, fresh) => { const e = t.point; if (!e || !t.mark) return; const by = t.want.by / zoom() * t.scale, x = e.x * by, y = e.y * by; t.mark.hidden = t.small || filmed(t.id); if (fresh) point(t.mark, x, y, e.phase === 'click', () => t.state?.controller === 'human' ? .18 : .35); else t.mark.style.transform = `translate3d(${x}px, ${y}px, 0)` }
document.addEventListener('fullscreenchange', () => { if (tabs.size) place() })
// The place can move with the panel, so it is followed for a moment after anything that may move it.
let until = 0, going = 0
const follow = (ms = 500) => { if (!tabs.size) return; until = Math.max(until, performance.now() + ms); if (going) return; const step = () => { place(); going = performance.now() < until ? requestAnimationFrame(step) : 0 }; going = requestAnimationFrame(step) }

const WEB_HOST = '[data-web-room],[data-browser-surface-slot],[data-r=panel],[data-r=panel-body],[data-r=panel-float],[data-r=layer]'
const WEB_STYLE = '[data-browser-surface-slot],[data-web-room],[data-k^="float:"],[data-workspace-area=panel],[data-slot=sidebar-wrapper],[data-slot=sidebar],[data-slot=sidebar-gap]'
let room, roomSaid = '', lookDue = 0
const measure = () => { const e = find('[data-web-room]'); if (!e) { roomSaid = ''; return } const v = [Math.round(e.clientWidth), Math.round(e.clientHeight), Math.round(zoom() * 100)].join(' '); if (v !== roomSaid) app.event('web-room', '', roomSaid = v) }
const sizes = new ResizeObserver(() => { measure(); follow() })
const look = () => { const e = find('[data-web-room]'); if (e !== room) { if (room) sizes.unobserve(room); room = e; if (e) sizes.observe(e) } measure(); if (tabs.size) follow() }
const lookSoon = () => { lookDue ||= requestAnimationFrame(() => { lookDue = 0; look() }) }
const touchesWeb = records => {
  let was
  for (const m of records) {
    const el = m.target.nodeType === 1 ? m.target : m.target.parentElement
    if (m.type === 'childList' && brings(m, WEB_HOST)) return true
    if (!el || (el === was && m.type === 'childList')) continue
    was = el
    if (m.type === 'attributes') { if (m.attributeName !== 'style' || el.matches?.(WEB_STYLE)) return true; continue }
    if (el.id === 'root' || el.closest?.(WEB_HOST)) return true
  }
  return false
}

// A handle at the edge of a page that is shown as on a device.
let pull = null
const spot = e => `${e.clientX} ${e.clientY}`
addEventListener('pointerdown', e => {
  if (e.target.closest?.('[data-web-keep]')) e.preventDefault()
  const g = e.target.closest?.('[data-web-grip]'); if (!g || e.button) return
  e.preventDefault(); g.focus({ preventScroll: true }); pull = { id: e.pointerId }; try { g.setPointerCapture(e.pointerId) } catch { } place(); app.event('web-pull', 'take', `${g.dataset.webGrip} ${spot(e)}`)
}, true)
addEventListener('pointermove', e => { if (pull?.id === e.pointerId) { app.event('web-pull', 'move', spot(e)); follow() } }, true)
const loose = what => e => { if (pull?.id !== e.pointerId) return; pull = null; app.event('web-pull', what, spot(e)); follow() }
addEventListener('pointerup', loose('drop'), true); addEventListener('pointercancel', loose('let'), true)

const select = q => requestAnimationFrame(() => { const e = find(q); if (!e) return; e.focus({ preventScroll: true }); e.select?.() })
const url = e => e.target.matches?.('[data-preview-url-input]')
// What was typed gives way to the page's own address once the field is left.
const tidy = () => { const e = find('[data-preview-url-input]'), v = e?.getAttribute('value') ?? ''; if (e && e !== document.activeElement && e.value !== v) e.value = v }
// A pull at an edge is no press of a button.
addEventListener('click', e => { if (e.target.closest?.('[data-web-grip]')) e.stopPropagation() }, true)
addEventListener('focusin', e => { if (url(e)) { app.event('web-typing', '1'); queueMicrotask(() => e.target.select()) } })
addEventListener('focusout', e => {
  if (url(e)) { app.event('web-typing', ''); requestAnimationFrame(tidy) }
  const bar = e.target.closest?.('[data-browser-device-toolbar]'); if (bar && !(e.relatedTarget && bar.contains(e.relatedTarget)) && document.hasFocus()) app.event('web-size-use')
})
// The letters beside what can be added open it, as in the empty panel.
addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey && /^[a-z]$/i.test(e.key) && aside('[data-panel-adds]')) { e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-key', e.key) } }, true)
addEventListener('keydown', e => {
  if (e.isComposing) { if (url(e) && e.key === 'Enter') e.preventDefault(); return }
  if (url(e) && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.target.blur(); return }
  if (pull && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pull = null; app.event('web-pull', 'let', ''); follow(); return }
  const g = e.target.closest?.('[data-web-grip]'); if (g && /^Arrow/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); app.event('web-pull-key', g.dataset.webGrip, e.key + (e.shiftKey ? '+' : '')); return }
  if (!e.target.closest?.('[data-web-find]')) return
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); app.event('web-find-end') } else if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); e.stopPropagation(); app.event(e.shiftKey ? 'web-find-last' : 'web-find-next') }
}, true)
addEventListener('error', e => { const at = e.target?.dataset?.webIcon; if (at) app.event('web-icon-no', at) }, true)

// What was visited, by project, kept where T3 Code keeps it, so both know the same addresses.
const PAST = 't3code:browser-history:v1', ICONS = 't3code:browser-favicons:v1', local = h => /^(localhost|0\.0\.0\.0|\[?::1?\]?|127(\.\d+){3})$/.test(h)
let base, book = null
const store = () => base ??= new Promise((ok, no) => { const r = indexedDB.open(PAST, 1); r.onupgradeneeded = () => r.result.createObjectStore('history'); r.onerror = () => { base = undefined; no(r.error) }; r.onsuccess = () => { r.result.onclose = () => { base = undefined }; r.result.onversionchange = () => { r.result.close(); base = undefined }; ok(r.result) } })
const keep = async change => { const db = await store(); return new Promise((ok, no) => {
  const t = db.transaction('history', change ? 'readwrite' : 'readonly'), s = t.objectStore('history'), r = s.get(PAST); let v
  r.onsuccess = () => { v = r.result ?? { byProjectKey: {}, projectKeyByThreadKey: {} }; const n = change?.(v); if (n) s.put(v = n, PAST) }
  t.oncomplete = () => ok(v); t.onabort = () => no(t.error)
}) }
const said = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(PAST)
const clean = raw => { try { const u = new URL(raw); u.username = u.password = ''; return u.href.length > 2048 ? null : u } catch { return null } }
const same = u => { const c = new URL(u); if (local(c.hostname)) c.hostname = 'localhost'; return c }, visit = u => same(u).href, titled = u => { const c = same(u); if (c.pathname !== '/' && c.pathname.endsWith('/')) c.pathname = c.pathname.slice(0, -1); return c.href }
const keyOf = (v, b) => b.key || v.projectKeyByThreadKey?.[b.thread] || ''
const show = v => { if (book) app.event('web-pasts', '', JSON.stringify((v.byProjectKey[keyOf(v, book)] ?? []).slice(0, 12))) }
const past = async b => {
  await null
  if (b.do === 'read') { book = b; icons() } else {
    const u = clean(b.url); if (!u) return
    const v = await keep(v => {
      const key = keyOf(v, b); if (!key) return; const list = v.byProjectKey[key] ?? []; let next
      if (b.do === 'visit') { const was = list.find(e => visit(e.url) === visit(u)); next = [{ ...was, url: was && (local(new URL(was.url).hostname) || !local(u.hostname)) ? was.url : u.href, lastVisitedAt: Date.now() }, ...list.filter(e => e !== was)].slice(0, 50) }
      else if (b.do === 'drop') next = list.filter(e => e.url !== b.url)
      else { const k = titled(u), title = b.title.trim().slice(0, 512); if (!title || !list.some(e => titled(e.url) === k && e.title !== title)) return; next = list.map(e => titled(e.url) === k ? { ...e, title } : e) }
      const by = { ...v.byProjectKey, [key]: next }, keys = Object.keys(by).sort((a, b) => (by[b][0]?.lastVisitedAt ?? 0) - (by[a][0]?.lastVisitedAt ?? 0)).slice(0, 20)
      return { ...v, byProjectKey: Object.fromEntries(keys.map(k => [k, by[k]])), projectKeyByThreadKey: { ...v.projectKeyByThreadKey, [b.thread]: key } }
    }); said?.postMessage(null); return show(v)
  }
  show(await keep())
}
said?.addEventListener('message', () => { if (book) quiet(keep().then(show)) })
const icons = () => {
  let by = {}; try { by = JSON.parse(localStorage.getItem(ICONS))?.state?.byKey ?? {} } catch { }
  const out = {}; for (const [k, v] of Object.entries(by)) if (book?.project && k.startsWith(book.project + ' ')) { try { const u = new URL(k.slice(book.project.length + 1)); out[u.origin] = v.dataUrl; if (local(u.hostname)) for (const h of ['localhost', '127.0.0.1', '0.0.0.0', '[::1]']) out[`${u.protocol}//${h}${u.port ? ':' + u.port : ''}`] = v.dataUrl } catch { } }
  app.event('web-icons', '', JSON.stringify(out))
}
// The mark of a site is kept for its project. Only pictures T3 Code would keep too.
const mark = f => {
  if (!book?.project || !/^data:image\/png;base64,[a-z0-9+/]+={0,2}$/i.test(f?.dataUrl ?? '') || !(f.capturedAt >= 0)) return
  let u; try { u = new URL(f.pageUrl) } catch { return } if (!/^https?:$/.test(u.protocol)) return
  const key = `${book.project} ${u.protocol}//${local(u.hostname) ? 'localhost' : u.hostname}:${u.port || (u.protocol === 'https:' ? 443 : 80)}`; let v; try { v = JSON.parse(localStorage.getItem(ICONS)) } catch { }
  const by = { ...v?.state?.byKey }; if (by[key]?.capturedAt >= f.capturedAt) return; by[key] = { ...by[key], dataUrl: f.dataUrl, capturedAt: f.capturedAt }
  const kept = Object.entries(by).sort((a, b) => b[1].capturedAt - a[1].capturedAt).slice(0, 40); try { localStorage.setItem(ICONS, JSON.stringify({ state: { ...v?.state, byKey: Object.fromEntries(kept) }, version: 1 })) } catch { return } icons()
}

// Another machine's own addresses load through it. The app asks for the way there, a ticket is good for a while.
const signed = async (id, path, more = {}) => { const t = await pass(id); if (!t) return null; const u = new URL(path, baseAt(id)); for (const k in more) u.searchParams.set(k, more[k]); u.searchParams.set('wsTicket', t); return u }
const way = async id => { const u = await signed(id, '/api/preview/tunnel'); if (!u) return null; u.protocol = u.protocol.replace('http', 'ws'); return u.href }
const save = async ({ env, name, ...more }) => { const u = await signed(env, '/api/preview-stream/download', more); if (!u) return; const a = document.createElement('a'); a.href = u.href; a.download = name; a.click() }

// The marks a reader draws on a page look like the app around it.
let theme = ''
const dress = () => {
  const s = getComputedStyle(document.documentElement), v = (n, d) => s.getPropertyValue(n).trim() || d
  const t = { colorScheme: document.documentElement.classList.contains('dark') ? 'dark' : 'light', radius: v('--radius', '0.625rem'), background: v('--background', 'white'), foreground: v('--contrast-foreground', 'oklch(0.269 0 0)'), popover: v('--popover', 'white'), popoverForeground: v('--contrast-popover-foreground', 'oklch(0.269 0 0)'), primary: v('--primary', 'oklch(0.488 0.217 264)'), primaryForeground: v('--primary-foreground', 'white'), muted: v('--muted', 'rgb(0 0 0 / 4%)'), mutedForeground: v('--contrast-muted-foreground', 'oklch(0.556 0 0)'), accent: v('--accent', 'rgb(0 0 0 / 4%)'), accentForeground: v('--contrast-accent-foreground', 'oklch(0.269 0 0)'), border: v('--contrast-border', 'rgb(0 0 0 / 8%)'), input: v('--contrast-input', 'rgb(0 0 0 / 10%)'), ring: v('--ring', 'oklch(0.488 0.217 264)'), fontSans: v('--font-sans', s.fontFamily || 'system-ui, sans-serif'), fontMono: v('--font-mono', 'ui-monospace, monospace') }
  const now = JSON.stringify(t); if (now === theme) return; theme = now; bridge.setAnnotationTheme?.(t)?.catch?.(() => { theme = '' })
}

let dressDue = 0
const dressSoon = () => { dressDue ||= requestAnimationFrame(() => { dressDue = 0; dress() }) }

if (bridge?.createTab) {
  const on = (name, f) => { try { bridge[name]?.(f) } catch (e) { console.warn('browser', name, e) } }
  on('onStateChange', (id, state) => { const t = tabs.get(id); if (!t) return; t.state = state; if (state.webContentsId === null) t.lost?.(); if (state.favicon && t.env === env) mark(state.favicon); if (t.env === env) app.event('web-state', id, JSON.stringify(state)); follow(100) })
  on('onPointerEvent', e => { const t = tabs.get(e.tabId); if (!t?.wrap) return; if (!t.mark) { t.mark = document.createElement('div'); t.mark.ariaHidden = 'true'; t.mark.dataset.agentBrowserCursor = ''; t.mark.className = 'pointer-events-none absolute left-0 top-0 z-40 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none' } if (t.mark.parentNode !== t.wrap) t.wrap.append(t.mark); t.point = e; aim(t, true) })
  on('onFindResult', e => app.event('web-found', e.tabId, `${e.activeMatchOrdinal} ${e.matches}`))
  on('onOpenLink', e => app.event('web-link', '', JSON.stringify(e)))
  on('onTunnelAccessRequest', ({ requestId, environmentId }) => { Promise.race([way(environmentId), new Promise(ok => setTimeout(ok, 10000, null))]).catch(() => null).then(u => bridge.resolveTunnelAccess(requestId, u ?? null)) })
  dressSoon(); new MutationObserver(dressSoon).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] }); new MutationObserver(dressSoon).observe(document.head, { childList: true, subtree: true, characterData: true })
  new MutationObserver(records => { if (touchesWeb(records)) lookSoon() }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-browser-surface-slot', 'style', 'data-scale'] }); addEventListener('resize', lookSoon); addEventListener('transitionrun', e => { if (tabs.size && e.target?.closest?.('[data-workspace-area=panel],[data-slot=sidebar],[data-slot=sidebar-gap],[data-chat-header],[data-k^="float:"]')) follow() }, true); setInterval(() => { if (tabs.size && find('[data-browser-surface-slot]')) place() }, 1000)
  try { main.onWindowZoomFactorChange?.(lookSoon) } catch { }
  Object.assign(extra, {
    'web-pages': v => {
      const d = JSON.parse(v), was = env === d.env ? wants : new Set(); env = d.env; wants = new Set(d.pages.map(p => p.id))
      for (const t of [...tabs.values()]) if (t.env === env && !wants.has(t.id)) shut(t)
      for (const p of d.pages) { const t = tabs.get(p.id); if (!t) { open(p, env); continue } if (t.tools && (p.put && !t.want.put || p.done && !t.want.done)) { t.tools = false; line(t, () => bridge.closeDevTools?.(t.id)) } t.want = p; if (p.driven) paintOn(t, p); if (!was.has(p.id) && t.state) { const s = JSON.stringify(t.state); queueMicrotask(() => app.event('web-state', p.id, s)) } }
      follow()
    },
    'web-do': v => { const d = JSON.parse(v), t = tabs.get(d.id), path = d.do.split('.'), own = path.length > 1 ? bridge[path[0]] : bridge, f = own?.[path.at(-1)]; if (!f) return; if (t && d.do === 'openDevTools') t.tools = true; const go = async () => f.call(own, ...(d.id ? [d.id] : []), ...d.with); (t ? line(t, go) : go()).catch(e => { if (path.length > 1) app.event('web-failed', 'window', String(e?.message ?? '')) }) },
    'web-focus-page': id => requestAnimationFrame(() => tabs.get(id)?.view?.focus()),
    'web-yield': id => { if (tabs.get(id)?.view === document.activeElement) requestAnimationFrame(() => app.place('draft', 'data-input')?.focus({ preventScroll: true })) },
    'web-keys': v => quiet(bridge.setForwardedShortcuts?.(JSON.parse(v))),
  })
} else {
  // Only the room for a page counts here: nothing is laid over it.
  new MutationObserver(records => { if (touchesWeb(records)) lookSoon() }).observe(document.body, { childList: true, subtree: true }); addEventListener('resize', lookSoon)
}
new MutationObserver(records => { if (records.some(m => m.target.matches?.('[data-preview-url-input]'))) tidy() }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['value'] })
Object.assign(extra, {
  'web-select': select, 'web-blur': () => document.activeElement?.blur?.(), 'web-save': v => save(JSON.parse(v)).catch(() => { }), 'web-past': v => quiet(past(JSON.parse(v))),
  'web-later': v => { const [name, ms] = v.split(' '); clearTimeout(later[name]); later[name] = setTimeout(() => app.event(name), +ms) },
})
const start = () => { app.event('web-on', bridge?.createTab ? '' : 'far'); if (floats) app.event('web-far-may-out') }; hello.push(start); start()
