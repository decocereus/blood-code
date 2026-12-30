// What only the browser knows about the conversation: which text is cut off, and where a running command's output is scrolled to.
import { beyond, around } from './main.js'; import { ticked } from './media.js'; import './chat_cite.js'; import './chat_asks.js'; import './card.js'
const all = around
// Output stays at its end while the reader is there.
const left = new WeakSet(), high = new WeakMap(), SLACK = 8
document.addEventListener('scroll', e => { const o = e.target; if (o.dataset?.echo === undefined || o.clientHeight !== high.get(o)) return; if (o.scrollHeight - o.scrollTop - o.clientHeight <= SLACK) left.delete(o); else left.add(o) }, true)
const heights = new ResizeObserver(() => soon())
let due = 0, whole = false, rows = true
const soon = () => { whole = true; later() }, later = () => { due ||= requestAnimationFrame(() => { due = 0; if (whole || card) { whole = false; measure() } else { clocks(); moves() } }) }
const watch = new WeakSet(), seen = e => { if (!watch.has(e)) { watch.add(e); heights.observe(e) } }
function measure() {
  for (const o of all('[data-echo]')) {
    seen(o); high.set(o, o.clientHeight); if (!left.has(o)) o.scrollTop = o.scrollHeight
    const g = o.parentElement.querySelector('[data-echo-grip]'); if (g) { g.setAttribute('aria-valuemin', least(o)); g.setAttribute('aria-valuemax', Math.max(o.offsetHeight, most())); g.setAttribute('aria-valuenow', o.offsetHeight) }
  }
  for (const c of all('[data-echo-command].line-clamp-4')) { seen(c); const b = c.nextElementSibling; if (b) b.hidden = c.scrollHeight <= c.clientHeight + 1 }
  for (const n of all('[data-approval-scroll]')) { let on = false; for (const c of n.parentElement.querySelectorAll('code[data-approval-detail]')) { if (!watch.has(c) && c.dataset.approvalDetail === 'end') c.scrollTop = c.scrollHeight; seen(c); on ||= c.scrollHeight > c.clientHeight + 1 } n.hidden = !on }
  clocks(); moves(); if (card) { const t = onRow.isConnected && onRow.querySelector(':scope > [data-card-of]'); if (t) fillCard(t); else uncard() }
  for (const l of all('[data-thread-now-line]')) { const t = l.children[1]; if (t) { seen(t); l.toggleAttribute('data-text-cut-off', t.scrollWidth > t.clientWidth) } }
}
// Signs of life are in the lists too: those are looked through when something in them changed, a class included.
const LISTS = '[data-r=list],[data-r=fleet]', inLists = l => { let was; for (const { target: t } of l) if (t !== was) { was = t; if ((t.nodeType === 1 ? t : t.parentElement)?.closest(LISTS)) return true; if (t.querySelector?.(LISTS)) return true } return false }
new MutationObserver(l => { if (!rows && inLists(l)) { rows = true; later() } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] })
new MutationObserver(l => { rows ||= inLists(l); beyond(l) ? soon() : later() }).observe(document.body, { childList: true, subtree: true, characterData: true }); addEventListener('resize', soon); soon()
// The grip under output makes it taller or lower: by pointer, by arrow keys, and back with a double click or Enter.
const least = o => 16 + o.offsetHeight - o.clientHeight, most = () => Math.min(640, Math.floor(innerHeight * 0.6))
const size = (o, h) => { o.style.height = h === undefined ? '' : `${Math.max(least(o), Math.min(most(), h))}px`; o.style.maxHeight = h === undefined ? '' : '60dvh'; soon() }
const grip = e => e.target.closest?.('[data-echo-grip]'), output = g => g.parentElement.querySelector('[data-echo]')
let drag
document.addEventListener('pointerdown', e => { const g = grip(e); if (!g || e.button !== 0 || drag) return; g.setPointerCapture(e.pointerId); drag = { id: e.pointerId, o: output(g), off: e.clientY - output(g).offsetHeight } })
document.addEventListener('pointermove', e => { if (drag?.id === e.pointerId && e.buttons) size(drag.o, e.clientY - drag.off) })
document.addEventListener('lostpointercapture', e => { if (drag?.id === e.pointerId) drag = undefined })
document.addEventListener('dblclick', e => { const g = grip(e); if (g) size(output(g)) })
document.addEventListener('keydown', e => {
  const g = grip(e); if (!g) return
  const o = output(g), to = { ArrowUp: o.offsetHeight - 16, ArrowDown: o.offsetHeight + 16, Home: 0, End: most(), Enter: undefined }
  if (!(e.key in to)) return
  size(o, to[e.key]); e.preventDefault(); e.stopPropagation()
}, true)
// Running clocks: tenths for the first ten seconds, then whole ones.
let beat = 0
function clocks() {
  clearTimeout(beat); let next = 0
  for (const c of all('[data-since]')) {
    const ms = Math.max(0, Date.now() - c.dataset.since), all = Math.round(ms / 1000), h = Math.floor(all / 3600), m = Math.floor(all % 3600 / 60)
    const t = ms < 10000 ? `${Math.floor(ms / 100) / 10}`.replace(/^\d+$/, '$&.0') + 's' : all < 60 ? `${all}s` : h ? `${h}h${m ? ` ${m}m` : ''}${m || all % 60 ? ` ${all % 60}s` : ''}` : `${m}m ${all % 60}s`
    if (c.textContent !== t) c.textContent = t
    next = next === 100 || ms < 10000 ? 100 : 1000
  }
  if (next && !document.hidden) beat = setTimeout(clocks, next)
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) clocks() })
// An explanation opens while the pointer rests on what asks for it, and goes with the pointer.
let rest = 0, hovered = false
const why = e => e.target.closest?.('[data-hover-opens]'), layer = () => document.querySelector('[data-r=layer]')?.firstElementChild
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return
  const b = why(e); clearTimeout(rest)
  if (b) { if (!layer()) rest = setTimeout(() => { if (b.isConnected && !layer()) { hovered = true; b.click() } }, 300) }
  else if (hovered && !e.target.closest?.('[data-r=layer]')) rest = setTimeout(() => { hovered = false; document.querySelector('[data-hover-opens][aria-expanded=true]')?.click() }, 120)
})
// Shimmers and spinners move only while they can be seen.
const MOVING = '[class*="animate-spin"],.live-activity-focus,.live-activity-focus-counter', calm = matchMedia('(prefers-reduced-motion: reduce)'), inView = new Set()
const move = e => { const on = inView.has(e) && !document.hidden && !calm.matches; e.style.setProperty('--visible-animation-state', on ? 'running' : 'paused'); e.style.setProperty('--visible-animation-will-change', on ? 'transform' : 'auto') }
const sight = new IntersectionObserver(list => { for (const { target: e, isIntersecting: on } of list) { if (on) inView.add(e); else inView.delete(e); move(e) } }), known = new Set()
function moves() {
  for (const e of known) if (!e.isConnected) { known.delete(e); inView.delete(e); sight.unobserve(e) }
  const those = rows ? document.querySelectorAll(MOVING) : all(MOVING); rows = false
  for (const e of those) if (!known.has(e)) { known.add(e); sight.observe(e) } else if (!e.style.getPropertyValue('--visible-animation-state')) move(e)
}
const again = () => known.forEach(move); document.addEventListener('visibilitychange', again); calm.addEventListener('change', again)
// The light around the stop button and on the workspace runs for as long as an agent works. A drawn frame costs the same whatever moves in it,
// so these two move 20 times a second instead of 60 or 120, and on one clock, so that both move in the same frames.
const TICK = 50, LIGHTS = /^(blood-orbit|bc-workspace)$/
const calmLights = () => {
  for (const a of document.getAnimations()) {
    if (!LIGHTS.test(a.animationName)) continue
    const { duration, iterations } = a.effect.getTiming(); if (iterations !== Infinity) continue
    a.effect.updateTiming({ easing: `steps(${Math.round(duration / TICK)})` }); a.startTime = Math.round((a.startTime ?? document.timeline.currentTime) / TICK) * TICK
  }
}
// On a slow machine or line an agent's page is drawn before this file is here, and its lights have started already.
document.addEventListener('animationstart', e => { if (LIGHTS.test(e.animationName)) calmLights() }); calmLights()
// A card beside a row while the pointer rests on it, as T3's tooltip: the row carries it in a hidden box.
let onRow = null, card = null, wait = 0
const uncard = () => { clearTimeout(wait); card?.remove(); card = onRow = null }
const fillCard = t => { const v = card.querySelector('[data-slot=tooltip-viewport]'); if (v.innerHTML !== t.innerHTML) v.replaceChildren(...[...t.childNodes].map(n => n.cloneNode(true))) }
const showCard = row => {
  const t = row.isConnected && row.querySelector(':scope > [data-card-of]'); if (!t) return uncard()
  card = document.createElement('div'); card.className = 'pointer-events-none fixed z-[140]'
  card.innerHTML = '<div role="tooltip" data-slot="tooltip-popup" class="relative flex rounded-md text-popover-foreground text-xs dropdown-glass shadow-xl shadow-black/25 max-w-80 wrap-anywhere leading-snug text-left whitespace-normal"><div class="min-w-0 px-2 py-1 [unicode-bidi:plaintext]" data-slot="tooltip-viewport"></div></div>'
  fillCard(t); document.body.append(card)
  const r = row.getBoundingClientRect(), b = card.getBoundingClientRect(), up = r.top - 4 - b.height
  card.style.top = (up >= 5 ? up : r.bottom + 4) + 'px'; card.style.left = Math.min(Math.max(5, r.left + r.width / 2 - b.width / 2), innerWidth - 5 - b.width) + 'px'
}
document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const row = e.target.closest?.('[data-card]') ?? null; if (row === onRow) return; uncard(); onRow = row; if (row) wait = setTimeout(() => showCard(row), 200) })
document.addEventListener('focusin', e => { if (e.target.matches?.('[data-card]:focus-visible')) { uncard(); onRow = e.target; showCard(onRow) } })
document.addEventListener('focusout', e => { if (e.target === onRow) uncard() })
addEventListener('pointerdown', uncard, true); document.addEventListener('scroll', uncard, true)
addEventListener('keydown', e => { if (e.key === 'Escape') uncard() }, true)
// Selected answers and whole tables are copied as Markdown that reads the same, and as HTML for mail and documents.
let clip, copier, clipReady
const clips = () => clip ??= import('./clip.js').then(m => (clipReady = m))
document.addEventListener('selectstart', e => { const n = e.target; if ((n.nodeType === 1 ? n : n.parentElement)?.closest('.chat-markdown')) clips() })
document.addEventListener('copy', e => {
  const n = e.target.nodeType === 1 ? e.target : e.target.parentElement, s = getSelection()
  if (!clipReady || e.defaultPrevented || !s || s.isCollapsed || !n?.closest('.chat-markdown') || n.closest('input,textarea,[contenteditable]')) return
  const p = clipReady.picked(s); if (!p) return
  e.preventDefault(); e.clipboardData.setData('text/plain', p.text); e.clipboardData.setData('text/html', p.html)
})
// A page without a secure address has no clipboard of its own, only the one of a copy event.
const put = async made => {
  if (navigator.clipboard?.write && window.ClipboardItem) return navigator.clipboard.write([new ClipboardItem(Object.fromEntries(Object.keys(made.kinds).map(k => [k, made.all.then(v => new Blob([v[k]], { type: k }))])))])
  const v = await made.all, fill = e => { e.preventDefault(); e.stopImmediatePropagation(); for (const k in v) e.clipboardData.setData(k, v[k]) }
  addEventListener('copy', fill, { capture: true, once: true }); if (!document.execCommand('copy')) { removeEventListener('copy', fill, true); throw Error('No clipboard') }
}
const TABLE = {
  markdown: (m, t) => ({ 'text/plain': m.markdown(t) }), csv: (m, t) => ({ 'text/plain': m.csv(t) }),
  html: (m, t) => { const h = m.html(t); return { 'text/plain': h, 'text/html': '<meta charset="utf-8">' + h } },
  chat: (m, t) => { const p = m.chat(t); return { 'text/plain': p.text, 'text/html': p.html } },
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-act=menu-talk-table]'), row = e.target.closest?.('[data-act=talk-table]')
  if (b) { copier = b; clips(); window.bloodCode.event('talk-table-png', navigator.clipboard?.write && window.ClipboardItem ? '1' : ''); return }
  const from = row && copier?.isConnected && copier, t = from && from.closest('.chat-markdown-table-container')?.querySelector('table'); if (!t) return
  const kind = row.dataset.id, both = kind === 'html' || kind === 'chat'
  const going = kind === 'png' ? navigator.clipboard.write([new ClipboardItem({ 'image/png': clips().then(m => m.png(t)) })]) : put({ kinds: both ? { 'text/plain': 1, 'text/html': 1 } : { 'text/plain': 1 }, all: clips().then(m => TABLE[kind](m, t)) })
  going.then(() => ticked(from), why => console.error('[chat-markdown] action failed', { operation: 'copy-table', format: kind }, why))
}, true)
// A thread's chip is a link: with a modifier it opens its own tab, as any link does.
addEventListener('click', e => { if ((e.metaKey || e.ctrlKey || e.shiftKey) && e.target.closest?.('a[data-own-tab]')) e.stopImmediatePropagation() }, true)
