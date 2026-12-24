// Arranging the sidebar's rows needs the pointer: which lane it is over, and how wide the preview is pulled. src/settings_rowedit.blood decides the rest.
import { extra } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), root = document.documentElement.style, later = f => setTimeout(f), all = s => [...document.querySelectorAll(s)]
const MIN = 208, stored = () => { const w = parseFloat(localStorage.getItem('chat_thread_sidebar_width')); return w ? Math.max(MIN, w) : 256 }
const width = w => app.event('set-row-width', String(Math.max(MIN, Math.round(w))))
Object.assign(extra, {
  'row-open': () => later(() => width(stored())),
  'row-mix': () => later(() => app.event('set-row-seed', String(Math.floor(Math.random() * 2 ** 32)))),
  'row-focus': k => later(() => find(k ? `[data-layout-key="${CSS.escape(k)}"]` : '[data-row-done]')?.focus({ preventScroll: true })),
})
// The preview's edge. It stands in the middle, so it grows by twice the way.
const fit = (e, w) => width(Math.min(w, e.parentElement.parentElement.clientWidth - 32)), wide = e => +e.getAttribute('aria-valuenow')
let pull = null, held = null
// Lanes and parts are measured once when the drag starts, so the mark cannot move its own target.
const measure = () => ({ lanes: all('[data-layout-line]').map(e => e.getBoundingClientRect()), parts: all('[data-layout-key]').map(e => ({ key: e.dataset.layoutKey, line: all('[data-layout-line]').findIndex(l => l.contains(e)), r: e.getBoundingClientRect() })) })
const spot = (x, y) => {
  const line = held.at.lanes.findIndex(r => y >= r.top - 4 && y <= r.bottom + 4); if (line < 0 || (line === 3 && held.key === 'title')) return ''
  return line + ' ' + held.at.parts.filter(p => p.line === line && p.key !== held.key && (p.r.bottom < y || (p.r.top <= y && p.r.left + p.r.width / 2 < x))).length
}
const stopClick = e => { e.preventDefault(); e.stopImmediatePropagation() }
const end = to => {
  const h = held; held = null; if (!h?.at) return
  setTimeout(() => removeEventListener('click', stopClick, true)); app.event('set-row-drop', h.key, to)
}
addEventListener('pointerdown', e => {
  const edge = e.target.closest?.('[data-row-width]'), part = e.target.closest?.('[data-layout-key]')
  if (edge) { edge.setPointerCapture(e.pointerId); pull = { x: e.clientX, w: wide(edge), edge } }
  else if (part && e.isPrimary && e.button === 0) held = { key: part.dataset.layoutKey, id: e.pointerId, x: e.clientX, y: e.clientY, part, last: '' }
}, true)
addEventListener('pointermove', e => {
  if (pull) return fit(pull.edge, pull.w + (e.clientX - pull.x) * 2)
  if (!held || e.pointerId !== held.id) return
  if (!(e.buttons & 1)) return end('')
  const dx = e.clientX - held.x, dy = e.clientY - held.y
  if (!held.at) {
    if (Math.hypot(dx, dy) <= 4) return
    held.at = measure(); const r = held.part.getBoundingClientRect(); for (const [k, v] of [['left', r.left], ['top', r.top], ['wide', r.width], ['high', r.height]]) root.setProperty('--row-' + k, v + 'px')
    addEventListener('click', stopClick, true); app.event('set-row-held', held.key)
  }
  e.preventDefault(); getSelection()?.removeAllRanges(); root.setProperty('--row-x', dx + 'px'); root.setProperty('--row-y', dy + 'px')
  const to = spot(e.clientX, e.clientY); if (to !== held.last) { held.last = to; app.event('set-row-spot', to) }
}, { capture: true, passive: false })
addEventListener('pointerup', e => { pull = null; if (held && e.pointerId === held.id) end(held.at ? spot(e.clientX, e.clientY) : '') }, true)
addEventListener('pointercancel', () => { pull = null; end('') }, true)
for (const what of ['blur', 'resize', 'pagehide']) addEventListener(what, () => end(''))
document.addEventListener('visibilitychange', () => { if (document.hidden) end('') })
addEventListener('dblclick', e => { if (e.target.closest?.('[data-row-width]')) width(stored()) })
addEventListener('contextmenu', e => { if (held?.at || e.target.closest?.('[data-row-samples]')) { e.preventDefault(); e.stopImmediatePropagation() } }, true)
addEventListener('keydown', e => {
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }, t = e.target
  if (e.key === 'Escape' && held) { const drags = held.at; end(''); if (drags) stop(); return }
  if (e.key === 'Escape' && find('[data-row-lanes]') && find('[data-r=layer] [data-set-menu]')) { stop(); return app.event('layer-close') }
  if (!/^Arrow/.test(e.key) || !t.closest) return
  if (t.matches('[data-row-width]')) { if (/Left|Right/.test(e.key)) { stop(); fit(t, wide(t) + (e.key === 'ArrowRight' ? 16 : -16)) } }
  else if (t.matches('[data-layout-key]')) { stop(); app.event('set-row-key', t.dataset.layoutKey, e.key) }
  else if (t.closest('[data-act=set-row-tall]')) { stop(); const other = all('[data-act=set-row-tall]').find(l => !l.contains(t)); other.click(); later(() => other.querySelector('[role=radio]').focus()) }
}, true)
