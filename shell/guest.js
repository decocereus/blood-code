// A guest has no sign-in, only the guest routes. What the conversation asks its machine for is asked there instead, and the answers
// go in as the machine's own frames, so the page reads a shared thread like any other. Decisions are in src/guest_page.blood.
const KEPT = 't3:guest-awaiting-rows', at = (route, more) => `/api/guest/${route}?share=${encodeURIComponent(share)}${Object.entries(more ?? {}).map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join('')}`
const app = () => window.bloodCode, say = (...a) => app().event(...a), files = new Map(), open_ = new Map()
let code = '', share = '', stream
const frame = m => app().frame(JSON.stringify(m)), done = (id, value) => frame({ _tag: 'Exit', requestId: id, exit: { _tag: 'Success', value } }), failed = (id, message) => frame({ _tag: 'Exit', requestId: id, exit: { _tag: 'Failure', cause: [{ _tag: 'Fail', error: { _tag: 'GuestError', message } }] } }), chunk = (id, value) => frame({ _tag: 'Chunk', requestId: id, values: [value] })

/** The invite is read once and leaves the address at once. Opening the page never spends it; only a name does. */
export async function about(extra) {
  Object.assign(extra, does)
  let kept = []; try { kept = JSON.parse(sessionStorage.getItem(KEPT) ?? '[]').filter(x => typeof x === 'string') } catch { }
  try { code = decodeURIComponent(location.hash.slice(1)).trim() } catch { }
  const [id, sign] = code.split('.'); share = code ? (id && sign ? id : '') : new URLSearchParams(location.search).get('share') ?? ''
  history.replaceState(history.state, '', share ? `${location.pathname}?share=${encodeURIComponent(share)}` : location.pathname)
  addEventListener('hashchange', () => { if (location.hash) location.reload() })
  return { access: !share ? 'none' : code ? 'checking' : 'session', share, kept }
}
async function post(route, o) {
  try {
    const r = await fetch(route, { method: 'POST', ...o }); if (r.ok) return ''
    return (await r.json().catch(() => null))?.message || 'Something went wrong. Try again.'
  } catch { return 'Could not reach the server.' }
}
// One request of the page at a time, answered from the guest routes. Everything else a machine could do is not there for a guest.
export function send(text) {
  const m = JSON.parse(text)
  if (m._tag === 'Ping') return void setTimeout(() => frame({ _tag: 'Pong' }))
  if (m._tag === 'Interrupt') { open_.get(m.requestId)?.close(); open_.delete(m.requestId); return }
  if (m._tag !== 'Request') return
  const p = m.payload
  if (m.tag === 'orchestration.subscribeThread') setTimeout(() => follow(m.id))
  if (m.tag === 'orchestration.getTurnItem') fetch(at('item', { item: p.itemId })).then(async r => r.status === 403 ? done(m.id, { item: null }) : r.ok ? done(m.id, await r.json()) : Promise.reject()).catch(() => failed(m.id, 'Could not load this item.'))
  if (m.tag === 'orchestration.subscribeCommandOutput') {
    const s = new EventSource(at('command-output', { item: p.itemId })); open_.set(m.id, s)
    s.onmessage = e => { const f = JSON.parse(e.data); chunk(m.id, f); if (!f.running) { s.close(); done(m.id, null) } }; s.onerror = () => { if (s.readyState === 2) failed(m.id, 'Output is no longer available.') }
  }
  if (m.tag === 'assets.createUrl') { const r = p.resource, to = r._tag === 'attachment' ? at('attachment', { id: r.attachmentId }) : r._tag === 'media-file' ? at('media', { path: r.path }) : r._tag === 'html-render' ? at('render', { item: r.itemId ?? r.turnItemId }) : ''; setTimeout(() => to ? done(m.id, { relativeUrl: to, expiresAt: Date.now() + 864e5 }) : failed(m.id, 'This file is not part of the shared thread.')) }
}
// Network drops come back on their own; the source closes for good only when the server refuses the session.
function follow(id) {
  stream?.close(); stream = new EventSource(at('stream', { textDeltas: 1, pruneOffWindowMessages: 1 })); const s = stream
  s.onmessage = e => {
    let v; try { v = JSON.parse(e.data) } catch { return }
    if (v.type === 'view') say('guest-view', '', JSON.stringify(v.view))
    else if (v.type === 'ended') { s.close(); say('guest-ended') }
    else if (v.type === 'thread') { say('guest-heard'); chunk(id, v.item) }
  }
  s.onerror = () => { if (s.readyState === 2) say('guest-refused') }
}

const put = all => { const list = [...all]; if (!list.length) return; say('guest-files', '', JSON.stringify(list.map(f => { const key = crypto.randomUUID(); const url = f.type.startsWith('image/') ? URL.createObjectURL(f) : ''; files.set(key, { f, url }); return { key, name: f.name, size: f.size, type: f.type, url } }))) }
const does = {
    'guest-enter': () => { code = ''; queueMicrotask(() => app().start(crypto.randomUUID().slice(0, 8))) },
    'guest-join': async name => say('guest-joined', '', await post('/api/guest/redeem', { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential: code, name }) })),
    'guest-keep': v => { try { sessionStorage.setItem(KEPT, JSON.stringify(JSON.parse(v).slice(-50))) } catch { } },
    'guest-title': t => { document.title = t }, 'guest-drop': key => { const x = files.get(key); if (x?.url) URL.revokeObjectURL(x.url); files.delete(key) },
    'guest-pick': () => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.onchange = () => put(i.files); i.click() },
    'guest-post': async v => {
      const m = JSON.parse(v), form = new FormData(), box = document.querySelector('[data-input=guest-text]'), was = box?.value; form.append('shareId', share); form.append('text', m.text); for (const k of m.files) { const { f } = files.get(k); form.append('file', f, f.name) }
      const wrong = await post(at('messages'), { body: form }); if (!wrong && box && box.value === was) { box.value = ''; say('guest-text', '', '') } say('guest-posted', m.files.join(','), wrong)
    },
    // The older part of the thread, a page at a time.
    past: async v => { const [id, from, env = '', gen = ''] = v.split('\n'); let raw = ''; try { const r = await fetch(at('history', { cursor: from })); if (r.ok) raw = await r.text() } catch { } say('past', gen ? `${env}\t${id}\t${gen}` : id, raw) },
}
export async function open() {
  document.addEventListener('keydown', e => { if (e.target.dataset?.input === 'guest-text' && e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.isComposing) { e.preventDefault(); if (!e.repeat) say('guest-post') } })
  document.addEventListener('paste', e => { if (e.target.dataset?.input !== 'guest-text') return; const all = [...e.clipboardData.files]; if (!all.length || (!all.some(f => f.type.startsWith('image/')) && e.clipboardData.getData('text/plain'))) return; e.preventDefault(); put(all) })
  const form = e => e.target.closest?.('[data-guest-form]'); document.addEventListener('dragover', e => { if (form(e) && e.dataTransfer.types.includes('Files')) e.preventDefault() }); document.addEventListener('drop', e => { if (form(e) && e.dataTransfer.files.length) { e.preventDefault(); put(e.dataTransfer.files) } })
  if (share && code) say('guest-access', '', await fetch(at('session')).then(r => r.ok ? 'session' : 'name', () => 'name'))
}
