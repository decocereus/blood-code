// "Add a theme": reads files, asks Open VSX, and unpacks what it gives within limits. What is a theme is decided in
// src/settings_themeadd.blood. The order of checks and the limits are T3 Code's (openVsxThemes.ts).
import { extra, aside } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), here = () => aside('[data-theme-add]'), KB = 1024, FILE = 256 * KB
const say = (...all) => setTimeout(() => app.event(...all))
const SITE = 'https://open-vsx.org/'

// Files
const files = async list => {
  if (!list.length) return; app.event('theme-reading', 'on')
  // Size first: a large file is never read.
  const all = await Promise.all([...list].map(async f => ({ name: f.name, size: f.size, text: f.size > FILE ? null : await (typeof f.text === 'string' ? f.text : f.text()).catch?.(() => null) ?? (typeof f.text === 'string' ? f.text : null) })))
  app.event('theme-files', '', JSON.stringify(all))
}
document.addEventListener('change', e => { const t = e.target; if (!t.hasAttribute?.('data-theme-files')) return; const all = [...t.files]; t.value = ''; files(all) })
let over = false; const drop = on => { if (on !== over) { over = on; app.event('theme-drop', on ? 'on' : '') } }
for (const n of ['dragenter', 'dragover']) document.addEventListener(n, e => { if (e.target.closest?.('[data-theme-drop]')) { e.preventDefault(); e.stopPropagation(); drop(true) } }, true)
document.addEventListener('dragleave', e => { const z = e.target.closest?.('[data-theme-drop]'); if (z && !z.contains(e.relatedTarget)) drop(false) }, true)
document.addEventListener('drop', e => { if (!e.target.closest?.('[data-theme-drop]')) return; e.preventDefault(); e.stopPropagation(); drop(false); files(e.dataTransfer.files) }, true)

// Keys: the fields keep theirs, Tab stays in the window.
addEventListener('keydown', e => {
  const box = here(); if (!box || e.isComposing || e.keyCode === 229) return; const t = e.target, k = t.dataset?.themeField
  if (box.contains(t) || t === document.body) {
    if (find('[data-r=layer] [data-set-list]')) return
    const stays = () => { e.preventDefault(); e.stopImmediatePropagation() }, ask = box.querySelector('[role=alertdialog]')
    if (e.key === 'Escape' && ask) { stays(); return app.event('vsx-update-no') }
    if (e.key === 'Escape' && k === 'query' && (t.value || e.repeat)) { stays(); t.value = ''; return app.event('theme-typed', 'query', '') }
    if (e.key === 'Enter' && k === 'query') { stays(); return app.event('vsx-now') }
    if (e.key === 'Tab') { const all = [...(ask ?? box.querySelector('[role=dialog]')).querySelectorAll('button,input,textarea,a[href],[tabindex="0"]')].filter(b => !b.disabled && b.tabIndex >= 0 && b.checkVisibility()), i = all.indexOf(t) + (e.shiftKey ? -1 : 1); if (i < 0 || i >= all.length) { stays(); all.at(i < 0 ? -1 : 0)?.focus() } else e.stopImmediatePropagation(); return }
    if (e.key === 'Enter' || e.key.startsWith('Arrow')) e.stopImmediatePropagation()
  }
}, true)
document.addEventListener('scroll', e => { if (e.target.dataset?.themeField === 'json') { const p = e.target.previousElementSibling; if (p) { p.scrollTop = e.target.scrollTop; p.scrollLeft = e.target.scrollLeft } } }, true)
document.addEventListener('error', e => { if (e.target.hasAttribute?.('data-vsx-icon')) { e.target.nextElementSibling.classList.remove('hidden'); e.target.style.display = 'none' } }, true)
// Text that was put in by other means shows in the field unless the reader is typing there.
new MutationObserver(() => { if (!here()) { stop?.abort(); stop = null; pack = null; return } for (const f of here().querySelectorAll('[data-theme-field]')) if (f !== document.activeElement && f.value !== f.defaultValue) f.value = f.defaultValue }).observe(find('[data-r=layer]') ?? document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['value'] })

