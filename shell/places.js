// The machines saved on this device with every address each is reached at. T3 Code's list and Blood Code's own are read and changed here;
// what an address is called, where it goes in the order and what goes with it is decided in src/places*.blood.
import { extra } from './main.js'; import { about, bootstrapEnvs, catalog, endSsh, forget, keepCatalog, keepPairs, lastRead, listedFor, pair, pairId, pairs, pinned, refused, routeId, served, used } from './link.js'
const app = window.bloodCode, find = s => document.querySelector(s), say = (...a) => app.event(...a)
const text = e => e.why ? JSON.stringify(e.why) : e.message ?? String(e)

export async function places() {
  const c = await lastRead(), out = new Map(), at = (id, label) => out.get(id) ?? out.set(id, { id, label, routes: [] }).get(id)
  for (const t of c?.targets ?? []) {
    const p = c.profiles?.find(p => p.connectionId === t.connectionId), id = routeId(t), ssh = p?.target
    at(t.environmentId, t.label).routes.push({ id, kind: t._tag === 'RelayConnectionTarget' ? 'relay' : t._tag === 'SshConnectionTarget' ? 'ssh' : 'direct', url: p?.httpBaseUrl ?? '', ssh: ssh ? { alias: ssh.alias, host: ssh.hostname, user: ssh.username ?? '', port: ssh.port ?? 0 } : undefined, learned: !!p?.learned, connect: p?.authorization === 't3-connect', tailscale: p?.network === 'tailscale', direct: p?.pairedOver === 't3-connect' })
  }
  const theirs = new Set(out.keys())
  for (const p of pairs()) if (!theirs.has(p.id)) at(p.id, p.label).routes.push({ id: pairId(p), kind: 'direct', url: p.http, learned: false })
  for (const m of out.values()) { for (const r of m.routes) { r.used = r.id === used.get(m.id); r.refused = refused.has(m.id + '\n' + r.id) } }
  return [...out.values()]
}
// A name keeps whole signs when it gets too long: what is around the edit stays, and as much of what was put in as fits. What an input method writes is only measured once it is done.
const MOST = 64, signs = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const cutSigns = (t, most) => { if (t.length <= most) return t; let end = 0; for (const { index, segment } of signs.segment(t)) { if (index + segment.length > most) break; end = index + segment.length } return t.slice(0, end) }
/** What a name field takes of an edit from `text` to `next`, of which `after` units follow the caret. */
export const nameEdit = (text, next, after) => {
  const long = next.trim().length; if (long <= MOST || long <= text.trim().length) return next
  const added = next.length - text.length; let end = text.length; while (end > 0 && text[end - 1] === next[end - 1 + added]) end--
  end = Math.max(end, text.length - after); while (cutSigns(text, end).length !== end) end++
  let start = 0; while (start < end && text[start] === next[start]) start++; start = cutSigns(text, start).length
  const rest = text.slice(end), kept = cutSigns(next.slice(0, next.length - rest.length), next.length - next.trimStart().length + MOST - rest.trimEnd().length)
  return (kept.length > start ? kept : text.slice(0, start)) + rest
}
let named = '', writing = null
const nameBox = e => e.target?.dataset?.k === 'in:place-name'
document.addEventListener('focusin', e => { if (nameBox(e)) { named = e.target.value; writing = null } }, true)
document.addEventListener('compositionstart', e => { if (nameBox(e)) writing = e.target.value }, true)
const fitName = (box, was) => { const next = box.value, after = next.length - (box.selectionEnd ?? next.length), fit = nameEdit(was, next, after); if (fit !== next) { box.value = fit; const at = Math.max(0, fit.length - after); box.setSelectionRange(at, at) } named = box.value; return fit !== next }
document.addEventListener('input', e => { if (nameBox(e) && writing === null) fitName(e.target, named) }, true)
document.addEventListener('compositionend', e => { if (!nameBox(e)) return; const was = writing ?? named; writing = null; if (fitName(e.target, was)) e.target.dispatchEvent(new InputEvent('input', { bubbles: true })) }, true)
const normUrl = (raw, ok) => {
  try {
    const u = new URL(raw)
    if (!ok.includes(u.protocol) || u.username || u.password || u.search || u.hash) return ''
    return u.href.replace(/\/+$/, '')
  } catch { return '' }
}
// Addresses are written as the browser writes them. One it does not take stays as it was saved, and Blood does not trust it.
const plain = p => p && typeof p === 'object' ? { ...p, ...Object.fromEntries([['httpBaseUrl', ['http:', 'https:']], ['wsBaseUrl', ['ws:', 'wss:']]].filter(([k]) => k in p).map(([k, ok]) => [k, normUrl(p[k], ok) || p[k]])) } : null
// Exact normalized endpoint identities for PR routing trust, matching T3 Code's pullRequestRoutingPermissions.ts.
let endsSeq = 0, endsLast = 0, endsWant = 0
const ends = async (gen = '') => {
  const gNum = parseInt(gen, 10) || 0
  if (gNum > endsWant) endsWant = gNum
  const seq = ++endsSeq
  const c = await catalog(), T = c?.targets ?? [], out = [], seenIds = new Set()
  const own = await served()
  if (own?.id) {
    const h = normUrl(location.origin, ['http:', 'https:']), w = normUrl(location.origin.replace(/^http/, 'ws'), ['ws:', 'wss:'])
    if (h && w) { out.push({ target: { _tag: 'PrimaryConnectionTarget', environmentId: own.id, httpBaseUrl: h, wsBaseUrl: w }, profile: null }); seenIds.add(own.id) }
  }
  for (const e of window.desktopBridge?.getLocalEnvironmentBootstraps?.() ?? []) {
    if (!e?.httpBaseUrl || !e?.wsBaseUrl) continue
    const envId = bootstrapEnvs.get(e.id) ?? about.get(e.id)?.environmentId
    if (!envId) continue
    const h = normUrl(e.httpBaseUrl, ['http:', 'https:']), w = normUrl(e.wsBaseUrl, ['ws:', 'wss:'])
    if (!h || !w) continue
    seenIds.add(envId)
    if (e.id === 'primary') out.push({ target: { _tag: 'PrimaryConnectionTarget', environmentId: envId, httpBaseUrl: h, wsBaseUrl: w }, profile: null })
    else { const cid = `local:${e.id}`; out.push({ target: { _tag: 'BearerConnectionTarget', environmentId: envId, connectionId: cid }, profile: { _tag: 'BearerConnectionProfile', connectionId: cid, httpBaseUrl: h, wsBaseUrl: w } }) }
  }
  for (const t of T) {
    if (!t?.environmentId) continue
    seenIds.add(t.environmentId); out.push({ target: plain(t), profile: t.connectionId ? plain(c.profiles?.find(p => p?.connectionId === t.connectionId)) : null })
  }
  for (const p of pairs()) {
    if (seenIds.has(p.id)) continue
    const h = normUrl(p.http, ['http:', 'https:']), w = normUrl(p.http.replace(/^http/, 'ws'), ['ws:', 'wss:'])
    if (!h || !w) continue
    const cid = pairId(p)
    out.push({ target: { _tag: 'BearerConnectionTarget', environmentId: p.id, connectionId: cid }, profile: { _tag: 'BearerConnectionProfile', connectionId: cid, httpBaseUrl: h, wsBaseUrl: w } })
  }
  if (seq < endsLast) return
  endsLast = seq
  say('routing-ends', `${endsWant}:${seq}`, JSON.stringify(out))
}
const tell = async () => { await ends(); say('places', '', JSON.stringify(await places())) }
addEventListener('storage', e => { if (e.key === null || e.key.startsWith('t3code:github-routing:')) say('routing-trust', e.key ?? '', '') })
const again = async () => { await extra.repick?.(); await tell() }

