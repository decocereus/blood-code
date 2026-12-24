// What the list of recent threads needs from the page: Ctrl let go, the window left, a press outside, and the 200 ms before it shows. The rest is in src/recent.blood.
import { extra } from './main.js'
const app = window.bloodCode, box = e => e.target.closest?.('[data-recent]')
let state = '', timer = 0
extra.recent = v => {
  clearTimeout(timer); state = v
  if (v === 'held') timer = setTimeout(() => app.event('recent-show'), 200)
  if (v === 'shown') requestAnimationFrame(() => document.querySelector('[data-recent] [aria-selected=true]')?.scrollIntoView({ block: 'nearest' }))
}
extra.recentKey = (e, here, spelled) => {
  if (!state) return false
  e.preventDefault(); e.stopImmediatePropagation()
  app.event('recent-key', [e.key, here(e), [e.ctrlKey && 'ctrl', e.shiftKey && 'shift'].filter(Boolean).join(' ')].join('\t'), spelled(e).join('\n'))
  return true
}
addEventListener('keyup', e => { if (state && e.key === 'Control') app.event('recent-commit') }, true)
addEventListener('blur', () => { if (state) app.event('recent-cancel') })
addEventListener('pointerdown', e => {
  if (!state) return
  const list = box(e), inside = list && e.target.closest('[data-slot=command-overlay-popup]')
  if (list) e.preventDefault()
  if (!inside) app.event('recent-cancel')
}, true)
// On a Mac a click with Ctrl held, as it is here, asks for a menu.
addEventListener('contextmenu', e => {
  const row = box(e) && e.target.closest('[data-act=recent-choose]'); if (!box(e)) return
  e.preventDefault(); e.stopImmediatePropagation(); if (row && e.button === 0) app.event('recent-choose', row.dataset.id)
}, true)
