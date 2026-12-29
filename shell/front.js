// Which page the address asks for in place of the app: /pair, /guest, /approve-agent, /connect-agent.
// src/front.blood draws it. T3 Code writes the page as a path in a browser and after "#/" in the desktop app; both are read.
import { ask, proof } from './link.js'
import * as acct from './account.js'

const PAGES = ['pair', 'guest', 'approve-agent', 'connect-agent']
const hash = location.hash.match(/^#\/([a-z-]+)(?=[?#&]|$)(.*)$/)
const path = location.pathname.split('/').filter(Boolean).pop()
const inHash = PAGES.includes(hash?.[1])
export const front = { name: PAGES.includes(path) ? path : inHash ? hash[1] : '' }
const url = inHash ? new URL(hash[2] || '/', location.origin) : new URL(location.href)
const secret = () => new URLSearchParams(url.hash.slice(1)).get('token')?.trim() || url.searchParams.get('token')?.trim() || ''
const home = () => location.assign(new URL('./', location.href).href.replace(/\/(pair|guest|approve-agent|connect-agent)\/?$/, '/'))
const say = (...a) => window.bloodCode.event(...a)
const framed = (() => { try { return window.top !== window.self } catch { return true } })()
let token = '', guest

const ARM_DELAY_MS = 700
const UNREACHABLE = 'Could not reach this environment. Try again.'
const CONNECT_UNAVAILABLE = 'Could not reach that environment through T3 Connect with this account.'
const UNSAFE_REDIRECT = 'The environment returned an address this page will not open.'
const AUTH_KEYS = ['client_id', 'redirect_uri', 'response_type', 'scope', 'state', 'code_challenge', 'code_challenge_method', 'resource']

function isLoopbackHostname(hostname) {
  const h = String(hostname || '').toLowerCase()
  if (h === 'localhost' || h === '[::1]' || h === '::1') return true
  const parts = h.split('.')
  if (parts.length !== 4 || parts[0] !== '127') return false
  return parts.every(p => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255)
}

/** Browser-canonical redirect check matching ConnectAgentSurface.logic.ts. */
function safeAgentRedirect(raw) {
  let parsed
  try { parsed = new URL(String(raw)) } catch { return null }
  if (parsed.username || parsed.password) return null
  if (parsed.protocol === 'https:') return parsed.toString()
  if (parsed.protocol === 'http:' && isLoopbackHostname(parsed.hostname)) return parsed.toString()
  return null
}

/** Fail-closed canonicalization for `details.redirectHost`: rejects malformed hosts, userinfo, backslashes, or paths. */
function canonicalRedirectHost(raw) {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed || /[\s/\\?#@]/.test(trimmed)) return null
  let parsed
  try { parsed = new URL('http://' + trimmed) } catch { return null }
  if (parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash || !parsed.host) return null
  return parsed.host
}

function readAuthPayload() {
  const out = {}
  for (const k of AUTH_KEYS) {
    const v = url.searchParams.get(k)
    if (v !== null) out[k] = v
  }
  return out
}

function fallbackConnectQuery() {
  const q = new URLSearchParams(url.searchParams)
  q.delete('environment')
  return q.toString()
}

// A link that names its machine is only sent there after the reader agreed. Without one it is for the machine that serves this page.
async function pairing() {
  const host = url.searchParams.get('host')?.trim() ?? '', label = url.searchParams.get('label')?.trim() ?? ''
  token = secret()
  if (host || !token && url.searchParams.has('label')) {
    let origin = ''
    try { origin = new URL(/^[a-z][a-z\d+-]*:\/\//i.test(host) ? host.replace(/^ws/i, 'http') : 'https://' + host.replace(/^\/+/, '')).origin } catch { }
    const ok = host && token && /^https?:/.test(origin)
    return { hosted: 'true', host, origin: ok ? origin : '', label, step: ok ? 'confirm' : 'error', wrong: ok ? '' : host && token ? 'This pairing link has an invalid backend host.' : 'This pairing link is missing its backend host or token.' }
  }
  return { step: 'checking' }
}

// The address keeps no code once it was sent.
const bare = () => { url.hash = ''; url.searchParams.delete('token'); history.replaceState(null, '', inHash ? '#/pair' : url.pathname + url.search) }
// The machine that serves this page keeps the sign-in in a cookie, which its home page and socket look for. A token of this device's own would leave them locked out with the code used up.
async function signIn(credential) {
  const until = Date.now() + 15000, o = { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential }) }
  for (;;) try { await ask('own', new URL('/api/auth/browser-session', location.origin).href, o); break } catch (e) { if (![502, 503, 504].includes(e.status) || Date.now() > until) throw e; await new Promise(r => setTimeout(r, 500)) }
  if (!(await session())?.authenticated) throw Error('Timed out waiting for authenticated session after bootstrap.')
}
async function session() { try { const r = await fetch(new URL('/api/auth/session', location.origin), { credentials: 'include' }); return r.ok ? await r.json() : null } catch { return null } }

// ── Agent OAuth transport (/connect-agent & /approve-agent) ──
// Blood is the sole owner of `request_gen`; JS never invents or increments generations independently.

let armTimer = 0, armCleanup = null

function cancelArm() {
  if (armTimer) { clearTimeout(armTimer); armTimer = 0 }
  if (armCleanup) { armCleanup(); armCleanup = null }
}

function startArm(gen) {
  cancelArm()
  const schedule = () => {
    if (armTimer) clearTimeout(armTimer)
    armTimer = setTimeout(() => {
      armTimer = 0
      say('agent-arm', String(gen), 'on')
    }, ARM_DELAY_MS)
  }
  const rearm = () => {
    say('agent-arm', String(gen), 'off')
    schedule()
  }
  window.addEventListener('focus', rearm)
  document.addEventListener('visibilitychange', rearm)
  window.addEventListener('pagehide', cancelArm, { once: true })
  armCleanup = () => {
    window.removeEventListener('focus', rearm)
    document.removeEventListener('visibilitychange', rearm)
    window.removeEventListener('pagehide', cancelArm)
  }
  schedule()
}

// The code the machine's owner compares, while they have not let this device in yet.
const pendingCode = body => body?._tag === 'EnvironmentConnectApprovalPendingError' && typeof body.verificationCode === 'string' ? body.verificationCode : ''

async function parseApprovalResponse(resp) {
  let body = null
  try { body = await resp.json() } catch { }
  if (resp.ok && body && typeof body === 'object') {
    if (typeof body.redirectTo === 'string') return { kind: 'redirect', url: body.redirectTo }
    const redirectHost = canonicalRedirectHost(body.redirectHost)
    if (!redirectHost) return { kind: 'error', message: UNSAFE_REDIRECT }
    return { kind: 'details', details: { ...body, redirectHost } }
  }
  const msg = body && typeof body.message === 'string' && body.message.trim() ? body.message : UNREACHABLE
  return { kind: 'refused', message: msg, code: pendingCode(body) }
}

async function callPrimaryOAuth(pathSuffix, payload) {
  try {
    const resp = await fetch(new URL(pathSuffix, location.origin), {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json', 'x-t3-orchestration-protocol': '2' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    })
    return await parseApprovalResponse(resp)
  } catch {
    return { kind: 'error', message: UNREACHABLE }
  }
}

async function exchangeEnvDpopToken(httpBaseUrl, bootstrapCredential) {
  const tokenUrl = new URL('/oauth/token', httpBaseUrl).href
  const dpop = await proof('POST', tokenUrl)
  const resp = await fetch(tokenUrl, {
    method: 'POST',
    headers: { dpop, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
      subject_token: bootstrapCredential,
      subject_token_type: 'urn:t3:params:oauth:token-type:environment-bootstrap',
      requested_token_type: 'urn:ietf:params:oauth:token-type:access_token',
    }),
    signal: AbortSignal.timeout(10000),
  })
  if (!resp.ok) throw Object.assign(new Error(CONNECT_UNAVAILABLE), { code: pendingCode(await resp.json().catch(() => null)) })
  const data = await resp.json()
  if (!data?.access_token) throw new Error(CONNECT_UNAVAILABLE)
  return data.access_token
}

// Scoped strictly to Blood's active generation (`gen`) so account/session resets cannot leak credentials.
let cachedConnectAuth = null
let activeBloodGen = 0

async function callConnectOAuth(gen, environmentId, pathSuffix, payload, retryOnMissingCsrf = false) {
  let label = ''
  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (gen !== activeBloodGen) return null
      if (!cachedConnectAuth || cachedConnectAuth.gen !== gen || cachedConnectAuth.environmentId !== environmentId || attempt > 0) {
        const minted = await acct.mint(environmentId)
        if (gen !== activeBloodGen) return null
        const httpBaseUrl = minted?.endpoint?.httpBaseUrl
        label = minted?.label ?? ''
        if (!httpBaseUrl || !minted?.credential) return { kind: 'error', message: CONNECT_UNAVAILABLE }
        const accessToken = await exchangeEnvDpopToken(httpBaseUrl, minted.credential)
        if (gen !== activeBloodGen) return null
        cachedConnectAuth = {
          gen,
          environmentId,
          httpBaseUrl,
          label: minted.label ?? '',
          accessToken,
        }
      }
      const auth = cachedConnectAuth
      const targetUrl = new URL(pathSuffix, auth.httpBaseUrl).href
      const dpop = await proof('POST', targetUrl, auth.accessToken)
      if (gen !== activeBloodGen) return null
      const resp = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          authorization: 'DPoP ' + auth.accessToken,
          dpop,
          'content-type': 'application/json',
          'x-t3-orchestration-protocol': '2',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
      })
      if (gen !== activeBloodGen) return null
      if (resp.status === 401 && attempt === 0) {
        if (cachedConnectAuth?.gen === gen) cachedConnectAuth = null
        continue
      }
      const parsed = await parseApprovalResponse(resp)
      if (retryOnMissingCsrf && attempt === 0 && parsed.kind === 'details' && !parsed.details?.csrfToken) {
        if (cachedConnectAuth?.gen === gen) cachedConnectAuth = null
        continue
      }
      return {
        ...parsed,
        environmentUrl: auth.httpBaseUrl,
        environmentLabel: auth.label,
      }
    }
    return { kind: 'error', message: CONNECT_UNAVAILABLE }
  } catch (e) {
    return { kind: 'error', message: e?.code ? '' : CONNECT_UNAVAILABLE, code: e?.code || '', environmentLabel: label }
  }
}

