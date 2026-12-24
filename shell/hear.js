// The voice page: what only this device knows about languages, and the keys of its small text boxes. What they mean is in src/settings_hear.blood.
import { extra } from './main.js'
const app = window.bloodCode, bridge = () => window.desktopBridge ?? (parent !== window ? parent.desktopBridge : undefined)
const named = c => { try { return new Intl.DisplayNames([navigator.language], { type: 'language' }).of(c) } catch { return c } }
const mics = async () => { heard = true; const all = await navigator.mediaDevices?.enumerateDevices().catch(() => []) ?? []; app.event('set-mics', '', JSON.stringify(all.filter(d => d.kind === 'audioinput').map(d => ({ id: d.deviceId, name: d.label })))) }
let heard = false
navigator.mediaDevices?.addEventListener?.('devicechange', () => { if (heard) mics() })
Object.assign(extra, {
  'set-hear': async () => {
    const b = bridge(), apple = /mac/i.test(navigator.platform) ? await b?.appleSpeech?.supportedLocales().catch(() => []) ?? [] : []
    let system = b?.getPreferredSystemLanguages?.() ?? []; if (!system.length) { const one = b?.getSystemLocale?.(); if (one) system = [one] }
    const own = [...new Set([...system, ...navigator.languages].map(t => t.toLowerCase().split(/[-_]/)[0]))]
    app.event('set-hear', '', JSON.stringify({ apple, own, names: Object.fromEntries(apple.map(c => [c, named(c)])) }))
  },
  // Names and ids of microphones are only told once the reader allowed one.
  'set-mics': mics,
  'word-empty': q => { const e = document.querySelector(q); if (e) { e.value = ''; e.focus() } },
  'set-empty': q => { const e = document.querySelector(q); if (e) e.value = '' },
  'word-focus': q => setTimeout(() => document.querySelector(q)?.focus()),
})
addEventListener('keydown', e => {
  const t = e.target, fresh = t.dataset?.wordNew, alias = t.dataset?.wordAlias !== undefined
  if ((fresh === undefined && !alias) || e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter' && !(fresh !== undefined && e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); app.event(alias ? 'set-alias-add' : 'set-word-add', alias ? '' : fresh) }
  // Escape only ends the small box; the window keeps the focus, so the next one closes it.
  if (e.key === 'Escape' && alias) { e.preventDefault(); e.stopImmediatePropagation(); t.closest('[data-app-modal]')?.focus(); app.event('set-alias-off') }
}, true)
document.addEventListener('focusout', e => { if (e.target.dataset?.wordAlias !== undefined && e.target.isConnected && document.hasFocus()) app.event('set-alias-off') })
// A microphone is pulled to its place in the list. The others make room; Blood is told how many places it went.
let pull = null
const end = keep => { const p = pull; pull = null; if (!p) return; removeEventListener('pointermove', move); for (const r of p.rows) { r.style.transform = r.style.transition = ''; r.classList.remove('relative', 'z-10', 'rounded-lg', 'bg-background', 'shadow-md') } if (keep && p.on && p.to !== p.at) app.event('set-mic-to', p.id, String(p.to - p.at)) }
const move = e => {
  const p = pull; if (!p) return; let dy = e.clientY - p.y; if (!p.on && Math.abs(dy) < 4) return
  if (!p.on) { p.on = true; p.rows[p.at].classList.add('relative', 'z-10', 'rounded-lg', 'bg-background', 'shadow-md') }
  const me = p.box[p.at], first = p.box[0], last = p.box.at(-1); dy = Math.min(Math.max(dy, first.top - me.top), last.bottom - me.bottom)
  const mid = me.top + me.height / 2 + dy; let near = Infinity; p.box.forEach((b, i) => { const far = Math.abs(b.top + b.height / 2 - mid); if (far < near) { near = far; p.to = i } })
  p.rows.forEach((r, i) => { const by = i === p.at ? dy : i > p.at && i <= p.to ? -me.height : i < p.at && i >= p.to ? me.height : 0; r.style.transition = i === p.at ? '' : 'transform 200ms ease'; r.style.transform = by ? `translate3d(0, ${by}px, 0)` : '' })
}
document.addEventListener('pointerdown', e => {
  const g = e.target.closest?.('[data-mic-grip]'); if (!g || e.button) return; const row = g.closest('li'), rows = [...row.parentElement.children]
  pull = { id: g.dataset.micGrip, y: e.clientY, rows, at: rows.indexOf(row), to: rows.indexOf(row), box: rows.map(r => r.getBoundingClientRect()) }; e.preventDefault(); addEventListener('pointermove', move)
})
addEventListener('pointerup', () => end(true)); addEventListener('pointercancel', () => end(false))
addEventListener('keydown', e => { if (e.key === 'Escape' && pull) { e.preventDefault(); e.stopImmediatePropagation(); end(false) } }, true)
