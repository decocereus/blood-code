// The map of machines in Settings: how wide its canvas is, and what the pointer and the keys do on it. What it means is in src/map_state.blood.
import { extra, hello, aside } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), canvas = () => aside('[data-map-canvas]'), scene = () => find('[data-fleet-scene]')
const node = id => find(`[data-map-node="${CSS.escape(id)}"]`), inside = e => e.target.closest?.('[data-map-canvas]')
// The canvas is measured for as long as it stands.
let seen = null, eye = null
const watch = () => {
  const c = canvas(); if (!c || c === seen) return
  eye?.disconnect(); seen = c
  c.addEventListener('wheel', mapWheel, { passive: false, capture: true })
  eye = new ResizeObserver(([r]) => { if (c.isConnected) app.event('map-wide', '', String(r.contentRect.width)); else { eye.disconnect(); seen = null } }); eye.observe(c)
}
Object.assign(extra, {
  'map-see': () => setTimeout(() => { const c = canvas(); if (c === seen && c) app.event('map-wide', '', String(c.clientWidth)); else watch() }),
  'map-focus': id => setTimeout(() => node(id)?.focus({ preventScroll: true })),
  'map-panel': () => setTimeout(() => find('[data-map-panel]')?.focus()),
})
// The pointer moves the map with nobody asked in between; Blood is told where it was let go.
let drag = null, link = null, swallow = false, box = 0, tell = null
const later = f => { if (!box) box = requestAnimationFrame(() => { box = 0; tell?.() }); tell = f }
const still = () => { if (box) cancelAnimationFrame(box); box = 0; tell = null }
const ours = (press, e) => e.pointerId === press.id || (press.type === 'mouse' && e.pointerType === 'pen' && (e.buttons & 1) === 1)
const place = v => v.map(n => Math.round(n * 1000) / 1000).join(' ')
const over = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-map-node]')?.dataset.mapNode ?? ''
const spot = e => { const s = scene(), b = s?.getBoundingClientRect(); if (!b?.width) return null; const k = b.width / parseFloat(s.style.width); return [(e.clientX - b.left) / k, (e.clientY - b.top) / k] }
document.addEventListener('pointerdown', e => {
  if (e.button !== 0) return
  const h = e.target.closest?.('[data-map-handle]')
  if (h) { if (link) return; swallow = false; link = { id: e.pointerId, type: e.pointerType, x: e.clientX, y: e.clientY, from: h.dataset.mapHandle, moved: false }; h.setPointerCapture(e.pointerId); return }
  const c = inside(e); if (!c || drag || e.target.closest('[data-map-item]')) return
  const s = scene(); if (!s) return
  const b = c.getBoundingClientRect(), m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(s.style.transform)
  drag = { id: e.pointerId, type: e.pointerType, c, s, turn: c.dataset.mapTurn, box: e.shiftKey, x: e.clientX, y: e.clientY, left: b.left, top: b.top, ox: +m[1], oy: +m[2], scale: /scale\(.*\)/.exec(s.style.transform)[0], moved: false }
  c.setPointerCapture(e.pointerId)
}, true)
const boxed = (d, e) => place([Math.min(d.x, e.clientX) - d.left, Math.min(d.y, e.clientY) - d.top, Math.abs(e.clientX - d.x), Math.abs(e.clientY - d.y)])
document.addEventListener('pointermove', e => {
  if (link && ours(link, e)) {
    if (!link.moved && Math.hypot(e.clientX - link.x, e.clientY - link.y) < 4) return
    link.moved = true; const p = spot(e), from = link.from, to = over(e); if (p) later(() => app.event('map-drag', from, `${p[0].toFixed(3)}\t${p[1].toFixed(3)}\t${to}`)); return
  }
  const d = drag; if (!d || !ours(d, e)) return
  // The map was laid out again under the pointer: what it was pulled from is gone.
  if (d.c.dataset.mapTurn !== d.turn) { drag = null; d.c.removeAttribute('data-dragging'); still(); if (d.box) app.event('map-box'); return }
  const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.moved && Math.hypot(dx, dy) < 4) return
  d.moved = true
  if (d.box) { const b = boxed(d, e); later(() => app.event('map-box', '', b)); return }
  d.c.setAttribute('data-dragging', ''); d.c.removeAttribute('data-glide'); d.at = [d.ox + dx, d.oy + dy]
  d.s.style.transform = `translate(${d.at[0]}px, ${d.at[1]}px) ${d.scale}`; d.c.style.backgroundPosition = `${d.at[0]}px ${d.at[1]}px`
}, true)
const end = (e, off) => {
  if (link && link.id === e.pointerId) { const l = link; link = null; if (!l.moved) return; still(); swallow = !off; const to = off ? '' : over(e); app.event('map-drop', l.from, to); setTimeout(() => { swallow = false }); return }
  const d = drag; if (!d || d.id !== e.pointerId) return
  drag = null; d.c.removeAttribute('data-dragging'); still()
  if (d.at) return app.event('map-pan', '', place(d.at))
  if (d.box) return app.event(off || !d.moved ? 'map-box' : 'map-boxed', '', off || !d.moved ? '' : boxed(d, e))
  if (!off && !d.moved) app.event('map-pick')
}
document.addEventListener('pointerup', e => end(e, false), true)
document.addEventListener('pointercancel', e => end(e, true), true)
document.addEventListener('lostpointercapture', e => end(e, true), true)
// A drag ends with a click on the handle it began at. With Shift or Command a click ticks the machine.
addEventListener('click', e => {
  const c = inside(e); if (!c) return
  if (swallow) { swallow = false; if (e.target.closest('[data-map-handle]')) { e.preventDefault(); e.stopImmediatePropagation() } return }
  const n = e.target.closest('[data-map-node]')
  if (n && !n.dataset.mapNode.startsWith('more:') && e.detail !== 0 && (e.shiftKey || e.metaKey || e.ctrlKey) && !n.dataset.mapNear?.startsWith('stack\t') && n.dataset.mapNear !== 'node\tclient') { e.preventDefault(); e.stopImmediatePropagation(); app.event('map-tick', n.dataset.mapNode) }
  // Safari does not focus a pressed button, and its keys would miss the map.
  e.target.closest('button[data-map-item]')?.focus({ preventScroll: true })
}, true)
// Plain scrolling stays the page's; a pinch, or the wheel with Control or Command, zooms.
let turn = 1, at = null
function mapWheel(e) {
  const c = inside(e); if (!c || (!e.ctrlKey && !e.metaKey)) return
  e.preventDefault(); const b = c.getBoundingClientRect(); turn *= Math.exp(-e.deltaY * 0.01)
  if (at) at = [e.clientX - b.left, e.clientY - b.top]
  else { at = [e.clientX - b.left, e.clientY - b.top]; requestAnimationFrame(() => { const v = [turn, ...at]; turn = 1; at = null; app.event('map-zoom', '', v.join(' ')) }) }
}
// What is under the pointer, or has the focus, is lit.
let near = ''
const light = k => { if (k !== near) { near = k; app.event('map-hover', k) } }
document.addEventListener('pointerover', e => { const c = inside(e); if (c) light(e.target.closest('[data-map-near]')?.dataset.mapNear ?? ''); else if (near && !document.activeElement?.closest?.('[data-map-near]')) light('') })
document.addEventListener('pointerout', e => { if (near && !e.relatedTarget) light('') })
document.addEventListener('focusin', e => {
  const n = e.target.closest?.('[data-map-node]'), h = e.target.closest?.('[data-map-handle]'), key = e.target.matches?.(':focus-visible')
  if (n) { light(n.dataset.mapNear ?? ''); app.event('map-at', n.dataset.mapNode, key ? 'seen' : '') } else if (h && key) app.event('map-at', h.dataset.mapHandle, 'handle')
  else if (e.target.dataset?.mapNear) light(e.target.dataset.mapNear)
})
document.addEventListener('focusout', e => { if (e.target.dataset?.mapNear && document.hasFocus()) light('') })
const own = e => { e.preventDefault(); e.stopImmediatePropagation() }
const WAYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }
addEventListener('keydown', e => {
  const t = e.target; if (aside('[data-r=layer]')?.childElementCount || !t?.dataset) return
  const text = t.dataset.mapFind !== undefined ? 'map:find' : t.dataset.mapFilter !== undefined ? 'map:filter' : ''
  if (text) {
    // Enter and Escape that belong to an input method must not drive the map or close the page.
    if (e.isComposing || e.keyCode === 229) return e.stopImmediatePropagation()
    if (e.key === 'Enter' && text === 'map:find') { own(e); app.event('map-found') }
    else if (e.key === 'Escape' && t.value) { own(e); t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })) }
    return
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (t.dataset.mapPanel !== undefined) { if (e.key === 'Escape' && t.dataset.mapPicked !== undefined) { own(e); app.event('map-pick') } return }
  const c = inside(e); if (!c) return
  const n = t.closest('[data-map-node]')?.dataset.mapNode
  if (e.key === ' ' && n && t.dataset.mapNear?.startsWith('node\t') && n !== 'client') { own(e); if (!e.repeat) app.event('map-tick', n) }
  else if (WAYS[e.key] && n) { own(e); app.event('map-go', n, WAYS[e.key]) }
  else if (e.key === '+' || e.key === '=') { own(e); app.event('map-zoom', 'in') }
  else if (e.key === '-') { own(e); app.event('map-zoom', 'out') }
  else if (e.key === '0') { own(e); app.event('map-fit') }
  else if (e.key === 'Escape' && c.dataset.mapPicked !== undefined) { own(e); app.event('map-pick') }
}, true)
// The press of the space bar ticked it; without this its release would click it too.
addEventListener('keyup', e => { if (e.key === ' ' && inside(e) && e.target.dataset?.mapNear?.startsWith('node\t') && e.target.dataset.mapNode !== 'client') e.preventDefault() }, true)

const broad = matchMedia('(min-width: 48rem)'), told = () => app.event('map-tight', '', broad.matches ? '' : 'yes')
broad.addEventListener('change', told); hello.push(told)
