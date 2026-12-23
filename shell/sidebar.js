// The sidebar's search box: its keys, its focus, the pause after typing, and what was searched for before. What happens is decided in src/seek_side.blood.
import { extra } from './main.js'
const app = window.hemo, PAST = 't3code:thread-search-history:v1', box = () => document.querySelector('[data-input=search]'), soon = {}
extra['seek-soon'] = v => { const [w, ms] = v.split(' '); clearTimeout(soon[w]); soon[w] = setTimeout(() => app.event('menus-seek-ask', w), +ms) }
extra['seek-lock'] = v => { const [w, ms] = v.split(' '); setTimeout(() => app.event('menus-seek-lock', w), +ms) }
extra['seek-put'] = v => { const e = box(); if (e) e.value = v }
extra['seek-leave'] = () => box()?.blur()
extra['seek-near'] = id => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'nearest' }))
extra['seek-past'] = v => { try { v ? localStorage.setItem(PAST, v) : localStorage.removeItem(PAST) } catch { } }
extra['hunt-words'] = v => requestAnimationFrame(() => { const e = document.querySelector('[data-input=menus-hunt]'); if (e) { e.value = v; e.focus({ preventScroll: true }); e.select() } })
const kept = localStorage.getItem(PAST); if (kept) app.event('menus-seek-past', '', kept)
// What the results say goes on the box: whether there are any, and which is lit.
extra['seek-box'] = v => { const e = box(), [list, lit] = v.split(' '), set = (k, v) => v ? e.setAttribute(k, v) : e.removeAttribute(k); if (!e) return; e.setAttribute('aria-expanded', !!list); set('aria-controls', list); set('aria-activedescendant', lit) }
document.addEventListener('keydown', e => {
  if (e.target !== box() || e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'Escape' ? !(e.target.value.trim() || document.querySelector('#sidebar-thread-search-results')) : !['ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-seek-key', e.key)
}, true)
document.addEventListener('focusin', e => { if (e.target === box()) app.event('menus-seek-on') })
document.addEventListener('focusout', e => { if (e.target !== box() && !e.target.closest?.('[data-seek-keep]')) return; const to = e.relatedTarget; if (to && (to === box() || to.closest('[data-seek-keep]') || box()?.closest('[data-slot=sidebar-group]')?.contains(to))) return; app.event('menus-seek-off') })
// Focus stays in the box while a row is pressed.
document.addEventListener('pointerdown', e => { if (e.target.closest?.('[data-seek],[data-seek-keep]')) e.preventDefault() })
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-seek],[data-seek-keep]')) e.preventDefault() })
document.addEventListener('mousemove', e => { const n = e.target.closest?.('[data-seek]'); if (n && n.getAttribute('aria-selected') !== 'true') app.event('menus-seek-over', n.dataset.seek) })
