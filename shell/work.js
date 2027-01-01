// What pull requests and issues need from the browser. Decisions are in src/work*.blood.
import { extra, hello, beyond, aside } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), all = (s, e = document) => [...e.querySelectorAll(s)]
const at = e => { const r = e.getBoundingClientRect(); app.event('at', '', [Math.round(r.x), Math.round(r.y), Math.ceil(r.right) - Math.round(r.x), Math.round(r.height), innerWidth, innerHeight].join(' ')) }
const menus = () => all('[data-r=layer] [data-work-menu]'), rows = m => all('[role^=menuitem]:not([data-disabled])', m).filter(e => e.closest('[data-work-menu]') === m)
const light = (m, e) => { for (const o of all('[data-highlighted]', m)) if (o !== e) o.removeAttribute('data-highlighted'); e?.setAttribute('data-highlighted', '') }
const later = {}, waits = {}
// The last button that was pressed, and the one that waits for its second press.
let pressedAct = '', sureOf = ''
window.addEventListener('click', e => { pressedAct = e.target.closest?.('[data-act]')?.dataset.act ?? '' }, true)
// A new repository opens in this computer's own browser with a modifier or the middle button.
for (const k of ['click', 'auxclick']) addEventListener(k, e => {
  const b = e.target.closest?.('[data-act=work-git-host-visit]'); if (!b || !(k === 'click' ? e.metaKey || e.ctrlKey || e.shiftKey || e.altKey : e.button === 1)) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('work-git-host-visit', b.dataset.id, 'out')
}, true)
let toastEnd
const levels = [], bars = c => {
  const w = c.clientWidth, h = c.clientHeight, k = devicePixelRatio || 1, g = c.getContext('2d'), pill = c.dataset.workLevel === 'pill', still = matchMedia('(prefers-reduced-motion: reduce)').matches, lift = v => Math.min(1, Math.max(0, v ?? 0)) ** .75, last = lift(levels.at(-1)), wide = k < 2 ? 2 : 2.15
  c.width = Math.round(w * k); c.height = Math.round(h * k); g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = getComputedStyle(c).color
  const n = pill ? 2 * Math.floor(w / 8) + 1 : Math.max(1, Math.floor((w + 3) / 5))
  for (let i = 0; i < n; i++) {
    const v = still ? .4 : lift(levels[levels.length - n + i]), at = n > 1 ? i / (n - 1) : 1, high = !pill ? Math.max(2, v * h) : still ? 7 : 2 + (h - 3) * v * (.33 + .67 * Math.sqrt(Math.max(0, 1 - Math.abs(2 * at - 1))))
    g.globalAlpha = pill ? .28 + .72 * (still ? last : v) : (still ? .3 + last * .6 : .4 + v * .6) * Math.min(1, at / .28, (1 - at) / .06)
    g.beginPath(); g.roundRect(pill ? Math.round(at * (w - wide) * k) / k : i * 5, (h - high) / 2, pill ? wide : 2, high, pill ? wide / 2 : 1); g.fill()
  }
}
// The microphone moves the bars it finds; the newest one is the level now.
const hears = new MutationObserver(l => { const b = l.at(-1).target.parentElement?.lastElementChild; if (!b) return; levels.push((b.style.opacity - .3) / .55); if (levels.length > 400) levels.shift(); all('[data-work-level]').forEach(bars) }), heard = new WeakSet()
const listen = () => { const c = find('[data-work-level]'); if (!c) { levels.length = 0; return } const m = find('[data-mic-level]'); if (m && !heard.has(m)) { heard.add(m); hears.observe(m, { attributes: true, attributeFilter: ['style'], subtree: true }) } if (!heard.has(c)) { heard.add(c); bars(c) } }
// The note at the end of a line that was cut short does not look like code.
const cutNotes = () => {
  const list = all('[data-cut-lines]'); if (!list.length || !window.Highlight) return; const h = new Highlight()
  for (const e of list) { if (!e.shadowRoot) continue; const w = document.createTreeWalker(e.shadowRoot, NodeFilter.SHOW_TEXT); for (let n; n = w.nextNode();) { const at = n.data.match(/ …\[[\d,]+ more characters\]$/)?.index; if (at === undefined) continue; const r = new Range(); r.setStart(n, at + 1); r.setEnd(n, n.data.length); h.add(r) } }
  CSS.highlights.set('t3-cut-line-note', h)
}
let soon, over
Object.assign(extra, {
  // Choices stay where T3 Code keeps them, so both frontends open the same list.
  workKeep: v => { const { key, value } = JSON.parse(v); localStorage.setItem(key, JSON.stringify(value)) },
  workValue: v => { const { input, value } = JSON.parse(v), e = find(`[data-input="${input}"]`); if (!e) return; if (e.pen) { e.pen.set(value); e.pen.tell(); return e.pen.end() } if ('value' in e) e.value = value; else e.textContent = value; e.dispatchEvent(new Event('input', { bubbles: true })); e.focus({ preventScroll: true }); if (!('value' in e)) getSelection()?.collapse(e, e.childNodes.length) },
  // Puts words and chips after what is in the composer already. Words and chips that are there stay as they are.
  workCarry: v => {
    const { words, chips, raws } = JSON.parse(v), p = extra.pen?.(); if (!p) return; let t = p.said(); const had = `\n\n${t.replace(/!?\[[^\]\n]*\]\([^)\s]*\)/g, '').replace(/[ \t]+$/gm, '').trim()}\n\n`
    if (words && !had.includes(`\n\n${words.trim()}\n\n`)) { t = t.trimEnd(); t += (t ? '\n\n' : '') + words.trim() }
    chips.forEach((c, i) => { if (t.includes(raws[i])) return; p.known(c); t += (t && !/\s$/.test(t) ? ' ' : '') + raws[i] + ' ' })
    p.set(t); p.tell(); p.end()
  },
  // Spoken words go where the caret is, with a space where two words would touch; then what waited for them happens.
  workHeard: v => {
    const { input, text, then, id } = JSON.parse(v), e = find(`[data-input="${input}"]`); if (!e) return
    e.readOnly = false; const from = e.selectionStart, to = e.selectionEnd, head = e.value.slice(0, from), tail = e.value.slice(to), put = (head && !/\s$/.test(head) ? ' ' : '') + text + (tail && !/^\s/.test(tail) ? ' ' : '')
    e.value = head + put + tail; e.focus({ preventScroll: true }); e.setSelectionRange(from + put.length, from + put.length); e.dispatchEvent(new Event('input', { bubbles: true })); if (then) app.event(then, id)
  },
  // The list of changes was drawn: its rows are measured once the page has them.
  workDrawn: () => queueMicrotask(() => { extra['panel-drawn']?.('work-diff'); extra['panel-drawn']?.('work-files'); cutNotes() }),
  workSoon: name => { clearTimeout(soon); soon = setTimeout(() => app.event(name), 250) },
  // Arrow keys move through the menu in front, right and left go in and out of the one beside it.
  workKey: k => {
    const m = menus().at(-1); if (!m) { if (k === 'Enter') find('[data-r=layer] form')?.requestSubmit(); return }
    const list = rows(m), i = list.findIndex(e => e.hasAttribute('data-highlighted'))
    if (k === 'Enter') { list[i]?.click(); return }
    if (!list.length || !/Arrow(Up|Down)/.test(k)) return
    const e = list[(i + (k === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + list.length) % list.length]; light(m, e); e.scrollIntoView({ block: 'nearest' })
  },
  workCaret: q => requestAnimationFrame(() => find(q)?.focus()),
  workBack: q => requestAnimationFrame(() => { if (document.activeElement === document.body) find(q)?.focus({ preventScroll: true }) }),
  workFocus: q => requestAnimationFrame(() => { const e = find(q); e?.focus({ preventScroll: true }); e?.select?.() }),
  workCopy: async v => { try { await navigator.clipboard.writeText(v) } catch { app.event('work-copy-bad', '', v) } },
  // Says something once the time after its name is over; a second call starts the wait again.
  workLater: v => { const [name, ms] = v.split(' '); if (name === 'work-unsure') sureOf = pressedAct; clearTimeout(later[name]); waits[name] = +ms; if (+ms) later[name] = setTimeout(() => { if (name === 'work-unsure') sureOf = ''; app.event(name) }, +ms) },
  workLeap: y => requestAnimationFrame(() => { const e = find('[data-watch=work-diff]'); if (e) e.scrollTop = +y }),
  // Words over the page come in from the right and leave the same way, or are dragged off.
  workToast: html => {
    let e = find('#work-toast'); const old = e?.querySelector('[data-work-toast]:not([data-ending-style])')
    if (!html) { if (old) { old.setAttribute('data-ending-style', ''); toastEnd = setTimeout(() => { e.innerHTML = '' }, 500) } return }
    if (!e) { e = document.createElement('div'); e.id = 'work-toast'; e.className = 'contents'; document.body.append(e) }
    clearTimeout(toastEnd); e.innerHTML = html
    if (!old) { const box = e.querySelector('[data-work-toast]'); box.setAttribute('data-starting-style', ''); requestAnimationFrame(() => requestAnimationFrame(() => box.removeAttribute('data-starting-style'))) }
  },
  workOpen: url => window.open(url, '_blank', 'noopener'),
  workPeek: v => { const { id, html } = JSON.parse(v); if (peekFor?.isConnected && peekId(peekFor) === id) html ? peekShow(html) : peekHide() },
  // The changes of a pull request are too big for the socket, so T3 Code reads them over HTTP.
  workDiff: async v => {
    const { key, seat, body } = JSON.parse(v)
    try { const { api, apiAt } = await import('./link.js'), r = await (seat ? (p, o) => apiAt(seat, p, o) : api)('/api/pull-requests/diff', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw Error(`The server answered ${r.status}.`); app.event('work-diff', key, await r.text()) } catch (e) { app.event('work-diff-bad', key, e.message) }
  },
})
document.addEventListener('mouseover', e => {
  const row = e.target.closest?.('[data-r=layer] [data-work-menu] [role^=menuitem]'), m = row?.closest('[data-work-menu]')
  if (row && !row.hasAttribute('data-highlighted')) { light(m, row); if (sureOf && row.dataset.act !== sureOf) unsure(); clearTimeout(over); if (m === menus()[0] && (row.dataset.workOver || menus().length > 1)) over = setTimeout(() => { at(row); app.event('work-over', row.dataset.workOver ?? '') }, 100) }
  const want = e.target.closest?.('[data-work-intent]'); if (want && want !== wanted) { wanted = want; clearTimeout(soonest); soonest = setTimeout(() => app.event('work-intent', want.dataset.workIntent), 120) } else if (!want) { wanted = null; clearTimeout(soonest) }
}, true)
let wanted, soonest
// Escape shuts the menu beside a menu first, then the menu.
window.addEventListener('keydown', e => { if (e.key === 'Escape' && menus().length > 1) { e.preventDefault(); e.stopImmediatePropagation(); app.event('work-over', '') } }, true)
document.addEventListener('keydown', e => {
  if (e.key === 'Shift' && !e.repeat && !writes(e.target)) return held(true)
  if (!/^Arrow(Left|Right)$/.test(e.key) || e.target.value) return; const list = menus(); if (!list.length) return
  if (e.key === 'ArrowRight' && list.length === 1) { const row = find('[data-work-menu] [data-highlighted][data-work-over]'); if (row) { e.preventDefault(); at(row); app.event('work-over', row.dataset.workOver); requestAnimationFrame(() => { const m = menus()[1]; if (m) light(m, rows(m)[0]) }) } }
  if (e.key === 'ArrowLeft' && list.length > 1) { e.preventDefault(); app.event('work-over', '') }
}, true)
// A drag from a row's Close button takes the rows it passes; leaving the list or Escape lets go of them.
document.addEventListener('pointerdown', e => {
  const b = e.target.closest?.('[data-act=work-quick-close]'); if (!b || b.disabled || e.button || !e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return
  const own = b.closest('[data-pull-request-key]'), from = own.dataset.pullRequestKey, r = own.getBoundingClientRect(), list = b.closest('[data-r=work-list]') ?? document, stop = new AbortController(), on = (n, f) => addEventListener(n, f, { capture: true, signal: stop.signal })
  let dragged = false, last = ''
  const to = k => { if (k !== last) app.event('work-sweep', from, last = k) }
  on('pointermove', m => {
    if (!dragged && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 6) return
    dragged = true; if (m.clientX < r.left || m.clientX > r.right) return to('')
    let key = from; for (const row of all('[data-pull-request-key]', list)) { if (row.getBoundingClientRect().top > m.clientY) break; key = row.dataset.pullRequestKey }
    to(key)
  })
  on('keydown', k => { if (k.key === 'Escape' && dragged) { k.preventDefault(); k.stopPropagation(); to(''); stop.abort() } })
  on('pointercancel', () => { to(''); stop.abort() })
  on('pointerup', () => { stop.abort(); if (!dragged) return; app.event('work-sweep-go'); const no = c => { c.preventDefault(); c.stopPropagation() }; addEventListener('click', no, { capture: true, once: true }); setTimeout(() => removeEventListener('click', no, true)) })
}, true)
// Shift shows what a row can do at once, but not while someone types; a pointer that comes without Shift says it was let go of.
const writes = e => !!e.closest?.('input,textarea,select,[contenteditable=true],[contenteditable=""]'); let shifted = false
const held = on => { if (on !== shifted) { shifted = on; app.event('work-shift', '', on ? '1' : '') } }
addEventListener('keyup', e => { if (e.key === 'Shift') held(false) }, true); addEventListener('blur', () => held(false)); addEventListener('paste', () => held(false), true)
addEventListener('focusin', e => { if (writes(e.target)) held(false) }); for (const n of ['pointermove', 'pointerdown']) addEventListener(n, e => { if (shifted && !e.shiftKey) held(false) }, true)
// A list says when its search scrolled away, so the bar on top can hold a small one.
const marks = new IntersectionObserver(l => { for (const m of l) if (m.target.isConnected) app.event('work-marker', m.target.dataset.workMarker, m.isIntersecting ? '1' : '') }), marked = new WeakSet(), mark = () => { const m = find('[data-work-marker]'); if (m && !marked.has(m)) { marked.add(m); marks.observe(m) } }
document.addEventListener('focusout', e => { if (e.target.dataset?.input === 'work-search' && e.target.closest('header')) app.event('work-find-shut') })
// In a dialog, or under one, a key is the dialog's. The sidebar of a narrow window keeps its role while it is away.
const under = e => e.target.closest?.('[role=dialog],[role=alertdialog]') || [...document.querySelectorAll('[role=dialog][aria-modal=true],[role=alertdialog]')].some(d => d.dataset.state !== 'collapsed' && d.getClientRects().length)
document.addEventListener('keydown', e => {
  const f = e.target.dataset?.input, on = app.place('work-list'); if (!on || e.defaultPrevented || app.place('layer')?.firstElementChild) return
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f' && !under(e)) { const i = find('[data-workspace-area] [data-input$=search]'); e.preventDefault(); if (i) { i.focus(); i.select() } else app.event('work-find-open') }
  if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
  if (/^work-.*search$/.test(f) && e.target.value) { e.preventDefault(); return app.event(f + '-clear') }
  if (under(e)) return
  if (!e.target.closest('input,textarea,[contenteditable]') || /search$/.test(f)) { e.preventDefault(); app.event('work-escape'); setTimeout(() => { if (!app.place('work-list')?.firstElementChild && document.activeElement === document.body) app.place('draft', 'data-input')?.focus({ preventScroll: true }) }, 60) }
})
// What rests under the pointer says more about itself: after 600 ms, or at once while another one is open or has just closed.
const ours = '[data-r^=work],[data-work-area],[data-r=layer] [data-work-menu],[data-r=layer] [data-slot=popover-popup]'
const named = /^(Linked from|Link to thread|Unlink from thread|Check(ing)? out|Preparing|Resolve conflicts|Auto-merge|Confirm|Ready for review|Enabling|Merg(e|ing)|Squash and|Rebase and|Approv|Finish review|You approved|Diff options|(Show|Hide) |(Enable|Disable) diff|(Expand|Collapse) all|Add to chat|Matched|Request a review|Edit labels)/
const PEEKS = '[data-work-peek],[data-work-tip],[aria-label],[title],.chat-markdown a[href]'
let peek, peekFor, peekDue, peekEnd, peekShut = 0, pressed
const peekId = e => { if (e.dataset.workPeek) return e.dataset.workPeek; const link = extra.linkPeek?.(e); if (link) return link; if (e.dataset.workTip) return 'say ' + e.dataset.workTip; if (!e.closest(ours)) return ''; if (e.title) { e.dataset.workTip = e.title; e.removeAttribute('title'); return peekId(e) } const l = e.getAttribute('aria-label') ?? '', t = (e.getAttribute('role') === 'img' || (e.localName === 'button' && named.test(l)) ? l : ''); return t && 'say ' + t }
const peekOf = t => { let e = t.closest?.(PEEKS); while (e && !peekId(e)) e = e.parentElement?.closest(PEEKS); return e }
const peekHide = () => { clearTimeout(peekDue); clearTimeout(peekEnd); peekFor = undefined; if (!peek) return; const p = peek; peek = undefined; peekShut = performance.now(); p.firstElementChild?.setAttribute('data-ending-style', ''); p.style.pointerEvents = 'none'; setTimeout(() => p.remove(), 150) }
const peekShow = html => {
  const e = peekFor, a = e.getBoundingClientRect(), fresh = !peek, side = e.dataset.workSide ?? 'top', pad = 5
  if (fresh) { peek = document.createElement('div'); peek.className = 'pointer-events-none fixed z-[140]'; document.body.append(peek) }
  peek.style.cssText = `left:0;top:0;width:max-content;max-width:${innerWidth - 2 * pad}px;--available-width:${innerWidth - 2 * pad}px;--available-height:${side === 'right' ? innerHeight - 2 * pad : side.startsWith('bottom') ? innerHeight - a.bottom - 4 - pad : a.top - 4 - pad}px`; peek.innerHTML = html
  const box = peek.firstElementChild, w = box.offsetWidth, h = box.offsetHeight
  let x = a.left + (a.width - w) / 2, y
  if (side === 'left') { x = a.left - (+e.dataset.workGap || 4) - w; y = a.top + (a.height - h) / 2 }
  else if (side === 'right') { x = a.right; y = a.top + h > innerHeight - pad ? a.bottom - h : a.top }
  else {
    if (side.endsWith('-start')) x = a.left + w > innerWidth - pad ? a.right - w : a.left
    const up = a.top - 4 - h, down = a.bottom + 4; y = side.startsWith('bottom') ? (down + h > innerHeight - pad && up >= pad ? up : down) : up < pad && innerHeight - down > a.top ? down : up
  }
  peek.style.left = Math.max(pad, Math.min(x, innerWidth - pad - w)) + 'px'; peek.style.top = Math.max(pad, Math.min(y, innerHeight - pad - h)) + 'px'
  if (fresh) { box.setAttribute('data-starting-style', ''); requestAnimationFrame(() => requestAnimationFrame(() => box.removeAttribute('data-starting-style'))) }
}
extra['peek-open'] = s => { const e = find(s); if (e) { pressed = undefined; clearTimeout(peekDue); peekAsk(e) } }
const peekAsk = e => { peekFor = e; app.event('work-peek', peekId(e)) }
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return
  if (peek?.contains(e.target)) return clearTimeout(peekEnd)
  // What was just pressed says nothing until the pointer has left it.
  if (pressed && e.clientX >= pressed.left && e.clientX <= pressed.right && e.clientY >= pressed.top && e.clientY <= pressed.bottom) return; pressed = undefined
  const t = peekOf(e.target); if (t && t === peekFor) return clearTimeout(peekEnd)
  clearTimeout(peekDue)
  if (peek) { clearTimeout(peekEnd); if (!t) peekEnd = setTimeout(peekHide, 100); else { peekHide(); peekAsk(t) } return }
  peekFor = undefined; if (!t || t.matches('[data-popup-open]')) return
  if (performance.now() - peekShut < 400) peekAsk(t); else peekDue = setTimeout(() => t.isConnected && peekAsk(t), +t.dataset.workWait || (peekId(t).startsWith('link ') ? 350 : 600))
}, true)
document.addEventListener('pointerleave', () => peekHide())
document.addEventListener('focusin', e => { if (!e.target.matches?.(':focus-visible') || peek?.contains(e.target)) return; const t = peekOf(e.target); if (t === e.target) { peekHide(); peekAsk(t) } })
document.addEventListener('focusout', e => { if (peekFor === e.target && !peek?.contains(e.relatedTarget)) peekHide() })
document.addEventListener('pointerdown', e => { if (!peek?.contains(e.target)) { pressed = peekOf(e.target)?.getBoundingClientRect(); peekHide() } }, true)
document.addEventListener('scroll', e => { if (peek && !peek.contains(e.target)) peekHide() }, true)
document.addEventListener('keydown', e => { if (e.key === 'Escape') peekHide() }, true)
document.addEventListener('click', e => {
  // A link with a key held opens where it points to; otherwise it opens here.
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { const a = e.target.closest?.('a[href]:is([data-act^=work-tie],[data-act^=work-i-],[data-act=work-open-url])'); if (a) { e.stopImmediatePropagation(); if (e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); extra.workOpen(a.href) } } }
  if (peek?.contains(e.target)) setTimeout(peekHide)
}, true)
// Words over the page wait while the pointer is on them, and go when dragged to the right or up.
// A real move over it, not words that appear under a resting pointer.
document.addEventListener('pointermove', e => { if (later['work-unsaid'] && e.target.closest?.('[data-work-toast]')) { clearTimeout(later['work-unsaid']); later['work-unsaid'] = 0 } })
document.addEventListener('pointerout', e => { const t = e.target.closest?.('[data-work-toast]'); if (t && !t.contains(e.relatedTarget) && waits['work-unsaid'] && later['work-unsaid'] === 0) { clearTimeout(later['work-unsaid']); later['work-unsaid'] = setTimeout(() => app.event('work-unsaid'), waits['work-unsaid']) } })
document.addEventListener('pointerdown', e => {
  const t = e.target.closest?.('[data-work-toast]'); if (!t || e.button || e.target.closest('button,.select-text')) return
  const stop = new AbortController(), on = (n, f) => addEventListener(n, f, { signal: stop.signal }); let x = 0, y = 0
  on('pointermove', m => { x = Math.max(0, m.clientX - e.clientX); y = Math.min(0, m.clientY - e.clientY); if (x > -y) y = 0; else x = 0; t.style.transition = 'none'; t.style.setProperty('--toast-swipe-movement-x', x + 'px'); t.style.setProperty('--toast-swipe-movement-y', y + 'px') })
  const end = () => { stop.abort(); t.style.transition = ''; if (x > 40 || y < -40) { t.setAttribute('data-swipe-direction', x ? 'right' : 'up'); app.event('work-unsaid') } else { t.style.setProperty('--toast-swipe-movement-x', '0px'); t.style.setProperty('--toast-swipe-movement-y', '0px') } }
  on('pointerup', end); on('pointercancel', end)
})
// Some small windows open when the pointer rests on what they belong to, and close when it leaves both.
let hoverDue, hoverOff, hovered = false
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return; const on = e.target.closest?.('[data-work-hover]'), inside = hovered && e.target.closest?.('[data-r=layer]')
  if (on || inside) { clearTimeout(hoverOff); hoverOff = 0; if (on && !hovered && !app.place('layer')?.firstElementChild) { clearTimeout(hoverDue); hoverDue = setTimeout(() => { if (!on.isConnected) return; hovered = true; at(on); app.event(on.dataset.act, on.dataset.id ?? '') }, 300) } return }
  clearTimeout(hoverDue); if (hovered && !hoverOff) hoverOff = setTimeout(() => { hoverOff = 0; if (hovered) { hovered = false; app.event('layer-close') } }, 100)
}, true)
document.addEventListener('pointerdown', e => { clearTimeout(hoverDue); if (hovered && e.target.closest?.('[data-work-hover]')) { hovered = false } }, true)
const clips = () => { for (const e of all('[data-work-clip]')) { const more = e.nextElementSibling; if (more?.dataset.workMore != null) more.hidden = e.firstElementChild.offsetHeight <= 240 } }
// Long words of a comment are cut: their height decides, and they open when something in them gets the keyboard.
const talls = new ResizeObserver(l => { for (const { target: e, contentRect: r } of l) { if (!e.isConnected) continue; const on = r.height > 240 ? '1' : ''; if (on !== (e.dataset.tall ?? '')) app.event('work-tall', e.dataset.workTall, on) } }), tallSeen = new WeakSet()
const lengths = () => { for (const e of all('[data-work-tall]')) if (!tallSeen.has(e)) { tallSeen.add(e); talls.observe(e) } }
document.addEventListener('focusin', e => { const w = e.target.closest?.('[data-work-tall]'); if (w && w.parentElement.classList.contains('overflow-hidden')) app.event('work-full', w.dataset.workTall) })
document.addEventListener('click', e => { const b = e.target.closest?.('[data-act=work-flip][aria-controls][aria-expanded=true]'); if (b) document.getElementById(b.getAttribute('aria-controls'))?.scrollIntoView({ block: 'nearest' }) }, true)
// A name that does not fit loses its middle: the part before is cut after its last whole letter and the end follows it.
const mids = new WeakMap(), fit = list => {
  const heads = list.filter(e => e.isConnected && e.firstChild); for (const e of heads) if (e.hasAttribute('data-overflow')) e.removeAttribute('data-overflow')
  const over = heads.map(e => e.scrollWidth > e.clientWidth); heads.forEach((e, i) => e.toggleAttribute('data-overflow', over[i]))
  heads.forEach((e, i) => { let left = 0; if (over[i]) { const r = document.createRange(), t = e.firstChild, b = e.getBoundingClientRect(), k = b.width / e.clientWidth, to = n => { r.setStart(t, 0); r.setEnd(t, n); return r.getBoundingClientRect().right - b.left }; let a = 0, z = t.length; while (z - a > 1) { const m = a + z >> 1; if (to(m) <= b.width) a = m; else z = m } if (k > 0) left = Math.max(0, b.width - to(a)) / k }
    e.style.clipPath = left ? `inset(-0.25em ${left}px -0.25em 0)` : ''; e.nextElementSibling.style.translate = left ? `-${left}px 0` : '' })
}, midSizes = new ResizeObserver(l => { fit(l.map(x => x.target)); for (const { target: e } of l) mids.set(e, mid(e)) })
const mid = e => e.textContent + e.hasAttribute('data-overflow') + e.style.clipPath, middles = () => { const l = [...document.querySelectorAll('[data-work-mid]')].filter(e => mids.get(e) !== mid(e)); if (l.length) fit(l); for (const e of l) { if (!mids.has(e)) midSizes.observe(e); mids.set(e, mid(e)) } }
document.addEventListener('copy', e => { const s = getSelection(), a = s.rangeCount && s.getRangeAt(0).commonAncestorContainer, p = (a.nodeType === 3 ? a.parentElement : a)?.closest?.(':has(>[data-work-mid])'); if (p && s.toString()) { e.clipboardData.setData('text/plain', s.getRangeAt(0).toString()); e.preventDefault() } })
// A menu stays at the button it hangs at when that moves or grows, and so does the one beside it at its row.
const spots = {}, stays = () => { if (!find('[data-work-menu]')) { spots.main = spots.sub = null; return } for (const [k, q] of [['main', '[data-act^="menu-work-"][aria-expanded="true"]'], ['sub', '[data-work-over][aria-expanded="true"]']]) { const b = find(q); if (!b) { spots[k] = null; continue } const r = (b.closest('[data-work-anchor]') ?? b).getBoundingClientRect(), id = b.dataset.act + b.dataset.id, w = Math.round(r.width), at = [k === 'main' && /right:/.test(menus()[0]?.style.cssText) ? Math.round(r.right) - w : Math.round(r.x), Math.round(r.y), w, Math.round(r.height)].join(' '), was = spots[k]; spots[k] = [id, at]; if (was?.[0] === id && was[1] !== at) app.event('work-spot', k, at) } }
// The panel leaves the list beside it some room: how wide both are together decides how wide it may be.
let rowOn, rowWas; const rowSize = new ResizeObserver(l => { const w = Math.floor(l.at(-1).contentRect.width), n = `${w} ${innerWidth}`; if (w && n !== rowWas) app.event('work-row', '', rowWas = n) }), rowed = () => { const r = app.place('work-side')?.parentElement; if (r && r !== rowOn) { rowSize.disconnect(); rowSize.observe(rowOn = r) } }
// In a list that is searched the first row is the one Enter takes.
const first = () => { const m = find('[data-work-first]'); if (m && !m.querySelector('[data-highlighted]')) light(m, rows(m)[0]) }
const WORK_ANY = '[data-work-focus],[data-work-rest],[data-work-mid],[data-work-clip],[data-work-tall],[data-work-level],[data-work-menu],[data-work-first]'
let workDue = 0, workAdded = []
const flushWork = () => {
  workDue = 0; const added = workAdded; workAdded = []
  if (!app.region('work-side') && !aside(WORK_ANY)) return
  mark(); first(); middles(); stays(); rowed(); lived(); clips(); lengths(); listen()
  const more = find('[data-work-rest]'); if (more) { rest.unobserve(more); rest.observe(more) }
  // A field that asks for it gets the caret when it appears.
  for (const n of added) {
    if (!n.isConnected) continue
    const f = n.matches('[data-work-focus]') ? n : n.querySelector('[data-work-focus]')
    if (f) { f.focus({ preventScroll: !!f.closest('[data-r=layer]') }); if (f.value) f.closest('[data-r=layer]') ? f.select() : f.setSelectionRange?.(...(f.tagName === 'TEXTAREA' ? [0, 0] : [f.value.length, f.value.length])) }
  }
}
new MutationObserver(list => {
  if (!beyond(list)) return
  for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) workAdded.push(n)
  workDue ||= requestAnimationFrame(flushWork)
}).observe(document.body, { childList: true, subtree: true })
// Scrolled down, the head of a pull request gives its room to what is read.
document.addEventListener('scroll', e => { const w = e.target; if (!w.dataset?.workScroll) return; const was = !!w.workDown, top = w.scrollTop
  // A folded head opens only at the top: until then nothing has to be measured.
  if (was && top >= 4) return
  const fold = find('[data-work-fold]')?.scrollHeight ?? 0, on = was ? !fold : fold > 0 && top > fold + 32
  if (on === was) return; w.workDown = on; app.event('work-scrolled', '', on ? '1' : ''); if (on) { const back = top - fold + (find('[data-work-thin]')?.scrollHeight ?? 0); requestAnimationFrame(() => { w.scrollTop = Math.max(0, back) }) } }, true)
