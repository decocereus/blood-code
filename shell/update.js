// Updates: what this device may do on each machine, and the desktop app's own update. What it means is decided in src/update*.blood.
import { extra } from './main.js'; import { apiAt } from './link.js'
const app = window.bloodCode, bridge = window.desktopBridge, KEPT = 'blood:updated', words = e => e?.message || String(e ?? ''), not = (title, why, else_) => app.event('up-app-not', '', `${title}: ${why || else_}`)
extra['up-may'] = async raw => {
  const [id, gen] = String(raw ?? '').split('\t'), back = gen ? `${id}\t${gen}` : id
  try { const mine = document.querySelector('[data-up-here]')?.dataset.upHere ?? '', r = await apiAt(id === mine ? '' : id, '/api/auth/session'), s = await r.json(); app.event('up-may', back, (s.permissions ?? s.scopes ?? []).join()); if (s.authenticated && s.permissions) app.event('life-grants', id, s.permissions.join()) } catch { app.event('up-may-fail', back, '') }
}
const tell = s => { if (s) app.event('up-app', '', JSON.stringify(s)) }
// An app can refuse to restart after it said yes; it then says so as a later state. When it works, this page is gone.
const install = async (to, said) => {
  const was = bridge.onUpdateState?.bind(bridge); let off; const later = new Promise(r => { off = was?.(s => { if (s.errorContext === 'install') r(s) }) })
  try {
    if (said) localStorage.setItem(KEPT, JSON.stringify({ to, said })); else localStorage.setItem(KEPT, JSON.stringify({ to, said: '' }))
    const r = await bridge.installUpdate(to); if (r.accepted && r.completed) { const s = await Promise.race([later, new Promise(r => setTimeout(r, 60000))]); if (!s) return; r.state = s; r.completed = false }
    localStorage.removeItem(KEPT); tell(r.state); not('Could not install update', r.state?.message, 'Install failed.')
  } catch (e) { localStorage.removeItem(KEPT); not('Could not install update', words(e), 'Install failed.') } finally { off?.() }
}
const download = async loud => {
  try { const r = await bridge.downloadUpdate(); tell(r.state); if (r.completed && loud === 2) app.event('up-app-got'); if (!r.completed && (r.accepted ? r.state?.message : loud)) not('Could not download update', r.state?.message, 'An unexpected error occurred.') } catch (e) { not('Could not start update download', words(e), 'An unexpected error occurred.') }
}
const look = async loud => {
  try { const r = await bridge.checkForUpdate(); tell(r.state); if (!r.checked && loud) not('Could not check for updates', r.state?.message, 'Automatic updates are not available in this build.') } catch (e) { if (loud) not('Could not check for updates', words(e), 'Update check failed.') }
}
extra['up-app'] = v => {
  const [what, to, said] = v.split('\t'); if (!bridge) return
  if (what === 'install') install(to, said); else if (what === 'look' || what === 'look-quiet') look(what === 'look'); else download(what === 'download-tell' ? 2 : what === 'download-say')
}
if (bridge?.getUpdateState) {
  bridge.getUpdateState().then(s => {
    tell(s); let kept; try { kept = JSON.parse(localStorage.getItem(KEPT)) } catch { } localStorage.removeItem(KEPT)
    // The restart ended this page before it could say how the rest went.
    if (kept) app.event('up-kept', '', kept.to === s.currentVersion ? `Updated this app to ${kept.to}. ${kept.said}`.trim() : `This app did not move to ${kept.to}. ${kept.said}`.trim())
  }).catch(e => console.warn('update', e)); bridge.onUpdateState?.(tell)
}
// What is new shows while the pointer or the keyboard is on the button.
let wait; const over = e => e.target.closest?.('[data-up-notes]'), open = b => { const r = b.getBoundingClientRect(); app.event('at', '', [r.x, r.y, r.width, r.height, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('menu-up-notes') }, shut = () => { clearTimeout(wait); wait = setTimeout(() => app.event('up-notes-off'), 150) }
document.addEventListener('pointerover', e => { const b = over(e); if (b) { clearTimeout(wait); open(b) } else if (document.querySelector('[data-up-card]')) { if (e.target.closest('[data-up-card]')) clearTimeout(wait); else shut() } })
document.addEventListener('focusin', e => { const b = over(e); if (b?.matches(':focus-visible')) open(b); else if (document.querySelector('[data-up-card]') && !e.target.closest('[data-up-card]')) shut() })
