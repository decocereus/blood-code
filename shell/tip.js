// The small words that appear over a button after resting on it, as T3 Code's shared tooltip: `data-say` holds them.
const OPEN = 600, AGAIN = 400, GAP = 4, EDGE = 5
let on = null, box = null, timer = 0, gone = 0
// A screen reader reads the words as the button's description, not as loose text after the page. What describes it already stays.
const ID = 'bc-tip', plain = t => (t ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
const tie = (e, there) => {
  const had = (e.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(x => x && x !== ID)
  if (there && plain(e.getAttribute('aria-label') ?? e.textContent) !== plain(e.dataset.say)) had.push(ID)
  if (had.length) e.setAttribute('aria-describedby', had.join(' ')); else e.removeAttribute('aria-describedby')
}
const hide = () => { clearTimeout(timer); if (box) { box.remove(); box = null; tie(on, false); gone = performance.now() } on = null }
const show = e => {
  clearTimeout(timer); if (box && on !== e) tie(on, false); box?.remove(); const text = e.isConnected && e.dataset.say; if (!text) return hide()
  on = e; box = document.createElement('div'); box.className = 'pointer-events-none fixed z-[140]'; box.dataset.tipFor = ''; box.setAttribute('aria-hidden', 'true')
  box.innerHTML = `<div id="${ID}" role="tooltip" data-slot="tooltip-popup" class="relative flex rounded-md text-popover-foreground text-xs border bg-popover not-dark:bg-clip-padding shadow-md/5 max-w-80 wrap-anywhere whitespace-normal leading-snug"><div class="min-w-0 px-2 py-1 [unicode-bidi:plaintext]"></div></div>`
  box.querySelector('[class*=px-2]').textContent = text; box.firstElementChild.style.whiteSpace = 'pre-line'; document.body.append(box); tie(e, true)
  const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(), top = r.top - GAP - b.height
  box.style.top = (top >= EDGE ? top : r.bottom + GAP) + 'px'; box.style.left = Math.min(Math.max(EDGE, r.left + r.width / 2 - b.width / 2), innerWidth - EDGE - b.width) + 'px'
}
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return; const t = e.target.closest?.('[data-say]'); if (t === on) return
  const quick = box || performance.now() - gone < AGAIN; hide(); if (!t) return; on = t
  // Only a button says what it does; a card around it keeps still while the pointer is on one of its buttons.
  if (quick) show(t); else timer = setTimeout(() => show(t), OPEN)
}, true)
document.addEventListener('pointerout', e => { if (e.relatedTarget === null) hide() }, true)
document.addEventListener('focusin', e => { const t = e.target.closest?.('[data-say]'); if (t === e.target && t.matches(':focus-visible')) show(t) })
document.addEventListener('focusout', e => { if (on === e.target) hide() })
addEventListener('pointerdown', hide, true)
addEventListener('keydown', e => { if (e.key === 'Escape') hide() }, true)
// Words that were cut off also show at a press.
document.addEventListener('click', e => { const t = e.target.closest?.('[data-act=comp-more]'); if (t) show(t) })
document.addEventListener('scroll', e => { if (box && e.target.contains?.(on)) hide() }, true)
new MutationObserver(() => { if (on && !on.isConnected) hide(); else if (box && on.dataset.say !== box.textContent) show(on) }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-say'] })
