// Windows the desktop app captures (both Shift keys, or the shortcut chosen in Settings): fetched, given to the message, and told apart from ordinary pictures by their `source`. How they look is in src/snap.blood.
import { extra } from './main.js'; import { held, shrink, take } from './menus.js'; import { stow } from './menus_keep.js'
const app = window.bloodCode, bridge = window.desktopBridge, find = s => document.querySelector(s), alone = /[?&]one=/.test(location.search)
const wants = async () => { const s = await bridge.getClientSettings?.().catch(() => null) ?? {}; return s.snapShotEnabled ? s : null }
const paint = () => new Promise(ok => { const t = setTimeout(ok, 100); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); ok() })) })
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const refused = new Set(), rung = new Set(), told = new Set(), flying = new Map()
const ring = (id, s) => { if (s.snapShotPlaySound === false || rung.has(id)) return; rung.add(id); new Audio(s.snapShotSound === 'soft-pop' ? './snap-whoosh.mp3' : './snap-click.mp3').play().catch(() => { }) }
// Says where the picture should fly to.
const aim = (id, source) => {
  const e = find(`[data-capture="${CSS.escape(id)}"]`); if (!e || !bridge.setSnapShotAnimationDestination || still()) return
  e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width <= 0 || r.height <= 0) return
  flying.set(id, bridge.setSnapShotAnimationDestination({ id, viewportFrame: { x: r.x, y: r.y, width: r.width, height: r.height }, backgroundColor: c.backgroundColor, borderColor: c.borderTopColor, borderWidth: parseFloat(c.borderTopWidth) || 0, cornerRadius: parseFloat(c.borderTopLeftRadius) || 0, ...(source ? { details: { appName: source.appName, windowTitle: source.windowTitle, ...(source.appIconDataUrl ? { appIconDataUrl: source.appIconDataUrl } : {}) } } : {}) }).catch(() => { }))
}
const land = id => { flying.delete(id); app.event('menus-capture-here', id) }
const drop = id => { if (!flying.has(id)) return; land(id); bridge.dismissSnapShotAnimation?.(id).catch(() => { }) }
const dropAll = () => { for (const id of [...flying.keys()]) drop(id) }
// The parts of the window are told in the picture's own pixels, so they shrink with it.
const fit = (source, w, h) => {
  const a = source.accessibility; if (a?.format !== 'element-tree' || (a.imageSize.width === w && a.imageSize.height === h)) return source
  const kx = w / a.imageSize.width, ky = h / a.imageSize.height, x = n => Math.min(w, Math.round(n * kx)), y = n => Math.min(h, Math.round(n * ky))
  const node = n => { let bounds = null; if (n.bounds) { const b = n.bounds, l = x(b.x), t = y(b.y), r = x(b.x + b.width), d = y(b.y + b.height); if (r > l && d > t) bounds = { x: l, y: t, width: r - l, height: d - t } } return { ...n, bounds, children: n.children.map(node) } }
  return { ...source, accessibility: { ...a, imageSize: { width: w, height: h }, root: node(a.root) } }
}
const file = c => { const s = atob(c.dataUrl.slice(c.dataUrl.indexOf(',') + 1)), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new File([b], c.name, { type: c.mimeType }) }
const bring = async item => {
  if (!held.has(item.id)) {
    if (flying.has(item.id)) aim(item.id, item.source)
    const shot = await bridge.readSnapShot(item.id), was = file(shot), f = await shrink(was)
    let source = shot.source; if (f !== was) { const b = await createImageBitmap(f); source = fit(source, b.width, b.height); b.close() }
    take([f], shot.id, source); await stow(shot.id, f)
    if (refused.delete(shot.id)) { held.delete(shot.id); throw Error('Remove an attachment, then try this capture again.') }
  }
  if (flying.has(item.id)) { await paint(); await Promise.race([flying.get(item.id), new Promise(ok => setTimeout(ok, 2000))]); land(item.id); await paint() }
  await bridge.acknowledgeSnapShot(item.id); if (app.place('draft', 'data-input') && !app.place('layer')?.firstElementChild) extra['caret-end']()
}
extra['capture-no'] = id => refused.add(id)
let busy, again = false
const drain = async () => {
  if (busy) { again = true; return busy }
  return busy = (async () => {
    do {
      again = false; const s = await wants(); if (!s) return
      for (const item of await bridge.listPendingSnapShots()) { ring(item.id, s); try { await bring(item) } catch (e) { drop(item.id); if (!told.has(item.id)) { told.add(item.id); app.event('say', '', `Snapshot failed. ${e?.message ?? 'Try the capture again.'}`) } } }
    } while (again)
  })().catch(e => { dropAll(); app.event('say', '', `Snapshot failed. ${e?.message ?? 'Try the capture again.'}`) }).finally(() => { busy = undefined })
}
if (bridge?.onSnapShotEvent && !alone) {
  bridge.onSnapShotEvent(async e => {
    const s = await wants(); if (!s) return
    if (e.type === 'started') { ring(e.id, s); if (s.snapShotAnimations !== false && !still() && app.place('draft', 'data-input')) { app.event('menus-capture-coming', e.id); flying.set(e.id, Promise.resolve()); aim(e.id) } }
    else if (e.type === 'ready') drain()
    else if (e.type === 'failed') { if (e.id) drop(e.id); else dropAll(); const now = await bridge.getSnapShotState?.().catch(() => null); app.event('say', '', `Snapshot failed. ${now?.message ?? 'Try the capture again.'}`) }
  })
  addEventListener('blur', dropAll); addEventListener('focus', drain)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' ? dropAll() : drain())
  // Captures made while no page was there. The thread that was open is opened first.
  let first = setInterval(() => { if (!window.ready) return; clearInterval(first); setTimeout(drain, 800) }, 200)
}
