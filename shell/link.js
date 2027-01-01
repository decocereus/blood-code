// Finds the machines T3 Code already knows on this device and opens a socket to one of them.
// Signing in needs WebCrypto and the key T3 Code keeps in IndexedDB, so it lives here and not in Blood.
import { hash } from './address.js'
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''), utf8 = s => new TextEncoder().encode(s), json = v => b64(utf8(JSON.stringify(v)))
const sha = async s => b64(await crypto.subtle.digest('SHA-256', utf8(s))), bridge = () => window.desktopBridge ?? (parent !== window ? parent.desktopBridge : undefined), KEPT = 'blood:tokens', keep = () => { try { return JSON.parse(localStorage.getItem(KEPT)) ?? {} } catch { return {} } }
const ACCESS = 'urn:ietf:params:oauth:token-type:access_token', BOOT = 'urn:t3:params:oauth:token-type:environment-bootstrap', EARLY = 120_000

let key
// The key T3 Code keeps for this device. Where there is none yet it is made as T3 Code makes it, so both use the same one.
const keys = () => new Promise((ok, no) => { const o = indexedDB.open('t3code:cloud-auth', 1); o.onupgradeneeded = () => o.result.createObjectStore('keys'); o.onerror = () => no(o.error); o.onsuccess = () => ok(o.result) })
const kept = (db, how, f) => new Promise((ok, no) => { const t = db.transaction('keys', how), r = f(t.objectStore('keys')); t.onerror = () => no(t.error); t.oncomplete = () => ok(r.result) }), NAME = 'relay-dpop-proof-key'
const loadKey = () => key ??= (async () => {
  const db = await keys(), EC = { name: 'ECDSA', namedCurve: 'P-256' }
  try {
    const had = await kept(db, 'readonly', s => s.get(NAME)); if (had) return had
    const pair = await crypto.subtle.generateKey(EC, true, ['sign', 'verify']), { crv, kty, x, y } = await crypto.subtle.exportKey('jwk', pair.publicKey), privateKey = await crypto.subtle.importKey('jwk', await crypto.subtle.exportKey('jwk', pair.privateKey), EC, false, ['sign'])
    const made = { privateKey, publicJwk: { kty, crv, x, y }, thumbprint: await sha(JSON.stringify({ crv, kty, x, y })) }
    // Another window may have been first: the one that is stored counts.
    return await kept(db, 'readwrite', s => { s.add(made, NAME); return s.get(NAME) }).catch(() => kept(db, 'readonly', s => s.get(NAME)))
  } finally { db.close() }
})().catch(e => { key = undefined; throw e })
// What stands for this device's key in a request. A device that has none yet gets one, as T3 Code makes it.
export const thumb = async () => { const k = await loadKey(); return k.thumbprint ?? sha(JSON.stringify({ crv: k.publicJwk.crv, kty: k.publicJwk.kty, x: k.publicJwk.x, y: k.publicJwk.y })) }
// RFC 9449. A token is useless without a proof signed by this device's key.
export async function proof(method, url, token) {
  const k = await loadKey(), u = new URL(url), head = json({ typ: 'dpop+jwt', alg: 'ES256', jwk: k.publicJwk })
  const body = json({ htm: method, htu: u.origin + u.pathname, jti: crypto.randomUUID(), iat: Math.floor(Date.now() / 1000), ...(token ? { ath: await sha(token) } : {}) })
  return `${head}.${body}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.privateKey, utf8(head + '.' + body)))}`
}
// What went wrong on the way to a machine, as src/connect.blood wants to hear it: where it stopped, and the answer if there was one.
export const wrong = (step, why = {}, say) => Object.assign(Error(say ?? why.detail ?? `${step} ${why.status ?? why.kind ?? ''}`), { why: { step, ...why }, status: why.status })
export async function ask(step, url, o = {}, more = {}) {
  const { timeoutMs = 15000, ...opts } = o
  let r, text; try { r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), ...opts }); text = await r.text() } catch (e) { throw wrong(step, { ...more, kind: e.name === 'TimeoutError' ? 'timeout' : 'network', detail: String(e.message ?? e) }) }
  let body; try { body = JSON.parse(text) } catch { if (r.ok) throw wrong(step, { ...more, status: r.status, body: {} }) }
  if (!r.ok) throw wrong(step, { ...more, status: r.status, body: body ?? {} }, `${new URL(url).pathname} ${r.status} ${text.slice(0, 200)}`)
  return body
}
const post = (url, headers, form, more) => ask('host', url, { method: 'POST', headers, body: form && new URLSearchParams(form) }, more)
// Tailscale can lose the first connection after a wake. After two seconds without an answer a second request goes out, and the first good answer counts.
// Chrome holds the same request back behind the first one in its cache, so the second passes the cache by.
async function twice(url, timeoutMs, more) {
  const one = ask('host', url, { timeoutMs }, more), said = one.then(d => ({ d }), e => ({ e })); let wait
  const soon = await Promise.race([said, new Promise(r => { wait = setTimeout(r, 2000) })]); clearTimeout(wait)
  if (soon) { if (soon.e) throw soon.e; return soon.d }
  return Promise.any([one, ask('host', url, { timeoutMs: timeoutMs - 2000, cache: 'no-store' }, more)]).catch(e => { throw e.errors[0] })
}
// Every machine says who it is and which protocol it speaks. It has to be the one that was saved, and one this page understands.
export async function known(id, http, more, timeoutMs = 15000) {
  const targetUrl = new URL('/.well-known/t3/environment', http).href
  const d = await twice(targetUrl, timeoutMs, { ...more, url: targetUrl })
  if (id && d.environmentId !== id) throw wrong('other', { ...more, url: targetUrl, actual: d.environmentId, expected: id })
  if ((d.orchestrationProtocolVersion ?? 1) !== 2) throw wrong('version', { ...more, url: targetUrl, body: d })
  about.set(id ?? d.environmentId, d); return d
}
export const about = new Map(), bootstrapEnvs = new Map()
const trade = (http, token, type, extra, headers = {}, more) => post(new URL('/oauth/token', http), headers, { grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange', subject_token: token, subject_token_type: type, requested_token_type: ACCESS, ...extra }, more)

// The machine in use, asked over HTTP with the same sign-in. Other machines get sockets too, so main.js says which one it is.
let here
const seats = new Map()
export const sit = socket => { here = seats.get(socket) ?? seats.get(new URL(socket).href) }
const seat = (socket, how) => { seats.set(socket, how); return socket }
export const base = () => here?.http ?? ''
export async function request(path, body, method = 'POST', id = '', bytes = false) {
  const at = seatOf(id)
  if (!at) throw Error('This machine cannot be asked from here.', { cause: 0 })
  const r = await fetchAt(at, path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body || undefined, signal: AbortSignal.timeout(12000) })
  if (!r.ok) throw Error(r.status === 401 || r.status === 403 ? 'This device is not allowed to do that.' : `The machine answered ${r.status}.`, { cause: r.status })
  return bytes ? new Uint8Array(await r.arrayBuffer()) : r.text()
}
// The same, for what is not JSON: any body goes out and the whole answer comes back.
export const api = (path, o) => fetchAt(here, path, o)
// The same machine for a while, also when another one comes into use meanwhile.
// `id` is another one this device is connected to: where it is not, the caller hears so and never gets the machine in use instead.
export const pinned = (id = '') => { const at = seatOf(id); if (id && !at) throw Error('This machine cannot be asked from here.', { cause: 0 }); const go = (path, o) => fetchAt(at, path, o); go.http = (at?.http ?? window.bloodCodeServer ?? location.origin).replace(/\/+$/, ''); return go }
// Another machine this device has a connection to, by its id.
const homes = new Map(), seatOf = id => id ? seats.get(homes.get(id)) : here
export const apiAt = async (id, path, o) => { const at = seatOf(id); if (!at) throw Error('Connect to the read-aloud environment selected in Settings → Voice.'); return fetchAt(at, path, o) }
export const baseAt = id => seatOf(id)?.http ?? window.bloodCodeServer ?? location.origin
async function fetchAt(at, path, o = {}) {
  if (!at) return fetch(new URL(path, window.bloodCodeServer ?? location.origin), { credentials: 'include', ...o })
  const url = new URL(path, at.http).href, sign = at.cookie ? {} : at.bound ? { authorization: 'DPoP ' + at.token, dpop: await proof(o.method ?? 'GET', url, at.token) } : { authorization: 'Bearer ' + at.token }
  return fetch(url, { ...o, headers: { ...o.headers, ...sign, 'x-t3-orchestration-protocol': '2' } })
}
export async function bearerSocket(http, ws, token) {
  const { ticket } = await post(new URL('/api/auth/websocket-ticket', http), { authorization: 'Bearer ' + token }), w = new URL('/ws', ws)
  w.searchParams.set('orchestrationProtocol', '2'); w.searchParams.set('clientCapabilities', 'settingsSecretReferences'); w.searchParams.set('wsTicket', ticket); return seat(w.href, { http, token })
}
async function boundSocket(http, ws, token, more = { bound: true }) {
  const at = new URL('/api/auth/websocket-ticket', http).href, { ticket } = await post(at, { authorization: 'DPoP ' + token, dpop: await proof('POST', at, token) }, undefined, more), w = new URL('/ws', ws)
  const up = await proof('GET', `${w.protocol === 'wss:' ? 'https:' : 'http:'}//${w.host}${w.pathname}`, ticket)
  w.searchParams.set('orchestrationProtocol', '2'); w.searchParams.set('clientCapabilities', 'settingsSecretReferences'); w.searchParams.set('wsTicket', ticket); w.searchParams.set('dpop', up); return seat(w.href, { http, token, bound: true })
}
// The newest token for a machine, renewed with the machine itself when it is close to running out.
async function bound(id, http, theirs) {
  let t = [keep()[id], theirs].filter(x => x?.accessToken).sort((a, b) => b.expiresAtEpochMs - a.expiresAtEpochMs)[0]
  if (!t || t.expiresAtEpochMs < Date.now()) throw wrong('device', { kind: 'authentication', detail: 'The sign-in for this machine ran out.' })
  if (t.expiresAtEpochMs - Date.now() < EARLY) t = await renew(id, http, t.accessToken)
  return t.accessToken
}
// A machine of the account: T3 Connect gives a code for it, and the machine gives a token for the code. T3 Code's own token serves while it lasts.
const LENT = 'blood:relay', lent = () => { try { return JSON.parse(localStorage.getItem(LENT)) ?? {} } catch { return {} } }, minting = new Map()
export const lender = id => id?.startsWith('learned:') && id.includes('@') ? id.slice(id.indexOf('@') + 1) : id
const lentAs = (id, t) => { localStorage.setItem(LENT, JSON.stringify({ ...lent(), [id]: t })); return t }, OURS = { client_label: 'Blood Code (unofficial)' }, PATIENCE = 15_000
// T3 Connect gave no answer, or failed itself. A machine it cannot reach is the machine's trouble.
const outage = ({ why: w } = {}) => w?.step === 'relay' && (w.status === undefined ? w.kind === 'timeout' || w.kind === 'network' : w.body?._tag?.startsWith('Relay') ? /^Relay(InternalError|EnvironmentLinkUnavailableError)$/.test(w.body._tag) : w.status >= 500)
// It says that this sign-in or this machine's link counts no more.
const refusal = ({ why: w } = {}) => w?.step === 'relay' && (w.body?._tag?.startsWith('Relay') ? w.body._tag === 'RelayAuthInvalidError' || (w.body._tag === 'RelayEnvironmentConnectNotAuthorizedError' && w.body.reason === 'environment_link_not_found') : w.status === 401 || w.status === 403)
// While T3 Connect is out, the machine itself renews what it gave before, for a sign-in that is still live. Only over its tunnel: that is always HTTPS, and how the machine knows that it still belongs to the account.
async function relend(id, had, signIn) {
  try {
    const http = had.endpoint.httpBaseUrl, me = signIn(); if (!me || !http.startsWith('https://')) return
    if (!(await known(id, http)).capabilities?.connectSessionRenewal) return
    const account_token = await me.live(); if (!account_token) return
    const got = await trade(http, had.accessToken, ACCESS, { ...OURS, account_token }, { dpop: await proof('POST', new URL('/oauth/token', http).href) })
    // Refused, or renewed, on another way to it meanwhile.
    if (had.ours && lent()[id]?.accessToken !== had.accessToken) return
    return lentAs(id, { accessToken: got.access_token, expiresAtEpochMs: Date.now() + got.expires_in * 1000, endpoint: had.endpoint })
  } catch { }
}
// A code from T3 Connect, or a new token from the machine when T3 Connect gives no answer.
async function lentCode(id, theirs) {
  const { mint, signIn } = await import('./account.js'), code = mint(id), mine = lent()[id]
  const had = [mine && { ...mine, ours: true }, theirs].filter(x => x?.accessToken && x.endpoint?.httpBaseUrl).sort((a, b) => b.expiresAtEpochMs - a.expiresAtEpochMs)[0]
  if (!had) return { code: await code, signIn }
  const over = code.then(() => true, () => true); let again
  if (!await Promise.race([over, new Promise(ok => setTimeout(ok, PATIENCE))])) {
    again = relend(id, had, signIn); const token = await Promise.race([again, over.then(() => undefined)]); if (token) return { token }
  }
  try { return { code: await code, signIn } } catch (e) {
    if (refusal(e)) { const all = lent(); delete all[id]; localStorage.setItem(LENT, JSON.stringify(all)) }
    const token = outage(e) && await (again ?? relend(id, had, signIn)); if (token) return { token }; throw e
  }
}
function lend(id, theirs, direct, more) {
  const k = id + '\n' + (direct ?? ''); if (minting.has(k)) return minting.get(k)
  const p = (async () => {
    const { code: r, token, signIn } = await lentCode(id, theirs); if (token) return token
    const http = direct ?? r.endpoint.httpBaseUrl, me = (await known(id, http, { ...more, bound: true })).capabilities?.connectSessionRenewal && signIn()
    const got = await trade(http, r.credential, BOOT, { ...OURS, ...(me ? { account_session: me.id } : {}) }, { dpop: await proof('POST', new URL('/oauth/token', http).href) }, { ...more, bound: true })
    return lentAs(id, { accessToken: got.access_token, expiresAtEpochMs: Date.now() + got.expires_in * 1000, endpoint: r.endpoint })
  })().finally(() => minting.delete(k)); minting.set(k, p); return p
}
// Sign-ins whose tunnel gave no answer, or only its own error page. Direct addresses go on with them; T3 Connect is asked for a new one, which can name another tunnel.
const stuck = new Set()
async function borrowed(id, theirs, direct, more) {
  let t = [lent()[id], theirs].filter(x => x?.accessToken && x.expiresAtEpochMs > Date.now() + 30_000 && (direct || !(x.tunnelFailed || stuck.has(x.accessToken)))).sort((a, b) => b.expiresAtEpochMs - a.expiresAtEpochMs)[0]
  for (let fresh = !t; ; fresh = true) {
    if (fresh) t = await lend(id, theirs, direct?.http, more)
    const http = direct?.http ?? t.endpoint.httpBaseUrl, ws = direct?.ws ?? t.endpoint.wsBaseUrl
    try { if (!fresh) await known(id, http, more); return await boundSocket(http, ws, t.accessToken, { ...more, bound: true }) } catch (e) {
      if (!direct && e.why?.step === 'host' && !(e.why.status < 500)) stuck.add(t.accessToken)
      // An old token may have been taken back, and an old tunnel moved. A new code settles both.
      if (fresh || !(e.why?.status === 401 || (!direct && e.why?.step === 'host'))) throw e
      // It stays as one that ran out: while T3 Connect is out, the machine renews from it.
      if (e.why.status === 401 && lent()[id]?.accessToken === t.accessToken) lentAs(id, { ...t, expiresAtEpochMs: 0 })
    }
  }
}
async function renew(id, http, token) {
  const r = await trade(http, token, ACCESS, {}, { dpop: await proof('POST', new URL('/oauth/token', http).href) }), t = { accessToken: r.access_token, expiresAtEpochMs: Date.now() + r.expires_in * 1000 }
  localStorage.setItem(KEPT, JSON.stringify({ ...keep(), [id]: t })); return t
}

// Machines connected with a pairing link. T3 Code's sign-ins for this device stay T3 Code's.
const PAIRS = 'blood:pairs', native = () => window.webkit?.messageHandlers?.blood
export const pairs = () => { try { return JSON.parse(localStorage.getItem(PAIRS)) ?? [] } catch { return [] } }, keepPairs = list => localStorage.setItem(PAIRS, JSON.stringify(list))
// The list of machines T3 Code keeps on this device, or nothing outside its desktop app.
// `listed` fails when the list could not be read, which is not the same as having none. Whoever writes it back starts from that one; what only shows it takes the last that was read.
// The app also gives nothing while it cannot open its safe. So nothing where machines were before is a list that could not be read, also after a new start (`none`).
const HELD = 'blood:listed'; let lastList = 'null'
const heard = said => { lastList = said; if (JSON.parse(said)?.targets?.length) localStorage.setItem(HELD, '1'); else localStorage.removeItem(HELD) }
export const listed = async () => { const said = await bridge()?.getConnectionCatalog?.(); if (said?.trim()) { heard(said); return JSON.parse(said) } if (localStorage.getItem(HELD)) throw Object.assign(Error('Desktop secure storage is unavailable in this system context.'), { none: true }); return null }
// The same for a change of one machine: one that is only in Blood Code's own list does not need the app's.
export const listedFor = id => listed().catch(e => { if (e.none && pairs().some(p => p.id === id)) return null; throw e })
export const catalog = () => listed().catch(() => null), lastRead = () => listed().catch(() => JSON.parse(lastList)), keepCatalog = async c => { const said = JSON.stringify(c), ok = await bridge().setConnectionCatalog(said); if (ok !== false) heard(said); return ok }
const origin = u => { try { return new URL(u).origin } catch { return '' } }
// What an address is called in src/places.blood: T3 Code's own name for it.
export const routeId = t => t._tag === 'RelayConnectionTarget' ? 'relay' : t.connectionId, pairId = p => `bearer:${p.id}:${origin(p.http)}`
// The address each machine answered at last, and those that refused this device's sign-in (machine, line break, address).
export const used = new Map(), refused = new Set()
// Everything this device keeps to sign in to a machine.
export const forget = id => { for (const k of [KEPT, LENT]) { try { const v = JSON.parse(localStorage.getItem(k)); if (v?.[id]) { delete v[id]; localStorage.setItem(k, JSON.stringify(v)) } } catch { } } localStorage.setItem(OFF, JSON.stringify(off().filter(x => x !== id))); homes.delete(id); used.delete(id) }
export const unpair = id => localStorage.setItem(PAIRS, JSON.stringify(pairs().filter(p => p.id !== id)))
// A link, an address with its code, or both apart. The machine says who it is first, so a wrong address never costs the code.
// `want` is the machine the address has to lead to, `fresh` refuses another address of a machine that is saved, `instead` is the address it takes the place of.
export async function pair(link, { want, fresh, only, more = {}, instead } = {}) {
  const no = detail => wrong('pair', { detail }); let host, code
  if (typeof link === 'object') ({ host, code } = link)
  else {
    // T3 Code gives a bare code when it does not know an address others can reach.
    const [, where, only] = link.match(/^(?:((?:https?:\/\/)?[^\s/]+)\/?\s+)?([A-Z0-9]{8,24})$/) ?? []
    if (only && !where) throw no('Enter a backend URL.')
    if (only) { host = /^https?:/.test(where) ? where : 'http://' + where; code = only } else {
      let u; try { u = new URL(link); if (u.searchParams.get('pairingUrl')) u = new URL(u.searchParams.get('pairingUrl')) } catch { throw no('Pairing URL is invalid.') }
      const inner = u.hash.startsWith('#/') ? new URL(u.hash.slice(1), u.origin) : u
      code = new URLSearchParams(inner.hash.slice(1)).get('token') ?? inner.searchParams.get('token'); host = inner.searchParams.get('host') ?? u.origin; if (!code) throw no('Pairing URL is missing its token.')
    }
  }
  if (!/^[a-z][a-z\d+-]*:\/\//i.test(host)) host = 'https://' + host.replace(/^\/+/, '')
  try { host = new URL(host.replace(/^ws/i, 'http')).origin } catch { throw no('Backend URL is invalid.') } if (!/^https?:/.test(host)) throw no('Backend URL is invalid.')
  const env = await known(undefined, host), id = env.environmentId, who = { client_label: 'Blood Code (unofficial)' }, url = new URL('/oauth/token', host).href
  if (want && id !== want) throw no(`That address reaches ${env.label}, a different machine. Add it as its own environment instead.`)
  let c = await catalog(); const routes = c?.targets?.filter(t => t.environmentId === id) ?? [], at = [...routes.map(t => c.profiles?.find(p => p.connectionId === t.connectionId)?.httpBaseUrl), ...(routes.length ? [] : pairs().filter(p => p.id === id).map(p => p.http))]
  if (fresh && at.length && !at.some(u => origin(u) === host)) throw no(`That address claims to be ${routes[0]?.label ?? pairs().find(p => p.id === id).label}, which is already saved. Add it as a route from that environment's settings instead.`)
  // A session tied to this device's key renews itself. That needs a machine that can, and a device that has a key.
  const sign = env.capabilities?.accessTokenRenewal === true ? await proof('POST', url).catch(() => undefined) : undefined
  if (only && !sign) throw no('This device could not sign the pairing request.')
  const got = await trade(host, code, BOOT, who, sign && { dpop: sign }), until = Date.now() + got.expires_in * 1000, route = `bearer:${id}:${host}`
  if (sign) localStorage.setItem(KEPT, JSON.stringify({ ...keep(), [id]: { accessToken: got.access_token, expiresAtEpochMs: until } }))
  // A machine of T3 Code's list stays in that list, with the new address first; the order is settled in src/places.blood.
  c = routes.length ? await catalog() : null
  if (c?.targets?.some(t => t.environmentId === id)) {
    const base = { connectionId: route, environmentId: id, label: env.label }, not = list => (list ?? []).filter(x => x.connectionId !== route && x.connectionId !== instead), was = c.targets.findIndex(t => routeId(t) === (instead ?? route)), i = was < 0 ? c.targets.findIndex(t => t.environmentId === id) : was
    const before = c.targets.slice(0, i).filter(t => routeId(t) !== route && routeId(t) !== instead).length, rest = not(c.targets)
    c.targets = [...rest.slice(0, before), { _tag: 'BearerConnectionTarget', ...base }, ...rest.slice(before)]
    c.profiles = [...not(c.profiles), { _tag: 'BearerConnectionProfile', ...base, httpBaseUrl: host + '/', wsBaseUrl: host.replace(/^http/, 'ws') + '/', ...more }]
    c.credentials = [...not(c.credentials), { connectionId: route, credential: sign ? { _tag: 'DpopConnectionCredential', accessToken: got.access_token, expiresAtEpochMs: until } : { _tag: 'BearerConnectionCredential', token: got.access_token } }]
    c.disabledEnvironmentIds = (c.disabledEnvironmentIds ?? []).filter(x => x !== id); await keepCatalog(c)
  } else {
    const own = pairs(), p = { id, label: env.label, http: host, until, ...(sign ? { bound: true } : { token: got.access_token }) }, i = own.findIndex(p => p.id === id && origin(p.http) === host)
    if (i >= 0) own[i] = p; else { const j = own.findIndex(p => p.id === id); own.splice(j < 0 ? own.length : j, 0, p) }
    keepPairs(own.map(p => p.id === id ? { ...p, label: env.label } : p)); localStorage.setItem(OFF, JSON.stringify(off().filter(x => x !== id)))
  }
  refused.delete(id + '\n' + route); return { id, route }
}
// Several addresses of one machine are ways to one machine, in the order they are kept in.
const paired = () => [...new Set(pairs().map(p => p.id))].map(id => { const list = pairs().filter(p => p.id === id), p = list[0]; return { id, label: p.label, ours: true, about: new URL(p.http).host, socket: () => first(id, list.map(p => ({ id: pairId(p), go: () => pairSocket(p) })), '') } })
async function pairSocket(p) {
  const ws = p.http.replace(/^http/, 'ws'), check = () => known(p.id, p.http)
  if (!p.bound && p.until < Date.now()) throw wrong('host', { status: 401, body: { _tag: 'EnvironmentAuthInvalidError', reason: 'invalid_credential', credentialFailureReason: 'session_expired' } })
  const [to] = await Promise.all([p.bound ? bound(p.id, p.http).then(t => boundSocket(p.http, ws, t)) : bearerSocket(p.http, ws, p.token), check()]); return to
}

// The ways to one machine: the next one starts when the one before failed or has not answered for a second, and the first to answer wins.
// Addresses that failed only because the sign-in had not loaded yet. Another that gives no answer may still be running: once the sign-in is there they are tried again beside it.
const unsigned = new Set()
export const signedIn = () => { const all = [...unsigned]; unsigned.clear(); for (const f of all) f() }
const first = (id, list, none) => new Promise((ok, no) => {
  const ways = [...list]
  let done, n = 0, open = 0, last = wrong('device', { kind: 'authentication', detail: none }), wait
  const next = () => { clearTimeout(wait); const way = ways[n++]; if (!way) { if (!open) no(last); return } open++; wait = setTimeout(next, 1000); const key = id + '\n' + way.id
    way.go().then(v => { refused.delete(key); clearTimeout(wait); n = ways.length; if (!done) { done = true; used.set(id, way.id) } ok(v) }, e => { if (e.why?.status === 401 || (e.why?.kind === 'authentication' && ways.length > 1)) refused.add(key); open--; last = e; if (e.why?.kind === 'session') unsigned.add(() => { if (done || !open) return; ways.splice(n, 0, way); next() }); next() }) }
  next()
})
// `part` when one of the places they are read from gave no answer, `read` when the app's list did.
export async function machines() {
  const known = await theirs(), ids = new Set(known.map(m => m.id)), all = [...known, ...paired().filter(p => !ids.has(p.id))]
  for (const m of all) { m.off ??= off().includes(m.id); const open = m.socket; m.socket = async () => { const to = await open(); homes.set(m.id, to); return to } } all.part = !!known.part; all.read = !!known.read; return all
}
// Whether a machine that was here is gone: what it is read from was read, and does not name it. One that is only missing from a list that is not whole was not removed.
export const lost = (all, m) => !all.some(x => x.id === m.id) && (m.ours ? true : m.ways ? !!all.read : !(all.part || all.early || coming()))
// The T3 server that serves this page, signed in to with the browser's own session as T3 Code's page is: a cookie, so nothing is kept here.
let serving, unheard = false
// The app keeps this token and renews it before it ends, so it is asked for every time. One that was taken back is told to the app, which then gets another.
const localBearer = async http => {
  const b = bridge(); if (!b?.getLocalEnvironmentBearerToken) return null
  const token = await b.getLocalEnvironmentBearerToken().catch(() => null); if (!token) return null
  const s = await fetch(new URL('/api/auth/session', http), { headers: { authorization: 'Bearer ' + token }, credentials: 'omit', signal: AbortSignal.timeout(3000) }).then(r => r.ok ? r.json() : null).catch(() => null)
  return s?.authenticated === false ? await b.getLocalEnvironmentBearerToken(token).catch(() => null) ?? token : token
}
export const served = () => serving ??= (async () => {
  if (bridge() || native() || !/^https?:$/.test(location.protocol)) return
  try {
    unheard = false; const r = await fetch('/api/auth/session', { credentials: 'include' }), s = r.ok && r.headers.get('content-type')?.includes('json') && await r.json(); if (r.status >= 500) throw r; if (!s) return
    if (!s.authenticated) { unheard = true; if (!/^\/(pair|guest|approve-agent|connect-agent)\/?$/.test(location.pathname)) location.replace('/pair'); return }
    const d = await known(undefined, location.origin), to = new URL('/ws', location.origin.replace(/^http/, 'ws'))
    let freshAt = Date.now()
    to.searchParams.set('orchestrationProtocol', '2'); to.searchParams.set('clientCapabilities', 'settingsSecretReferences')
    return { id: d.environmentId, label: d.label, local: true, socket: async () => { if (!freshAt || Date.now() - freshAt >= 3000) await known(d.environmentId, location.origin); freshAt = 0; return seat(to.href, { http: location.origin, cookie: true }) } }
  } catch { unheard = true; serving = undefined }
})()
// The desktop app opens its window while this computer's server still starts, and gives a token for that server only once it is ready.
export const coming = () => { try { const b = bridge(); return !!b?.getLocalEnvironmentBootstraps && b.getLocalEnvironmentEnabled?.() !== false && !(b.getLocalEnvironmentBootstraps() ?? []).some(e => e.id === 'primary' && e.bootstrapToken) } catch { return false } }
const lastAbout = new Map(), WSL = 'blood:wsl'
// A server beside this computer's own can still start, or be missing because it could not: then the app names it without an address, or not at all.
async function missing(b, back) {
  const more = back.filter(e => e.id !== 'primary'); if (more.length) { localStorage.setItem(WSL, '1'); return more.some(e => !e.httpBaseUrl || !e.bootstrapToken) }
  if (!localStorage.getItem(WSL)) return false
  const w = await Promise.race([b.getWslState?.(), new Promise(ok => setTimeout(ok, 4000, { enabled: true }))]).catch(() => ({ enabled: true })); if (w?.enabled && !w.wslOnly) return true
  localStorage.removeItem(WSL); return false
}
async function theirs() {
  const out = [], b = bridge(), own = await served(); if (own) return [own]; if (unheard) out.part = true; if (!b) return out.part || native() || pairs().length || !(await fetch('/lab-socket', { method: 'HEAD' }).catch(() => ({}))).ok ? out : [{ id: 'lab', label: 'Lab', socket: async () => (await fetch('/lab-socket')).text() }]
  let back = []; try { back = b.getLocalEnvironmentBootstraps?.() ?? []; if (await missing(b, back)) out.part = true } catch { out.part = true }
  const bootEntries = back.filter(e => e.httpBaseUrl && e.bootstrapToken)
  const probed = await Promise.all(bootEntries.map(async e => {
    const was = lastAbout.get(e.id); about.delete(e.id); bootstrapEnvs.delete(e.id)
    const desc = await known(undefined, e.httpBaseUrl, undefined, 4000).catch(() => null)
    // One that gives no answer now is still the one it was.
    if (!desc) out.part = true; return desc ?? was ? { e, desc: desc ?? was, at: desc ? Date.now() : 0 } : null
  }))
  for (const hit of probed) {
    if (!hit) continue
    const { e, desc } = hit
    let freshAt = hit.at
    about.set(e.id, desc); bootstrapEnvs.set(e.id, desc.environmentId); lastAbout.set(e.id, desc)
    const envId = desc.environmentId
    out.push({ id: envId, backendId: e.id, distro: e.runningDistro, label: e.label ?? desc.label ?? 'This device', local: true, primary: e.id === 'primary', socket: async () => {
      if (!freshAt || Date.now() - freshAt >= 3000 || about.get(e.id)?.environmentId !== envId) {
        about.delete(e.id); bootstrapEnvs.delete(e.id)
        const live = await known(envId, e.httpBaseUrl)
        about.set(e.id, live); bootstrapEnvs.set(e.id, live.environmentId)
      }
      freshAt = 0
      const tok = (e.id === 'primary' && await localBearer(e.httpBaseUrl)) || (await trade(e.httpBaseUrl, e.bootstrapToken, BOOT, { client_label: 'Blood Code (unofficial)' })).access_token
      return bearerSocket(e.httpBaseUrl, e.wsBaseUrl, tok)
    } })
  }
  const c = await listed().then(c => { out.read = true; return c }, () => { out.part = true; return JSON.parse(lastList) }); if (!c) return out
  const seen = new Map()
  for (const t of c.targets ?? []) {
    if (!seen.has(t.environmentId)) { seen.set(t.environmentId, { id: t.environmentId, label: t.label, ways: [], off: !!c.disabledEnvironmentIds?.includes(t.environmentId) }); out.push(seen.get(t.environmentId)) }
    const m = seen.get(t.environmentId), p = c.profiles?.find(p => p.connectionId === t.connectionId), cred = c.credentials?.find(x => x.connectionId === lender(t.connectionId))?.credential, relay = c.remoteDpopTokens?.find(x => x.environmentId === t.environmentId)
    if (t._tag === 'BearerConnectionTarget' && p) {
      // A token paired over https never goes out in the clear, not even to an address the machine told of itself.
      if (/^http:/.test(p.httpBaseUrl) && lender(t.connectionId) !== t.connectionId && /^https:/.test(c.profiles.find(p => p.connectionId === lender(t.connectionId))?.httpBaseUrl)) continue
      m.ways.push({ id: t.connectionId, go: async () => { const more = { via: 'direct' }, http = p.httpBaseUrl; if (p.authorization === 't3-connect') return borrowed(t.environmentId, relay, { http, ws: p.wsBaseUrl }, more); await known(t.environmentId, http, more); return cred?._tag === 'BearerConnectionCredential' ? bearerSocket(http, p.wsBaseUrl, cred.token) : boundSocket(http, p.wsBaseUrl, await bound(t.environmentId, http, cred), { ...more, bound: true }) } })
    } else if (t._tag === 'SshConnectionTarget') m.ways.push({ id: t.connectionId, go: async () => (await import('./ssh.js')).sshSocket(t, p, cred) })
    else if (t._tag === 'RelayConnectionTarget') { m.relay = true; m.ways.push({ id: 'relay', go: () => borrowed(t.environmentId, relay, undefined, { via: 'relay' }) }) }
  }
  for (const m of seen.values()) m.socket = () => first(m.id, m.ways, 'Blood Code cannot sign in to ' + m.label + ' yet.')
  return out
}

// T3 Code's address is #/<machine>/<thread>, so what was open there says where to start here.
// A thread of a linked machine is at #/linked/<machine>/<its machine>/<thread>.
const decSeg = s => { try { return decodeURIComponent(s ?? '') } catch { return s ?? '' } }
export const place = () => { const at = hash(), [, machine, thread] = at.match(/^#\/(?:threads\/)?([^/?]+)(?:\/([^/?]+))?/) ?? []; const far = at.match(/^#\/linked\/([^/?]+)\/([^/?]+\/[^/?]+)/); return far ? { machine: decSeg(far[1]), thread: '', far: far[2] } : { machine: decSeg(machine), thread: decSeg(thread) } }

// The app keeps a server and a tunnel for a machine over SSH. They end with its address and when it is switched off.
export const endSsh = async (profiles, cut) => { const ids = new Set(cut.map(t => t.connectionId).filter(Boolean)); for (const p of profiles ?? []) if (ids.has(p.connectionId) && p.target) await window.desktopBridge?.disconnectSshEnvironment?.(p.target)?.catch(() => {}) }

// Switching a machine off keeps it saved but leaves it alone. T3 Code's own list says so for its machines, a list of ours for the rest.
const OFF = 'blood:off', off = () => { try { return JSON.parse(localStorage.getItem(OFF)) ?? [] } catch { return [] } }
export async function enable(id, on) {
  const c = await listedFor(id)
  if (c?.targets?.some(t => t.environmentId === id)) { c.disabledEnvironmentIds = [...(c.disabledEnvironmentIds ?? []).filter(x => x !== id), ...(on ? [] : [id])]; await keepCatalog(c); if (!on) await endSsh(c.profiles, c.targets.filter(t => t.environmentId === id)) }
  else localStorage.setItem(OFF, JSON.stringify([...off().filter(x => x !== id), ...(on ? [] : [id])]))
}
