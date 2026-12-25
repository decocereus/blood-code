// T3 Connect on a machine's side: whether it is linked, linking it, and the machines of the account this device opens.
// Which steps are due, and the words, are decided in src/link*.blood.
import { pinned } from './link.js'
import { account, place, relay, skip } from './account.js'
const tell = (name, id, v) => setTimeout(() => window.bloodCode.event(name, id, typeof v === 'string' ? v : JSON.stringify(v)))
// A refusal of the machine reads "<what failed>: <what it said>".
const asker = go => async (what, path, body, method = 'POST', ms = 60000) => {
  let r; try { r = await go(path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body), signal: AbortSignal.timeout(ms) }) } catch { throw { said: what + '.', lost: true } }
  const v = await r.json().catch(() => undefined); if (!r.ok) throw { said: v?.message ? `${what}: ${v.message}` : what + '.', trace: v?.traceId, lost: !v?.message }; return v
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
// What a machine says of its link. With `who` also the id it gives itself and what this sign-in may do there.
async function look(go, who) {
  const machine = asker(go), [state, may, self] = await Promise.all([machine('Could not read environment cloud link state', '/api/connect/link-state', undefined, 'GET'), who && machine('Could not read this session', '/api/auth/session', undefined, 'GET'), who && machine('Could not reach the environment', '/.well-known/t3/environment', undefined, 'GET')])
  return who ? { id: self.environmentId, state, can: may.permissions ?? may.scopes ?? [] } : { state }
}
// Makes the link what is wanted. `through` when this device is connected by the very tunnel that goes away: it closes before the machine can answer, so only an answer counts as a refusal.
async function change({ id, how, managed, publish, hold, through }, go) {
  const machine = asker(go); let kept = false
  try {
    if (how === 'unlink') {
      const gone = through && account()
      try { await machine('Could not unlink the environment from cloud', '/api/connect/unlink', undefined, 'POST', gone ? 15000 : 60000) } catch (e) { if (!gone || !e.lost) throw e }
      kept = true; if (account()) await ours('Disconnected locally, but T3 Connect did not confirm it removed this environment', 'DELETE', '/v1/client/environment-links/' + encodeURIComponent(id))
    } else { if (how === 'link') await link(id, managed, go); await machine('Could not update environment cloud preferences', '/api/connect/preferences', { publishAgentActivity: publish, ...(hold === undefined ? {} : { holdWebhooksWhileOffline: hold }) }) }
  } catch (e) { throw { said: e.said ?? '', what: e.what ?? '', why: e.why, trace: e.trace ?? e.why?.body?.traceId ?? '', kept } }
}
let at
const held = new Map()
document.addEventListener('visibilitychange', () => { if (!document.hidden) tell('sets-shown', '', '') })
export const acts = {
  // What the machine in use says of its link, and what this sign-in may do there.
  linkRead: async id => { try { tell('link-state', id, await look(pinned(), true)) } catch (e) { tell('link-state-no', id, e.said ?? 'Could not read environment cloud link state.') } },
  // The machine a change is for is held from the moment it is asked, through questions and an install.
  linkHold: () => { at = pinned() },
  linkDo: async v => {
    const job = JSON.parse(v), go = at ?? pinned(); at = undefined
    try { await change(job, go); tell('link-done', job.env, job.how) } catch (e) { tell('link-no', job.env, e) }
  },
  // The same for any machine, for the switches of all of them (src/access_save.blood). `key` names the change; one that ends with a tab only reads.
  setsRead: async v => {
    const [id, key] = JSON.parse(v), job = !key.endsWith('\t')
    try { const go = pinned(id), got = await look(go, job || !id); if (job) held.set(key, go); tell('sets-state', key, got) } catch (e) { tell('sets-state-no', key, e.said ?? 'Could not read environment cloud link state.') }
  },
  setsDo: async v => {
    const { key, ...job } = JSON.parse(v), go = held.get(key); held.delete(key); let no
    try { if (!go) throw { said: '' }; await change(job, go) } catch (e) { no = e }
    // Half of it may be done, so the machine is asked again either way. One whose tunnel went cannot answer.
    const now = job.through || !go ? undefined : await look(go, true).catch(() => undefined)
    tell(no ? 'sets-no' : 'sets-done', key, { ...no, now })
  },
  setsDrop: key => { held.delete(key) },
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
