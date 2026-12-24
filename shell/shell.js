// Moves bytes between Blood and the browser. What is sent, shown or kept is decided in Blood.
const SVG = 'http://www.w3.org/2000/svg'
export async function boot(wasm, { root, send, on = {} }) {
  const res = await WebAssembly.instantiate(wasm, {})
  const instance = res instanceof WebAssembly.Instance ? res : res.instance
  const x = { ...instance.exports }
  // Once Blood stopped, what it holds can not be trusted: nothing calls it again, and `on.dead` puts a new copy in its place.
  let dead = false
  for (const k in x) if (k.startsWith('blood_code_')) { const f = x[k]; x[k] = (...a) => { if (dead) return 0; try { return f(...a) } catch (e) { if (!dead) { dead = true; on.dead?.(e) } return 0 } } }
  const h = x.blood_code_open()
  const enc = new TextEncoder(), dec = new TextDecoder(), nodes = new Map([[1, root]]), stats = { frames: 0, ms: 0, max: 0, patches: 0 }
  const alloc = n => x.blood_alloc(n || 1, 16) >>> 0, free = (p, n) => x.blood_free(p, n || 1)
  // Persistent JS<->WASM scratch buffers avoid 2 FFI alloc/free calls on every keystroke, event, and small patch.
  const SCRATCH = 65536
  let inPtr = alloc(SCRATCH), outPtr = alloc(SCRATCH)
  const give = (fn, s) => {
    if (typeof s === 'string' && s.length * 3 <= SCRATCH) {
      const { written } = enc.encodeInto(s, new Uint8Array(x.memory.buffer, inPtr, SCRATCH))
      return fn(h, inPtr, written)
    }
    const b = typeof s === 'string' ? enc.encode(s) : s
    if (b.length <= SCRATCH) {
      new Uint8Array(x.memory.buffer, inPtr, b.length).set(b)
      return fn(h, inPtr, b.length)
    }
    const p = alloc(b.length); new Uint8Array(x.memory.buffer).set(b, p); try { return fn(h, p, b.length) } finally { free(p, b.length) }
  }
  // The drawings of the icon library, parsed once each and copied for every place that shows one. They are Blood's for as long as `h` is:
  // a new `Dom` sends them again. A copy and not a <use>: that costs the browser more, and no rule reaches into it from around the icon.
  const icons = new Map()
  const drop = n => { if (n._id) nodes.delete(n._id); for (let c = n.firstChild; c; c = c.nextSibling) drop(c) }
  const put = (n, parent, prev) => { const p = nodes.get(parent), before = prev ? nodes.get(prev).nextSibling : p.firstChild; if (n !== before) p.insertBefore(n, before) }
  // Text from a model reaches the page through here, so nothing that runs code may pass.
  const set = (e, name, value) => { if (/^on/i.test(name) || (/^(href|src|xlink:href|action|formaction)$/i.test(name) && /^\s*(javascript|vbscript|data:text)/i.test(value))) return; e.setAttribute(name, value) }
  // An event fired while patches go in (a focus, words put into the message box) has its own patches: they wait for these.
  let busy = false, ghostCleared = false
  const drain = () => { if (busy) return; busy = true; try { while (apply()); if (!ghostCleared && root.firstElementChild) { ghostCleared = true; window.__bloodGhostClear?.() } } finally { busy = false } }
  // Nothing else writes in here while patches are read: `busy` sees to it.
  const page = new Uint8Array(SCRATCH * 4), pageView = new DataView(page.buffer)
  function apply() {
    const n = x.blood_code_poll(h) >>> 0; if (!n) return false
    // Everything is copied out of Blood's memory first: what is called below may make it grow, and then no view of it is good any more.
    const p = n <= SCRATCH ? outPtr : alloc(n), u = n <= page.length ? page : new Uint8Array(n), v = u === page ? pageView : new DataView(u.buffer)
    x.blood_code_read(h, p, n); u.set(new Uint8Array(x.memory.buffer, p, n)); if (p !== outPtr) free(p, n)
    let i = 0; const num = () => { const k = v.getUint32(i, true); i += 4; return k }, str = () => { const l = num(), s = dec.decode(u.subarray(i, i + l)); i += l; return s }
    while (i < n) {
      const tag = String.fromCharCode(u[i++]); stats.patches++
      if (tag === 'n') { const id = num(), parent = num(), prev = num(), name = str(), up = nodes.get(parent), svg = name === 'svg' || (up.namespaceURI === SVG && up.localName !== 'foreignObject'), e = svg ? document.createElementNS(SVG, name) : document.createElement(/^(script|iframe|object|embed|base|meta|link)$/i.test(name) ? 'span' : name); e._id = id; nodes.set(id, e); put(e, parent, prev) }
      else if (tag === 't') { const id = num(), parent = num(), prev = num(), e = document.createTextNode(str()); e._id = id; nodes.set(id, e); put(e, parent, prev) }
      else if (tag === 'x') { const id = num(); nodes.get(id).data = str() }
      else if (tag === 'a') { const id = num(), name = str(); set(nodes.get(id), name, str()) }
      // A drawing of the icon library and its name in Blood, never words from outside. It comes before anything shows it.
      else if (tag === 'I') { const name = str(), g = document.createElementNS(SVG, 'g'); g.innerHTML = str(); icons.set(name, g.firstChild) }
      else if (tag === 'h') { const e = nodes.get(num()), art = icons.get(str()); if (art) e.replaceChildren(art.cloneNode(true)); else e.replaceChildren() }
      else if (tag === 'd') { const id = num(); nodes.get(id).removeAttribute(str()) }
      else if (tag === 'r') { const e = nodes.get(num()); drop(e); e.remove() }
      else if (tag === 'm') { const id = num(), parent = num(); put(nodes.get(id), parent, num()) }
      else { stats.patches--; const a = str(), b = str(); if (tag === 'S') send(a); else on[tag]?.(a, b) }
    }
    return true
  }
  const timed = f => { const t = performance.now(), r = f(); drain(); const d = performance.now() - t; stats.frames++; stats.ms += d; stats.max = Math.max(stats.max, d); return r }
  const api = {
    stats, nodes, exports: x, handle: h, timed, drain, start: nonce => timed(() => give(x.blood_code_start, nonce)), tick: () => timed(() => x.blood_code_tick(h, Date.now(), -new Date().getTimezoneOffset())),
    event: (name, id = '', value = '') => timed(() => give(x.blood_code_event, `${name}\n${id}\n${value}`)),
    // Several that came together are taken in one after another and drawn once.
    frames: list => { if (list.length === 1) return api.frame(list[0]); if (!dead) timed(() => { for (const s of list) if (!give(x.blood_code_hear, s)) !dead && on.E?.('bad frame ' + String(s).slice(0, 200)); x.blood_code_show(h) }) },
    frame: s => { if (!dead && !timed(() => give(x.blood_code_frame, s))) !dead && on.E?.('bad frame ' + String(s).slice(0, 200)) },
  }
  return api
}
