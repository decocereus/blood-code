// The picture of a simulator or emulator, its touch and its keys. Blood decides what stands around it.
// An `x-device` streams while it is on the page. What it shows and hears goes to Blood as `panel-dev-live-…` events.
import './panel_walk.js'
import { api, base } from './link.js'
import { extra } from './main.js'
import './float.js'
let streamMod
const loadStream = () => (streamMod ||= import('./device_stream.js'))
const app = window.bloodCode

// Pictures, event streams and sockets cannot carry a sign-in, so a short-lived ticket goes into their address.
let pass, pass_at = '', pass_until = 0
async function access(host, fresh) {
  const http = new URL('/api/device-hub', window.bloodCodeServer || base() || location.origin).href
  if (fresh || pass_at !== http || Date.now() > pass_until) {
    pass_at = http; pass_until = Date.now() + 60_000
    pass = (async () => {
      let r = await api('/api/auth/websocket-ticket/media', { method: 'POST' })
      if (!r.ok) r = await api('/api/auth/websocket-ticket', { method: 'POST' })
      if (!r.ok) throw Error(r.status === 401 || r.status === 403 ? 'This device is not allowed to do that.' : `The machine answered ${r.status}.`)
      return (await r.json()).ticket
    })()
    pass.catch(() => { pass_at = '' })
  }
  return { httpBase: http, wsBase: http.replace(/^http/, 'ws'), query: { wsTicket: await pass, hostId: host }, credentials: false }
}
const ask = (a, url) => `${url}${url.includes('?') ? '&' : '?'}${new URLSearchParams(a.query)}`

const TURNS = { landscape_left: 90, landscape_right: -90, portrait_upside_down: 180 }, wide = s => s?.orientation?.startsWith('landscape')
const aspect = (platform, s) => { if (!s) return platform === 'ios' ? 9 / 19.5 : 9 / 20; const a = Math.max(s.width, s.height), b = Math.min(s.width, s.height); return wide(s) ? a / b : b / a }
const all = new Map(), each = (key, f) => { for (const e of all.get(key) ?? []) return f(e) }

