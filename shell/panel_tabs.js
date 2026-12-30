// The panel's tabs under the mouse: dragging, choosing several, closing with the middle button, and rolling when they do not all fit. What happens then is decided in src/panel_tabs.blood.
import { extra, hello } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), ID = '[data-panel-tab]', tabOf = e => e.target.closest?.(ID), all = () => [...document.querySelectorAll(ID)]
const strip = () => find('[data-r="panel-tabs"]')?.closest('[data-slot="scroll-area-viewport"]')
let held = null, dropped = false
const clear = () => { for (const t of all()) { t.style.transform = t.style.transition = t.style.zIndex = t.style.position = '' } }
// The tab whose middle is nearest to the middle of what is dragged.
const over = () => { const { list, group } = held, mid = (list[group[0]].box.left + list[group.at(-1)].box.right) / 2 + held.dx, off = (t, i) => group.includes(i) ? Math.abs(held.dx) : Math.abs((t.box.left + t.box.right) / 2 - mid); return list.reduce((best, t, i) => off(t, i) < off(list[best], best) ? i : best, group[0]) }
const lay = () => {
  const { list, group, view } = held, first = list[group[0]].box, last = list[group.at(-1)].box, end = list.at(-1).box.right, roll = view.scrollLeft - held.roll
  held.dx = Math.max(list[0].box.left - first.left, Math.min(end - last.right, held.x - held.x0 + roll)); const to = held.to = over(), step = last.right - first.left + 4
  for (const [i, t] of list.entries()) { const n = group.includes(i) ? held.dx : i > group.at(-1) && i <= to ? -step : i < group[0] && i >= to ? step : 0; t.e.style.transform = n ? `translateX(${n}px)` : ''; t.e.style.transition = group.includes(i) ? '' : 'transform 200ms ease'; if (group.includes(i)) { t.e.style.zIndex = '10'; t.e.style.position = 'relative' } }
}
const edge = () => { if (!held?.list) return; const r = held.view.getBoundingClientRect(), d = held.x < r.left + 24 ? -8 : held.x > r.right - 24 ? 8 : 0; if (d) { held.view.scrollLeft += d; lay() } held.frame = requestAnimationFrame(edge) }
const leave = () => { cancelAnimationFrame(held?.frame); held = null; clear() }
document.addEventListener('pointerdown', e => { const t = tabOf(e); dropped = false; if (!t || e.button || e.target.localName === 'input') return; held = { id: t.dataset.panelTab, x0: e.clientX, x: e.clientX, p: e.pointerId } }, true)
addEventListener('pointermove', e => {
  if (!held || held.p !== e.pointerId) return; if (!(e.buttons & 1)) return leave(); held.x = e.clientX
  if (!held.list) {
    if (Math.abs(held.x - held.x0) < 6) return; const view = strip(), list = all().map(e => ({ e, box: e.getBoundingClientRect() })), at = list.findIndex(t => t.e.dataset.panelTab === held.id); if (at < 0 || !view) return leave()
    const chosen = list.flatMap((t, i) => t.e.dataset.selectedTab ? [i] : []), group = chosen.includes(at) ? chosen : [at]; if (!chosen.includes(at) && chosen.length) app.event('panel-tab-single'); Object.assign(held, { list, at, group, view, roll: view.scrollLeft }); getSelection()?.removeAllRanges(); edge()
  }
  e.preventDefault(); lay()
}, true)
addEventListener('pointerup', e => { if (!held || held.p !== e.pointerId) return; const { list, group, to, id } = held; leave(); if (!list) return; dropped = true; setTimeout(() => { dropped = false }, 60); if (to !== undefined && !group.includes(to)) app.event('panel-tab-move', id, list[to].e.dataset.panelTab) }, true)
for (const k of ['pointercancel', 'blur']) addEventListener(k, () => { if (held) leave() })
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (held?.list) { leave(); dropped = true; e.preventDefault(); e.stopImmediatePropagation() } else if (e.target.closest?.('[data-right-panel-tab-list]') && find('[data-selected-tab]')) { e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-tab-single') } }, true)
// The middle button closes; it must not start rolling or paste.
for (const k of ['mousedown', 'mouseup']) document.addEventListener(k, e => { if (e.button === 1 && tabOf(e)) e.preventDefault() })
document.addEventListener('auxclick', e => { const t = tabOf(e); if (!t || e.button !== 1) return; e.preventDefault(); e.stopPropagation(); app.event('panel-close', t.dataset.panelTab) })
document.addEventListener('click', e => {
  const t = tabOf(e); if (!t) return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }; if (dropped) { dropped = false; return stop() } if (e.target.closest('[data-act=panel-close]')) return
  if (e.shiftKey) { stop(); getSelection()?.removeAllRanges(); app.event('panel-tab-span', t.dataset.panelTab) } else { app.event('panel-tab-single'); if (e.target === t) app.event('panel-tab', t.dataset.panelTab) }
}, true)
document.addEventListener('dblclick', e => { const t = tabOf(e); if (t && !e.shiftKey) app.event('panel-tab-keep', t.dataset.panelTab) })
// A wheel turned up or down rolls the tabs sideways.
function rollWheel(e) { const v = strip(); if (!v || !v.contains(e.target) || e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; const was = v.scrollLeft; v.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? v.clientWidth : 1); if (v.scrollLeft !== was) e.preventDefault() }
extra['panel-tabs-roll'] = to => { const v = strip(); v?.scrollBy({ left: to * Math.max(120, v.clientWidth * .75), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
let seen, told = ''
// While all tabs fit there is nothing to roll, and a finger's way to the side is a drag.
const room = () => { const v = strip(); if (!v) return; const bar = v.parentElement.parentElement.clientWidth, more = v.scrollWidth - bar > 1; v.firstElementChild.style.touchAction = more ? '' : 'pan-y pinch-zoom'; const now = !more ? '' : `+${v.scrollLeft > 1 ? 'l' : ''}${v.scrollLeft + v.clientWidth < v.scrollWidth - 1 ? 'r' : ''}`; if (now === told) return; const grew = !told && now; told = now; app.event('panel-tabs-room', '', now); if (grew) extra['panel-near']('') }
const watch = new ResizeObserver(() => queueMicrotask(room))
// The panel leaves the page beside it some room: how wide both are together, and the window, decide how wide it may be.
let rowOn, rowWas; const rowSize = new ResizeObserver(l => { const w = Math.floor(l.at(-1).contentRect.width), n = `${w} ${innerWidth}`; if (w && n !== rowWas) app.event('panel-row', '', rowWas = n) })
const rowed = () => { const r = app.place('panel')?.parentElement; if (r && r !== rowOn) { rowSize.disconnect(); rowSize.observe(rowOn = r) } }
hello.push(() => { rowOn = rowWas = null; rowed() }); rowed()
extra['panel-tabs-seen'] = () => { rowed(); requestAnimationFrame(() => { const v = strip(); if (v && v !== seen) { watch.disconnect(); seen = v; watch.observe(v); watch.observe(v.firstElementChild); watch.observe(v.parentElement.parentElement); v.addEventListener('scroll', room, { passive: true }); v.addEventListener('wheel', rollWheel, { passive: false }) } told = v ? told : ''; room() }) }
