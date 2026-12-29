// A page that runs in the server's browser: its pictures come here, and what is pressed and typed goes there.
// An `x-far` streams while it is on the page. What stands around it, and what the page asks, is drawn by src/browser_far.blood.
import { createPreviewFramePainter as painter, createPreviewStreamClient as client, previewStreamModifiers as mods, uploadPreviewStreamFiles as upload } from './browser_stream.js'
import { extra } from './main.js'; import { apiAt, baseAt } from './link.js'; import { shapes } from './float.js'
const app = window.bloodCode, all = new Map(), MARK = '\u200b', PATH = '/api/preview-stream'

// Pictures and sockets cannot carry a sign-in, so a short-lived ticket goes into their address.
const ways = new Map()
export const pass = async (id, fresh) => {
  const w = ways.get(id); if (!fresh && w && w.until - Date.now() > 30000) return w.ticket
  const ask = p => apiAt(id, p, { method: 'POST' }); let r = await ask('/api/auth/websocket-ticket/media'); if (r.status === 404) r = await ask('/api/auth/websocket-ticket'); if (!r.ok) return null
  const t = await r.json(); ways.set(id, { ticket: t.ticket, until: Date.parse(t.expiresAt) }); return t.ticket
}
const access = async (id, fresh) => { const t = await pass(id, fresh); if (!t) return null; const http = new URL(PATH, baseAt(id)).href; return { httpBase: http, wsBase: http.replace(/^http/, 'ws'), query: { wsTicket: t }, credentials: false } }

const named = b => b === 0 ? 'left' : b === 1 ? 'middle' : b === 2 ? 'right' : 'none', pressed = b => b & 1 ? 'left' : b & 2 ? 'right' : b & 4 ? 'middle' : 'none', past = b => b === 3 ? -1 : b === 4 ? 1 : 0
const BACK = { key: 'Backspace', code: 'Backspace', keyCode: 8 }, DELETE = { key: 'Delete', code: 'Delete', keyCode: 46 }, COPY = { key: 'c', code: 'KeyC', keyCode: 67 }, CUT = { key: 'x', code: 'KeyX', keyCode: 88 }