customElements.define('x-device', class extends HTMLElement {
  static observedAttributes = ['data-boxes', 'data-log', 'data-solid', 'data-keys']
  connectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected || this.on) return
      this.on = true; const d = this.dataset; this.key = d.key; [this.host, this.device] = [d.key.slice(0, d.key.indexOf('|')), d.key.slice(d.key.indexOf('|') + 1)]
      this.ios = d.platform === 'ios'
      if (!this.box) this.build()
      all.set(this.key, [...(all.get(this.key) ?? []), this])
      this.state = { status: 'connecting', detail: '', frame: false, input: false, why: '', mjpeg: false, solid: true, duo: null }; this.screen = null; this.angle = null
      this.sizes = new ResizeObserver(() => this.fit()); this.sizes.observe(this); this.fit()
      this.say(); this.begin()
    })
  }
  disconnectedCallback() {
    queueMicrotask(() => {
      if (this.isConnected || !this.on) return
      this.on = false; this.end(); this.sizes.disconnect()
      const left = (all.get(this.key) ?? []).filter(e => e !== this); left.length ? all.set(this.key, left) : all.delete(this.key)
    })
  }
  attributeChangedCallback(name) { if (!this.on) return; if (name === 'data-keys') this.solid?.keys(); else if (name === 'data-solid') this.stand(); else this.extras() }
  build() {
    this.box = document.createElement('div'); this.box.className = 'relative select-none'; this.box.style.touchAction = 'none'
    this.canvas = document.createElement('canvas'); this.canvas.style.cssText = 'position:absolute;display:block'
    this.frames = document.createElement('div'); this.frames.className = 'pointer-events-none absolute inset-0'; this.frames.setAttribute('aria-hidden', 'true')
    this.box.append(this.canvas, this.frames); this.append(this.box)
    let press = null
    const at = e => { const r = this.box.getBoundingClientRect(), c = v => Math.min(1, Math.max(0, v)); return [c((e.clientX - r.left) / r.width), c((e.clientY - r.top) / r.height)] }
    const lift = e => { if (press?.id !== e.pointerId) return; const [x, y] = e.type === 'lostpointercapture' ? press.at : at(e); press = null; this.client?.sendTouch('end', x, y) }
    this.box.addEventListener('pointerdown', e => {
      if (e.button || !this.state.input || press) return
      this.box.setPointerCapture(e.pointerId); this.focus({ preventScroll: true }); e.preventDefault()
      press = { id: e.pointerId, at: at(e) }; this.client?.sendTouch('begin', ...press.at)
    })
    this.box.addEventListener('pointermove', e => { if (press?.id !== e.pointerId) return; press.at = at(e); this.client?.sendTouch('move', ...press.at) })
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) this.box.addEventListener(k, lift)
    this.drop = () => { press = null }
    this.addEventListener('keydown', e => {
      if (e.target !== this || !this.client || !this.state.input) return
      if (e.metaKey && !['r', 'R'].includes(e.key)) return
      if (e.ctrlKey && e.key.toLowerCase() === 'v' || e.shiftKey && e.key === 'Insert') return // the browser pastes
      e.preventDefault(); e.stopPropagation(); this.client.sendKey(e, 'down')
    })
    this.addEventListener('keyup', e => { if (e.target === this) { this.client?.sendKey(e, 'up'); e.stopPropagation() } })
    this.addEventListener('paste', e => { if (e.target !== this) return; e.preventDefault(); this.client?.sendText(e.clipboardData.getData('text/plain')) })
  }
  tell(what, value) { app.event('panel-dev-live-' + what, this.key, value) }
  say(more) { Object.assign(this.state, more); const s = this.screen; this.tell('stream', JSON.stringify({ ...this.state, w: s?.width ?? 0, h: s?.height ?? 0, turn: s?.orientation ?? '', panel: s?.screenId ?? 0, hinges: s?.supportsHingeAngle === true, hinge: s?.hingeAngle ?? -1, pose: s?.hingePose ?? '' })) }
  async begin(fresh) {
    const turn = this.turn = (this.turn ?? 0) + 1
    try { this.access = await access(this.host, fresh) } catch (e) { if (turn === this.turn && this.on) this.say({ status: 'error', detail: e.message, input: false }); return }
    if (turn !== this.turn || !this.on) return
    let lost = 0
    const { createDeviceStreamClient } = await loadStream()
    if (turn !== this.turn || !this.on) return
    this.client = createDeviceStreamClient({ platform: this.dataset.platform, deviceId: this.device, access: this.access, serveSimOnly: this.dataset.kind === 'simlock' }, { present: (from, w, h) => { const c = this.canvas, x = c.getContext('2d'); if (!x) return false; if (c.width !== w || c.height !== h) { c.width = w; c.height = h } x.drawImage(from, 0, 0, w, h); this.drawn?.(); return true } }, {
      onDuoControl: duo => { if (duo.error && duo.error !== this.state.duo?.error) this.refused?.(); this.say({ duo }); this.solid?.asked() },
      onDuoUnavailable: () => this.say({ solid: false }),
      onStatus: (status, detail) => { this.say({ status, detail: detail ?? '', ...(status === 'streaming' ? { frame: true } : {}) }); if (status === 'streaming') this.begun = Date.now(); this.extras() },
      onScreen: s => { const old = this.screen; this.screen = s; this.fit(); this.say(); this.solid?.screen(); if (!this.ios && (old?.width !== s.width || old?.height !== s.height)) this.fold() },
      // A ticket lives for minutes, a panel for hours. One that ran out is renewed; one that is refused at once is not asked for forever.
      onUnauthorized: () => { this.stop(); if (this.tries >= 3) { this.tries = 0; return this.say({ status: 'error', detail: 'This device is not allowed to do that.', input: false }) } this.tries = Date.now() - (this.begun ?? 0) < 5000 || !this.begun ? (this.tries ?? 0) + 1 : 1; this.begun = 0; lost = setTimeout(() => this.on && this.begin(true), 300 * this.tries) },
      onMjpegFallback: () => { this.picture(true); this.say({ mjpeg: true }) },
      onCanvasVideo: () => { this.picture(false); this.say({ mjpeg: false }) },
      onInputConnected: (input, why) => { if (!input) this.drop(); this.say({ input, why: why ?? '' }) },
    })
    this.client.start(); this.extras(); this.stand()
  }
  // The 3D view stands while Blood wants one. Its code comes with the first.
  async stand() {
    const want = this.on && !!this.client && !!this.dataset.solid; this.fit()
    this.box.classList.toggle('invisible', want); this.box.classList.toggle('pointer-events-none', want)
    if (!want) { this.wants = null; this.solid?.stop(); this.solid = null; return }
    if (this.solid || this.wants) return; const mine = this.wants = {}
    try { const { stand } = await import('./device_solid.js'); if (this.wants === mine) { this.solid = stand(this); this.wants = null } } catch (e) { console.warn(e); if (this.wants === mine) { this.wants = null; this.say({ solid: false }) } }
  }
  stop() { this.wants = null; this.solid?.stop(); this.solid = null; this.client?.stop(); this.client = null; this.hush(); this.picture(false); this.drop?.() }
  end() { this.turn++; this.stop() }
  again() { this.stop(); this.tries = 0; this.say({ status: 'connecting', detail: '', input: false, mjpeg: false, solid: true, duo: null }); this.begin(true) }
  // Where the video cannot be decoded, the device sends pictures instead.
  picture(on) {
    this.image?.remove(); this.image = null; this.canvas.hidden = on; this.canvas.style.display = on ? 'none' : 'block'
    if (on) { this.image = new Image(); this.image.alt = ''; this.image.draggable = false; this.image.className = 'absolute object-contain'; this.canvas.after(this.image); this.fit(); this.client?.setMjpegImage(this.image) }
  }
  // As large as it fits, beside the buttons. A simulator on its side sends an upright picture, so that is turned here.
  fit() {
    const r = this.getBoundingClientRect(), room = Math.max(0, r.width - (this.dataset.rail && !this.dataset.solid ? 56 : 0)), a = aspect(this.dataset.platform, this.screen), h = Math.min(r.height, room / a), w = h * a, s = this.screen
    this.style.paddingRight = this.dataset.rail && !this.dataset.solid ? '56px' : ''
    const turn = this.ios && s && s.width <= s.height ? TURNS[s.orientation] ?? 0 : 0, side = Math.abs(turn) === 90
    this.box.style.width = w + 'px'; this.box.style.height = h + 'px'
    for (const e of [this.canvas, this.image]) if (e) Object.assign(e.style, side ? { width: h + 'px', height: w + 'px', left: (w - h) / 2 + 'px', top: (h - w) / 2 + 'px' } : { width: w + 'px', height: h + 'px', left: 0, top: 0 }, { transform: turn ? `rotate(${turn}deg)` : '' })
  }
  url(path) { return ask(this.access, `${this.access.httpBase}/vendor/${this.ios ? 'serve-sim' : 'serve-emu'}${path}`) }
  hush() { this.apps?.close(); this.apps = null; this.log?.close(); this.log = null; clearTimeout(this.looks); this.looks = 0; clearTimeout(this.folds); this.frames?.replaceChildren() }
  // What follows only while it is shown: the app in front, the event log, the frames of the elements.
  extras() {
    const d = this.dataset, on = this.on && this.client, hear = (path, f) => { const s = new EventSource(this.url(path)); s.onmessage = e => { try { f(JSON.parse(e.data)) } catch {} }; return s }
    const host = d.kind === 'local' || d.kind === 'ssh', q = encodeURIComponent(this.device)
    if (on && this.ios && host && d.rail && !this.apps) this.apps = hear(`/appstate?device=${q}`, v => { if (v && (v.bundleId === null || typeof v.bundleId === 'string')) this.tell('app', v.bundleId ?? '') })
    if (on && this.ios && d.log && !this.log) this.log = hear(`/api/event-log/events?device=${q}&limit=100`, v => {
      const one = e => e && typeof e.id === 'number' ? [{ at: String(e.timestamp ?? '').slice(11, 19), what: String(e.summary ?? e.msg ?? '') }] : []
      const all = Array.isArray(v?.events) ? v.events.flatMap(one) : one(v?.event); if (all.length || Array.isArray(v?.events)) this.tell('log', JSON.stringify({ fresh: Array.isArray(v?.events), all: all.slice(-100) }))
    })
    if (!d.log) { this.log?.close(); this.log = null }
    if (on && d.boxes && !this.looks) this.look()
    if (!d.boxes) { clearTimeout(this.looks); this.looks = 0; this.frames.replaceChildren() }
  }
  async look() {
    const mine = this.client; this.looks = -1
    try {
      const r = await fetch(this.url(this.ios ? `/helper/${encodeURIComponent(this.device)}/ax` : `/api/accessibility?device=${encodeURIComponent(this.device)}`), { cache: 'no-store', signal: AbortSignal.timeout(10_000) })
      if (r.ok) { const list = (this.ios ? tree : nodes)(await r.json()); if (mine === this.client && this.dataset.boxes) this.draw(list) }
    } catch {} // the last frames stay until a later look
    if (mine === this.client && this.on && this.dataset.boxes) this.looks = setTimeout(() => this.look(), 2000)
  }
  draw(list) {
    this.frames.replaceChildren(...list.map(n => {
      const e = document.createElement('div'); e.className = 'absolute border border-info/80 bg-info/10'
      e.style.cssText = `left:${n.x * 100}%;top:${n.y * 100}%;width:${n.w * 100}%;height:${n.h * 100}%`
      if (n.label) { const t = document.createElement('span'); t.className = 'absolute -top-3.5 left-0 max-w-full truncate rounded-sm bg-info px-1 text-3xs leading-3.5 text-white'; t.textContent = n.label; e.append(t) }
      return e
    }))
  }
  // A foldable says how it is folded. Its screen changes size with that, so a new size asks again.
  async fold(to) {
    clearTimeout(this.folds); if (this.ios || !this.access || !this.dataset.rail) return
    const send = () => fetch(this.url(`/api/fold?device=${encodeURIComponent(this.device)}`), { method: to ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(12_000), ...(to ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ posture: to }) } : {}) })
    const was = this.angle, bend = a => { this.angle = a; this.solid?.angle() }; if (to) bend(to === 'closed' ? 0 : 180)
    try {
      let r = await send(); if (r.status === 401 && to) { this.access = await access(this.host, true); r = await send() }
      const v = await r.json().catch(() => null)
      if (!r.ok) throw Object.assign(Error(typeof v?.error === 'string' ? v.error : `Fold command failed (${r.status}).`), { over: r.status === 401 })
      if (v?.ok !== true || typeof v.fold?.supported !== 'boolean') throw Error('Unexpected Android fold response.')
      bend(v.fold.supported ? v.fold.hingeAngle ?? (v.fold.posture === 'closed' ? 0 : 180) : null); this.tell('fold', v.fold.supported ? v.fold.posture ?? 'half_opened' : '')
    } catch (e) { if (to) bend(was); if (to) this.tell('fold', '!' + (e.name === 'TimeoutError' ? 'Fold command timed out.' : e.message || 'Could not change fold posture.')); else if (!e.over && this.on) this.folds = setTimeout(() => this.fold(), 3000) }
  }
  async snap() {
    let why = ''
    try {
      const shoot = () => fetch(this.url(`/api/screenshot?device=${encodeURIComponent(this.device)}`), { method: 'POST', credentials: 'omit', signal: AbortSignal.timeout(20_000) })
      let r = await shoot(); if (r.status === 401) { this.access = await access(this.host, true); r = await shoot() }
      if (!r.ok) throw Error(`Screenshot capture failed (${r.status}). Try again.`)
      const png = cut(new Uint8Array(await r.arrayBuffer())); if (!png) throw Error('The device returned an incomplete screenshot. Try again.')
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([png], { type: 'image/png' })); a.download = `${this.dataset.name.replace(/[^a-z0-9-]/gi, '-')}-${Date.now()}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
    } catch (e) { why = e.name === 'TimeoutError' || e instanceof TypeError ? 'Screenshot capture failed. Try again.' : e.message }
    this.tell('snap', why)
  }
})

// The elements of a simulator's screen, each as a part of it.
function tree(roots) {
  if (!Array.isArray(roots)) return []
  const f = roots[0]?.frame, w = Math.max(1, f?.width || 1), h = Math.max(1, f?.height || 1), out = []
  const go = n => { if (out.length >= 500 || !n?.frame) return; const b = n.frame, full = Math.abs(b.width - w) < .5 && Math.abs(b.height - h) < .5; if (!full && b.width > 0 && b.height > 0) out.push({ x: (b.x || 0) / w, y: (b.y || 0) / h, w: b.width / w, h: b.height / h, label: typeof n.AXLabel === 'string' ? n.AXLabel : '' }); for (const c of n.children ?? []) go(c) }
  roots.forEach(go); return out
}
function nodes(v) {
  const list = (v?.nodes ?? []).filter(n => n?.bounds), r = list[0]?.bounds, w = Math.max(1, r?.right || 1), h = Math.max(1, r?.bottom || 1)
  return list.slice(1).flatMap(({ bounds: b, ...n }) => { const x = b.left || 0, y = b.top || 0, bw = ((b.right || 0) - x) / w, bh = ((b.bottom || 0) - y) / h; const label = [n.text, n.contentDescription].find(t => typeof t === 'string' && t) ?? ''; return bw >= .95 && bh >= .9 || !label && n.clickable !== true ? [] : [{ x: x / w, y: y / h, w: bw, h: bh, label }] })
}
// The first whole PNG in an answer: a foldable's tools print warnings around it.
function cut(b) {
  const sign = [137, 80, 78, 71, 13, 10, 26, 10]; let at = b.indexOf(137); while (at >= 0 && !sign.every((v, i) => b[at + i] === v)) at = b.indexOf(137, at + 1)
  if (at < 0) return; const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  for (let c = at + 8; c + 12 <= b.length;) { const end = c + 12 + v.getUint32(c); if (end > b.length) return; if (b[c + 4] === 73 && b[c + 5] === 69) return b.slice(at, end); c = end }
}

let rests = 0
Object.assign(extra, {
  'device-press': v => { const [key, button] = v.split('\t'); each(key, e => e.client?.pressButton(button)) },
  'device-rotate': key => each(key, e => e.client?.rotate()),
  'device-rest': () => { clearTimeout(rests); rests = setTimeout(() => app.event('set-dev-rest'), 500) },
  'device-duo': v => { const [key, ask] = v.split('\t'); each(key, e => { e.solid?.cancel(); e.client?.controlDuo(JSON.parse(ask)) }) },
  // Puts the 3D view back, and the device the way it is held: `to` is empty where that is not ours to say.
  'device-reset': v => { const [key, to] = v.split('\t'); each(key, e => { if (to && e.screen?.orientation !== to) e.client?.setOrientation(to); e.solid?.reset() }) },
  'device-hold': v => { const [key, to] = v.split('\t'); each(key, e => { e.solid?.cancel(); if (to && e.screen?.orientation !== to) e.client?.setOrientation(to) }) },
  'device-again': key => each(key, e => e.again()),
  'device-snap': key => each(key, e => e.snap()) ?? 0,
  'device-fold': v => { const [key, to] = v.split('\t'); each(key, e => e.fold(to)) },
})

// The name of a tab, changed in place.
document.addEventListener('dblclick', e => { const b = e.target.closest?.('[data-device-tab]'); if (b && !e.shiftKey && b.dataset.deviceTab.includes(':')) app.event('panel-dev-name', b.dataset.deviceTab) })
const naming = e => e.target.dataset?.deviceName
document.addEventListener('focusin', e => { if (naming(e)) e.target.select() })
document.addEventListener('focusout', e => { const tab = naming(e); if (tab) app.event('panel-dev-named', tab, e.target.value) })
document.addEventListener('keydown', e => { if (!naming(e)) return; e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Escape') e.target.value = e.target.dataset.was; if (e.key === 'Enter' || e.key === 'Escape') e.target.blur() }, true)