// Leaves a machine with these addresses in this order. What an address needed goes with it, and nothing left means the machine is forgotten.
async function keep(id, ways, gone = !ways.length) {
  const c = await listedFor(id), mine = c?.targets?.filter(t => t.environmentId === id) ?? []
  if (!mine.length) { const own = pairs(), kept = ways.map(w => own.find(p => p.id === id && pairId(p) === w)).filter(Boolean); keepPairs([...own.filter(p => p.id !== id), ...kept]) } else {
    const left = ways.map(w => mine.find(t => routeId(t) === w)).filter(Boolean), cut = mine.filter(t => !left.includes(t)), ids = new Set(cut.map(t => t.connectionId).filter(Boolean)), i = c.targets.indexOf(mine[0])
    const profiles = c.profiles, others = c.targets.filter(t => t.environmentId !== id), before = c.targets.slice(0, i).filter(t => t.environmentId !== id).length, not = list => list?.filter(x => (x.environmentId ?? x) !== id)
    c.targets = [...others.slice(0, before), ...left, ...others.slice(before)]; c.profiles = c.profiles.filter(p => !ids.has(p.connectionId)); c.credentials = c.credentials.filter(x => !ids.has(x.connectionId))
    if (gone || cut.some(t => t._tag === 'RelayConnectionTarget')) c.remoteDpopTokens = not(c.remoteDpopTokens)
    if (c.lastConnectedRoutes) c.lastConnectedRoutes = not(c.lastConnectedRoutes)
    if (gone) { c.disabledEnvironmentIds = not(c.disabledEnvironmentIds ?? []); c.pinnedEnvironmentIds = not(c.pinnedEnvironmentIds ?? []); if (c.githubRoutingPermissions) c.githubRoutingPermissions = not(c.githubRoutingPermissions); c.removedEnvironmentIds = [...not(c.removedEnvironmentIds ?? []), id] }
    await keepCatalog(c); await endSsh(profiles, cut)
  }
  for (const k of [...refused]) if (k.startsWith(id + '\n')) refused.delete(k)
  if (gone) forget(id)
}
const ask = async (id, path, body) => {
  const r = await pinned(id)(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw Object.assign(Error('' + r.status), { code: r.status === 403 ? 'denied' : 'unavailable' }); return r.json()
}
Object.assign(extra, {
  places: () => tell().catch(() => {}),
  'routing-ends': g => ends(g).catch(() => { const gNum = parseInt(g, 10) || 0; if (gNum > endsWant) endsWant = gNum; const seq = ++endsSeq; if (seq >= endsLast) { endsLast = seq; say('routing-ends', `${endsWant}:${seq}`, '[]') } }),
  placeWays: async v => { const [id, ...ways] = JSON.parse(v); try { await keep(id, ways); await tell(); say('place-kept', id) } catch (e) { await tell().catch(() => {}); say('place-unkept', id, text(e)) } },
  placeDrop: async id => { try { await keep(id, [], true); say('place-gone', id); await tell(); extra.unpair(id) } catch (e) { say('place-stays', id, text(e)) } },
  // `want` is the machine an address has to lead to. Without it the address may not be one of a machine that is saved already.
  placePair: async v => { const { want, host, code } = JSON.parse(v); try { const got = await pair({ host, code }, { want, fresh: !want }); await again(); say('place-paired', got.id, got.route) } catch (e) { say('place-wrong', want ?? '', text(e)) } },
  // A code the machine makes over T3 Connect, good for this device's key alone, and spent at the address T3 Connect found.
  placeDirect: async v => {
    const [id, route] = JSON.parse(v); let made
    try {
      const r = (await places()).find(m => m.id === id)?.routes.find(r => r.id === route); if (!r?.learned || !r.connect) throw Error('Only an address T3 Connect found can be paired directly.')
      made = await ask(id, '/api/auth/pairing-token', { bindToSessionKey: true }).catch(e => { throw Error('The environment could not issue a pairing code: ' + e.message) })
      const got = await pair({ host: r.url, code: made.credential }, { want: id, only: true, more: { pairedOver: 't3-connect', ...(r.tailscale ? { network: 'tailscale' } : {}) }, instead: route }); await again(); say('place-direct', id, got.route)
    } catch (e) { if (made) ask(id, '/api/auth/pairing-links/revoke', { id: made.id }).catch(() => {}); say('place-undirect', id, text(e)) }
  },
  // A code for a link from one machine to another. It is spent at once and never drawn or kept.
  placeCode: async v => {
    const { id, access, what } = JSON.parse(v)
    try { const r = await ask(id, '/api/auth/pairing-token', { label: 'T3 Code link', access, purpose: 'peer-link' }); if (r.purpose !== 'peer-link' || r.access !== access) throw Object.assign(Error('old'), { code: 'unavailable' }); say('link-code', what, r.credential) } catch (e) { say('link-codeless', what, e.code ?? 'unavailable') }
  },
  // A machine is called what it calls itself, in both lists.
  placeName: async v => {
    const [id, label] = JSON.parse(v), c = await catalog(); let n = 0
    for (const list of [c?.targets, c?.profiles]) for (const x of list ?? []) if (x.environmentId === id && x.label !== label) { x.label = label; n++ }
    if (n) await keepCatalog(c); if (pairs().some(p => p.id === id && p.label !== label)) keepPairs(pairs().map(p => p.id === id ? { ...p, label } : p))
  },
  // Another address is taken from now on.
  placeAgain: id => { if (extra.hereNow() === id) extra.afresh(); else extra.fleetDial?.(id) },
  // A whole link was pasted: the field someone is in keeps only its address.
  placeFill: v => { const [host, code] = v.split('\n'); for (const [k, now] of [['host', host], ['code', code]]) { const e = find(`[data-r=layer] [data-set="place:${k}"]`); if (e) e.value = now } },
  placeFocus: () => requestAnimationFrame(() => { const e = find('[data-r=layer] [data-place-first]:not([disabled])'); e?.focus(); e?.select() }),
})
// Enter in one of these forms presses its button.
addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || e.target.tagName !== 'INPUT' || find('[data-ssh-list] [data-highlighted]')) return; const go = e.target.closest('[data-r=layer]')?.querySelector('[data-place-go]'); if (!go) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('set-text', e.target.dataset.set, e.target.value); find('[data-r=layer] [data-place-go]:not([disabled])')?.click()
}, true)
// A choice in one of these windows is made like with any radio button: Space takes it, the arrow keys take the next one.
document.addEventListener('keydown', e => {
  const t = e.target.closest?.('[role=radio],[role=checkbox]'), group = t?.closest('[data-r=layer] [role=radiogroup]'), go = r => (r.closest('[data-act]') ?? r).click()
  if (!t || t.closest('[data-git-dialog]') || !(group || t.closest('[data-no-machine]'))) return
  if (e.key === ' ') { e.preventDefault(); return go(t) } if (!group || !e.key.startsWith('Arrow')) return
  e.preventDefault(); const all = [...group.querySelectorAll('[role=radio]:not([data-disabled])')], i = (all.indexOf(t) + (/Down|Right/.test(e.key) ? 1 : -1) + all.length) % all.length
  go(all[i]); requestAnimationFrame(() => group.querySelectorAll('[role=radio]:not([data-disabled])')[i]?.focus())
})
// An address is moved by its handle: with the pointer, or with Space, the arrow keys and Space again.
let drag, lifted
const rows = list => [...list.children], move = (list, li, to) => { app.event('place-move', list.dataset.routes, li.dataset.route + '\t' + to) }
document.addEventListener('pointerdown', e => {
  const grip = e.target.closest?.('[data-route-grip]'); if (!grip || e.button) return
  const li = grip.closest('li'), list = li.parentElement, all = rows(list), box = li.getBoundingClientRect(); e.preventDefault(); grip.focus()
  drag = { grip, li, list, all, from: all.indexOf(li), to: all.indexOf(li), y: e.clientY, h: box.height, tops: all.map(r => r.getBoundingClientRect().top), id: e.pointerId }; grip.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove', e => {
  const d = drag; if (!d || e.pointerId !== d.id) return; const last = d.tops.length - 1, dy = Math.min(Math.max(e.clientY - d.y, d.tops[0] - d.tops[d.from]), d.tops[last] - d.tops[d.from]); if (!d.on && Math.abs(dy) < 4) return
  d.on = true; Object.assign(d.li.style, { transform: `translateY(${dy}px)`, position: 'relative', zIndex: 10, background: 'var(--background)', boxShadow: '0 4px 6px -1px #0003', borderRadius: '6px' })
  const mid = d.tops[d.from] + dy + d.h / 2, far = i => Math.abs(d.tops[i] + d.all[i].offsetHeight / 2 - mid); d.to = d.tops.reduce((n, _, i) => far(i) < far(n) ? i : n, 0)
  d.all.forEach((r, i) => { if (r === d.li) return; r.style.transition = 'transform 150ms'; r.style.transform = i > d.from && i <= d.to ? `translateY(${-d.h}px)` : i < d.from && i >= d.to ? `translateY(${d.h}px)` : '' })
})
const drop = ok => { const d = drag; if (!d) return; drag = undefined; for (const r of d.all) r.removeAttribute('style'); if (ok && d.on && d.to !== d.from) move(d.list, d.li, d.to) }
document.addEventListener('pointerup', () => drop(true)); document.addEventListener('pointercancel', () => drop(false))
document.addEventListener('keydown', e => {
  if (drag && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return drop(false) }
  const grip = e.target.closest?.('[data-route-grip]'); if (!grip) return; const li = grip.closest('li'), list = li.parentElement, id = li.dataset.route, i = rows(list).indexOf(li), stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
  if (e.key === ' ' || e.key === 'Enter') { stop(); lifted = lifted === id ? undefined : id; grip.setAttribute('aria-pressed', String(!!lifted)); return }
  if (lifted !== id) return; if (e.key === 'Escape') { stop(); lifted = undefined; return grip.removeAttribute('aria-pressed') }
  const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : i; if (e.key.startsWith('Arrow')) stop(); if (to === i || to < 0 || to >= rows(list).length) return
  move(list, li, to); requestAnimationFrame(() => rows(find(`[data-routes="${CSS.escape(list.dataset.routes)}"]`)).find(r => r.dataset.route === id)?.querySelector('[data-route-grip]').focus())
}, true)