customElements.define('x-far', class extends HTMLElement {
  static observedAttributes = ['data-shut']
  connectedCallback() { queueMicrotask(() => {
    if (!this.isConnected || this.on) return
    this.on = true; const d = this.dataset; this.key = d.key; if (!this.canvas) this.build()
    all.set(this.key, this); this.refused = 0; this.cap = null; this.size = null; this.drawn = false; this.fresh(); this.tell('begin')
    this.sizes = new ResizeObserver(() => { this.slow ??= setTimeout(() => this.measure(), this.size ? 150 : 0) }); this.sizes.observe(this)
  }) }
  disconnectedCallback() { queueMicrotask(() => {
    if (this.isConnected || !this.on) return
    this.on = false; this.sizes.disconnect(); clearTimeout(this.slow); clearTimeout(this.caps); this.slow = null; this.end(); if (all.get(this.key) === this) all.delete(this.key)
  }) }
  attributeChangedCallback() { if (this.area) this.free() }
  tell(what, value = '') { app.event('web-far-' + what, this.key, typeof value === 'string' ? value : JSON.stringify(value)) }
  mine() { return this.control?.controller === 'you' }
  send(m) { return this.client?.send(m) ?? false }
  free() { this.area.disabled = this.dataset.shut !== undefined || !this.mine() }

  build() {
    const c = this.canvas = document.createElement('canvas'), a = this.area = document.createElement('textarea'); c.className = 'block size-full touch-none object-contain'
    // Pinned to the corner so focus does not scroll. 16px keeps iOS from zooming in.
    a.className = 'sr-only top-0 left-0 text-base'; a.ariaLabel = 'Browser page'; a.setAttribute('aria-description', 'Press Shift+Escape to leave the browser page.'); for (const k of ['autocapitalize', 'autocomplete', 'autocorrect']) a.setAttribute(k, 'off'); a.spellcheck = false; a.disabled = true; a.value = MARK
    this.mark = document.createElement('div'); this.mark.hidden = true; this.mark.ariaHidden = 'true'; this.mark.dataset.agentBrowserCursor = ''; this.mark.className = 'pointer-events-none absolute left-0 top-0 z-40 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none'
    this.append(c, a, this.mark); this.paint = null
    for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) c.addEventListener(k, e => this.pointer(e))
    c.addEventListener('mousedown', e => e.preventDefault()); c.addEventListener('contextmenu', e => e.preventDefault())
    // The side buttons of a mouse go back and forward in the page, not in the app.
    this.addEventListener('mouseup', e => { const n = past(e.button); if (n) { e.preventDefault(); this.send({ type: 'history', delta: n }) } })
    c.addEventListener('wheel', e => { const p = this.at(e.clientX, e.clientY); if (!p) return; e.preventDefault(); const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.view?.height ?? 0 : 1; this.roll(p, e.deltaX * unit, e.deltaY * unit, mods(e)) }, { passive: false })
    a.addEventListener('focus', () => this.blank()); a.addEventListener('blur', () => this.lift())
    a.addEventListener('keydown', e => this.stroke('down', e)); a.addEventListener('keyup', e => this.stroke('up', e))
    a.addEventListener('input', e => {
      if (e.isComposing) return
      if (this.sent) this.sent = false; else if (e.inputType === 'deleteContentBackward') this.tap(BACK); else if (e.inputType === 'deleteContentForward') this.tap(DELETE)
      else { const t = a.value.replace(/^\u200b/, ''); if (t) this.send({ type: 'text', text: t }) }
      this.blank(); e.stopPropagation()
    })
    a.addEventListener('compositionend', e => { const t = e.data.replace(/^\u200b/, ''); if (t) this.send({ type: 'text', text: t }); this.blank() })
    // The menu's Copy and Cut press no key, so the page gets the shortcut it copies on.
    const clip = k => e => { e.preventDefault(); e.stopPropagation(); if (this.mine()) this.tap(k, 2) }; a.addEventListener('copy', clip(COPY)); a.addEventListener('cut', clip(CUT))
    a.addEventListener('paste', e => { e.preventDefault(); e.stopPropagation(); const t = e.clipboardData.getData('text/plain'); if (t) this.send({ type: 'text', text: t }) })
  }
  fresh() { this.buttons = 0; this.clicks = { left: 1, middle: 1, right: 1, none: 1 }; this.last = this.click = this.touch = this.probe = this.probed = this.move = this.wheel = null; this.keys = new Map(); this.sent = false; cancelAnimationFrame(this.frame); this.frame = 0 }
  clear() { this.fresh(); if (this.area) { this.area.value = MARK; this.area.blur() } }

  // The stream. A new size goes to the open one, since a new connection loses the control.
  measure() {
    this.slow = null; const r = this.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return
    const size = { width: Math.round(r.width), height: Math.round(r.height) }, was = this.size; if (was?.width === size.width && was.height === size.height) return
    this.size = size; if (this.dataset.follow !== undefined) this.send({ type: 'resize', ...size }); clearTimeout(this.caps); this.caps = setTimeout(() => this.limit(), was ? 300 : 0)
  }
  limit() {
    const by = devicePixelRatio || 1, w = Math.max(1, Math.round(this.size.width * by)), h = Math.max(1, Math.round(this.size.height * by)), c = this.cap, keep = (n, was) => was && n <= was && n > was * .85 ? was : n
    const next = { w: keep(w, c?.w), h: keep(h, c?.h) }; if (c?.w === next.w && c.h === next.h) return
    this.cap = next; if (!this.client?.setFrameCap(next.w, next.h)) this.begin()
  }
  async begin(renew) {
    this.end(); const turn = this.turn = (this.turn ?? 0) + 1, d = this.dataset; let a = null
    try { a = await access(d.env, renew) } catch { }
    if (turn !== this.turn || !this.on) return
    if (!a) { this.later = setTimeout(() => this.begin(true), 10000); return }
    this.paint = painter(this.canvas, () => { if (this.drawn) return; this.drawn = true; this.wait(); this.tell('drawn') })
    this.client = client({ access: a, threadId: d.thread, tabId: d.tab, maxWidth: this.cap.w, maxHeight: this.cap.h, paused: document.hidden }, {
      onFrame: f => { this.refused = 0; this.paint.paint(f) },
      onViewport: v => { this.view = v; shaped(this.key, v) },
      onProbe: r => { if (!this.mine()) return; this.probed = { ...r, at: performance.now() }; const p = this.probe; if (!p || p.x !== r.x || p.y !== r.y) return; p.editable = r.editable; p.answered = true; if (!p.tapped) return; this.probe = null; r.editable ? this.enter() : this.area.blur() },
      onPointer: p => this.cursor(p),
      onClipboard: t => { navigator.clipboard.writeText(t).catch(() => this.tell('copied', t)) },
      onDownload: f => this.tell('file', { name: f.fileName, url: f.url }), onPopup: id => this.tell('popup', id),
      onFileChooser: c => { this.chooser = c; this.tell('files', c ? { many: c.multiple, accept: c.accept } : '') },
      onSelectMenu: m => this.choose(m),
      onControl: c => {
        const was = this.mine(), asked = this.control?.dialog?.authChallengeId, typing = document.activeElement === this.area; this.control = c; this.free(); this.tell('control', c)
        if (typing && c.dialog?.type === 'auth' && c.dialog.authChallengeId !== asked) requestAnimationFrame(() => this.parentElement?.querySelector('[data-input=web-far-text]')?.focus({ preventScroll: true }))
        if (!this.mine()) { this.choose(null); this.clear(); this.pointed() } else { this.pointed(); if (!was && this.dataset.follow !== undefined && this.size) this.client?.send({ type: 'resize', ...this.size }) }
      },
      onConnectedChange: on => { this.linked = on; this.wait(); if (on) return; this.lose() },
      onHostSetup: s => this.tell('setup', s), onUnavailable: why => this.tell('away', why || 'The browser is unavailable.'), onGone: () => { },
      onUnauthorized: () => { const n = ++this.refused; if (n >= 3) { this.area.blur(); return this.tell('denied') } this.later = setTimeout(() => this.begin(true), n === 1 ? 0 : 1000 * 2 ** (n - 1)) },
    })
  }
  lose() { this.chooser = this.control = null; this.tell('control'); this.tell('files'); this.choose(null); this.clear(); this.free() }
  end() { this.turn = (this.turn ?? 0) + 1; clearTimeout(this.later); clearTimeout(this.idle); this.linked = false; if (!this.client) return; this.paint.stop(); const c = this.client; this.client = null; c.stop(); this.lose() }
  // A new viewer gets a picture within seconds, so silence means the server's browser is not drawing.
  wait() { clearTimeout(this.idle); if (document.hidden || !this.linked || this.drawn) return; this.idle = setTimeout(() => this.tell('stalled'), 10000) }
  hide() { if (document.hidden) { this.drop(); this.clear() } this.client?.setPaused(document.hidden); this.wait() }

  // Points of the page under the pointer. The picture is as large as it fits, in the middle.
  fit() { const r = this.canvas.getBoundingClientRect(), c = this.canvas, k = Math.min(r.width / c.width, r.height / c.height), w = c.width * k, h = c.height * k; return w > 0 && h > 0 ? { x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2, w, h } : null }
  at(x, y, near) {
    const v = this.view; if (!v || !this.drawn || !this.mine()) return null; const f = this.fit(); if (!f) return null
    const px = (x - f.x) * v.width / f.w, py = (y - f.y) * v.height / f.h; if (!near && (px < 0 || py < 0 || px > v.width || py > v.height)) return null
    return { x: Math.min(Math.max(px, 0), v.width), y: Math.min(Math.max(py, 0), v.height), scale: v.width / f.w }
  }
  soon() { this.frame ||= requestAnimationFrame(() => this.flush()) }
  flush() { cancelAnimationFrame(this.frame); this.frame = 0; const { move, wheel } = this; this.move = this.wheel = null; if (move) this.send(move); if (wheel) this.send(wheel) }
  roll(p, dx, dy, m) { const w = this.wheel; this.wheel = { type: 'wheel', x: p.x, y: p.y, deltaX: (w?.deltaX ?? 0) + dx, deltaY: (w?.deltaY ?? 0) + dy, modifiers: m }; this.soon() }
  count(button, x, y, time) { const l = this.click, n = l && l.button === button && time - l.time < 500 && Math.hypot(x - l.x, y - l.y) < 4 ? l.n + 1 : 1; this.click = { button, x, y, time, n }; return n }
  enter() { this.area.focus({ preventScroll: true }) }
  pointer(e) {
    if (!this.mine() || past(e.button)) return
    const { type, pointerId: id, clientX: x, clientY: y } = e, off = type === 'pointercancel'
    if (off && this.touch?.id === id) { this.touch = this.probe = null; return }
    if (e.pointerType === 'touch' && !off) return this.finger(e, type, id, x, y)
    const was = this.buttons; if ((off || type === 'pointerup') && !was) return; if (off || type === 'pointerup') this.buttons = off ? 0 : e.buttons & 7
    const p = this.at(x, y, type !== 'pointerdown' && (off || type === 'pointerup' || was || e.buttons)); if (!p) return
    this.last = { x: p.x, y: p.y }; const at = { x: p.x, y: p.y, modifiers: mods(e) }
    const press = (action, button, buttons) => { if (action === 'down') this.clicks[button] = this.count(button, x, y, e.timeStamp); this.send({ type: 'mouse', action, ...at, button, buttons, clickCount: this.clicks[button] }) }
    if (type === 'pointerdown') { this.enter(); try { this.canvas.setPointerCapture(id) } catch { } this.flush(); this.buttons = e.buttons & 7; return press('down', named(e.button), e.buttons) }
    if (type === 'pointerup') { this.flush(); return press('up', named(e.button), e.buttons) }
    // A second button pressed meanwhile arrives as a move. When the pointer is taken away, every held one is let go.
    const next = off ? 0 : e.buttons & 7, other = was ^ next
    if (was && other) { this.flush(); let b = was; for (const bit of [1, 2, 4]) if (other & bit) { b ^= bit; press(next & bit ? 'down' : 'up', pressed(bit), b) } this.buttons = next }
    if (!off) { this.move = { type: 'mouse', action: 'move', ...at, button: pressed(e.buttons), buttons: e.buttons, clickCount: 0 }; this.soon() }
  }
  finger(e, type, id, x, y) {
    const p = this.at(x, y, type === 'pointermove'), t = this.touch
    if (type === 'pointerdown') {
      if (!e.isPrimary) return; this.touch = { id, x, y, lx: x, ly: y, pans: false }; const l = this.probed, near = p && l && performance.now() - l.at < 10000 && Math.hypot(p.x - l.x, p.y - l.y) < 24
      this.probe = p ? { x: p.x, y: p.y, editable: near ? l.editable : null, answered: false, tapped: false } : null; if (p) this.send({ type: 'probe', x: p.x, y: p.y }); return
    }
    if (t?.id !== id) return
    if (type === 'pointermove') { if (!t.pans && Math.hypot(x - t.x, y - t.y) < 8) return; t.pans = true; if (p) this.roll(p, (t.lx - x) * p.scale, (t.ly - y) * p.scale, 0); t.lx = x; t.ly = y; return }
    this.touch = null; const q = this.probe; if (t.pans) { this.probe = null; return } if (!p) return
    // iOS shows its keyboard only during the tap; a later answer still brings up Android's.
    if (q?.editable === true) this.enter(); else if (q?.editable === false) this.area.blur(); if (q && !q.answered) q.tapped = true; else this.probe = null
    this.flush(); const clickCount = this.count('left', x, y, e.timeStamp), at = { x: p.x, y: p.y, modifiers: 0 }
    this.send({ type: 'mouse', action: 'move', ...at, button: 'none', buttons: 0, clickCount: 0 }); this.send({ type: 'mouse', action: 'down', ...at, button: 'left', buttons: 1, clickCount }); this.send({ type: 'mouse', action: 'up', ...at, button: 'left', buttons: 0, clickCount })
  }

  // Keys. The field holds one unseen letter, because Android tells of Backspace only as something deleted.
  blank() { this.sent = false; this.area.value = MARK; this.area.setSelectionRange(1, 1) }
  tap(k, modifiers = 0) { this.send({ type: 'key', action: 'down', ...k, modifiers }); this.send({ type: 'key', action: 'up', ...k, modifiers }) }
  lift() { if (this.mine()) for (const k of this.keys.values()) this.send({ type: 'key', action: 'up', ...k, modifiers: 0 }); this.keys.clear() }
  drop() { if (!this.mine()) return; let b = this.buttons; if (b) { this.flush(); const p = this.last ?? { x: 0, y: 0 }; this.buttons = 0; for (const bit of [1, 2, 4]) if (b & bit) { b ^= bit; const button = pressed(bit); this.send({ type: 'mouse', action: 'up', x: p.x, y: p.y, button, buttons: b, clickCount: this.clicks[button], modifiers: 0 }) } } this.lift() }
  stroke(action, e) {
    if (!this.mine()) return; this.sent = false
    if (e.isComposing || e.keyCode === 229 || e.key === 'Process' || e.key === 'Unidentified') return
    if (e.key === 'Escape' && e.shiftKey) { e.preventDefault(); e.stopPropagation(); if (action === 'down') this.area.blur(); return }
    const short = e.ctrlKey || e.metaKey; if (short && e.key.toLowerCase() === 'v' || e.shiftKey && e.key === 'Insert') return
    const text = short ? undefined : [...e.key].length === 1 ? e.key : e.key === 'Enter' ? '\r' : undefined, id = e.code || e.key
    if (id) action === 'down' ? this.keys.set(id, { key: e.key, code: e.code, keyCode: e.keyCode }) : this.keys.delete(id)
    this.send({ type: 'key', action, key: e.key, code: e.code, keyCode: e.keyCode, ...(action === 'down' && text !== undefined ? { text } : {}), modifiers: mods(e) })
    this.sent = action === 'down' && !short && (text !== undefined || e.key === 'Backspace' || e.key === 'Delete')
    // Copying and cutting happen in the page. A key that would edit this box puts its mark in the box's own undo, which would then type it.
    const bare = e.ctrlKey !== e.metaKey && !e.altKey && !e.shiftKey
    if (bare && 'cxz'.includes(e.key.toLowerCase()) || short && (e.key === 'Backspace' || e.key === 'Delete')) e.preventDefault()
    if (!short) { e.preventDefault(); e.stopPropagation() }
  }

  // A list the page opened is drawn by Blood, under its place in the picture.
  choose(m) {
    if (!m) { if (this.list) { this.list = null; this.tell('list') } return }
    const f = this.fit(), v = this.view; if (!f || !v || !this.mine()) return; this.list = m; const kx = f.w / v.width, ky = f.h / v.height
    this.tell('list', { id: m.id, at: [f.x + m.x * kx, f.y + m.y * ky, m.width * kx, m.height * ky].map(Math.round), on: m.selectedIndex, all: m.options })
  }
  // Where the agent points in the page.
  cursor(p) {
    const c = this.canvas, v = this.view; if (!v || c.width < 1) return; const w = c.clientWidth, h = c.clientHeight, k = Math.min(w / c.width, h / c.height), pw = c.width * k, ph = c.height * k
    this.spot = point(this.mark, (w - pw) / 2 + p.x * pw / v.width, (h - ph) / 2 + p.y * ph / v.height, p.phase === 'click', () => .35); this.pointed()
  }
  pointed() { this.mark.hidden = !this.spot || this.mine() || this.dataset.shut !== undefined }
})
// The agent's pointer: bright while it moves, then faint.
export const point = (e, x, y, click, rest) => {
  const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="relative size-5 -translate-x-0.5 -translate-y-0.5 fill-background stroke-2 text-primary drop-shadow-sm"><path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"></path></svg>'
  e.innerHTML = (click ? '<span class="absolute left-0.5 top-0.5 size-4 animate-status-ping rounded-full bg-primary/25 motion-reduce:animate-none"></span>' : '') + icon
  e.style.transform = `translate3d(${x}px, ${y}px, 0)`; e.style.opacity = 1; clearTimeout(e.rests); e.rests = setTimeout(() => { e.style.opacity = rest() }, 700); return true
}
const views = new Map(), shaped = (key, v) => { const was = views.get(key); views.set(key, v); if (was?.width !== v.width || was.height !== v.height) extra['device-place']?.() }
shapes.far = key => views.get(key)
document.addEventListener('visibilitychange', () => { for (const e of all.values()) e.hide() })

