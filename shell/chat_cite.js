// Quoting a passage of an answer: reads what is selected, places the buttons and the comment box, and marks the passage a quote came from. What they say and what a quote looks like is in src/chat_cite.blood.
import { extra } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), all = s => document.querySelectorAll(s), later = f => queueMicrotask(f), node = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild }
const draft = () => app.place('draft', 'data-input'), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, view = () => ({ width: innerWidth, height: innerHeight })
const MOST = 8000, answer = id => find(`[data-r="text:${CSS.escape(id)}"], [data-cite-source="${CSS.escape(id)}"]`)
const pane = () => { let e = app.place('rows'); while (e && !/auto|scroll/.test(getComputedStyle(e).overflowY)) e = e.parentElement; return e }
let clip, watch, field, bar, picked, asked
// What is selected in an answer, when some of it can be seen.
function read(release) {
  const picks = getSelection(); if (!field || !picks || picks.isCollapsed) return
  for (const e of all('[data-r^="text:"], [data-cite-source]')) e.dataset.assistantCitationSource = e.dataset.citeSource ?? e.dataset.r.slice(5)
  const got = clip.capture(field, picks); if (!got) return
  const bounds = field.getBoundingClientRect(), rect = got.range.getBoundingClientRect(); if (!clip.seen(rect, [bounds])) return
  const common = got.range.commonAncestorContainer, walk = document.createTreeWalker(common, NodeFilter.SHOW_TEXT)
  for (let n = common.nodeType === 3 ? common : walk.nextNode(); n; n = walk.nextNode()) {
    if (!got.range.intersectsNode(n) || getComputedStyle(n.parentElement).userSelect === 'none') continue
    const part = document.createRange(); part.selectNodeContents(n); if (n === got.range.startContainer) part.setStart(n, got.range.startOffset); if (n === got.range.endContainer) part.setEnd(n, got.range.endOffset)
    const lines = [...part.getClientRects()]; if (!part.toString().trim() || !lines.some(l => clip.seen(l, [bounds]))) continue
    const clips = [bounds]
    for (let e = n.parentElement; e && e !== field; e = e.parentElement) {
      const s = getComputedStyle(e), x = s.overflowX !== 'visible', y = s.overflowY !== 'visible'; if (!x && !y) continue
      const b = e.getBoundingClientRect(), left = b.left + e.clientLeft, top = b.top + e.clientTop; clips.push({ left: x ? left : -Infinity, right: x ? left + e.clientWidth : Infinity, top: y ? top : -Infinity, bottom: y ? top + e.clientHeight : Infinity })
    }
    if (lines.some(l => clip.seen(l, clips))) return { ...got, item: got.source.dataset.assistantCitationSource, spot: { bounds, selection: rect, anchorLeft: got.source.getBoundingClientRect().left, release } }
  }
}
const clear = () => { bar?.remove(); bar = picked = asked = null }
const update = release => { const now = read(release); clear(); if (!now) return; asked = now; app.event('talk-cite-bar', now.item, String(now.selector.text.length)) }
extra['cite-bar'] = html => {
  if (!asked) return; picked = asked; asked = null; bar = node(html); document.body.append(bar)
  bar.style.left = '0px'; bar.style.maxWidth = clip.room({ bounds: picked.spot.bounds, viewport: view() }) + 'px'
  const at = clip.place({ ...picked.spot, size: { width: bar.offsetWidth, height: bar.offsetHeight }, viewport: view() }); bar.style.left = at.x + 'px'; bar.style.top = at.y + 'px'
  bar.addEventListener('pointerdown', e => e.preventDefault())
  bar.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); done(); draft()?.focus({ preventScroll: true }) } })
  bar.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-cite]'); if (b && picked) act(b.dataset.cite, e) })
}
const done = () => { watch?.cancel(); clear() }
function act(what, e) {
  const { item, selector, source, range } = picked, about = JSON.stringify(selector)
  if (what === 'cite') { if (e.detail > 0 && e.pointerType !== 'touch') { const r = source.getBoundingClientRect(); picked.click = { x: e.clientX - r.left, y: e.clientY - r.top } } return app.event('talk-cite-put', item, about) }
  if (what === 'side') app.event('talk-cite-side', item, about)
  if (what === 'read') { const n = range.startContainer, o = range.startOffset; import('./aloud.js').then(m => m.readFrom(item, n, o)) }
  getSelection().removeAllRanges(); done()
}
function attach() {
  if (!clip) return; const now = pane(); if (now === field) return
  watch?.dispose(); clear(); field = now; watch = null; if (!now) return
  now.setAttribute('data-assistant-citation-viewport', ''); watch = clip.watch({ element: now, getActionElement: () => bar, restoreAfterScroll: true, immediateMultiClick: true, onSelection: update, onDismiss: clear })
}
addEventListener('pointerdown', attach, true)
document.addEventListener('selectionchange', () => { attach(); watch?.selectionChanged() })
document.addEventListener('keydown', e => {
  if (!bar || e.isComposing || e.defaultPrevented || e.key !== 'Tab' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || bar.contains(e.target)) return
  const b = bar.querySelector('button:enabled'); if (!b) return; e.preventDefault(); e.stopPropagation(); b.focus({ preventScroll: true })
}, true)
const load = () => import('./clip.js').then(m => { clip = m; attach() })
if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 3000 }); else setTimeout(load, 1500)

