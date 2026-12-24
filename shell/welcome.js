// What the welcome page needs from the browser: what was picked, whether a sign-in comes back here, opening its page, Escape, and the first sign-in at T3 Connect. src/welcome_do.blood decides.
import { extra } from './main.js'
import { base } from './link.js'
import { ways, enter } from './account.js'
const app = window.bloodCode, later = (...all) => setTimeout(() => app.event(...all)), SKIP = 't3code:desktop-welcome-sign-in-skipped:v1'
// T3 keeps the choice by machine, and each folder as a list of machine and path.
const KEY = 't3code:welcome-import-selection:', path = k => { try { return JSON.parse(k)[1] } catch { return '' } }, keep = f => { try { return f() } catch { return null } }
Object.assign(extra, {
  'hi-read': env => {
    const v = keep(() => JSON.parse(localStorage.getItem(KEY + env)))
    later('hi-kept', env, v?.keys ? JSON.stringify({ known: (v.knownKeys ?? []).map(path), keys: v.keys.map(path), out: v.optedOut === true }) : '')
  },
  'hi-keep': raw => { const { env, is } = JSON.parse(raw), key = p => JSON.stringify([env, p]); keep(() => is ? localStorage.setItem(KEY + env, JSON.stringify({ knownKeys: is.known.map(key), keys: is.keys.map(key), optedOut: is.out })) : localStorage.removeItem(KEY + env)) },
  'hi-from': id => later('hi-from', id, /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(base() || location.href).hostname) ? 'server' : 'client'),
  'hi-visit': async raw => {
    const { id, url } = JSON.parse(raw), bridge = window.desktopBridge; let ok = true
    if (bridge?.openExternal) try { ok = await bridge.openExternal(url) !== false } catch { ok = false } else window.open(url, '_blank', 'noopener,noreferrer')
    later('hi-visited', id, ok ? 'yes' : 'no')
  },
  'hi-ways': async () => { if (!window.desktopBridge) return; const skipped = keep(() => localStorage.getItem(SKIP)) === 'true' ? 'skipped' : ''; for await (const w of ways()) later('hi-ways', skipped, w) },
  'hi-way': async way => { let how = ''; try { await enter(way) } catch (e) { how = e?.quiet ? '' : 'wrong' } later('hi-way-end', '', how) },
  'hi-skip': () => { enter(''); keep(() => localStorage.setItem(SKIP, 'true')) },
})
// On the window, so menus and the terminal, which hear Escape on the document, go first.
addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !e.isComposing && document.querySelector('[data-hi-back]') && !e.target.closest?.('[data-term]')) app.event('hi-back', '', '') })
