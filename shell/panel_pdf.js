// Draws a PDF with PDF.js (shell/panel_pdfjs.js, Mozilla, Apache-2.0) into <x-pdf>. The bar above it is Blood's (src/panel_look.blood).
import * as lib from './panel_pdfjs.js'; import { pinch } from './panel_pinch.js'
lib.GlobalWorkerOptions.workerSrc = new URL('./panel_pdfjs_worker.js', import.meta.url).href
const css = new CSSStyleSheet(); css.replaceSync(`/* TextLayer geometry follows PDF.js' text layer contract (Apache-2.0). */
[data-pdf-text]{position:absolute;inset:0;overflow:clip;line-height:1;text-align:initial;text-size-adjust:none;forced-color-adjust:none;transform-origin:0 0;--min-font-size:1;--text-scale-factor:calc(var(--total-scale-factor) * var(--min-font-size));--min-font-size-inv:calc(1 / var(--min-font-size));--scale-round-x:1px;--scale-round-y:1px}
[data-pdf-text] :is(span,br){color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0 0;user-select:text}
[data-pdf-text]>:not(.markedContent),[data-pdf-text] .markedContent span:not(.markedContent){--font-height:0;--scale-x:1;--rotate:0deg;font-size:calc(var(--text-scale-factor) * var(--font-height));transform:rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv))}
[data-pdf-text] .markedContent{display:contents}[data-pdf-text] ::selection{background:#4a90e266}[data-pdf-text] .found{background:#ffc80066!important}`)
document.adoptedStyleSheets.push(css)
const app = window.bloodCode, all = new Map()
// Text as it is searched, by the rules of PDF.js: a word cut at the end of a line is whole again, and any white space is one blank.
const plain = t => t.replace(/\u00ad/g, '').toLowerCase().replace(/[\uff10-\uff19\uff41-\uff5a\ufb00-\ufb06]/g, c => c.normalize('NFKC')).normalize('NFC').replace(/i\u0307/g, 'i').normalize('NFC').replace(/ς/g, 'σ').replace(/[\u2010\u2011]/g, '-').replace(/[\u2018-\u201b]/g, "'").replace(/[\u201c-\u201f]/g, '"').replace(/¼/g, '1/4').replace(/½/g, '1/2').replace(/¾/g, '3/4')
// "Wi-" and "Fi" keep their hyphen. Looked for while capitals can still be told.
const NAME = /(?<=\p{Ll}\p{M}*[-\u2010\u2011])\n(?=\p{Lu})/gu, KANA = '[\\p{Ideographic}\\u3005\\u303b\\u3040-\\u30ff\\u31f0-\\u31ff\\uff66-\\uff9f]', EAST = new RegExp(`(${KANA})\n(?=${KANA})`, 'gu')
export const fold = t => plain(t.replace(NAME, '')).replace(EAST, '$1').replace(/(?<=\p{L}\p{M}*)-\n(?=\p{L})/gu, '').replace(/\S-(?:\n-)*\n/gu, m => m.replace(/\n/g, '')).replace(/\s+/g, ' ')
const asked = t => { const q = plain(t).replace(/\s+/g, ' '); return q.trim() ? q : '' }
// A letter with the accents after it, or a Korean syllable in its parts: they become one sign together.
const SIGN = /^[^][\p{M}\u1160-\u11ff]*/u
// Which of the pieces of a page hold a part of a match. How long the text is up to each piece says whose a place in it is.
export const holds = (runs, query) => {
  const q = asked(query), all = runs.join(''), hit = runs.map(() => false); if (!q) return hit
  const text = fold(all); if (!text.includes(q)) return hit
  // Every sign keeps its place while it is folded one at a time; what the rules join is left out.
  const own = [], out = []; let from = 0; const gone = new Set([...all.matchAll(NAME)].map(m => m.index)); runs.forEach((r, i) => { for (let k = 0; k < r.length;) { const c = SIGN.exec(r.slice(k, k + 40))[0]; if (!gone.has(from + k)) for (const x of plain(c)) { out.push(x); own.push(i) } k += c.length } from += r.length })
  let t = '', base = ''; const who = [], east = new RegExp(KANA, 'u'), letter = /\p{L}/u
  for (let i = 0; i < out.length; i++) {
    const c = out[i], last = t.at(-1) ?? ''
    if (c === '\n' && (east.test(last) && east.test(out[i + 1] ?? '') || out[i - 1] === '-' && /\S/.test(t.at(-2) ?? ' '))) continue
    if (/\s/.test(c)) { if (last !== ' ') { t += ' '; base = ' '; who.push(own[i]) } } else if (c === '-' && out[i + 1] === '\n' && letter.test(base) && letter.test(out[i + 2] ?? '')) i++
    else { t += c; if (!/\p{M}/u.test(c)) base = c; for (let u = 0; u < c.length; u++) who.push(own[i]) }
  }
  for (let at = t.indexOf(q); at >= 0; at = t.indexOf(q, at + q.length)) for (let u = at; u < at + q.length; u++) hit[who[u]] = true
  return hit
}
export function show(e) {
  const key = e.dataset.key, say = (what, t = '') => app.event('panel-look', key, what + '\n' + t), v = { e, key, zoom: 0, at: 0, find: '', hits: [], hit: 0, boxes: [], sizes: [] }; all.set(key, v)
  const task = lib.getDocument({ url: e.dataset.src, isEvalSupported: false, enableXfa: false }), room = () => Math.max(120, e.clientWidth - 32), scale = i => v.zoom || room() / v.sizes[i].width
  const top = i => v.boxes[i]?.offsetTop ?? 0, seen = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) isIntersecting ? draw(target.i) : wipe(target.i) }, { root: e, rootMargin: '600px' })
  let doc, note = '', gone = false; const wait = new ResizeObserver(() => { if (doc && !v.zoom) lay() })
  const tellAt = () => { const y = e.scrollTop + e.clientHeight / 3; let i = 0; while (i + 1 < v.boxes.length && top(i + 1) <= y) i++; v.at = i; const now = `${i + 1} ${v.boxes.length} ${Math.round(scale(i) * 100)} ${v.zoom ? 0 : 1}`; if (now !== note) { note = now; say('page', now) } }
  const wipe = i => { const b = v.boxes[i]; b.now?.cancel?.(); b.now = null; b.replaceChildren() }
  const mark = i => { const l = v.boxes[i]?.querySelector('[data-pdf-text]'); if (!l) return; const all = [...l.querySelectorAll('span,br')].filter(s => !s.childElementCount), hit = holds(all.map(s => s.tagName === 'BR' ? '\n' : s.textContent), v.find); all.forEach((s, k) => s.classList.toggle('found', hit[k] && s.tagName !== 'BR')) }
  async function draw(i) {
    const b = v.boxes[i]; if (b.now || gone) return; const me = b.now = {}; const p = await doc.getPage(i + 1); if (b.now !== me) return
    const own = p.getViewport({ scale: 1 }); if (Math.abs(own.width - v.sizes[i].width) > .5 || Math.abs(own.height - v.sizes[i].height) > .5) { v.sizes[i] = own; size(i) }
    const s = scale(i), view = p.getViewport({ scale: s }), dpr = Math.min(devicePixelRatio || 1, 2), c = document.createElement('canvas'); c.width = Math.round(view.width * dpr); c.height = Math.round(view.height * dpr); c.style.cssText = 'display:block;width:100%;height:100%'
    const job = p.render({ canvas: c, viewport: view, transform: dpr === 1 ? undefined : [dpr, 0, 0, dpr, 0, 0] }); me.cancel = () => job.cancel(); try { await job.promise } catch { return } if (b.now !== me) return
    const l = document.createElement('div'); l.dataset.pdfText = ''; l.style.setProperty('--total-scale-factor', s); const layer = new lib.TextLayer({ textContentSource: p.streamTextContent(), container: l, viewport: view }); await layer.render().catch(() => { }); if (b.now !== me) return
    b.replaceChildren(c, l); for (const a of await p.getAnnotations().catch(() => [])) { if (a.subtype !== 'Link' || !a.url && !a.dest) continue; const r = view.convertToViewportRectangle(a.rect), k = document.createElement('a'); k.style.cssText = `position:absolute;left:${Math.min(r[0], r[2])}px;top:${Math.min(r[1], r[3])}px;width:${Math.abs(r[2] - r[0])}px;height:${Math.abs(r[3] - r[1])}px`; if (a.url && /^(https?|mailto):/.test(a.url)) { k.href = a.url; k.target = '_blank'; k.rel = 'noopener noreferrer' } else if (a.dest) { k.href = '#'; k.onclick = async e => { e.preventDefault(); e.stopPropagation(); const d = typeof a.dest === 'string' ? await doc.getDestination(a.dest) : a.dest; if (d) go(Number.isInteger(d[0]) ? d[0] : await doc.getPageIndex(d[0])) } } else continue; b.append(k) } mark(i)
  }
  const size = i => { const s = scale(i), b = v.boxes[i]; b.style.width = v.sizes[i].width * s + 'px'; b.style.height = v.sizes[i].height * s + 'px' }
  const lay = () => { const i = v.at, part = v.boxes[i] ? (e.scrollTop - top(i)) / (v.boxes[i].offsetHeight || 1) : 0; v.boxes.forEach((b, k) => { size(k); wipe(k); seen.unobserve(b); seen.observe(b) }); e.scrollTop = top(i) + part * v.boxes[i].offsetHeight; note = ''; tellAt() }
  // What is under the fingers stays there.
  const grow = (by, x, y) => {
    if (!doc) return; const was = scale(v.at); if (by === 1 || (by < 1 ? was <= .25 : was >= 3)) return
    const r = e.getBoundingClientRect(), px = x - r.left, py = y - r.top, i = Math.max(0, v.boxes.findLastIndex((_, k) => top(k) <= e.scrollTop + py)), b = v.boxes[i], fx = (e.scrollLeft + px - b.offsetLeft) / b.offsetWidth, fy = (e.scrollTop + py - b.offsetTop) / b.offsetHeight
    v.zoom = Math.max(.25, Math.min(3, was * by)); v.boxes.forEach((_, k) => size(k)); e.scrollLeft = b.offsetLeft + fx * b.offsetWidth - px; e.scrollTop = b.offsetTop + fy * b.offsetHeight - py; note = ''; tellAt()
    clearTimeout(v.sharp); v.sharp = setTimeout(() => { if (!gone) v.boxes.forEach((b, k) => { wipe(k); seen.unobserve(b); seen.observe(b) }) }, 150)
  }
  pinch(e, grow)
  const go = i => { if (v.boxes[i]) { e.scrollTop = top(i) - 16; tellAt() } }
  v.do = async q => {
    if (q.do === 'step') go(Math.max(0, Math.min(v.boxes.length - 1, v.at + q.n)))
    else if (q.do === 'zoom') { const s = q.n === 0 ? 0 : Math.max(.25, Math.min(3, Math.round((scale(v.at) + q.n * .25) * 100) / 100)); v.zoom = s; if (!s) e.scrollLeft = 0; lay() }
    else if (q.do === 'word') v.word?.(q.text)
    else if (q.do === 'next') { if (v.hits.length) { v.hit = (v.hit + q.n + v.hits.length) % v.hits.length; go(v.hits[v.hit]); say('found', `${v.hit + 1} ${v.hits.length}`) } }
    else if (q.do === 'find') {
      v.find = q.text; v.hits = []; v.hit = 0; v.boxes.forEach((_, i) => mark(i)); if (!asked(q.text)) return say('found', '0 0'); const mine = q.text, low = asked(mine); let n = 0
      try { for (let i = 0; i < doc.numPages; i++) { const t = v.texts?.[i] ?? ((v.texts ??= [])[i] = fold((await (await doc.getPage(i + 1)).getTextContent()).items.map(x => x.str + (x.hasEOL ? '\n' : '')).join(''))); if (v.find !== mine) return; n += t.length; if (n > 4 * 2 ** 20) return say('found', 'big'); if (t.includes(low)) v.hits.push(i) } } catch { return say('found', 'bad') }
      if (v.hits.length) go(v.hits[0]); say('found', `${v.hits.length ? 1 : 0} ${v.hits.length}`)
    }
  }
  task.onPassword = (give, why) => { v.word = give; say('password', why === lib.PasswordResponses.INCORRECT_PASSWORD ? '1' : '') }
  e.addEventListener('scroll', () => { if (doc) tellAt() })
  task.promise.then(async d => {
    if (gone) return; doc = d; if (d.numPages > 2000) return say('fail', 'pdf-pages 0'); const first = (await d.getPage(1)).getViewport({ scale: 1 })
    const hold = document.createElement('div'); hold.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:16px;padding:16px;min-width:max-content;box-sizing:border-box'; for (let i = 0; i < d.numPages; i++) { const b = document.createElement('div'); b.i = i; b.className = 'relative bg-white shadow-sm'; b.style.flexShrink = 0; b.dataset.page = i + 1; v.boxes.push(b); v.sizes.push(first); hold.append(b) }
    e.replaceChildren(hold); v.boxes.forEach((b, i) => { size(i); seen.observe(b) }); wait.observe(e); say('ready'); tellAt()
  }).catch(x => { if (!gone) say('fail', (x.name === 'InvalidPDFException' ? 'pdf-damaged' : 'read-failed') + ' 0') })
  e.end = () => { gone = true; all.delete(key); seen.disconnect(); wait.disconnect(); task.destroy() }
}
export const tell = q => all.get(q.key)?.do(q)
