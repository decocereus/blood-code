// The frame of a page an agent drew into the thread. It is a stranger's page: sandboxed, without this page's origin, and only what
// src/chat_page.blood decides comes of what it says. Here: the frame, its messages, the focus, and how wide the lane may be.
import { extra, aside } from './main.js'; import { baseAt } from './link.js'
const app = window.bloodCode, mac = /mac|iphone|ipad|ipod/i.test(navigator.platform), all = new Set(), root = document.documentElement
const say = (name, id, v = '') => app.event('talk-page-' + name, id, String(v)), rpc = (method, params) => ({ jsonrpc: '2.0', method, params })
const MODS = ['metaKey', 'ctrlKey', 'shiftKey', 'altKey'], SHOWN = ['transition-opacity', 'delay-50', 'duration-0']
let count = 0, theme, keys, opener, choosing

// Our colours as the page can use them, asked again when the look changes.
const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
export const hex = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#0000'; pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return '#' + [r, g, b, ...(a < 255 ? [a] : [])].map(n => n.toString(16).padStart(2, '0')).join('') }
let seen = ''
const look = names => {
  // One reading of the page's own values: an element that wore each colour in turn had the whole page styled again for every one.
  const css = getComputedStyle(document.body), hues = {}; for (const n of new Set(names.split(' '))) hues[n] = hex(css.getPropertyValue('--' + n).trim() || css.color)
  const now = JSON.stringify({ dark: root.classList.contains('dark'), mac, hues, fonts: css.getPropertyValue('--font-sans') + css.getPropertyValue('--font-mono') }); if (now === seen) return
  seen = now; say('look', '', now)
}
let due
new MutationObserver(() => { const [e] = all; if (e && !due) due = setTimeout(() => { due = 0; look(e.dataset.hues) }, 50) }).observe(root, { attributes: true, attributeFilter: ['class', 'style'] })

// A page may be wider than the text when the reader wants that and there is room beside it.
const probe = document.createElement('div'); probe.ariaHidden = 'true'; probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;height:0;width:var(--html-preview-max-width)'
const lane = e => {
  const box = e.closest('.html-preview-lane'), row = box?.closest('[data-timeline-root]'), canvas = box?.closest('[data-chat-canvas]'); if (!row || !canvas) return
  let left = 0, wide = 0
  if (/wide|full/.test(root.dataset.htmlPreviewWidth ?? '')) {
    if (probe.parentNode !== canvas) canvas.append(probe)
    const at = canvas.getBoundingClientRect(), text = row.getBoundingClientRect(), side = q => [...canvas.querySelectorAll(q)].map(x => x.getBoundingClientRect()).find(r => r.width && r.height), card = side('[data-thread-details-card]'), player = side('[data-device-float]'), pad = matchMedia('(min-width:40rem)').matches ? 48 : 12
    let from = at.left + pad, to = card ? card.left - 32 : at.right - pad; if (player) player.right <= text.left ? from = player.right + 12 : to = Math.min(to, player.left - 12)
    const most = Math.min(probe.getBoundingClientRect().width, to - from); if (most > text.width) { wide = most; left = Math.max(from, Math.min(text.left + (text.width - most) / 2, to - most)) - text.left }
  }
  row.classList.toggle('overflow-x-clip', !wide)
  for (const [k, v] of [['offset', left], ['width', wide]]) { const name = '--html-preview-lane-' + k, now = wide ? `${v}px` : ''; if (box.style.getPropertyValue(name) !== now) now ? box.style.setProperty(name, now) : box.style.removeProperty(name) }
}
// How tall each page was at each width, by the names T3 Code keeps them under, so a thread opens with its pages at their height.
const HIGHS = 't3code:html-render-heights:v1', MANY = 200, fresh = new Map(); let saving
const kept = () => { try { const l = JSON.parse(localStorage.getItem(HIGHS)); return Array.isArray(l) ? l.filter(x => Array.isArray(x) && typeof x[0] === 'string' && Number.isInteger(x[1])) : [] } catch { return [] } }
const keep = () => { clearTimeout(saving); if (!fresh.size) return; try { localStorage.setItem(HIGHS, JSON.stringify([...kept().filter(([k]) => !fresh.has(k)), ...fresh].slice(-MANY))) } catch { } fresh.clear() }
const learn = (key, high) => { fresh.delete(key); fresh.set(key, Math.min(20000, Math.max(80, Math.ceil(high)))); if (fresh.size > MANY) fresh.delete(fresh.keys().next().value); clearTimeout(saving); saving = setTimeout(keep, 500) }
addEventListener('pagehide', keep)
const lanes = () => { for (const e of all) if (!e.big) lane(e) }
const widths = new ResizeObserver(list => { for (const x of list) { const e = [...all].find(e => e.box === x.target); e ? e.measure(x.contentRect.width) : lanes() } })
new MutationObserver(lanes).observe(root, { attributes: true, attributeFilter: ['data-html-preview-width'] })