// The comment of a quote in the message box.
let box = null, pressed = null, skip = false
document.addEventListener('click', e => { pressed = e.target.closest?.('[data-input=draft] [data-raw]') ?? null }, true)
const chipOf = raw => pressed?.isConnected && pressed.dataset.raw === raw ? pressed : [...draft()?.querySelectorAll('[data-raw]') ?? []].findLast(c => c.dataset.raw === raw)
const occOf = (d, chip, raw) => {
  const matches = [...d.querySelectorAll('[data-raw]')].filter(c => c.dataset.raw === raw)
  let idx = chip ? matches.indexOf(chip) : matches.length - 1
  if (idx < 0) idx = matches.length - 1
  const text = d.pen.said()
  let pos = -1, from = 0
  for (let k = 0; k <= idx; k++) {
    const hit = text.indexOf(raw, from)
    if (hit < 0) break
    pos = hit; from = hit + raw.length
  }
  return pos
}
const told = () => draft()?.dispatchEvent(new InputEvent('input', { bubbles: true }))
const countOcc = (text, needle) => {
  if (!needle) return 0
  let n = 0, at = 0
  while ((at = text.indexOf(needle, at)) >= 0) { n++; at += needle.length }
  return n
}
extra['cite-new'] = v => {
  const { raw, chip, box: html } = JSON.parse(v), from = html && picked, d = draft(); if (!d) return
  // The large window of a page keeps the focus until it is gone.
  if (!html && find('[data-page-big]')) return void requestAnimationFrame(() => extra['cite-new'](v))
  getSelection().removeAllRanges(); done()
  if (d.pen) {
    d.focus({ preventScroll: true })
    const cur = d.pen.said(), { start, end } = d.pen.range(), replaced = cur.slice(start, end)
    const lead = start > 0 && /\S/.test(cur[start - 1]) ? ' ' : ''
    const hadTrail = cur[end] === ' '
    const inserted = lead + raw + ' '
    const chipStart = start + lead.length
    const occIdx = countOcc(cur.slice(0, start), raw)
    d.pen.known(chip)
    d.pen.edit(start, hadTrail ? end + 1 : end, inserted, start + inserted.length, start + inserted.length)
    const matches = [...d.querySelectorAll('[data-raw]')].filter(c => c.dataset.raw === raw)
    const e = matches[occIdx] ?? matches.at(-1); if (!e || !html) return
    show(e, html, '', { before: lead.length > 0, from, fresh: true, freshRange: { start, end: start + inserted.length, inserted, replaced, hadTrail, lead, raw, chipStart } })
    return
  }
  const cur = d.textContent, had = cur.length, open = /\S$/.test(cur)
  extra['put-all'](JSON.stringify([{ cut: '', text: raw, chip }])); const e = [...d.querySelectorAll('[data-raw]')].findLast(c => c.dataset.raw === raw); if (!e || !html) return
  show(e, html, '', { before: open && had > 0, from, fresh: true })
}
extra['cite-box'] = v => { const { raw, note, box: html, item, at } = JSON.parse(v); if (skip) { skip = false; return } const e = chipOf(raw); if (!e) return; show(e, html, note, {}); const source = item && answer(item), range = source && clip?.range(source, at); if (range) ink({ source, range }) }
function show(chip, html, note, { before, from, fresh, freshRange }) {
  close(); const el = node(html), text = el.querySelector('textarea'), mac = /Mac|iP/.test(navigator.platform), keys = mac ? '⌘↵' : 'Ctrl+↵'
  box = { el, text, chip, note, fresh: !!fresh || !!from, before, from, freshRange }; document.body.append(el); el.querySelector('[data-keys]').textContent = keys; el.querySelector('[data-send]').title = `Save and send (${keys})`
  if (from) ink(from)
  for (const n of ['click', 'input', 'keyup', 'submit', 'focusin']) el.addEventListener(n, e => { if (n !== 'click' || !e.target.closest('[data-act^=work-]')) e.stopPropagation() })
  text.addEventListener('input', () => { parts(); app.event('talk-cite-note', '', text.value) }); text.addEventListener('pointerdown', () => parts())
  el.addEventListener('click', e => { const b = e.target.closest('[data-cite]')?.dataset.cite; if (b === 'cancel') quit(); else if (b === 'discard') drop(); else if (b === 'stay') { parts(); text.focus() } else if (b === 'save' || b === 'send') save(b === 'send') })
  el.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault() })
  el.addEventListener('keydown', e => {
    e.stopPropagation(); if (e.isComposing || e.keyCode === 229) return
    if (e.key === 'Escape') { e.preventDefault(); if (box.asks) { parts(); text.focus() } else if (box.hears) app.event('talk-cite-hush'); else quit() }
    else if (e.key === 'Enter' && e.target === text && !e.shiftKey && !e.altKey) { e.preventDefault(); save(e.metaKey || e.ctrlKey) }
  })
  parts(); put(); text.focus({ preventScroll: true }); text.setSelectionRange(note.length, note.length); text.scrollTop = text.scrollHeight
}
const changed = () => box.text.value.trim() !== box.note.trim()
function parts(asks = false) {
  box.asks = asks; const long = box.text.value.length > MOST, on = { ask: asks, usual: !asks, long, fits: !long }
  for (const e of box.el.querySelectorAll('[data-when]')) e.hidden = !on[e.dataset.when], e.style.display = on[e.dataset.when] ? '' : 'none'
  box.el.querySelector('[data-cite=save]').disabled = long; box.text.toggleAttribute('aria-invalid', long); if (long) box.text.setAttribute('aria-invalid', 'true')
}
// The box stands with its Save button under the click that asked for it, else beside the passage or the chip.
function put() {
  if (!box) return; const { el, from, chip } = box, w = el.offsetWidth, h = el.offsetHeight, source = from?.source.isConnected && !box.away ? from.source : null
  let x, y, up = true, dx = 0, dy = 4
  if (source) {
    const b = source.getBoundingClientRect(), p = pane()?.getBoundingClientRect()
    if (from.click) {
      x = b.left + from.click.x; y = b.top + from.click.y; const s = el.querySelector('[data-citation-save]').getBoundingClientRect(), o = el.getBoundingClientRect(); dx = o.right - s.left - s.width / 2; dy = -(o.bottom - s.top - s.height / 2)
      if (x + dx > innerWidth - 8 || x + dx - w < 8) dy = 4
    } else { const r = [...from.range.getClientRects()].at(-1) ?? from.range.getBoundingClientRect(); x = Math.max(Math.min(r.right, b.right), b.left); y = r.bottom; up = false }
    if (p && (y <= p.top || y >= p.bottom)) { box.away = true; return put() }
  } else { const r = (chip.querySelector('[data-citation-comment-trigger]') ?? chip).getBoundingClientRect(); x = r.right; y = r.top; if (r.top - h - 4 < 5) { up = false; y = r.bottom } }
  let top = up ? y - dy - h : y + 4; if (up && top < 5) top = y + 4; if (!up && top + h > innerHeight - 5) top = y - h - 24
  el.style.left = Math.min(Math.max(5, x + dx - w), innerWidth - 5 - w) + 'px'; el.style.top = Math.max(5, Math.min(top, innerHeight - 5 - h)) + 'px'
}
document.addEventListener('scroll', () => put(), true); addEventListener('resize', () => put())
const NOTE = 't3-assistant-citation-comment'
function ink(from) { if (typeof Highlight === 'undefined' || !CSS.highlights) return; if (!from.source.contains(from.range.startContainer) || from.range.collapsed) { const r = clip?.range(from.source, from.selector); if (!r) return; from.range = r } CSS.highlights.set(NOTE, new Highlight(from.range)); document.body.setAttribute('data-citation-comment-highlights', '') }
function close() { if (!box) return; later(() => { if (!box) app.event('talk-cite-shut') }); box.el.remove(); box = null; CSS.highlights?.delete(NOTE); document.body.removeAttribute('data-citation-comment-highlights') }
const rest = chip => { const d = draft(); if (!d) return; d.focus({ preventScroll: true }); if (!chip?.isConnected || d.pen) return; const n = chip.nextSibling, s = getSelection(), end = n?.nodeType === 3 && /^\s$/.test(n.data) && !n.nextSibling; if (end) s.collapse(n, 1); else { const r = document.createRange(); r.setStartAfter(chip); s.removeAllRanges(); s.addRange(r) } }
const chipRangeOf = (d, chip, raw) => {
  const direct = chip && d.pen?.chipRange?.(chip)
  if (direct && d.pen.said().slice(direct.start, direct.end) === raw) return direct
  const pos = occOf(d, chip, raw)
  return pos >= 0 ? { start: pos, end: pos + raw.length } : null
}
function drop() {
  const { chip, fresh, before, freshRange } = box, raw = chip?.dataset?.raw ?? ''; close(); if (!fresh || !chip?.isConnected) return rest(chip)
  const d = draft()
  if (d?.pen) {
    if (!raw) return
    const t = d.pen.said()
    if (freshRange && t.slice(freshRange.start, freshRange.end) === freshRange.inserted) {
      const restore = freshRange.replaced + (freshRange.hadTrail ? ' ' : '')
      const caret = freshRange.start + freshRange.replaced.length
      d.pen.edit(freshRange.start, freshRange.end, restore, caret, caret)
      d.focus({ preventScroll: true })
      if (!d.pen.said()) extra['caret-end']?.()
      return
    }
    const r = chipRangeOf(d, chip, raw)
    if (r) {
      let from = r.start, to = r.end
      const ownTrail = freshRange ? !freshRange.hadTrail : true
      const ownLead = freshRange ? freshRange.lead.length > 0 : before
      if (ownTrail && t[to] === ' ') to += 1
      if (ownLead && from > 0 && t[from - 1] === ' ') from -= 1
      d.pen.edit(from, to, '', from, from); d.focus({ preventScroll: true }); if (!d.pen.said()) extra['caret-end']?.()
    }
    return
  }
  const n = chip.nextSibling, p = chip.previousSibling; if (n?.nodeType === 3 && /^\s/.test(n.data)) n.deleteData(0, 1); if (before && p?.nodeType === 3 && /\s$/.test(p.data)) p.deleteData(p.length - 1, 1)
  chip.remove(); told(); d?.focus({ preventScroll: true }); if (!d?.textContent) extra['caret-end']?.()
}
const quit = () => { if (!changed()) return drop(); parts(true); put(); box.el.querySelector('[data-cite=stay]').focus() }
let sends = false
function save(send, stay) {
  if (box.hears) { app.event('talk-cite-hold', stay ? 'stay' : send ? 'send' : 'save'); return true }
  const { text, chip, note } = box, value = text.value; if (value.length > MOST) return false
  const same = value.trim() === note.trim(); close(); pressed = chip; sends = send
  if (same) { if (!stay) rest(chip); if (send) later(() => app.event('send')) } else { away = !!stay; app.event('talk-cite-keep', chip.dataset.raw, value) }
  return true
}
let away = false
extra['cite-said'] = how => later(() => { if (box) { box.hears = false; save(how === 'send', how === 'stay') } })
extra['cite-ear'] = v => { if (!box) return; const { mic, bars, had, on } = JSON.parse(v), { el, text } = box; el.querySelector('[data-cite-ear]').innerHTML = mic; el.querySelector('[data-cite-cover]').innerHTML = bars; box.hears = ['on', 'open', 'write', 'clean'].includes(on); text.readOnly = !!bars; text.style.color = text.style.caretColor = bars && !had ? 'transparent' : ''; text.placeholder = bars && !had ? '' : 'Add an optional comment...'; put() }
extra['cite-swap'] = v => {
  const { was, raw, chip } = JSON.parse(v), e = chipOf(was), send = sends, stayAway = away; sends = false; away = false
  const d = draft()
  if (d?.pen) {
    const r = chipRangeOf(d, e, was)
    if (r) {
      const t = d.pen.said(), prevSel = stayAway ? d.pen.range() : null
      const pos = r.start, endPos = r.end
      const after = pos + raw.length, nextTrail = t[endPos] === ' ' ? 1 : 0, delta = raw.length - (endPos - pos)
      const shift = p => p > endPos ? p + delta : p >= pos ? after + nextTrail : p
      const cStart = stayAway && prevSel ? shift(prevSel.start) : after + nextTrail
      const cEnd = stayAway && prevSel ? shift(prevSel.end) : after + nextTrail
      d.pen.known(chip); d.pen.edit(pos, endPos, raw, cStart, cEnd)
      if (!stayAway) d.focus({ preventScroll: true })
      if (send) later(() => app.event('send'))
    }
    return
  }
  const n = node(chip); if (!e || !n) return
  e.replaceWith(n); told(); if (!stayAway) rest(n); if (send) later(() => app.event('send'))
}
addEventListener('pointerdown', e => {
  skip = false; if (!box || box.el.contains(e.target)) return
  const own = box.chip.contains(e.target) && e.target.closest('[data-citation-comment-trigger]'); if (box.text.value.length > MOST) return
  if (own) skip = true; if (changed()) save(false, true); else close()
}, true)

