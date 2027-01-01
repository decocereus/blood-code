// The main sidebar: open or away, the sheet it is in a narrow window, and the edges that make it wider or bring it back.
import { extra } from './main.js'; import { USUAL, frame, keep, least, most, wear } from './side_width.js'
const narrow = matchMedia('(max-width: 767px)'), TOGGLE = '[aria-label="Toggle main sidebar"]'
// `wide` is kept on this device. `sheet` is not: it begins closed, and a window that is made wide and narrow again finds it as it was.
let wide = localStorage.getItem('blood:sidebar') !== 'closed', sheet = false
const side = () => frame()?.querySelector(':scope > [data-slot=sidebar]'), up = () => sheet && narrow.matches
const put = (e, k, v) => { if (v === null) e.removeAttribute(k); else if (e.getAttribute(k) !== v) e.setAttribute(k, v) }
// The page may be drawn again, so everything is put back each time.
const draw = () => {
  const f = frame(), s = side(); if (!s) return
  const small = narrow.matches, on = small ? sheet : wide, is = on ? 'expanded' : 'collapsed'
  put(f, 'data-sidebar-state', is); put(f, 'data-sidebar-sheet', up() ? '' : null)
  put(s, 'data-state', is); put(s, 'data-collapsible', small || wide ? '' : 'offcanvas'); put(s, 'inert', small || wide ? null : '')
  for (const [k, v] of [['data-mobile', 'true'], ['role', 'dialog'], ['aria-modal', 'true'], ['aria-label', 'Sidebar']]) put(s, k, small ? v : null)
  for (const e of f.children) if (e.dataset.slot === 'sheet-backdrop') e.hidden = !up(); else if (e !== s) put(e, 'inert', up() ? '' : null)
  for (const t of document.querySelectorAll(TOGGLE)) { put(t, 'aria-pressed', String(on)); put(t, 'aria-expanded', small ? String(on) : null) }
  wear()
}
const button = () => frame()?.querySelector(`[data-sidebar-control] ${TOGGLE}`)
// The focus goes into the sheet, and back to the button when what had it is away.
const lost = s => { const e = document.activeElement; return !e || e === document.body || s.contains(e) }
const lay = on => { if (sheet === on) return; const s = side(), back = !on && s && lost(s); sheet = on; draw(); if (on) s?.querySelector(TOGGLE)?.focus({ preventScroll: true }); else if (back) button()?.focus({ preventScroll: true }) }
export const isWide = () => wide
export const setWide = on => { if (wide === on) return; hold?.(false); const s = side(), back = !on && !narrow.matches && s?.contains(document.activeElement); wide = on; localStorage.setItem('blood:sidebar', on ? 'open' : 'closed'); draw(); if (back) button()?.focus({ preventScroll: true }) }
const toggle = () => narrow.matches ? lay(!sheet) : setWide(!wide)
extra.sidebar = toggle
// Going somewhere from the sheet closes it: src/side.blood says when.
// The words under the pointer for the buttons of the frame, by their name.
extra['side-say'] = v => { for (const [name, say] of Object.entries(JSON.parse(v))) for (const e of document.querySelectorAll(`[data-app-sidebar] [aria-label="${name}"],[data-sidebar-control] [aria-label="${name}"]`)) e.dataset.say = say }
extra['side-close'] = () => { if (up()) lay(false) }
let hold
narrow.addEventListener('change', () => { hold?.(false); draw(); if (up()) side()?.querySelector(TOGGLE)?.focus({ preventScroll: true }) })
addEventListener('resize', () => { if (!hold && !narrow.matches) wear() })
new MutationObserver(draw).observe(document.getElementById('root'), { childList: true })
document.addEventListener('click', e => { if (e.target.closest?.(TOGGLE)) { e.stopImmediatePropagation(); toggle() } }, true)

