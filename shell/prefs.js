// Device settings that act in the browser: what the page wears, when Enter sends, the window's title, and sounds and notes about threads. Decisions are in src/settings_live.blood.
import { extra } from './main.js'; import { warm, want } from './aloud.js'; import { broadcast } from './broadcast.js'
const app = window.bloodCode, doc = document.documentElement, find = s => document.querySelector(s), bridge = window.desktopBridge
let now = {}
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
  modes()
  // How long panels take to slide, or that they do not.
  const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : all.panelAnimationDurationMs ?? 0; pace.textContent = `:root{--panel-animation-duration:${ms}ms}[style*="--panel-animation-duration"]{--panel-animation-duration:${ms}ms!important}`
  if (ms) doc.dataset.panelAnimations = 'true'; else delete doc.dataset.panelAnimations
}
// Enter makes a new line where the reader sends with ⌘Enter: always, or once the text has more than one line.
extra.holds = e => e.altKey || (!(e.metaKey || e.ctrlKey) && (now.sendShortcut === 'mod-enter' || (now.sendShortcut === 'mod-enter-multiline' && (e.target.closest?.('[data-input=draft]')?.pen?.said() ?? e.target.innerText ?? '').replace(/\n$/, '').includes('\n'))))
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
const badge = () => bridge?.setNotificationBadge?.({ count: counted.size, image: null })?.catch?.(() => { })
const forget = (key, n) => { if (out.get(key) !== n) return; out.delete(key); if (counted.delete(key)) badge() }
const clear = () => { if (!mac) { for (const n of out.values()) n.close(); out.clear() } if (counted.size) { counted.clear(); badge() } }
const retire = key => { const n = out.get(key); if (n) { n.close(); forget(key, n) } }
addEventListener('focus', clear); bridge?.onNotificationBadgeClear?.(clear)
const go = n => { n.go ? app.event(n.go, n.goId || n.id) : n.act && n.act[0] !== '<' ? app.event(n.act, n.id) : n.place ? app.event('fleet-open', `${n.place}/${n.id}`) : app.event('open', n.id) }
// Notes in the page: the newest in front, the others behind it, all of them side by side while the pointer is on them.
let notes = [], wide = false
const box = () => { let b = find('[data-slot=toast-viewport]'); if (!b) { b = document.createElement('div'); b.dataset.slot = 'toast-viewport'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Notifications'); b.className = 'fixed z-100 mx-auto flex w-[calc(100%-var(--toast-inset)*2)] max-w-90 [--toast-header-offset:var(--workspace-topbar-height)] [--toast-inset:--spacing(4)] sm:[--toast-inset:--spacing(8)]'; b.style.cssText = 'top:calc(var(--toast-inset) + var(--toast-header-offset));right:var(--toast-inset)'; b.onmouseenter = () => { wide = true; lay() }; b.onmouseleave = () => { wide = false; lay() }; (find('[data-app-root]') ?? find('#root')?.firstElementChild ?? document.body).append(b) } return b }
const lay = () => { let y = 0; const front = notes[0]?.el.offsetHeight ?? 0; notes.forEach((n, i) => { const s = 1 - i * .1, e = n.el, h = e.offsetHeight; e.style.zIndex = 100 - i; e.style.transform = wide ? `translateY(${y}px)` : `translateY(${i * 12 + (1 - s) * front}px) scale(${s})`; e.style.opacity = !wide && i > 2 ? 0 : 1; y += h + 12 }) }
const drop = n => { if (!notes.includes(n)) return; notes = notes.filter(x => x !== n); clearInterval(n.timer); n.el.style.opacity = 0; n.el.style.transform += ' translateX(calc(100% + 32px))'; setTimeout(() => n.el.remove(), 500); lay() }
const show = v => {
  const el = document.createElement('div'), n = { ...v, el, left: 5000 }
  el.className = 'dropdown-glass absolute w-full overflow-visible select-none rounded-lg text-popover-foreground shadow-xl shadow-black/25 motion-reduce:transition-none'; el.setAttribute('role', 'dialog'); el.dataset.note = v.id
  el.style.cssText = 'top:0;right:0;transform-origin:top;transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .5s;transform:translateX(calc(100% + 32px))'
  el.innerHTML = `<div class="absolute z-20 -top-1.5 -right-1.5"><button type="button" data-slot="toast-close" data-act="live-drop" aria-label="Dismiss notification" class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border/60 bg-popover/92 text-muted-foreground shadow-sm outline-none backdrop-blur-sm transition-[color,background-color,box-shadow] hover:bg-popover hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">${v.close}</button></div><div class="pointer-events-auto min-h-0 overflow-y-visible pl-3.5 text-sm py-3 flex items-center justify-between gap-1.5 pr-6">${v.body}<div class="flex shrink-0 items-center gap-1.5">${v.act}</div></div>`
  el.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (!a) return; e.stopPropagation(); e.preventDefault(); drop(n); if (a.dataset.act === 'live-open') go(n) })
  box().append(el); notes.unshift(n); requestAnimationFrame(() => requestAnimationFrame(lay))
  // It stays five seconds in which the page is looked at.
  n.timer = setInterval(() => { if (!wide && document.visibilityState === 'visible' && document.hasFocus() && (n.left -= 250) <= 0) drop(n) }, 250)
}
extra.note = v => {
  const n = JSON.parse(v), here = document.visibilityState === 'visible' && document.hasFocus()
  if (loud(n.mode)) ring(n.kind === 'completion' ? 'done' : 'input')
  if (here) { if (n.in && !n.here) show(n); return }
  if (!seen(n.mode) || typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  try { const key = `${n.place}/${n.id}`, tag = mac || /win/i.test(navigator.platform) ? `${key}-${nth += 1}` : key, o = new Notification(n.title, { body: n.text, tag, silent: true }); out.get(key)?.close(); out.set(key, o); counted.add(key); badge(); if (mac) o.addEventListener('close', () => forget(key, o)); o.addEventListener('click', () => { o.close(); forget(key, o); window.focus(); bridge?.revealWindow?.()?.catch?.(() => { }); go(n) }) } catch { }
}
// The note of a thread goes once that thread is open, or was read somewhere else.
const here = extra.here; extra.here = id => { here(id); if (!id) return; for (const n of notes) if (!n.place && n.id === id) drop(n); for (const key of [...out.keys()]) if (!counted.has(key) && key.endsWith('/' + id)) retire(key) }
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
