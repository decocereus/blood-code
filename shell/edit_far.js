// Files of another machine in an editor of this computer. Which editor and which link is decided in src/edit_far.blood.
import { extra } from './main.js'; import { lastRead } from './link.js'
const app = window.bloodCode, bridge = window.desktopBridge, SEEN = 't3code:remote-open-hint-seen'
const near = (ids, how) => app.event('edit-near', how, JSON.stringify(ids))
// A phone has no editor that could take the link.
if (/Android|iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)) near([], 'none')
try { if (localStorage.getItem(SEEN) === 'true') app.event('edit-seen') } catch { }
// The app looks for the editors once: they rarely change, and looking starts programs.
if (typeof bridge?.probeRemoteEditors === 'function') bridge.probeRemoteEditors().then(ids => near(ids, ''), () => { })
// A machine added over SSH is reached by the name it was added with, the first of them when there are more.
let told = new Set()
const roads = async () => { const c = await lastRead(), now = new Map(); for (const t of c?.targets ?? []) { const to = c.profiles?.find(p => p.connectionId === t.connectionId)?.target; if (t._tag === 'SshConnectionTarget' && to?.alias && !now.has(t.environmentId)) now.set(t.environmentId, to.alias + '\n' + (to.username ?? '')) } for (const id of told) if (!now.has(id)) app.event('edit-road', id, ''); for (const [id, v] of now) app.event('edit-road', id, v); told = new Set(now.keys()) }
if (bridge) { roads(); const was = extra.places; extra.places = async () => { await was?.(); roads() } }
const open = async url => { if (!bridge) { location.assign(url); return true } try { return await bridge.openExternal(url) !== false } catch { return false } }
extra['edit-go'] = async v => {
  const d = JSON.parse(v)
  if (!await open(d.url)) return app.event('edit-lost', d.how, d.id + '\n' + d.path)
  if (d.how === 'pick') { try { localStorage.setItem(SEEN, 'true') } catch { } app.event('edit-seen') }
}
