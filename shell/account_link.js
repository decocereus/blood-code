// T3 Connect on a machine's side: whether it is linked, linking it, and the machines of the account this device opens.
// Which steps are due, and the words, are decided in src/link*.blood.
import { pinned } from './link.js'
import { account, place, relay, skip } from './account.js'
const tell = (name, id, v) => setTimeout(() => window.bloodCode.event(name, id, typeof v === 'string' ? v : JSON.stringify(v)))
// A refusal of the machine reads "<what failed>: <what it said>".
const asker = go => async (what, path, body, method = 'POST') => {
  let r; try { r = await go(path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body), signal: AbortSignal.timeout(60000) }) } catch { throw { said: what + '.' } }
  const v = await r.json().catch(() => undefined); if (!r.ok) throw { said: v?.message ? `${what}: ${v.message}` : what + '.', trace: v?.traceId }; return v
}
const ours = async (what, method, path, body) => { try { return await relay(method, path, body) } catch (e) { throw { what, why: e.why ?? { detail: e.message } } } }
// The machine proves who it is for a challenge of T3 Connect, and gets what lets T3 Connect reach it. All of it goes to the one machine it began with.
async function link(id, managed, go) {
  const machine = asker(go), flags = { notificationsEnabled: true, liveActivitiesEnabled: true, managedTunnelsEnabled: managed }, providerKind = managed ? 'cloudflare_tunnel' : 'manual', http = new URL(go.http), port = +(http.port || (http.protocol === 'https:' ? 443 : 80))
  const { challenge } = await ours(place.url + '/v1/client/environment-link-challenges failed', 'POST', '/v1/client/environment-link-challenges', flags)
  const proof = await machine('Could not obtain environment link proof', '/api/connect/link-proof', { challenge, relayIssuer: place.url, endpoint: { httpBaseUrl: go.http, wsBaseUrl: go.http.replace(/^http/, 'ws'), providerKind }, origin: { localHttpHost: '127.0.0.1', localHttpPort: port } })
  const got = await ours(place.url + '/v1/client/environment-links failed', 'POST', '/v1/client/environment-links', { proof, ...flags })
  if (got.environmentId !== id) throw { said: 'Relay returned credentials for a different environment.' }
  if (got.endpoint?.providerKind !== providerKind) throw { said: 'Relay returned credentials for a different endpoint provider.' }
  await machine('Could not configure environment relay access', '/api/connect/relay-config', { relayUrl: place.url, relayIssuer: got.relayIssuer, cloudUserId: got.cloudUserId, environmentCredential: got.environmentCredential, cloudMintPublicKey: got.cloudMintPublicKey, endpointRuntime: got.endpointRuntime })
}
let at
export const acts = {
  // What the machine in use says of its link, and what this sign-in may do there.
  linkRead: async id => {
    const machine = asker(pinned())
    try { const [state, who, self] = await Promise.all([machine('Could not read environment cloud link state', '/api/connect/link-state', undefined, 'GET'), machine('Could not read this session', '/api/auth/session', undefined, 'GET'), machine('Could not reach the environment', '/.well-known/t3/environment', undefined, 'GET')]); tell('link-state', id, { id: self.environmentId, state, can: who.permissions ?? who.scopes ?? [] }) } catch (e) { tell('link-state-no', id, e.said ?? 'Could not read environment cloud link state.') }
  },
  // The machine a change is for is held from the moment it is asked, through questions and an install.
  linkHold: () => { at = pinned() },
  linkDo: async v => {
    const { id, env, how, managed, publish, hold } = JSON.parse(v), go = at ?? pinned(), machine = asker(go); at = undefined; let there = false
    try {
      if (how === 'unlink') { await machine('Could not unlink the environment from cloud', '/api/connect/unlink'); there = true; if (account()) await ours('Disconnected locally, but T3 Connect did not confirm it removed this environment', 'DELETE', '/v1/client/environment-links/' + encodeURIComponent(id)) }
      else { if (how === 'link') await link(id, managed, go); await machine('Could not update environment cloud preferences', '/api/connect/preferences', { publishAgentActivity: publish, ...(hold === undefined ? {} : { holdWebhooksWhileOffline: hold }) }) }
      tell('link-done', env, how)
    } catch (e) { tell('link-no', env, { said: e.said ?? '', what: e.what ?? '', why: e.why, trace: e.trace ?? e.why?.body?.traceId ?? '', kept: there }) }
  },
  linkCheck: async id => { try { await asker(pinned())('Could not check T3 Connect', '/api/connect/reachability') } catch { } acts.linkRead(id) },
  // T3 Code keeps the machines of this device; one more is written the way it writes them.
  linkAdd: async v => {
    const { id, label } = JSON.parse(v), b = window.desktopBridge
    try { const c = JSON.parse(await b.getConnectionCatalog() ?? 'null'); if (!(await b.setConnectionCatalog(JSON.stringify(added(c, id, label))))) throw Error('This device could not save the environment.'); await again?.(); tell('link-added', id, label) } catch (e) { tell('link-added-no', id, e.message ?? 'Could not connect the T3 Connect environment.') }
  },
  // Who does not want to be shown the way in again.
  linkSkip: id => skip(id),
}
/** The catalog with a way to `id` through T3 Connect. Ways it has already stay first, and the machine keeps its place. */
export function added(c, id, label) {
  c ??= { schemaVersion: 1, targets: [], profiles: [], credentials: [], remoteDpopTokens: [], disabledEnvironmentIds: [], pinnedEnvironmentIds: [] }
  const mine = c.targets.filter(t => t.environmentId === id), one = { _tag: 'RelayConnectionTarget', environmentId: id, label: mine[0]?.label ?? label }, last = c.targets.findLastIndex(t => t.environmentId === id)
  const targets = mine.some(t => t._tag === one._tag) ? c.targets : last < 0 ? [...c.targets, one] : c.targets.toSpliced(last + 1, 0, one)
  return { ...c, targets, ...(c.removedEnvironmentIds ? { removedEnvironmentIds: c.removedEnvironmentIds.filter(x => x !== id) } : {}) }
}
let again
export const listen = f => { again = f }
