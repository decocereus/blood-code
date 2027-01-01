// Windows the desktop app captures (both Shift keys, or the shortcut chosen in Settings): fetched, given to the message, and told apart from ordinary pictures by their `source`. How they look is in src/snap.blood.
import { extra } from './main.js'; import { held, shrink, take } from './menus.js'; import { stow } from './menus_keep.js'
const app = window.bloodCode, bridge = window.desktopBridge, find = s => document.querySelector(s), alone = /[?&]one=/.test(location.search)
const wants = async () => { const s = await bridge.getClientSettings?.().catch(() => null) ?? {}; return s.snapShotEnabled ? s : null }
const paint = () => new Promise(ok => { const t = setTimeout(ok, 100); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); ok() })) })
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const refused = new Set(), homeless = new Set(), rung = new Set(), told = new Set(), flying = new Map(), AGAIN = 'Try the capture again.'
const wrong = (title, more) => app.event('say', 'error', title + '\n' + more), once = (key, title, more) => { if (!told.has(key)) { told.add(key); wrong(title, more) } }
const ring = (id, s) => { if (s.snapShotPlaySound === false || rung.has(id)) return; rung.add(id); new Audio(s.snapShotSound === 'soft-pop' ? './snap-whoosh.mp3' : './snap-click.mp3').play().catch(() => { }) }
// The parts of the window are told in the picture's own pixels, so they shrink with it.
const fit = (source, w, h) => {
  const a = source.accessibility; if (a?.format !== 'element-tree' || (a.imageSize.width === w && a.imageSize.height === h)) return source
  const kx = w / a.imageSize.width, ky = h / a.imageSize.height, x = n => Math.min(w, Math.round(n * kx)), y = n => Math.min(h, Math.round(n * ky))
  const node = n => { let bounds = null; if (n.bounds) { const b = n.bounds, l = x(b.x), t = y(b.y), r = x(b.x + b.width), d = y(b.y + b.height); if (r > l && d > t) bounds = { x: l, y: t, width: r - l, height: d - t } } return { ...n, bounds, children: n.children.map(node) } }
  return { ...source, accessibility: { ...a, imageSize: { width: w, height: h }, root: node(a.root) } }
}
const file = c => { const s = atob(c.dataUrl.slice(c.dataUrl.indexOf(',') + 1)), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new File([b], c.name, { type: c.mimeType }) }
// What a capture needs of the page it goes to. A thread in a window of its own has a page to itself (popout.js), which takes the picture there: a file made by another page is not one here.
const NOWHERE = Error('Add a project, then capture the window again.')
const own = {
  ready: () => !!app.place('draft', 'data-input'), coming: id => app.event('menus-capture-coming', id), land: id => app.event('menus-capture-here', id), paint, has: id => held.has(id),
  // Says where the picture should fly to.
  aim: (id, source, to, popoutName) => {
    const e = find(`[data-capture="${CSS.escape(id)}"]`); if (!e || !to.setSnapShotAnimationDestination || still()) return
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width <= 0 || r.height <= 0) return
    return to.setSnapShotAnimationDestination({ id, ...(popoutName ? { popoutName } : {}), viewportFrame: { x: r.x, y: r.y, width: r.width, height: r.height }, backgroundColor: c.backgroundColor, borderColor: c.borderTopColor, borderWidth: parseFloat(c.borderTopWidth) || 0, cornerRadius: parseFloat(c.borderTopLeftRadius) || 0, ...(source ? { details: { appName: source.appName, windowTitle: source.windowTitle, ...(source.appIconDataUrl ? { appIconDataUrl: source.appIconDataUrl } : {}) } } : {}) }).catch(() => { })
  },
  take: async shot => {
    const was = file(shot), f = await shrink(was); let source = shot.source; if (f !== was) { const b = await createImageBitmap(f); source = fit(source, b.width, b.height); b.close() }
    take([f], shot.id, source); await stow(shot.id, f)
    if (homeless.delete(shot.id)) { held.delete(shot.id); throw NOWHERE }
    if (refused.delete(shot.id)) { held.delete(shot.id); throw Error('Remove an attachment, then try this capture again.') }
  },
  type: () => { if (app.place('draft', 'data-input') && !app.place('layer')?.firstElementChild) extra['caret-end']() },
}
window.bloodSnap = own
// Where each capture goes: the window the reader last worked in when it was asked for, for bringing this one forward makes it that.
const goals = new Map(), goal = id => { const o = goals.get(id), page = o && !o.w.closed && o.f.contentWindow?.bloodSnap; return page ? { page, name: o.name } : { page: own } }
const aim = (id, source) => { const { page, name } = goal(id), p = page.aim(id, source, bridge, name); if (p) flying.set(id, p) }
const land = id => { flying.delete(id); goal(id).page.land(id) }
const drop = id => { if (!flying.has(id)) return; land(id); bridge.dismissSnapShotAnimation?.(id).catch(() => { }) }
const dropAll = () => { for (const id of [...flying.keys()]) drop(id) }
const bring = async item => {
  const { page } = goal(item.id)
  if (!page.has(item.id)) {
    if (flying.has(item.id)) aim(item.id, item.source)
    await page.take(await bridge.readSnapShot(item.id))
  }
  if (flying.has(item.id)) { await page.paint(); await Promise.race([flying.get(item.id), new Promise(ok => setTimeout(ok, 2000))]); land(item.id); await page.paint() }
  await bridge.acknowledgeSnapShot(item.id); goals.delete(item.id); page.type()
}
extra['capture-no'] = id => refused.add(id); extra['capture-none'] = id => homeless.add(id)
let busy, again = false
const drain = async () => {
  if (busy) { again = true; return busy }
  return busy = (async () => {
    do {
      again = false; const s = await wants(); if (!s) return
      for (const item of await bridge.listPendingSnapShots()) { ring(item.id, s); try { await bring(item) } catch (e) { drop(item.id); if (e === NOWHERE) once(item.id + ' home', 'Snapshot taken, but no project is available', e.message); else once(item.id, 'Snapshot failed', `Capture ${item.id}: ${e?.message ?? AGAIN}`) } }
    } while (again)
  })().catch(e => { dropAll(); wrong('Snapshot failed', e?.message ?? AGAIN) }).finally(() => { busy = undefined })
}
if (bridge?.onSnapShotEvent && !alone) {
  bridge.onSnapShotEvent(async e => {
    if (e.type === 'requested') { const o = extra['pop-working']?.(); if (o) goals.set(e.id, o); return }
    const s = await wants(); if (!s) return
    if (e.type === 'started') { const { page } = goal(e.id); ring(e.id, s); if (s.snapShotAnimations !== false && !still() && page.ready()) { page.coming(e.id); flying.set(e.id, Promise.resolve()); aim(e.id) } }
    else if (e.type === 'ready') drain()
    else if (e.type === 'failed') { if (e.id) { drop(e.id); goals.delete(e.id) } else dropAll(); const now = await bridge.getSnapShotState?.().catch(() => null); wrong('Snapshot failed', now?.message ?? AGAIN) }
  })
  extra['snap-drop'] = dropAll
  addEventListener('blur', dropAll); addEventListener('focus', drain)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' ? dropAll() : drain())
  // Captures made while no page was there. The thread that was open is opened first.
  let first = setInterval(() => { if (!window.ready) return; clearInterval(first); setTimeout(drain, 800) }, 200)
}
