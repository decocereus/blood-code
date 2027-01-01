// What a file's text needs from the browser: its encoding, the frame a notebook's page stands in, selecting and copying only what is shown, and one sound at a time.
import { extra } from './main.js'
const app = window.bloodCode, control = c => (c < 32 && c !== 9 && c !== 10 && c !== 12 && c !== 13) || c === 127
// By the first 512 bytes, as T3 Code tells them apart. UTF-16 without a mark shows as zeros in every other place.
export const coded = b => {
  if (b[0] === 0xff && b[1] === 0xfe) return 'utf-16le'; if (b[0] === 0xfe && b[1] === 0xff) return 'utf-16be'
  const s = b.subarray(0, 512)
  if (s.includes(0)) { const high = s[0] === 0 ? 0 : 1; return s.length >= 4 && s.length % 2 === 0 && s.every((c, i) => i % 2 === high ? c === 0 : !control(c)) ? high ? 'utf-16le' : 'utf-16be' : 'binary' }
  let n = 0; for (let i = 0; i < s.length; i++) if (!(s[i] === 0x1b && (s[i + 1] === 0x5b || s[i + 1] === 0x5d)) && control(s[i])) n++
  return n * 10 > s.length ? 'binary' : 'utf-8'
}
const wrong = code => Object.assign(Error(code), { code })
/** The text of a file. `cut` says that there is more of it than these bytes. */
export const told = async (b, cut) => {
  const code = coded(b), read = name => new TextDecoder(name, { fatal: true }).decode(b, { stream: !!cut }), sound = t => { if (t.includes('\0')) throw wrong('text-binary'); return t }
  if (code === 'binary') throw wrong('text-binary')
  let text; try { text = read(code) } catch { if (code !== 'utf-8') throw wrong('text-binary') }
  if (text !== undefined) return sound(text)
  const { createLegacyTextEncodingDetector } = await import('./panel_legacy.js'), d = createLegacyTextEncodingDetector(); d.push(b)
  try { text = read(d.encoding()) } catch { throw wrong('text-not-utf8') }
  return sound(text)
}
// What a notebook saved as a page stands in a frame of its own. No script runs in it and it loads nothing; the page around it may only measure it.
const LOOK = 'html{background:var(--background);color:var(--foreground);font:15px/1.65 system-ui,sans-serif}body{box-sizing:border-box;margin:0;padding:16px;display:flow-root;background:var(--card);overflow-wrap:anywhere}h1,h2,h3{line-height:1.25}img{max-width:100%;height:auto}table{border-collapse:collapse;min-width:100%;max-width:100%}td,th{border:1px solid var(--border);padding:6px 12px;text-align:left}th,tr:nth-child(even){background:var(--background)}pre{white-space:pre-wrap}*{scrollbar-width:thin}'
const frames = new Set(), dye = root => { const c = getComputedStyle(document.documentElement); root.style.colorScheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'; for (const k of ['--background', '--foreground', '--card', '--border']) root.style.setProperty(k, c.getPropertyValue(k)) }
new MutationObserver(() => { for (const f of frames) if (f.contentDocument?.documentElement) dye(f.contentDocument.documentElement) }).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
customElements.define('x-output', class extends HTMLElement {
  static observedAttributes = ['data-html']
  connectedCallback() { queueMicrotask(() => this.show()) }
  attributeChangedCallback() { if (this.f) this.show() }
  disconnectedCallback() { queueMicrotask(() => { if (!this.isConnected) { frames.delete(this.f); this.eye?.disconnect() } }) }
  show() {
    if (!this.isConnected) return
    if (!this.f) { const f = this.f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-same-origin'); f.loading = 'lazy'; f.title = this.title; f.style.cssText = 'display:block;width:100%;border:0;height:80px'; f.onload = () => this.size(); this.append(f) }
    frames.add(this.f); this.f.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><style>${LOOK}</style><body>${this.dataset.html}</body>`
  }
  size() {
    const d = this.f.contentDocument, w = d?.defaultView; if (!d?.body || !w) return
    dye(d.documentElement); this.eye?.disconnect()
    const fit = () => { const n = Math.ceil(d.body.getBoundingClientRect().height) + Math.max(0, w.innerHeight - d.documentElement.clientHeight); if (n > 0) this.f.style.height = n + 'px' }
    this.eye = new ResizeObserver(fit); this.eye.observe(d.body); fit()
  }
})
// ⌘A in a file that is shown selects that file, not the page around it.
const mac = /Mac|iP/.test(navigator.platform), SHOWN = '[data-file-content-focus],[data-watch=panel-look],[data-watch=panel-look-list],x-pdf'
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'a' || (mac ? !e.metaKey || e.ctrlKey : !e.ctrlKey || e.metaKey) || e.composedPath()[0]?.matches?.('input,textarea,[contenteditable=true]')) return
  const room = e.target.closest?.(SHOWN); if (!room) return
  e.preventDefault(); e.stopPropagation(); getSelection()?.selectAllChildren(room)
}, true)
// Cells that are copied go to the clipboard the way a spreadsheet takes them. Blood writes them.
let cells = ''
extra['panel-table-text'] = t => { cells = t }
document.addEventListener('copy', e => {
  const pick = getSelection(); if (!pick?.rangeCount || pick.isCollapsed || e.defaultPrevented) return
  const r = pick.getRangeAt(0), at = r.commonAncestorContainer, near = at.nodeType === 1 ? at : at.parentElement, room = near?.closest('[data-watch=panel-look],[data-watch=panel-look-list]'), table = near?.closest('table') ?? (room && room.querySelector(':scope > table')); if (!table || !room?.contains(table)) return
  const rows = []; let n = 0, left = Infinity
  for (const row of table.rows) {
    if (!r.intersectsNode(row)) continue
    const line = [], all = [...row.cells].filter(c => !c.matches('.select-none,thead th:not([scope])'))
    for (const [i, c] of all.entries()) {
      if (!r.intersectsNode(c)) { line.push(null); continue }
      const from = c.contains(r.startContainer), to = c.contains(r.endContainer); let text = c.textContent
      if (from || to) { const part = document.createRange(); part.selectNodeContents(c); if (from) part.setStart(r.startContainer, r.startOffset); if (to) part.setEnd(r.endContainer, r.endOffset); text = part.toString(); if (!text && (to || c.textContent)) { line.push(null); continue } }
      line.push(text); n++; left = Math.min(left, i)
    }
    const end = line.findLastIndex(t => t !== null); if (end >= 0) rows.push(line.slice(0, end + 1).map(t => t ?? ''))
  }
  if (n < 2) return
  const last = table.rows[table.rows.length - 1], whole = r.intersectsNode(table.rows[0]) && r.comparePoint(table.rows[0], 0) >= 0 && r.comparePoint(last, last.childNodes.length) <= 0
  cells = ''; app.event('panel-table-copy', whole ? 'all' : '', JSON.stringify(rows.map(l => l.slice(left))))
  if (cells) { e.preventDefault(); e.clipboardData.setData('text/plain', cells) }
}, true)
// A sound that starts stops the one that plays, in every window of the app.
let sings; const line = new BroadcastChannel('blood:sound'), still = e => { if (sings && sings !== e) sings.pause(); sings = e }
line.onmessage = () => still()
/** A page in a frame tells of its sounds too. */
export const sounds = e => { if (e.target.localName === 'audio') { still(e.target); line.postMessage('') } }
document.addEventListener('play', sounds, true)
