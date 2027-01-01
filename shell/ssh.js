// Machines reached over SSH. The desktop app makes the tunnel and speaks through it; here are its calls in T3 Code's order, and T3 Code's own list of machines, where such a machine is kept.
import { extra } from './main.js'; import { bearerSocket, catalog, keepCatalog, known, listed, wrong } from './link.js'
const app = window.bloodCode, bridge = window.desktopBridge, SCOPES = 'orchestration:read orchestration:operate settings:write providers:manage environment:maintain preview:operate diagnostics:read terminal:read terminal:operate source-control:write filesystem:read filesystem:write relay:read access:read access:write relay:write'.split(' ')
export const canSsh = ['ensureSshEnvironment', 'fetchSshEnvironmentDescriptor', 'bootstrapSshBearerSession', 'fetchSshSessionState'].every(n => typeof bridge?.[n] === 'function')
const words = e => String(e?.message ?? e ?? '').replace(/^Error invoking remote method '[^']*':\s*/, '').replace(/^\w*Error:\s*/, '').trim() || 'Failed to connect SSH host.'
const key = t => JSON.stringify([t.alias, t.hostname, t.username, t.port]), other = d => Error(`That host reaches ${d.label}, a different machine. Add it as its own environment instead.`)
const ready = async (target, options) => { const r = await bridge.ensureSshEnvironment(target, options); if (r?.type === 'ssh-password-prompt-cancelled') throw Object.assign(Error(r.message), { stopped: true }); return r }

