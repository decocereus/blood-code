// The card beside a conversation: how much of it fits, its right click, and moving its blocks. What it shows is in src/chat_card.blood.
import { extra, hello, brings } from './main.js'
const app = window.bloodCode, card = () => document.querySelector('[data-thread-details-card]')
// Lists that grow scroll inside the card. Counted, they would fold the rest away as soon as the reader asks for more.
const LISTS = '[data-card=Lineage],[data-card="Side chats"],[data-card=Automations],[data-thread-details-pr-list],[data-thread-details-issue-list],[data-thread-details-server-overflow],[data-thread-details-repository-overflow],[data-thread-details-task-list]'
const CARD_HOST = '[data-thread-details-card],[data-r=aside],[data-r=layer]'
// In a low window where the thread runs stays too, below the fold. Counted, it would push the rest out.
const KEPT = ['environment', 'workspace'], blockOf = b => b.dataset.threadDetailsBlockId
const kept = c => {
  const units = new Set(); let high = 0
  for (const b of c.querySelectorAll(KEPT.map(k => `[data-thread-details-block-id=${k}]`).join())) {
    const u = b.closest('[data-thread-details-unit]'); if (u && units.has(u)) continue
    if (u && ![...u.querySelectorAll('[data-thread-details-block-id]')].some(x => !KEPT.includes(blockOf(x)) && x.offsetHeight)) { units.add(u); high += u.offsetHeight } else high += b.offsetHeight
  }
  return high
}
let told = ''
const measure = () => {
  const c = card(), all = c?.querySelector('[data-card-key]'), body = c?.querySelector('[data-slot=scroll-area-viewport]>div')
  if (!all || !body) { if (seen) { sizes.unobserve(seen); seen = undefined } return }
  if (body !== seen) { if (seen) sizes.unobserve(seen); sizes.observe(seen = body) }
  let high = body.offsetHeight + c.offsetHeight - c.clientHeight; for (const l of c.querySelectorAll(LISTS)) high -= l.offsetHeight
  if (all.dataset.cardFit === 'compact') high = Math.max(0, high - kept(c))
  const room = Math.round(parseFloat(getComputedStyle(c).maxHeight)) || innerHeight, now = `${all.dataset.cardKey}\n${all.dataset.cardFit} ${high} ${room}`
  if (now !== told) { told = now; app.event('talk-card-fit', all.dataset.cardKey, `${all.dataset.cardFit} ${high} ${room}`) }
}
const touchesCard = records => {
  let was
  for (const m of records) {
    const el = m.target.nodeType === 1 ? m.target : m.target.parentElement
    if (m.type === 'childList' && brings(m, CARD_HOST)) return true
    if (!el || (el === was && m.type === 'childList')) continue
    was = el
    if (m.type === 'attributes') { if (el.closest?.('[data-thread-details-card]')) return true; continue }
    if (el.id === 'root' || el.closest?.(CARD_HOST)) return true
  }
  return false
}
let seen, resizeDue = 0; const sizes = new ResizeObserver(measure)
// Before the page is painted, so a card that is too high never shows; ignore mutations outside the card hosts.
new MutationObserver(records => { if (touchesCard(records)) measure() }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-card-key', 'data-card-fit'] })
addEventListener('resize', () => { resizeDue ||= requestAnimationFrame(() => { resizeDue = 0; measure() }) })
// Which limits are folded, in T3 Code's own place.
const SHUT = 't3code:thread-details:collapsed-limits:'
extra['card-shut'] = v => { const cut = v.indexOf('\n'); localStorage.setItem(SHUT + v.slice(0, cut), v.slice(cut + 1)) }
const shut = () => { for (const k of Object.keys(localStorage)) if (k.startsWith(SHUT)) app.event('talk-card-shut', k.slice(SHUT.length), localStorage.getItem(k)) }
shut(); hello.push(shut)
// Fields, links and marked text keep their own menus.
document.addEventListener('contextmenu', e => {
  const c = e.target.closest?.('[data-thread-details-card]'), s = getSelection(); if (!c || e.defaultPrevented || e.target.closest('input,textarea,[contenteditable],a[href]') || (s && !s.isCollapsed && (c.contains(s.anchorNode) || c.contains(s.focusNode)))) return
  e.preventDefault(); app.event('menus-at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(v => Math.round(v * 100)).join(' ')); app.event('menus-card')
})
// A block is moved by its grip, with the pointer or the keyboard. The others stay; a line shows where it lands.
let drag
const id = b => b.dataset.threadDetailsBlockId, name = b => b.querySelector(':scope>[data-card-grip]').ariaLabel.slice(5), mid = b => { const r = b.getBoundingClientRect(); return r.top + r.height / 2 }
const say = t => { const e = card()?.querySelector('[data-card-says]'); if (e) e.textContent = t }
const blocks = () => [...card()?.querySelectorAll('[data-thread-details-block-id]') ?? []].filter(b => b.getClientRects().length)
function lift(keys) {
  const { grip } = drag, b = drag.block = grip.closest('[data-thread-details-block-id]'), r = b.getBoundingClientRect(), g = drag.ghost = document.createElement('div')
  Object.assign(drag, { on: true, keys, over: b, start: mid(b), shift: 0 }); grip.dataset.dragging = 'true'; grip.ariaPressed = 'true'
  g.className = 'flex h-8 w-fit min-w-0 items-center justify-start gap-2.5 rounded-lg border border-border/65 bg-popover px-2.5 text-left text-[13px] font-medium text-foreground/80 shadow-md'; g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;z-index:100;pointer-events:none`
  g.append(grip.firstElementChild.cloneNode(true), name(b)); g.firstChild.classList.add('text-muted-foreground'); document.body.append(g); say(`Picked up ${name(b)}.`)
}
function show(next) {
  const view = card()?.querySelector('[data-slot=scroll-area-viewport]')?.getBoundingClientRect(), all = blocks(), b = drag.block = all.find(x => id(x) === id(drag.block)); if (!view || !b) return drop(false)
  const h = b.offsetHeight, at = Math.max(view.top + h / 2, Math.min(view.bottom - h / 2, next ? mid(next) : drag.start + drag.shift)), to = next ?? all.reduce((x, y) => Math.abs(mid(y) - at) < Math.abs(mid(x) - at) ? y : x)
  drag.ghost.style.top = `${at - h / 2}px`; if (id(to) === id(drag.over)) return
  drag.over = to; drag.line?.remove(); drag.line = undefined; if (to === b) return say(`${name(b)} is back in its place.`)
  const l = drag.line = document.createElement('div'); l.ariaHidden = 'true'; l.dataset.threadDetailsDropLine = ''; l.className = `pointer-events-none absolute inset-x-2 z-10 h-0.5 rounded-full bg-primary ${all.indexOf(b) < all.indexOf(to) ? '-bottom-px' : '-top-px'}`; to.prepend(l); say(`${name(b)} is over ${name(to)}.`)
}
function drop(keep) {
  const d = drag; drag = undefined; if (!d?.on) return; clearInterval(d.roll); d.ghost.remove(); d.line?.remove(); delete d.grip.dataset.dragging; d.grip.removeAttribute('aria-pressed')
  const moved = keep && id(d.over) !== id(d.block), [a, b] = [id(d.block), id(d.over)]; say(moved ? `Dropped ${name(d.block)} at ${name(d.over)}.` : `Put ${name(d.block)} back.`)
  if (moved) app.event('talk-card-move', a, b); if (d.keys) requestAnimationFrame(() => card()?.querySelector(`[data-card-grip=${a}]`)?.focus())
}
document.addEventListener('pointerdown', e => { const grip = e.target.closest?.('[data-card-grip]'); if (!grip || e.button || drag) return; e.preventDefault(); drag = { grip, id: e.pointerId, y: e.clientY, at: e.clientY } })
document.addEventListener('pointermove', e => {
  if (drag?.id !== e.pointerId) return; drag.at = e.clientY; if (!drag.on) { if (Math.abs(e.clientY - drag.y) < 4) return; lift(false); roll() }
  drag.shift = e.clientY - drag.y; show()
})
// Near its edges the card scrolls under the block.
const roll = () => { const v = card().querySelector('[data-slot=scroll-area-viewport]'); drag.roll = setInterval(() => { const r = v.getBoundingClientRect(), edge = r.height * .2, by = drag.at < r.top + edge ? -8 : drag.at > r.bottom - edge ? 8 : 0, was = v.scrollTop; if (!by) return; v.scrollTop += by; drag.start -= v.scrollTop - was; if (v.scrollTop !== was) show() }, 16) }
document.addEventListener('pointerup', e => { if (drag?.id === e.pointerId) drop(true) }); document.addEventListener('pointercancel', e => { if (drag?.id === e.pointerId) drop(false) })
addEventListener('keydown', e => {
  if (drag?.on && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return drop(false) }
  const grip = e.target.closest?.('[data-card-grip]'), go = e.code === 'Space' || e.key === 'Enter'; if (!grip) return
  if (!drag) { if (go) { e.preventDefault(); e.stopImmediatePropagation(); drag = { grip }; lift(true) } return }
  if (!drag.keys) return
  if (go || e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); return drop(true) }
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
  e.preventDefault(); e.stopImmediatePropagation(); const all = blocks(), at = all.findIndex(b => id(b) === id(drag.over)), to = at < 0 ? undefined : all[at + (e.key === 'ArrowUp' ? -1 : 1)]; if (!to) return
  to.scrollIntoView({ block: 'nearest' }); show(to)
}, true)
addEventListener('blur', () => { if (drag?.on) drop(false) })