// The page in a window of its own, for as long as that window is open.
let out = null
const video = HTMLVideoElement.prototype
export const floats = !!HTMLCanvasElement.prototype.captureStream && ((document.pictureInPictureEnabled && !!video.requestPictureInPicture) || !!video.webkitSetPresentationMode)
const close = () => { const o = out; if (!o) return; out = null; o.stop(); app.event('web-far-out', '') }
const open = async d => {
  close(); const seed = all.get(d.key), from = seed?.drawn ? seed.canvas : null, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = from?.width || 640; c.height = from?.height || 400
  const stream = c.captureStream(); from ? g.drawImage(from, 0, 0) : g.fillRect(0, 0, c.width, c.height)
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = stream; v.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none'; document.body.append(v)
  const p = painter(c); let link = null, gone = false, tries = 0, timer = 0; const leave = () => { if (out === me) close() }, mode = () => { if (v.webkitPresentationMode !== 'picture-in-picture') leave() }
  const join = async renew => { const a = await access(d.env, renew).catch(() => null); if (gone) return; if (!a) return leave(); link = client({ access: a, threadId: d.thread, tabId: d.tab, maxWidth: 1280, maxHeight: 1280, interactive: false }, { onFrame: f => { tries = 0; p.paint(f) }, onViewport() { }, onConnectedChange() { }, onUnauthorized: () => { if (gone) return; if (tries >= 5) return leave(); timer = setTimeout(() => join(true), 1000 * 2 ** tries++) }, onGone: leave, onHostSetup: leave, onUnavailable: leave }) }
  const me = out = { stop() { gone = true; clearTimeout(timer); link?.stop(); p.stop(); v.removeEventListener('leavepictureinpicture', leave); v.removeEventListener('webkitpresentationmodechanged', mode); if (document.pictureInPictureElement === v) document.exitPictureInPicture().catch(() => { }); else if (v.webkitPresentationMode === 'picture-in-picture') v.webkitSetPresentationMode('inline'); for (const t of stream.getTracks()) t.stop(); v.srcObject = null; v.remove() } }
  app.event('web-far-out', d.key)
  try {
    await v.play(); if (v.readyState < 1) await new Promise(ok => v.addEventListener('loadedmetadata', ok, { once: true }))
    if (document.pictureInPictureEnabled && v.requestPictureInPicture) { v.addEventListener('leavepictureinpicture', leave); await v.requestPictureInPicture() } else { v.addEventListener('webkitpresentationmodechanged', mode); v.webkitSetPresentationMode('picture-in-picture') }
  } catch (e) { if (!gone) { leave(); app.event('web-failed', 'out', String(e?.message ?? '')) } return }
  if (out === me) join(false)
}
const pick = document.createElement('input'); pick.type = 'file'; pick.hidden = true; let picking = null; document.body.append(pick)
const hand = async (e, files) => { const c = e?.chooser; if (!c) return; e.tell('busy', '1'); try { await upload(c, files); if (e.chooser === c) { e.chooser = null; e.tell('files') } } catch (x) { app.event('web-failed', 'files', String(x?.message ?? '')) } e.tell('busy') }
pick.addEventListener('change', () => { const files = [...pick.files]; pick.value = ''; if (files.length) hand(picking, files) })
Object.assign(extra, {
  'web-far-send': v => { const [key, m] = JSON.parse(v), e = all.get(key); if (e && m.type === 'selectMenu') { e.list = null; e.enter() } e?.send(m) },
  'web-far-again': key => { const e = all.get(key); if (e) { e.refused = 0; e.begin(true) } },
  'web-far-pick': key => { const e = picking = all.get(key), c = e?.chooser; if (!c) return; pick.multiple = c.multiple; pick.accept = c.accept; pick.click() },
  'web-far-none': key => hand(all.get(key), []), 'web-far-copy': t => navigator.clipboard.writeText(t).catch(() => { }),
  'web-far-save': v => { const { name, url } = JSON.parse(v), a = document.createElement('a'); a.href = url; a.download = name; a.click() },
  'web-far-window': v => { const d = JSON.parse(v); d.open ? open(d) : close() },
})
