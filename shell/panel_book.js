// A book that is open: its reader in a worker (T3 Code's own, panel_epub.js), the page a chapter stands in, and the voice that reads it. Loaded with the first book; what is drawn around it is in src/panel_book.blood.
import { prepareEpubDocument, focusFullscreenVideo, externalUrl } from './panel_epub_page.js'
import { sounds } from './panel_text.js'
const app = window.bloodCode, V = new URL(import.meta.url).search, books = new Map(), coded = code => Object.assign(Error(code), { code })
const dark = () => document.documentElement.classList.contains('dark')

/** Opens the book, with its password when it has one. Its worker stays for the chapters until the file is closed. */
export async function open(o) {
  books.set(o.key, o); o.shut = () => { if (books.get(o.key) === o) books.delete(o.key); o.reader?.terminate() }
  const again = o.reader, w = o.reader ??= new Worker(new URL(`./panel_epub.js${V}`, import.meta.url), { type: 'module' })
  const got = await new Promise(ok => {
    w.onerror = () => ok({ type: 'error', code: 'office-viewer' }); w.onmessage = e => ok(e.data)
    if (again) w.postMessage({ type: 'unlock', password: o.word }); else { const all = o.bytes, b = all.byteLength === all.buffer.byteLength ? all.buffer : all.slice().buffer; w.postMessage({ type: 'open', bytes: b }, [b]); o.bytes = new Uint8Array() }
  })
  if (books.get(o.key) !== o) return
  if (got.type === 'password') throw coded(got.incorrect ? 'password-incorrect' : 'password-required')
  if (got.type === 'error') { w.terminate(); throw coded(got.code ?? 'parse-failed') }
  w.onerror = () => app.event('panel-look', o.key, 'fail\noffice-viewer 0')
  w.onmessage = ({ data: d }) => { if (d.type !== 'epub-page' || books.get(o.key) !== o) return; o.leaf = d; o.say(o.key, 'leaf', JSON.stringify({ index: d.index, title: d.title ?? '', fixed: !!d.fixed, voice: !!d.narration?.length, failure: d.failure ?? null })) }
  const { type: _type, ...about } = got; o.say(o.key, 'book', JSON.stringify(about))
}
const shown = new Map()
export const tell = q => { const o = books.get(q.key), n = shown.get(q.key); if (q.do === 'page') o?.reader.postMessage({ type: 'epub-page', index: q.n }); else if (q.do === 'spot') n?.go(q.text); else if (q.do === 'voice') n?.voice?.start(); else n?.voice?.stop() }

