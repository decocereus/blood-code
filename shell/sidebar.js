// The sidebar's search box: its keys, its focus, the pause after typing, and what was searched for before. What happens is decided in src/seek_side.blood.
import { extra, within } from './main.js'; import { hash } from './address.js'
import './faces.js'; import './side.js'; import './side_kept.js'
const app = window.bloodCode, PAST = 't3code:thread-search-history:v1', box = () => document.querySelector('[data-input=search]'), soon = {}
extra['seek-soon'] = v => { const [w, ms] = v.split(' '); touched[w] = false; clearTimeout(soon[w]); soon[w] = setTimeout(() => app.event('menus-seek-ask', w), +ms) }
const locks = {}, touched = {}
extra['seek-lock'] = v => { const [w, ms] = v.split(' '); clearTimeout(locks[w]); touched[w] = false; locks[w] = setTimeout(() => app.event('menus-seek-lock', w), +ms) }
// Results the reader points at, presses or scrolls keep their order until something else is typed.
const touch = e => { const w = e.target.closest?.('#sidebar-thread-search-results') ? 0 : e.target.closest?.('[data-palette-mode=command] [role=listbox]') ? 1 : -1; if (w < 0 || touched[w]) return; touched[w] = true; app.event('menus-seek-lock', String(w), 'touch') }
for (const k of ['mousemove', 'pointerdown', 'wheel']) document.addEventListener(k, touch, { passive: true, capture: true })
extra['seek-put'] = v => { const e = box(); if (e) e.value = v }
extra['seek-leave'] = () => box()?.blur()
extra['seek-near'] = id => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'nearest' }))
extra['seek-past'] = v => { try { v ? localStorage.setItem(PAST, v) : localStorage.removeItem(PAST) } catch { } }
extra['hunt-words'] = v => requestAnimationFrame(() => { const e = document.querySelector('[data-input=menus-hunt]'); if (e) { e.value = v; e.focus({ preventScroll: true }); e.select() } })
const kept = localStorage.getItem(PAST); if (kept) app.event('menus-seek-past', '', kept)
// What the results say goes on the box: whether there are any, and which is lit.
extra['seek-box'] = v => { const e = box(), [list, lit] = v.split(' '), set = (k, v) => v ? e.setAttribute(k, v) : e.removeAttribute(k); if (!e) return; e.setAttribute('aria-expanded', !!list); set('aria-controls', list); set('aria-activedescendant', lit) }
document.addEventListener('keydown', e => {
  if (e.target !== box()) return
  const mods = e.metaKey || e.ctrlKey || e.altKey, full = e.key === 'Escape' && (e.target.value || document.querySelector('#sidebar-thread-search-results'))
  // Escape in an input method, or with a key held, is not for what lies under the box either.
  if (e.isComposing || e.keyCode === 229) { if (e.key === 'Escape') e.stopImmediatePropagation(); return }
  if (full && (mods || e.shiftKey)) return e.stopImmediatePropagation()
  if (mods || (e.key === 'Escape' ? !full : !['ArrowUp', 'ArrowDown', 'Enter'].includes(e.key))) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-seek-key', e.key)
}, true)
document.addEventListener('focusin', e => { if (e.target === box()) app.event('menus-seek-on') })
document.addEventListener('focusout', e => { if (e.target !== box() && !e.target.closest?.('[data-seek-keep]')) return; const to = e.relatedTarget; if (to && (to === box() || to.closest('[data-seek-keep]') || box()?.closest('[data-slot=sidebar-group]')?.contains(to))) return; app.event('menus-seek-off') })
// Focus stays in the box while a row is pressed.
document.addEventListener('pointerdown', e => { if (e.target.closest?.('[data-seek],[data-seek-keep]')) e.preventDefault() })
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-seek],[data-seek-keep]')) e.preventDefault() })
document.addEventListener('mousemove', e => { const n = e.target.closest?.('[data-seek]'); if (n && n.getAttribute('aria-selected') !== 'true') app.event('menus-seek-over', n.dataset.seek) })
// The list starts at its top when other projects or machines are shown.
extra['side-top'] = () => { const v = document.querySelector('ul[data-r=list]')?.closest('[data-slot=scroll-area-viewport]'); if (v) v.scrollTop = 0 }
// The settings of a project in the filter: a right click on it, or the menu key.
const scoped = e => e.target.closest?.('[data-act=menus-scope][data-id]')
document.addEventListener('contextmenu', e => { const r = scoped(e); if (!r || ['+', '*'].includes(r.dataset.id)) return; e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-scope-settings', r.dataset.id) }, true)
document.addEventListener('keydown', e => { if ((e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) && e.target.dataset?.input === 'menus-find' && document.querySelector('[data-r=layer] [data-act=menus-scope]')) { e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-scope-settings') } }, true)
// A list of projects or branches that scrolls keeps room for its bar and fades at the ends that are cut.
const FADE = ['[--virtualized-scroll-fade-mask:linear-gradient(to_bottom,transparent,black_var(--fade-size))]', '[--virtualized-scroll-fade-mask:linear-gradient(to_bottom,black_calc(100%-var(--fade-size)),transparent)]', '[--virtualized-scroll-fade-mask:linear-gradient(to_bottom,transparent,black_var(--fade-size),black_calc(100%-var(--fade-size)),transparent)]']
const LISTS = '[data-r=layer] [data-slot=combobox-list] > .overscroll-y-contain', faded = v => {
  const up = v.scrollTop > 0, down = v.scrollHeight - v.clientHeight - v.scrollTop > 1, cut = v.scrollHeight > v.clientHeight, on = (e, c, y) => { if (e && e.classList.contains(c) !== y) e.classList.toggle(c, y) }, in_ = v.firstElementChild
  on(v, 'scrollbar-gutter-stable', cut); on(v, 'virtualized-scroll-fade', up || down); on(v, '[--fade-size:1.5rem]', up || down); FADE.forEach((c, i) => on(v, c, i === (up && down ? 2 : up ? 0 : down ? 1 : -1)))
  on(in_, 'ps-1', cut); on(in_, 'pe-0', cut); on(in_, 'px-1', !cut)
}
// A right click's menu stays 4px inside the window, and one that opens from it goes to the side with more room, as in T3 Code. Only here is it known how wide they are.
const inside = () => {
  let over
  for (const m of document.querySelectorAll('[data-r=layer] [data-context-menu]')) {
    const b = m.parentElement; if (b.style.width !== 'max-content') continue
    const by = parseFloat(b.style.translate) || 0, r = m.getBoundingClientRect(), w = r.width; let x = r.left - by
    if (over) { const right = innerWidth - over.right, left = over.left - 4; if (w > right && left > right) x = Math.min(x, over.left + 1 - w) }
    const to = Math.min(Math.max(4, x), Math.max(4, innerWidth - w - 4)) - (r.left - by); if (Math.abs(to - by) > .5) b.style.translate = to ? `${to}px` : ''
    over = m.getBoundingClientRect()
  }
}
new MutationObserver(all => { if (within(all, '[data-r=layer]')) { document.querySelectorAll(LISTS).forEach(faded); inside() } }).observe(document.getElementById('root'), { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] })
document.addEventListener('scroll', e => { if (e.target.matches?.(LISTS)) faded(e.target) }, true)
document.addEventListener('click', e => { const b = e.target.closest?.('[data-act=new][aria-label="New thread"]'); if (b) { e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-new', e.shiftKey ? 'here' : '') } }, true)
// The filter closed with a key gives the focus back to its button.
document.addEventListener('keydown', e => { if (!['Escape', 'Enter'].includes(e.key) || e.target.dataset?.input !== 'menus-find' || !document.querySelector('[data-r=layer] [data-act=menus-scope]')) return; setTimeout(() => { if (!app.place('layer')?.firstElementChild) document.querySelector('[data-act=menu-scope]')?.focus() }, 30) }, true)
// A right click beside the title above a conversation opens the title's menu at the pointer.
document.addEventListener('contextmenu', e => { if (e.defaultPrevented || !e.target.closest?.('[data-r=crumb]') || e.target.matches('input')) return; e.preventDefault(); app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('menu-title-at') })
// A double click on a row or on the open thread's title renames it.
document.addEventListener('dblclick', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const title = e.target.closest?.('[data-act=menu-title]'), row = e.target.closest?.('[data-slot=sidebar] [data-act=open][data-id]')
  if (title ? e.target.closest('[data-thread-title-chevron]') : !row || (e.target.closest('button,a,input') ?? row) !== row) return
  e.preventDefault(); app.event('menus-rename', title ? '' : row.dataset.id)
})
const plain = e => !(e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
document.addEventListener('keydown', e => { if (e.key !== 'F2' || !plain(e) || !e.target.matches?.('[data-slot=sidebar] [data-act=open][data-id]')) return; e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-rename', e.target.dataset.id) }, true)
// A click on the row of the open thread puts the focus elsewhere, so F2 as the next key still renames it.
let ready = ''
document.addEventListener('pointerdown', () => { ready = '' }, true)
document.addEventListener('click', e => { const r = e.target.closest?.('[data-slot=sidebar] [data-act=open][data-id]'); ready = r && decodeURIComponent(hash()).endsWith('/' + r.dataset.id) && (e.target.closest('button,a,input,[role=button]') ?? r) === r ? r.dataset.id : '' }, true)
document.addEventListener('keydown', e => { const id = ready; ready = ''; if (e.key !== 'F2' || !id || e.defaultPrevented || !plain(e)) return; e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-rename', id) }, true)
// Select All on a row would mark the conversation, and so would the window's own menu beside the rows.
document.addEventListener('keydown', e => {
  const mac = /mac|iphone|ipad|ipod/i.test(navigator.platform), list = e.target.closest?.('ul[data-r=list]')
  if (!list || e.defaultPrevented || e.isComposing || e.shiftKey || e.altKey || e.metaKey !== mac || e.ctrlKey === mac || e.target.closest('input,textarea,[contenteditable]')) return
  if (e.key.toLowerCase() === 'a' || (e.code === 'KeyA' && /[^\x00-\x7f]/.test(e.key))) e.preventDefault()
})
document.addEventListener('contextmenu', e => { if (e.target.closest?.('ul[data-r=list] :is([data-k^="shelf:"],[data-drag-mark])')) e.preventDefault() })
// The list's ends fade as soon as it is longer than its place, not only once it moves.
const sized = new ResizeObserver(all => { for (const e of all) e.target.closest('[data-slot=scroll-area-viewport]')?.dispatchEvent(new Event('scroll', { bubbles: false })) })
const size = () => { const v = document.querySelector('ul[data-r=list]')?.closest('[data-slot=scroll-area-viewport]'); if (!v) return false; for (const e of [v, v.querySelector('ul[data-r=list]')]) sized.observe(e); return true }
if (!size()) { const o = new MutationObserver(() => size() && o.disconnect()); o.observe(document.getElementById('root'), { childList: true, subtree: true }) }
