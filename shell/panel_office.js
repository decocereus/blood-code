// Word, Excel and PowerPoint files. Each open one has a worker with an engine (shell/office_*.js, written by tools/office.ts) that lays it out and paints it; this brings the pages to their places. Loaded when the first such file is opened.
// Made from T3 Code's OpenXmlOfficeViewer, OfficePages, WordDocument, Presentation and Spreadsheet. The frame around it and every word are Blood's (src/panel_office.blood).
import * as kit from './office_kit.js'; import { grid } from './panel_grid.js'
const V = new URL(import.meta.url).search, files = new Map(), leaves = new Map(), ENGINE = { docx: 'word', xlsx: 'book', pptx: 'deck' }
const worker = name => new Worker(new URL(`./office_${name}.js${V}`, import.meta.url), { type: 'module' }), coded = code => Object.assign(Error(code), { code }), make = (tag, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }
// A failure is named by its code, or says itself what an engine said.
const fail = (o, e) => { if (files.get(o.key) !== o || e instanceof kit.SupersededError) return; o.broken = true; rest(o); if (e.code) o.say(o.key, 'fail', e.code + ' 0'); else o.say(o.key, 'broke', (e.message ?? '').trim()) }

// Checks the file, with its password when it has one. What the engine may read stays here while the file is open.
export async function open(o) {
  files.set(o.key, o); o.shut = () => { if (files.get(o.key) === o) files.delete(o.key); o.opener?.terminate(); rest(o) }
  const again = o.opener, w = o.opener ??= worker('open'); let late
  const got = await new Promise(ok => {
    if (!o.limit) late = setTimeout(() => ok({ type: 'error', code: 'office-timeout' }), 30000)
    w.onerror = () => ok({ type: 'error', code: 'office-viewer' }); w.onmessageerror = () => ok({ type: 'error', code: 'office-viewer-reply' }); w.onmessage = e => ok(e.data)
    if (again) w.postMessage({ type: 'unlock', password: o.word }); else { const b = o.bytes.buffer; w.postMessage({ type: 'open', kind: o.kind, bytes: b }, [b]); o.bytes = new Uint8Array() }
  })
  clearTimeout(late); if (files.get(o.key) !== o) return
  if (got.type === 'password') throw coded(got.incorrect ? 'password-incorrect' : 'password-required')
  w.terminate(); o.opener = undefined; if (got.type === 'error') return fail(o, got)
  o.made = got; start(o)
}

