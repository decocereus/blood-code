// Files on their way into a message: what kind each is, pictures made small enough, and the uploads. What is taken and
// what is said about it is decided in src/comp_files.blood.
import { extra, hello } from './main.js'; import { stow, drop } from './menus_keep.js'
const app = window.bloodCode
export const held = new Map()
// The app's server in WSL has an address of its own, but the files here can be reached from there.
const inside = () => (window.desktopBridge?.getLocalEnvironmentBootstraps?.() ?? []).some(b => b.runningDistro && b.httpBaseUrl && window.bloodCodeServer && new URL(b.httpBaseUrl).origin === new URL(window.bloodCodeServer).origin)
// Whether a page names its encoding. What stands in a comment, a script, a title or the value of another attribute does not count.
const VALUE = String.raw`"[^"]*"|'[^']*'|[^\s"'<>][^\s<>]*(?=[\s<>]|$)`, BODY = String.raw`(?:[^=<>]|=\s*(?:${VALUE}|(?=>)))*`
const MARKUP = new RegExp([String.raw`<!--(?:-?>|[\s\S]*?(?:--!?>|$))`, String.raw`<(title|textarea|script|style|xmp|iframe|noembed|noframes|noscript)(?=[\s/>])${BODY}>[\s\S]*?(?:<\/\1(?=[\s/>])[^>]*(?:>|$)|$)`, String.raw`<(\?xml|[a-z][^\s"'<>/]*)(?=[\s/>]|$)(${BODY})`].join('|'), 'gi')
const ATTRIBUTE = new RegExp(String.raw`([^\s<>/=]+)(?:\s*=\s*(${VALUE}))?`, 'g')
const attributes = body => { const all = new Map(); for (const [, name, value] of body.matchAll(ATTRIBUTE)) if (value !== undefined && !all.has(name.toLowerCase())) all.set(name.toLowerCase(), value.replace(/^(["'])([\s\S]*)\1$/, '$2')); return all }
export const namesCharset = html => {
  if (!/\b(?:charset|encoding)\s*=/i.test(html)) return false
  for (const [, , name, body = ''] of html.matchAll(MARKUP)) {
    const kind = name?.toLowerCase(), has = kind === 'meta' || kind === '?xml' ? attributes(body) : null
    if (kind === 'meta' && (has.has('charset') || has.has('http-equiv') && /\bcharset\s*=/i.test(has.get('content') ?? '')) || kind === '?xml' && has.has('encoding')) return true
  }
  return false
}
// An address for a file of this page. A browser reads a page that names no encoding as Windows-1252, so one in UTF-8 gets the label it lacks.
export const isPage = f => /^text\/html\b/i.test(f.type) || !f.type && /\.html?$/i.test(f.name)
export const urlOf = async f => {
  let bare = false
  if (isPage(f)) try { bare = !namesCharset(new TextDecoder('utf-8', { fatal: true }).decode(await f.arrayBuffer())) } catch { }
  return URL.createObjectURL(bare ? f.slice(0, f.size, 'text/html;charset=utf-8') : f)
}
const GENERIC = /^(|application\/octet-stream|binary\/octet-stream|application\/unknown|video\/mp2t|video\/vnd\.dlna\.mpeg-tts)$/
const PICTURE = { apng: 'image/apng', avif: 'image/avif', bmp: 'image/bmp', heic: 'image/heic', heif: 'image/heif', gif: 'image/gif', ico: 'image/x-icon', jfif: 'image/jpeg', jpeg: 'image/jpeg', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', tif: 'image/tiff', tiff: 'image/tiff', webp: 'image/webp' }
const FILM = { avi: 'video/x-msvideo', m2t: 'video/mp2t', m2ts: 'video/mp2t', m4v: 'video/mp4', mkv: 'video/x-matroska', mov: 'video/quicktime', mp4: 'video/mp4', ogv: 'video/ogg', webm: 'video/webm' }
const end = f => f.name.slice(f.name.lastIndexOf('.') + 1).toLowerCase(), bare = f => f.type.split(';', 1)[0].trim().toLowerCase()
const as = (f, type) => f.type === type ? f : new File([f], f.name, { type, lastModified: f.lastModified })
/** "image" goes to the agent as a picture, "file" as a file, "no" is a picture nobody can use. */
export const kind = f => {
  const t = bare(f), e = end(f)
  if (t === 'image/svg+xml' || GENERIC.test(t) && e === 'svg') return ['file', 'image/svg+xml']
  if (e === 'dng' || /^image\/(x-(adobe-)?)?dng$/.test(t)) return ['file', 'image/x-adobe-dng']
  if (/^image\/hei[cf]$/.test(t) || GENERIC.test(t) && /^hei[cf]$/.test(e)) return ['image', 'image/heic']
  const own = GENERIC.test(t) || t === 'image/jpg' ? PICTURE[e] ?? (t === 'image/jpg' ? 'image/jpeg' : '') : t
  if (!own.startsWith('image/')) return ['file', GENERIC.test(t) && FILM[e] || f.type || 'application/octet-stream']
  if (/^image\/(png|jpeg|gif|webp)$/.test(own)) return ['image', own]
  return [PICTURE[e] ? 'file' : 'no', own]
}

// Agents refuse pictures over 2000 pixels a side, and the server those over 10 MB: larger ones are drawn again, smaller.
const EDGE = 2000, MOST = 10485760, SOURCE = 52428800
const why = (f, big) => Error(big ? `'${f.name}' is too large to attach, even after compression.` : `'${f.name}' could not be read as an image.`)
// iPhone photos: Safari reads them itself, for the others a decoder is loaded when the first one comes.
const heic = async f => { try { return await createImageBitmap(f) } catch { } try { const { heicTo } = await import('./heic.js'); return await heicTo({ blob: f, type: 'bitmap' }) } catch { throw why(f) } }
let line = Promise.resolve()
export const shrink = async f => {
  if (f.size > SOURCE) throw why(f, true)
  const phone = f.type === 'image/heic', resize = localStorage.getItem('t3code.resizeImageAttachments') !== 'false', edge0 = resize ? EDGE : Infinity
  let b; if (phone) { const mine = line.then(() => heic(f)); line = mine.catch(() => { }); b = await mine } else try { b = await createImageBitmap(f) } catch { if (f.size > MOST) throw why(f); return f }
  const draw = async (edge, type, quality) => { const k = Math.min(1, edge / Math.max(b.width, b.height)), c = new OffscreenCanvas(Math.max(1, Math.round(b.width * k)), Math.max(1, Math.round(b.height * k))), g = c.getContext('2d'); if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height) } g.drawImage(b, 0, 0, c.width, c.height); return c.convertToBlob({ type, quality }) }
  const named = e => f.name.replace(/\.[^.]+$/, '') + e
  try {
    const still = phone || /png|jpeg/.test(f.type), type = f.type === 'image/png' ? 'image/png' : 'image/jpeg'; let out = f
    if (phone || still && Math.max(b.width, b.height) > edge0) out = new File([await draw(edge0, type, .92)], phone ? named('.jpg') : f.name, { type, lastModified: f.lastModified })
    if (out.size <= MOST) return out
    for (const edge of [EDGE, EDGE * .75, EDGE * .55]) for (const q of [.92, .85, .78, .68]) { const w = await draw(edge, 'image/webp', q); if (w.size <= MOST) return new File([w], named(w.type === 'image/webp' ? '.webp' : '.png'), { type: w.type }) }
    throw why(f, true)
  } finally { b.close() }
}

// Which way the bytes go: large files only travel straight.
const way = () => { try { const h = new URL(window.bloodCodeServer ?? location.origin).hostname.replace(/^\[|\]$/g, ''); if (/^(localhost|127\.[\d.]+|::1)$|\.localhost$/.test(h) || /^(10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|f[cd][0-9a-f]{2}:|fe80:)/i.test(h) || /\.(local|lan|ts\.net)$|^[^.:]+$/.test(h)) return 'direct' } catch { } return 'other' }
const same = async (a, b) => { const [x, y] = await Promise.all([a.arrayBuffer(), b.arrayBuffer()]), u = new Uint8Array(x), v = new Uint8Array(y); return u.length === v.length && u.every((n, i) => n === v[i]) }
const twin = async f => { for (const h of held.values()) if (h.type === f.type && h.size === f.size && h.name === f.name && await same(h, f).catch(() => false)) return true; return false }
/** Puts files into the message as they are. */
export const take = (list, id, source) => { const all = [...list].map(f => { const key = f.key ?? id ?? crypto.randomUUID(); held.set(key, f); stow(key, f); return { key, name: f.name || 'file', mime: f.type, size: f.size, url: /^image\//.test(f.type) ? URL.createObjectURL(f) : '', ...(source ? { source: JSON.stringify(source) } : {}) } }); if (all.length) app.event('menus-held', way(), JSON.stringify(all)) }
// Pictures that are being made ready, and those of them that were taken out meanwhile.
const making = new Set()
/** Takes files as they come, makes pictures ready and puts them into the message that is open now, or into the one that `of` keeps a place in. */
export const hold = async (list, of) => {
  const files = [], shots = []; let no = ''
  for (const f of list) {
    const [k, type] = kind(f)
    if (k === 'no') { no = `'${f.name}' is not a supported image type. Attach GIF, HEIC, HEIF, JPEG, PNG, or WebP images.`; continue }
    if (k === 'image' && !f.size) { no = `'${f.name}' could not be read as an image.`; continue }
    const own = as(f, type); (k === 'image' ? shots : files).push(own)
  }
  // Told before anything is waited for: they belong to the message that is open now, in the order they were added.
  const row = f => ({ f, key: crypto.randomUUID() }), prep = shots.map(row), docs = files.map(row), fresh = []
  if (prep.length || docs.length) {
    for (const p of [...prep, ...docs]) making.add(p.key)
    app.event('comp-prep', '', JSON.stringify([...prep.map(p => ({ key: p.key, for: of, name: p.f.name, url: p.f.type === 'image/heic' ? '' : URL.createObjectURL(p.f) })), ...docs.map(p => ({ key: p.key, for: of, file: true }))]))
  }
  if (of) app.event('comp-prep-off', of)
  // A chip put into a word the input method still writes would repeat that word.
  if (docs.length) try { await extra.pen?.()?.composed(); for (const { f, key } of docs) if (!await twin(f) && making.has(key)) { f.key = key; fresh.push(f) } take(fresh) } finally { for (const p of docs) { making.delete(p.key); app.event('comp-prep-off', p.key) } }
  if (prep.length) {
    // One after another, in the order they came, so they also stand in it.
    const done = prep.map(p => shrink(p.f).catch(e => e))
    for (let i = 0; i < prep.length; i++) {
      const out = await done[i], { key } = prep[i]; if (!making.delete(key)) continue
      if (out instanceof Error) no = out.message; else { out.key = key; take([out]) }
      app.event('comp-prep-off', key)
    }
  }
  if (no) app.event('say', 'error', no)
}
extra.hold = hold
/** Keeps a place in the message that is open now for what is only asked for. `hold` takes it, or 'comp-prep-off' gives it back. */
export const spot = extra.spot = () => { const key = crypto.randomUUID(); app.event('comp-prep', '', JSON.stringify([{ key, file: true }])); return key }
extra['unprep'] = k => making.delete(k)

const going = new Map(), states = new Map()
hello.push(() => { for (const x of going.values()) x.abort(); going.clear() })
Object.assign(extra, {
  // Uploads go straight to the server; the address it gave is good for one file.
  upload: v => {
    const { key, id, url, machine, seq } = JSON.parse(v), f = held.get(key), x = new XMLHttpRequest(), at = performance.now(), from = Date.now()
    const tag = machine !== undefined && seq !== undefined ? `\t${machine}\t${seq}` : ''
    if (!f) return setTimeout(() => app.event('menus-held-bad', key, 'Original file is no longer available' + tag))
    let shown = -1; going.get(key)?.abort(); going.set(key, x)
    const bad = w => { if (going.get(key) === x) { going.delete(key); app.event('menus-held-bad', key, w + tag) } }
    x.open('POST', new URL(url, window.bloodCodeServer ?? location.origin)); x.timeout = 30000; x.setRequestHeader('content-type', f.type || 'application/octet-stream')
    // The time runs from the start; every sign of progress moves its end, so a large file may take as long as it needs.
    x.upload.onprogress = e => { if (going.get(key) !== x) return; x.timeout = Math.ceil(performance.now() - at) + 30000; const n = e.total ? Math.min(99, Math.floor(e.loaded / e.total * 100)) : 0; if (n !== shown && Date.now() - from > 150) { shown = n; app.event('comp-up', key, String(n) + tag) } }
    x.onload = () => { if (going.get(key) !== x) return; if (x.status < 200 || x.status > 299) return bad(x.status === 413 ? 'File too large. Try a smaller file.' : x.status === 507 ? 'Not enough disk space. Free up space on the server and retry.' : `Upload rejected (${x.status})`); going.delete(key); app.event('menus-held-up', key, id + tag) }
    x.onerror = () => bad('Check the connection and try again.'); x.ontimeout = () => bad('Upload timed out'); x.send(f)
  },
  'drop-file': k => { going.get(k)?.abort(); going.delete(k); held.delete(k); states.delete(k); drop([k]); extra.pen?.()?.cut(raw => raw.includes(`_${k})`)) },
  'unsend-file': k => { going.get(k)?.abort(); going.delete(k); states.delete(k) },
  // How a file in the text stands. Its chip is in the box and not drawn again, so it is changed where it is.
  'chip-state': v => {
    states.set(JSON.parse(v).key, v)
    const { key, state, suffix, label, tip, act, icon } = JSON.parse(v)
    for (const c of chips(key)) {
      const b = c.querySelector('button'), l = c.querySelector('[data-slot=context-chip-label]'); if (!b || !l) continue
      let t = l.querySelector('[data-more]'); if (!suffix) t?.remove(); else { if (!t) { t = document.createElement('span'); t.dataset.more = ''; t.className = 'ms-[0.33em] text-3xs'; l.append(t) } t.textContent = suffix }
      b.setAttribute('aria-label', label); b.title = tip; b.dataset.act = act; b.dataset.id = key; if (state) b.dataset.state = state; else delete b.dataset.state
      for (const w of ['data-[state=unresolved]:[--context-chip-accent:currentColor]', 'data-[state=invalid]:[--context-chip-accent:var(--context-chip-invalid,var(--destructive-foreground))]', 'data-[state=invalid]:[--context-chip-ink:var(--context-chip-message-ink,var(--context-chip-accent))]']) b.classList.toggle(w, !!state)
      // The accent of a sound chip stands on the element itself and would win over the state's.
      if (state) b.style.removeProperty('--context-chip-accent'); else b.style.setProperty('--context-chip-accent', 'currentColor')
      if (icon) b.querySelector('svg')?.replaceWith(document.createRange().createContextualFragment(icon))
    }
  },
  'chips-again': () => { for (const v of [...states.values()]) extra['chip-state'](v) },
  // A file that was attached again takes the place of the one that was lost.
  rekey: v => { const [from, to] = v.split(' '), f = held.get(from); held.delete(from); drop([from]); if (f) { held.set(to, f); stow(to, f) } },
  'peek-url': async k => { const f = held.get(k), url = f ? await urlOf(f) : ''; setTimeout(() => app.event('comp-peek-url', k, url)) },
  // A file the machine does not take is named by where it lies, if this computer is that machine.
  'file-no': v => { const [k, ...no] = v.split('\n'), f = held.get(k); held.delete(k); drop([k]); let p = ''; try { p = f && window.desktopBridge?.getPathForFile?.(f) || '' } catch { } setTimeout(() => p && way() === 'direct' && (/^(localhost|127\.|\[?::1)/.test(new URL(window.bloodCodeServer ?? location.origin).hostname) || inside()) ? app.event('desk-put', '', p + '\n' + f.name) : app.event('talk-note-pill-wrong', no.join('\n'), '')) },
})
const chips = k => [...document.querySelectorAll('[data-input=draft] [data-raw]')].filter(x => x.dataset.raw.includes(`_${k})`))
