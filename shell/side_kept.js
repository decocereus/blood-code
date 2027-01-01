// The last list of each machine, in IndexedDB under the machine's id, and the last read of each thread, under its machine and its id.
// Beside them the last answers about pull requests, issues and usage, and what each machine said of itself, a row for each.
// When they are written, what is taken from them and what goes is decided in src/side_kept.blood, src/side_talks.blood, src/side_answers.blood and src/side_conf.blood.
import { extra } from './main.js'; import { popped } from './popped.js'; import { pinned } from './link.js'
const app = window.bloodCode, done = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
// One that could not be opened, was closed by the browser or has to make room for another tab is opened anew the next time.
const open = (base, name) => {
  let on
  const get = () => { const r = indexedDB.open(base, 1), mine = done(r); r.onupgradeneeded = () => r.result.createObjectStore(name).createIndex('about', 'about'); r.addEventListener('success', () => { const gone = () => { if (on === mine) on = undefined }; r.result.onclose = gone; r.result.onversionchange = () => { gone(); r.result.close() } }); return mine }
  return async mode => { for (let n = 0; ; n++) { let was; try { was = on ??= get(); return (await was).transaction(name, mode).objectStore(name) } catch (e) { if (on === was) on = undefined; if (n) throw e } } }
}
const store = open('blood-lists', 'lists'), talks = open('blood-talks', 'talks')
const rows = { answers: open('blood-answers', 'answers'), confs: open('blood-confs', 'confs') }
const quiet = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200), going = new Set()
// Each change until it is on the device: the page waits for them before it starts over without a machine.
const change = (f, of = store) => { const p = (async () => { try { const s = await of('readwrite'), kept = new Promise(ok => { s.transaction.oncomplete = s.transaction.onabort = ok }); await f(s); await kept } catch { } })(); going.add(p); p.then(() => going.delete(p)); return p }
extra.keptRest = () => Promise.all(going)
// What was read before a thread or its machine was let go never arrives after it.
const ends = new Map(), end = id => ends.set(id, (ends.get(id) ?? 0) + 1), age = key => `${ends.get(key)} ${ends.get(key.split('\t')[0])}`
extra['list-put'] = v => { const at = v.indexOf('\n'); change(s => done(s.put(v.slice(at + 1), v.slice(0, at)))) }
extra['list-drop'] = id => { end(id); change(s => done(s.delete(id))) }
extra['lists-only'] = v => {
  const ids = v.split('\n'), gone = k => !ids.includes(k.split('\t')[0]), only = async s => { for (const k of await done(s.getAllKeys())) if (gone(k)) s.delete(k) }
  for (const k of saves.keys()) if (gone(k)) saves.delete(k)
  for (const k of puts.keys()) if (gone(k.split('\n')[1])) puts.delete(k)
  for (const of of [store, talks, ...Object.values(rows)]) change(only, of)
}
extra['list-read'] = async id => { const at = age(id); try { const was = await done((await store('readonly')).get(id)); if (was && at === age(id)) app.event('menus-list-had', id, was) } catch { } }
extra['lists-due'] = () => quiet(() => app.event('menus-lists-write'))