// An action that waits for its second click gives up when the pointer goes elsewhere.
// So it does on Escape, when the window or the button loses the keyboard, and when the pointer goes to another line of its menu.
const unsure = () => { if (!sureOf) return false; clearTimeout(later['work-unsure']); sureOf = ''; app.event('work-unsure'); return true }, actOf = e => e?.closest?.('[data-act]')?.dataset.act
document.addEventListener('pointerdown', e => { if (sureOf && actOf(e.target) !== sureOf) unsure() }, true)
document.addEventListener('focusout', e => { if (sureOf && actOf(e.target) === sureOf && e.relatedTarget && actOf(e.relatedTarget) !== sureOf) unsure() })
window.addEventListener('blur', unsure)
window.addEventListener('keydown', e => { if (e.key === 'Escape' && sureOf && later['work-unsure']) { e.preventDefault(); e.stopImmediatePropagation(); unsure() } }, true)
document.addEventListener('pointerdown', e => {
  const grip = e.target.closest?.('[data-work-grip]'); if (!grip) return
  e.preventDefault(); const tree = grip.dataset.workGrip === 'tree', box = grip.parentElement, from = e.clientX, wide = box.offsetWidth; let now = wide
  const most = () => tree ? +grip.ariaValueMax : Math.max(360, Math.min(Math.floor(innerWidth * .7), box.parentElement.closest(':has(>[data-r=work-side])').clientWidth - 360))
  const move = m => { now = Math.min(Math.max(wide + from - m.clientX, tree ? 192 : 360), most()); box.style.setProperty('--resizable-width', now + 'px') }
  addEventListener('pointermove', move); addEventListener('pointerup', () => { removeEventListener('pointermove', move); if (tree) return treeWide(now); app.event('work-drag', '', String(Math.round(now))) }, { once: true })
})
extra['work-wide'] = v => { const at = v.indexOf(' '); localStorage.setItem(v.slice(0, at), v.slice(at + 1)) }
const treeWide = n => { localStorage.setItem('t3code:diff-file-tree-width', n); app.event('work-tree-wide', '', String(Math.round(n))) }
document.addEventListener('keydown', e => {
  const g = e.target.closest?.('[data-work-grip=tree]'); if (!g || e.altKey || e.ctrlKey || e.metaKey) return
  const now = +g.ariaValueNow, most = +g.ariaValueMax, to = { ArrowLeft: now + 16, ArrowRight: now - 16, Home: 192, End: most }[e.key]; if (to === undefined) return
  e.preventDefault(); e.stopPropagation(); treeWide(Math.min(most, Math.max(192, to)))
}, true)
// With Shift, all files from the last one ticked get the same tick.
document.addEventListener('click', e => { const t = e.target.closest?.('[data-viewed-toggle]'); if (t && e.shiftKey) { e.preventDefault(); e.stopImmediatePropagation(); app.event('work-viewed', t.dataset.id, 'far') } }, true)
// Keys in the fields of a pull request or an issue: ⌘Enter sends, Enter saves a title, Escape leaves. Held down they stay the field's, but act once.
const send = { 'work-note-text': 'work-note-add', 'work-comment': 'work-comment-send', 'work-review-text': 'work-review-send', 'work-i-comment': 'work-i-send', 'work-i-text': 'work-i-save', 'work-i-title': 'work-i-title-save' }, leave = { 'work-note-text': 'work-note-off', 'work-text': 'work-edit-off', 'work-comment': 'work-pen', 'work-review-text': 'work-pen', 'work-i-text': 'work-i-off', 'work-i-title': 'work-i-title-off', 'work-i-comment': '' }
document.addEventListener('keydown', e => {
  const n = e.target.dataset?.input; if (e.isComposing || e.keyCode === 229) return
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && /^[ck]$/i.test(e.key) && find('[data-r=work-side] [data-workspace-area]')) { e.preventDefault(); return app.event('work-copy-it', e.key.toLowerCase()) }
  if (!(n in leave) || app.place('layer')?.firstElementChild) return
  const held = e.shiftKey || e.altKey
  if (e.key === 'Enter' && ((e.metaKey || e.ctrlKey) && !held || e.target.dataset.workSave)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) app.event(send[n] ?? (e.target.closest('div:has(>div [data-act=work-reply])')?.querySelector('[data-act=work-reply]') ? 'work-reply' : 'work-edit-save'), e.target.closest('div:has(>div [data-act=work-reply])')?.querySelector('[data-act=work-reply]')?.dataset.id ?? '') }
  if (e.key === 'Escape' && leave[n]) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && !e.metaKey && !e.ctrlKey && !held) app.event(leave[n]) }
}, true)
// A button that must not take the caret from the box beside it; the key for dictation presses the one of the box in use.
document.addEventListener('pointerdown', e => { if (e.target.closest?.('[data-work-hold]')) e.preventDefault() }); document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-work-hold]')) e.preventDefault() })
setTimeout(() => { const press = extra['key-press']; extra['key-press'] = q => { const n = document.activeElement?.dataset?.input, b = q.includes('menus-mic') && n && find(`[data-act=work-mic][data-id="${n}"]`); b ? b.click() : press?.(q) } }, 1500)
// What is on screen is read again every so often while somebody is there, and when they come back to it.
const lives = new Map(), away = 36e4; let stirred = Date.now(), living = new Set()
const reread = back => {
  const now = Date.now(), here = document.visibilityState === 'visible' && now - stirred < away, on = new Set()
  for (const t of [...document.querySelectorAll('[data-live]')].flatMap(e => e.dataset.live.split(';'))) {
    const i = t.lastIndexOf(' '), k = t.slice(0, i), due = now - (lives.get(k) ?? now), always = t.endsWith('!'), own = /^(pull|checks|all):/.test(k); on.add(k)
    if (!lives.has(k) || (own && !living.has(k))) { lives.set(k, now); continue }
    if (always && due >= parseInt(t.slice(i + 1)) || here && due >= ((back && !k.startsWith('all:')) || !living.has(k) ? 1e4 : parseInt(t.slice(i + 1)))) { lives.set(k, now); if (k.startsWith('card:')) lives.set('all:' + k.slice(5), now); app.event('work-live', '', k) }
  }
  living = on
}
let shown = ''; const lived = () => { let k = ''; for (const e of document.querySelectorAll('[data-live]')) k += e.dataset.live + ';'; if (k !== shown) { shown = k; reread() } }
setInterval(reread, 5e3); addEventListener('focus', () => reread(true)); document.addEventListener('visibilitychange', () => reread(true))
for (const n of ['pointerdown', 'pointermove', 'keydown', 'wheel']) document.addEventListener(n, () => { const was = stirred; stirred = Date.now(); if (stirred - was >= away) reread(true) }, { passive: true })
// The rest of the changes is asked for when the reader is near their end.
const rest = new IntersectionObserver(l => { if (l.at(-1).isIntersecting) app.event('work-rest') }, { rootMargin: '240px' })
let starWait, starOff
extra.workStarIdle = ms => {
  clearTimeout(starWait); starOff?.(); starOff = undefined
  const delay = parseInt(ms, 10)
  if (!delay || delay < 0) return
  const active = () => document.visibilityState === 'visible' && document.hasFocus() && !document.activeElement?.matches?.('iframe, webview')
  const arm = () => {
    clearTimeout(starWait)
    if (active()) starWait = setTimeout(() => { if (!active()) return; starOff?.(); starOff = undefined; app.event('work-star-idle') }, delay)
  }
  const onState = () => { if (active()) arm(); else clearTimeout(starWait) }
  const onAct = () => { if (active()) arm() }
  const acts = ['pointerdown', 'keydown', 'mousemove', 'wheel']
  document.addEventListener('visibilitychange', onState)
  addEventListener('focus', onState)
  addEventListener('blur', onState)
  for (const n of acts) addEventListener(n, onAct, { capture: true, passive: true })
  starOff = () => {
    clearTimeout(starWait)
    document.removeEventListener('visibilitychange', onState)
    removeEventListener('focus', onState)
    removeEventListener('blur', onState)
    for (const n of acts) removeEventListener(n, onAct, { capture: true })
  }
  arm()
}
const recall = () => { for (const key of ['t3.pullRequests.preferences', 't3.pullRequests.savedViews', 't3.issues.preferences', 't3.issues.savedViews', 't3code:issue-panel-width', 't3code.linkedPullRequestsSort', 't3code:pull-request-comment-filter:v1', 't3code:pull-request-comment-order:v1', 't3code:pull-request-panel-width', 't3code.pullRequestFileTreeOpen', 't3code.diffHideTestFiles', 't3code:diff-file-tree-width', 't3code:pull-request-merge-method', 't3code:github-star-prompt:sent', 't3code:github-star-prompt:dismissed']) { const v = localStorage.getItem(key); if (v) app.event('work-kept', key, v) }; app.event('work-kept') }; recall(); hello.push(recall)
