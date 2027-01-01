// Keeps what is written and not sent for the next time the page is loaded: words in localStorage, files in IndexedDB. What it holds is decided in src/menus_keep.blood.
import { extra, hello } from './main.js'; import { popped, popKey, main } from './popped.js'
const app = window.bloodCode, KEY = 'blood:unsent', alone = popped || /[?&]one=/.test(location.search), done = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
let base; const store = async mode => { base ??= (() => { const r = indexedDB.open('blood', 1); r.onupgradeneeded = () => r.result.createObjectStore('held'); return done(r) })(); return (await base).transaction('held', mode).objectStore('held') }
/** Puts a file away under its key, or gives the one that lies there. */
export const stow = async (key, file) => { try { if (file) { await done((await store('readwrite')).put(file, key)); app.event('menus-unkept', key, 'ok'); return undefined } return await done((await store('readonly')).get(key)) } catch { if (file) app.event('menus-unkept', key, 'bad'); return undefined } }
export const drop = async keys => { if (!keys.length) return; try { const s = await store('readwrite'); for (const k of keys) s.delete(k) } catch { } }
let next, soon, failing = false; const kept = ok => { if (!ok && !failing) app.event('menus-unsaved'); failing = !ok }, write = () => { clearTimeout(soon); soon = 0; if (next === undefined) return; try { next ? localStorage.setItem(KEY, next) : localStorage.removeItem(KEY); kept(true) } catch { return kept(false) } next = undefined } // told once for a run of failures
extra.keep = v => { if (popped) return main.say('pop-kept', popKey, v); if (alone) return; next = v; soon ||= setTimeout(write, 300) }
addEventListener('pagehide', write)
if (!alone) queueMicrotask(async () => { const was = localStorage.getItem(KEY) ?? ''; app.event('menus-keep', '', was); try { const s = await store('readwrite'); for (const k of await done(s.getAllKeys())) if (!was.includes(k)) s.delete(k) } catch { } })
// The tabs that were closed. A chat in a frame and a thread's own window only know their own, so they leave the list as it is.
const SHUT = 'blood:closed', shut = () => app.event('menus-closed-had', '', localStorage.getItem(SHUT) ?? '[]')
extra['keep-closed'] = v => { if (!alone) try { localStorage.setItem(SHUT, v) } catch { } }
if (!alone) { shut(); hello.push(shut) }