// A chat beside this one gets the quote in its own message box, unsent. That page takes it once it has all its parts.
window.bloodCodeCite = (to, link) => { const go = n => { if (extra['put-all'] && draft()) app.event('talk-cite-draft', to, link); else if (n) setTimeout(go, 100, n - 1) }; go(100) }
extra['cite-side'] = v => { const { to, link } = JSON.parse(v), go = n => { const w = [...all('x-chat iframe')].find(f => decodeURIComponent(f.src).endsWith('/' + to))?.contentWindow; if (w?.bloodCodeCite) w.bloodCodeCite(to, link); else if (n) setTimeout(go, 100, n - 1) }; go(150) }

// Goes to the passage a quote came from and lets it light up twice.
const MARK = 't3-assistant-citation', BEAT = 650, HOLD = 1575, FADE = 450, WHOLE = 1.5 * BEAT + HOLD + FADE, INK = '--assistant-citation-highlight-opacity', PEAK = 1
let ends = null
extra['cite-show'] = v => {
  ends?.(); const { item, at } = JSON.parse(v); let off = false, played, root
  const stop = ends = () => { off = true; played?.cancel(); CSS.highlights?.delete(MARK); if (root) delete root.dataset.citationHighlighted; for (const [n, f] of [['keydown', key], ['pointerdown', hand], ['wheel', hand]]) removeEventListener(n, f, true); if (ends === stop) ends = null }
  let there = false; const key = e => { if (e.key === 'Escape' && !e.defaultPrevented) stop() }, hand = () => { if (!there) stop() }
  for (const [n, f] of [['keydown', key], ['pointerdown', hand], ['wheel', hand]]) addEventListener(n, f, true)
  const passage = () => at?.text && root.textContent ? clip.range(root, at) : null
  const light = () => {
    if (off) return; const r = passage(); there = true
    if (!root.contains(document.activeElement) && !document.activeElement?.matches('input,textarea,select,[contenteditable]')) { root.tabIndex = -1; root.style.outline = 'none'; root.focus({ preventScroll: true }) }
    if (!r) { if (at?.text) app.event('talk-cite-moved'); return stop() }
    if (typeof Highlight === 'undefined' || !CSS.highlights) { const s = getSelection(); s.removeAllRanges(); s.addRange(r); return }
    CSS.highlights.set(MARK, new Highlight(r)); root.dataset.citationHighlighted = 'true'; const t = ms => ms / WHOLE, held = t(WHOLE - FADE)
    played = root.animate(calm() ? [{ offset: 0, [INK]: PEAK }, { offset: held, [INK]: PEAK }, { offset: 1, [INK]: 0 }] : [{ offset: 0, [INK]: 0 }, { offset: t(BEAT * .5), [INK]: PEAK }, { offset: t(BEAT), [INK]: 0 }, { offset: t(BEAT * 1.5), [INK]: PEAK }, { offset: held, [INK]: PEAK }, { offset: 1, [INK]: 0 }], { duration: WHOLE, easing: 'ease-in-out' })
    played.finished.then(stop, () => { })
  }
  const go = async n => {
    if (off) return; if (!clip) await load(); root = answer(item) ?? find(`[data-r="row:${CSS.escape(item)}"]`); const p = pane()
    if (!root || (at && !root.textContent) || !p) return n ? void setTimeout(go, 60, n - 1) : (app.event('talk-cite-lost'), stop())
    const r = (passage() ?? root).getBoundingClientRect(), to = Math.max(0, Math.min(p.scrollHeight - p.clientHeight, p.scrollTop + r.top - p.getBoundingClientRect().top - Math.min(120, p.clientHeight / 3)))
    if (Math.abs(to - p.scrollTop) <= 1) return light()
    p.scrollTo({ top: to, behavior: calm() ? 'auto' : 'smooth' }); let was = -1, still = 0; const wait = () => { if (off) return; if (Math.abs(p.scrollTop - was) < 1) still++; else still = 0; was = p.scrollTop; if (still > 5) light(); else requestAnimationFrame(wait) }; requestAnimationFrame(wait)
  }
  requestAnimationFrame(() => go(60))
}
