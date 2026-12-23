// The frame of a page an agent drew into the thread. It is a stranger's page: sandboxed, without this page's origin, and only what
// src/chat_page.blood decides comes of what it says. Here: the frame, its messages, the focus, and how wide the lane may be.
import { extra } from './main.js'; import { baseAt } from './link.js'
const app = window.hemo, mac = /mac|iphone|ipad|ipod/i.test(navigator.platform), all = new Set(), root = document.documentElement
const say = (name, id, v = '') => app.event('talk-page-' + name, id, String(v)), rpc = (method, params) => ({ jsonrpc: '2.0', method, params })
let count = 0, theme, keys, opener

// Our colours as the page can use them, asked again when the look changes.
const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
const hex = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#0000'; pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return '#' + [r, g, b, ...(a < 255 ? [a] : [])].map(n => n.toString(16).padStart(2, '0')).join('') }
let seen = ''
const look = names => {
  const probe = document.createElement('i'), hues = {}; probe.style.display = 'none'; document.body.append(probe)
  for (const n of new Set(names.split(' '))) { probe.style.color = `var(--${n})`; hues[n] = hex(getComputedStyle(probe).color) } probe.remove()
  const css = getComputedStyle(root), now = JSON.stringify({ dark: root.classList.contains('dark'), mac, hues, fonts: css.getPropertyValue('--font-sans') + css.getPropertyValue('--font-mono') }); if (now === seen) return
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
const lanes = () => { for (const e of all) if (!e.big) lane(e) }
const widths = new ResizeObserver(list => { for (const x of list) { const e = [...all].find(e => e.box === x.target); e ? e.measure(x.contentRect.width) : lanes() } })
new MutationObserver(lanes).observe(root, { attributes: true, attributeFilter: ['data-html-preview-width'] })

customElements.define('x-html-page', class extends HTMLElement {
  connectedCallback() { queueMicrotask(() => { if (this.isConnected && !this.box) this.begin() }) }
  disconnectedCallback() { queueMicrotask(() => { if (this.isConnected || !this.box) return; all.delete(this); widths.unobserve(this.box); this.box = this.frame = undefined; this.replaceChildren(); if (this.big) { opener?.isConnected && opener.focus({ preventScroll: true }); opener = undefined } }) }
  begin() {
    this.big = 'big' in this.dataset; this.box = this.big ? this.closest('[data-page-wide]') : this.parentElement; this.n = ++count; all.add(this); look(this.dataset.hues)
    if (!this.big) { lane(this); const c = this.closest('[data-chat-canvas]'); if (c) widths.observe(c) }
    this.measure(this.box.clientWidth); widths.observe(this.box); say('want', this.dataset.item, this.big ? 'big' : '')
  }
  measure(w) { say('size', this.dataset.item, `${this.n} ${Math.round(w)} 0 ${+this.big}`) }
  // It keeps the first address: a newer one would load the page again.
  load(url) {
    if (this.frame && !this.big) return; if (this.src === url && this.frame) return
    const to = new URL(url, baseAt('')); if (this.big) to.searchParams.set('t3-fullscreen', '')
    this.src = url; this.told = this.came = false; this.frame?.remove()
    const f = this.frame = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms'); f.allow = 'fullscreen'; f.loading = this.big ? 'eager' : 'lazy'; f.title = this.dataset.title; f.className = 'border-0 scheme-light block size-full' + (this.big ? ' outline-none' : '')
    f.src = `${to.href.split('#', 1)[0]}#t3-theme=${encodeURIComponent(JSON.stringify(theme))}${this.big ? '' : '&t3-contain-scroll'}`
    f.onload = () => { f.style.colorScheme = theme?.appearance ?? ''; this.came = true; this.whole(); if (this.big && document.activeElement === f) f.contentWindow?.focus(); this.dress(); this.teach() }
    this.append(f); if (this.big) f.focus({ preventScroll: true })
  }
  whole() { if (this.big && this.told && this.came) say('whole', this.dataset.item) }
  post(m) { this.frame?.contentWindow?.postMessage(m, '*') }
  dress() { if (!theme) return; if (this.came && this.frame) this.frame.style.colorScheme = theme.appearance; this.post(rpc('ui/notifications/host-context-changed', { theme: theme.appearance, styles: { variables: theme.variables } })) }
  teach() { if (keys) this.post(rpc('t3/notifications/shortcuts', keys)) }
  hear(d) {
    if (typeof d !== 'object' || d === null || d.jsonrpc !== '2.0') return
    const p = typeof d.params === 'object' && d.params !== null ? d.params : {}, f = this.frame, item = this.dataset.item
    if (d.method === 'ui/notifications/size-changed') { if (Number.isFinite(p.height) && p.height > 0) { this.told = true; this.whole(); say('size', item, `${this.n} 0 ${Math.ceil(Math.min(p.height, 1e6))} ${+this.big}`) } return }
    // The rest needs the reader in this frame, and something they just did: a page can take the focus by itself.
    if (document.activeElement !== f) return
    if (d.method === 't3/notifications/keydown' && p.key === 'Escape') { if (this.big) app.event('layer-close'); return }
    if (navigator.userActivation?.isActive === false) return
    if (d.method === 'ui/open-link' && (typeof d.id === 'string' || typeof d.id === 'number') && typeof p.url === 'string' && /^https?:\/\//i.test(p.url)) { say('link', p.metaKey === true || p.ctrlKey === true ? 'out' : '', p.url); this.post({ jsonrpc: '2.0', id: d.id, result: {} }) }
    else if (d.method === 't3/notifications/keydown' && typeof p.key === 'string' && typeof p.code === 'string') {
      const k = { key: p.key, code: p.code, repeat: p.repeat === true }; for (const m of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey']) k[m] = p[m] === true
      may = false; say('key', p.key.length === 1 || p.key === 'Dead' ? '' : p.key.toLowerCase(), (extra.spelled?.(k) ?? []).join('\n')); if (may) f.dispatchEvent(new KeyboardEvent('keydown', { ...k, view: window, bubbles: true, cancelable: true }))
    } else if (d.method === 't3/notifications/open-image' && typeof p.src === 'string') { let raw; try { raw = JSON.stringify({ src: p.src, name: typeof p.name === 'string' ? p.name : '', index: p.index, images: Array.isArray(p.images) ? p.images.map(x => ({ src: typeof x?.src === 'string' ? x.src : '', name: typeof x?.name === 'string' ? x.name : '' })) : [] }) } catch { return } say('pics', item, raw) }
  }
})
let may = false
addEventListener('message', e => { if (e.source) for (const x of all) if (x.frame && e.source === x.frame.contentWindow) return x.hear(e.data) })
document.addEventListener('click', e => { const b = e.target.closest?.('[data-act=talk-page-open]'); if (b) opener = b }, true)

// The large window keeps the focus. Out of the page, Tab goes round its buttons.
const large = () => document.querySelector('[data-page-big]')
addEventListener('keydown', e => {
  const b = large(); if (!b || e.isComposing) return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
  if (e.key === 'Escape') { stop(); return app.event('layer-close') }
  if (e.key === 'Tab') { stop(); const list = [...b.querySelectorAll('button:not(:disabled),iframe')], i = list.indexOf(document.activeElement); return list.at((i + (e.shiftKey ? i < 0 ? 0 : -1 : 1)) % list.length)?.focus() }
  if (e.key === 'Enter' || e.key === ' ') e.stopImmediatePropagation()
}, true)
document.addEventListener('focusin', e => { const b = large(); if (b && !b.contains(e.target)) b.querySelector('button')?.focus() })

Object.assign(extra, {
  htmlPage: raw => { const { id, big, url } = JSON.parse(raw); for (const e of all) if (e.big === big && e.dataset.k === `page:${big ? 'big:' : ''}${id}`) e.load(url) },
  htmlPageLook: raw => { theme = JSON.parse(raw); for (const e of all) e.dress() },
  htmlPageKeys: raw => { keys = JSON.parse(raw); for (const e of all) e.teach() },
  htmlPageKey: () => { may = true },
})
