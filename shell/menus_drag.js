// Dragging threads and groups in the sidebar, and the rows' way to a new place. Here are the pointer and the measures; where a drop lands and what it writes is decided in src/menus_drag.blood.
import { extra } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)')
const unwrap = e => e.dataset?.r?.startsWith('side:') ? [...e.children] : [e]
const ul = () => find('ul[data-r=list]'), view = l => l.closest('[data-slot=scroll-area-viewport]'), rows = l => [...l.children].flatMap(unwrap).filter(e => !leaving.has(e))
/** The name Blood knows a row by. */
const key = li => { const d = li.dataset; if (d.group) return `group:${d.group}`; if (d.dragMark) return d.dragMark; const o = li.querySelector('[data-act=open]'); if (o) return o.dataset.id; const s = li.querySelector('[data-id^="shelf:"]'); return s ? `${s.dataset.id.slice(6)}-header` : '' }

// The rows' motion after a change of the list, and after a release
const time = { duration: 150, easing: 'ease-out' }, running = new Map(), coming = new Map(), leaving = new Map()
let was = null, scrolled = 0, room = 0, released = null, order = '', shelves = '', on = null
const far = a => a.playState === 'finished' ? 1 : a.effect?.getComputedTiming().progress ?? 0
const left = n => { const r = running.get(n), e = coming.get(n); return (r ? r.offset * (1 - far(r.animation)) : 0) + (e ? e.travel * (1 - far(e.animation)) : 0) }
const stop = n => { running.get(n)?.animation.cancel(); running.delete(n) }
const unfade = () => { for (const e of coming.values()) e.animation.cancel(); for (const [n, x] of leaving) { x.animation.cancel(); n.remove() } coming.clear(); leaving.clear() }
const rest = () => { for (const n of [...running.keys()]) stop(n); unfade(); was = null; released = null }
const after = (map, n, a) => a.addEventListener('finish', () => { if (map.get(n)?.animation === a) map.delete(n) }, { once: true })
const slide = (n, offset) => { stop(n); const e = coming.get(n); if (e) e.travel = 0; if (!offset && !e) return; const animation = n.animate([{ transform: `translateY(${offset}px)` }, { transform: 'translateY(0px)' }], time); running.set(n, { animation, offset }); after(running, n, animation) }
const pad = (l, n) => { room = n; l.style.paddingBottom = n > 0 ? `${n}px` : '' }
const unpad = l => { const v = view(l); if (!v || !room) return; const top = v.scrollTop, kept = room - (v.scrollHeight - v.clientHeight - top); pad(l, 0); if (top > v.scrollHeight - v.clientHeight) { pad(l, kept); v.scrollTop = top } }
const fade = (l, n, p, travel, shift) => {
  if (!p.height) return
  const c = n.cloneNode(true), e = coming.get(n), from = e ? e.from + (1 - e.from) * far(e.animation) : 1; for (const x of [c, ...c.querySelectorAll('*')]) for (const a of ['data-act', 'data-r', 'data-context', 'data-tip']) x.removeAttribute(a)
  c.ariaHidden = 'true'; c.inert = true
  Object.assign(c.style, { position: 'absolute', top: `${p.top + left(n) + shift}px`, left: `${p.left}px`, width: `${p.width}px`, height: `${p.height}px`, margin: 0, boxSizing: 'border-box', contentVisibility: 'visible', transform: 'none', transition: 'none', pointerEvents: 'none' })
  const a = c.animate([{ opacity: from, transform: 'translateY(0px)' }, { opacity: 0, transform: `translateY(${travel}px)` }], time); leaving.set(c, { animation: a, from, id: key(n) }); l.append(c); a.addEventListener('finish', () => { c.remove(); leaving.delete(c) }, { once: true })
}
// A group that opens again brings new rows while the pictures of the old ones still fade: each row takes the place of its picture and goes on from how clear that was.
const resume = back => {
  const clear = new Map, by = new Map(back.map(n => [key(n), n]))
  for (const [c, x] of leaving) { const n = x.id && by.get(x.id); if (!n) continue; clear.set(n, x.from * (1 - far(x.animation))); x.animation.cancel(); c.remove(); leaving.delete(c) }
  return clear
}
const crossed = (a, b) => a.section !== b.section && (a.section === 'working' || b.section === 'working')
const settle = (l, move) => {
  if (!l.getClientRects().length) return rest()
  const v = view(l)
  if (released && v) { const gap = released.scroll - (v.scrollHeight - v.clientHeight); if (gap > 0) pad(l, room + gap); v.scrollTop = released.scroll }
  unpad(l)
  const next = new Map(rows(l).map(n => [n, { top: n.offsetTop, left: n.offsetLeft, width: n.offsetWidth, height: n.offsetHeight, section: n.dataset.sidebarSection }])), jump = new Set; let count = 0
  if (was) { for (const [n, p] of was) { const q = next.get(n); if (q && crossed(p, q)) jump.add(n); if ((!q || jump.has(n)) && p.height) count++ } for (const [n, p] of next) if ((!was.has(n) || jump.has(n)) && p.height) count++ }
  const go = move && was && !still.matches && count <= 40, kept = n => next.has(n) && !jump.has(n), by = new Map
  let shift = 0; if (v) { const max = v.scrollHeight - v.clientHeight; if (scrolled > max && v.scrollTop >= max - 1) shift = v.scrollTop - scrolled }
  // Only a row whose way passes the visible part of the list, or half its height beyond it, has to move: a motion costs its row a layer and a style in each frame, seen or not.
  const box = v?.getBoundingClientRect(), above = v ? box.top - l.getBoundingClientRect().top - box.height / 2 : -Infinity, below = v ? above + box.height * 2 : Infinity
  const seen = (p, d) => p.top + Math.max(d, 0) + p.height >= above && p.top + Math.min(d, 0) <= below
  const ride = (list, i, stays) => { while (--i >= 0) { const d = by.get(list[i]); if (d !== undefined) return d; if (stays(list[i])) return left(list[i]) } }
  let clear = new Map
  if (!go) unfade()
  else {
    if (leaving.size) clear = resume([...next.keys()].filter(n => !was.has(n) || jump.has(n)))
    for (const [n, p] of next) { const old = jump.has(n) ? undefined : was.get(n)?.top; if (old !== undefined && old + shift !== p.top) by.set(n, old + left(n) - p.top + shift) }
    const list = [...was.keys()]; for (const [n, p] of was) if (!kept(n)) { const d = ride(list, list.indexOf(n), kept); fade(l, n, p, d === undefined ? Math.min(p.height, 40) : -d, shift) }
    for (const n of jump) { stop(n); coming.get(n)?.animation.cancel(); coming.delete(n) }
  }
  for (const [n, e] of coming) if (!next.has(n)) { e.animation.cancel(); coming.delete(n) }
  for (const n of [...running.keys()]) if (!go || !next.has(n)) stop(n)
  if (go) { const list = [...next.keys()]; for (const [i, n] of list.entries()) {
    const p = next.get(n), d = by.get(n)
    if (was.has(n) && !jump.has(n)) { if (d !== undefined) seen(p, d) ? slide(n, d) : stop(n); continue }
    if (!p.height) continue
    const r = ride(list, i, x => was.has(x) && !jump.has(x)), from = clear.get(n) ?? 0, travel = (r === undefined ? -Math.min(p.height, 40) : r) * (1 - from), animation = n.animate([{ opacity: from, transform: `translateY(${travel}px)` }, { opacity: 1, transform: 'translateY(0px)' }], time); coming.set(n, { animation, travel, from }); after(coming, n, animation)
  } }
  if (released) { if (!still.matches) for (const [n, p] of next) { const top = released.tops.get(n); if (top !== undefined && seen(p, top - p.top)) slide(n, top - p.top) } released = null }
  was = next; if (v) scrolled = v.scrollTop
}
/** Remembers where the rows are at a release: from there they slide to where the drop puts them. */
const release = (l, label) => { rest(); const v = view(l), by = Math.min(label, v?.scrollTop ?? 0); // Measured as `settle` does, for a theme can zoom the sidebar.
  released = { tops: new Map(rows(l).map(n => [n, n.offsetTop + new DOMMatrixReadOnly(getComputedStyle(n).transform).m42 - by])), scroll: (v?.scrollTop ?? 0) - by } }