customElements.define('x-html-page', class extends HTMLElement {
  connectedCallback() { queueMicrotask(() => { if (this.isConnected && !this.box) this.begin() }) }
  disconnectedCallback() { queueMicrotask(() => { if (this.isConnected || !this.box) return; all.delete(this); widths.unobserve(this.box); this.box = this.frame = undefined; clearTimeout(this.late); this.sight?.disconnect(); this.drop(); this.replaceChildren(); if (this.big) { const s = getSelection(); if (this.cursor?.startContainer.isConnected && s?.rangeCount === 0) s.addRange(this.cursor); this.cursor = this.from = undefined; opener?.isConnected && opener.focus({ preventScroll: true }); opener = undefined } }) }
  begin() {
    this.big = 'big' in this.dataset; this.box = this.big ? this.closest('[data-page-wide]') : this.parentElement; this.n = ++count; if (!this.big && this.dataset.place) this.highs = new Map([...kept(), ...fresh]); all.add(this); look(this.dataset.hues)
    if (this.big) this.calm()
    if (!this.big) { lane(this); const c = this.closest('[data-chat-canvas]'); if (c) widths.observe(c) }
    this.measure(this.box.clientWidth); widths.observe(this.box); say('want', this.dataset.item, this.big ? 'big' : '')
  }
  // The window itself has the focus until the page is there: given to a frame before that, it stays with the blank page this one replaces, and Escape is lost.
  // Safari types at the text cursor and not at the focus, so a cursor left in the message box goes until the window closes.
  calm() { const s = getSelection(); this.cursor = s?.rangeCount ? s.getRangeAt(0) : undefined; s?.removeAllRanges(); this.from = document.activeElement; this.closest('[role=dialog]')?.focus({ preventScroll: true }) }
  // A fast page tells its height while the focus is still where it was before.
  enter() { const on = document.activeElement; if (on === this.closest('[role=dialog]') || on === this.from || on === document.body) this.frame?.focus({ preventScroll: true }) }
  key(w) { return JSON.stringify([this.dataset.place, this.dataset.page, Math.round(w)]) }
  measure(w) { this.wide = w; const high = this.highs?.get(this.key(w)) ?? 0; if (high) this.show(); say('size', this.dataset.item, `${this.n} ${Math.round(w)} 0 ${+this.big} ${high}`) }
  // Nobody sees the page at a height that was only guessed. One that never tells its own is shown after five seconds in sight.
  show() { this.shown = true; clearTimeout(this.late); this.sight?.disconnect(); this.sight = undefined; this.frame?.classList.remove('opacity-0'); this.frame?.classList.add(...SHOWN) }
  hide() { this.sight = new IntersectionObserver(l => { clearTimeout(this.late); if (l.at(-1).isIntersecting) this.late = setTimeout(() => this.show(), 5000) }); this.sight.observe(this.frame) }
  // It keeps the first address: a newer one would load the page again.
  load(url, picks) {
    if (this.frame && !this.big) return; if (this.src === url && this.frame) return
    const to = new URL(url, baseAt('')); if (picks) to.searchParams.set('t3-selection', ''); if (this.big) to.searchParams.set('t3-fullscreen', '')
    this.src = url; this.told = this.came = false; this.picks = picks; this.drop(); this.sight?.disconnect(); this.frame?.remove(); if (this.big) this.shown = false
    const f = this.frame = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms'); f.allow = 'fullscreen'; f.loading = this.big ? 'eager' : 'lazy'; f.title = this.dataset.title; f.className = 'border-0 scheme-light block size-full' + (this.big ? ' outline-none' : '') + ' ' + (this.shown ? SHOWN.join(' ') : 'opacity-0')
    f.src = `${to.href.split('#', 1)[0]}#t3-theme=${encodeURIComponent(JSON.stringify(theme))}&t3-inert-links${this.big ? '' : '&t3-contain-scroll'}`
    f.onload = () => { f.style.colorScheme = theme?.appearance ?? ''; this.came = true; this.show(); this.drop(); this.whole(); if (this.big && document.activeElement === f) f.contentWindow?.focus(); this.dress(); this.teach() }
    this.append(f); if (!this.shown) this.hide()
  }
  // What can be done with the words selected in the page stands beside them, inside the frame's own box so that it moves along.
  pick(p) { this.drop(); if (!p.text.trim()) return; choosing = this; this.pickedAt = p; say('picked', this.dataset.item, p.text.length) }
  drop() { this.held = undefined; this.bar?.remove(); this.bar = this.pickedAt = undefined; if (choosing === this) { choosing = undefined; say('picked', '', 0) } }
  async offer(html) {
    const p = this.pickedAt, { place, clips, meet } = await import('./clip.js'), f = this.frame; if (!p || p !== this.pickedAt || !f) return
    const t = document.createElement('template'); t.innerHTML = html; const bar = t.content.firstElementChild; this.bar?.remove(); this.bar = bar; bar.dataset.pagePicks = ''; this.append(bar)
    const box = f.getBoundingClientRect(), zoom = box.width / f.offsetWidth || 1, at = place({ bounds: meet(box, clips(f.parentElement)), viewport: { width: innerWidth, height: innerHeight }, selection: { top: box.top + p.top * zoom, bottom: box.top + p.bottom * zoom }, anchorLeft: box.left + p.left * zoom, size: bar.getBoundingClientRect() })
    bar.style.left = `${(at.x - box.left) / zoom}px`; bar.style.top = `${(at.y - box.top) / zoom}px`
    bar.addEventListener('pointerdown', e => e.preventDefault())
    bar.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); this.drop() } })
    bar.addEventListener('focusout', e => { this.held = undefined; if (e.relatedTarget !== f && !bar.contains(e.relatedTarget)) this.drop() })
    bar.addEventListener('keyup', e => this.free(e))
    bar.addEventListener('click', e => { e.stopPropagation(); const what = e.target.closest('[data-cite]')?.dataset.cite; if (!what) return; if (what !== 'side' && !this.big) extra.citeFrom = this.passage(p, e)
      try { app.event(what === 'side' ? 'talk-cite-side' : 'talk-cite-put', this.dataset.item, JSON.stringify({ text: p.text, start: 0, end: p.text.length, prefix: '', suffix: '' })) } finally { extra.citeFrom = null } })
  }
  // Where the quoted words are, for the comment that stands beside them. An older server does not say where they end.
  passage(p, e) {
    const spot = () => { const b = this.getBoundingClientRect(), f = this.frame, box = f?.getBoundingClientRect() ?? b, zoom = f && box.width / f.offsetWidth || 1; return new DOMRect(box.left + p.left * zoom, box.top + p.top * zoom, ((Number.isFinite(p.right) ? p.right : box.width / zoom) - p.left) * zoom, (p.bottom - p.top) * zoom) }, b = this.getBoundingClientRect()
    return { page: true, source: this, range: { getClientRects: () => [spot()], getBoundingClientRect: spot }, ...e.detail > 0 && e.pointerType !== 'touch' ? { click: { x: e.clientX - b.left, y: e.clientY - b.top } } : {} }
  }
  // The shortcut for quoting came from the page, which can make one up: only the reader letting go of those very keys does it.
  free(e) {
    const h = this.held; if (!h || !e.isTrusted || e.target !== this.bar) return
    const mod = { Meta: 'metaKey', OS: 'metaKey', Control: 'ctrlKey', Shift: 'shiftKey', Alt: 'altKey' }[e.key]; if (mod && h.keys[mod]) { h.now[mod] = e[mod]; return }
    this.held = undefined; if (e.code === h.keys.code && MODS.every(m => e[m] === h.now[m])) say('let', '', (extra.spelled?.({ ...h.keys, key: e.key }) ?? []).join('\n'))
  }
  whole() { if (this.big && this.told && this.came) say('whole', this.dataset.item) }
  post(m) { this.frame?.contentWindow?.postMessage(m, '*') }
  dress() { if (!theme) return; if (this.came && this.frame) this.frame.style.colorScheme = theme.appearance; this.post(rpc('ui/notifications/host-context-changed', { theme: theme.appearance, styles: { variables: theme.variables } })) }
  teach() { if (keys) this.post(rpc('t3/notifications/shortcuts', keys)) }
  hear(d) {
    if (typeof d !== 'object' || d === null || d.jsonrpc !== '2.0') return
    const p = typeof d.params === 'object' && d.params !== null ? d.params : {}, f = this.frame, item = this.dataset.item
    if (d.method === 'ui/notifications/size-changed') { if (Number.isFinite(p.height) && p.height > 0) { if (this.big && !this.told) this.enter(); this.told = true; this.whole(); if (this.highs) learn(this.key(Number.isSafeInteger(p.width) && p.width > 0 ? p.width : this.wide), p.height); say('size', item, `${this.n} 0 ${Math.ceil(Math.min(p.height, 1e6))} ${+this.big}`); this.show() } return }
    if (d.method === 't3/notifications/selection' && this.picks) {
      if (typeof p.text !== 'string' || p.text.length > 8001 || ![p.left, p.top, p.bottom].every(Number.isFinite)) return
      const on = document.activeElement; if (p.text.trim() ? on === f : !this.bar?.contains(on)) this.pick(p); return
    }
    // The rest needs the reader in this frame, and something they just did: a page can take the focus by itself.
    if (document.activeElement !== f) return
    if (d.method === 't3/notifications/keydown' && p.key === 'Escape' && !MODS.some(m => p[m] === true)) { if (this.big) app.event('layer-close'); return }
    if (navigator.userActivation?.isActive === false) return
    if (d.method === 'ui/open-link' && (typeof d.id === 'string' || typeof d.id === 'number') && typeof p.url === 'string' && /^https?:\/\//i.test(p.url)) { say('link', p.metaKey === true || p.ctrlKey === true ? 'out' : '', p.url); this.post({ jsonrpc: '2.0', id: d.id, result: {} }) }
    else if (d.method === 't3/notifications/keydown' && typeof p.key === 'string' && typeof p.code === 'string') {
      const k = { key: p.key, code: p.code, repeat: p.repeat === true }; for (const m of MODS) k[m] = p[m] === true
      may = hold = false; say('key', p.key.length === 1 || p.key === 'Dead' ? '' : p.key.toLowerCase(), (extra.spelled?.(k) ?? []).join('\n')); if (hold && this.bar) { this.bar.focus({ preventScroll: true }); this.held = { keys: k, now: Object.fromEntries(MODS.map(m => [m, k[m]])) } } else if (may) f.dispatchEvent(new KeyboardEvent('keydown', { ...k, view: window, bubbles: true, cancelable: true }))
    } else if (d.method === 't3/notifications/open-image' && typeof p.src === 'string') { let raw; try { raw = JSON.stringify({ src: p.src, name: typeof p.name === 'string' ? p.name : '', index: p.index, images: Array.isArray(p.images) ? p.images.map(x => ({ src: typeof x?.src === 'string' ? x.src : '', name: typeof x?.name === 'string' ? x.name : '' })) : [] }) } catch { return } say('pics', item, raw) }
  }
})
let may = false, hold = false
addEventListener('message', e => { if (e.source) for (const x of all) if (x.frame && e.source === x.frame.contentWindow) return x.hear(e.data) })
document.addEventListener('click', e => { const b = e.target.closest?.('[data-act=talk-page-open]'); if (b) opener = b }, true)

