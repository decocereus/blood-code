// The desktop app's side of the SnapShots settings: how capture stands, what macOS allows, and the keys of the shortcut. What follows from it is decided in src/settings_snap.blood.
import { extra } from './main.js'; import { write } from './settings.js'
const app = window.bloodCode, bridge = window.desktopBridge, find = s => document.querySelector(s), LEFT = 't3code:snap-shot-setup-resume:v1'
const answer = (...all) => setTimeout(() => app.event(...all)), why = e => e instanceof Error ? e.message : ''
// Only the newest look counts, so a slow answer cannot bring an old state back.
let looks = 0
const look = async () => { const n = ++looks; try { const s = await bridge.getSnapShotState(); if (n === looks) answer('snap-state', '', JSON.stringify(s)); return s } catch (e) { if (n === looks) throw e } }
const glance = () => look().catch(e => answer('snap-blind', '', why(e)))
const does = {
  state: look, ask: text => bridge.requestSnapShotPermissions(text), setup: what => bridge.setupSnapShot(what), save: change => write(change),
  resume: v => { try { localStorage.setItem(LEFT, v) } catch { } },
}
let polling = false
const poll = async () => { if (polling || document.visibilityState === 'hidden') return; polling = true; try { const s = await look(); answer(s?.macPermissions ? 'snap-sure' : 'snap-unsure') } catch (e) { answer('snap-not', 'poll', JSON.stringify(['state', why(e)])) } polling = false }
const still = () => bridge?.setSnapShotShortcutSuppressed?.(false).catch(() => { })
if (bridge) Object.assign(extra, {
  'snap-open': () => { answer('snap-left', localStorage.getItem(LEFT) ?? ''); glance() },
  'snap-run': async v => { const [name, steps] = JSON.parse(v); let kind, last; try { for (const [k, x] of steps) { kind = k; last = await does[k](x) } if (kind === 'state' && !last) return answer('snap-not', name, '["state",""]'); answer('snap-did', name, JSON.stringify(last ?? null)) } catch (e) { answer('snap-not', name, JSON.stringify([kind, why(e)])) } },
  'snap-poll': () => setTimeout(poll),
  'snap-resume': () => { try { localStorage.removeItem(LEFT) } catch { } },
  'snap-check': async v => { const [words, shortcut] = JSON.parse(v); let r; try { r = await bridge.checkSnapShotShortcut(shortcut) } catch (e) { r = { available: false, message: why(e) || 'Could not check this shortcut.' } } answer('snap-free', words, JSON.stringify(r)) },
  // While a shortcut is recorded the desktop app does not act on the old one.
  'snap-hold': async on => { held.clear(); if (!on) return still(); try { await bridge.setSnapShotShortcutSuppressed(true); answer('snap-held') } catch (e) { answer('snap-held-not', '', why(e)) } },
  'snap-play': s => new Audio(s === 'soft-pop' ? './snap-whoosh.mp3' : './snap-click.mp3').play().catch(() => { }),
})
const held = new Set(), KIND = { Shift: 'shift', Meta: 'meta', OS: 'meta', Control: 'control', Alt: 'alt', AltGraph: 'alt' }, SIDES = { shift: 'Shift', meta: 'Meta', control: 'Control', alt: 'Alt' }
const hears = e => e.target.closest?.('[data-snap-keys][aria-pressed=true]')
addEventListener('keydown', e => {
  if (!hears(e) || e.key === 'Tab' || e.repeat) return
  e.preventDefault(); e.stopImmediatePropagation(); const m = KIND[e.key]
  if (m) { held.add(e.code); if (held.has(SIDES[m] + 'Left') && held.has(SIDES[m] + 'Right')) app.event('snap-pair', m); return }
  app.event('snap-press', '', JSON.stringify([e.key, e.code, e.metaKey, e.ctrlKey, e.altKey, e.shiftKey]))
}, true)
addEventListener('keyup', e => held.delete(e.code), true)
document.addEventListener('focusout', e => { if (e.target.closest?.('[data-snap-keys]')) app.event('snap-stop') })
if (bridge?.getSnapShotState) {
  // macOS may have been told something else meanwhile.
  addEventListener('focus', () => { if (find('[data-snap-page]')) glance(); if (find('[data-snap-poll]')) poll() })
  document.addEventListener('visibilitychange', () => { if (find('[data-snap-poll]')) poll() })
  bridge.onSnapShotEvent?.(e => { if (e.type === 'shortcut-changed' && find('[data-snap-page]')) glance() })
  setInterval(() => { if (find('[data-snap-poll]')) poll() }, 1500)
  // The page went away in the middle of recording.
  let was = false; new MutationObserver(() => { const now = !!find('[data-snap-keys][aria-pressed=true]'); if (was && !find('[data-snap-keys]')) still(); was = now }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] })
  // macOS closed the app from its own question: the setup goes on.
  if (localStorage.getItem(LEFT) && !/[?&]one=/.test(location.search)) { const first = setInterval(() => { if (!window.ready) return; clearInterval(first); app.event('page', 'settings/snap-shot') }, 200) }
}
