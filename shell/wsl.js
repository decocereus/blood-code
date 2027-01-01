// WSL in the desktop app on Windows: carries questions, changes and paths to the app. What they mean is decided in src/wsl.blood.
// The app itself may also run inside Linux on Windows (WSLg): there a picture is pasted without being in the clipboard, and only the app can read it.
import { extra } from './main.js'
import { hold, spot } from './comp_files.js'
import { asText } from './desktop.js'
const app = window.bloodCode, bridge = window.desktopBridge, has = (...n) => n.every(n => typeof bridge?.[n] === 'function')
const words = e => String(e?.message ?? '').replace(/^Error invoking remote method '[^']*': (?:\w*Error: )?/, '')
/** Whether the app can run a server in WSL: on Windows, and not before it has all of these. */
export const wsl = /^win/i.test(navigator.platform) && has('getWslState', 'setWslBackendEnabled', 'setWslDistro', 'setWslOnly')
const tell = (id, p) => p.then(s => app.event('mac-wsl-now', id, JSON.stringify(s)), e => app.event('mac-wsl-not', id, words(e)))
Object.assign(extra, {
  'wsl-read': id => tell(id || 'read', bridge.getWslState()),
  'wsl-do': v => tell('', (async () => { let s; for (const [name, to] of JSON.parse(v)) s = await bridge[name](to); return s })()),
  'wsl-pick': async v => {
    const { from, to } = JSON.parse(v), o = { ...(from && { initialPath: from }), ...(to && { targetEnvironmentId: to }) }
    try { const p = await bridge.pickFolder(Object.keys(o).length ? o : undefined); if (p) app.event('desk-picked', '', p) } catch { app.event('desk-cannot', '', "Couldn't open the folder picker") }
  },
  // Folders for the message, by the path they have in WSL. Nothing is sent before they are there.
  'wsl-paths': async v => {
    const { back, key, list } = JSON.parse(v), out = []
    try {
      for (const one of list.split('\0')) { const [path, name] = one.split('\n'), to = path && await bridge.toLocalBackendPath?.(back, path).catch(() => null); out.push((to || '') + '\n' + (name || path)) }
      app.event('desk-put-in', key, out.join('\0'))
    } finally { app.event('comp-prep-off', key) }
  },
})
// A server in WSL comes and goes while the app runs, and the app does not say so.
if (wsl) {
  const now = () => { try { return JSON.stringify(bridge.getLocalEnvironmentBootstraps?.().map(b => [b.id, b.label, b.runningDistro, b.httpBaseUrl, b.bootstrapToken])) } catch { return was } }
  let was = now(); setInterval(() => { const is = now(); if (is !== was) { was = is; extra.repick?.() } }, 3000)
}
/** Whether a paste that says nothing may stand for such a picture. Only a real one: the picture is taken from what the reader copied. */
export const linux = (d, real) => real && has('takeWslImagePaste') && !d.files.length && [...d.types].every(t => t === 'text/plain') && d.getData('text/plain') === ''
addEventListener('paste', async e => {
  const box = e.target.closest?.('[data-input=draft]'); if (!box || asText || !linux(e.clipboardData, e.isTrusted || e.real)) return
  e.preventDefault(); e.stopImmediatePropagation()
  const at = spot(), png = await bridge.takeWslImagePaste().catch(() => null); if (png) hold([new File([Uint8Array.from(png)], 'image.png', { type: 'image/png' })], at); else app.event('comp-prep-off', at)
}, true)
