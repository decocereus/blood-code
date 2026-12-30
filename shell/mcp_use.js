// What "Use in another app" needs from the browser and over HTTP. What to ask, and what is done with it, is in src/mcp_use.blood.
import { extra } from './main.js'; import { pinned } from './link.js'
// `at` is another machine by its id, empty for the one in use.
const app = window.bloodCode, json = async r => { if (!r.ok) throw Error(`${r.status}`); return r.json() }, post = body => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
const asks = {
  reach: q => pinned(q.at)('/api/connect/reachability', post({})).then(json),
  // Makes a code that works once, for this level and nothing else.
  mint: q => pinned(q.at)('/api/auth/pairing-token', post({ label: 'App sign-in', access: q.level })).then(json),
  // The app opens only once the copy is there, so it never gets an older one.
  hand: async q => { if (q.copy) await navigator.clipboard.writeText(q.copy); if (!q.own) extra['talk-open'](q.link); else if (window.desktopBridge?.openExternal) { if (!await Promise.resolve(window.desktopBridge.openExternal(q.own)).catch(() => false)) extra['talk-open'](q.link) } else location.assign(q.own); if (!q.copy) throw 0; return {} },
}
extra.mcpUse = raw => { const q = JSON.parse(raw); (async () => asks[q.what](q))().then(v => app.event('use-said', `${q.what}\t${q.id}`, JSON.stringify(v)), e => { if (e !== 0) app.event('use-no', `${q.what}\t${q.id}`, String(e?.message ?? e)) }) }