export async function about(extra) {
  if (front.name === 'guest') { guest = await import('./guest.js'); return guest.about(extra) }
  if (front.name === 'connect-agent') return { query: fallbackConnectQuery() }
  if (front.name === 'approve-agent') return { environmentId: url.searchParams.get('environment')?.trim() ?? '', query: fallbackConnectQuery(), framed }
  return pairing()
}

export async function open({ pair, extra }) {
  if (front.name === 'guest') return guest.open()
  if (front.name === 'connect-agent' || front.name === 'approve-agent') {
    const authPayload = readAuthPayload()
    const envId = url.searchParams.get('environment')?.trim() ?? ''
    const isApprove = front.name === 'approve-agent'

    const sendLoad = async gen => {
      const res = isApprove
        ? await callConnectOAuth(gen, envId, '/oauth/mcp/approval', authPayload, true)
        : await callPrimaryOAuth('/oauth/mcp/approval', authPayload)
      if (!res || gen !== activeBloodGen) return
      say('agent-loaded', '', JSON.stringify({ gen, ...res }))
    }

    Object.assign(extra, {
      agentLoad: genStr => {
        const gen = Number(genStr)
        if (!gen || gen < activeBloodGen) return
        activeBloodGen = gen
        cachedConnectAuth = null
        cancelArm()
        void sendLoad(gen)
      },
      agentResetAuth: genStr => {
        const gen = Number(genStr)
        if (gen >= activeBloodGen) activeBloodGen = gen
        cachedConnectAuth = null
        cancelArm()
      },
      agentArm: genStr => {
        const gen = Number(genStr)
        if (!gen || gen !== activeBloodGen) return
        startArm(gen)
      },
      agentDisarm: () => cancelArm(),
      agentRedirect: target => {
        cancelArm()
        const safe = safeAgentRedirect(target)
        if (safe) location.replace(safe)
        else say('agent-decided', '', JSON.stringify({ gen: activeBloodGen, kind: 'error', message: UNSAFE_REDIRECT }))
      },
      agentDecide: raw => {
        let parsed = {}
        try { parsed = JSON.parse(raw) } catch { return }
        const gen = Number(parsed.gen)
        if (!gen || gen !== activeBloodGen) return
        const body = { authorization: authPayload, decision: parsed.decision }
        const run = isApprove
          ? callConnectOAuth(gen, envId, '/oauth/mcp/decision', body, false)
          : callPrimaryOAuth('/oauth/mcp/decision', body)
        void run.then(res => {
          if (!res || gen !== activeBloodGen) return
          say('agent-decided', '', JSON.stringify({ gen, ...res }))
        })
      },
      agentSignIn: () => acct.acts.acctIn?.(),
      agentSignOut: () => { cachedConnectAuth = null; cancelArm(); acct.acts.acctOut?.() },
      agentRetryClerk: () => location.reload(),
    })

    if (!isApprove) return
    if (!envId) return
    if (framed) return

    // Mirror Clerk session state from account.js into Blood; Blood owns generations and initiates loads via `agentLoad`.
    const prevEvent = window.bloodCode.event
    window.bloodCode.event = (name, id, value) => {
      prevEvent(name, id, value)
      if (name === 'acct') {
        let acctId = ''
        try { acctId = JSON.parse(value)?.id ?? '' } catch { }
        const loaded = id !== 'loading'
        const failed = id === 'error' || id === 'none'
        const signedIn = id === 'in'
        say('agent-clerk', '', JSON.stringify({ loaded, failed, signedIn, accountId: acctId }))
      }
    }
    acct.start?.(() => { })
    return
  }

  let last
  const go = async text => {
    const hosted = url.searchParams.get('host')?.trim(), used = token
    if (hosted && !used && last) return say('pair-wrong', '', 'This one-time pairing token was already submitted. Request a new pairing link.')
    bare(); last = used
    try { await (hosted ? pair({ host: hosted, code: used }) : signIn(text)); token = ''; say('pair-done') } catch (e) { say('pair-wrong', '', JSON.stringify(e.why ?? { detail: e.message ?? String(e) })) }
  }
  Object.assign(extra, { 'front-home': () => home(), 'front-reload': () => location.reload(), 'front-pair': go })
  if (url.searchParams.get('host') || url.searchParams.has('label')) return
  const s = await session()
  if (!s || s.authenticated) return home()
  say('front', 'pair', JSON.stringify({ methods: s.auth?.bootstrapMethods ?? [], step: 'open' }))
  if (token) { const t = token; say('pairing-token', '', t); say('pair-go') }
}
