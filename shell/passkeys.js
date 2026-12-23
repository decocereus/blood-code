// Passkeys through the desktop app. Its pages have an address of their own, which the system's passkeys do not accept,
// so the app asks the system itself. After @clerk/electron's passkeys (MIT).
const bridge = () => window.__clerk_internal_electron_passkeys, code = b => { const u = b instanceof ArrayBuffer ? new Uint8Array(b) : new Uint8Array(b.buffer, b.byteOffset, b.byteLength); return btoa(String.fromCharCode(...u)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '') }
const bytes = s => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0)).buffer
const wrong = (e, make) => {
  const [name, docsUrl] = { cancelled: [make ? 'passkey_registration_cancelled' : 'passkey_retrieval_cancelled'], invalid_rp: ['passkey_invalid_rpID_or_domain', 'https://clerk.com/docs/deployments/overview#authentication-across-subdomains'], timeout: ['passkey_operation_aborted'], not_supported: ['passkey_not_supported'] }[e.code] ?? [make ? 'passkey_registration_failed' : 'passkey_retrieval_failed']
  return Object.assign(Error(e.message), { name: 'ClerkRuntimeError', code: name, clerkRuntimeError: true, clerkError: true, docsUrl })
}
const shape = (c, response) => ({ id: c.id, rawId: bytes(c.rawId), type: c.type, authenticatorAttachment: c.authenticatorAttachment ?? null, response, toJSON: () => c }), all = (list, more) => (list ?? []).map(c => ({ type: 'public-key', id: code(c.id), ...more?.(c) }))
const result = (r, make, response) => r.ok ? { publicKeyCredential: shape(r.credential, response(r.credential.response)), error: null } : { publicKeyCredential: null, error: wrong(r.error, make) }
export function lend(clerk) {
  if (!['darwin', 'win32'].includes(bridge()?.platform) || location.protocol === 'https:') return
  clerk.__internal_isWebAuthnSupported = () => true; clerk.__internal_isWebAuthnAutofillSupported = async () => false
  clerk.__internal_isWebAuthnPlatformAuthenticatorSupported = async () => { try { const c = await bridge().capabilities(); return !!(c?.available && c.platformAuthenticator) } catch { return false } }
  clerk.__internal_createPublicCredentials = async k => result(await bridge().create({
    rp: { id: k.rp.id ?? '', name: k.rp.name }, user: { id: code(k.user.id), displayName: k.user.displayName, name: k.user.name }, challenge: code(k.challenge), pubKeyCredParams: k.pubKeyCredParams.map(p => ({ type: 'public-key', alg: p.alg })),
    timeout: k.timeout, authenticatorSelection: k.authenticatorSelection, attestation: k.attestation, excludeCredentials: all(k.excludeCredentials, c => ({ transports: c.transports })),
  }), true, r => ({ clientDataJSON: bytes(r.clientDataJSON), attestationObject: bytes(r.attestationObject), getTransports: () => r.transports ?? [] }))
  clerk.__internal_getPublicCredentials = async ({ publicKeyOptions: k, conditionalUI }) => conditionalUI ? { publicKeyCredential: null, error: wrong({ code: 'timeout', message: 'Clerk: Conditional passkey requests require the renderer WebAuthn path.' }) } : result(await bridge().get({
    challenge: code(k.challenge), rpId: k.rpId ?? '', timeout: k.timeout, userVerification: k.userVerification, allowCredentials: all(k.allowCredentials),
  }), false, r => ({ clientDataJSON: bytes(r.clientDataJSON), authenticatorData: bytes(r.authenticatorData), signature: bytes(r.signature), userHandle: r.userHandle ? bytes(r.userHandle) : null }))
}
