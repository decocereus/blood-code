// Typing in a file: a clear field lies over the coloured lines and says which of them changed. What a key does is worked out in src/panel_pen_do.blood; this file knows what is selected, puts the answer in as one step of the browser's undo, and draws extra carets and found places.
import { extra } from './main.js'
const app = window.bloodCode, mac = /Mac/.test(navigator.platform), find = s => document.querySelector(s)
const pen = e => e?.dataset?.pen === undefined ? null : e, now = () => pen(document.activeElement) ?? find('[data-pen]'); export const lines = (t, n) => { let k = 0, i = -1; while ((i = t.indexOf('\n', i + 1)) >= 0 && i < n) k++; return k }
export const code = f => f.parentElement.querySelector('diffs-container')?.shadowRoot, put = (e, v) => { e.preventDefault(); e.stopImmediatePropagation(); return v }
// The browser holds one selection. The others are [from, to, backwards] in `f.more`.
let pressed = false; const last = f => [f.selectionStart, f.selectionEnd, f.selectionDirection === 'backward' || pressed && f.selectionStart < f.from && f.selectionEnd <= f.from ? 1 : 0]; export const all = f => [...f.more ?? [], last(f)], row = f => { const n = lines(f.value, last(f)[2] ? f.selectionStart : f.selectionEnd) + 1; if (n !== f.row) { f.row = n; app.event('panel-pen-row', f.dataset.pen, String(n)) } }
const hold = (f, list) => { f.more = list.slice(0, -1); const [a, b, back] = list.at(-1); f.setSelectionRange(a, b, back ? 'backward' : 'forward'); f.mine = `${a} ${b}`; row(f); draw(f) }
const see = (f, at, middle) => app.event('panel-pen-see', f.dataset.pen, `${lines(f.value, at)} ${middle ? 1 : 0}`)
let answer = null, clip = null
extra['panel-pen-put'] = v => { answer = v }; extra['panel-pen-clip'] = v => { clip = v.split('\0') }
const swap = (f, a, b, text) => { f.setSelectionRange(a, b); document.execCommand(text ? 'insertText' : 'delete', false, text) }
function ask(f, what, texts = ['']) {
  answer = null; app.event('panel-pen-key', f.dataset.pen, `${what} ${all(f).map(s => s.join()).join(';')}\n${texts.join('\0')}`); if (answer === null) return
  const cut = answer.indexOf('\n'), [edits, a, b, sels] = answer.slice(0, cut).split(' '), was = f.value, before = all(f); let to = sels.split(';').map(s => s.split(',').map(Number)); f.more = []
  if (edits === '1' && (a !== b || cut + 1 < answer.length)) { swap(f, +a, +b, answer.slice(cut + 1)); (f.past ??= []).push([was, f.value, before, to]); if (f.past.length > 60) f.past.shift() }
  hold(f, to); const s = to.at(-1); see(f, s[2] ? s[0] : s[1])
}
document.addEventListener('input', e => { const f = pen(e.target); if (!f) return; e.stopImmediatePropagation(); const a = f.was ?? '', b = f.value, m = Math.min(a.length, b.length); if (a === b) return; let i = 0, j = 0
  while (i < m && a[i] === b[i]) i++; while (j < m - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++
  // Where it was typed: the caret stands behind it. Equal letters around it would say something else.
  let z = f.selectionEnd, y = a.length - b.length + z; if (y < 0 || a.slice(y) !== b.slice(z)) { z = b.length - j; y = a.length - j } const x = Math.min(i, y, z), spot = n => `${lines(a, n)} ${n - (n ? a.lastIndexOf('\n', n - 1) + 1 : 0)}`, flag = v => v ? 1 : 0, how = `${spot(x)} ${spot(y)} ${flag(x === z)} ${flag(b[z - 1] === '\n' && z > x)} ${flag(z === b.length || b[z] === '\n')} ${flag(/^history/.test(e.inputType))}`
  i = i ? a.lastIndexOf('\n', i - 1) + 1 : 0; const k = a.indexOf('\n', a.length - j), tail = k < 0 ? 0 : a.length - k; f.was = b
  app.event('panel-pen', f.dataset.pen, `${lines(a, i)} ${lines(a.slice(i, a.length - tail), Infinity) + 1} ${how}\n${b.slice(i, b.length - tail)}`); row(f); if (f.hunt) seek(f, false)
  // Undo and redo bring back the carets that stood there.
  const back = e.inputType === 'historyUndo', p = (back || e.inputType === 'historyRedo') && f.past?.findLast(p => back ? p[0] === b && p[1] === a : p[0] === a && p[1] === b); if (p) queueMicrotask(() => hold(f, p[back ? 2 : 3])) }, true)
document.addEventListener('selectionchange', () => { const f = pen(document.activeElement); if (!f) return; if (f.more?.length && !f.kept && f.mine !== `${f.selectionStart} ${f.selectionEnd}`) f.more = []; row(f) })
const keys = { 'p/': 'comment', 'saa': 'block', 'pEnter': 'below', 'aArrowUp': 'up', 'aArrowDown': 'down', 'saArrowUp': 'copy-up', 'saArrowDown': 'copy-down', 'Tab': 'in', 'sTab': 'out', 'pd': 'next', 'pf': 'find', 'paf': 'replace', 'Escape': 'one', 'pg': '1', 'spg': '-1', ...mac ? { 'ck': 'kill', 'cap': 'up', 'can': 'down' } : {} }
const steps = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Home: 'home', End: 'end' }, by = { Slash: '/', BracketLeft: '[', BracketRight: ']' }
const words = (f, s) => { if (s[0] !== s[1]) return s; const t = f.value, a = s[0] ? t.lastIndexOf('\n', s[0] - 1) + 1 : 0, e = t.indexOf('\n', s[0]), line = t.slice(a, e < 0 ? t.length : e); for (const w of new Intl.Segmenter(undefined, { granularity: 'word' }).segment(line)) if (w.isWordLike && s[0] - a >= w.index && s[0] - a <= w.index + w.segment.length) return [a + w.index, a + w.index + w.segment.length, 0]; return s }
addEventListener('keydown', e => {
  const t = e.composedPath()[0]; if (e.isComposing || e.keyCode === 229) return; const p = mac ? e.metaKey : e.ctrlKey, k = e.key.length > 1 ? e.key : by[e.code] ?? (/^Key/.test(e.code) ? e.code[3].toLowerCase() : e.key), name = `${e.shiftKey ? 's' : ''}${p ? 'p' : ''}${mac && e.ctrlKey ? 'c' : ''}${e.altKey ? 'a' : ''}${k}`
  if (/^panel-find(-to)?$/.test(t?.dataset?.input)) {
    const what = name === 'Escape' ? 'panel-find-close' : /^s?Enter$/.test(name) ? t.dataset.input === 'panel-find' ? 'panel-find-go' : 'panel-find-put' : /^s?pg$/.test(name) ? 'panel-find-go' : name === 'pf' || name === 'paf' ? 'panel-find-open' : ''
    if (what) { put(e); app.event(what, what === 'panel-find-put' ? 'one' : e.shiftKey ? '-1' : '1', name === 'paf' ? 'replace' : 'find') } else if (!e.metaKey && !e.ctrlKey) e.stopImmediatePropagation()
    return
  }
  const f = pen(t); if (!f) return; const what = keys[name], many = f.more?.length
  if (what === 'find' || what === 'replace') { const s = words(f, last(f)), q = f.value.slice(s[0], s[1]); return put(e, app.event('panel-find-open', '', `${what}\n${q.includes('\n') ? '' : q}`)) }
  if (what === '1' || what === '-1') { if (f.hunt) put(e, app.event('panel-find-go', what)); return }
  // To an end of the text, with or without what lies between.
  const far = /^(s?)p(Home|End|ArrowUp|ArrowDown|a)$/.exec(name); if (far && (mac || k === 'Home' || k === 'End' || k === 'a')) { const z = f.value.length, s = last(f), to = /Home|Up/.test(k) ? 0 : z, from = s[2] ? s[1] : s[0]; put(e, hold(f, [k === 'a' ? [0, z, 0] : far[1] ? [Math.min(from, to), Math.max(from, to), to < from ? 1 : 0] : [to, to, 0]])); if (k !== 'a') see(f, to); return }
  if (what === 'one') { put(e); if (f.hunt) app.event('panel-find-close'); const s = last(f); if (many) hold(f, [s]); else if (s[0] !== s[1]) { const at = s[2] ? s[0] : s[1]; hold(f, [[at, at, 0]]) } return }
  // The reader's own table comes first; this one only takes keys it leaves.
  if (what === 'next' && extra.keyTake?.(e)) return
  if (what === 'next') { put(e); const list = all(f); if (list.some(s => s[0] === s[1])) return hold(f, list.map(s => words(f, s))); return ask(f, 'next') }
  if (what) return put(e, ask(f, what))
  if (name === 'Enter') return put(e, ask(f, 'type', ['\n']))
  if (many && steps[k] && !(e.ctrlKey && mac)) { const s = steps[k], side = s === 'left' || s === 'right'; if (p && !side) return; put(e, ask(f, (e.shiftKey ? 'wide-' : 'go-') + (p ? s === 'left' ? 'home' : 'end' : e.altKey && side ? 'word-' + s : s))) }
}, true)
const gone = { deleteContentBackward: 'back', deleteContentForward: 'fore', deleteWordBackward: 'word', deleteSoftLineBackward: 'line', deleteHardLineBackward: 'line', deleteSoftLineForward: 'kill', deleteHardLineForward: 'kill' }
document.addEventListener('beforeinput', e => {
  const f = pen(e.target); if (!f || e.isComposing) return; const many = f.more?.length, kind = e.inputType, [a, b] = last(f)
  if (kind === 'insertText' && e.data && (many || a !== b && '\'"`{[<('.includes(e.data))) return put(e, ask(f, 'type', [e.data]))
  if (kind === 'deleteContentBackward' && (many || a === b && a > 1 && f.value.slice(a - 2, a) === '  ')) return put(e, ask(f, 'back'))
  if (many && gone[kind]) return put(e, ask(f, gone[kind]))
  if (kind === 'insertFromPaste' && many && e.data != null) { const t = e.data.replace(/\r\n?/g, '\n'); put(e, ask(f, 'type', clip && clip[0] === t && clip.length === many + 2 ? clip.slice(1) : [t])) }
}, true)
// Copying with only a caret takes its line, as in other editors.
for (const type of ['copy', 'cut']) document.addEventListener(type, e => { const f = pen(e.target); if (!f) return; const [a, b] = last(f); if (!f.more?.length && a !== b) return; clip = null; ask(f, type); if (clip) { e.clipboardData.setData('text/plain', clip[0]); put(e) } }, true)
// ⌘ and a click add a caret; ⌥ and a drag select a column.
document.addEventListener('pointerdown', e => {
  const f = pen(e.target); if (!f || e.button) return; const add = (mac ? e.metaKey : e.ctrlKey) && !e.altKey && !e.shiftKey, col = e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey
  if (add) { const kept = all(f); f.kept = true; const done = () => setTimeout(() => { f.kept = false; const s = last(f), same = kept.findIndex(k => k[0] === s[0] && k[1] === s[1]); hold(f, same >= 0 && kept.length > 1 ? kept.toSpliced(same, 1) : [...kept.filter(k => k[1] < s[0] || k[0] > s[1]), s]) }); addEventListener('pointerup', done, { once: true }) }
  else if (col) {
    const at = m => { const p = document.caretPositionFromPoint(m.clientX, m.clientY), o = p?.offsetNode === f || f.contains(p?.offsetNode) ? p.offset : null; if (o === null) return null; const from = o ? f.value.lastIndexOf('\n', o - 1) + 1 : 0; return [lines(f.value, from), o - from] }, one = at(e); if (!one) return
    const move = m => { const two = at(m); if (!two) return; const rows = f.value.split('\n'), [r0, r1] = [Math.min(one[0], two[0]), Math.max(one[0], two[0])], [c0, c1] = [Math.min(one[1], two[1]), Math.max(one[1], two[1])], list = []; let o = 0; rows.forEach((t, i) => { if (i >= r0 && i <= r1 && (t.length >= c0 || c0 === c1)) list.push([o + Math.min(c0, t.length), o + Math.min(c1, t.length), two[1] < one[1] ? 1 : 0]); o += t.length + 1 }); if (two[0] < one[0]) list.reverse(); if (list.length) { f.kept = true; hold(f, list) } }
    const stop = () => { removeEventListener('pointermove', move); setTimeout(() => { f.kept = false }) }; addEventListener('pointermove', move); addEventListener('pointerup', stop, { once: true })
  }
}, true)
for (const [type, on] of [['focusin', '1'], ['focusout', '']]) document.addEventListener(type, e => { const f = pen(e.target); if (f) queueMicrotask(() => { app.event('panel-pen-live', f.dataset.pen, on); draw(f) }) })
// Search. Every line on its own, as Pierre's editor does it.
const APART = '`~!@#$%^&*()-=+[{]}\\|;:\'",.<>/?', edge = c => c === undefined || c.charCodeAt(0) <= 32 || c.charCodeAt(0) === 127 || APART.includes(c)
const rule = h => new RegExp(h.rule ? h.text : h.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), `g${h.letter ? '' : 'i'}${h.rule ? 'm' : ''}`)
function places(f) {
  const h = f.hunt, out = [], t = f.value; if (!h.text || /[\n\r]/.test(h.text) || h.rule && /\\[nr]/.test(h.text)) return out; let re; try { re = rule(h) } catch { return out }
  let o = 0; for (const line of t.split('\n')) { re.lastIndex = 0; for (let m; m = re.exec(line);) { const n = m[0].length; if (!n) { re.lastIndex++; continue } const a = o + m.index; if (!h.word || edge(t[a - 1]) && edge(t[a + n])) out.push([a, a + n]); if (out.length >= 1e5) return out } o += line.length + 1 }
  return out
}
// The first found place that can be seen now, or else the first below.
const nearest = f => { const box = f.closest('[data-watch]').getBoundingClientRect(), rows = [...code(f)?.querySelectorAll('[data-line]') ?? []], top = rows.find(r => r.getBoundingClientRect().top >= box.top - 1), from = Number(top?.dataset.line ?? 1) - 1; let o = 0; const t = f.value; for (let i = 0; i < from; i++) o = t.indexOf('\n', o) + 1; const k = f.hunt.all.findIndex(m => m[0] >= o); return k < 0 ? 0 : k }
const found = f => { const h = f.hunt; queueMicrotask(() => { if (f.hunt === h) app.event('panel-found', '', `${h.all.length} ${h.at}`) }) }
function seek(f, go, after) {
  const h = f.hunt, was = h.all?.[h.at]; h.all = places(f); h.at = !h.all.length ? -1 : go ? after === undefined ? nearest(f) : h.all.findIndex(m => m[0] >= after) : was ? h.all.findIndex(m => m[0] === was[0] && m[1] === was[1]) : -1
  if (go && h.at >= 0) queueMicrotask(() => see(f, h.all[h.at][0], true)); draw(f); found(f)
}
Object.assign(extra, {
  'panel-find': v => { const f = now(), cut = v.indexOf('\n'); if (!f) return; f.hunt = { letter: v[0] === '1', word: v[1] === '1', rule: v[2] === '1', text: v.slice(cut + 1) }; seek(f, true) },
  'panel-find-go': d => { const f = now(), h = f?.hunt, n = h?.all?.length; if (!n) return; h.at = h.at < 0 ? d < 0 ? n - 1 : 0 : (h.at + +d + n) % n; queueMicrotask(() => see(f, h.all[h.at][0], true)); draw(f); found(f) },
  'panel-find-put': v => queueMicrotask(() => {
    const f = now(), h = f?.hunt, cut = v.indexOf('\n'), to = v.slice(cut + 1); if (!h?.all.length) return; if (h.at < 0) h.at = 0; const list = v.slice(0, cut) === 'one' ? [h.all[h.at]] : h.all, re = rule(h), t = f.value
    const said = m => { if (!h.rule) return to; const a = m[0] ? t.lastIndexOf('\n', m[0] - 1) + 1 : 0, e = t.indexOf('\n', a), line = t.slice(a, e < 0 ? t.length : e); re.lastIndex = m[0] - a; const g = re.exec(line); return !g || g.index !== m[0] - a ? to : to.replace(/\$([$&]|\d+)/g, (_, x) => x === '$' ? '$' : x === '&' ? g[0] : g[+x] ?? '') }
    let text = '', at = list[0][0], keep = last(f), move = 0; for (const m of list) { const s = said(m); text += t.slice(at, m[0]) + s; at = m[1]; if (m[1] <= keep[0]) move += s.length - m[1] + m[0] }
    const back = document.activeElement, inner = back?.shadowRoot?.activeElement?.shadowRoot?.activeElement ?? back; h.at = -1; f.focus({ preventScroll: true }); f.more = []; swap(f, list[0][0], at, text); const end = list[0][0] + text.length; hold(f, [[keep[0] + move, keep[0] + move, 0]]); inner?.focus({ preventScroll: true }); seek(f, true, list.length > 1 || v.startsWith('all') ? undefined : end)
  }),
  'panel-find-shut': () => { const f = now(); if (!f) return; f.hunt = null; draw(f); queueMicrotask(() => f.focus({ preventScroll: true })) },
  'panel-find-focus': k => requestAnimationFrame(() => { const f = now(), i = f && code(f)?.querySelector('x-find')?.shadowRoot?.querySelector(`[data-input="${k}"]`); i?.focus({ preventScroll: true }); i?.select() }),
  'panel-pen-top': y => requestAnimationFrame(() => { const w = now()?.closest('[data-watch]'); if (w) { w.scrollTop = +y; w.dispatchEvent(new Event('scroll')) } }),
  'panel-pen-text': v => { const a = v.indexOf(' '), b = v.indexOf('\n'), f = find(`[data-pen="${CSS.escape(v.slice(a + 1, b))}"]`); if (!f) return; const live = document.activeElement === f, at = f.selectionStart; f.value = f.was = v.slice(b + 1); f.turn = v.slice(0, a); f.more = []; f.past = []; if (live) f.setSelectionRange(at, at); if (f.hunt) queueMicrotask(() => seek(f, false)) },
})
document.addEventListener('input', e => { const i = e.composedPath()[0]; if (/^panel-find(-to)?$/.test(i?.dataset?.input) && i.getRootNode() instanceof ShadowRoot) { e.stopImmediatePropagation(); app.event(i.dataset.input, '', i.value) } }, true)
// Found places are coloured in the text. What is selected and the carets lie behind and over it, drawn as the original editor draws them: round outside, hollow inside, one letter more where a line break is in it.
const ink = {}, behind = new CSSStyleSheet(); behind.replaceSync(`[data-code]{position:relative;isolation:isolate}[data-content]{background-color:#0000!important}[data-line]{background-color:#0000!important}[data-line]:after{content:"";z-index:-20;background-color:var(--diffs-line-bg,var(--diffs-bg));pointer-events:none;position:absolute;inset:0}:host([data-spread]) [data-line][data-editor-active-line]:after{background-color:var(--diffs-bg)}
[data-pen-over]{display:contents}[data-pen-over]>*{position:absolute;top:0;left:0;height:20px;pointer-events:none}[data-range]{z-index:-10;background-color:#009fff4d}[data-corner]{width:100%;height:100%;background-color:var(--corner,var(--diffs-bg))}[data-bar]{z-index:2;width:2px;background-color:#009fff;visibility:hidden;animation:pen-blink 1.2s .8s infinite}[data-pen-over=on] [data-bar]{visibility:visible}
.tl{border-top-left-radius:3px}.tr{border-top-right-radius:3px}.bl{border-bottom-left-radius:3px}.br{border-bottom-right-radius:3px}@keyframes pen-blink{0%{opacity:1}50%{opacity:0}to{opacity:1}}`)
if (CSS.highlights) { for (const [k, n] of [['match', 'diffs-search-match'], ['current', 'diffs-search-current']]) CSS.highlights.set(n, ink[k] = new Highlight()); ink.current.priority = 1 }
export function span(line, a, b) { const w = document.createTreeWalker(line, NodeFilter.SHOW_TEXT), r = document.createRange(); let o = 0, on = false, n; r.selectNodeContents(line); r.collapse(true); while (n = w.nextNode()) { const e = o + n.data.length; if (!on && a <= e) { r.setStart(n, a - o); on = true } if (b <= e) { r.setEnd(n, b - o); return r } o = e } if (on) r.setEnd(line, line.childNodes.length); return r }
const ruler = document.createElement('canvas').getContext('2d'); let ruled = '', letter = 8
document.fonts.addEventListener('loadingdone', () => { ruled = ''; const f = now(); if (f) draw(f) })
const at = (x, y) => `transform:translate(${x}px,${y}px)`
function draw(f) {
  for (const k in ink) ink[k].clear(); const root = code(f), h = f.hunt, list = all(f); if (!root) return; const box = root.querySelector('[data-code]'); if (!box) return
  if (!root.adoptedStyleSheets.includes(behind)) root.adoptedStyleSheets.push(behind)
  let over = root.querySelector('[data-pen-over]'); if (over?.parentNode !== box) { over?.remove(); over = document.createElement('div'); over.contentEditable = false; box.append(over) } over.dataset.penOver = document.activeElement === f ? 'on' : ''
  root.host.toggleAttribute('data-spread', list.some(r => r[1] > r[0])); const face = getComputedStyle(f).font; if (face !== ruled) { ruler.font = ruled = face; letter = ruler.measureText('0').width }
  const rows = [...root.querySelectorAll('[data-content] > [data-line]')], first = Number(rows[0]?.dataset.line ?? 1) - 1, t = f.value; let o = 0; for (let i = 0; i < first; i++) o = t.indexOf('\n', o) + 1
  const frame = box.getBoundingClientRect(), fx = frame.left - box.scrollLeft, fy = frame.top, out = [], was = list.map(() => null), carets = new Set(); let k = h?.all?.findIndex(m => m[1] > o) ?? -1; if (k < 0) k = Infinity
  const corner = (r, x, c) => { const two = out.find(q => q.at && Math.abs(q.at[0] - x) < .6 && q.at[1] === r.y); if (two) two.c += ' ' + c; else out.push({ at: [x, r.y], c, own: r.line.dataset.selectedLine !== undefined ? `;--corner:${getComputedStyle(r.line).getPropertyValue('--diffs-line-bg')}` : '' }) }
  for (const line of rows) { const n = t.indexOf('\n', o), end = n < 0 ? t.length : n
    for (; h?.all && k < h.all.length && h.all[k][0] < end; k++) (k === h.at ? ink.current : ink.match)?.add(span(line, h.all[k][0] - o, Math.min(h.all[k][1], end) - o))
    let place = null
    for (const [i, [a, b, back]] of list.entries()) { if (b < o || a > end) continue; place ??= line.getBoundingClientRect(); const top = place.top - fy, start = place.left - fx + letter
      const point = c => { const q = end > o ? [...span(line, c - o, c - o).getClientRects()].at(-1) : null; return q ? [q.left - fx, Math.max(0, Math.floor((q.top + q.height / 2 - place.top) / 20))] : [start, 0] }
      if (b > a) { const from = Math.max(a, o), to = Math.min(b, end), parts = new Map(); if (to > from) for (const q of span(line, from - o, to - o).getClientRects()) { const r = Math.floor((q.top + q.height / 2 - place.top) / 20), p = parts.get(r); parts.set(r, p ? [Math.min(p[0], q.left - fx), Math.max(p[1], q.right - fx)] : [q.left - fx, q.right - fx]) }
        if (b > end) { const r = parts.size ? Math.max(...parts.keys()) : point(from)[1], p = parts.get(r) ?? [point(from)[0], point(from)[0]]; parts.set(r, [p[0], p[1] + letter]) }
        for (const [r, [x, e]] of [...parts].sort((p, q) => p[0] - q[0])) { if (e - x < .1) continue; const me = { line, y: top + r * 20, x, e, round: new Set(['tl', 'tr', 'bl', 'br']) }, up = was[i]
          if (up && e > up.x + .6) { if (up.x > x + .1) corner(up, up.x - letter, 'br'); else me.round.delete('tl'); up.round.delete('bl'); if (e >= up.e - .1) up.round.delete('br'); if (e > up.e + .1) corner(up, up.e, 'bl'); else me.round.delete('tr'); if (e < up.e - .1) corner(me, e, 'tl') }
          out.push(me); was[i] = me } }
      const c = back ? a : b; if (c >= o && c <= end && !carets.has(c)) { carets.add(c); const [x, r] = point(c); out.push(`<div data-bar style="${at(x - 1, top + r * 20)}"></div>`) } }
    o = end + 1 }
  over.innerHTML = out.map(r => typeof r === 'string' ? r : r.at ? `<div data-range style="width:${letter}px;${at(...r.at)}${r.own}"><div data-corner class="${r.c}"></div></div>` : `<div data-range class="${[...r.round].join(' ')}" style="width:${r.e - r.x}px;${at(r.x, r.y)}"></div>`).join('')
}
// Notes part the coloured lines, and a field cannot have holes. So the field lies over one stretch of them at a time: the one under the pointer, or else the caret's.
const bare = new CSSStyleSheet(); bare.replaceSync('[data-pen]::selection{color:transparent!important;background-color:transparent!important}'); document.adoptedStyleSheets.push(bare)
const part = (f, k) => { f.part = k; let y = 0; for (let i = 0; i < k; i++) y += f.gaps[i][2]; f.style.transform = `translateY(${y}px)`; f.style.clipPath = `inset(${k ? f.gaps[k - 1][1] : 0}px 0 ${k < f.gaps.length ? Math.max(0, f.offsetHeight - f.gaps[k][1]) : 0}px 0)` }
const home = f => { const s = last(f), n = lines(f.value, s[2] ? s[0] : s[1]) + 1; part(f, f.gaps.filter(g => g[0] < n).length) }
const under = e => { const f = find('[data-pen]'); if (!f?.gaps?.length) return; if (!pressed && !f.parentElement.contains(e.target)) return; let y = e.clientY - f.parentElement.getBoundingClientRect().top - 8, k = 0; for (const [, at, tall] of f.gaps) { if (y < at) break; if (y < at + tall) { if (!pressed) return; break } y -= tall; k++ } if (k !== f.part) part(f, k) }
document.addEventListener('pointermove', under, true); document.addEventListener('pointerdown', e => { under(e); const f = pen(e.target); pressed = f !== null; if (f) { const p = document.caretPositionFromPoint(e.clientX, e.clientY); f.from = e.shiftKey ? last(f)[2] ? f.selectionEnd : f.selectionStart : p?.offsetNode === f ? p.offset : NaN } }, true)
// A Mac forgets which end of a dragged selection moves; the keys that follow need it.
addEventListener('pointerup', () => { const f = pressed && pen(document.activeElement); if (f && f.selectionEnd > f.selectionStart && f.selectionDirection === 'none') f.setSelectionRange(f.selectionStart, f.selectionEnd, last(f)[2] ? 'backward' : 'forward'); pressed = false }, true)
document.addEventListener('selectionchange', () => { const f = pen(document.activeElement); if (!f) return; if (f.gaps?.length && !pressed) home(f); draw(f) })
export const lay = f => { const r = f.parentElement, c = r.querySelector('diffs-container')?.shadowRoot?.querySelector('[data-content]'), box = c?.closest('[data-code]'); if (!c) return
  const left = c.offsetLeft; r.style.setProperty('--pen-left', left + 'px'); r.style.setProperty('--pen-width', (r.clientWidth - left) + 'px'); f.onscroll = () => { box.scrollLeft = f.scrollLeft; draw(f) }
  f.gaps = f.dataset.gaps ? f.dataset.gaps.split(';').map(g => g.split(' ').map(Number)) : []; if (f.gaps.length) part(f, Math.min(f.part ?? 0, f.gaps.length)); else if (f.part !== undefined) { f.part = undefined; f.style.transform = f.style.clipPath = '' }
  if (f.turn !== f.dataset.turn) queueMicrotask(() => app.event('panel-pen-want', f.dataset.pen)); draw(f) }
