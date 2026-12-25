// The Changes tab under the mouse and the keys: a file's name opens it, the rest of its header folds it, a right click opens its menu. What happens then is decided in src/panel_review.blood.
import { extra } from './main.js'
const app = window.bloodCode, head = e => { const p = e.composedPath(), host = p.find(n => n.localName === 'diffs-container'); if (!host?.closest('[data-watch=panel-diff]')) return; return { p, host, title: p.find(n => n.dataset && 'title' in n.dataset), bar: p.find(n => n.dataset && 'diffsHeader' in n.dataset) } }
document.addEventListener('click', e => { const h = head(e); if (!h || h.p.some(n => n.localName === 'button' || n.localName === 'a')) return; if (h.title) app.event('panel-diff-open', h.host.dataset.noteFile); else if (h.bar) app.event('panel-fold', h.host.dataset.noteFile) })
document.addEventListener('contextmenu', e => { const h = head(e); if (!h?.title) return; e.preventDefault(); e.stopImmediatePropagation(); app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('panel-diff-menu', h.host.dataset.noteFile) }, true)
// Resting on a row with a menu of its own opens it; its button keeps the place both hang from.
let rest; document.addEventListener('pointerover', e => { const row = e.target.closest?.('[data-hover-act]'); clearTimeout(rest); if (row && row.getAttribute('aria-expanded') !== 'true') rest = setTimeout(() => row.isConnected && app.event(row.dataset.hoverAct), 90) })
document.addEventListener('click', e => { const row = e.target.closest?.('[data-hover-act]'); if (!row) return; e.preventDefault(); e.stopImmediatePropagation(); clearTimeout(rest); app.event(row.dataset.hoverAct) }, true)
document.addEventListener('keydown', e => { if (e.target.dataset?.input !== 'panel-find-ref' || !['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-ref-key', '', e.key) }, true)
extra['panel-ref-near'] = q => requestAnimationFrame(() => document.querySelector(q)?.scrollIntoView({ block: 'nearest' }))
// Text selected in a file of changes. The browser can only hold rows that are drawn, so both ends are kept as places in the file (a row and a column in one number),
// drawn back after every scroll, and what lies between them is asked of Blood when it is copied.
const VIEW = '[data-watch="panel-diff"],[data-watch="work-diff"]', LINE = 2 ** 30, BESIDE = 2 ** 22, mac = /Mac|iP/.test(navigator.platform)
let on = null, ends = null, shown = null, parked = null, origin, pressed = false, clicking = false, answer = ''
extra['panel-picked'] = v => { answer = v }
const keyOf = h => h?.dataset.noteFile ?? h?.dataset.workFile, held = () => !!ends && ends.anchor !== ends.focus, forget = () => { ends = shown = parked = null }, stop = () => { forget(); on = null; origin = undefined; pressed = clicking = false }
const root = () => on?.w.isConnected ? [...on.w.querySelectorAll('diffs-container')].find(h => keyOf(h) === on.key)?.shadowRoot ?? undefined : undefined
const rowOf = n => (n.nodeType === 1 ? n : n.parentElement)?.closest('[data-line]') ?? null, lineOf = row => +row.dataset.k + (row.closest('[data-additions]') ? BESIDE : 0), startOf = row => lineOf(row) * LINE, endOf = row => startOf(row) + row.textContent.replace(/\n$/, '').length, lineAt = at => Math.floor(at / LINE)
/** The last index a test holds for, or -1, where it holds for every one before. */
const lastWhere = (n, holds) => { let a = -1, z = n - 1; while (a < z) { const m = a + z + 1 >> 1; if (holds(m)) a = m; else z = m - 1 } return a }
const editable = e => e.composedPath().some(n => n.nodeType === 1 && (n.matches('input,textarea,[data-search-panel]') || n.isContentEditable))
/** The browser's selection with its ends inside a file. */
function ranged(r) {
  const s = getSelection(); if (!s) return
  if (s.getComposedRanges) { let g; try { g = s.getComposedRanges({ shadowRoots: [r] })[0] } catch { g = s.getComposedRanges(r)[0] } return g && { a: g.startContainer, i: g.startOffset, b: g.endContainer, j: g.endOffset, back: s.direction === 'backward' } }
  const own = r.getSelection?.(); if (!own?.rangeCount) return
  const g = own.getRangeAt(0); return { a: g.startContainer, i: g.startOffset, b: g.endContainer, j: g.endOffset, back: !g.collapsed && own.anchorNode === g.endContainer && own.anchorOffset === g.endOffset }
}
const same = (p, q) => !p || !q ? p === q : p.a === q.a && p.i === q.i && p.b === q.b && p.j === q.j
function pointIn(row, column) { const all = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let left = column; for (let n = all.nextNode(); n; n = all.nextNode()) { if (left <= n.length) return { node: n, i: left }; left -= n.length } return { node: row, i: row.childNodes.length } }
function columnAt(row, x, y) {
  const g = document.createRange()
  return lastWhere(endOf(row) - startOf(row), c => { const p = pointIn(row, c), q = pointIn(row, c + 1); g.setStart(p.node, p.i); g.setEnd(q.node, q.i); const b = [...g.getClientRects()].at(-1); return !b || b.bottom <= y || b.top <= y && (b.left + b.right) / 2 <= x }) + 1
}
function drawnRows(r) { const rows = r.querySelectorAll('[data-line]'); if (rows.length) return { rows, start: startOf(rows[0]), end: endOf(rows[rows.length - 1]) } }
const rowAt = (at, m) => m.rows[lastWhere(m.rows.length, i => lineOf(m.rows[i]) <= lineAt(at))], nearest = (at, m) => { const row = rowAt(at, m); return row ? Math.min(at, endOf(row)) : m.start }
/** What place in the file a point of the page is. `row` is false between rows, where one that went away leaves it. */
function placeOf(node, i, first, m) {
  const row = rowOf(node), g = document.createRange()
  if (row) { g.setStart(row, 0); g.setEnd(node, i); return { node, i, row: true, at: Math.min(startOf(row) + g.toString().length, endOf(row)) } }
  g.setStart(node, i); const rows = [...m.rows], near = first ? rows.find(e => g.comparePoint(e, 0) >= 0) : rows.findLast(e => g.comparePoint(e, e.childNodes.length) <= 0)
  return { node, i, row: false, at: near ? first ? startOf(near) : endOf(near) : first ? m.end : m.start }
}
function placeAt(r, e, near) {
  const hit = r.elementFromPoint(e.clientX, e.clientY); let row = hit && r.contains(hit) ? rowOf(hit) : null
  if (!row && near) { const rows = [...r.querySelectorAll('[data-line]')]; row = rows.findLast(n => { const b = n.getBoundingClientRect(); return b.top <= e.clientY && b.left <= e.clientX }) ?? rows[0] }
  return row ? startOf(row) + columnAt(row, e.clientX, e.clientY) : undefined
}
/** The rows were counted anew: what was selected is another text now. */
function use(r) { const now = r.querySelector('pre')?.dataset.stamp; if (now === undefined) return; if (on.stamp !== undefined && on.stamp !== now) forget(); on.stamp = now }
/** Reads the browser's selection. An end that rests on the edge of what is drawn keeps its place beyond it. */
function read(r, after) {
  const g = ranged(r)
  if (g?.a === g?.b && g?.i === g?.j && !pressed && ends && typeof shown?.anchor === 'number' && shown.anchor === shown.focus) return drawnRows(r)
  if (parked?.clipped) { if (same(g, parked.g) || after && !pressed) return drawnRows(r); parked = null }
  if (g && !(r.contains(g.a) && r.contains(g.b))) { ends = null; return }
  const m = drawnRows(r); if (!m || after && !pressed || !after && parked && same(g, parked.g)) return m
  if (!g) { if (!after) ends = null; return m }
  const start = placeOf(g.a, g.i, true, m), end = placeOf(g.b, g.j, false, m), was = shown, before = ends; shown = null
  if (!after && !start.row && !end.row && start.at === m.start && end.at === m.end) { ends = { anchor: 0, focus: Infinity }; return m }
  const keeps = (now, old, at) => old !== undefined && (now.row ? now.at !== old && now.at === nearest(old, m) : after || now.node === was?.code && now.i === at)
  const [a, f] = g.back ? [end, start] : [start, end], ka = keeps(a, before?.anchor, was?.anchor), kf = keeps(f, before?.focus, was?.focus)
  if (was && (ka || kf)) shown = { ...was, anchor: ka ? was.anchor : a.node, focus: kf ? was.focus : f.node }
  if (start.at === end.at && start.row && end.row && (clicking || !(ka && kf))) ends = { anchor: start.at, focus: start.at }
  else ends = { anchor: ka ? before.anchor : a.at, focus: kf ? before.focus : f.at }
  return m
}
/** Which column of the code an end comes before when its row is not drawn. */
function edgeOf(at, code) {
  for (const [i, c] of [...code.children].entries()) { const rows = c.querySelectorAll(':scope > [data-content] > [data-line]'); if (!rows.length) continue; if (at < startOf(rows[0])) return i; if (at <= endOf(rows[rows.length - 1])) return }
  return code.childNodes.length
}
function draw(r, m) {
  parked = shown = null; const code = m?.rows[0].closest('pre'); if (!code || !ends) return
  const put = at => { const edge = edgeOf(at, code); if (edge !== undefined) return { node: code, i: edge, as: edge }; const near = nearest(at, m), row = rowAt(near, m), p = row ? pointIn(row, near - startOf(row)) : { node: m.rows[0], i: 0 }; return { ...p, as: p.node } }
  const a = put(ends.anchor), f = put(ends.focus), g = ranged(r), clipped = typeof a.as === 'number' || typeof f.as === 'number'
  // A drag ends for good once a script collapses what it holds, so it keeps what the browser has left.
  if (pressed && a.node === f.node && a.i === f.i) { parked = { g, clipped: false }; return }
  shown = { code, first: code.firstChild, last: code.lastChild, anchor: a.as, focus: f.as }
  const [p, q] = g?.back ? [f, a] : [a, f]; if (!(g?.a === p.node && g.i === p.i && g.b === q.node && g.j === q.i)) getSelection()?.setBaseAndExtent(a.node, a.i, f.node, f.i)
  if (clipped) parked = { g: ranged(r), clipped: true }
}
function stands(r) {
  if (!shown || !ends || pressed) return false; const { code } = shown; if (!r.contains(code) || code.firstChild !== shown.first || code.lastChild !== shown.last) return false
  const holds = (end, at) => typeof end === 'number' ? edgeOf(at, code) === end : end.isConnected; return holds(shown.anchor, ends.anchor) && holds(shown.focus, ends.focus)
}
/** After rows of a list were drawn. */
export const redraw = w => { if (on?.w !== w || !held()) return; const r = root(); if (!r) { shown = null; parked = { g: undefined, clipped: true }; return } use(r); if (ends && !stands(r)) draw(r, read(r, true)) }
function sync() {
  if (!on) return; const n = getSelection()?.anchorNode; let light = n?.isConnected ? n : undefined; while (light?.getRootNode() instanceof ShadowRoot) light = light.getRootNode().host
  if (!on.w.isConnected || light && !on.w.contains(light)) return stop()
  const r = root(); if (!r) { if (light === n && light?.parentElement?.closest('diffs-container')) forget(); return }
  const g = ranged(r); if (!g && !held()) return
  if (g) { const caret = g.a === g.b && g.i === g.j; if (caret && !held()) return; if (!caret && r.contains(g.a) && r.contains(g.b)) { const code = r.querySelector('pre'), all = document.createRange(); all.setStart(g.a, g.i); all.setEnd(g.b, g.j); if (!code || !all.intersectsNode(code)) return forget() } }
  use(r); read(r, false); if (!held()) forget()
}
document.addEventListener('selectionchange', sync)
addEventListener('pointerdown', e => {
  const w = e.target.closest?.(VIEW); if (on && w !== on.w && (w || !e.button && !root())) stop()
  // Dragging the bar at the side keeps what is selected.
  if (!w || e.target === w || e.target.closest('[data-search-panel]')) return
  if (!e.button && !e.shiftKey || !held()) { const key = keyOf(e.target.closest('diffs-container')); if (key !== on?.key || !root()) forget(); on = key ? { w, key, stamp: on?.key === key ? on.stamp : undefined } : null }
  if (!on) return; const more = e.button || e.shiftKey, r = root(); pressed = true; clicking = !more; if (!more) parked = null; origin = undefined
  if (r && !e.button) { use(r); origin = more ? ends?.anchor : placeAt(r, e, false) }
}, true)
const release = e => {
  if (!on || !pressed) return; sync(); const r = root(), from = origin; origin = undefined
  if (r && from !== undefined && e.type === 'pointerup') {
    // Safari loses where a drag began once that row is gone.
    const code = r.querySelector('pre'); if (code && edgeOf(from, code) !== undefined && (!ends || lineAt(ends.anchor) !== lineAt(from))) { const to = placeAt(r, e, true); if (to !== undefined) { ends = { anchor: from, focus: to }; shown = null; parked = { g: ranged(r), clipped: true } } }
  }
  if (r && held()) { const m = read(r, false); pressed = clicking = false; if (ends?.anchor === 0 && ends.focus === Infinity) { const g = ranged(r); if (g && !rowOf(g.a) && !rowOf(g.b)) return } draw(r, m) } else pressed = clicking = false
}
addEventListener('pointerup', release, true); addEventListener('pointercancel', release, true)
// Selects the file last pressed, not the whole page.
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || e.shiftKey || e.altKey || (mac ? !e.metaKey || e.ctrlKey : !e.ctrlKey || e.metaKey) || !(e.key.toLowerCase() === 'a' || e.code === 'KeyA' && e.key > '~')) return
  if (!on?.w.contains(e.target) || editable(e)) return; const r = root(), code = r?.querySelector('pre'); if (!code?.querySelector('[data-line]')) return
  e.preventDefault(); use(r); getSelection()?.selectAllChildren(code); ends = { anchor: 0, focus: Infinity }; shown = null; parked = { g: ranged(r), clipped: true }
})
/** With the selected rows gone the page is asked to copy, not the list. */
const asked = e => on.w.contains(e.target) || !root() && !getSelection()?.anchorNode?.isConnected && (document.activeElement === document.body || on.w.contains(document.activeElement))
document.addEventListener('beforecopy', e => { if (on && held() && !editable(e) && asked(e)) e.preventDefault() })
document.addEventListener('copy', e => {
  if (!on || e.defaultPrevented || editable(e)) return; sync(); if (!on || !held() || !asked(e)) return
  const r = root(), m = r && (use(r), read(r, false)); if (r && !m || !held()) return
  const from = Math.min(ends.anchor, ends.focus), to = Math.max(ends.anchor, ends.focus), a = lineAt(from), b = lineAt(to)
  if (m && !(from === 0 && to === Infinity) && nearest(from, m) === from && nearest(to, m) === to && a < BESIDE === b < BESIDE) return
  answer = ''; app.event(on.w.dataset.watch === 'work-diff' ? 'work-picked' : 'panel-picked', on.key, `${a} ${b === Infinity ? '' : b} ${on.stamp}`); if (!answer) return
  e.clipboardData.setData('text/plain', answer.slice(from - a * LINE, b === Infinity ? undefined : answer.lastIndexOf('\n') + 1 + to - b * LINE)); e.preventDefault(); e.stopImmediatePropagation()
}, true)
