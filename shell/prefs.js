// Device settings that act in the browser: what the page wears, when Enter sends, the window's title, and sounds and notes about threads. Decisions are in src/settings_live.blood.
import { extra } from './main.js'; import { warm, want } from './aloud.js'; import { broadcast } from './broadcast.js'; import { soft } from './soft.js'; import { popped } from './popped.js'
const app = window.bloodCode, doc = document.documentElement, find = s => document.querySelector(s), bridge = window.desktopBridge
let now = {}, worn = false, listed = false, told = false
const pace = document.head.appendChild(document.createElement('style'))
// How this reader's clock writes the 24 hours and a date. "47", "02", "03" and "2001" stand where the numbers go.
const tag = (() => { try { const t = bridge?.getSystemLocale?.()?.trim(); return t && Intl.DateTimeFormat.supportedLocalesOf([t]) ? t : undefined } catch { } })()
const hours = more => { const f = new Intl.DateTimeFormat(tag, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC', ...more }); return Array.from({ length: 24 }, (_, h) => f.format(Date.UTC(2000, 0, 1, h, 47))) }
const date = more => new Intl.DateTimeFormat(tag, { month: 'numeric', day: 'numeric', timeZone: 'UTC', ...more }).format(Date.UTC(2001, 1, 3))
export const times = { '@clock': { locale: hours({}), '12-hour': hours({ hour12: true }), '24-hour': hours({ hour12: false }) }, '@date': date({}), '@dated': date({ year: 'numeric' }) }
/// Puts the settings on the page. Called with all of them after each change.
export const wear = all => {
  broadcast(all.broadcastMode === true)
  now = all; want.set = all.readAloud ?? null; warm()
  doc.dataset.diffColorScheme = all.diffColorScheme ?? 'red-green'; doc.dataset.htmlPreviewWidth = all.htmlPreviewWidth ?? 'chat'
  modes(); worn = true; ready()
  // How long panels take to slide, or that they do not.
  const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : all.panelAnimationDurationMs ?? 0; pace.textContent = `:root{--panel-animation-duration:${ms}ms}[style*="--panel-animation-duration"]{--panel-animation-duration:${ms}ms!important}`
  if (ms) doc.dataset.panelAnimations = 'true'; else delete doc.dataset.panelAnimations
}
// Enter makes a new line where the reader sends with ⌘Enter: always, or once the text has more than one line.
extra.holds = e => e.altKey || soft(e) || (!(e.metaKey || e.ctrlKey) && (now.sendShortcut === 'mod-enter' || (now.sendShortcut === 'mod-enter-multiline' && (e.target.closest?.('[data-input=draft]')?.pen?.said() ?? e.target.innerText ?? '').replace(/\n$/, '').includes('\n'))))
extra.title = t => { document.title = t }
// Sounds. A browser plays them only after the reader touched the page once.
let ear, playing = {}; const sounds = {}
const loud = m => m === 'sound' || m === 'notifications-and-sound', seen = m => m === 'notifications' || m === 'notifications-and-sound'
const load = k => sounds[k] ??= fetch(new URL(`./${k}.mp3`, import.meta.url)).then(r => r.arrayBuffer()).then(b => (ear ?? new OfflineAudioContext(1, 1, 48000)).decodeAudioData(b)).catch(e => { delete sounds[k]; throw e })
const wake = () => {
  if (typeof AudioContext === 'undefined') return
  // The first AudioContext starts the audio process of the app, which then stays until the app quits. There no press is needed for a sound, so the first note starts it.
  if (!bridge) {
    if (ear?.state === 'running') return
    ear ??= new AudioContext()
    ear.resume().catch(() => {})
  }
  if (loud(now.notificationMode)) for (const k of ['note-done', 'note-input']) load(k).catch(() => {})
}
const ring = async k => { if (typeof AudioContext === 'undefined' || (!bridge && ear?.state !== 'running')) return; try { const b = await load('note-' + k); if (!loud(now.notificationMode)) return; ear ??= new AudioContext(); if (bridge) await ear.resume(); if (!loud(now.notificationMode) || ear.state !== 'running' || ear.currentTime < (playing[k] ?? 0)) return; const s = ear.createBufferSource(); s.buffer = b; s.connect(ear.destination); s.start(); playing[k] = ear.currentTime + b.duration; window.bloodCodeRang = k } catch { } }
let mode = null
const modes = () => {
  const m = now.notificationMode ?? 'off', wantsAudio = loud(m)
  if (m !== mode) { mode = m; clear() }
  for (const event of ['pointerdown', 'keydown']) {
    document.removeEventListener(event, wake)
    if (wantsAudio) document.addEventListener(event, wake)
  }
  if (wantsAudio && (bridge || navigator.userActivation?.isActive)) wake()
}
// Notes of the system, one for each thread, gone once the reader is back. macOS may give the window its focus before the note is
// on the screen. Taken back then it stays as an empty note that opens nothing, so there only its count goes and the note stays.
const out = new Map(), counted = new Set(), mac = (() => { try { return bridge?.getClientPlatform?.() === 'darwin' } catch { return false } })(); let nth = 0
// How many wait, as a picture: on the icon of a browser's tab, and on the app's in the taskbar of Windows.
const counting = n => {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; if (!g) return null
  g.fillStyle = '#e5484d'; g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.fill()
  g.fillStyle = 'white'; g.font = `600 ${n > 9 ? 30 : 40}px "Segoe UI", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n > 9 ? '9+' : String(n), 32, 34)
  return c.toDataURL('image/png')
}
let usual, dotted
const badge = () => {
  const count = counted.size, image = count && (!bridge || bridge.getClientPlatform?.() === 'win32') ? counting(count) : null
  if (bridge) return bridge.setNotificationBadge?.({ count, image })?.catch?.(() => { })
  if (image) { if (!dotted) { usual = find('link[rel=icon]'); dotted = Object.assign(document.createElement('link'), { rel: 'icon', type: 'image/png' }); dotted.sizes.value = '64x64'; usual?.remove(); document.head.append(dotted) } dotted.href = image }
  else if (dotted) { dotted.remove(); dotted = undefined; if (usual) document.head.append(usual) }
}
const forget = (key, n) => { if (out.get(key) !== n) return; out.delete(key); if (counted.delete(key)) badge() }
const clear = () => { if (!mac) { for (const n of out.values()) n.close(); out.clear() } if (counted.size) { counted.clear(); badge() } }
const retire = key => { const n = out.get(key); if (n) { n.close(); forget(key, n) } }
addEventListener('focus', clear); bridge?.onNotificationBadgeClear?.(clear)
const go = n => { n.env ? app.event('note-open', `${n.env}\t${n.id}`, n.up ?? '') : n.act && n.act[0] !== '<' ? app.event(n.act, n.id) : n.place ? app.event('fleet-open', `${n.place}/${n.id}`) : app.event('open', n.id) }
// On Windows the app shows the notes itself: Electron drops the click on one of the page's that timed out. Those keep their place over a reload, and a click on one can start the app.
const desk = bridge?.getClientPlatform?.() === 'win32', given = desk && !popped && parent === window && bridge.threadNotifications, own = given && ['show', 'close', 'setReady', 'onEvent'].every(k => typeof given[k] === 'function') ? given : null
const handle = id => ({ native: id, close: () => { own.close(id).catch(() => { }) } }), native = id => [...out].find(([, o]) => o.native === id)
// T3 Code's name for the notes of a thread, by which the app knows that a new one takes the place of the last.
const named = key => { let h = 0xcbf29ce484222325n; for (let i = 0; i < key.length; i++) h = (h ^ BigInt(key.charCodeAt(i))) * 0x100000001b3n & 0xffffffffffffffffn; return h.toString(16).padStart(16, '0') }
const hold = (key, o) => { out.get(key)?.close(); out.set(key, o); counted.add(key); badge() }
const web = (n, key) => {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  try { const tag = mac || /win/i.test(navigator.platform) ? `${key}-${nth += 1}` : key, o = new Notification(n.title, { body: n.text, tag, silent: true, requireInteraction: desk && n.kind === 'completion' }); hold(key, o); if (mac) o.addEventListener('close', () => forget(key, o)); o.addEventListener('click', () => { o.close(); forget(key, o); window.focus(); bridge?.revealWindow?.()?.catch?.(() => { }); go(n) }) } catch { }
}
// One that the app could not show is shown by the page, unless it was taken back meanwhile.
const instead = (id, n) => { const [key, o] = native(id) ?? []; if (!o) return; web(n, key); forget(key, o) }
const show = (n, key) => {
  const id = crypto.randomUUID(), failed = () => instead(id, n); hold(key, handle(id))
  own.show({ id, tag: named(`${n.env}:${n.id}`), environmentId: n.env, threadId: n.id, sideChatParentId: n.up || null, title: n.title, body: n.text.slice(0, 1024), visitedAtMs: n.visited || null, completion: n.kind === 'completion' }).then(ok => ok || failed(), failed)
}
own?.onEvent(e => {
  if (e.type === 'failed') { const t = e.notification; return instead(t.id, { title: t.title, text: t.body, kind: t.completion ? 'completion' : '', env: t.environmentId, id: t.threadId, up: t.sideChatParentId }) }
  if (e.type === 'restore') { for (const t of e.notifications) seen(now.notificationMode) ? app.event('note-back', `${t.environmentId}\t${t.threadId}`, `${t.id} ${t.visitedAtMs ?? 0}`) : own.close(t.id).catch(() => { }); return }
  const t = e.target, [key, o] = native(t.id) ?? []; if (o) forget(key, o); app.event('note-open', `${t.environmentId}\t${t.threadId}`, t.sideChatParentId ?? '')
})
// The app sends what it kept, and the click it was started with, once the settings and the list of threads are here.
const ready = () => { if (own && worn && listed && !told) { told = true; own.setReady(true).catch(() => { }) } }
extra['note-ready'] = () => { listed = true; ready() }
extra['note-kept'] = v => { const [key, id] = v.split('\n'); if (!out.has(key)) hold(key, handle(id)) }
extra.note = v => {
  const n = JSON.parse(v), here = document.visibilityState === 'visible' && document.hasFocus()
  if (loud(n.mode)) ring(n.kind === 'completion' ? 'done' : 'input')
  if (here) { if (n.in && !n.here) app.event('toast-note', `${n.place}/${n.id}`, n.toast); return }
  if (!seen(n.mode)) return
  const key = `${n.env || n.place}/${n.id}`; if (own && n.env) show(n, key); else web(n, key)
}
// The note of a thread goes once that thread is open, or was read somewhere else.
const here = extra.here; extra.here = id => { here(id); if (!id) return; const at = extra.hereNow?.(); for (const key of [...out.keys()]) if (!counted.has(key) && (at ? key === `${at}/${id}` : key.endsWith('/' + id))) retire(key) }
extra['note-gone'] = home => { for (const key of [...out.keys()]) if (key.startsWith(home + '/')) retire(key) }
extra['note-read'] = v => { const cut = v.indexOf('\n'); if (v.slice(0, cut) && document.hasFocus()) return; retire(v.slice(cut + 1)) }
// What a screen reader hears: one place for the state of the thread, one for messages and steps. A step waits until what came before it was read.
const spot = () => { const e = document.createElement('div'); e.className = 'sr-only'; e.setAttribute('aria-live', 'polite'); document.body.append(e); return e }
const heard = spot(), also = spot(); let calm = 0, later
const put = (e, t) => { clearTimeout(e.gone); e.textContent = e.textContent === t ? t + '\u00a0' : t; e.gone = setTimeout(() => { e.textContent = '' }, 7000) }
extra.say = t => { put(heard, t); calm = Math.max(calm, Date.now() + 2000) }
extra['say-more'] = t => { clearTimeout(later); put(also, t); calm = Date.now() + Math.min(15000, Math.max(2000, t.length * 50)) }
extra['say-step'] = t => { clearTimeout(later); later = setTimeout(() => { put(also, t); calm = Date.now() + 2000 }, Math.max(0, calm - Date.now())) }
// The first look at a thread goes to the reader's last message, not to the end.
extra['live-place'] = id => { let n = 0; const go = () => { const e = find(`[data-r="row:${CSS.escape(id)}"]`); let s = e; while (s && !/auto|scroll/.test(getComputedStyle(s).overflowY)) s = s.parentElement; if (s) s.scrollTop += e.getBoundingClientRect().top - s.getBoundingClientRect().top - 60; if (++n < 4) requestAnimationFrame(go) }; requestAnimationFrame(() => requestAnimationFrame(go)) }