// A press beside the sheet closes it, but first what lies over it.
const over = () => [...document.querySelectorAll('[data-r=layer] > *,[data-machines],[role=dialog],[role=alertdialog],[role=menu],[role=listbox]')].some(e => !side().contains(e) && !e.closest('[inert]') && e.getClientRects().length)
let first = false
addEventListener('pointerdown', () => { first = up() && over() }, true)
document.addEventListener('click', e => { if (e.target.dataset?.slot !== 'sheet-backdrop') return; e.stopImmediatePropagation(); if (!first) lay(false) }, true)
// While it is open the keyboard stays in it. A field in it that has a use for Escape gets it first, and so does a row that is dragged.
addEventListener('keydown', e => {
  if (!up() || e.isComposing || over()) return
  const s = side(), at = document.activeElement
  if (e.key === 'Escape') {
    if (s.querySelector('[data-dragging]') || (e.target.matches?.('input,textarea') && (e.target.dataset.input !== 'search' || e.target.value || document.querySelector('#sidebar-thread-search-results')))) return
    e.preventDefault(); e.stopImmediatePropagation(); return lay(false)
  }
  if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return
  const all = [...s.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(x => x.tabIndex >= 0 && !x.disabled && x.getClientRects().length && x.checkVisibility({ visibilityProperty: true })), end = e.shiftKey ? all[0] : all.at(-1)
  if (s.contains(at) && at !== end) return
  e.preventDefault(); e.stopImmediatePropagation(); (e.shiftKey ? all.at(-1) : all[0])?.focus()
}, true)

// The edge of the sidebar, and the handle that stands for it while it is away. Until the pointer is let go only the two boxes that make its
// place are changed: the width that the whole page takes over is set once, at the end. An interruption keeps the width that was reached; only a sidebar
// that would go away, or come back, stays as it was. Escape does nothing.
const AWAY = .25, BACK = 48
let slid = false, pulled = false
const pull = (e, handle) => {
  const f = frame(), s = side(), gap = s?.querySelector(':scope > [data-slot=sidebar-gap]'), box = s?.querySelector(':scope > [data-slot=sidebar-container]'), knob = f?.querySelector('[data-sidebar-control]'); if (!gap || !box) return
  const grip = e.target, min = least(), max = most(min), from = handle ? 0 : Math.min(max, Math.max(min, box.getBoundingClientRect().width)), x0 = e.clientX
  let x = x0, moved = false, shown = !handle, width = from, frameId = 0
  const show = () => {
    const raw = from + x - x0; width = Math.min(max, Math.max(min, raw)); shown = handle ? raw >= BACK : raw >= min * AWAY
    put(f, 'data-sidebar-drag-state', shown ? 'expanded' : 'collapsed')
    gap.style.width = `${shown ? width : 0}px`; box.style.width = `${width}px`; box.style.left = shown ? '0px' : `${-width}px`
    if (knob) knob.style.left = shown ? `calc(${width}px - var(--workspace-titlebar-control-size) - 8px)` : 'var(--workspace-controls-left)'
  }
  const move = m => { if (m.pointerId !== e.pointerId) return; m.preventDefault(); x = m.clientX; if (Math.abs(x - x0) > 2) moved = true; frameId ||= requestAnimationFrame(() => { frameId = 0; show() }) }
  const end = keeps => {
    if (hold !== end) return; hold = undefined; cancelAnimationFrame(frameId); if (keeps && moved) show()
    for (const [t, l] of ears) (t === 'blur' ? window : document).removeEventListener(t, l, true)
    try { grip.releasePointerCapture(e.pointerId) } catch { }
    document.body.style.removeProperty('cursor'); document.body.style.removeProperty('user-select'); f.removeAttribute('data-sidebar-drag-state')
    for (const b of [gap, box]) for (const k of ['width', 'left', 'transition-duration']) b.style.removeProperty(k)
    knob?.style.removeProperty('left'); slid = pulled = keeps && moved; if (!slid) return
    if (shown || !handle) keep(width); setWide(shown)
  }
  const off = m => { if (m.type === 'blur' ? m.target === window : m.pointerId === e.pointerId) { if (moved) show(); end(!handle && shown) } }, ears = [['pointermove', move], ['pointerup', m => { if (m.pointerId !== e.pointerId) return; m.preventDefault(); x = m.clientX; end(true) }], ['pointercancel', off], ['lostpointercapture', off], ['blur', off]]
  try { grip.setPointerCapture(e.pointerId) } catch { return }
  e.preventDefault(); e.stopPropagation(); hold = end
  for (const [t, l] of ears) (t === 'blur' ? window : document).addEventListener(t, l, true)
  document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none'
  gap.style.transitionDuration = box.style.transitionDuration = '0ms'; if (!handle) show()
}
const RAIL = '[data-slot=sidebar-rail]', HANDLE = '[data-slot=sidebar-restore-handle]'
document.addEventListener('pointerdown', e => { const h = e.target.matches?.(HANDLE); slid = pulled = false; if (e.button || hold || !(h ? e.pointerType === 'mouse' : e.target.matches?.(RAIL) && wide)) return; pull(e, h) }, true)
document.addEventListener('click', e => { const h = e.target.matches?.(HANDLE); if (!h && !e.target.matches?.(RAIL)) return; e.preventDefault(); e.stopImmediatePropagation(); if (h && !slid) setWide(true); slid = false }, true)
// A drag that began with the second press of a double click ends in one too, and keeps its width.
document.addEventListener('dblclick', e => { if (!e.target.matches?.(RAIL)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!pulled) keep(USUAL) }, true)
draw()
