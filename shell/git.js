// What a folder's git needs from the browser: the keys and the focus of its dialogs, the running seconds, and a fresh look when the window comes back. Decisions are in src/git*.blood.
import { extra, beyond, aside } from './main.js'
import('./guide.js'); import('./cite.js'); import('./follow.js'); import('./work_focus.js')
const app = window.bloodCode, find = (s, e = document) => e.querySelector(s)
const dialog = () => aside('[data-r=layer] [data-git-dialog] :is([role=dialog],[role=alertdialog])')
const stops = d => [...d.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[role=checkbox],[role=radio][tabindex="0"]:not([data-disabled])')].filter(e => e.offsetParent)
extra.gitFocus = q => requestAnimationFrame(() => { const e = find(q); e?.focus({ preventScroll: true }); e?.setSelectionRange?.(e.value.length, e.value.length) })
extra.gitSelect = q => requestAnimationFrame(() => { const e = find(q); e?.focus({ preventScroll: true }); e?.select() })
// The menus of the page take these keys. A dialog with a field needs them itself.
window.addEventListener('keydown', e => {
  const d = dialog(); if (!d || !['Enter', 'Tab', ' ', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
  e.stopImmediatePropagation(); const t = e.target
  if (e.key === 'Tab') {
    const list = stops(d), i = list.indexOf(document.activeElement), next = list[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + list.length) % list.length]
    if (!d.contains(document.activeElement) || i < 0 || (e.shiftKey ? i === 0 : i === list.length - 1)) { e.preventDefault(); next?.focus() }
    return
  }
  if (e.key === 'Enter' && t.dataset?.gitEnter && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); return app.event(t.dataset.gitEnter) }
  const role = t.getAttribute?.('role')
  if (e.key === ' ' && (role === 'checkbox' || role === 'radio')) { e.preventDefault(); return t.click() }
  if (role === 'radio' && e.key.startsWith('Arrow')) {
    e.preventDefault(); const l = [...t.closest('[role=radiogroup]').querySelectorAll('[role=radio]:not([data-disabled])')], n = l[(l.indexOf(t) + (/Down|Right/.test(e.key) ? 1 : -1) + l.length) % l.length], act = n.dataset.act, id = n.dataset.id
    n.click(); requestAnimationFrame(() => find(`[data-git-dialog] [role=radio][data-act="${act}"][data-id="${CSS.escape(id)}"]`)?.focus())
  }
}, true)
let open = false, ticking
const tick = () => { const e = find('[data-git-since]'); if (!e) { clearInterval(ticking); ticking = undefined; return } const n = Math.max(0, Math.floor((Date.now() - e.dataset.gitSince) / 1000)), t = n < 60 ? `${n}s` : `${Math.floor(n / 60)}m ${n % 60}s`; if (e.textContent !== t) e.textContent = t }
// The wizard grows and shrinks with its step.
const tall = new ResizeObserver(l => { for (const x of l) { const b = x.target.parentElement; if (b) b.style.height = `${x.target.offsetHeight}px` } })
new MutationObserver(list => {
  if (!beyond(list)) return
  const d = dialog(), b = aside('[data-git-tall]>div')
  if (b && !b.dataset.seen) { b.dataset.seen = ''; tall.observe(b) }
  if (d && !open) { open = true; requestAnimationFrame(() => { const n = dialog(); if (n && !n.contains(document.activeElement)) (stops(n)[0] ?? n).focus({ preventScroll: true }) }) }
  else if (!d && open) { open = false; requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) find('button[aria-label="Git action options"]')?.focus({ preventScroll: true }) }) }
  if (!ticking && aside('[data-git-since]')) { ticking = setInterval(tick, 1000) }
}).observe(document.body, { childList: true, subtree: true })
// Commits made elsewhere are not told about: ask when the window comes back, and when the options are empty.
let soon; const wake = () => { clearTimeout(soon); soon = setTimeout(() => document.visibilityState === 'visible' && app.event('work-git-wake'), 250) }
addEventListener('focus', wake); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && wake())
let over; const look = e => { const r = e.target.closest?.('[data-git-look]'); if (r && r !== over) app.event('work-git-wake'); over = r }
document.addEventListener('pointerover', look); document.addEventListener('focusin', look)
// The options are as wide as their row.
document.addEventListener('click', e => { const b = e.target.closest?.('[data-act="menu-work-git"]'), r = b?.closest('[data-work-anchor]')?.getBoundingClientRect(); if (r) app.event('work-spot', 'main', [r.x, r.y, r.width, r.height].map(Math.round).join(' ')) })