// The large window keeps the focus. Out of the page, Tab goes round its buttons.
const large = () => aside('[data-page-big]')
addEventListener('keydown', e => {
  const b = large(); if (!b || e.isComposing) return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
  // With another key Escape can be a shortcut, which closes nothing here.
  if (e.key === 'Escape' && MODS.some(m => e[m])) return
  if (e.key === 'Escape') { stop(); const p = [...all].find(x => x.bar?.contains(e.target)); return p ? p.drop() : app.event('layer-close') }
  if (e.key === 'Tab') { stop(); const list = [...b.querySelectorAll('button:not(:disabled),iframe')], i = list.indexOf(document.activeElement); return list.at((i + (e.shiftKey ? i < 0 ? 0 : -1 : 1)) % list.length)?.focus() }
  if (e.key === 'Enter' || e.key === ' ') e.stopImmediatePropagation()
}, true)
document.addEventListener('focusin', e => { const b = large(); if (b && !b.contains(e.target)) b.querySelector('button')?.focus() })

Object.assign(extra, {
  htmlPage: raw => { const { id, big, url, picks } = JSON.parse(raw); for (const e of all) if (e.big === big && e.dataset.page === id) e.load(url, picks) },
  htmlPageLook: raw => { theme = JSON.parse(raw); for (const e of all) e.dress() },
  htmlPageKeys: raw => { keys = JSON.parse(raw); for (const e of all) e.teach() },
  htmlPageKey: () => { may = true },
  htmlPageHold: () => { hold = true },
  htmlPagePicks: html => { choosing?.offer(html) },
  // Quoted: the message box has the focus next, not what opened the large window.
  htmlPagePicked: () => { opener = undefined; for (const e of all) if (e.bar) queueMicrotask(() => e.drop()) },
})