// A press on a row that something else moved under the pointer half a second ago does nothing.
let tops = new Map, movedAt = new WeakMap, input = -1e9, dropped = false
const guard = l => { const next = new Map(rows(l).map(n => [n, l.offsetTop + n.offsetTop])), now = performance.now(), own = !tops.size || now - input < 500; for (const [n, top] of next) { const old = tops.get(n); if (old === top || old !== undefined && Math.abs(top - old) * 2 < n.offsetHeight) continue; own ? movedAt.delete(n) : movedAt.set(n, now) } tops = next }
const rowAt = t => { const l = ul(); if (!l || !l.contains(t)) return null; let n = t; while (n && n.parentNode !== l) { if (n.parentNode?.dataset?.r?.startsWith('side:') && n.parentNode.parentNode === l) return n; n = n.parentNode } return n?.dataset?.r?.startsWith('side:') ? n.firstElementChild : n }, swallow = e => { e.preventDefault(); e.stopPropagation() }
addEventListener('pointerdown', e => { const n = rowAt(e.target), at = n && movedAt.get(n); dropped = at !== undefined && at !== null && performance.now() - at < 500; if (dropped) swallow(e); else input = performance.now() }, true)
addEventListener('pointerup', e => { if (dropped) { if (rowAt(e.target)) swallow(e) } else input = performance.now() }, true)
addEventListener('keydown', e => { dropped = false; const t = e.target; if (!((t.isContentEditable || t.matches?.('input,textarea')) && e.key !== 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey)) input = performance.now() }, true)
for (const k of ['click', 'auxclick', 'dblclick', 'contextmenu']) addEventListener(k, e => { if (dropped && !(k === 'click' && !e.detail) && rowAt(e.target)) swallow(e) }, true)

