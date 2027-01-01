// What the notices at the top right need from the browser: how tall they are, the time they stay, the swipe and the keys. What they say is in src/toasts.blood.
import { extra, hello } from './main.js'
const app = window.bloodCode, view = () => app.place('notice')?.firstElementChild, list = v => [...v.querySelectorAll(':scope > [data-toast]')], calm = matchMedia('(prefers-reduced-motion: reduce)')
// By number: how long it stays still, since when that runs, its height, and where a swipe has it.
const kept = new Map(), heard = new WeakSet()
let over = false, inside = false, left = false, looked = true, before = null
const rests = () => over || inside || !looked
const stop = k => { if (!k.since) return; clearTimeout(k.timer); k.rest = Math.max(0, k.rest - (Date.now() - k.since)); k.since = 0 }
const run = (n, k) => { if (k.since || k.ends || !k.lasts || rests()) return; k.rest ||= k.lasts; k.since = Date.now(); k.timer = setTimeout(() => app.event('toast-over', n), k.rest) }
const turn = () => { for (const [n, k] of kept) rests() ? stop(k) : run(n, k); wide() }
const wide = () => { const v = view(); if (v) for (const e of v.querySelectorAll('[data-toast],[data-toast-body]')) e.toggleAttribute('data-expanded', over || inside) }
const px = (e, name, n) => e.style.setProperty(name, n + 'px')
// T3 counts those that leave apart: the others close up at once.
const lay = v => {
  const all = list(v); let at = 0, y = 0, whole = 0, front
  for (const e of all) { const k = kept.get(e.dataset.toast); if (!k || k.ends) continue; const was = e.style.height; e.style.height = 'auto'; k.high = e.offsetHeight; e.style.height = was }
  all.forEach((e, i) => {
    const k = kept.get(e.dataset.toast); if (!k) return
    e.style.setProperty('--toast-index', k.ends ? i : at); px(e, '--toast-offset-y', k.ends ? whole : y)
    if (k.ends) return
    px(e, '--toast-height', k.high); front ??= k.high; whole += k.high; y += k.high; at++
  })
  px(v, '--toast-frontmost-height', front ?? 0)
}
const sizes = new ResizeObserver(() => { const v = view(); if (v) lay(v) })
const leave = (e, n, k) => {
  stop(k); k.ends = true
  if (e.contains(document.activeElement) && e.matches(':focus-visible,:has(:focus-visible)')) {
    const all = list(e.parentElement), i = all.indexOf(e), stays = o => !o.hasAttribute('data-ending-style') && !o.inert
    const next = all.slice(i + 1).find(stays) ?? all.slice(0, i).findLast(stays); next ? next.focus() : before?.focus?.({ preventScroll: true })
  }
  setTimeout(() => app.event('toast-gone', n), calm.matches ? 0 : 500)
}
const sync = () => {
  const v = view(); if (!v) return
  if (!heard.has(v)) listen(v)
  const all = list(v), here = new Set(all.map(e => e.dataset.toast))
  for (const [n, k] of kept) if (!here.has(n)) { stop(k); kept.delete(n) }
  for (const e of all) {
    const n = e.dataset.toast, lasts = +e.dataset.lasts; let k = kept.get(n)
    if (!k) {
      kept.set(n, k = { lasts, rev: e.dataset.rev, rest: lasts, since: 0, high: 0 }); px(e, '--toast-swipe-movement-x', 0); px(e, '--toast-swipe-movement-y', 0)
      e.setAttribute('data-starting-style', ''); requestAnimationFrame(() => requestAnimationFrame(() => e.removeAttribute('data-starting-style')))
    } else if (k.lasts !== lasts || k.rev !== e.dataset.rev) { stop(k); Object.assign(k, { lasts, rev: e.dataset.rev, rest: lasts }) }
    if (k.body !== e.lastElementChild) sizes.observe(k.body = e.lastElementChild)
    if (!k.ends && e.hasAttribute('data-ending-style')) leave(e, n, k)
  }
  lay(v)
  if (!all.length) over = inside = left = false
  // The pointer went while one was still leaving.
  if (left && !all.some(e => kept.get(e.dataset.toast)?.ends)) over = left = false
  turn()
}
const listen = v => {
  heard.add(v)
  const enter = () => { left = false; if (!over) { over = true; turn() } }
  v.addEventListener('mouseenter', enter); v.addEventListener('mousemove', enter)
  v.addEventListener('mouseleave', () => { if (list(v).some(e => kept.get(e.dataset.toast)?.ends)) { left = true; return } over = false; turn() })
  v.addEventListener('focusin', () => { if (!inside && document.activeElement?.matches(':focus-visible')) { inside = true; turn() } })
  v.addEventListener('focusout', e => { if (inside && !v.contains(e.relatedTarget)) { inside = false; turn() } })
  v.addEventListener('pointerdown', swipe)
}
const swipe = e => {
  const t = e.target.closest('[data-toast]'), k = t && kept.get(t.dataset.toast); if (!k || k.ends || e.button || e.target.closest('button,a,input,textarea,[role=button],.select-text')) return
  const done = new AbortController(), on = (type, f) => document.addEventListener(type, f, { signal: done.signal }), back = () => { t.style.transition = ''; px(t, '--toast-swipe-movement-x', 0); px(t, '--toast-swipe-movement-y', 0) }
  let x = 0, y = 0, way = ''
  on('pointermove', m => {
    const dx = m.clientX - e.clientX, dy = m.clientY - e.clientY, damp = d => Math.sign(d) * Math.abs(d) ** .5
    if (!way && Math.hypot(dx, dy) < 1) return
    way ||= Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; x = way === 'x' ? dx > 0 ? dx : damp(dx) : 0; y = way === 'y' ? dy < 0 ? dy : damp(dy) : 0
    t.style.transition = 'none'; px(t, '--toast-swipe-movement-x', x); px(t, '--toast-swipe-movement-y', y)
  })
  on('pointerup', () => { done.abort(); if (x > 40 || y < -40) { t.style.transition = ''; t.setAttribute('data-swipe-direction', x > 40 ? 'right' : 'up'); app.event('toast-off', t.dataset.toast) } else back() })
  on('pointercancel', () => { done.abort(); back() })
}
addEventListener('blur', e => { if (e.target === window) { looked = false; turn() } }, true)
addEventListener('focus', () => { if (!looked) { looked = true; turn() } }, true)
document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && (over || inside) && !view()?.contains(e.target)) { over = inside = false; turn() } }, true)
addEventListener('keydown', e => {
  const v = view(); if (!v?.firstElementChild) return
  if (e.key === 'F6' && e.target !== v) { e.preventDefault(); e.stopImmediatePropagation(); if (!v.contains(document.activeElement)) before = document.activeElement; v.focus({ preventScroll: true }); inside = true; turn(); return }
  if (!v.contains(e.target)) return
  if (e.key === 'Escape') { const t = e.target.closest('[data-toast]'); if (!t || e.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopImmediatePropagation(); if (!kept.get(t.dataset.toast)?.ends) app.event('toast-off', t.dataset.toast); return }
  // Past the last one, or back before the first, the keyboard is where it was.
  if (e.key === 'Tab') {
    const stops = [...v.querySelectorAll('[data-toast]:not([inert]):not([data-ending-style]),[data-toast]:not([inert]):not([data-ending-style]) :is(button,a[href]):not([disabled])')], i = stops.indexOf(e.target), to = i + (e.shiftKey ? -1 : 1)
    e.preventDefault(); e.stopImmediatePropagation(); stops[to] ? stops[to].focus() : before?.isConnected ? before.focus({ preventScroll: true }) : e.target.blur()
  }
}, true)
// A button that puts its toast away: after what it does, which the page heard first.
addEventListener('click', e => { const b = e.target.closest?.('[data-toast-ends]'); if (b) app.event('toast-over', b.dataset.toastEnds) })
Object.assign(extra, {
  toasts: sync,
  'toast-copy': async v => {
    const cut = v.indexOf('\n'), n = v.slice(0, cut)
    try { await navigator.clipboard.writeText(v.slice(cut + 1)) } catch { return app.event('copy-no') }
    app.event('toast-copied', n, '1'); setTimeout(() => app.event('toast-copied', n), 2000)
  },
})
sync()

// Up to when this browser knows the devices that came through T3 Connect, under the name T3 Code keeps it. What is new is decided in src/device_asks.blood.
const SEEN = 't3code:connect-devices-seen-through', seen = () => app.event('device-seen', '', localStorage.getItem(SEEN) ?? '')
extra['device-seen'] = v => { try { localStorage.setItem(SEEN, v) } catch { } }
addEventListener('storage', e => { if (e.key === SEEN || e.key === null) seen() }); hello.push(seen); seen()
