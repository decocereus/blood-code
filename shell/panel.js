// What the panel needs from the browser: shadow roots for T3's diff and tree styles, sizes, scrolling and drags. Decisions are in src/panel*.blood.
import { aside, extra, hello, save } from './main.js'
import { hash } from './address.js'
import { lay } from './panel_pen.js'
import { drawn } from './panel_note.js'
import './panel_look.js'
import './panel_tree.js'
import './panel_pinch.js'
import './panel_page_find.js'
import './panel_tabs.js'
import { redraw } from './panel_review.js'
import './panel_given.js'; import { covered } from './paste.js'; import { letter as latin } from './letter.js'; import { popped, main } from './popped.js'
// One chat in a frame of the panel: files and menus belong to the page around it.
const alone = parent !== window && new URLSearchParams(location.search).get('one'); if (alone) window.bloodCode.event('panel-one', '', alone)
// It is narrow, but it is part of a wide window: rules about the window's width go by the page around it.
if (alone) {
  const rules = [], look = list => { for (const r of list) { if (r instanceof CSSMediaRule && /width/.test(r.media.mediaText)) rules.push([r, r.media.mediaText]); if (r.cssRules) look(r.cssRules) } }, fit = () => { for (const [r, q] of rules) { const to = parent.matchMedia(q).matches ? 'all' : 'not all'; if (r.media.mediaText !== to) r.media.mediaText = to } }
  for (const s of document.styleSheets) look(s.cssRules); fit(); parent.addEventListener('resize', fit); addEventListener('pagehide', () => parent.removeEventListener('resize', fit))
}
extra['panel-near'] = () => requestAnimationFrame(() => find('[data-r="panel-tabs"] [data-active-tab="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
extra['panel-up'] = tab => parent.bloodCode?.event('panel-tab', tab, alone)
if (alone) window.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && /^Key[KP]$/.test(e.code) && !e.altKey && !e.shiftKey) { e.preventDefault(); e.stopImmediatePropagation(); parent.focus(); parent.bloodCode?.event(e.code === 'KeyK' ? 'menu-palette' : 'menu-files') } }, true)
const soon = new Map(), app = window.bloodCode, find = s => document.querySelector(s), text = u => fetch(u).then(r => r.text())
const [codeCss, treeCss, codeIcons, fileIcons, findCss, findIcons] = await Promise.all(['./panel_code.css', './panel_tree.css', './panel_code.svg', './panel_icons.svg', './panel_find.css', './panel_find.svg'].map(text))
const sheet = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s }, svg = t => { const d = document.createElement('div'); d.innerHTML = t; return d.firstElementChild }
const looks = { 'diffs-container': [sheet(codeCss), svg(codeIcons)], 'file-tree-container': [sheet(treeCss), svg(fileIcons)], 'x-find': [sheet(findCss), svg(findIcons)] }
const icons = svg(fileIcons); icons.style.position = 'absolute'; document.body.append(icons)
// Blood writes <x-shade> inside a host; what it puts in there lives in the host's shadow root.
const room = e => { const host = e.parentElement; if (host.shadowRoot) return host.shadowRoot; const r = host.attachShadow({ mode: 'open' }), [css, art] = looks[host.localName]; r.adoptedStyleSheets = [css]; r.append(art.cloneNode(true)); r.addEventListener('scroll', scrolled, true); return r }
customElements.define('x-shade', class extends HTMLElement {
  get firstChild() { return this.parentElement ? room(this).firstChild : null }
  insertBefore(n, before) { return room(this).insertBefore(n, before) }
})
// The page shell takes no frames from what it draws. This one can only show this same app, on one chat.
customElements.define('x-chat', class extends HTMLElement {
  connectedCallback() { queueMicrotask(() => { if (this.f || alone) return; const f = this.f = document.createElement('iframe'), to = new URL(location.pathname, location.origin); to.searchParams.set('one', this.dataset.on); to.hash = this.dataset.at; f.src = to; f.title = this.title; f.style.cssText = 'flex:1;min-width:0;border:0;background:transparent;color-scheme:inherit'; this.append(f) }) }
})
// A thread remembers whether its reader typed last in the side chat beside it or in its own message box, and going back there starts in the same one.
const spoke = new Map(), box = d => d.querySelector('[data-input=draft]'), pane = id => find(`[data-side-chat-pane${id ? `="${CSS.escape(id)}"` : ''}] iframe`)
let front = null
const at = () => front ?? decodeURIComponent(hash().split('?')[0].split('/')[2] ?? '')
document.addEventListener('focusin', e => {
  if (!e.target.closest?.('[data-input=draft],[data-term]')) return
  if (alone) frameElement?.dispatchEvent(new CustomEvent('side-spoke', { bubbles: true })); else if (at()) spoke.set(at(), '')
})
if (!alone) document.addEventListener('side-spoke', e => { const id = e.target.closest('[data-side-chat-pane]')?.dataset.sideChatPane; if (id && at()) spoke.set(at(), id) })
const went = extra.here; extra.here = id => { front = id; went(id) }
// Also for a thread that was there before this file was.
extra.entered = id => { if (!alone) { front = id; requestAnimationFrame(() => requestAnimationFrame(() => { const f = front === id && !spoke.get(id) && pane(); if (f) f.dataset.quiet = '' })) } }
extra.enter = id => {
  // A side chat that is drawn along with its thread leaves the message box of the thread its focus.
  if (alone) { const f = frameElement; if (f && 'quiet' in f.dataset) return void delete f.dataset.quiet; return box(document)?.focus() }
  front = id; const side = spoke.get(id), on = document.activeElement
  if (!side) { box(document)?.focus(); return void extra.entered(id) }
  const free = () => { const a = document.activeElement; return front === id && (a === on || !a || a === document.body) }
  // Its frame loads anew, so the box in it comes a little later.
  const until = performance.now() + 8000, look = () => {
    if (!free()) return
    const f = pane(side), b = f?.contentDocument && box(f.contentDocument)
    if (!f) return box(document)?.focus()
    if (matchMedia('(pointer: coarse)').matches) return
    if (b) { f.contentWindow.focus(); b.focus({ preventScroll: true }) } else if (performance.now() < until) setTimeout(look, 100)
  }
  requestAnimationFrame(() => requestAnimationFrame(look))
}
// A website beside the thread. It never gets this page's own address, so it cannot reach into the app.
customElements.define('x-page', class extends HTMLElement {
  connectedCallback() { queueMicrotask(() => { if (this.f) return; let to; try { to = new URL(this.dataset.at) } catch { return } if (!/^https?:$/.test(to.protocol) || to.origin === location.origin) { this.textContent = 'Blood Code cannot be opened inside itself.'; this.style.cssText = 'padding:24px;color:#111'; return } const f = this.f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-downloads'); f.referrerPolicy = 'no-referrer'; f.src = to; f.title = this.title; f.style.cssText = 'flex:1;min-width:0;border:0;background:#fff'; this.append(f) }) }
})
// Watched scrollers say where they are when the drawn part runs out, and how big they are.
const tell = (name, w, ...n) => app.event(name, w.dataset.watch, n.map(Math.round).join(' '))
const scrolled = e => { const w = e.target; if (!w.dataset?.watch) return
  if (w.dataset.watch.startsWith('panel-term:')) { const pin = w.scrollTop + w.clientHeight >= w.scrollHeight - 6, turned = pin !== (w.pin ?? true); w.pin = pin; const [from, to] = (w.querySelector('[data-span]')?.dataset.span ?? '0 0').split(' ').map(Number); if (turned || !pin && (w.scrollTop < from + 200 || w.scrollTop + w.clientHeight > to - 200)) app.event('panel-scroll', w.dataset.watch, `${Math.round(w.scrollTop)} ${w.clientHeight} ${pin ? 1 : 0}`); return }
  const [from, to] = (w.querySelector('[data-span]')?.dataset.span ?? '0 0').split(' ').map(Number); if (w.scrollTop < from + 150 || w.scrollTop + w.clientHeight > to - 150) tell('panel-scroll', w, w.scrollTop, w.clientHeight) }
document.addEventListener('scroll', scrolled, true)
addEventListener('pagehide', () => app.event('panel-pen-flush'))
// A right click on a file or folder of the tree opens its menu there.
document.addEventListener('contextmenu', e => { const n = e.composedPath().find(n => n.dataset?.act === 'panel-node'); if (!n || e.target.localName !== 'file-tree-container') return; e.preventDefault(); e.stopImmediatePropagation(); app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('menu-panel-node', n.dataset.id) }, true)
const deep = q => find(q) ?? [...document.querySelectorAll('diffs-container,file-tree-container')].map(e => e.shadowRoot?.querySelector(q)).find(Boolean)
// A hundred letters of the code font tell how many fit on a line. Cached so mousemove and ResizeObserver never thrash document.body.
let monoLetter = 0
const diffLetters = new Map()
const clearLetterCache = () => { monoLetter = 0; diffLetters.clear() }
const measureSpan = (fontFamily, fontSize) => {
  const p = document.createElement('span')
  p.textContent = '0'.repeat(100)
  p.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:13px/20px var(--font-mono)'
  if (fontFamily) p.style.fontFamily = fontFamily
  if (fontSize) p.style.fontSize = fontSize
  document.body.append(p)
  const n = p.getBoundingClientRect().width
  p.remove()
  return n
}
const letter = w => {
  const f = w && w !== document.body ? w.querySelector('diffs-container')?.shadowRoot?.querySelector('pre') : null
  if (!f) return (monoLetter ||= measureSpan('', ''))
  const c = getComputedStyle(f), k = `${c.fontFamily}\n${c.fontSize}`
  let n = diffLetters.get(k)
  if (!n) { n = measureSpan(c.fontFamily, c.fontSize); diffLetters.set(k, n) }
  return n
}
new MutationObserver(clearLetterCache).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] })
const roomQueue = new Set(), watched = new WeakSet()
let roomRaf = 0
const flushRooms = () => {
  roomRaf = 0
  for (const w of roomQueue) {
    if (w.isConnected && w.clientWidth) tell('panel-room', w, w.dataset.watch.startsWith('panel-term:') ? w.offsetWidth : w.clientWidth, w.clientHeight, letter(w))
  }
  roomQueue.clear()
}
const sizes = new ResizeObserver(all => { for (const { target: w } of all) if (w.isConnected) roomQueue.add(w); if (roomQueue.size && !roomRaf) roomRaf = requestAnimationFrame(flushRooms) })
// A font that arrives late has other widths than the one that stood in for it.
document.fonts.addEventListener('loadingdone', () => { clearLetterCache(); for (const w of document.querySelectorAll('[data-watch]')) if (watched.has(w)) { sizes.unobserve(w); sizes.observe(w) } })
const drawnDue = new Map()
// Several tabs of the browser share what is written down. Each writes only what it changed since it last read or wrote it: threads by name, and the rest one by one.
let knew = null
const parsed = t => { try { return JSON.parse(t) } catch { return null } }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const NAMED = { sides: x => x.thread, kept: x => x.thread, repos: x => x.thread + '\n' + x.path, devices: x => x.split('\t', 2).join('\t'), undevices: x => x }
const merged = (had, mine, was) => {
  const out = { ...had }
  for (const k of new Set([...Object.keys(mine), ...Object.keys(was ?? {})])) {
    if (same(mine[k], was?.[k])) continue
    const name = NAMED[k], m = mine[k]
    if (k === 'diffs') { out[k] = merged(had[k] ?? {}, m ?? {}, was?.[k]); continue }
    if (!name || !Array.isArray(m)) { out[k] = m; continue }
    const old = new Map((was?.[k] ?? []).map(x => [name(x), x])), now = new Map(m.map(x => [name(x), x])), all = new Map((had[k] ?? []).map(x => [name(x), x]))
    for (const [n, x] of now) if (!same(x, old.get(n))) all.set(n, x)
    for (const n of old.keys()) if (!now.has(n)) all.delete(n)
    out[k] = [...all.values()].slice(-60)
  }
  return out
}
const keep = v => {
  const mine = parsed(v), had = parsed(localStorage.getItem('blood:panel')); if (!mine) return
  try { localStorage.setItem('blood:panel', had ? JSON.stringify(merged(had, mine, knew)) : v); knew = mine } catch { }
}
Object.assign(extra, {
  'panel-keep': v => popped ? main.say('pop-side', popped, v) : keep(v),
  'panel-focus': q => requestAnimationFrame(() => { const e = deep(q); if (!e?.matches('[data-surface-launcher-keys]') || !e.contains(document.activeElement)) e?.focus({ preventScroll: true }) }),
  // After rows were drawn: watch a new scroller, and report rows that came out taller or shorter than was worked out.
  'panel-drawn': name => {
    const w = deep(`[data-watch="${name}"]`); if (!w) return
    if (!watched.has(w)) { watched.add(w); sizes.observe(w) }
    const f = w.querySelector('[data-pen]'); if (f) lay(f); drawn(w); redraw(w)
    if (drawnDue.has(name)) cancelAnimationFrame(drawnDue.get(name))
    drawnDue.set(name, requestAnimationFrame(() => {
      drawnDue.delete(name)
      if (!w.isConnected) return
      const off = []
      for (const h of w.querySelectorAll('diffs-container')) for (const pre of h.shadowRoot?.querySelectorAll('pre[data-overflow=wrap][data-file]') ?? []) for (const r of pre.querySelectorAll('[data-row]')) { const tall = r.offsetHeight; if (tall && Math.abs(tall - (r.dataset.tall ?? 20)) > 1) off.push(`${pre.dataset.file} ${r.dataset.row} ${tall}`) }
      if (off.length && off.join() !== w.off) { w.off = off.join(); app.event('panel-tall', name, off.join(';')) }
    }))
  },
  // Blood asks to be woken: "ms key". A new wish for the same key replaces the old one.
  'panel-url': u => window.open(u, '_blank', 'noopener'),
  'panel-soon': v => { const at = v.indexOf(' '), k = v.slice(at + 1); clearTimeout(soon.get(k)); soon.set(k, setTimeout(() => { soon.delete(k); app.event('panel-pen-save', k) }, +v.slice(0, at))) },
  'panel-hold': v => { onbeforeunload = v ? e => e.preventDefault() : null },
  'panel-save': v => { const at = v.indexOf('\n'); save(v.slice(0, at), new Blob([v.slice(at + 1)])) },
  'panel-fetch': async v => { const at = v.indexOf('\n'); try { const r = await fetch(v.slice(at + 1)); if (!r.ok) throw 0; save(v.slice(0, at), await r.blob()) } catch { app.event('panel-file-unsaved') } },
  // After a terminal was drawn: watch its size, and stay at the end unless the reader went up.
  'panel-term-drawn': v => { const w = aside(`[data-watch="panel-term:${v.slice(1)}"]`); if (!w) return
    if (!watched.has(w)) { watched.add(w); sizes.observe(w); w.closest('[data-term]')?.addEventListener('wheel', termWheel, { passive: false }) } if (v[0] === '+') { w.pin = true; w.scrollTop = w.scrollHeight } },
  'panel-term-later': v => { const [ms, about, id] = v.split(' '); setTimeout(() => app.event('panel-term-waited', id, about), +ms) },
  'panel-term-next': () => requestAnimationFrame(() => app.event('panel-term-tick')),
  // After a step to another folder the deepest crumb comes into view, and then the one it is at.
  'panel-crumb-here': () => { const all = [...document.querySelectorAll('[data-file-crumb]')]; for (const e of [all.at(-1), all.find(e => e.dataset.currentFileCrumb === 'true')]) e?.scrollIntoView({ block: 'nearest', inline: 'nearest' }) },
  'panel-top': v => { const [name, y] = v.split(' '), w = deep(`[data-watch="${name}"]`); if (w) w.scrollTop = +y },
})
// How big a picture in the changes is, so its row can be as tall.
document.addEventListener('load', e => { const n = e.target, b = n.localName === 'img' && n.closest('diffs-container')?.querySelector('[data-act=panel-fold]'); if (b) app.event('panel-picture', b.dataset.id, n.naturalWidth + ' ' + n.naturalHeight); if (n.dataset?.panelSize) app.event('panel-image-size', n.dataset.panelSize, n.naturalWidth + ' ' + n.naturalHeight) }, true)
// Clicks inside a shadow root look like clicks on its host from outside, so they are taken here first.
document.addEventListener('click', e => {
  const path = e.composedPath(); if (!(path[0]?.getRootNode?.() instanceof ShadowRoot)) return
  const b = path.find(n => n.dataset?.act || n instanceof ShadowRoot); if (!b?.dataset) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event(b.dataset.act, b.dataset.id ?? '', b.dataset.act === 'panel-node' ? (e.shiftKey ? 's' : '') + (e.metaKey || e.ctrlKey ? 'm' : '') + (e.detail > 1 ? '2' : '') : '')
}, true)
// A link in a message that names a file of the project opens it here, not in a new page.
document.addEventListener('click', e => {
  const a = e.target.closest?.('.chat-markdown a[href]'), to = a?.getAttribute('href'); if (!to || a.hasAttribute('data-act') || a.hasAttribute('data-own-tab') || /^(https?|mailto|tel|data|blob|ircs?|xmpp|vscode(-insiders)?|cursor|zed):|^[#]/i.test(to)) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-path', '', decodeURI(to))
}, true)
// Terminals. Letters go through a hidden field so accents and other input methods work; every other key is named.
const field = e => e.target?.dataset?.termInput
// Words are found with ⌘F on a Mac. Elsewhere it is Ctrl+Shift+F, as Ctrl+F belongs to the shell. Split, new and close are in the table of src/menus_keys.blood.
const MAC = /mac|iphone|ipad|ipod/i.test(navigator.platform), seeks = e => !e.altKey && (e.key.toLowerCase() === 'f' || (e.code === 'KeyF' && /[^\x00-\x7f]/.test(e.key))) && (MAC ? e.metaKey && !e.ctrlKey && !e.shiftKey : e.ctrlKey && e.shiftKey && !e.metaKey)
document.addEventListener('keydown', e => {
  const id = field(e); if (!id || e.isComposing || e.key === 'Dead') return
  if (id.startsWith('sign-in/') && (e.key === 'Tab' || e.metaKey)) return
  const say = (a, v = '') => { e.preventDefault(); e.stopImmediatePropagation(); app.event(a, id, v) }
  if (seeks(e)) return say('panel-term-seek')
  const m = +e.shiftKey + 2 * e.altKey + 4 * e.ctrlKey + 8 * e.metaKey
  if (e.metaKey && !e.ctrlKey && !e.altKey) { const k = e.key.toLowerCase(); if (k === 'k' && !e.shiftKey) return say('panel-term-type', '\f'); if (!/^Arrow(Left|Right)$|^Backspace$/.test(e.key)) return }
  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { e.stopImmediatePropagation(); return }
  if (/^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-term-key', id, `${m} ${e.key}`)
}, true)
const typed = e => { const id = field(e); if (!id) return; if (e.type === 'input' && e.isComposing) return; e.stopImmediatePropagation(); const t = e.target.value; e.target.value = ''; if (t) app.event('panel-term-type', id, t) }
document.addEventListener('input', typed, true); document.addEventListener('compositionend', typed, true)
document.addEventListener('paste', e => { const id = field(e); if (!id) return; e.preventDefault(); e.stopImmediatePropagation(); const t = e.clipboardData.getData('text/plain'); if (t) app.event('panel-term-paste', id, t) }, true)
for (const [type, on] of [['focusin', 1], ['focusout', 0]]) document.addEventListener(type, e => { const id = field(e); if (!id) return; if (on) app.event('panel-term-here', id); app.event('panel-term-focused', id, String(on)); e.target.closest('[data-term]')?.toggleAttribute('data-live', !!on) })
// The mouse belongs to the program when it asked for it, unless shift is held; otherwise it selects text.
const spot = e => { const box = e.target.closest?.('[data-term]'), page = box?.querySelector('[data-span]'); if (!page) return; const r = page.getBoundingClientRect(), w = box.querySelector('[data-watch]'), rows = Math.floor((w.clientHeight - 8) / 18), all = Math.round(page.offsetHeight / 18), n = letter(document.body) / 100; return { box, page, id: box.dataset.term, col: Math.max(0, Math.floor((e.clientX - r.left) / n)), row: Math.max(0, Math.min(rows - 1, Math.floor((e.clientY - r.top) / 18) - (all - rows))) } }
let held = null, pull = null, dragged = false, rolling = 0, speed = 0
document.adoptedStyleSheets.push(sheet('[data-watch^="panel-term:"]::-webkit-scrollbar-track{margin-block:4px}[data-watch^="panel-term:"]::-webkit-scrollbar-thumb{border-right:2px solid transparent;background-clip:padding-box;border-radius:3px 5px 5px 3px}'))
// Marking text: the cell under the pointer, kept inside what is in view. Past an edge the text rolls on.
const cell = (p, e) => { const w = p.box.querySelector('[data-watch]').getBoundingClientRect(), page = p.box.querySelector('[data-span]'), r = page.getBoundingClientRect(), y = Math.max(Math.max(w.top, r.top), Math.min(w.bottom - 5, r.bottom - 1, e.clientY)); return `${Math.floor((y - r.top) / 18)} ${Math.max(0, Math.floor((e.clientX - r.left) / (letter(document.body) / 100)))}` }
const stretch = () => { const at = cell(pull, { clientX: pull.x, clientY: pull.y }); if (at === pull.at && !pull.went) return; if (at !== pull.at) { pull.at = at; pull.went = true; app.event('panel-term-hand', pull.id, 'move 0 ' + at) } }
const roll = n => { speed = n; if (!n) { clearInterval(rolling); rolling = 0 } else rolling ||= setInterval(() => { const w = pull?.box.querySelector('[data-watch]'); if (!w) return roll(0); w.scrollTop += speed * 18; stretch() }, 80) }
document.addEventListener('mousemove', e => { if (!pull) return; if (!(e.buttons & 1)) { roll(0); pull = null; return } pull.x = e.clientX; pull.y = e.clientY; const r = pull.box.querySelector('[data-watch]').getBoundingClientRect(), d = e.clientY < r.top + 4 ? e.clientY - r.top - 4 : e.clientY > r.bottom - 4 ? e.clientY - r.bottom + 4 : 0, by = Math.max(-1, Math.min(1, d / 50)); roll(d ? Math.sign(by) + Math.round(by * 14) : 0); stretch() })
document.addEventListener('copy', e => { const id = field(e); if (!id || !e.target.closest('[data-term]')?.querySelector('[data-marked="1"]')) return; e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-term-copy', id) }, true)
document.addEventListener('contextmenu', e => { const p = spot(e); if (!p) return; e.preventDefault(); e.stopImmediatePropagation(); if (p.page.dataset.mouse !== '0' && !e.shiftKey) return; app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('menu-panel-term', p.id) }, true)
// The bar that finds words belongs to one terminal, so its events carry that.
const bar = e => e.target?.dataset?.input === 'panel-term-query' ? e.target.closest('[data-term-bar]').dataset.termBar : ''
document.addEventListener('input', e => { const id = bar(e); if (id) { e.stopImmediatePropagation(); app.event('panel-term-query', id, e.target.value) } }, true)
document.addEventListener('keydown', e => {
  const box = e.target.closest?.('[data-term-bar]'), id = box?.dataset.termBar; if (!id || e.isComposing) return
  const say = a => { e.preventDefault(); e.stopImmediatePropagation(); app.event(a, id) }
  if (e.key === 'Escape') say('panel-term-shut'); else if (e.key === 'Enter' && e.target.localName === 'input') { if (!e.metaKey && !e.ctrlKey && !e.altKey) say(e.shiftKey ? 'panel-term-back' : 'panel-term-ahead') } else if (seeks(e)) say('panel-term-seek')
}, true)
Object.assign(extra, {
  'panel-term-bar': id => requestAnimationFrame(() => { const n = find(`[data-term-bar="${id}"] input`); n?.focus(); n?.select() }),
  'panel-term-clip': async id => { if (!navigator.clipboard?.readText) return setTimeout(() => app.event('panel-term-clip-no', id, 'read gone')); try { const t = await navigator.clipboard.readText(); if (t) app.event('panel-term-paste', id, t) } catch { app.event('panel-term-clip-no', id, 'read') } },
  'panel-term-copied': async v => { const at = v.indexOf('\n'), id = v.slice(0, at); if (!navigator.clipboard?.writeText) return setTimeout(() => app.event('panel-term-clip-no', id, 'copy gone')); try { await navigator.clipboard.writeText(v.slice(at + 1)) } catch { app.event('panel-term-clip-no', id, 'copy') } },
  // The row in view, or in the middle when it was not.
  'panel-term-show': v => requestAnimationFrame(() => { const at = v.indexOf(' '), w = find(`[data-watch="panel-term:${v.slice(at + 1)}"]`), m = w ? parseFloat(getComputedStyle(w.querySelector('[data-span]')).marginTop) : 4, y = +v.slice(0, at) * 18 + m; if (w && (y < w.scrollTop || y + 18 > w.scrollTop + w.clientHeight)) w.scrollTop = y - m - Math.floor((w.clientHeight - 8) / 36) * 18 }),
})
const poke = (p, what, up) => app.event('panel-term-mouse', p.id, `${what} ${p.col} ${p.row} ${up ? 1 : 0}`)
document.addEventListener('mousedown', e => { const p = spot(e); if (!p) return; if (p.page.dataset.mouse !== '0' && !e.shiftKey) { e.preventDefault(); held = { ...p, b: e.button }; poke(p, e.button); p.box.querySelector('textarea').focus() } else { p.box.querySelector('textarea').focus({ preventScroll: true }); if (!e.button) { e.preventDefault(); const at = cell(p, e); pull = { ...p, at, x: e.clientX, y: e.clientY }; app.event('panel-term-hand', p.id, `down ${e.detail} ${at}`) } } })
document.addEventListener('mouseup', e => { if (held) { poke({ ...held, ...(spot(e) ?? {}) }, held.b, true); held = null } if (pull) { roll(0); dragged = !!pull.went; pull = null } })
// Coalesce mouse-tracking and link-hover checks over terminals to one measurement per frame (zero DOM mutation).
let over = '', termMoveRaf = 0, termMoveEv = null
const flushTermMove = () => {
  termMoveRaf = 0
  const e = termMoveEv; termMoveEv = null
  if (!e) return
  const p = spot(e)
  if (p && p.page.dataset.mouse >= 1002 && (held ? p.col !== held.col || p.row !== held.row : p.page.dataset.mouse === '1003')) {
    if (held) Object.assign(held, { col: p.col, row: p.row })
    poke(p, 32 + (held ? held.b : 3))
  }
  if (e.buttons) return
  if (!p) {
    if (over) { const id = over.split('\n')[0]; over = ''; app.event('panel-term-over', id, '999999 0') }
    return
  }
  const at = `${p.id}\n${Math.floor((e.clientY - p.page.getBoundingClientRect().top) / 18)} ${p.col}`
  if (at !== over) { over = at; app.event('panel-term-over', p.id, at.split('\n')[1]) }
}
document.addEventListener('mousemove', e => {
  if (!held && !e.target.closest?.('[data-term]')) {
    if (termMoveRaf) { cancelAnimationFrame(termMoveRaf); termMoveRaf = 0; termMoveEv = null }
    if (over && !e.buttons) { const id = over.split('\n')[0]; over = ''; app.event('panel-term-over', id, '999999 0') }
    return
  }
  termMoveEv = { target: e.target, clientX: e.clientX, clientY: e.clientY, buttons: e.buttons }
  if (!termMoveRaf) termMoveRaf = requestAnimationFrame(flushTermMove)
})
document.addEventListener('click', e => { const p = spot(e); if (p && !dragged && (p.page.dataset.mouse === '0' || e.metaKey || e.ctrlKey)) app.event('panel-term-link', p.id, e.metaKey || e.ctrlKey ? 'out' : '') })
let turned = 0
function termWheel(e) { const p = spot(e); if (!p || p.page.dataset.alt !== 'true' && p.page.dataset.mouse === '0') return; e.preventDefault(); turned += e.deltaY; const n = Math.trunc(turned / 18); if (!n) return; turned -= n * 18; if (p.page.dataset.mouse !== '0') for (let i = 0; i < Math.min(5, Math.abs(n)); i++) poke(p, n < 0 ? 64 : 65); else app.event('panel-term-wheel', p.id, String(Math.max(-10, Math.min(10, n)))) }
// Dragging an edge. The page follows the pointer; Blood hears where it ended.
document.addEventListener('pointerdown', e => {
  const wide = e.target.closest?.('[data-workspace-area=panel] > [role=separator]'), tall = e.target.closest?.('[data-drag=panel-drawer]'), pane = e.target.closest?.('[data-drag=panel-pane]'); if (e.button || !(wide || tall || pane)) return
  const x0 = e.clientX, y0 = e.clientY, box = (wide ?? tall ?? pane).parentElement, r = box.getBoundingClientRect(), row = box.parentElement.getBoundingClientRect(), main = find('main').getBoundingClientRect(); let v
  e.preventDefault(); e.target.setPointerCapture(e.pointerId); document.documentElement.style.cursor = tall ? 'row-resize' : 'col-resize'
  const move = m => {
    if (tall) { v = Math.max(180, Math.min(main.height * .75, r.height + y0 - m.clientY)); box.style.height = v + 'px' }
    else { v = wide ? Math.max(360, Math.min(innerWidth * .7, main.width - 360, r.width + x0 - m.clientX)) : Math.max(160, Math.min(560, row.width - 256, r.width + x0 - m.clientX)); box.style.setProperty('--resizable-width', v + 'px') }
  }
  const done = () => { e.target.removeEventListener('pointermove', move); document.documentElement.style.cursor = ''; if (v) app.event('panel-size', tall ? 'tall' : wide ? 'wide' : 'pane', String(Math.round(v))) }
  e.target.addEventListener('pointermove', move); e.target.addEventListener('pointerup', done, { once: true }); e.target.addEventListener('pointercancel', done, { once: true })
}, true)
document.addEventListener('keydown', e => {
  // Its letters work wherever the focus is, except where something is written.
  const list = find('[data-surface-launcher-keys]'), k = latin(e); if (!list || !k || e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || !list.dataset.surfaceLauncherKeys.toLowerCase().includes(k)) return
  if (!list.checkVisibility({ visibilityProperty: true }) || e.composedPath()[0]?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])') || covered()) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-key', k)
}, true)
// The arrow keys go through what the empty panel can open, round at both ends. A menu inside keeps its own keys.
document.addEventListener('keydown', e => {
  const list = e.target.closest?.('[data-surface-launcher-keys]'), step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!list || !step || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
  const rows = [...list.querySelectorAll('[data-act=panel-open],[data-act=panel-launch-more]')], at = rows.indexOf(e.target); if (at < 0 && e.target !== list) return
  e.preventDefault(); rows.at(at < 0 ? (step > 0 ? 0 : -1) : (at + step) % rows.length)?.focus()
})
app.event('panel-server', '', window.bloodCodeServer ?? '')
const recall = () => { const last = localStorage.getItem('blood:panel'); knew = parsed(last); if (last) app.event('panel-last', '', last); if (popped) app.event('pop-bare') }; recall(); hello.push(recall)
// Over the page, the panel closes with Escape unless something inside it used the key.
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.repeat || e.defaultPrevented || e.isComposing || !find('[data-panel-sheet]')?.getClientRects().length || app.place('layer')?.childElementCount) return; e.preventDefault(); app.event('panel-toggle') })
// The edge of a list of files also moves with the arrow keys, 16px at a time, and to its ends.
document.addEventListener('keydown', e => {
  const pane = e.target.closest?.('[data-drag=panel-pane]'); if (!pane || e.altKey || e.ctrlKey || e.metaKey) return; const box = pane.parentElement, now = box.getBoundingClientRect().width, most = Math.max(160, Math.min(560, box.parentElement.clientWidth - 256))
  const v = { ArrowLeft: now + 16, ArrowRight: now - 16, Home: 160, End: most }[e.key]; if (v === undefined) return; e.preventDefault(); e.stopPropagation(); app.event('panel-size', 'pane', String(Math.round(Math.max(160, Math.min(most, v)))))
}, true)
extra['panel-copy-say'] = async v => { const at = v.indexOf('\n'), no = e => app.event('panel-copy-no', v.slice(0, at), e); if (!navigator.clipboard?.writeText) return setTimeout(no, 0, 'Clipboard API is unavailable while copying text.'); try { await navigator.clipboard.writeText(v.slice(at + 1)) } catch (e) { no(e.message ?? '') } }