// An engine keeps hundreds of megabytes. It goes when nothing of its file was on the page for a while, and comes back with the page.
const start = (o, again) => {
  const w = worker(ENGINE[o.kind]), e = kit.createWorkerClient(w), stop = new AbortController(), L = o.live = { e, stop, signal: stop.signal, asked: 0 }, bad = x => { if (!stop.signal.aborted) fail(o, x) }
  w.addEventListener('error', x => bad(x.message ? x : coded('office-engine-stopped'))); w.addEventListener('messageerror', () => bad(coded('office-engine-unreadable'))); READ[o.kind](o, L, again).catch(bad); return L
}
const rest = o => { clearTimeout(o.idle); o.pick?.abort(); o.live?.stop.abort(); o.live?.e.close(); o.live = undefined }
const wake = o => { clearTimeout(o.idle); return o.live ?? (o.made && !o.broken && start(o, o.now && { sheet: o.now.layout.info.activeSheet, slip: '' })) }
const left = key => { const o = files.get(key); if (o) { clearTimeout(o.idle); o.idle = setTimeout(() => { if (!leaves.get(key)?.size && !o.root?.isConnected) rest(o) }, 20000) } }
const pages = (o, more) => { o.say(o.key, 'leaves', JSON.stringify({ cut: o.made.truncated, more, pages: o.pages.map(p => ({ wide: String(p.width), tall: String(p.height), back: p.background ?? '', hidden: !!p.hidden, said: p.notes ?? '' })) })); for (const leaf of leaves.get(o.key) ?? []) draw(leaf) }
const READ = {
  async docx(o, { e, signal }) {
    const b = o.made.bytes.slice(0), first = await e.call('open', { bytes: b }, { transfer: [b], signal }), L = o.live; if (signal.aborted) return
    o.pages = first.pages; L.laid = !first.loading; pages(o, first.loading); if (!first.loading) return
    await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))
    for (;;) {
      if (signal.aborted) return; const step = await e.call('layout', undefined, { signal }); if (!step.done) continue
      if (step.pages.length > 1000) throw coded('word-page-limit'); o.pages = step.pages; L.laid = true; pages(o, false); break
    }
    // A bookmark that was followed before its page was there, unless the reader went on since.
    const { pending, asked } = L; L.pending = undefined; if (pending === undefined) return
    const to = await e.call('bookmark', { name: pending }); if (to && asked === L.asked && L.top === o.scroll?.scrollTop) go(o, to.index, to.y)
  },
  async pptx(o, { e, signal }) {
    const b = o.made.bytes.slice(0), all = await e.call('open', { bytes: b }, { transfer: [b], signal }); if (signal.aborted) return
    if (!all.length || all.length > 500) throw coded('presentation-slide-limit'); o.pages = all; pages(o, false)
  },
  async xlsx(o, { e, signal }, again) {
    const b = o.made.bytes.slice(0), value = await e.call('open', { bytes: b, view: o.made.view }, { transfer: [b], signal }); if (signal.aborted) return
    if (!value) throw coded('workbook-no-visible'); const first = value.layout.info.activeSheet; let at = { layout: value.layout }, slip = again?.slip ?? ''
    if (again?.sheet === first) at.target = again.target
    else if (again) {
      const layout = await e.call('show', { sheet: again.sheet }, { signal }).catch(() => undefined); if (signal.aborted) return
      // The new engine stopped too: once more on the sheet it opens with, which needs no switch.
      if (layout) at = { layout, target: again.target }; else { slip = 'office-sheet'; if (e.failed()) return restart(o, { sheet: first, slip }) }
    }
    // The sheet that was on the page stays where the reader has scrolled and what they have chosen in it.
    const sheet = at.layout.info.activeSheet, was = o.spot; if (again && !at.target && was?.sheet === sheet) at = { ...at, selection: was.selection, layout: { ...at.layout, info: { ...at.layout.info, initialScrollX: was.x, initialScrollY: was.y } } }
    o.tabs = value.tabs; o.say(o.key, 'tabs', JSON.stringify({ cut: o.made.truncated, tabs: value.tabs.map(t => ({ at: t.index, name: t.name })) })); put(o, at, slip)
  },
}

