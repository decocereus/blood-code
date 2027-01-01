// Drawing on a picture of the draft: strokes, arrows, words, taking them back, and painting them into the picture. The
// buttons and what they mean are in src/chat_draw.blood; the curves and sizes are T3 Code's (MIT, see T3-LICENSE).
import { extra } from './main.js'; import { held, shrink } from './comp_files.js'; import { stow } from './menus_keep.js'
const app = window.bloodCode, find = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg', FONT = 'system-ui, sans-serif'
let key = '', marks = [], past = [], live = null, label = null, saving = false, failed = false, told = '', ids = 0, layer = null, size = { width: 1, height: 1 }
export const drawing = () => !!key
const pad = () => find('[data-ink]'), done = () => find('[data-act="media-ink-done"]'), rest = () => done()?.focus({ preventScroll: true })
const tell = () => { const now = [past.length || label ? 1 : 0, marks.length || live || label?.mark ? 1 : 0, saving ? 1 : 0, failed ? 1 : 0].join(' '); if (now !== told) { told = now; app.event('media-ink-state', '', now) } }
const node = (name, at, up) => { const e = document.createElementNS(NS, name); for (const k in at) if (at[k] !== undefined) e.setAttribute(k, at[k]); up?.append(e); return e }
const solid = c => c.startsWith('var') ? getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#2563eb' : c
const inks = c => ({ color: solid(c), outline: c === '#000000' || c.startsWith('var') ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.6)' })

// A long stroke is a run of paths, so only the last one is parsed again while it grows.
const start = p => ({ points: [p], a: p.x, b: p.y, c: p.x, d: p.y, open: `M ${p.x} ${p.y}`, n: 0 })
const grow = (g, p) => {
  const q = g.points.at(-1); let whole = null
  if (g.points.length > 1) { const x = (q.x + p.x) / 2, y = (q.y + p.y) / 2; g.open += ` Q ${q.x} ${q.y} ${x} ${y}`; if (++g.n === 100) { whole = g.open; g.open = `M ${x} ${y}`; g.n = 0 } }
  g.points.push(p); g.a = Math.min(g.a, p.x); g.b = Math.min(g.b, p.y); g.c = Math.max(g.c, p.x); g.d = Math.max(g.d, p.y); return whole
}
const open = g => { const p = g.points.at(-1); return `${g.open} L ${p.x} ${p.y}` }
const around = (g, w) => { const n = w + 3; return { x: g.a - n, y: g.b - n, width: g.c - g.a + 2 * n, height: g.d - g.b + 2 * n } }
function arrow(from, to, w) {
  const dx = to.x - from.x, dy = to.y - from.y, f = Math.min(1, dx === 0 ? 1 : ((dx > 0 ? size.width : 0) - from.x) / dx, dy === 0 ? 1 : ((dy > 0 ? size.height : 0) - from.y) / dy), long = Math.hypot(dx, dy) * f
  if (long < w) return null
  const tip = { x: from.x + dx * f, y: from.y + dy * f }, at = Math.atan2(dy, dx), head = Math.min(w * 4.5, long * .65), end = a => `${tip.x - head * Math.cos(a)} ${tip.y - head * Math.sin(a)}`
  return `M ${from.x} ${from.y} L ${tip.x} ${tip.y} M ${end(at - Math.PI / 7)} L ${tip.x} ${tip.y} L ${end(at + Math.PI / 7)}`
}

const font = n => `600 ${n}px ${FONT}`, edge = n => n / 7
// The first letter with a direction decides, as `dir=auto` does.
const side = t => /^[^\p{L}]*[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u.test(t) ? 'rtl' : 'ltr'
const canvas = (w, h, colorSpace) => { const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { colorSpace }); return g && { c, g } }
function place(l, typed) {
  const text = typed.trim(), s = text && canvas(1, 1, 'srgb'); if (!s) return null
  const { g } = s; g.font = font(l.size); g.direction = side(text); g.textAlign = 'left'
  const m = g.measureText(text), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, room = edge(l.size) + 2, n = l.size * Math.min(1, size.width / (w + room), size.height / (h + room))
  g.font = font(n); const k = g.measureText(text), o = edge(n) / 2, left = k.actualBoundingBoxLeft + o, right = k.actualBoundingBoxRight + o, top = k.actualBoundingBoxAscent + o, low = k.actualBoundingBoxDescent + o
  const x = Math.max(left, Math.min(l.x, size.width - right)), y = Math.max(top, Math.min(l.y + top, size.height - low))
  return { kind: 'text', id: ++ids, x, y, text, size: n, color: l.color, outline: l.outline, box: { x: x - left, y: y - top, width: left + right, height: top + low } }
}
function paint() {
  const p = pad(); if (!p || !layer) return; const old = [...p.children]
  for (const m of [...marks, ...(label?.mark ? [label.mark] : [])]) {
    if (m.kind === 'text') { const e = node('text', { x: m.x, y: m.y, fill: m.color, stroke: m.outline, 'stroke-width': edge(m.size), 'font-family': FONT, 'font-weight': 600, 'font-size': m.size, direction: side(m.text), 'text-anchor': side(m.text) === 'rtl' ? 'end' : 'start', class: 'whitespace-pre [paint-order:stroke]' }, p); e.textContent = m.text }
    else node('path', { 'data-arrow': m.kind === 'arrow' ? m.id : undefined, d: m.path, stroke: m.color, 'stroke-width': m.width }, p)
  }
  for (const e of old) if (e !== layer) e.remove(); p.append(layer)
}
const show = next => { marks = next; paint(); tell() }, commit = next => { past.push(marks); show(next) }
const hush = () => { if (!label) return; label = null; app.event('media-ink-label', '', '') }
const settle = () => { const m = label?.mark; hush(); if (m) commit([...marks, m]); else { paint(); tell() } return marks }
const drop = () => { hush(); paint(); tell() }
const back = () => { if (label) return drop(); if (saving || !past.length) return; show(past.pop()) }

// A picture keeps its colours: one that carries the Display P3 profile is painted on a canvas of that kind.
const reds = b => { const v = new DataView(b.buffer, b.byteOffset, b.length); for (let i = 0; i + 20 <= b.length; i++) if (b[i] === 0x58 && b[i + 1] === 0x59 && b[i + 2] === 0x5a && b[i + 3] === 0x20 && Math.abs(v.getInt32(i + 8) / 65536 - .5151) < .005 && Math.abs(v.getInt32(i + 12) / 65536 - .2412) < .005) return true; return false }
async function unpack(b) { const r = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(), out = []; let n = 0; for (; ;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > 1048576) { r.cancel(); return new Uint8Array() } out.push(value) } return new Uint8Array(await new Blob(out).arrayBuffer()) }
async function wide(f) {
  try {
    const b = new Uint8Array(await f.slice(0, 1048576).arrayBuffer()), v = new DataView(b.buffer); if (v.getUint32(0) !== 0x89504e47) return reds(b) ? 'display-p3' : 'srgb'
    let zip = null; for (let i = 8; i + 8 <= b.length;) { const n = v.getUint32(i), type = String.fromCharCode(...b.subarray(i + 4, i + 8)), at = i + 8; if (type === 'IDAT' || at + n > b.length) break; if (type === 'cICP' && n === 4) return b[at] === 12 ? 'display-p3' : 'srgb'; if (type === 'iCCP' && !zip) { const e = b.subarray(at, at + Math.min(n, 80)).indexOf(0); if (e > 0) zip = b.slice(at + e + 2, at + n) } i = at + n + 4 }
    return zip && reds(await unpack(zip)) ? 'display-p3' : 'srgb'
  } catch { return 'srgb' }
}
async function flat(f, list) {
  const b = await createImageBitmap(f, { imageOrientation: 'from-image' })
  try {
    const s = canvas(b.width, b.height, await wide(f)); if (!s) return null; const { g } = s
    g.drawImage(b, 0, 0); g.scale(b.width / size.width, b.height / size.height); g.lineCap = g.lineJoin = 'round'
    for (const m of list) if (m.kind === 'text') { g.font = font(m.size); g.direction = side(m.text); g.textAlign = 'left'; g.lineWidth = edge(m.size); g.strokeStyle = m.outline; g.fillStyle = m.color; g.strokeText(m.text, m.x, m.y); g.fillText(m.text, m.x, m.y) } else { g.strokeStyle = m.color; g.lineWidth = m.width; g.stroke(new Path2D(m.path)) }
    const type = /^image\/(jpeg|webp)$/.test(f.type) ? f.type : 'image/png', out = await s.c.convertToBlob({ type, quality: .92 }); if (out.type !== type) return null
    return new File([out], type === 'image/png' ? f.name.replace(/(.)\.[^.]*$/, '$1') + '.png' : f.name, { type, lastModified: Date.now() })
  } finally { b.close() }
}
async function finish() {
  if (saving || live) return; const list = settle(), mine = key; if (!list.length) return app.event('media-ink-off')
  saving = true; failed = false; tell()
  let out = null; try { const f = held.get(mine), made = f && await flat(f, list); out = made && await shrink(made) } catch { }
  if (key !== mine) return
  if (!out || !held.has(mine)) { saving = false; failed = true; return tell() }
  extra['unsend-file']?.(mine); held.set(mine, out); stow(mine, out); saving = false
  app.event('media-ink-saved', mine, JSON.stringify({ name: out.name, mime: out.type, size: out.size, url: URL.createObjectURL(out) }))
}