// The save on its way of each thread: a later one, a removed thread and a removed machine end it. Chromium packs a whole page in one go, so it gets a piece at a time.
const saves = new Map(), breath = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok() }; c.port2.postMessage(0) })
const pack = async (text, on) => {
  const z = new CompressionStream('gzip'), w = z.writable.getWriter(), out = new Response(z.readable).arrayBuffer(), b = new TextEncoder().encode(text); out.catch(() => { })
  for (let i = 0; i < b.length; i += 65536) { if (!on()) { w.abort().catch(() => { }); return } await w.write(b.subarray(i, i + 65536)); await breath() }
  await w.close(); return new Uint8Array(await out)
}
const unpack = z => new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
// Whether `was` was heard as far as `now`: asked inside the write, so that another tab cannot come between. Numbers of two logs do not compare.
const ahead = (was, now) => { const a = JSON.parse(was), b = JSON.parse(now); return !(a.log && b.log && a.log !== b.log) && a.seq >= b.seq }
extra['kept-put'] = async v => {
  const [key, newer, about] = v.split('\n', 3), me = {}, on = () => saves.get(key) === me; saves.set(key, me)
  try { const gzip = await pack(v.slice(key.length + newer.length + about.length + 3), on); if (gzip && on()) await change(async s => { const was = newer && await done(s.get(key)); if (on() && !(was && ahead(was.about, about))) await done(s.put({ about, gzip }, key)) }, talks) } catch { }
  if (on()) saves.delete(key)
}
extra['kept-drop'] = key => { end(key); saves.delete(key); change(s => done(s.delete(key)), talks) }
extra['kept-forget'] = id => { end(id); for (const k of saves.keys()) if (k.startsWith(id + '\t')) saves.delete(k); change(s => done(s.delete(IDBKeyRange.bound(id + '\t', id + '\t\uffff'))), talks) }
extra['kept-read'] = async key => { const at = age(key); let said = ''; try { const was = await done((await talks('readonly')).get(key)); if (was) said = await unpack(was.gzip).then(t => was.about + '\n' + t, () => '?') } catch { } app.event('menus-kept-had', key, at === age(key) ? said : '') }
extra['kept-due'] = () => quiet(() => app.event('menus-kept-write'))
extra['kept-page'] = async v => { const [key, from] = v.split('\n'), at = age(key); try { const r = await pinned(from)(`/api/orchestration/threads/${encodeURIComponent(key.split('\t')[1])}/bounded?compactTurnItems=1&compactItemBodies=1&pruneOffWindowMessages=1&historyGap=1`, { signal: AbortSignal.timeout(6000) }); if (r.ok) { const t = await r.text(); quiet(() => { if (at === age(key)) app.event('menus-kept-page', key, t) }) } } catch { } }

// Rows: what is written waits for a quiet moment and goes in one piece, a later one in place of an earlier one.
const puts = new Map(); let due = false
const write = () => {
  due = false; const all = [...puts]; puts.clear()
  for (const name in rows) { const own = all.filter(([k]) => k.startsWith(name + '\n')); if (own.length) change(s => { for (const [k, row] of own) s.put(row, k.slice(name.length + 1)) }, rows[name]) }
}
extra['row-put'] = v => { const [name, key, about] = v.split('\n', 3), k = name + '\n' + key; puts.set(k, { about, raw: v.slice(k.length + about.length + 2) }); if (!due) { due = true; quiet(write) } }
extra['row-drop'] = v => { puts.delete(v); const [name, key] = v.split('\n'); change(s => done(s.delete(key)), rows[name]) }
extra['rows-forget'] = id => { end(id); for (const k of puts.keys()) if (k.split('\n')[1].split('\t')[0] === id) puts.delete(k); for (const of of Object.values(rows)) change(async s => { s.delete(id); await done(s.delete(IDBKeyRange.bound(id + '\t', id + '\t\uffff'))) }, of) }
// Each row comes as text of its own, so one that is broken breaks no other, and one that is not there comes empty.
extra['rows-read'] = async v => {
  const [name, ...keys] = v.split('\n'), at = keys.map(age); let had = []
  try { const s = await rows[name]('readonly'); had = await Promise.all(keys.map(k => done(s.get(k)).catch(() => { }))) } catch { }
  const text = x => typeof x === 'string' ? x : ''
  app.event('menus-rows-had', name, JSON.stringify(keys.map((k, i) => { const row = at[i] === age(k) ? puts.get(name + '\n' + k) ?? had[i] : undefined; return { key: k, about: text(row?.about), raw: text(row?.raw) } })))
}
// What is there, without reading it.
rows.answers('readonly').then(s => new Promise((ok, no) => { const all = [], r = s.index('about').openKeyCursor(); r.onerror = no; r.onsuccess = () => { const c = r.result; if (c) { all.push(c.key + '\t' + c.primaryKey); c.continue() } else ok(all) } })).then(all => app.event('menus-rows', '', all.join('\n')), () => { })
talks('readonly').then(s => done(s.getAllKeys())).then(all => app.event('menus-kept', '', all.join('\n')), () => { })
// A chat in a frame and a thread's own window show no list of their own.
if (!popped && !/[?&]one=/.test(location.search)) { quiet(() => app.event('menus-lists')); addEventListener('pagehide', () => app.event('menus-lists-write', 'all')) }
addEventListener('pagehide', write)
