// T3 Connect: the sign-in the desktop app already keeps, the machines it opens, and Clerk's own windows.
// What is shown of it, and in which words, is decided in src/account*.blood.
import { ask, keepCatalog, lender, listed, proof, signedIn, thumb, wrong } from './link.js'
const late = (p, ms, no) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(no()), ms))]), wait = ms => new Promise(r => setTimeout(r, ms))
const secure = v => { try { const u = new URL(String(v).trim()); return u.protocol === 'https:' && !u.username && !u.password && !u.search && !u.hash && /^\/+$/.test(u.pathname) ? u.origin : undefined } catch { } }
// Only the desktop app says where T3 Connect is. Without it there is nothing to sign in to.
export const place = (() => {
  const c = window.desktopBridge?.connectConfig, url = secure(c?.relayUrl), key = c?.clerkPublishableKey?.trim(), template = c?.clerkJwtTemplate?.trim(); if (!url || !key || !template) return
  try { const host = atob(key.split('_').slice(2).join('_')).replace(/\$$/, ''); return /^[a-z\d.-]+$/i.test(host) ? { url, key, template, host } : undefined } catch { }
})()

// Clerk

// Who does not want to be shown the way in again, kept where T3 Code keeps it.
const SKIP = 't3code:connect-onboarding-opt-out:v1', skipped = () => { try { return JSON.parse(localStorage.getItem(SKIP))?.optOutAccounts ?? [] } catch { return [] } }
export const skip = id => { const s = skipped(); if (id && !s.includes(id)) localStorage.setItem(SKIP, JSON.stringify({ optOutAccounts: [...s, id] })) }
const quiet = () => 't3code:host-request-mute-until:' + (clerk?.user?.id ?? '')
let clerk, state = place ? 'loading' : 'none'
const tell = () => window.bloodCode?.event('acct', state, JSON.stringify({ id: clerk?.user?.id ?? '', muted: +(localStorage.getItem(quiet()) ?? 0) || 0, skip: skipped().includes(clerk?.user?.id) })), later = f => setTimeout(f)
const script = (path, more = {}) => new Promise((ok, no) => { const s = Object.assign(document.createElement('script'), { src: `https://${place.host}/npm/${path}`, async: true, crossOrigin: 'anonymous', fetchPriority: 'high', onload: ok, onerror: () => { s.remove(); no(Error('T3 Connect sign-in did not load.')) } }); for (const k in more) s.setAttribute(k, more[k]); document.head.append(s) })
const store = () => window.__clerk_internal_electron?.tokenCache, JWT = '__clerk_client_jwt'
// The desktop app keeps the sign-in: every request to Clerk carries it, and every answer may bring a newer one.
// This follows @clerk/electron (MIT), which T3 Code uses for the same.
function carry(c) {
  c.__internal_onBeforeRequest(async r => {
    r.credentials = 'omit'; r.url?.searchParams.append('_is_native', '1'); r.url?.searchParams.append('_electron_sdk_version', '0.1.28')
    const t = await store()?.getToken(JWT); if (t) { const h = new Headers(r.headers); h.set('Authorization', 'Bearer ' + t); r.headers = h }
  })
  c.__internal_onAfterResponse(async (_, r) => { const t = r.headers.get('Authorization'); if (t) await store()?.saveToken(JWT, t.replace(/^Bearer /, '')) })
}
const flow = { elements: { formButtonPrimary: 'border-primary bg-primary bg-none text-primary-foreground shadow-xs shadow-primary/24 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background' } }
const appearance = {
  cssLayerName: 'clerk', options: { shimmer: false },
  variables: { borderRadius: '0.5rem', colorPrimary: 'var(--update-foreground)', colorPrimaryForeground: 'var(--card)', colorDanger: 'var(--error)', colorSuccess: 'var(--success)', colorWarning: 'var(--warning)', colorNeutral: 'var(--contrast-foreground)', colorForeground: 'var(--contrast-foreground)', colorMuted: 'color-mix(in srgb, var(--card) 98%, var(--contrast-foreground))', colorMutedForeground: 'var(--contrast-muted-foreground)', colorBackground: 'var(--card)', colorInputForeground: 'var(--contrast-foreground)', colorInput: 'var(--secondary)', colorRing: 'var(--ring)' },
  elements: { modalBackdrop: 'dialog-backdrop z-50', cardBox: 'dialog-glass rounded-2xl border', card: 'border-0 bg-transparent shadow-none', footer: 'bg-transparent bg-none', header: 'items-start text-start', headerTitle: 'text-xl font-semibold', headerSubtitle: 'text-sm text-muted-foreground', buttonArrowIcon: 'hidden', formFieldErrorText: { color: 'var(--error-foreground)' }, formFieldWarningText: { color: 'var(--warning-foreground)' }, formFieldSuccessText: { color: 'var(--success-foreground)' }, otpCodeFieldErrorText: { color: 'var(--error-foreground)' }, otpCodeFieldSuccessText: { color: 'var(--success-foreground)' } },
  signIn: flow, signUp: flow,
}
async function load() {
  const ui = script('@clerk/ui@1/dist/ui.browser.js').then(() => window.__internal_ClerkUICtor ?? Promise.reject(Error('Clerk UI is missing.'))); ui.catch(() => { })
  await script('@clerk/clerk-js@6/dist/clerk.browser.js', { 'data-clerk-publishable-key': place.key }); clerk = window.Clerk
  if (!clerk?.load) throw Error('Clerk is missing.')
  carry(clerk); await import('./passkeys.js').then(m => m.lend(clerk)).catch(() => { })
  const o = window.__clerk_internal_electron?.oauthTransport, go = (to, how) => { if (!/^\/?CLERK-ROUTER/.test(to)) how?.windowNavigate(to) }
  await clerk.load({
    standardBrowser: false, sdkMetadata: { name: '@clerk/electron', version: '0.1.28' }, ui: { ClerkUI: ui }, appearance, routerPush: go, routerReplace: go, allowedRedirectProtocols: /^(https?|file):$/.test(location.protocol) ? undefined : [location.protocol],
    __internal_oauthTransport: o && { getRedirectUrl: () => o.getRedirectUrl(), open: url => o.open(url.href) },
  })
  clerk.addListener(seen); seen(clerk)
}
// Clerk tells of every small change. Only another account, or none, matters here.
let who
function seen({ user }) {
  if (user === undefined) return; const id = user?.id ?? null; if (id === who && state !== 'loading') return
  const before = who; who = id; state = id ? 'in' : 'out'; held = undefined; tokens.length = 0; if (id) signedIn()
  // Tokens for machines belong to the account they were made for.
  if (id && localStorage.getItem('blood:account') !== id) { localStorage.removeItem('blood:relay'); localStorage.setItem('blood:account', id) }
  // Without an answer from Clerk itself nobody was signed out, so only a sign-out seen here takes machines away.
  if (before) forget().catch(e => console.warn('blood-code', e)).finally(tell); else later(tell)
}
// What a sign-out leaves of the saved machines: nothing opened through T3 Connect, so the next account inherits none.
async function forget() {
  localStorage.removeItem('blood:relay')
  if (!window.desktopBridge) return; let c
  for (let n = 0; ; n++) try { c = await listed(); break } catch (e) { if (n > 1) { if (e.none) break; throw e } await wait(500) }
  if (!c) return
  await keepCatalog(signedOut(c)); await recount?.()
}
// A route a machine told of itself borrows the sign-in of the one it was learned over.
export function signedOut(c) {
  const of = t => c.profiles?.find(p => p.connectionId === t.connectionId), over = t => of(t)?.pairedOver === 't3-connect'
  const gone = new Set((c.targets ?? []).filter(over).map(t => t.connectionId)), lost = t => t._tag === 'RelayConnectionTarget' || over(t) || (of(t)?.learned && (of(t).authorization === 't3-connect' || gone.has(lender(t.connectionId))))
  const out = new Set((c.targets ?? []).filter(lost).map(t => t.connectionId)), stay = x => !out.has(x.connectionId)
  return { ...c, targets: c.targets?.filter(t => !lost(t)), profiles: c.profiles?.filter(stay), credentials: c.credentials?.filter(stay), remoteDpopTokens: [] }
}

