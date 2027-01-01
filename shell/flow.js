// What Workflows needs from the browser: which part of the page has the keyboard, its keys, what scrolls, and the field a file is typed in. What each does is decided in src/flow*.blood.
import { extra, aside } from './main.js'; import { api, apiAt } from './link.js'; import { isWide, setWide } from './side_frame.js'
const app = window.bloodCode, page = () => aside('[data-flow]'), find = s => page()?.querySelector(s), field = e => e.matches('input,textarea,select,[contenteditable=true],[contenteditable=""]')
const LETTERS = '[role=combobox],[role=listbox],[role=menu],[role=menubar],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],[role=grid],[role=tree],[role=treegrid],[role=slider],[role=spinbutton],[role=textbox],[role=searchbox],[role=application]'
// The list, a page that is read, a control in it or beside it, a field, or elsewhere.
const areaOf = e => {
  const p = page(); if (!p || app.place('layer')?.firstElementChild) return 'outside'
  if (!e || e === document.body) return 'list'
  if (!p.contains(e)) return 'outside'
  if (e.closest('[role=listbox]')) return 'list'
  if (e.matches('[data-flow-run],[data-flow-item]')) return 'viewer'
  const inside = e.closest('[data-flow-over],[data-flow-viewer]'), takes = field(e) || e.closest(LETTERS)
  if (inside) return takes ? 'viewer-widget' : 'viewer-control'
  if (e.closest('[data-flow-keys]')) return field(e) ? 'field' : e.closest(LETTERS) ? 'widget' : 'control'
  return 'page'
}
let was = ''
const moved = () => { if (!page()) { was = ''; return } const a = areaOf(document.activeElement); if (a !== was) { was = a; app.event('flow-area', a) } }
document.addEventListener('focusin', moved)
document.addEventListener('focusout', e => { if (!e.relatedTarget) queueMicrotask(moved) })
// A region that is read passes the keys a page scrolls by on to what scrolls inside it.
const scrolls = (box, e) => {
  const s = [box, ...box.querySelectorAll('*')].filter(n => n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)).reduce((a, n) => a && a.clientHeight >= n.clientHeight ? a : n, null)
  if (!s) return false
  const far = s.clientHeight * .9, by = { ArrowDown: 40, ArrowUp: -40, PageDown: far, PageUp: -far, ' ': e.shiftKey ? -far : far }[e.key]
  if (e.key === 'Home') s.scrollTop = 0; else if (e.key === 'End') s.scrollTop = s.scrollHeight; else if (by) s.scrollBy({ top: by }); else return false
  return true
}
document.addEventListener('keydown', e => {
  const pen = e.target.matches?.('[data-flow-pen]')
  if (page() && find('[data-flow-code]') && (e.metaKey !== e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); if (!e.repeat) app.event('flow-file-save'); return }
  if (pen && e.key === 'Tab' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) { e.preventDefault(); document.execCommand('insertText', false, '  '); return }
  if (e.target.matches?.('[data-flow-name]') && e.key === 'Escape') { e.preventDefault(); app.event('flow-file-unname'); return }
  const can = find('[data-flow-keys]')?.dataset.flowKeys; if (can === undefined || e.defaultPrevented || e.isComposing) return
  const area = areaOf(e.target), has = c => can.includes(c), key = /^Key[A-Z]$/.test(e.code) && /[^\x00-\x7f]/.test(e.key) ? e.code[3].toLowerCase() : e.key
  // A held Escape closes one thing, not one after another.
  const go = k => { e.preventDefault(); if (!/^(Enter|Escape)$/.test(k) || !e.repeat) app.event('flow-key', k, area) }, back = () => { e.preventDefault(); if (!e.repeat) extra.flowFocus('[role=listbox]') }
  if (e.metaKey || e.ctrlKey || e.altKey) { if (key === 'Enter' && !e.altKey && !e.shiftKey && has('e') && e.target.matches?.('[data-flow-why]')) go('Enter'); return }
  if (area === 'outside' || area === 'viewer-widget' || e.target.closest?.('[role=dialog],[role=alertdialog]')) return
  const number = has('a') && /^[1-9]$/.test(key), on = key === 'j' || key === 'k' || (key === 'l' && has('l'))
  if (area === 'viewer-control') { if (key === 'Escape' || on) go(key); return }
  if (area === 'field' || area === 'widget') { if (key === 'Escape') back(); else if (e.target.matches('[data-flow-find]') && (key === 'Enter' || key === 'ArrowDown')) { e.preventDefault(); extra.flowFocus('[role=listbox]') } return }
  if (area === 'page') { if (number || on) go(key); return }
  if (area === 'control') { if (key === 'Escape') back(); else if (number || on) go(key); return }
  if (area === 'viewer') { if (scrolls(e.target, e)) e.preventDefault(); else if (key === 'Escape' || on || number || (key === 'Enter' && has('e'))) go(key); return }
  if (key === 'PageDown' || key === 'PageUp') { const d = find('[data-flow-detail]'); if (d && scrolls(d, e)) e.preventDefault(); return }
  if (key === '/') { e.preventDefault(); find('[data-flow-find]')?.focus(); return }
  if (key === 'Escape' ? has('e') || has('x') : key === 'r' ? has('a') : key === 'Enter' ? has('e') : on || number || key === 'o' || key === 'ArrowDown' || key === 'ArrowUp') go(key)
})
// Only rows in view are drawn, so the list says where it is and how tall a row came out.
const told = () => { const s = find('[data-flow-scroll]'); if (s) app.event('flow-scroll', '', [s.scrollTop, s.clientHeight, s.querySelector('[role=option]')?.offsetHeight ?? 32].map(Math.round).join(' ')) }
document.addEventListener('scroll', e => { if (e.target.matches?.('[data-flow-scroll]')) told() }, true)
let wide = 0
const broad = () => { if (page() && wide !== innerWidth) { wide = innerWidth; app.event('flow-wide', '', `${wide}`) } }
addEventListener('resize', () => { broad(); told() })
document.addEventListener('contextmenu', e => { if (!e.target.closest?.('[data-flow-file]')) return; e.preventDefault(); app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('menu-flow-file') })
// A draft is not lost with the window.
let held = false; addEventListener('beforeunload', e => { if (held) e.preventDefault() })
// The page takes the width of the sidebar, and leaving gives it back.
let took = false
Object.assign(extra, {
  flowSide: on => { if (on ? !took && isWide() && innerWidth >= 768 : took && !isWide()) setWide(!on), took = !!on; if (!on) took = false },
  flowFocus: q => requestAnimationFrame(() => { const e = find(q); if (e) e.focus({ preventScroll: true }); else if (q === '[role=listbox]') document.activeElement?.blur(); moved() }),
  flowShow: q => requestAnimationFrame(() => find(q)?.scrollIntoView({ block: 'nearest' })),
  flowHold: v => { held = !!v },
  flowRow: n => requestAnimationFrame(() => { const s = find('[data-flow-scroll]'), tall = s?.querySelector('[role=option]')?.offsetHeight ?? 32; if (!s) return; const top = 4 + n * tall; if (top < s.scrollTop) s.scrollTop = top - 4; else if (top + tall > s.scrollTop + s.clientHeight) s.scrollTop = top + tall + 4 - s.clientHeight; told() }),
  // The list is where the keys work, so it has the keyboard when the page opens and nothing else does.
  flowOpened: () => requestAnimationFrame(() => { broad(); told(); const a = document.activeElement, l = find('[role=listbox]'); if (l && (a === document.body || !a.isConnected || (page().contains(a) && !field(a)))) l.focus({ preventScroll: true }); moved() }),
  flowMe: async host => { try { const r = await (host ? apiAt(host, '/api/auth/session') : api('/api/auth/session')), at = r.ok && (await r.json()).sessionId; if (at) app.event('flow-me', host, at) } catch {} },
})