// Sheets
const restart = (o, again) => { rest(o); start(o, again) }
const put = (o, at, slip) => { o.live.ready = true; o.now = { ...at, focus: at.target !== undefined && !!o.root && document.activeElement === o.root }; o.say(o.key, 'sheet', `${at.layout.info.activeSheet} ${slip}`); if (o.root?.isConnected) lay(o.root) }
const show = (o, sheet, target) => {
  const L = o.now && wake(o); if (!L) return; o.pick?.abort(); if (L.e.failed()) return restart(o, { sheet, target, slip: '' }); if (sheet === o.now.layout.info.activeSheet) return
  const { signal } = o.pick = new AbortController()
  L.e.call('show', { sheet }, { signal }).then(layout => { if (!signal.aborted) put(o, { layout, target }, '') }).catch(() => {
    if (signal.aborted) return; const now = o.now.layout.info.activeSheet; o.say(o.key, 'sheet', now + ' office-sheet'); if (L.e.failed()) restart(o, { sheet: now, slip: 'office-sheet' })
  })
}
const lay = e => {
  const o = files.get(e.dataset.key), now = o?.now; if (!o) return; o.root = e; if (!wake(o)?.ready || !now || +e.dataset.sheet !== now.layout.info.activeSheet || e.at === now) return
  e.end?.(); e.at = now; if (o.note) { o.note = ''; o.say(o.key, 'note') } e.end = grid(e, now, { engine: o.live.e, note: code => { if (o.note !== code) { o.note = code; o.say(o.key, 'note', code) } }, keep: spot => { o.spot = { ...o.spot?.sheet === spot.sheet ? o.spot : {}, ...spot } }, to: (name, cell) => { const t = o.tabs.find(t => t.name.toLowerCase() === name.toLowerCase()); if (t) show(o, t.index, cell) } })
}
customElements.define('x-sheet', class extends HTMLElement {
  connectedCallback() { queueMicrotask(() => { if (this.isConnected) lay(this) }) }
  disconnectedCallback() { queueMicrotask(() => { if (!this.isConnected) { this.end?.(); this.end = this.at = undefined; left(this.dataset.key) } }) }
})
// The focus moves before the engine has the sheet.
document.addEventListener('keydown', e => {
  const box = e.target.closest?.('[data-office-tabs]'); if (!box || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return
  const all = [...box.querySelectorAll('[role=tab]')], at = all.indexOf(e.target), n = all.length, to = { ArrowRight: (at + 1) % n, ArrowLeft: (at + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (to === undefined) return
  e.preventDefault(); all[to].click(); all[to].focus()
})

// Pages and slides stand under one another. Those near the view are painted, as large as they are shown; the others give their memory back.
const setUp = (root, o) => {
  if (root.see) return; o.scroll = root; root.see = new IntersectionObserver(all => { for (const x of all) { const leaf = x.target.querySelector('x-leaf'); if (!leaf || leaf.near === x.isIntersecting) continue; leaf.near = x.isIntersecting; if (leaf.near) draw(leaf); else clear(leaf) } }, { root, rootMargin: '100% 0px' })
  const again = () => { for (const leaf of root.querySelectorAll('x-leaf')) if (leaf.near) draw(leaf) }; let wide = root.clientWidth, later
  root.fit = new ResizeObserver(() => { if (root.clientWidth === wide) return; wide = root.clientWidth; clearTimeout(later); later = setTimeout(again, 150) }); root.fit.observe(root)
  const watch = () => matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => { if (root.isConnected) { again(); watch() } }, { once: true }); watch()
  // A page that was asked for and is not there yet takes the view when it comes, unless the reader moves first.
  for (const t of ['wheel', 'pointerdown', 'keydown']) root.addEventListener(t, () => { o.jump = undefined }, { passive: true })
  if (o.top) { root.scrollTop = o.top; root.sent = root.scrollTop }
  root.addEventListener('scroll', () => {
    const top = o.top = root.scrollTop, L = o.live; if (L && L.top !== top) { L.asked++; L.pending = undefined }
    // A jump of ours is not the reader's: at the end of the file it would name the last slide.
    const sent = root.sent; root.sent = undefined; if (o.kind !== 'pptx' || sent !== undefined && Math.abs(top - sent) <= 1) return
    const all = [...root.querySelectorAll('x-leaf')].map(l => l.parentElement), end = root.scrollHeight > root.clientHeight && top + root.clientHeight >= root.scrollHeight - 1, n = end ? all.length - 1 : all.findIndex(r => r.offsetTop + r.offsetHeight > top + 24); if (n >= 0 && n !== o.at) { o.at = n; o.say(o.key, 'at', String(n)) }
  })
}
const go = (o, i, y = 0) => { const root = o.scroll, row = root?.querySelector(`x-leaf[data-at="${i}"]`)?.parentElement; if (!root) return; o.jump = row ? undefined : { i, y, top: root.scrollTop }; if (!row) return; const was = root.scrollTop; o.at = i; root.scrollTo({ top: row.offsetTop + y * row.offsetWidth / o.pages[i].width - 24 }); if (root.scrollTop !== was) root.sent = root.scrollTop }
const clear = leaf => { leaf.stop?.abort(); const c = leaf.firstElementChild; if (c) c.width = c.height = 0; leaf.text?.remove(); leaf.text = undefined }
const draw = leaf => {
  const o = files.get(leaf.dataset.key), i = +leaf.dataset.at, page = o?.pages?.[i], L = o && wake(o), scale = page ? leaf.parentElement.getBoundingClientRect().width / page.width : 0; if (!leaf.near || !L || !scale) return
  leaf.stop?.abort(); const { signal } = leaf.stop = new AbortController(); let c = leaf.firstElementChild; if (!c) { c = make('canvas', 'absolute inset-0 block size-full'); c.setAttribute('aria-hidden', 'true'); leaf.append(c) }
  paint(o, L, i, c, scale, signal).catch(x => { if (!signal.aborted && !L.signal.aborted) fail(o, x) })
  if (o.kind === 'docx') L.e.call('text', { index: i }, { signal }).then(all => { if (!signal.aborted) write(leaf, o, all) }).catch(() => { })
}
const paint = async (o, { e }, index, c, scale, signal, again) => {
  const ratio = devicePixelRatio || 1, deck = o.kind === 'pptx', got = deck ? await e.call('paint', { index, density: ratio * scale }, { key: `slide:${index}`, signal }) : await e.call('paint', { index, scale, ratio }, { key: `paint:${index}`, signal })
  if (!deck) e.call('build', { index: index + 1 }, { key: 'build', signal }).catch(() => { })
  if (signal.aborted || !got?.bitmap) { got?.bitmap?.close(); if (deck && !signal.aborted && got.kind === 'failed') bad(o, index, true); return } if (deck) bad(o, index, false)
  const to = c.getContext('bitmaprenderer'); if (!to) { got.bitmap.close(); if (deck) throw coded('office-no-canvas'); return }
  c.width = got.bitmap.width; c.height = got.bitmap.height; to.transferFromImageBitmap(got.bitmap); if (again || !got.vectors.length) return
  // Only a page can read SVG: its pictures are made here, and then the page is painted once more.
  const all = await Promise.all(got.vectors.map(kit.rasterize)); if (signal.aborted) { for (const v of all) v.bitmap?.close(); return }
  await e.call('vectors', all, { transfer: all.flatMap(v => v.bitmap ? [v.bitmap] : []), signal }); if (!signal.aborted) await paint(o, { e }, index, c, scale, signal, true)
}
const bad = (o, i, is) => { const all = o.bad ??= new Set(); if (all.has(i) === is) return; if (is) all.add(i); else all.delete(i); o.say(o.key, 'undrawn', `${i} ${is ? 1 : 0}`) }
// The words of a page lie over its picture, unseen, so they can be marked, copied, read aloud and followed.
const write = (leaf, o, all) => {
  const box = make('div', 'absolute inset-0 select-text overflow-hidden whitespace-pre text-transparent selection:bg-primary/30 selection:text-transparent'); Object.assign(box.style, { containerType: 'inline-size', fontFamily: kit.layerFont, fontSize: 0, lineHeight: kit.lineHeight })
  for (const s of all) {
    const n = make('span', 'absolute origin-top-left'); n.dir = s.dir; n.textContent = s.text; Object.assign(n.style, { left: s.left * 100 + '%', top: s.top * 100 + '%', fontSize: s.size * 100 + 'cqw', transform: s.transform, cursor: s.link ? 'pointer' : 'text' })
    if (s.title) { n.dataset.say = s.title; n.setAttribute('aria-label', s.title) }
    if (s.link) { n.setAttribute('role', 'link'); n.tabIndex = 0; n.onclick = e => { if (e.button === 0 && (getSelection()?.isCollapsed ?? true)) follow(o, s.link) }; n.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); follow(o, s.link) } } }
    box.append(n); if (s.after === 'br') box.append(make('br')); else if (s.after === 'tab') box.append('\t')
  }
  leaf.text?.remove(); leaf.text = box; leaf.append(box)
}
const follow = (o, link) => {
  if (link.kind === 'external') return void window.open(link.url, '_blank', 'noopener,noreferrer')
  const L = wake(o), asked = ++L.asked, laid = L.laid, find = () => L.e.call('bookmark', { name: link.bookmark }); L.pending = undefined; L.top = o.scroll.scrollTop
  find().then(async found => {
    if (asked !== L.asked) return; if (!found && !L.laid) { L.pending = link.bookmark; return }
    const to = found ?? (laid ? undefined : await find()); if (to && asked === L.asked && L.top === o.scroll.scrollTop) go(o, to.index, to.y)
  }).catch(x => { if (!L.signal.aborted) fail(o, x) })
}
customElements.define('x-leaf', class extends HTMLElement {
  connectedCallback() { queueMicrotask(() => {
    const key = this.dataset.key, o = files.get(key), root = this.closest('[data-office-pages]'); if (this.in || !this.isConnected || !o || !root) return
    this.in = key; if (!leaves.has(key)) leaves.set(key, new Set()); leaves.get(key).add(this); setUp(root, o); root.see.observe(this.parentElement); this.root = root
    const to = o.jump; if (to?.i === +this.dataset.at && o.pages[to.i]) { o.jump = undefined; if (root.scrollTop === to.top) go(o, to.i, to.y) }
  }) }
  disconnectedCallback() { queueMicrotask(() => { if (this.isConnected || !this.in) return; clear(this); this.near = undefined; if (!this.root.isConnected) { this.root.see.disconnect(); this.root.fit.disconnect() } leaves.get(this.in)?.delete(this); left(this.in); this.in = undefined }) }
})
// All of a document is marked, not all of the app.
document.addEventListener('keydown', e => { const box = e.target.closest?.('[data-office-all]'), mac = /Mac/.test(navigator.platform); if (!box || e.defaultPrevented || e.isComposing || e.shiftKey || e.altKey || (mac ? !e.metaKey || e.ctrlKey : !e.ctrlKey || e.metaKey) || !kit.resolveEventKeys(e).has('a')) return; e.preventDefault(); getSelection()?.selectAllChildren(box) })

export const tell = q => { const o = files.get(q.key); if (o) { if (q.do === 'go') go(o, q.n); else show(o, q.n) } }