const changed = l => {
  const list = rows(l), now = list.map(key).join('\n'), shut = [...l.querySelectorAll('[data-id^="shelf:"]')].map(b => b.dataset.id + b.ariaExpanded).join()
  if (on) { if (on.live && !list.some(n => key(n) === on.key)) end(); return }
  if (now === order && !released) return
  guard(l); settle(l, order !== '' && shut === shelves); order = now; shelves = shut
}
// The rows are measured once a frame, between layout and paint: nothing is laid out twice, and no row is seen at its new place before it slides there.
let watched; const frame = new ResizeObserver(() => { frame.disconnect(); if (watched?.isConnected) changed(watched) }), soon = () => { frame.disconnect(); frame.observe(watched) }
const watch = () => { const l = ul(); if (!l || l === watched) return; watched = l; rest(); order = ''; new MutationObserver(() => { if (watched === l) soon() }).observe(l, { childList: true }); view(l)?.addEventListener('scroll', () => { const v = view(l), t = v.scrollTop; if (t < scrolled) unpad(l); scrolled = t }, { passive: true }); soon() }
let due = 0; new MutationObserver(() => { if (!due && !watched?.isConnected) due = requestAnimationFrame(() => { due = 0; watch() }) }).observe(document.body, { childList: true, subtree: true }); queueMicrotask(watch)

