// Ports of other machines on this computer, through the desktop app, and `localhost` links that mean another machine. What a link means is decided in src/ports.blood.
// Every call is made only when the installed app has it. In a plain browser a machine's port is reached at the machine's own address, when that is a private one.
import { extra } from './main.js'; import { baseAt } from './link.js'
const app = window.bloodCode, bridge = window.desktopBridge?.preview, words = e => String(e?.message ?? e ?? '')
const can = ['forwardPort', 'stopPortForward', 'listPortForwards', 'sharesLoopback', 'onPortForwards'].every(n => typeof bridge?.[n] === 'function')
const local = u => { try { const { protocol: p, hostname: h, origin } = new URL(u); return /^https?:$/.test(p) && origin !== location.origin && (/^(?:.*\.)?localhost$|^127\.|^0\.0\.0\.0$/.test(h) || h === '[::1]' || h === '[::]') } catch { return false } }
const near = h => /^(?:localhost|127\.[\d.]+|\[::1\])$/.test(h)
const lan = h => near(h) || /\.(?:local|localhost|ts\.net)$|(?:^|\.)home\.arpa$/.test(h) || !/[.:]/.test(h) || /^(?:10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(h) || /^\[(?:f[cd]|fe[89ab])/.test(h)

// Links about a thread come through these. The ones to `localhost` are looked at first.
const open = extra['panel-url']
for (const k of ['panel-url', 'workOpen', 'talk-open']) { const was = extra[k]; extra[k] = u => local(u) ? app.event('ports-out', '', u) : was?.(u) }
addEventListener('click', e => { const a = e.target.closest?.('.chat-markdown a[href],[data-chat] a[target=_blank]'); if (!a || e.defaultPrevented || e.button || !local(a.href)) return; e.preventDefault(); app.event('ports-out', '', a.href) })
// A server in the list opens in the browser of this computer with ⌘, Ctrl or the middle button.
const row = e => e.target.closest?.('[data-act=talk-host-open]')
for (const k of ['click', 'auxclick']) addEventListener(k, e => { const r = row(e); if (!r || !(k === 'auxclick' ? e.button === 1 : e.metaKey || e.ctrlKey)) return; e.preventDefault(); e.stopImmediatePropagation(); app.event('ports-out', '', r.dataset.id) }, true)
addEventListener('mousedown', e => { if (e.button === 1 && row(e)) e.preventDefault() })

Object.assign(extra, {
  'ports-open': u => open(u),
  'ports-web': v => { const [env, url, port] = JSON.parse(v), h = new URL(baseAt(env)).hostname; if (!lan(h)) return app.event('ports-lost', '', String(port)); const u = new URL(url); if (!near(h) || !near(u.hostname)) u.hostname = near(h) ? 'localhost' : h; open(u.href) },
})
if (can) {
  // A machine is asked about again each time it connects, and until it answers.
  const asked = new Map()
  const ask = async (env, me) => { for (let wait = 1000; asked.get(env) === me; wait = Math.min(wait * 2, 30000)) { try { const same = await bridge.sharesLoopback(env); if (asked.get(env) === me) app.event('ports-said', env, same ? 'here' : 'away'); return } catch { await new Promise(ok => setTimeout(ok, wait)) } } }
  Object.assign(extra, {
    'ports-near': v => { const now = JSON.parse(v); for (const env of [...asked.keys()]) if (!now.includes(env)) { asked.delete(env); app.event('ports-gone', env) } for (const env of now) if (!asked.has(env)) { const me = {}; asked.set(env, me); ask(env, me) } },
    'ports-do': async v => {
      const d = JSON.parse(v)
      try {
        const f = d.do === 'stop' ? await bridge.stopPortForward(d.env, d.port) : await bridge.forwardPort(d.env, d.port)
        app.event('ports-done', d.why, JSON.stringify(f ?? {}))
        if (d.why === 'open') { const u = new URL(d.url); u.hostname = 'localhost'; u.port = f.localPort; open(u.href) }
      } catch (e) { app.event('ports-wrong', d.why + ' ' + d.port, words(e)) }
    },
  })
  const list = l => app.event('ports-list', '', JSON.stringify(l))
  let heard = false; app.event('ports-on'); bridge.onPortForwards(l => { heard = true; list(l) }); bridge.listPortForwards().then(l => { if (!heard) list(l) }, () => { })
}