// The book's own recording, passage after passage, each marked in the text while it is heard. After T3's EpubNarration.tsx.
function reader(cues, page, end) {
  const a = document.createElement('audio'); a.preload = 'none'; let at = 0, on = false, turn = 0, lit = null, timer
  const mark = cue => {
    const d = page(), n = cue?.anchor ? d?.getElementById(cue.anchor) : null; if (n === lit) return
    lit?.classList.remove('t3-epub-narration-active'); lit = n ?? null; if (!n || !d.defaultView) return
    n.classList.add('t3-epub-narration-active'); const r = n.getBoundingClientRect(); if (r.top < 0 || r.bottom > d.defaultView.innerHeight) n.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const stop = () => { on = false; turn++; a.pause() }, finish = why => { stop(); at = 0; a.removeAttribute('src'); mark(); end(why) }
  const play = (cue, resume) => {
    const mine = ++turn, same = a.getAttribute('src') === cue.src, again = same && a.error !== null, from = resume && same ? a.currentTime : cue.begin
    if (!same) a.src = cue.src; else if (again) a.load()
    if (!resume || !same || again) a.currentTime = from
    a.play().catch(() => { if (mine === turn) finish('bad') })
  }
  const next = () => { const was = cues[at], cue = cues[++at]; if (!cue) return finish(''); if (a.ended || was.src !== cue.src || was.end === undefined || Math.abs(cue.begin - was.end) > .02) play(cue, false) }
  const keep = () => { const cue = cues[at]; if (!on || !cue) return; if (!a.seeking && cue.end !== undefined && a.currentTime >= cue.end) next(); if (on) mark(cues[at]) }
  a.onplaying = () => { clearInterval(timer); keep(); timer = setInterval(keep, 50) }; a.onpause = () => { clearInterval(timer); if (on && !a.ended && a.paused && !a.seeking && a.readyState > 2) { stop(); end('') } }
  a.ontimeupdate = keep; a.onerror = () => { if (on && a.error) finish('bad') }; a.onended = () => { if (on && a.ended) next() }
  return { node: a, start: () => { if (on || !cues[at]) return; on = true; play(cues[at], true) }, stop, shut: () => { stop(); clearInterval(timer); lit?.classList.remove('t3-epub-narration-active') } }
}

customElements.define('x-book', class extends HTMLElement {
  static observedAttributes = ['data-zoom', 'data-name']
  connectedCallback() { queueMicrotask(() => { if (this.isConnected && !this.f) this.show() }) }
  disconnectedCallback() { queueMicrotask(() => { if (this.isConnected) return; this.eye?.disconnect(); this.look?.disconnect(); this.voice?.shut(); if (shown.get(this.dataset.key) === this) shown.delete(this.dataset.key) }) }
  attributeChangedCallback() { if (this.f) { this.f.title = this.dataset.name; this.size() } }
  show() {
    const leaf = this.leaf = books.get(this.dataset.key)?.leaf; if (!leaf?.source) return; shown.set(this.dataset.key, this)
    const box = this.box = document.createElement('div'), f = this.f = document.createElement('iframe'); f.title = this.dataset.name; f.setAttribute('sandbox', 'allow-same-origin')
    if (leaf.narration?.length) { this.voice = reader(leaf.narration, () => f.contentDocument, why => app.event('panel-look', this.dataset.key, 'voice\n' + why)); this.append(this.voice.node) }
    f.onload = () => this.ready(); this.draw(); this.size(); box.append(f); this.append(box)
    if (leaf.fixed) { this.eye = new ResizeObserver(() => this.size()); this.eye.observe(this) }
    if (leaf.dark) { let was = dark(); this.look = new MutationObserver(() => { if (was !== dark()) { was = dark(); this.draw() } }); this.look.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }) }
  }
  draw() { const { leaf, f } = this, night = !!leaf.dark && dark(); f.className = `block border-0 ${leaf.fixed ? 'origin-top-left' : 'size-full'} ${night ? '' : 'bg-white'}`; f.srcdoc = night ? leaf.dark : leaf.source }
  // A page with a size of its own is fitted into the room there is; any other only gets larger letters.
  size() {
    const { leaf: { fixed }, f, box } = this, zoom = this.dataset.zoom / 100
    if (!fixed) { box.className = 'size-full'; f.contentDocument?.documentElement?.style.setProperty('zoom', String(zoom), 'important'); return }
    const k = Math.min(this.clientWidth / fixed.width, this.clientHeight / fixed.height) * zoom; box.className = 'mx-auto'; box.style.cssText = `width:${fixed.width * k}px;height:${fixed.height * k}px;overflow:hidden`; f.style.cssText = `width:${fixed.width}px;height:${fixed.height}px;transform:scale(${k})`
  }
  go(spot) { const d = this.f?.contentDocument; if (!d?.body) return; if (spot) (d.getElementById(spot) ?? d.getElementsByName(spot)[0])?.scrollIntoView(); else d.defaultView?.scrollTo(0, 0) }
  ready() {
    const d = this.f.contentDocument; if (!d?.body) return
    prepareEpubDocument(d); for (const v of d.querySelectorAll('video')) v.onfullscreenchange = () => focusFullscreenVideo(v)
    d.addEventListener('play', sounds, true); this.size(); this.go(this.dataset.spot)
    d.onclick = e => {
      const a = e.target instanceof d.defaultView.Element && e.target.closest('a[href]'); if (!a) return; e.preventDefault()
      const out = a.getAttribute('data-epub-external'); if (out !== null) { const url = externalUrl(out); if (url && e.isTrusted) window.open(url, '_blank', 'noopener,noreferrer'); return }
      const n = a.getAttribute('data-epub-index'); if (n !== null) app.event('panel-look-go', `${n} ${a.getAttribute('data-epub-anchor') ?? ''}`)
    }
  }
})
