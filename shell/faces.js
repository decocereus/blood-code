// Pictures of projects: fetched from the machine they are on, made small, and kept in this browser, so the list has them before any server answers. src/faces.blood decides which.
import { extra } from './main.js'
import { baseAt } from './link.js'
const app = window.bloodCode, SIZE = 96, MOST = 128, BIG = 4 * 1024 * 1024
const db = new Promise((ok, no) => { const r = indexedDB.open('blood:faces', 1); r.onupgradeneeded = () => r.result.createObjectStore('faces', { keyPath: 'key' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
const store = async (mode, use) => { const t = (await db).transaction('faces', mode), r = use(t.objectStore('faces')); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error) }) }
const have = new Map(), show = (key, last, blob) => { const was = have.get(key), url = URL.createObjectURL(blob); have.delete(key); have.set(key, { last, url }); app.event('menus-face', key, url); if (was) setTimeout(() => URL.revokeObjectURL(was.url), 5000) }
// A large picture becomes a small one. A drawing keeps its own form, as it has no size of its own.
const small = async b => {
  if (b.size < 24576 || b.type.includes('svg')) return b
  const p = await createImageBitmap(b), k = Math.min(1, SIZE / Math.max(p.width, p.height)), c = new OffscreenCanvas(Math.max(1, Math.round(p.width * k)), Math.max(1, Math.round(p.height * k)))
  c.getContext('2d').drawImage(p, 0, 0, c.width, c.height); p.close(); return c.convertToBlob({ type: 'image/webp', quality: .9 })
}
const kept = store('readonly', s => s.getAll()).then(all => { for (const e of (all ?? []).sort((a, b) => a.at - b.at)) if (!have.has(e.key)) show(e.key, e.last, e.blob) }, () => { })
extra['face-gone'] = key => { have.delete(key); store('readwrite', s => s.delete(key)).catch(() => { }) }
extra.face = async v => {
  const { key, place, url, last } = JSON.parse(v); await kept
  if (have.get(key)?.last === last) return
  try {
    const r = await fetch(new URL(url, baseAt(place))); if (!r.ok) throw Error(r.status)
    const raw = await r.blob(); if (raw.size > BIG) return
    const blob = await small(raw.type.startsWith('image/') ? raw : new Blob([raw], { type: { svg: 'image/svg+xml', ico: 'image/x-icon', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' }[last.split('.').pop().toLowerCase()] ?? 'image/png' }))
    show(key, last, blob); store('readwrite', s => { s.put({ key, last, blob, at: Date.now() }); while (have.size > MOST) { const old = have.keys().next().value; have.delete(old); s.delete(old) } }).catch(() => { })
  } catch { app.event('menus-face-bad', key) }
}