extra['media-ink'] = v => {
  const was = key; key = v; marks = []; past = []; live = label = null; saving = failed = false; told = ''; layer = null
  // Drawing fits the picture into the window. What was looked at before comes back afterwards.
  if (v && !was) extra.zoomHold?.()
  extra.refit?.()
  if (!v && was) requestAnimationFrame(() => extra.zoomBack?.())
  if (v) requestAnimationFrame(() => { const p = pad(), i = find('[data-media-zoom] img'); if (!p) return; size = { width: i?.naturalWidth || 1, height: i?.naturalHeight || 1 }; p.setAttribute('viewBox', `0 0 ${size.width} ${size.height}`); layer = node('g', {}, p); rest() })
  else if (was) requestAnimationFrame(() => find('[data-media-view] [data-act="media-ink"]')?.focus({ preventScroll: true }))
}
const spot = e => { const r = pad().getBoundingClientRect(), k = size.width / r.width; return { x: Math.round((e.clientX - r.left) * k * 10) / 10, y: Math.round((e.clientY - r.top) * k * 10) / 10, k } }
addEventListener('pointerdown', e => {
  const p = e.target.closest?.('[data-ink]'); if (!p) return; if (e.button || saving || live || !layer) return
  rest(); e.preventDefault(); const { x, y, k } = spot(e), tool = p.dataset.ink
  if (tool === 'erase') { const id = e.target.dataset?.arrow, i = marks.findLastIndex(m => m.kind === 'arrow' ? id === String(m.id) : id === undefined && x >= m.box.x && x <= m.box.x + m.box.width && y >= m.box.y && y <= m.box.y + m.box.height); if (i >= 0) commit(marks.filter((_, n) => n !== i)); return }
  if (tool === 'text') {
    settle(); label = { x, y, ...inks(p.dataset.color), size: 20 * k, mark: null }; const left = x / size.width * 100, top = y / size.height * 100
    app.event('media-ink-label', '', `left:clamp(0px, ${left}%, calc(100% - 12rem));top:${y > size.height / 2 ? `max(0px, calc(${top}% - 2.25rem))` : `calc(${top}% + 1.75rem)`}`); tell()
    return requestAnimationFrame(() => { const b = find('[data-ink-label]'); if (b) { b.value = ''; b.focus({ preventScroll: true }) } })
  }
  p.setPointerCapture(e.pointerId); const color = solid(p.dataset.color), width = 4 * k, group = node('g', { stroke: color, 'stroke-width': width }, layer)
  live = { kind: tool, id: e.pointerId, color, width, g: start({ x, y }), whole: [], group, path: node('path', {}, group) }; tell()
}, true)
addEventListener('pointermove', e => {
  if (!live || live.id !== e.pointerId || !pad()) return; const { x, y } = spot(e)
  if (live.kind === 'arrow') return live.path.setAttribute('d', arrow(live.g.points[0], { x, y }, live.width) ?? '')
  const w = grow(live.g, { x, y }); if (w) { live.path.setAttribute('d', w); live.whole.push(w); live.path = node('path', {}, live.group) } live.path.setAttribute('d', open(live.g))
})
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(k, e => {
  const a = live; if (!a || a.id !== e.pointerId) return; live = null; a.group.remove(); if (!pad()) return
  const path = a.kind === 'arrow' ? e.type === 'pointerup' && arrow(a.g.points[0], spot(e), a.width) : a.g.points.length > 1 && [...a.whole, open(a.g)].join(' '); if (!path) return tell()
  commit([...marks, { kind: a.kind, id: ++ids, color: a.color, width: a.width, path, ...(a.kind === 'arrow' ? {} : { box: around(a.g, a.width) }) }])
}, true)
addEventListener('input', e => { if (!e.target.closest?.('[data-ink-label]') || !label) return; e.stopImmediatePropagation(); label.mark = place(label, e.target.value); paint(); tell() }, true)
addEventListener('click', e => {
  const b = key && e.target.closest?.('[data-act^="media-ink-"]'); if (!b) return; const what = b.dataset.act
  if (what === 'media-ink-done') finish(); else if (what === 'media-ink-back') back(); else if (what === 'media-ink-tool') { settle(); return } else if (what === 'media-ink-color') { if (label) { Object.assign(label, inks(b.dataset.id)); if (label.mark) Object.assign(label.mark, inks(b.dataset.id)); paint() } return } else return
  e.stopImmediatePropagation()
}, true)
const TOOLS = { d: 'draw', e: 'erase', a: 'arrow', t: 'text' }
// On a keyboard without Latin letters the key's place counts.
const letter = e => e.getModifierState?.('AltGraph') && !/^[a-z0-9]$/i.test(e.key) ? null : (/^[\p{L}\p{M}]+$/u.test(e.key) && !/\p{Script=Latin}/u.test(e.key) ? e.code?.match(/^Key([A-Z])$/)?.[1]?.toLowerCase() : undefined) ?? e.key.toLowerCase()
addEventListener('keydown', e => {
  if (!key || !pad() || e.key === 'Tab') return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }, typing = e.target.matches?.('[data-ink-label]')
  if (e.isComposing || e.keyCode === 229) return e.stopImmediatePropagation()
  if (e.key === 'Escape') { stop(); if (find('[role=menu]')) return app.event('layer-close'); if (label) { drop(); return rest() } return app.event('media-ink-off') }
  if (typing) { if (e.key !== 'Enter') return e.stopImmediatePropagation(); stop(); settle(); return rest() }
  const mac = /Mac/.test(navigator.platform), mod = mac ? e.metaKey : e.ctrlKey, other = mac ? e.ctrlKey : e.metaKey
  if (mod && !other && !e.altKey && !e.shiftKey && letter(e) === 'z') { stop(); return back() }
  // In the row of colours the arrows pick the next one, and do not turn to another picture.
  const dot = e.target.closest?.('[data-act="media-ink-color"]'), way = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]
  if (dot && way && !(e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)) { stop(); const row = [...dot.parentElement.querySelectorAll('[role=radio]')], to = row[(row.indexOf(dot) + way + row.length) % row.length]; to.focus(); return to.click() }
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || /^Arrow(Left|Right)$/.test(e.key)) return
  if (e.key === 'Enter' && e.target.localName !== 'button') { stop(); return finish() }
  const t = TOOLS[letter(e)]; if (t) { settle(); app.event('media-ink-tool', t) } if (e.key !== 'Enter' && e.key !== ' ') e.stopImmediatePropagation()
}, true)
