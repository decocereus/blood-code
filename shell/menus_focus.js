// The keyboard's focus in open menus, which only a page can move. Which row is lit is decided in src/menus.blood and the areas beside it.
import { extra } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), area = () => find('[data-r=layer]')
// How the last thing was asked for: '' by pointer, else the key that goes to a menu's first or last row, or "now" for a shortcut.
let by = '', forced = '', asked = null, owed = null
const open = []
extra.menuBy = (how, go) => { forced = how; try { go() } finally { forced = '' } }
document.addEventListener('pointerdown', () => { by = '' }, true)
document.addEventListener('keydown', () => { by = 'ArrowDown' }, true)
document.addEventListener('contextmenu', e => { by = e.button === 2 || e.ctrlKey || e.pointerType ? '' : 'ArrowDown'; asked = document.activeElement }, true)
document.addEventListener('click', e => { by = forced || (e.detail ? '' : 'ArrowDown'); asked = e.target.closest?.('button,[role=button],[data-act]') ?? document.activeElement }, true)
// A menu that opens or scrolls under a resting pointer leaves the light to the keyboard, until the pointer moves. Nobody knows
// where a pointer rests that has not moved since the page opened, so the first row it is said to be over counts as rest.
let spot = null, held = null
const over = e => e.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
const seen = e => {
  const moved = spot?.screenX !== e.screenX || spot.screenY !== e.screenY, row = held
  spot = { screenX: e.screenX, screenY: e.screenY }
  if (!row || !moved) return
  held = null
  if (e.type === 'pointermove' && e.target.closest?.('[data-hover]') === row) { by = ''; over(area()); over(row) }
}
for (const k of ['pointermove', 'pointerdown']) document.addEventListener(k, seen, { passive: true, capture: true })
for (const k of ['pointerover', 'mouseover']) addEventListener(k, e => {
  if (!by || spot && (Math.abs(e.screenX - spot.screenX) > 1 || Math.abs(e.screenY - spot.screenY) > 1) || !e.target.closest?.('[data-r=layer] [role=menu]')) return
  spot ??= { screenX: e.screenX, screenY: e.screenY }; held = e.target.closest('[data-hover]'); e.stopImmediatePropagation()
}, true)
// The arrow keys open the menu of the button they are pressed on.
document.addEventListener('keydown', e => {
  if (!/^Arrow(Up|Down)$/.test(e.key) || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey || area()?.firstElementChild || !e.target.matches?.('button[aria-haspopup=menu][data-act]')) return
  e.preventDefault(); e.stopImmediatePropagation(); extra.menuBy(e.key, () => e.target.click())
}, true)
// The menu in front, unless a field stands over its rows and keeps the focus.
const front = l => {
  const m = [...l?.querySelectorAll('[role=menu],[data-slot=menu-popup]') ?? []].filter(m => !m.parentElement.closest('[role=dialog],[role=alertdialog]')).at(-1); let top = m
  while (top && top.parentElement !== l) top = top.parentElement
  return m && !top.querySelector('input,textarea,[data-fill]') ? m : null
}
const lost = () => !document.activeElement || document.activeElement === document.body
const focus = e => { if (e.tabIndex < 0 && !e.hasAttribute('tabindex')) e.tabIndex = -1; e.focus({ preventScroll: true }) }
// The focus is on the lit row, or on the menu while none is. Closed, it goes back to what opened the menu, unless it was sent elsewhere.
const settle = () => {
  const l = area(), m = front(l)
  while (open.length && open.at(-1).menu !== m && !(m && open.at(-1).menu.isConnected)) owed = open.pop().from
  if (m && open.at(-1)?.menu !== m) {
    open.push({ menu: m, from: owed ?? asked }); owed = null
    if (by && !m.querySelector('[data-highlighted]')) app.event('layer-by-key', by)
  }
  if (m) { const to = [...l.querySelectorAll('[data-highlighted]')].filter(e => open.some(o => o.menu.contains(e))).at(-1) ?? m; if (document.activeElement !== to) focus(to) }
  else if (owed && (!l?.firstElementChild || l.contains(owed))) { if (lost() && owed.isConnected) owed.focus({ preventScroll: true }); owed = null }
}
new MutationObserver(() => { if (open.length || owed || area()?.firstElementChild) settle() }).observe(document.getElementById('root'), { childList: true, subtree: true, attributeFilter: ['data-highlighted'] })
// Space presses the lit row, also one that is no button.
document.addEventListener('keydown', e => {
  if (e.key !== ' ' || e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || !open.length || !open.at(-1).menu.contains(e.target) || e.target.matches('input,textarea,button')) return
  e.preventDefault(); e.stopPropagation(); app.event('layer-key', 'Enter')
})