// A new sign-in on the machine, through the tunnel.
async function sign(boot, want) {
  if (!boot.pairingToken) throw Error('The SSH environment did not issue a pairing credential.')
  const d = await bridge.fetchSshEnvironmentDescriptor(boot.httpBaseUrl); if (want && d.environmentId !== want) throw other(d)
  try { return { d, token: (await bridge.bootstrapSshBearerSession(boot.httpBaseUrl, boot.pairingToken)).access_token } } catch (e) {
    const own = (await bridge.getUpdateState?.().catch(() => null))?.currentVersion; if (!own || d.serverVersion === own || !words(e).includes('[ssh_http:500]')) throw e
    throw Error(`${d.label} runs T3 Code ${d.serverVersion}, but this desktop is ${own}, and that server could not accept its pairing. Restart the T3 server on ${d.label} so it runs ${own}, then retry.`)
  }
}
// The tunnel to a saved machine. Its last sign-in serves again while it holds every usual right, so the machine does not collect one for each time.
export async function sshSocket(t, p, cred) {
  try {
    if (!canSsh) throw Error('SSH environments are only available in the desktop app.')
    if (!p?.target) throw Error(`Connection profile ${t.connectionId} is not an SSH connection.`)
    let token = cred?._tag === 'BearerConnectionCredential' ? cred.token : undefined, boot
    if (token) {
      boot = await ready(p.target, { issuePairingToken: false })
      const d = await bridge.fetchSshEnvironmentDescriptor(boot.httpBaseUrl); if (d.environmentId !== t.environmentId) throw other(d)
      const s = await bridge.fetchSshSessionState(boot.httpBaseUrl, token), has = s.permissions ?? s.scopes ?? []; if (!s.authenticated || !SCOPES.every(x => has.includes(x))) token = undefined
    }
    if (!token) { boot = await ready(p.target, { issuePairingToken: true }); token = (await sign(boot, t.environmentId)).token }
    if (token !== cred?.token || key(boot.target) !== key(p.target)) {
      const c = await catalog(); if (c?.targets?.some(x => x.connectionId === t.connectionId)) {
        c.profiles = c.profiles.map(x => x.connectionId === t.connectionId ? { ...x, target: boot.target } : x); c.credentials = [...c.credentials.filter(x => x.connectionId !== t.connectionId), { connectionId: t.connectionId, credential: { _tag: 'BearerConnectionCredential', token } }]; await keepCatalog(c)
      }
    }
    await known(t.environmentId, boot.httpBaseUrl); return await bearerSocket(boot.httpBaseUrl, boot.wsBaseUrl, token)
  } catch (e) { throw e.why ? e : wrong('ssh', { detail: `Could not prepare the SSH environment: ${words(e)}` }) }
}
// Adds a machine, or a way to `want`. The app keeps the tunnel open for us until the list that names it is saved.
async function add(target, want) {
  const boot = await ready(target, { issuePairingToken: true, claimTunnel: true }), claim = boot.tunnelClaim; let kept = false
  try {
    const { d, token } = await sign(boot, want), id = d.environmentId, c = await listed().catch(e => { if (!e.none) throw e }) ?? { schemaVersion: 1, targets: [], profiles: [], credentials: [], remoteDpopTokens: [] }, mine = (c.targets ??= []).filter(t => t.environmentId === id)
    const connectionId = `ssh:${id}:${key(boot.target)}`, label = d.label || boot.target.alias, base = { connectionId, environmentId: id, label }, not = l => (l ?? []).filter(x => x.connectionId !== connectionId)
    if (!want && mine.length && !mine.some(t => t.connectionId === connectionId)) throw Error(`That address claims to be ${mine[0].label}, which is already saved. Add it as a route from that environment's settings instead.`)
    const i = c.targets.findIndex(t => t.environmentId === id), n = i < 0 ? c.targets.length : c.targets.slice(0, i).length, rest = not(c.targets)
    c.targets = [...rest.slice(0, n), { _tag: 'SshConnectionTarget', ...base }, ...rest.slice(n)]; c.profiles = [...not(c.profiles), { _tag: 'SshConnectionProfile', ...base, target: boot.target }]; c.credentials = [...not(c.credentials), { connectionId, credential: { _tag: 'BearerConnectionCredential', token } }]
    c.disabledEnvironmentIds = (c.disabledEnvironmentIds ?? []).filter(x => x !== id); if (c.removedEnvironmentIds) c.removedEnvironmentIds = c.removedEnvironmentIds.filter(x => x !== id)
    kept = await bridge.setConnectionCatalog(JSON.stringify(c), claim) !== false; if (!kept) throw Error('The connection could not be saved.'); return { id, route: connectionId, alias: boot.target.alias }
  } finally { if (!kept && claim) bridge.releaseSshTunnelClaim?.(claim)?.catch?.(() => { }) }
}
const join = async v => {
  const { n, target, want } = JSON.parse(v)
  try { const got = await add(target, want); await extra.repick?.(); await extra.places?.(); app.event('ssh-added', got.id, JSON.stringify({ n, route: got.route, alias: target.alias })) } catch (e) { app.event('ssh-unadded', String(n), e.stopped ? '' : words(e)) }
}
// Where the field is, for the list under it.
const field = () => document.querySelector('[data-r=layer] [data-set="ssh:host"]'), spot = (how = '') => { const r = field()?.closest('[data-slot=input-control]')?.getBoundingClientRect(); if (r) app.event('ssh-open', how, [r.left, r.bottom, r.width].map(Math.round).join(' ')) }
if (canSsh) Object.assign(extra, {
  'ssh-find': () => bridge.discoverSshHosts?.().then(l => app.event('ssh-hosts', '', JSON.stringify(l)), () => app.event('ssh-hostless')),
  'ssh-join': join,
  'ssh-spot': () => requestAnimationFrame(() => spot('spot')),
  // A host of the list: the app reads the rest of its settings first.
  'ssh-pick': async v => { const { n, alias, port, want } = JSON.parse(v); try { const t = await bridge.resolveSshHost(alias), target = { ...t, port: port ?? t.port }; app.event('ssh-filled', String(n), JSON.stringify(target)); await join(JSON.stringify({ n, target, want })) } catch (e) { app.event('ssh-unadded', String(n), words(e)) } },
})
if (canSsh) {
  app.event('ssh-can')
  const list = () => document.querySelector('[data-ssh-list]'), own = e => e.target.dataset?.set === 'ssh:host'
  addEventListener('click', e => { if (own(e)) spot() }); addEventListener('focusout', e => { if (own(e)) app.event('ssh-shut') }); addEventListener('resize', () => { if (list()) spot('spot') })
  // Choosing in the list leaves the cursor in the field.
  addEventListener('mousedown', e => { if (e.target.closest?.('[data-ssh-list]')) e.preventDefault() })
  addEventListener('keydown', e => {
    if (!own(e) || e.isComposing || e.keyCode === 229) return; const box = list(), stop = () => { e.preventDefault(); e.stopImmediatePropagation() }, way = { ArrowDown: 'down', ArrowUp: 'up' }[e.key]
    if (way) { stop(); if (!box) spot(); return app.event('ssh-move', way) }
    if (!box) return
    if (e.key === 'Escape') { stop(); return app.event('ssh-shut') }
    const pick = e.key === 'Enter' ? box.querySelector('[data-highlighted]') : (e.metaKey || e.ctrlKey) && /^[1-9]$/.test(e.key) ? box.querySelectorAll('[data-act=ssh-pick]')[e.key - 1] : null
    if (pick) { stop(); app.event('ssh-pick', pick.dataset.id) }
  }, true)
}
