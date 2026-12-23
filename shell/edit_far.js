// Files of another machine in an editor of this computer. Which editor and which link is decided in src/edit_far.blood.
import { extra } from './main.js'
const app = window.hemo, bridge = window.desktopBridge, SEEN = 't3code:remote-open-hint-seen'
const near = (ids, how) => app.event('edit-near', how, JSON.stringify(ids))
// A phone has no editor that could take the link.
if (/Android|iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)) near([], 'none')
try { if (localStorage.getItem(SEEN) === 'true') app.event('edit-seen') } catch { }
// The app looks for the editors once: they rarely change, and looking starts programs.
if (typeof bridge?.probeRemoteEditors === 'function') bridge.probeRemoteEditors().then(ids => near(ids, ''), () => { })
const open = async url => { if (!bridge) { location.assign(url); return true } try { return await bridge.openExternal(url) !== false } catch { return false } }
extra['edit-go'] = async v => {
  const d = JSON.parse(v)
  if (!await open(d.url)) return app.event('edit-lost', d.how, d.id + '\n' + d.path)
  if (d.how === 'pick') { try { localStorage.setItem(SEEN, 'true') } catch { } app.event('edit-seen') }
}
