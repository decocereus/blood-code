// Notes on lines: the + beside a number, a drag over numbers, and the bar over selected text. What they lead to is in src/panel_note.blood.
import { extra } from './main.js'
import { code, all, lines, span } from './panel_pen.js'
const app = window.hemo, find = s => document.querySelector(s), WATCH = '[data-watch="panel-file"],[data-watch="panel-diff"],[data-watch="work-diff"],[data-watch="work-guide"]'
const plus = document.createElement('div'); plus.dataset.gutterUtilitySlot = ''; plus.innerHTML = '<button type="button" data-utility-button><svg width="16" height="16" viewBox="0 0 16 16" data-icon><use href="#diffs-icon-plus"></use></svg></button>'
const room = e => e?.closest?.(WATCH), busy = w => 'still' in w.dataset || !!w.querySelector('[data-note-draft]')
const numbers = c => c.querySelectorAll('[data-gutter] > [data-column-number]'), side = n => n.closest('[data-deletions]') || n.dataset.lineType === 'change-deletion' ? 'deletions' : 'additions'
// Which file a list of lines belongs to.
const path = (h, w) => h.dataset.noteFile ?? h.dataset.workFile ?? w.dataset.noteFile ?? '', same = (n, p) => n && p && +n.dataset.columnNumber === p.line && side(n) === p.side
/** The number beside a place on the screen. */
function hit(w, x, y) {
  for (const h of w.querySelectorAll('diffs-container')) {
    const b = h.getBoundingClientRect(); if (y < b.top || y >= b.bottom || !h.shadowRoot) continue
    const codes = [...h.shadowRoot.querySelectorAll('[data-code]')], c = codes.find(c => { const g = c.querySelector('[data-gutter]')?.getBoundingClientRect(), t = c.querySelector('[data-content]')?.getBoundingClientRect(); return g && t && x >= g.left && x < t.right }) ?? codes.at(-1); if (!c) return null
    const list = numbers(c); let a = 0, z = list.length - 1
    while (a <= z) { const m = a + z >> 1, r = list[m].getBoundingClientRect(); if (y < r.top) z = m - 1; else if (y >= r.bottom) a = m + 1; else return list[m] }
    return null
  }
  return null
}
const spot = (h, p) => [...h.shadowRoot?.querySelectorAll(`[data-gutter] > [data-column-number="${p.line}"]`) ?? []].find(n => same(n, p)), point = n => ({ line: +n.dataset.columnNumber, side: side(n) })
let held = null, drag = null
const clear = h => { for (const e of h?.shadowRoot?.querySelectorAll('[data-selected-line]') ?? []) e.removeAttribute('data-selected-line') }
/** Colours the lines from one number to another, on both sides when there are two. */
function mark(h, a, b) {
  const one = spot(h, a), two = spot(h, b); if (!one || !two) return; const at = n => [...n.parentElement.children].indexOf(n), [i, j] = [at(one), at(two)].sort((p, q) => p - q); clear(h)
  for (const c of h.shadowRoot.querySelectorAll('[data-code]')) for (const col of c.querySelectorAll(':scope > [data-gutter], :scope > [data-content]')) for (let k = i; k <= j; k++) { const e = col.children[k]; if (e?.matches('[data-column-number],[data-line],[data-gutter-buffer=buffer]')) e.dataset.selectedLine = i === j ? 'single' : k === i ? 'first' : k === j ? 'last' : '' }
}
const host = o => o && [...o.w.querySelectorAll('diffs-container')].find(h => path(h, o.w) === o.key)
// The one that stands lower; the + stays there while lines are held.
const ends = o => { const h = host(o), a = h && spot(h, o.a), b = h && spot(h, o.b); return a && b ? a.getBoundingClientRect().top > b.getBoundingClientRect().top ? [o.b, o.a, a] : [o.a, o.b, b] : null }
const place = n => { if (!n) plus.remove(); else if (plus.parentNode !== n) n.append(plus) }
// Half of the + lies under the field of an open file, so its place counts and not what the pointer meets.
const onPlus = e => { if (!plus.isConnected) return false; const r = plus.firstElementChild.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom }
let over = null
const hover = () => { if (drag) return; const w = over?.w; if (!w?.isConnected || busy(w)) return place(null); const e = held?.w === w && ends(held); place(e ? e[2] : hit(w, over.x, over.y)) }
document.addEventListener('mousemove', e => { if (drag) return; const w = room(e.target); if (!w) { if (over) { over = null; place(null) } return } if (e.buttons) return; over = { w, x: e.clientX, y: e.clientY }; hover(); const f = w.querySelector('[data-pen]'); if (f) f.style.cursor = onPlus(e) ? 'pointer' : '' }, { passive: true })
document.addEventListener('mouseleave', () => { over = null; place(null) })
document.addEventListener('pointerdown', e => {
  const p = e.composedPath(), w = room(e.target); if (e.button || !w || busy(w)) return
  const button = onPlus(e), n = button ? plus.parentNode : p.find(n => n.dataset?.columnNumber !== undefined); if (!n) { over = null; return place(null) }
  const h = n.getRootNode().host; if (!h?.shadowRoot) return; e.preventDefault(); e.stopImmediatePropagation()
  const key = path(h, w), now = held?.w === w && held.key === key ? ends(held) : null, at = point(n), files = w.dataset.watch === 'panel-file'
  if (!button && !e.shiftKey && now && same(n, held.a) && same(n, held.b)) { held = null; clear(h); return hover() }
  if (held && host(held) !== h) clear(host(held))
  drag = { w, key, a: button && now ? now[0] : e.shiftKey && held && now ? held.a : at, b: button && now ? now[1] : at, ask: button || files || w.dataset.watch.startsWith('work-'), button }; mark(h, drag.a, drag.b)
  const move = m => { m.preventDefault(); over = { w, x: m.clientX, y: m.clientY }; const t = hit(w, m.clientX, m.clientY); if (t && t.getRootNode().host === h) { drag.b = point(t); mark(h, drag.a, drag.b); if (button) place(t) } }
  const stop = u => {
    removeEventListener('pointermove', move, true); removeEventListener('pointerup', stop, true); removeEventListener('pointercancel', stop, true); if (u.type !== 'pointercancel') move(u); const d = drag; drag = null; held = null
    if (u.type === 'pointercancel') return clear(h)
    if (d.ask) { place(null); app.event({ 'work-diff': 'work-note', 'work-guide': 'work-guide-note' }[w.dataset.watch] ?? 'panel-note', key, `${d.a.line} ${d.a.side} ${d.b.line} ${d.b.side}${d.button || files ? '' : ' 1'}`) } else { held = d; hover() }
  }
  addEventListener('pointermove', move, true); addEventListener('pointerup', stop, true); addEventListener('pointercancel', stop, true)
}, true)
// A note is as tall as its words: Blood makes that much room.
const seen = new WeakSet(), sizes = new ResizeObserver(list => { for (const { target: t } of list) if (t.isConnected && t.offsetHeight) app.event('panel-note-tall', t.dataset.noteSlot, String(t.offsetHeight)) })
export const drawn = w => { for (const t of w.querySelectorAll('[data-note-slot]')) if (!seen.has(t)) { seen.add(t); sizes.observe(t) } if (held?.w === w) { const h = host(held); if (h && !busy(w)) mark(h, held.a, held.b) } if (over?.w === w) hover() }
addEventListener('keydown', e => {
  if (e.target?.dataset?.input !== 'panel-note-text') return; if (e.isComposing || e.keyCode === 229) return e.stopImmediatePropagation()
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-note-add') } else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-note-off') }
}, true)
// The bar over selected text of an open file.
const bar = document.createElement('div'); bar.style.display = 'contents'; document.body.append(bar)
const field = () => find('[data-watch="panel-file"] [data-pen]')
let down = false, off = true, again = false, timer = 0, picked = ''
const hide = () => { clearTimeout(timer); timer = 0; picked = ''; bar.replaceChildren() }
/** Lines `a` to `b` that hold the selected text. One that ends before a line's first letter leaves that line out. */
function range(f) { const list = all(f).filter(s => s[0] !== s[1]); if (!list.length) return null; const from = Math.min(...list.map(s => s[0])), to = Math.max(...list.map(s => s[1])), a = lines(f.value, from) + 1; let b = lines(f.value, to) + 1; if (b > a && f.value[to - 1] === '\n') b--; return { list, a, b } }
function show() {
  const f = field(), w = room(f); if (!f || busy(w)) return hide(); const r = range(f); if (!r) return hide()
  const key = `${r.a} ${r.b}`; if (key !== picked || !bar.firstChild) { picked = key; app.event('panel-note-pick', '', key) } else lay(f, r)
}
function lay(f = field(), r = f && range(f)) {
  const b = bar.firstElementChild; if (!b) return; const w = room(f), box = w.getBoundingClientRect(), t = f.value, spots = []; let o = 0, n = 0
  for (const row of code(f)?.querySelectorAll('[data-content] > [data-line]') ?? []) { const k = +row.dataset.line; while (n < k - 1) { o = t.indexOf('\n', o) + 1; n++ } const z = t.indexOf('\n', o), end = z < 0 ? t.length : z; for (const [x, y] of r.list) { if (y <= o || x > end || x === end && y > end && x !== o) continue; const q = end > o ? span(row, Math.max(x, o) - o, Math.min(y, end) - o).getBoundingClientRect() : (c => ({ left: c.left + parseFloat(getComputedStyle(row).paddingLeft), right: c.left + 8, top: c.top, bottom: c.bottom }))(row.getBoundingClientRect()); if (q.bottom > box.top && q.top < box.bottom) { const c = row.getBoundingClientRect(); spots.push({ left: q.left, top: Math.max(c.top, q.top - 2), bottom: Math.min(c.bottom, q.bottom + 2) }) } } }
  if (!spots.length) return hide(); b.style.maxWidth = `${Math.max(0, Math.min(box.right, innerWidth) - Math.max(box.left, 0) - 16)}px`
  const [wide, tall] = [b.offsetWidth, b.offsetHeight], low = Math.max(box.left, 0) + 8, high = Math.min(box.right, innerWidth) - 8 - wide, top = Math.max(box.top, 0) + 8, end = Math.min(box.bottom, innerHeight) - 8 - tall
  const up = Math.max(Math.min(...spots.map(s => s.top)), box.top) - 6 - tall, under = Math.min(Math.max(...spots.map(s => s.bottom)), box.bottom) + 6
  b.style.left = `${Math.max(low, Math.min(Math.max(box.left, Math.min(...spots.map(s => s.left))), high))}px`; b.style.top = `${up >= top ? up : under <= end ? under : top}px`; b.style.visibility = ''
}
const later = ms => { again = true; clearTimeout(timer); timer = setTimeout(() => requestAnimationFrame(() => { timer = 0; show() }), ms) }
document.addEventListener('pointerdown', e => { if (bar.contains(e.target)) { e.preventDefault(); return } hide(); down = !e.button; again = false; off = !(e.button === 0 && e.target === field()) }, true)
document.addEventListener('mousedown', e => { if (bar.contains(e.target)) e.preventDefault() }, true)
addEventListener('mouseup', e => { if (e.button) return; const had = down; down = false; if (had && !off) later(0) })
document.addEventListener('selectionchange', () => { const f = field(); if (!f || document.activeElement !== f) return; if (down) { if (bar.firstChild) hide() } else if (!off && !timer) later(0) })
addEventListener('keydown', e => { const f = field(); if (!f || e.target !== f) { if (bar.firstChild && e.key === 'Escape') { e.preventDefault(); off = true; hide() } return } if (e.isComposing) return; if (e.key === 'Escape') { off = true; again = false; hide(); return } off = false; later(0) }, true)
document.addEventListener('focusin', e => { if (bar.firstChild && !bar.contains(e.target) && !down && e.target !== field()) hide() })
document.addEventListener('scroll', e => { if (!e.target?.matches?.('[data-watch="panel-file"]')) return; const had = again && !off && !down; if (!down) hide(); if (had) later(150) }, true)
for (const type of ['blur', 'resize']) addEventListener(type, () => { off = true; hide() })
Object.assign(extra, {
  'panel-note-bar': html => { bar.innerHTML = html; const f = field(); if (f) lay(f) },
  'panel-note-clear': () => { const f = field(); off = true; hide(); if (!f) return; f.more = []; const at = f.selectionEnd; f.setSelectionRange(at, at); f.blur() },
  'panel-note-open': () => { held = null; hide(); const f = field(); if (document.activeElement === f) f?.blur(); requestAnimationFrame(() => { const t = find('[data-note-draft] textarea'); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length) } }) },
  // A note taken away here leaves the message too, with the space behind it.
  'panel-note-cut': id => { const e = find('[data-input=draft]') ?? find('[contenteditable=true][role=textbox]'), n = [...e?.querySelectorAll('[data-raw]') ?? []].find(n => n.dataset.raw.endsWith(`/${id})`)); if (!n) return; const next = n.nextSibling; if (next?.nodeType === 3 && next.data[0] === ' ') next.data = next.data.slice(1); n.remove(); queueMicrotask(() => e.dispatchEvent(new InputEvent('input', { bubbles: true }))) },
})