// Signing in at T3 Connect

let held, reading
const expiry = t => { try { return JSON.parse(atob(t.split('.')[1].replaceAll('-', '+').replaceAll('_', '/'))).exp * 1000 } catch { return 0 } }
// Clerk waits long before it tries again, so a slow read is asked afresh instead.
async function session() {
  if (held && expiry(held) > Date.now() + 5000) return held
  for (let n = 0; n < 3; n++) {
    reading ??= clerk.session ? clerk.session.getToken({ template: place.template, skipCache: true }) : Promise.resolve(null); const mine = reading
    try { held = await late(mine, 4000, () => 'late') } catch (e) { if (e === 'late') continue; throw wrong('relay', { kind: 'network', detail: 'Could not obtain the T3 Connect session token.' }) } finally { if (reading === mine) reading = undefined }
    if (!held) throw absent(); return held
  }
  throw wrong('relay', { kind: 'timeout', detail: 'Timed out obtaining the T3 Connect session token.' })
}
// Half a minute after the start a sign-in that is still not there does not come by itself: only loading the page again helps.
const absent = () => wrong('device', { kind: 'session', late: performance.now() > 3e4 })
const ready = async () => { for (let n = 0; state === 'loading' && n < 100; n++) await wait(100); if (state !== 'in') throw absent() }
const call = (path, method, headers, body, form) => ask('relay', place.url + path, { method, signal: AbortSignal.timeout(10000), headers: { ...headers, ...(body ? { 'content-type': 'application/json' } : {}) }, body: form ? new URLSearchParams(form) : body && JSON.stringify(body) })
const tokens = [], ACCESS = 'urn:ietf:params:oauth:token-type:access_token'
async function scoped(scopes) {
  const have = tokens.find(t => t.until > Date.now() + 5000 && scopes.every(s => t.scopes.includes(s))); if (have) return have
  const url = place.url + '/v1/client/dpop-token', r = await call('/v1/client/dpop-token', 'POST', { dpop: await proof('POST', url) }, undefined, { grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange', subject_token: await session(), subject_token_type: 'urn:ietf:params:oauth:token-type:jwt', requested_token_type: ACCESS, resource: place.url, scope: scopes.join(' '), client_id: 't3-web' })
  if ([...new Set(r.scope?.split(' '))].sort().join() !== [...scopes].sort().join()) throw wrong('relay', { status: 403, body: {} }, 'Relay granted unexpected DPoP access token scopes.')
  const t = { token: r.access_token, scopes, until: Date.now() + r.expires_in * 1000 }; tokens.push(t); return t
}
/** One request to T3 Connect. With `scopes` it is bound to this device's key, without it carries the account's sign-in. */
export async function relay(method, path, body, scopes) {
  if (!place) throw wrong('device', { kind: 'session' }); await ready(); if (!scopes) return call(path, method, { authorization: 'Bearer ' + await session() }, body)
  for (let n = 0; ; n++) {
    const t = await scoped(scopes)
    try { return await call(path, method, { authorization: 'DPoP ' + t.token, dpop: await proof(method, place.url + path, t.token) }, body) } catch (e) { if (n || e.why?.body?.reason !== 'invalid_bearer') throw e; tokens.splice(tokens.indexOf(t), 1) }
  }
}
/** The sign-in on this device. `live` proves to a machine that it is not over, and nothing more: T3 Connect refuses that token. A machine never sees the one from `session`, which acts for the account. */
export const signIn = () => { const s = clerk?.session; return s ? { id: s.id, live: () => late(s.getToken({ skipCache: true }), 4000, () => 'late').catch(() => null) } : null }
/** A code that opens one of the account's machines once, and where that machine is. */
export async function mint(id) {
  const r = await relay('POST', `/v1/environments/${encodeURIComponent(id)}/connect`, { clientKeyThumbprint: await thumb() }, ['environment:connect'])
  if (r.environmentId !== id) throw wrong('other', { actual: r.environmentId, expected: id }); return r
}
// The code to compare with the one the machine prints, made here so that T3 Connect cannot choose it. Empty when the key is not the one an approval would name.
const hash = async b => new Uint8Array(await crypto.subtle.digest('SHA-256', b)), LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
async function matched(r) {
  try {
    const der = Uint8Array.from(atob(r.environmentPublicKey.replaceAll('\\n', '\n').replace(/-----(BEGIN|END) PUBLIC KEY-----/g, '').replace(/\s+/g, '')), c => c.charCodeAt(0)), print = btoa(String.fromCharCode(...await hash(der))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
    if (!der.length || print !== r.hostKeyThumbprint) return ''
    let n = 0n, code = ''; for (const b of (await hash(new TextEncoder().encode(`t3-host-request-code-v1:${r.requestId}:${print}`))).subarray(0, 5)) n = n << 8n | BigInt(b)
    for (let i = 35n; i >= 0n; i -= 5n) code += LETTERS[Number(n >> i & 31n)]; return code.slice(0, 4) + '-' + code.slice(4)
  } catch { return '' }
}
export const account = () => who ?? ''

// Clerk's windows. T3's pages in the account window are drawn by Blood: their place on the page moves into it while it is open.

const PAGES = [['mobile-clients', 'Mobile clients'], ['t3-connect', 'T3 Connect'], ['t3-chat', 'T3 Chat']]
const drawn = k => document.querySelector(`[data-r="acct-${k}"]`), shelf = () => document.querySelector('[data-acct-shelf]'), icon = (k, e) => { const i = document.querySelector(`[data-acct-icon="${k}"]`)?.firstElementChild; if (i) e.replaceChildren(i.cloneNode(true)) }
const custom = () => PAGES.map(([url, label]) => ({
  url, label, mount: e => { const d = drawn(url); if (d) e.append(d); later(() => window.bloodCode.event('acct-page', url, 'on')) }, unmount: () => { const d = drawn(url); if (d) shelf()?.append(d); later(() => window.bloodCode.event('acct-page', url, '')) }, mountIcon: e => icon(url, e), unmountIcon: () => { },
}))
const back = () => { const u = new URL(location.href); if (window.desktopBridge) { u.pathname = '/'; u.search = '' } return u.href }
// How this window can sign in, in T3's order. First, with a mark, what is likely; then what the service turned on.
export async function* ways() {
  if (!place) return
  const pass = await window.desktopBridge?.passkeys?.isSupported?.().catch?.(() => false) || typeof PublicKeyCredential === 'function'
  yield '?github google email' + (pass ? ' passkey' : '')
  for (let n = 0; state === 'loading' && n < 100; n++) await wait(100)
  const u = clerk?.__internal_environment?.userSettings, on = a => u?.attributes?.[a]?.enabled && u.attributes[a].used_for_first_factor
  yield state === 'out' && u ? [u.authenticatableSocialStrategies.includes('oauth_github') && 'github', u.authenticatableSocialStrategies.includes('oauth_google') && 'google', on('email_address') && 'email', pass && on('passkey') && 'passkey'].filter(Boolean).join(' ') : ''
}
const QUIET = ['oauth_access_denied', 'passkey_operation_aborted', 'passkey_retrieval_cancelled']
let tries = 0
// Begins one way to sign in; an empty one only retires what runs. Backing out in the browser sends nothing, so coming back to this window frees the buttons.
export async function enter(way) {
  const mine = ++tries, here = () => mine === tries, form = more => clerk.openSignIn({ forceRedirectUrl: back(), signUpForceRedirectUrl: back(), ...more })
  if (!way || !clerk) return
  if (way === 'email') return form({ appearance: { elements: { socialButtonsRoot: 'hidden', dividerRow: 'hidden' } } })
  const s = clerk.client?.signIn; if (!s) return form()
  try {
    if (way === 'passkey') { const r = await s.authenticateWithPasskey({ flow: 'discoverable' }); if (r.status === 'complete') await clerk.setActive({ session: r.createdSessionId }); else if (here()) form(); return }
    if (!window.__clerk_internal_electron?.oauthTransport) return form()
    const before = s.id, stop = new AbortController()
    const freed = new Promise(ok => addEventListener('focus', () => { if (!here() || s.id !== before && s.firstFactorVerification?.externalVerificationRedirectURL) { stop.abort(); ok() } }, { signal: stop.signal }))
    const run = s.authenticateWithRedirect({ strategy: 'oauth_' + way, redirectUrl: location.href, redirectUrlComplete: location.href, __internal_callbackParams: { __internal_navigateOnSetActive: async () => { }, __internal_navigate: async () => { if (here()) form() } } }).finally(() => stop.abort())
    await Promise.race([run, freed]); run.catch(() => { })
  } catch (e) { throw Object.assign(new Error('sign-in'), { quiet: !here() || QUIET.includes(e?.code) }) }
}
let face
export const acts = {
  acctIn: () => { if (state === 'error') location.reload(); else if (clerk) clerk.openSignIn({ forceRedirectUrl: back(), signUpForceRedirectUrl: back() }) },
  acctAgain: () => location.reload(),
  acctOut: () => clerk?.signOut(),
  acctOpen: page => clerk?.openUserProfile({ __experimental_startPath: '/' + (page || 't3-connect'), customPages: custom() }),
  // The picture of who is signed in, with Clerk's menu. Its place comes and goes with the settings window.
  acctFace: () => { const e = document.querySelector('[data-acct-face]'); if (face && face !== e) { try { clerk.unmountUserButton(face) } catch { } face = undefined } if (!e || face || state !== 'in') return; face = e; clerk.mountUserButton(e, { appearance: { elements: { avatarBox: 'size-7', userButtonTrigger: 'mb-1! rounded-lg! p-1! hover:bg-sidebar-row-hover!' } }, userProfileProps: { customPages: custom() } }) },
  acctMute: until => localStorage.setItem(quiet(), until),
  // {tag, method, path, body, scopes}: the answer comes back under the same tag.
  relay: async v => { const q = JSON.parse(v); try { const r = await relay(q.method, q.path, q.body, q.scopes); for (const x of q.path === '/v1/client/host-requests' ? r.requests ?? [] : []) x.code = await matched(x); window.bloodCode.event('acct-got', q.tag, JSON.stringify(r ?? {})) } catch (e) { later(() => window.bloodCode.event('acct-no', q.tag, JSON.stringify(e.why ?? { step: 'relay', kind: 'network', detail: e.message ?? String(e) }))) } },
}
let recount
export function start(again) { recount = again; if (!place) return; later(tell); load().catch(e => { console.warn('blood-code', e); if (state === 'loading' || state === 'none') { state = 'error'; later(tell) } }) }
