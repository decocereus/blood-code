// The bytes of files that are more than text: fetches them, opens archives and databases, and hands texts and pictures to Blood (src/panel_look*.blood), which reads and draws them.
import { extra } from './main.js'
const app = window.bloodCode, open = new Map(), say = (key, what, text = '') => app.event('panel-look', key, what + '\n' + text)
const wrong = (code, size = 0) => Object.assign(Error(code), { code, size }), PICTURE = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', bmp: 'image/bmp', ico: 'image/x-icon', svg: 'image/svg+xml' }
const ending = n => n.slice(n.lastIndexOf('.') + 1).toLowerCase()
async function bytes(url, limit, signal) {
  const r = await fetch(url, { signal }); if (!r.ok) throw wrong(r.status === 404 ? 'document-unavailable' : 'read-failed'); const said = +r.headers.get('content-length')
  if (limit && said > limit) { r.body?.cancel(); throw wrong('document-too-large', said) }
  const parts = [], from = r.body.getReader(); let n = 0
  for (;;) { const { done, value } = await from.read(); if (done) break; n += value.length; if (limit && n > limit) { from.cancel(); throw wrong('document-too-large', said || n) } parts.push(value) }
  const all = new Uint8Array(n); let at = 0; for (const p of parts) { all.set(p, at); at += p.length } return all
}
const inflate = async (b, how, most) => { const r = new Blob([b]).stream().pipeThrough(new DecompressionStream(how)).getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > most) { r.cancel(); throw wrong('archive-expanded-too-large') } parts.push(value) } return new Uint8Array(await new Blob(parts).arrayBuffer()) }
// Archives
function zip(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length); let at = b.length - 22; while (at >= 0 && at > b.length - 65558 && v.getUint32(at, true) !== 0x06054b50) at--
  if (at < 0 || v.getUint32(at, true) !== 0x06054b50) throw wrong('zip-unreadable')
  const n = v.getUint16(at + 10, true), out = []; let p = v.getUint32(at + 16, true); if (n === 65535 || p === 0xffffffff) throw wrong('zip64-unsupported'); if (n > 2048) throw wrong('archive-too-many-entries')
  for (let i = 0; i < n; i++) {
    if (p + 46 > b.length || v.getUint32(p, true) !== 0x02014b50) throw wrong('zip-directory-damaged')
    const flag = v.getUint16(p + 8, true), how = v.getUint16(p + 10, true), time = v.getUint16(p + 12, true), date = v.getUint16(p + 14, true), pack = v.getUint32(p + 20, true), size = v.getUint32(p + 24, true), a = v.getUint16(p + 28, true), c = v.getUint16(p + 30, true), d = v.getUint16(p + 32, true), from = v.getUint32(p + 42, true)
    const path = new TextDecoder().decode(b.subarray(p + 46, p + 46 + a)); out.push({ path, size, dir: path.endsWith('/'), modified: date ? Date.UTC(1980 + (date >> 9), (date >> 5 & 15) - 1, date & 31, time >> 11, time >> 5 & 63) : 0, zone: 'UTC', flag, how, pack, from }); p += 46 + a + c + d
  }
  return out
}
async function unzip(b, e, most) {
  if (e.flag & 1) throw wrong('encryption-unsupported'); if (e.size > most) throw wrong('archive-entry-too-large'); const v = new DataView(b.buffer, b.byteOffset, b.length); if (e.from + 30 > b.length) throw wrong('zip-directory-damaged')
  const at = e.from + 30 + v.getUint16(e.from + 26, true) + v.getUint16(e.from + 28, true), raw = b.subarray(at, at + e.pack); if (e.how === 0) return raw; if (e.how !== 8) throw wrong('archive-entry-unavailable'); return inflate(raw, 'deflate-raw', most)
}
function tar(b) {
  const out = [], t = (at, n) => { let end = at; while (end < at + n && b[end]) end++; return new TextDecoder().decode(b.subarray(at, end)) }, num = (at, n) => { if (b[at] & 128) throw wrong('tar-numeric-format'); return parseInt(t(at, n).trim() || '0', 8) }; let at = 0, long = '', to = ''
  while (at + 512 <= b.length && b[at]) {
    let sum = 256; for (let i = 0; i < 512; i++) if (i < 148 || i > 155) sum += b[at + i]; if (sum !== num(at + 148, 8)) throw wrong('tar-header-damaged')
    const size = num(at + 124, 12), kind = String.fromCharCode(b[at + 156] || 48), from = at + 512; if (!(size >= 0) || from + size > b.length) throw wrong('archive-entry-damaged')
    if (kind === 'L') long = t(from, size); else if (kind === 'K') to = t(from, size)
    else if (kind === 'x') { const x = new TextDecoder().decode(b.subarray(from, from + size)); for (const l of x.split('\n')) { const m = /^\d+ (path|linkpath)=(.*)$/.exec(l); if (m) m[1] === 'path' ? long = m[2] : to = m[2] } }
    else if (kind !== 'g') { const lead = t(at + 257, 5) === 'ustar' ? t(at + 345, 155) : ''; out.push({ path: (long || (lead ? lead + '/' : '') + t(at, 100)).replace(/^\.\//, ''), size, dir: kind === '5', modified: num(at + 136, 12) * 1000, link: kind === '1' || kind === '2' ? to || t(at + 157, 100) : '', from }); long = to = ''; if (out.length > 2048) throw wrong('archive-too-many-entries') }
    at = from + Math.ceil(size / 512) * 512
  }
  return out.filter(e => e.path)
}
const MOST = 200 * 2 ** 20, locks = () => import('./panel_locks.js')
// A zip with locked entries is opened whole, with the word the reader gave.
const unlocked = async (o, b, list) => { if (!list.some(e => e.flag & 1)) return e => unzip(b, e, MOST); if (o.word === undefined) throw wrong('password-required'); const all = await (await locks()).zip(b, o.word, MOST); return async e => all.get(e.path) ?? new Uint8Array() }
const listed = o => {
  if (!o.list.length) throw wrong('archive-empty'); say(o.key, 'list', JSON.stringify(o.list.map(({ path, size, dir, modified, zone, link }) => ({ path, size, dir: !!dir, modified, day: modified > 0 ? new Date(modified).toLocaleDateString(undefined, { timeZone: zone }) : '', link: link || '' }))))
}
async function archive(o) {
  // Of a disk image only what the listing needs is read, however large it is.
  if (/\.dmg$/i.test(o.name) || (o.bytes?.length >= 512 && new TextDecoder().decode(o.bytes.subarray(-512, -508)) === 'koly')) {
    const m = await import('./panel_dmg.js'), from = o.bytes ? m.bytesSource(o.bytes) : await m.httpByteSource(o.url, o.limit || Infinity, o.stop.signal), disk = await m.listDiskImage(from); if (open.get(o.key) !== o) return
    say(o.key, 'size', String(from.size)); say(o.key, 'volume', disk.volume ?? ''); o.list = disk.entries.map(e => ({ path: e.path, size: e.size, dir: e.directory, modified: e.modified ? Date.parse(e.modified) : 0, link: e.link })); o.take = e => disk.readFile(e.path, 10 * 2 ** 20, o.stop.signal)
    return listed(o)
  }
  let b = o.bytes
  if (b[0] === 0x50 && b[1] === 0x4b) { const list = zip(b), take = await unlocked(o, b, list); o.list = list; o.take = e => { if (e.size > 10 * 2 ** 20) throw wrong('archive-entry-too-large'); return take(e) } }
  else {
    if (b[0] === 0x1f && b[1] === 0x8b) { try { b = await inflate(b, 'gzip', MOST) } catch (e) { throw e.code ? e : wrong('archive-entry-damaged') } if (!(b.length >= 512 && new TextDecoder().decode(b.subarray(257, 262)) === 'ustar') && !/\.(tgz|tar\.gz)$/i.test(o.name)) { o.list = [{ path: o.name.replace(/\.gz$/i, ''), size: b.length, modified: 0, from: 0 }]; o.take = async () => b } }
    if (!o.list) { if (b.length < 512) throw wrong('zip-unreadable'); o.list = tar(b); o.take = async e => { if (e.size > 10 * 2 ** 20) throw wrong('archive-entry-too-large'); return b.subarray(e.from, e.from + e.size) } }
  }
  listed(o)
}
const plain = b => { if (b.subarray(0, 512).includes(0)) return null; try { return new TextDecoder('utf-8', { fatal: true }).decode(b.subarray(0, 2 ** 20), { stream: b.length > 2 ** 20 }) } catch { return null } }
const blob = (o, b, type) => { const u = URL.createObjectURL(new Blob([b], { type })); o.urls.push(u); return u }
// Databases
let sql; const engine = () => sql ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('./panel_sql.js', import.meta.url); s.onload = () => ok(window.initSqlJs({ locateFile: () => new URL('./panel_sql.wasm', import.meta.url).href })); s.onerror = () => { sql = undefined; no(wrong('preview-failed')) }; document.head.append(s) })
const named = n => '"' + n.replaceAll('"', '""') + '"'
async function base(o) {
  const S = await engine(); if (!open.has(o.key)) return
  try { o.db = new S.Database(o.bytes); const names = o.db.exec("select name from sqlite_master where type in ('table','view') and name not like 'sqlite_%' order by type, name")[0]?.values.map(r => r[0]) ?? []; if (names.length > 100) throw wrong('database-too-many-tables')
    say(o.key, 'tables', JSON.stringify(names.map(name => { let count = 0; try { count = o.db.exec(`select count(*) from ${named(name)}`)[0].values[0][0] } catch { } return { name, count } }))) } catch (e) { throw e.code ? e : wrong('read-failed') }
}
function rows(o, { table, page }) {
  let q; try { q = o.db.prepare(`select * from ${named(table)} limit 50 offset ${page * 50}`); const columns = q.getColumnNames().slice(0, 50), out = []; while (q.step()) out.push(q.get().slice(0, 50).map(c => c === null ? 'NULL' : c instanceof Uint8Array ? `[blob: ${c.length} byte${c.length === 1 ? '' : 's'}]` : String(c).slice(0, 1024))); say(o.key, 'rows', JSON.stringify({ table, page, columns, rows: out })) } catch { say(o.key, 'fail', 'table-unavailable 0') } finally { q?.free() }
}
// Documents made of XML in a zip. Only the parts that carry text or pictures are handed over.
const PARTS = /(\.rels|\.css|\.opf|\.ncx|\.x?html?|^META-INF\/(container|manifest)\.xml|^mimetype|^content\.xml|^styles\.xml|^word\/(document|numbering|styles|footnotes)\.xml|^xl\/(workbook|sharedStrings|styles|worksheets\/[^/]+)\.xml|^ppt\/(presentation|slides\/[^/]+|notesSlides\/[^/]+|slideLayouts\/[^/]+|slideMasters\/[^/]+)\.xml)\s*$/i
async function office(o) {
  let b = o.bytes; if (b[0] === 0xd0 && b[1] === 0xcf) b = (await locks()).office(b, o.word)
  let list; try { list = zip(b) } catch (e) { throw wrong(e.code === 'zip-unreadable' ? 'office-invalid' : e.code === 'archive-too-many-entries' ? 'office-too-many-entries' : e.code) }
  const take = await unlocked(o, b, list), parts = {}, pics = {}, odf = list.find(e => e.path === 'META-INF/manifest.xml'), locked = odf && new TextDecoder().decode(await take(odf)).includes('encryption-data') ? new Map() : null; let all = 0
  if (locked) { for (const e of list) { all += e.size; if (all > MOST) throw wrong('office-too-large-expanded'); if (!e.dir) locked.set(e.path, (await take(e)).slice()) } await (await locks()).odf(locked, o.word); all = 0 }
  for (const e of list) { if (e.dir) continue; const pic = PICTURE[ending(e.path)]; if (!pic && !PARTS.test(e.path)) continue; all += e.size; if (all > MOST) throw wrong('office-too-large-expanded'); const t = locked?.get(e.path) ?? await take(e); if (pic) pics[e.path] = blob(o, t, pic); else parts[e.path] = new TextDecoder(t[0] === 0xff ? 'utf-16le' : t[0] === 0xfe ? 'utf-16be' : 'utf-8').decode(t) }
  if (open.has(o.key)) say(o.key, 'parts', JSON.stringify({ parts, pics }))
}
const words = o => { const b = o.part && o.bytes.length > o.part ? o.bytes.subarray(0, o.part) : o.bytes, code = b[0] === 0xff && b[1] === 0xfe ? 'utf-16le' : b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : 'utf-8'; return new TextDecoder(code).decode(b, { stream: b !== o.bytes }) }
const KINDS = { archive, sqlite: base, office, text: async o => { const t = words(o); if (t.includes('\0')) throw wrong('text-binary'); say(o.key, o.part && o.bytes.length > o.part ? 'part' : 'text', t) }, latin: async o => { let t = ''; for (let i = 0; i < o.bytes.length; i += 32768) t += String.fromCharCode(...o.bytes.subarray(i, i + 32768)); say(o.key, 'text', t) }, font: async o => { const f = await new Promise((ok, no) => { const r = new FileReader; r.onload = () => ok(r.result); r.onerror = () => no(wrong('read-failed')); r.readAsDataURL(new Blob([o.bytes], { type: 'font/' + ending(o.name) })) }); try { await new FontFace('look', o.bytes.slice().buffer).load() } catch { throw wrong('font-damaged') } say(o.key, 'font', f) } }
const run = async o => {
  const slow = o.limit ? setTimeout(() => { if (open.get(o.key) === o) { say(o.key, 'fail', 'slow 0'); drop(o.key) } }, 30000) : 0
  try { if (!o.bytes && !(o.how === 'archive' && /\.dmg$/i.test(o.name))) { o.bytes = await bytes(o.url, o.limit, o.stop.signal); if (open.get(o.key) !== o) return; say(o.key, 'size', String(o.bytes.length)) } await KINDS[o.how](o) } catch (e) { if (open.get(o.key) !== o || e.name === 'AbortError') return; if (/^password-/.test(e.code)) say(o.key, 'password', e.code === 'password-incorrect' ? '1' : ''); else say(o.key, 'fail', `${e.code ?? (e instanceof TypeError ? 'read-failed' : 'preview-failed')} ${e.size ?? 0}`) } finally { clearTimeout(slow) }
}
const drop = key => { const o = open.get(key); if (!o) return; open.delete(key); o.stop.abort(); o.db?.close(); for (const u of o.urls) URL.revokeObjectURL(u) }
Object.assign(extra, {
  'look-open': v => { const o = { ...JSON.parse(v), urls: [], stop: new AbortController() }; drop(o.key); open.set(o.key, o); run(o) },
  // The password for a file that asked for one. The spinner is drawn before the work starts.
  'look-word': v => { const { key, text } = JSON.parse(v), o = open.get(key); if (o) { o.word = text; setTimeout(() => run(o), 50) } },
  'look-ask': async v => {
    const q = JSON.parse(v), o = open.get(q.key); if (!o) return; if (q.what === 'rows') { queueMicrotask(() => rows(o, q)); return }
    const e = o.list[q.at]; try { const b = await o.take(e), pic = PICTURE[ending(e.path)], t = pic ? null : plain(b); say(o.key, 'entry', `${q.at} ${pic ? 'picture' : t === null ? 'no' : b.length > 2 ** 20 ? 'cut' : 'text'}\n${pic ? blob(o, b, pic) : t ?? ''}`) } catch (x) { say(o.key, 'entry', `${q.at} bad\n${x.code ?? 'archive-entry-damaged'}`) }
  },
  'look-drop': drop,
})
// A page or a sample in a frame that can never reach this app: it has no origin of its own.
customElements.define('x-box', class extends HTMLElement {
  connectedCallback() { queueMicrotask(() => { if (this.f) return; const f = this.f = document.createElement('iframe'), d = this.dataset; if (d.pdf === undefined) f.setAttribute('sandbox', d.may ?? ''); else f.referrerPolicy = 'no-referrer'; if (d.src) { if (!/^(https?|blob):/.test(d.src)) return; f.src = d.src } else f.srcdoc = d.html ?? ''; f.title = this.title; f.style.cssText = 'flex:1;min-width:0;width:100%;border:0'; this.append(f) }) }
})
// A drawing in a book with pictures of the book in it. A picture may load nothing, so they are put into it first.
customElements.define('x-art', class extends HTMLElement {
  connectedCallback() { queueMicrotask(async () => {
    if (this.f) return; const f = this.f = new Image(), d = this.dataset; f.alt = d.alt ?? ''; f.className = d.class ?? ''; this.append(f)
    let t = decodeURIComponent(d.src.slice(d.src.indexOf(',') + 1))
    for (const u of new Set(t.match(/blob:[^"]+/g))) { try { const b = await (await fetch(u)).blob(); t = t.replaceAll(u, await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b) })) } catch { } }
    f.src = 'data:image/svg+xml,' + encodeURIComponent(t)
  }) }
})
customElements.define('x-sound', class extends HTMLElement {
  connectedCallback() { queueMicrotask(() => { if (this.a) return; const a = this.a = document.createElement('audio'); a.controls = true; a.preload = 'metadata'; a.title = this.title; a.style.width = '100%'; a.onerror = () => say(this.dataset.key, 'fail', 'read-failed 0'); a.src = this.dataset.src; this.append(a) }) }
})
// The page a PDF shows on, read by PDF.js where the browser has no viewer of its own.
app.event('panel-look-native', '', navigator.pdfViewerEnabled ? '1' : '')
const pdf = () => import('./panel_pdf.js')
customElements.define('x-pdf', class extends HTMLElement { connectedCallback() { queueMicrotask(() => { if (this.on || !this.isConnected) return; this.on = true; pdf().then(m => m.show(this)) }) } disconnectedCallback() { queueMicrotask(() => { if (!this.isConnected) { this.end?.(); this.on = false } }) } })
extra['look-pdf'] = v => pdf().then(m => m.tell(JSON.parse(v)))
// Slides stand under one another; the one at the top of the view is the one the bar names. A jump of ours is not the reader's.
document.addEventListener('scroll', e => {
  const w = e.target; if (w.dataset?.deck === undefined) return; if (w.sent !== undefined) { const at = w.sent; w.sent = undefined; if (Math.abs(w.scrollTop - at) <= 1) return }
  const all = [...w.querySelectorAll('[data-slide-row]')], end = w.scrollHeight > w.clientHeight && w.scrollTop + w.clientHeight >= w.scrollHeight - 1, n = end ? all.length - 1 : all.findIndex(r => r.offsetTop + r.firstElementChild.offsetHeight > w.scrollTop + 24)
  if (n >= 0 && n !== w.at) { w.at = n; app.event('panel-look-at', String(n)) }
}, true)
extra['look-slide'] = n => requestAnimationFrame(() => { const w = document.querySelector('[data-deck]'), r = w?.querySelector(`[data-slide-row="${n}"]`); if (!r) return; const was = w.scrollTop; w.at = +n; w.scrollTo({ top: r.offsetTop - 24 }); if (w.scrollTop !== was) w.sent = w.scrollTop })
// A place in a book: the start of the chapter, or the element a link names.
extra['look-spot'] = id => requestAnimationFrame(() => { const w = document.querySelector('[data-watch="panel-look-list"]'); if (!w) return; const n = id && w.querySelector(`[data-spot="${CSS.escape(id)}"]`); if (n) w.scrollTop += (n.parentElement.closest('h1,h2,h3,h4,h5,h6,p,li') ?? n).getBoundingClientRect().top - w.getBoundingClientRect().top - 8; else w.scrollTop = 0 })
// Pictures the browser cannot read itself, HEIC and TIFF, are decoded with T3's own reader once it has given up on one. What came out is kept for the next time the same picture is drawn.
const made = new Map(), odd = n => { const src = n.getAttribute('src') ?? '', name = /^(blob|data):/.test(src) ? n.dataset.panelSize || n.alt : decodeURIComponent(src.split(/[?#]/)[0]); return src && /\.(hei[cf]|tiff?)$/i.test(name) ? name : '' }
const decode = async (src, name) => {
  const b = await bytes(src, 50 * 2 ** 20), w = new Worker(new URL('./panel_pics.js', import.meta.url), { type: 'module' }); let late
  try { return await new Promise((ok, no) => { late = setTimeout(() => no(wrong('image-slow')), 30000); w.onerror = () => no(wrong('image-decoder')); w.onmessage = ({ data }) => data.blob ? ok(URL.createObjectURL(data.blob)) : no(wrong(data.failure?.code ?? 'image-decode-failed')); w.postMessage({ bytes: b.buffer, heif: /\.hei[cf]$/i.test(name) }, [b.buffer]) }) } finally { clearTimeout(late); w.terminate() }
}
// On the window, so it comes before the parts of the app that hear of a picture that failed.
addEventListener('error', e => {
  const n = e.target, name = n?.localName === 'img' && !n.dataset.why && odd(n); if (!name) return; e.stopImmediatePropagation()
  const src = n.getAttribute('src'), has = made.get(src); if (!has && made.size > 60) { const [k, v] = made.entries().next().value; made.delete(k); v.then(u => URL.revokeObjectURL(u), () => { }) }
  const job = has ?? decode(src, name); made.set(src, job)
  job.then(u => { if (n.getAttribute('src') === src) n.src = u }, x => { made.delete(src); if (n.getAttribute('src') !== src) return; n.dataset.why = x.code ?? 'image-decode-failed'; n.dispatchEvent(new Event('error')) })
}, true)