// The drag. Only the window's own blur ends it, not that of a field in it.
const HERE = ['blur', 'resize', 'pagehide']
const put = (n, y, calm) => { n.style.transition = calm ? '' : 'transform 200ms ease'; n.style.transform = y ? `translate3d(0px, ${y}px, 0px)` : '' }
extra['drag-top'] = v => { if (!on?.live) return; on.shift = +v / 100 - on.home; for (const n of on.mine) put(n, on.shift, true) }
extra['drag-rows'] = v => {
  if (!on?.live) return; const by = new Map(v.split('\n').filter(Boolean).map(l => l.split('\t')))
  for (const n of rows(ul())) { if (on.mine.includes(n)) continue; const y = by.get(key(n)); if (y === '=') { on.along.add(n); n.style.visibility = 'hidden'; put(n, 0, true); continue } n.style.visibility = y === '-' ? 'hidden' : ''; put(n, y === '-' ? 0 : (y ?? 0) / 100, n.dataset.dragMark?.endsWith('-placeholder')) }
}
let ghost; extra['drag-ghost'] = v => { if (!v) { ghost?.remove(); ghost = null; return } if (ghost?.was === v) return; const t = document.createElement('template'); t.innerHTML = v; ghost?.remove(); ghost = t.content.firstElementChild; ghost.was = v; document.body.append(ghost); trail() }
const trail = () => { if (ghost && on) ghost.style.transform = `translate(${on.x + 12}px, ${on.y + 12}px)` }
const mark = (k, n) => { for (const e of document.querySelectorAll(`[${k}]`)) if (e !== n) e.removeAttribute(k); n?.setAttribute(k, k.endsWith('move-over') ? '' : 'true') }
const outside = () => { const b = ul()?.getBoundingClientRect(); return b && (on.x < b.left || on.x > b.right) }, box = () => document.elementFromPoint(on.x, on.y)?.closest('[data-thread-context-drop]')
// A lifted pinned row lies between the pointer and the folder.
const folder = () => { const f = on.into?.size && document.elementsFromPoint(on.x, on.y).map(e => e.closest('[data-act=fold-group][data-id^="folder:"]')).find(Boolean); return f && on.into.has(f.dataset.id) ? f : null }
extra['drag-folders'] = v => { if (on) on.into = new Set(v.split('\n').filter(Boolean)) }
const measure = () => {
  const l = ul(), top = l.getBoundingClientRect().top, v = view(l), scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
  const lines = rows(l).map(n => { const r = n.getBoundingClientRect(); return `${key(n)}\t${r.top - top}\t${r.height}` })
  on.along = new Set; on.mine = rows(l).filter(n => key(n) === on.key || n.dataset.dragWith !== undefined); on.home = (on.mine.find(n => key(n) === on.key)?.getBoundingClientRect().top ?? top) - top
  app.event('menus-drag-seen', on.key, `${scale} ${v ? v.scrollHeight + v.getBoundingClientRect().top - v.scrollTop - top : 1e6} ${on.y - top}\n${lines.join('\n')}`)
}
const say = () => {
  const l = ul(), top = l.getBoundingClientRect().top, v = (view(l) ?? l).getBoundingClientRect()
  app.event('menus-drag-at', on.key, `${on.top + on.y - on.y0 - top} ${on.y - top} ${v.top - top} ${v.bottom - top}`)
}
const begin = () => {
  const l = ul(), v = view(l); rest(); on.live = true; on.top = on.li.getBoundingClientRect().top; getSelection().removeAllRanges(); addEventListener('click', once, true)
  const head = on.key.startsWith('group:'), scroll = v?.scrollTop ?? 0
  // Room below the rows for what a drop may add, so the list does not get shorter under the pointer.
  const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, shelf = rows(l).find(n => key(n).endsWith('-header'))
  const card = (rows(l).find(n => n.classList.contains('py-0.5'))?.getBoundingClientRect().height ?? 82 * scale) - 36 * scale, spare = shelf ? parseFloat(getComputedStyle(shelf).marginTop) : 0, gain = own => v ? Math.max(0, high[0] + 24 * scale * own - high[1]) : 0, high = v && [v.clientHeight, v.scrollHeight]
  on.reach = n => { const [hints, late, own] = n.split(' '); on.own = own; on.gap = 48 * scale + hints * (36 * scale + 1) + (+late ? card : 0) - spare - gain(+own); roomy(l, true) }
  app.event('menus-drag-on', on.key, ''); if (!on) return
  // Names of the parts above the row push it down; the list scrolls by as much, so it stays under the pointer.
  const now = rows(l).find(n => key(n) === on.key), by = now ? now.getBoundingClientRect().top - on.top : 0
  on.sorts = !!l.querySelector('[data-drag-mark]'); if (!on.sorts) return
  on.back = v && !head ? { top: scroll, label: by } : null; if (v && by) v.scrollTop = scroll + by
  measure()
}
const ROOM = ['after:pointer-events-none', 'after:absolute', 'after:inset-x-0', 'after:-bottom-(--sidebar-drag-reach)', 'after:h-px', "after:content-['']"]
const roomy = (l, yes) => { const c = l.closest('.min-h-full'); if (yes && on?.gap === undefined) return; if (yes) { l.style.setProperty('--sidebar-drag-reach', `${on.gap}px`); l.classList.add(...ROOM); if (c) c.style.minHeight = `calc(100% + ${on.own * 1.5}rem)` } else { l.classList.remove(...ROOM); l.style.removeProperty('--sidebar-drag-reach'); if (c) c.style.minHeight = '' } }
extra['drag-reach'] = v => on?.reach?.(v)
const once = e => { e.stopPropagation(); removeEventListener('click', once, true) }
addEventListener('pointerdown', () => removeEventListener('click', once, true), true)
const step = () => {
  const out = !!outside(), f = out ? null : folder(), v = view(ul())
  if (out !== on.out) {
    if (out) { app.event('menus-drag-out', '1', ''); roomy(ul()); for (const n of rows(ul())) { put(n, 0, true); n.style.visibility = '' } if (on.back && v) v.scrollTop = on.back.top }
    else { app.event('menus-drag-out', '', ''); roomy(ul(), true); if (on.back && v) v.scrollTop = on.back.top + on.back.label; if (on.sorts) measure() }
    on.out = out
  }
  mark('data-thread-context-over', out ? box() : null); mark('data-thread-move-over', f)
  if (!out && !on.sorts) { if (f) app.event('menus-drag-out', '1', ''); else app.event('menus-drag-out', '', '') }
  trail(); if (out || !on.sorts) return
  if (!!f !== !!on.rests) { on.rests = !!f; if (f) { app.event('menus-drag-rest', '', ''); for (const n of rows(ul())) put(n, 0, true) } }
  if (!f) say()
}
/** At the edges of the list it scrolls the way the pointer went, faster further out. */
const roll = t => {
  if (!on?.live) return; requestAnimationFrame(roll); const v = view(ul()), dt = Math.min(50, t - (on.t ?? t)); on.t = t; if (!v || on.out || on.rests || !on.sorts || !on.way) return
  const r = v.getBoundingClientRect(), zone = r.height * .05, up = r.top + zone - on.y, down = on.y - (r.bottom - zone), by = on.way < 0 && up >= 0 ? -up : on.way > 0 && down >= 0 ? down : 0; if (!by) return
  const old = v.scrollTop; v.scrollTop += 3 * by / zone * dt / 5; if (v.scrollTop !== old) say()
}
const end = drop => {
  if (!on) return; const o = on, l = ul()
  for (const [k, f] of o.ears) HERE.includes(k) ? removeEventListener(k, f) : document.removeEventListener(k, f, true)
  if (!o.live) { on = null; return }
  mark('data-thread-context-over'); mark('data-thread-move-over')
  // Those that came along set out from the row that carried them.
  if (!o.out && o.along?.size && o.mine[0]) { const top = o.mine[0].getBoundingClientRect().top; for (const n of o.along) put(n, top - n.getBoundingClientRect().top, true) }
  release(l, o.back && !o.out ? o.back.label : 0); roomy(l); for (const n of rows(l)) { n.style.transform = n.style.transition = n.style.visibility = '' }
  on = null; app.event(drop?.[0] ?? 'menus-drag-off', drop?.[1] ?? '', ''); extra['drag-ghost'](''); changed(l)
  setTimeout(() => removeEventListener('click', once, true), 300)
}
document.addEventListener('pointerdown', e => {
  if (e.button || !e.isPrimary || on) return; const l = ul(), at = e.target.closest?.('[data-act]'); if (!l?.contains(e.target) || at && !['open', 'fold-group'].includes(at.dataset.act) || e.target.closest('input,textarea')) return
  const li = e.target.closest('li'), k = li && key(li); if (!k || k.endsWith('-header') || at?.dataset.id?.startsWith('folder:')) return
  const move = m => {
    if (m.pointerId !== e.pointerId) return; if (!(m.buttons & 1)) return up(m)
    if (!on.live) { const d = Math.hypot(m.clientX - on.x0, m.clientY - on.y0); if (!(e.pointerType === 'touch' ? d > 16 && ++on.touch > 4 : d > 6)) return; begin(); if (!on?.live) return; requestAnimationFrame(roll) }
    m.preventDefault(); const dy = m.clientY - on.y; if (dy) on.way = dy; on.x = m.clientX; on.y = m.clientY; step()
  }
  const up = m => {
    if (m.pointerId !== e.pointerId) return; if (!on.live) return end(); on.x = m.clientX; on.y = m.clientY; step(); if (!on) return
    const f = !on.out && folder(); end(on.out ? box() ? ['menus-drag-into'] : null : f ? ['menus-drag-folder', f.dataset.id] : on.sorts ? ['menus-drag-drop'] : null)
  }
  const off = () => end(), no = x => x.preventDefault(), esc = x => { if (x.key === 'Escape') { if (on?.live) swallow(x); end() } }
  on = { key: k, li, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch: 0, out: false, mine: [], ears: [['pointermove', move], ['pointerup', up], ['pointercancel', off], ['keydown', esc], ['blur', off], ['resize', off], ['pagehide', off], ['dragstart', no], ['contextmenu', no], ['visibilitychange', off]] }
  for (const [t, f] of on.ears) HERE.includes(t) ? addEventListener(t, f) : document.addEventListener(t, f, { capture: true, passive: false })
})
document.addEventListener('selectionchange', () => { if (on?.live) getSelection().removeAllRanges() })
