// Updates: what this device may do on each machine, and the desktop app's own update. What it means is decided in src/update*.blood.
import { extra, hello } from './main.js'; import { apiAt } from './link.js'
const app = window.bloodCode, bridge = window.desktopBridge, KEPT = 'blood:updated', words = e => e?.message || String(e ?? ''), not = (title, why, else_) => app.event('up-app-not', '', `${title}: ${why || else_}`)
extra['up-may'] = async raw => {
  const id = raw.split('\t')[0]
  try { const r = await apiAt(id, '/api/auth/session'), s = await r.json(); app.event('up-may', raw, (s.permissions ?? s.scopes ?? []).join()); if (s.authenticated && s.permissions) app.event('life-grants', id, s.permissions.join()) } catch { app.event('up-may-fail', raw, '') }
}
let last
const tell = s => { if (s) { last = s; app.event('up-app', '', JSON.stringify(s)) } }
hello.push(() => tell(last))
// An app can refuse to restart after it said yes; it then says so as a later state. When it works, this page is gone.
const install = async (to, said) => {
  const was = bridge.onUpdateState?.bind(bridge); let off; const later = new Promise(r => { off = was?.(s => { if (s.errorContext === 'install') r(s) }) })
  try {
    localStorage.setItem(KEPT, JSON.stringify({ to, said }))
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

// Blood Code's own update. Its version is in the page, the newest one for this T3 Code in the listing it is installed from, and the installer leaves a file beside the page.
const OWN = 'blood:own-update', LIST = 'https://t3extensions.com/registry.json', SLUG = 'decocereus/blood-code', mine = document.querySelector('meta[name=version]')?.content ?? ''
let asked = Date.now()
const news = async loud => {
  const said = { now: mine, loud, cli: false, to: '', tested: [], builds: {}, why: '' }
  try { said.cli = (await (await fetch('./t3ext-manifest.json', { cache: 'no-store' })).json()).slug === SLUG } catch { }
  try {
    const r = await fetch(LIST, { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw Error(`The list of versions answered with ${r.status}.`)
    const it = (await r.json()).listings?.find(l => l.slug === SLUG); asked = Date.now(); const ver = url => url?.match(/\/v(\d+\.\d+\.\d+)\//)?.[1] ?? ''; said.to = ver(it?.install?.url); said.builds = Object.fromEntries(Object.entries(it?.install?.builds ?? {}).map(([k, b]) => [k, ver(b?.url)]).filter(b => b[1])); said.tested = it?.t3Versions ?? []
  } catch (e) { said.why = words(e) }
  app.event('up-own', '', JSON.stringify(said))
}
extra['up-own'] = v => {
  if (v.startsWith('keep\t')) localStorage.setItem(OWN, v.slice(5)); else if (v === 'drop') localStorage.removeItem(OWN); else if (v === 'again') location.reload(); else news(v === 'look-loud')
}
if (bridge?.isCustomFrontend?.() && parent === window) {
  let kept; try { kept = JSON.parse(localStorage.getItem(OWN)) } catch { } localStorage.removeItem(OWN)
  if (kept) {
    app.event('up-own-kept', '', JSON.stringify({ ...kept, now: mine }))
    // The window can be loaded anew before the page got to T3 Code's own update, which was to follow.
    if (kept.then) setTimeout(async () => { const s = await bridge.getUpdateState?.().catch(() => null); if (s?.status === 'downloaded' && s.downloadedVersion === kept.then) install(kept.then, '') }, 3000)
  }
  // Every hour, and when the reader comes back after ten minutes or more. A list that did not come is asked for again the next time.
  const back = () => { if (!document.hidden && Date.now() - asked > 600e3) news() }
  setTimeout(news, 8000); setInterval(news, 3600e3); addEventListener('focus', back); document.addEventListener('visibilitychange', back)
}
