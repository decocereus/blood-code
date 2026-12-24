// The page of an MCP app, shown in a thread. It is a stranger's page: it runs in a sandboxed frame without this page's origin,
// and talks only over a private port its document handed over. What an app may do, and what the reader is asked first, is decided in src/mcp_app.blood.
import { extra } from './main.js'; import { art, worn } from './icon_art.js'; import { baseAt } from './link.js'
const app = window.bloodCode, VERSION = '2026-01-26', DOC = 't3-mcp-app-document', LOW = 80, FIRST = 320, HIGH = 2000, SOON = 5000, bytesOf = t => new TextEncoder().encode(t)
const is = v => typeof v === 'object' && v !== null && !Array.isArray(v), isId = v => typeof v === 'string' || Number.isFinite(v), full = 'popover' in HTMLElement.prototype
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), make = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild }
// A click in the app is not a click in this page: what a page does by itself right after one here is not the reader's wish.
let touched = -Infinity
for (const n of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(n, () => { touched = performance.now() }, true)

// Questions to Blood, and its answers.
let count = 0
const open = new Map(), ask = (what, item, more = {}) => new Promise((ok, no) => { const n = `${++count}`; open.set(n, { ok, no }); app.event('mapp', n, JSON.stringify({ what, item, ...more })) })
extra.mcpAppSaid = raw => { const { n, value, why } = JSON.parse(raw), p = open.get(n); if (!p) return; open.delete(n); why === undefined ? p.ok(value) : p.no(Object.assign(Error(why), { said: true })) }

// The page's colours and fonts, by the names the protocol gives them.
const NAMES = 'color-background-primary background|color-background-secondary card|color-background-tertiary muted|color-background-inverse foreground|color-background-info info|color-background-danger destructive-surface|color-background-warning warning-surface|color-text-primary foreground|color-text-secondary muted-foreground|color-text-tertiary muted-foreground|color-text-inverse background|color-text-info info-foreground|color-text-danger destructive-foreground|color-text-success success-foreground|color-text-warning warning-foreground|color-border-primary border|color-border-secondary input|color-border-danger destructive|color-ring-primary ring|font-sans font-sans|font-mono font-mono|border-radius-md radius'.split('|').map(l => l.split(' '))
const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
const hex = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#0000'; pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return '#' + [r, g, b, ...(a < 255 ? [a] : [])].map(n => n.toString(16).padStart(2, '0')).join('') }
const looks = () => { const css = getComputedStyle(document.documentElement), probe = document.createElement('i'), out = {}; probe.style.display = 'none'; document.body.append(probe)
  for (const [to, from] of NAMES) { const v = css.getPropertyValue('--' + from).trim(); if (!v) continue; if (!to.startsWith('color')) { out['--' + to] = v; continue } probe.style.color = `var(--${from})`; out['--' + to] = hex(getComputedStyle(probe).color) }
  probe.remove(); return out }
const dark = () => document.documentElement.classList.contains('dark') ? 'dark' : 'light'

// The SDK refuses a whole message over one field it does not know.
const FIELDS = { text: ['text'], image: ['data', 'mimeType'], audio: ['data', 'mimeType'], resource_link: ['uri', 'name'] }
const block = b => is(b) && (b.type === 'resource' ? is(b.resource) && typeof b.resource.uri === 'string' && (typeof b.resource.text === 'string' || typeof b.resource.blob === 'string') : FIELDS[b.type]?.every(f => typeof b[f] === 'string'))
const result = r => ({ content: Array.isArray(r?.content) ? r.content.filter(block) : [], ...(is(r?.structuredContent) ? { structuredContent: r.structuredContent } : {}), ...(r?.isError === true ? { isError: true } : {}), ...(is(r?._meta) ? { _meta: r._meta } : {}) })
const contents = c => { if (!is(c)) return; if (typeof c.text === 'string') return bytesOf(c.text); if (typeof c.blob === 'string') try { return Uint8Array.from(atob(c.blob), x => x.charCodeAt(0)) } catch {} }
const nameOf = (uri, name) => { const raw = typeof name === 'string' && name.trim() ? name : typeof uri === 'string' ? uri.split(/[?#]/, 1)[0].split('/').findLast(Boolean) ?? 'download' : 'download'; return [...raw].map(c => /[\\/:*?"<>|]/.test(c) || c < ' ' ? '-' : c).join('').slice(0, 200) || 'download' }
const downloads = list => { if (!Array.isArray(list) || !list.length) return; const out = []
  for (const e of list) { if (e?.type === 'resource' && is(e.resource)) { const bytes = contents(e.resource); if (!bytes) return; out.push({ name: nameOf(e.resource.uri, e.resource.name), type: typeof e.resource.mimeType === 'string' ? e.resource.mimeType : 'application/octet-stream', bytes }) }
    else if (e?.type === 'resource_link' && typeof e.uri === 'string') out.push({ name: nameOf(e.uri, e.name), uri: e.uri, type: typeof e.mimeType === 'string' ? e.mimeType : undefined }); else return }
  return out }
const no = t => { throw Object.assign(Error(t), { said: true }) }

customElements.define('x-mcp-app', class extends HTMLElement {
  static observedAttributes = ['data-stamp', 'data-aside', 'data-look']
  connectedCallback() { queueMicrotask(() => { if (this.isConnected && !this.box) this.begin() }) }
  disconnectedCallback() { queueMicrotask(() => { if (!this.isConnected) { this.bye(); this.box = undefined; this.replaceChildren() } }) }
  attributeChangedCallback(name) { if (!this.box) return; if (name === 'data-stamp') this.told(); if (name === 'data-aside' && this.dataset.aside === 'true') this.mode('inline'); this.changed() }
  get about() { return JSON.parse(this.dataset.app) }
  note(text) { this.bye(); this.replaceChildren(make(`<p class="rounded-lg border border-border px-3 py-2 text-muted-foreground text-xs">${esc(text)}</p>`)) }
  blank(text) { this.frame?.remove(); this.frame = undefined; this.box.append(make(`<p class="flex size-full items-center justify-center text-muted-foreground text-xs">${esc(text)}</p>`)) }
  async begin() {
    const a = this.about, item = this.dataset.item
    this.shown = 'inline'; this.high = FIRST; this.ready = this.sent = false; this.call = this.modes = this.last = undefined; this.busy = 0; this.waits = new Map()
    this.lane = make(`<div${a.prefersBorder === true ? ' class="box-content overflow-hidden rounded-lg border border-border"' : ''} style="height:${FIRST}px"><div${full ? ' popover="auto"' : ''} class="relative size-full overflow-hidden block! static! m-0 border-0 bg-transparent p-0 text-inherit"></div></div>`)
    this.replaceChildren(this.lane); this.box = this.lane.firstElementChild; this.wide = this.box.clientWidth
    this.eye = new ResizeObserver(([e]) => { this.wide = Math.round(e.contentRect.width) || this.wide; this.changed() }); this.eye.observe(this.box)
    this.box.addEventListener('toggle', e => { if (e.newState === 'closed') this.mode('inline') })
    this.box.addEventListener('focusout', e => { if (this.shown === 'fullscreen' && e.relatedTarget instanceof Node && !this.box.contains(e.relatedTarget)) this.mode('inline') })
    const turn = this.turn = {}
    let got; try { got = await ask('open', item, { document: crypto.randomUUID() }) } catch { if (this.turn === turn) this.blank(`Unable to load the ${a.server} app`); return }
    if (this.turn !== turn) return
    if (!got.proof) return this.note(`The ${a.server} app needs a newer T3 Code server on this environment. Update the server to use it.`)
    const src = new URL(got.url, baseAt('')); src.searchParams.set('t3-color-scheme', dark())
    const allow = [['camera', 'camera'], ['microphone', 'microphone'], ['geolocation', 'geolocation'], ['clipboardWrite', 'clipboard-write']].filter(([k]) => is(a.permissions?.[k])).map(([, v]) => v).join('; ')
    const f = this.frame = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms'); f.allow = allow; f.referrerPolicy = 'no-referrer'; f.title = `${a.server} app`; f.className = 'block w-full border-0 h-full'; f.style.colorScheme = dark(); f.src = src
    this.link(f, got.proof); this.box.append(f); this.told()
    ask('tool', item, { name: a.tool }).then(i => { if (this.turn === turn) { this.tool = i.tool; this.changed() } }, () => {})
  }
  // Only the document that knows the proof gets the port, and what it says counts once it answers that it is still there.
  link(f, proof) {
    let port, loaded, late, next = 0; const held = new Map(), end = why => { this.unlink?.(); if (why === 'missing') this.note(`The ${this.about.server} app needs a newer T3 Code server on this environment. Update the server to use it.`); else if (why) { this.mode('inline'); this.blank(`The ${this.about.server} app left its page and was stopped`) } }
    const hear = e => {
      if (!e.source || e.source !== f.contentWindow) return
      if (port) { if (held.size < 256) { held.set(next, e.data); port.postMessage({ alive: next++ }) } return }
      if (e.data?.t3 !== DOC || e.data?.proof !== proof || e.ports.length !== 1) { for (const p of e.ports) p.close(); return end('missing') }
      clearTimeout(late); port = e.ports[0]; port.onmessage = r => { if (r.data?.closed === true) return end('navigated'); const n = r.data?.alive; if (typeof n !== 'number' || !held.has(n)) return; const d = held.get(n); held.delete(n); this.hear(d) }
    }, load = () => { if (loaded) return end(port ? 'navigated' : 'missing'); loaded = true; if (!port) late = setTimeout(() => end('missing'), SOON) }
    addEventListener('message', hear); f.addEventListener('load', load)
    this.post = m => port?.postMessage({ message: m, origin: location.origin })
    this.unlink = () => { clearTimeout(late); removeEventListener('message', hear); f.removeEventListener('load', load); if (port) { port.onmessage = null; port.close(); port = undefined } held.clear(); this.post = () => {}; this.unlink = undefined; for (const w of this.waits.values()) w(); this.waits.clear() }
  }
  post() {}
  bye() { const f = this.frame, quit = this.unlink; this.turn = undefined; this.frame = undefined; this.eye?.disconnect(); if (quit) quit() }
  notify(method, params) { this.post({ jsonrpc: '2.0', method, params }) }
  context() {
    const big = this.shown === 'fullscreen', f = this.frame
    return { theme: dark(), styles: { variables: looks() }, displayMode: this.shown, availableDisplayModes: full ? ['inline', 'fullscreen'] : ['inline'], containerDimensions: big ? { width: f?.clientWidth || innerWidth, height: f?.clientHeight || innerHeight } : { width: this.wide, maxHeight: HIGH },
      platform: window.desktopBridge ? 'desktop' : 'web', locale: navigator.language, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, userAgent: 't3-code', deviceCapabilities: { touch: matchMedia('(pointer: coarse)').matches, hover: matchMedia('(hover: hover)').matches }, safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 }, ...(this.tool === undefined ? {} : { toolInfo: { tool: this.tool } }) }
  }
  changed() { if (this.frame) this.frame.style.colorScheme = dark(); if (!this.ready || !this.last) return; const now = this.context(), d = {}; for (const k of Object.keys(now)) if (JSON.stringify(now[k]) !== JSON.stringify(this.last[k])) d[k] = now[k]; this.last = now; if (Object.keys(d).length) this.notify('ui/notifications/host-context-changed', d) }
  // The call that made the app: what went in, and what came out once it is there.
  async told() { const turn = this.turn; let c; try { c = await ask('item', this.dataset.item) } catch { return } if (this.turn !== turn || !turn) return
    if (!this.sent) { if (!this.call?.result) this.call = c; this.tell(); return }
    if (this.call.result || !c.result) return; this.call = { ...this.call, result: c.result }; this.notify('ui/notifications/tool-result', result(c.result)) }
  tell() { if (!this.ready || !this.call || this.sent) return; this.sent = true; this.notify('ui/notifications/tool-input', { arguments: is(this.call.arguments) ? this.call.arguments : {} }); if (this.call.result) this.notify('ui/notifications/tool-result', result(this.call.result)) }
  mode(to) {
    if (!this.box || this.shown === to) return; this.shown = to; const big = to === 'fullscreen', b = this.box
    b.className = 'relative size-full overflow-hidden ' + (big ? 'fixed inset-0 m-0 flex h-dvh max-h-none w-dvw max-w-none flex-col border-0 bg-background p-0' : 'block! static! m-0 border-0 bg-transparent p-0 text-inherit'); b.toggleAttribute('data-mcp-app-fullscreen', big)
    if (big) { b.prepend(make(`<div data-chrome class="flex h-10 shrink-0 items-center justify-between border-border border-b px-3 text-sm"><span class="truncate">${esc(this.about.server)}</span><button type="button" data-act="mapp-own" aria-label="Exit full screen" class="grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-accent"><svg class="${worn()}size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art('minimize-2', '<path d="m14 10 7-7M20 10h-6V4M3 21l7-7M4 14h6v6"/>')}</svg></button></div>`)); b.querySelector('[data-chrome] button').onclick = () => this.mode('inline'); if (window.desktopBridge) b.style.paddingTop = 'env(titlebar-area-height, 0px)'; if (!b.matches(':popover-open')) b.showPopover() }
    else { b.querySelector('[data-chrome]')?.remove(); b.style.paddingTop = ''; if (full && b.matches(':popover-open')) b.hidePopover() }
    if (this.frame) this.frame.className = 'block w-full border-0 ' + (big ? 'min-h-0 flex-1' : 'h-full'); this.changed()
  }
  mine() { return document.activeElement === this.frame && navigator.userActivation?.isActive }
  asks(what, more) { this.mode('inline'); const f = this.frame; return ask(what, this.dataset.item, more).then(v => { if (this.frame !== f || !f) no('The app document was closed.'); return v }) }
  hear(d) {
    if (!is(d) || d.jsonrpc !== '2.0') return
    const id = isId(d.id) && typeof d.method === 'string' ? d.id : undefined, fail = (code, message) => this.post({ jsonrpc: '2.0', id, error: { code, message } })
    let json; try { json = JSON.stringify(d) } catch { if (id !== undefined) fail(-32602, 'Params must be JSON.'); return }
    if (bytesOf(json).length > 262144) { if (id !== undefined) fail(-32600, 'Message too large.'); return }
    if (typeof d.method !== 'string') { if (isId(d.id)) { const w = this.waits.get(String(d.id)); this.waits.delete(String(d.id)); w?.() } return }
    const p = is(d.params) ? JSON.parse(json).params : {}
    if (id === undefined) return this.news(d.method, p)
    const say = r => this.post({ jsonrpc: '2.0', id, result: r })
    const work = f => { if (this.busy >= 16) return fail(-32000, 'Too many requests in flight.'); this.busy++; f().then(r => { this.busy--; say(r) }, e => { this.busy--; e?.soft ? say({ isError: true }) : fail(-32000, e?.message?.trim() || 'Request failed.') }) }
    const item = this.dataset.item
    switch (d.method) {
      case 'ui/initialize': { const a = this.about; this.modes = Array.isArray(p.appCapabilities?.availableDisplayModes) ? p.appCapabilities.availableDisplayModes.filter(m => typeof m === 'string') : undefined; this.last = this.context()
        return say({ protocolVersion: VERSION, hostInfo: { name: 't3-code', version: '1' }, hostCapabilities: { openLinks: {}, serverTools: {}, serverResources: {}, logging: {}, message: { text: {} }, updateModelContext: { text: {}, structuredContent: {} }, downloadFile: {}, sandbox: { ...(a.csp ? { csp: a.csp } : {}), ...(a.permissions ? { permissions: a.permissions } : {}) } }, hostContext: this.last }) }
      case 'ping': return say({})
      case 'tools/call': { const args = p.arguments ?? {}; if (typeof p.name !== 'string' || !p.name.trim() || !is(args)) return fail(-32602, 'tools/call needs a tool name and object arguments.')
        return work(async () => { const how = await ask('may', item, { name: p.name }); if (!how.callable) no('This app cannot call that tool.'); if (!how.readOnly) await this.asks('allow', { name: how.title || p.name, args: JSON.stringify(args, null, 2) }); return result(await ask('run', item, { name: p.name, args })) }) }
      case 'resources/read': return typeof p.uri !== 'string' || !p.uri.trim() ? fail(-32602, 'resources/read needs a uri.') : work(() => ask('read', item, { uri: p.uri }))
      case 'ui/open-link': return typeof p.url !== 'string' || !/^https?:\/\//i.test(p.url) ? fail(-32602, 'Only http(s) links can be opened.') : work(async () => { if (!this.mine()) no('Links open only from a click in the app.'); await ask('link', item, { url: p.url }); return {} })
      case 'ui/message': { const list = Array.isArray(p.content) ? p.content : [p.content], texts = list.map(b => is(b) && b.type === 'text' && typeof b.text === 'string' ? b.text : undefined); if (p.role !== 'user' || !texts.length || texts.includes(undefined)) return fail(-32602, 'Only text messages from the user role are supported.')
        const text = texts.join('\n').trim(); return text ? work(async () => { await this.asks('send', { text }); await ask('say', item, { text }); return {} }) : fail(-32602, 'ui/message needs non-empty text.') }
      case 'ui/request-display-mode': { const can = typeof p.mode === 'string' && (full ? ['inline', 'fullscreen'] : ['inline']).includes(p.mode) && (!this.modes || this.modes.includes(p.mode)); if (!can || p.mode === this.shown) return say({ mode: this.shown })
        const other = document.querySelector('[data-mcp-app-fullscreen]'); if (p.mode === 'fullscreen' && (!this.mine() || performance.now() - touched < SOON || this.dataset.aside === 'true' || document.querySelector('[data-r=layer]')?.firstElementChild || (other && other !== this.box))) return say({ mode: this.shown }); this.mode(p.mode); return say({ mode: p.mode }) }
      case 'ui/update-model-context': return (p.content !== undefined && !Array.isArray(p.content)) || (p.structuredContent !== undefined && !is(p.structuredContent)) ? fail(-32602, 'Model context needs content blocks or an object of structured content.') : work(() => ask('tell', item, { more: { ...(p.content === undefined ? {} : { content: p.content }), ...(p.structuredContent === undefined ? {} : { structuredContent: p.structuredContent }) } }).then(() => ({})))
      case 'ui/download-file': { const files = downloads(p.contents); if (!files) return fail(-32602, 'ui/download-file needs embedded resources or resource links.')
        return work(async () => { try { await this.asks('save', { names: files.map(f => f.name).join(', ') }); for (const f of files) { let { bytes, type } = f; if (!bytes) { const c = (await ask('read', item, { uri: f.uri })).contents?.[0]; bytes = contents(c); if (typeof c?.mimeType === 'string') type = c.mimeType } if (!bytes) no(`${f.name} has no contents.`); if (bytes.length > 26214400) no(`${f.name} is too large to save.`); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: type ?? 'application/octet-stream' })); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000) } return {} } catch (e) { if (e?.said) e.soft = true; throw e } }) }
      default: return fail(-32601, `Method not found: ${d.method}`)
    }
  }
  news(method, p) {
    if (method === 'ui/notifications/initialized' && !this.ready) { this.ready = true; this.tell(); this.changed() }
    else if (method === 'ui/notifications/size-changed' && this.shown === 'inline' && Number.isFinite(p.height)) { this.high = Math.round(Math.min(HIGH, Math.max(LOW, p.height))); this.lane.style.height = this.high + 'px' }
    else if (method === 'ui/notifications/request-teardown') { if (this.shown === 'fullscreen') return this.mode('inline'); const f = this.frame; this.wrap().then(() => { if (this.frame === f && f) this.closed() }) }
  }
  // An app may still save something before its page goes.
  wrap() { return new Promise(ok => { if (!this.ready) return ok(); const id = `t3-host-${++count}`, late = setTimeout(done, 2000); function done() { clearTimeout(late); ok() } this.waits.set(id, done); this.post({ jsonrpc: '2.0', id, method: 'ui/resource-teardown', params: {} }) }) }
  closed() { this.bye(); const row = make(`<div class="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-muted-foreground text-xs"><span>The ${esc(this.about.server)} app was closed</span><button type="button" data-act="mapp-own" data-slot="button" class="${esc(this.dataset.button)}">Show app</button></div>`); row.querySelector('button').onclick = () => { this.box = undefined; this.begin() }; this.replaceChildren(row) }
})
// The page's own look changes with the theme and the reader's choices.
new MutationObserver(() => { for (const e of document.querySelectorAll('x-mcp-app')) e.changed?.() }).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
