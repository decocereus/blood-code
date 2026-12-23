// Which page the address asks for in place of the app: /pair for a machine, /guest for a shared thread. src/front.blood draws it.
// T3 Code writes the page as a path in a browser and after "#/" in the desktop app; both are read.
const PAGES = ['pair', 'guest'], hash = location.hash.match(/^#\/([a-z-]+)(?=[?#&]|$)(.*)$/), path = location.pathname.split('/').filter(Boolean).pop()
const inHash = PAGES.includes(hash?.[1])
export const front = { name: PAGES.includes(path) ? path : inHash ? hash[1] : '' }
const url = inHash ? new URL(hash[2] || '/', location.origin) : new URL(location.href), secret = () => new URLSearchParams(url.hash.slice(1)).get('token')?.trim() || url.searchParams.get('token')?.trim() || ''
const home = () => location.assign(new URL('./', location.href).href.replace(/\/(pair|guest)\/?$/, '/')), say = (...a) => window.hemo.event(...a)
let token = '', guest

// A link that names its machine is only sent there after the reader agreed. Without one it is for the machine that serves this page.
async function pairing() {
  const host = url.searchParams.get('host')?.trim() ?? '', label = url.searchParams.get('label')?.trim() ?? ''; token = secret()
  if (host || !token && url.searchParams.has('label')) {
    let origin = ''; try { origin = new URL(/^[a-z][a-z\d+-]*:\/\//i.test(host) ? host.replace(/^ws/i, 'http') : 'https://' + host.replace(/^\/+/, '')).origin } catch { }
    const ok = host && token && /^https?:/.test(origin)
    return { hosted: 'true', host, origin: ok ? origin : '', label, step: ok ? 'confirm' : 'error', wrong: ok ? '' : host && token ? 'This pairing link has an invalid backend host.' : 'This pairing link is missing its backend host or token.' }
  }
  return { step: 'checking' }
}
// The address keeps no code once it was sent.
const bare = () => { url.hash = ''; url.searchParams.delete('token'); history.replaceState(null, '', inHash ? '#/pair' : url.pathname + url.search) }
async function session() { try { const r = await fetch(new URL('/api/auth/session', location.origin), { credentials: 'include' }); return r.ok ? await r.json() : null } catch { return null } }

export async function about(extra) { if (front.name === 'guest') { guest = await import('./guest.js'); return guest.about(extra) } return pairing() }
export async function open({ pair, extra }) {
  if (front.name === 'guest') return guest.open()
  let last
  const go = async text => {
    const hosted = url.searchParams.get('host')?.trim(), used = token
    if (hosted && !used && last) return say('pair-wrong', '', 'This one-time pairing token was already submitted. Request a new pairing link.')
    bare(); last = used
    try { await pair(hosted ? { host: hosted, code: used } : { host: location.origin, code: text }); token = ''; say('pair-done') } catch (e) { say('pair-wrong', '', JSON.stringify(e.why ?? { detail: e.message ?? String(e) })) }
  }
  Object.assign(extra, { 'front-home': () => home(), 'front-reload': () => location.reload(), 'front-pair': go })
  if (url.searchParams.get('host') || url.searchParams.has('label')) return
  const s = await session()
  if (!s || s.authenticated) return home()
  say('front', 'pair', JSON.stringify({ methods: s.auth?.bootstrapMethods ?? [], step: 'open' }))
  if (token) { const t = token; say('pairing-token', '', t); say('pair-go') }
}
