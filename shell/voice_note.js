// The player of a recorded message: its bars, playing and where it is. How it looks and what it says is decided in src/talk_voice.blood.
import { extra } from './main.js'; import { held } from './comp_files.js'; import { pen } from './comp_rich.js'
const app = window.bloodCode, BARS = 36, tenths = n => Number.isFinite(n) ? Math.floor(n * 10) : 0
const all = s => [...document.querySelectorAll(s)], chips = k => all('[data-voice]').filter(e => e.dataset.voice === k), sound = e => e.closest('[data-voice]')?.querySelector('audio')
/** How loud each part of a recorded WAV is, in thousandths of its loudest, after a head of 44 bytes. */
export function peaks(bytes) {
  if (bytes.byteLength <= 44 || bytes.byteLength % 2) return ''
  const pcm = new Int16Array(bytes, 44), sums = Array.from({ length: BARS }, (_, i) => { let n = 0; for (let j = Math.floor(i * pcm.length / BARS); j < Math.floor((i + 1) * pcm.length / BARS); j++) n += pcm[j] ** 2; return n }), top = Math.max(1, ...sums)
  return sums.map(n => Math.round(Math.sqrt(n / top) * 1000)).join(' ')
}
const counted = new Set()
async function count(a) {
  const name = a.dataset.wave, file = held.get(a.dataset.voiceHeld); if (!name || counted.has(name)) return
  counted.add(name)
  let wave = ''; try { const r = file ?? await fetch(a.src).then(r => { if (!r.ok) throw 0; return r }); wave = peaks(await r.arrayBuffer()) } catch { counted.delete(name) }
  if (wave) app.event('comp-voice-wave', name, wave)
}
// A file of the draft has no address until its chip is on the page. Without files nothing is looked for, and otherwise once per frame.
const urls = new Map(), sounds = document.getElementsByTagName('audio')
let looks = 0
new MutationObserver(() => {
  if (looks || !held.size && !urls.size) return
  looks = requestAnimationFrame(() => {
    looks = 0
    for (const [a, u] of urls) if (!a.isConnected) { a.pause(); a.removeAttribute('src'); a.load(); URL.revokeObjectURL(u); urls.delete(a) }
    for (const a of sounds) { const f = !urls.has(a) && held.get(a.dataset.voiceHeld); if (!f) continue; const u = URL.createObjectURL(f); urls.set(a, u); a.src = u }
  })
}).observe(document.body, { childList: true, subtree: true })
let playing = null
const told = a => { if (a.isConnected) app.event('comp-voice-at', a.dataset.voiceHeld, `${a.paused ? 0 : 1} ${tenths(a.currentTime)} ${tenths(a.duration)} ${a.readyState ? 1 : 0}`) }
for (const k of ['loadedmetadata', 'loadeddata', 'canplay', 'durationchange', 'timeupdate', 'play', 'pause', 'ended', 'error']) document.addEventListener(k, e => {
  const a = e.target; if (a.localName !== 'audio') return
  // One sound at a time.
  if (k === 'play' && (a.dataset.voiceHeld || a.dataset.media)) { if (playing !== a) playing?.pause(); playing = a }
  if (k === 'loadedmetadata' && a.dataset.wave) count(a)
  const i = a.closest('[data-voice]')?.querySelector('[data-voice-at]'); if (!i) return
  i.value = a.paused && a.currentTime >= +i.max ? 0 : a.currentTime
  if (a.dataset.voiceHeld) { if (k !== 'error') told(a); else if (a.getAttribute('src')) app.event('comp-voice-at', a.dataset.voiceHeld, 'broken') }
}, true)
document.addEventListener('input', e => { if (!e.target.matches?.('[data-voice-at]')) return; e.stopImmediatePropagation(); const a = sound(e.target); if (a) a.currentTime = +e.target.value }, true)
// The arrows go five seconds from where it stands.
document.addEventListener('keydown', e => {
  const i = e.target; if (!i.matches?.('[data-voice-at]') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  const by = e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0, a = sound(i); if (!by || !a) return
  e.preventDefault(); e.stopImmediatePropagation(); a.currentTime = i.value = Math.max(0, Math.min(+i.max, +i.value + by))
}, true)
// A press in the chip is not one in the text around it.
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-input=draft] [data-voice]')) e.stopPropagation() }, true)
Object.assign(extra, {
  'voice-play': k => { const a = chips(k)[0]?.querySelector('audio'); if (!a) return; if (a.paused) a.play().catch(e => { if (e.name !== 'AbortError') setTimeout(() => app.event('comp-voice-at', k, 'broken')) }); else a.pause() },
  'voice-drop': k => { chips(k)[0]?.querySelector('audio')?.pause(); pen()?.cut(raw => raw.includes(`_${k})`)) },
  'voice-show': v => {
    const { key, label, icon, time, played, long, on, failed } = JSON.parse(v)
    for (const c of chips(key)) {
      const b = c.querySelector('[data-voice-play]'), i = c.querySelector('[data-voice-at]')
      b.disabled = !on && !failed; i.disabled = !on; i.max = long
      if (b.getAttribute('aria-label') !== label) { b.setAttribute('aria-label', label); b.replaceChildren(document.createRange().createContextualFragment(icon)) }
      c.querySelector('[data-voice-time]').textContent = time
      c.querySelectorAll('[data-voice-bars-of]>span').forEach((e, n) => { e.style.opacity = n < played ? 1 : .36 })
    }
  },
})
