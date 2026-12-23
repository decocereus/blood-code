// Moves bytes between Blood and the browser. What is sent, shown or kept is decided in Blood.
const SVG = 'http://www.w3.org/2000/svg'
export async function boot(wasm, { root, send, on = {} }) {
  const { instance } = await WebAssembly.instantiate(wasm, {}), x = { ...instance.exports }
  // Once Blood stopped, what it holds can not be trusted: nothing calls it again, and `on.dead` puts a new copy in its place.
  let dead = false
  for (const k in x) if (k.startsWith('hemo_')) { const f = x[k]; x[k] = (...a) => { if (dead) return 0; try { return f(...a) } catch (e) { if (!dead) { dead = true; on.dead?.(e) } return 0 } } }
  const h = x.hemo_open()
  const enc = new TextEncoder(), dec = new TextDecoder(), nodes = new Map([[1, root]]), stats = { frames: 0, ms: 0, max: 0, patches: 0 }
  const alloc = n => x.blood_alloc(n || 1, 16) >>> 0, free = (p, n) => x.blood_free(p, n || 1)
  const give = (fn, s) => { const b = typeof s === 'string' ? enc.encode(s) : s, p = alloc(b.length); new Uint8Array(x.memory.buffer).set(b, p); try { return fn(h, p, b.length) } finally { free(p, b.length) } }
  const drop = n => { if (n._id) nodes.delete(n._id); for (let c = n.firstChild; c; c = c.nextSibling) drop(c) }
  const put = (n, parent, prev) => { const p = nodes.get(parent), before = prev ? nodes.get(prev).nextSibling : p.firstChild; if (n !== before) p.insertBefore(n, before) }
  // Text from a model reaches the page through here, so nothing that runs code may pass.
  const set = (e, name, value) => { if (/^on/i.test(name) || (/^(href|src|xlink:href|action|formaction)$/i.test(name) && /^\s*(javascript|vbscript|data:text)/i.test(value))) return; e.setAttribute(name, value) }
  // An event fired while patches go in (a focus, words put into the message box) has its own patches: they wait for these.
  let busy = false
  const drain = () => { if (busy) return; busy = true; try { while (apply()); } finally { busy = false } }
  function apply() {
    const n = x.hemo_poll(h) >>> 0; if (!n) return false
    const p = alloc(n); x.hemo_read(h, p, n); const u = new Uint8Array(x.memory.buffer, p, n).slice(), v = new DataView(u.buffer); free(p, n)
    let i = 0; const num = () => { const k = v.getUint32(i, true); i += 4; return k }, str = () => { const l = num(), s = dec.decode(u.subarray(i, i + l)); i += l; return s }
    while (i < n) {
      const tag = String.fromCharCode(u[i++]); stats.patches++
      if (tag === 'n') { const id = num(), parent = num(), prev = num(), name = str(), up = nodes.get(parent), svg = name === 'svg' || (up.namespaceURI === SVG && up.localName !== 'foreignObject'), e = svg ? document.createElementNS(SVG, name) : document.createElement(/^(script|iframe|object|embed|base|meta|link)$/i.test(name) ? 'span' : name); e._id = id; nodes.set(id, e); put(e, parent, prev) }
      else if (tag === 't') { const id = num(), parent = num(), prev = num(), e = document.createTextNode(str()); e._id = id; nodes.set(id, e); put(e, parent, prev) }
      else if (tag === 'x') { const id = num(); nodes.get(id).data = str() }
      else if (tag === 'a') { const id = num(), name = str(); set(nodes.get(id), name, str()) }
      else if (tag === 'd') { const id = num(); nodes.get(id).removeAttribute(str()) }
      else if (tag === 'r') { const e = nodes.get(num()); drop(e); e.remove() }
      else if (tag === 'm') { const id = num(), parent = num(); put(nodes.get(id), parent, num()) }
      else { stats.patches--; const a = str(), b = str(); if (tag === 'S') send(a); else on[tag]?.(a, b) }
    }
    return true
  }
  const timed = f => { const t = performance.now(), r = f(); drain(); const d = performance.now() - t; stats.frames++; stats.ms += d; stats.max = Math.max(stats.max, d); return r }
  return {
    stats, nodes, exports: x, handle: h, timed, drain, start: nonce => timed(() => give(x.hemo_start, nonce)), tick: () => timed(() => x.hemo_tick(h, Date.now(), -new Date().getTimezoneOffset())),
    event: (name, id = '', value = '') => timed(() => give(x.hemo_event, `${name}\n${id}\n${value}`)),
    frame: s => { if (!dead && !timed(() => give(x.hemo_frame, s))) !dead && on.E?.('bad frame ' + String(s).slice(0, 200)) },
  }
}