// Open VSX
let ask = null, stop = null, pack = null
const capped = async (r, most, why) => {
  if (+(r.headers.get('content-length') ?? 0) > most) throw Error(why); const parts = []; let n = 0
  for (const from = r.body.getReader(); ;) { const { done, value } = await from.read(); if (done) break; n += value.length; if (n > most) { from.cancel(); throw Error(why) } parts.push(value) }
  const all = new Uint8Array(n); let at = 0; for (const p of parts) { all.set(p, at); at += p.length } return all
}
const text = b => new TextDecoder().decode(b), own = u => typeof u === 'string' && u.toLowerCase().startsWith(SITE)
const timed = async (f, signal) => { const slow = AbortSignal.timeout(10000); try { return await f(AbortSignal.any([slow, signal])) } catch (e) { throw slow.aborted && !signal.aborted ? Error('Open VSX took too long to respond.') : e } }
const detail = async ({ namespace, name }, signal) => {
  const r = await fetch(`${SITE}api/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}`, { signal }); if (!r.ok) throw 0
  const d = text(await capped(r, FILE, '')), { files: f = {} } = JSON.parse(d); if (!own(f.manifest) || !own(f.download)) return { detail: d, manifest: '' }
  const [m, p] = await Promise.all([fetch(f.manifest, { signal }), fetch(f.download, { method: 'HEAD', signal })]); if (!m.ok) throw 0
  if (!p.ok || +(p.headers.get('content-length') ?? 0) > 20 * KB * KB) return { detail: d, manifest: '' }
  return { detail: d, manifest: text(await capped(m, FILE, '')) }
}
// A page without https gets no hash from the browser.
const sha256 = b => {
  const K = [], H = [], turn = (x, n) => x >>> n | x << 32 - n, part = x => (x - Math.floor(x)) * 2 ** 32 | 0
  for (let n = 2; K.length < 64; n++) { let prime = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { prime = false; break } if (prime) { if (H.length < 8) H.push(part(Math.sqrt(n))); K.push(part(Math.cbrt(n))) } }
  const m = new Uint8Array((b.length + 72) >> 6 << 6), v = new DataView(m.buffer), w = new Int32Array(64); m.set(b); m[b.length] = 128; v.setUint32(m.length - 8, Math.floor(b.length / 2 ** 29)); v.setUint32(m.length - 4, b.length << 3)
  for (let at = 0; at < m.length; at += 64) {
    for (let i = 0; i < 64; i++) w[i] = i < 16 ? v.getInt32(at + i * 4) : w[i - 16] + w[i - 7] + (turn(w[i - 15], 7) ^ turn(w[i - 15], 18) ^ w[i - 15] >>> 3) + (turn(w[i - 2], 17) ^ turn(w[i - 2], 19) ^ w[i - 2] >>> 10)
    let [a, c, d, e, f, g, h, j] = H
    for (let i = 0; i < 64; i++) { const x = j + (turn(f, 6) ^ turn(f, 11) ^ turn(f, 25)) + (f & g ^ ~f & h) + K[i] + w[i] | 0, y = (turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + (a & c ^ a & d ^ c & d) | 0; j = h; h = g; g = f; f = e + x | 0; e = d; d = c; c = a; a = x + y | 0 }
    for (const [i, x] of [a, c, d, e, f, g, h, j].entries()) H[i] = H[i] + x | 0
  }
  const out = new DataView(new ArrayBuffer(32)); H.forEach((x, i) => out.setInt32(i * 4, x)); return out.buffer
}
const CLOSED = 'That Open VSX extension package could not be opened.'
// The list of files at the end of a package, checked before anything is unpacked.
const contents = b => {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), bad = 'That extension package has an invalid ZIP directory.'; let end = b.length - 22; const least = Math.max(0, b.length - 65557)
  while (end >= least && (v.getUint32(end, true) !== 0x06054b50 || end + 22 + v.getUint16(end + 20, true) !== b.length)) end--
  if (end < least) throw Error('That extension package has no ZIP directory.')
  const from = v.getUint32(end + 16, true), to = from + v.getUint32(end + 12, true), all = new Map(); if (to !== end) throw Error(bad)
  let at = from, n = 0, sum = 0
  while (at < to) {
    if (at + 46 > to || v.getUint32(at, true) !== 0x02014b50) throw Error(bad); if (++n > 5000) throw Error('That extension package has too many files.')
    const small = v.getUint32(at + 20, true), big = v.getUint32(at + 24, true), len = v.getUint16(at + 28, true); if (small === 0xffffffff || big === 0xffffffff) throw Error('That extension package has unsupported ZIP64 metadata.')
    if ((sum += big) > 100 * KB * KB) throw Error('That extension package expands beyond the safe import limit.')
    if (big > 0 && (small === 0 || big / small > 200)) throw Error('That extension package has an unsafe compression ratio.')
    all.set(text(b.subarray(at + 46, at + 46 + len)), { how: v.getUint16(at + 10, true), small, big, at: v.getUint32(at + 42, true) }); at += 46 + len + v.getUint16(at + 30, true) + v.getUint16(at + 32, true)
  }
  if (at !== to) throw Error(bad); return all
}
const unpack = async (path, name = path) => {
  const f = pack.all.get(path); if (!f) throw Error(`${name} is missing from the extension package.`); if (f.big > FILE) throw Error(`${name} is too large.`)
  const v = new DataView(pack.b.buffer), at = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = pack.b.subarray(at, at + f.small); if (f.how === 0) return text(raw); if (f.how !== 8) throw Error(CLOSED)
  return text(await capped(new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))), FILE, `${name} is too large.`))
}
// Rules of a .tmTheme file as JSON.
const plist = e => e.tagName === 'dict' ? Object.fromEntries([...e.children].flatMap((k, i, all) => k.tagName === 'key' && i % 2 === 0 && all[i + 1] ? [[k.textContent, plist(all[i + 1])]] : [])) : e.tagName === 'array' ? [...e.children].map(plist) : e.tagName === 'string' ? e.textContent : undefined
const rules = t => { const d = new DOMParser().parseFromString(t, 'application/xml'), root = d.querySelector('parsererror') || d.documentElement.tagName !== 'plist' ? null : d.documentElement.firstElementChild, all = root && plist(root)?.settings; if (!Array.isArray(all)) throw Error('not a TextMate theme'); return JSON.stringify(all.slice(0, 2000)) }
const step = async (n, f) => { try { stop ??= new AbortController(); const s = stop.signal; await f(s); } catch (e) { if (here() && !stop?.signal.aborted) say('vsx-no', String(n), e.message || 'That theme could not be added.') } }
Object.assign(extra, {
  'theme-pick-files': async () => { const b = window.desktopBridge; if (b?.pickThemeFiles) { const all = await b.pickThemeFiles(); if (all?.length) files(all) } else find('[data-theme-files]')?.click() },
  'vsx-rest': n => setTimeout(() => app.event('vsx-rested', n), 350),
  'vsx-seek': async v => {
    const { n, query, sort } = JSON.parse(v), mine = ask = (ask?.abort(), new AbortController()), signal = mine.signal, no = m => say('vsx-lost', String(n), m)
    try {
      const u = new URL(SITE + 'api/-/search'); for (const [k, x] of Object.entries({ query, category: 'Themes', sortBy: sort, sortOrder: 'desc', size: 16 })) u.searchParams.set(k, x)
      const found = await timed(async s => { const r = await fetch(u, { signal: s }); if (!r.ok) throw Error('Open VSX search is unavailable right now.'); const b = await capped(r, 512 * KB, 'Open VSX returned an unexpectedly large response.'); try { return JSON.parse(text(b)) } catch { throw Error('Open VSX returned an unreadable response.') } }, signal)
      if (!Array.isArray(found?.extensions)) throw Error('Open VSX returned an unreadable search response.')
      const all = await Promise.all(found.extensions.filter(x => typeof x?.namespace === 'string' && x.namespace && typeof x.name === 'string' && x.name).slice(0, 16).map(x => timed(s => detail(x, s), signal).catch(() => ({ off: true }))))
      if (!signal.aborted) say('vsx-results', String(n), JSON.stringify(all))
    } catch (e) { if (!signal.aborted) no(e.message || 'Open VSX search failed.') }
  },
  'vsx-manifest': v => { const { n, url } = JSON.parse(v); ask?.abort(); stop?.abort(); stop = new AbortController(); step(n, async signal => { const r = await fetch(url, { signal }); if (!r.ok) throw Error('That Open VSX extension has no readable manifest.'); say('vsx-manifest', String(n), text(await capped(r, FILE, 'That Open VSX extension manifest is too large.'))) }) },
  'vsx-package': v => { const { n, url, sum } = JSON.parse(v); step(n, async signal => {
    const r = await fetch(url, { signal }); if (!r.ok) throw Error('That Open VSX theme could not be downloaded.'); const b = await capped(r, 20 * KB * KB, 'That theme extension is too large to import safely.')
    const c = await fetch(sum, { signal }); if (!c.ok) throw Error('That Open VSX theme has no readable checksum.'); const want = text(await capped(c, 256, 'That Open VSX checksum response is invalid.')).trim().split(/\s+/)[0]
    if (!/^[a-f\d]{64}$/i.test(want)) throw Error('That Open VSX theme has an invalid checksum.')
    const is = [...new Uint8Array(crypto.subtle ? await crypto.subtle.digest('SHA-256', b) : sha256(b))].map(x => x.toString(16).padStart(2, '0')).join(''); if (is !== want.toLowerCase()) throw Error('That Open VSX theme failed its integrity check.')
    pack = { b, all: contents(b) }; say('vsx-package', String(n), await unpack('extension/package.json', 'Extension manifest'))
  }) },
  'vsx-files': v => { const { n, files: list } = JSON.parse(v); step(n, async () => { const out = {}; for (const p of list) try { out[p] = p[0] === '=' ? rules(await unpack(p.slice(1))) : await unpack(p) } catch (e) { out[p] = '!' + (e.message || 'theme could not be read') } say('vsx-files', String(n), JSON.stringify(out)) }) },
})
