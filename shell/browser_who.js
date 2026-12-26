// The browser's profiles in the settings: emptying them, and bringing cookies over from another browser. The app does both; src/browser_who.blood decides.
import { extra } from './main.js'
const app = window.bloodCode, bridge = window.desktopBridge, web = bridge?.preview, words = e => String(e?.message ?? e ?? ''), fresh = () => 'profile-' + crypto.randomUUID()
const list = async () => JSON.stringify(await web.listBrowserImportSources()), READ = 'full-disk-access'
Object.assign(extra, {
  'who-new': () => app.event('who-made', fresh()),
  'who-name': n => app.event('who-named', n, fresh()),
  'who-back': key => { for (const e of document.querySelectorAll('[data-set]')) if (e.dataset.set === key) e.value = e.defaultValue },
  'who-find': () => web?.listBrowserImportSources ? list().then(v => app.event('who-found', '', v), () => app.event('who-found')) : undefined,
  'who-again': n => list().then(v => app.event('who-seen', n, v), () => app.event('who-seen', n)),
  // A machine that is gone gives no answer, so this one ends the wait.
  'who-wipe': async v => {
    const { n, id, places } = JSON.parse(v); setTimeout(() => app.event('who-wiped', String(n)), 30000)
    try { await Promise.all(places.flatMap(p => [web.clearCookies(p, id), web.clearCache(p, id)])); app.event('who-wiped', String(n), 'yes') } catch { app.event('who-wiped', String(n)) }
  },
  'who-import': async v => { const { n, ask } = JSON.parse(v); try { app.event('who-got', String(n), JSON.stringify(await web.importBrowserCookies(ask))) } catch (e) { app.event('who-not', String(n), words(e)) } },
  'who-allow': async () => { let ok = false; try { ok = !!await bridge.openSystemSettings(READ) } catch { } app.event('who-opened', '', ok ? 'yes' : '') },
  'who-watch': source => { of = source; requestAnimationFrame(look); timer ??= setInterval(look, 1500) },
})
// While the window waits for access it looks every now and then, and at once when the reader comes back.
let timer, of = '', looking = false
const allowed = async () => bridge.checkSystemPermission ? await bridge.checkSystemPermission(READ) : (await web.listBrowserImportSources()).some(b => b.id === of && !b.unavailable)
async function look() {
  if (!document.querySelector('[data-who-disk]')) { clearInterval(timer); timer = undefined; return }
  if (looking || document.hidden) return
  looking = true; try { app.event('who-access', '', await allowed() ? 'yes' : 'no') } catch { app.event('who-access', '', 'blind') } looking = false
}
for (const [on, what] of [[window, 'focus'], [document, 'visibilitychange']]) on.addEventListener(what, () => { if (timer) look() })
if (web?.clearCookies && web.clearCache) app.event('who-can')
