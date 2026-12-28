// Moves bytes between Blood and the browser. What is sent, shown or kept is decided in Blood.
import { run } from './program.js'
const SVG = 'http://www.w3.org/2000/svg'
export async function boot(program, { root, send, on = {} }) {
  // Once Blood stopped, what it holds can not be trusted: nothing calls it again, and `on.dead` puts a new copy in its place.
  // While it waits for its late part, what is told to it stays here in order.
  let queue = []
  const { x, held: paused, gone, whole, ready } = await run(program, { dead: e => on.dead?.(e), stale: e => on.stale?.(e), back: go => { timed(go); const list = queue; queue = []; for (const f of list) f(); dispatchEvent(new Event('resize')) } })
  const told = f => paused() ? void queue.push(f) : f()
  // What was typed last in a field while it waited stands there, whatever the program put into it as it caught up.
  const typed = new Map(), again = (name, value) => {
    const e = place(name, 'data-input'); if (!e || typeof value !== 'string' || (e.pen ? e.pen.said() : e.value ?? value) === value) return
    const on = e.contains(document.activeElement); if (!e.pen) e.value = value; else { e.pen.set(value); if (on) e.pen.end() }
  }
  const h = x.blood_code_open()
  const enc = new TextEncoder(), dec = new TextDecoder(), nodes = new Map([[1, root]]), stats = { frames: 0, ms: 0, max: 0, patches: 0 }
  const alloc = n => x.blood_alloc(n || 1, 16) >>> 0, free = (p, n) => x.blood_free(p, n || 1)
  // Persistent JS<->WASM scratch buffers avoid 2 FFI alloc/free calls on every keystroke, event, and small patch.
  const SCRATCH = 65536
  const inPtr = alloc(SCRATCH), outPtr = alloc(SCRATCH), words = new Uint8Array(SCRATCH)
  const give = (fn, s) => {
    if (typeof s === 'string' && s.length * 3 <= SCRATCH) {
      const { written } = enc.encodeInto(s, words); x.put(inPtr, words.subarray(0, written))
      return fn(h, inPtr, written)
    }
    const b = typeof s === 'string' ? enc.encode(s) : s
    if (b.length <= SCRATCH) {
      x.put(inPtr, b)
      return fn(h, inPtr, b.length)
    }
    const p = alloc(b.length); x.put(p, b); try { return fn(h, p, b.length) } finally { free(p, b.length) }
  }
  // The drawings of the icon library, parsed once each and copied for every place that shows one. They are Blood's for as long as `h` is:
  // a new `Dom` sends them again. A copy and not a <use>: that costs the browser more, and no rule reaches into it from around the icon.
  // `said` are the long classes and drawings Blood gave a number, for as long.
  const icons = new Map(), said = [], regions = new Map()
  // How many elements carry each of these, which only Blood writes and which most of the time nothing has. Scripts look for them on every change, and this answers without a look through the page.
  const rare = new Map(['git-dialog', 'git-tall', 'git-since', 'echo', 'echo-command', 'approval-scroll', 'thread-now-line', 'work-focus', 'work-rest', 'work-mid', 'work-clip', 'work-tall', 'work-level', 'work-menu', 'work-first', 'work-of'].map(n => ['data-' + n, 0]))
  const wear = (e, name, on) => { const has = e._rare?.has(name) ?? false; if (on === has) return; if (on) (e._rare ??= new Set()).add(name); else e._rare.delete(name); rare.set(name, rare.get(name) + (on ? 1 : -1)) }
  const drop = n => { if (n._id) nodes.delete(n._id); if (n._rare) for (const k of [...n._rare]) wear(n, k, false); if (n._place && regions.get(n._place) === n) regions.delete(n._place); for (let c = n.firstChild; c; c = c.nextSibling) drop(c) }
  const put = (n, parent, prev) => { const p = nodes.get(parent), before = prev ? nodes.get(prev).nextSibling : p.firstChild; if (n !== before) p.insertBefore(n, before) }
  // A new element is filled before it goes on the page. The browser looks around for rules at every attribute of what is there already.
  let held = null, heldIn = 0, heldAfter = 0
  const land = () => { if (held) { const e = held; held = null; put(e, heldIn, heldAfter) } }
  const add = (e, up, parent, prev) => { if (held && held.contains(up)) return put(e, parent, prev); land(); if (e.nodeType === 1 && up.isConnected) { held = e; heldIn = parent; heldAfter = prev } else put(e, parent, prev) }
  // Text from a model reaches the page through here, so nothing that runs code may pass.
  const set = (e, name, value) => { if (/^on/i.test(name) || (/^(href|src|xlink:href|action|formaction)$/i.test(name) && /^(javascript|vbscript|data:text)/i.test(value.replace(/^[\0-\x20]+|[\t\n\r]/g, '')))) return; if (name === 'data-r' || (name === 'data-input' && value === 'draft')) { e._place = name + value; regions.set(e._place, e) } if (rare.has(name)) wear(e, name, true); e.setAttribute(name, value) }
  // An event fired while patches go in (a focus, words put into the message box) has its own patches: they wait for these.
  let busy = false, ghostCleared = false
  const drain = () => { if (busy) return; busy = true; try { while (apply()); land(); if (!ghostCleared && root.firstElementChild) { ghostCleared = true; window.__bloodGhostClear?.(); whole() } window.__bloodGhostSeen?.(region('list')) } finally { busy = false } }
  // Nothing else writes in here while patches are read: `busy` sees to it.
  const page = new Uint8Array(SCRATCH * 4), pageView = new DataView(page.buffer)
  // One piece of what Blood wrote. Each ends where a patch ends, but an element may still be filled by the next one: `drain` puts the last one on the page.
  function apply() {
    const n = x.blood_code_poll(h) >>> 0; if (!n) return false
    // Everything is copied out of Blood's memory first: what is called below may make it grow, and then no view of it is good any more.
    const p = n <= SCRATCH ? outPtr : alloc(n), u = n <= page.length ? page : new Uint8Array(n), v = u === page ? pageView : new DataView(u.buffer)
    x.blood_code_read(h, p, n); u.set(new Uint8Array(x.memory.buffer, p, n)); if (p !== outPtr) free(p, n)
    let i = 0; const num = () => { const k = v.getUint32(i, true); i += 4; return k }, str = () => { const l = num(), s = dec.decode(u.subarray(i, i + l)); i += l; return s }
    while (i < n) {
      const tag = String.fromCharCode(u[i++]); stats.patches++
      if (tag === 'n') { const id = num(), parent = num(), prev = num(), name = str(), up = nodes.get(parent), svg = name === 'svg' || (up.namespaceURI === SVG && up.localName !== 'foreignObject'), e = svg ? document.createElementNS(SVG, name) : document.createElement(/^(script|iframe|object|embed|base|meta|link)$/i.test(name) ? 'span' : name); e._id = id; nodes.set(id, e); add(e, up, parent, prev) }
      else if (tag === 't') { const id = num(), parent = num(), prev = num(), e = document.createTextNode(str()); e._id = id; nodes.set(id, e); add(e, nodes.get(parent), parent, prev) }
      else if (tag === 'x') { const id = num(); nodes.get(id).data = str() }
      else if (tag === 'a') { const id = num(), name = str(); set(nodes.get(id), name, str()) }
      else if (tag === 'w') { const at = num(); said[at] = str() }
      else if (tag === 'c') { const e = nodes.get(num()); e.setAttribute('class', said[num()]) }
      else if (tag === 'p') { const e = nodes.get(num()); e.setAttribute('d', said[num()]) }
      // A drawing of the icon library and its name in Blood, never words from outside. It comes before anything shows it.
      else if (tag === 'I') { const name = str(), g = document.createElementNS(SVG, 'g'); g.innerHTML = str(); icons.set(name, g.firstChild) }
      else if (tag === 'h') { const e = nodes.get(num()), art = icons.get(str()); if (art) e.replaceChildren(art.cloneNode(true)); else e.replaceChildren() }
      else if (tag === 'd') { const e = nodes.get(num()), name = str(); if (rare.has(name)) wear(e, name, false); e.removeAttribute(name) }
      else if (tag === 'r') { land(); const e = nodes.get(num()); drop(e); e.remove() }
      else if (tag === 'm') { land(); const id = num(), parent = num(); put(nodes.get(id), parent, num()) }
      else { land(); stats.patches--; const a = str(), b = str(); if (tag === 'S') send(a); else on[tag]?.(a, b) }
    }
    return true
  }
  // A place of the page by its `data-r`, and the message box by its `data-input`, without looking through the page for them: scripts ask on every key and every change.
  const place = (name, by = 'data-r') => { const e = regions.get(by + name); return e && e.isConnected && e.getAttribute(by) === name ? e : document.querySelector(`[${by}="${name}"]`) }
  // The place if Blood has it on the page now, else nothing: no look through the page.
  const region = name => { const e = regions.get('data-r' + name); return e?.isConnected ? e : null }
  // True when nothing on the page can match `s`, a list of selectors that each need one of the rare attributes.
  const needs = new Map(), nowhere = s => { let l = needs.get(s); if (!l) needs.set(s, l = (s.includes('(') ? [s.slice(0, s.indexOf('('))] : s.split(',')).map(p => [...p.matchAll(/\[(data-[\w-]+)/g)].map(m => m[1]).filter(n => rare.has(n)))); return l.every(p => p.some(n => !rare.get(n))) }
  const timed = f => { const t = performance.now(), r = f(); drain(); const d = performance.now() - t; stats.frames++; stats.ms += d; stats.max = Math.max(stats.max, d); return r }
  const bad = s => { if (!gone() && !paused()) on.E?.('bad frame ' + String(s).slice(0, 200)) }
  const api = {
    stats, nodes, place, region, nowhere, exports: x, handle: h, timed, drain, ready, start: nonce => told(() => timed(() => give(x.blood_code_start, nonce))), tick: () => told(() => timed(() => x.blood_code_tick(h, Date.now(), -new Date().getTimezoneOffset()))),
    event: (name, id = '', value = '') => {
      const say = () => timed(() => {
        if (typeof value === 'string') return give(x.blood_code_event, `${name}\n${id}\n${value}`)
        const head = enc.encode(`${name}\n${id}\n`), all = new Uint8Array(head.length + value.length); all.set(head); all.set(value, head.length); return give(x.blood_code_event, all)
      })
      if (!paused()) return say()
      const me = {}; typed.set(name, me); queue.push(() => { if (typed.get(name) === me) { typed.delete(name); again(name, value) } say() })
    },
    // Several that came together are taken in one after another and drawn once.
    frames: list => {
      if (list.length === 1) return api.frame(list[0]); if (gone()) return
      told(() => timed(() => { for (const [i, s] of list.entries()) { if (paused()) return void queue.push(() => i < list.length - 1 ? api.frames(list.slice(i)) : api.frame(s)); if (!give(x.blood_code_hear, s)) bad(s) } told(() => { x.blood_code_show(h) }) }))
    },
    frame: s => { if (!gone()) told(() => { if (!timed(() => give(x.blood_code_frame, s))) bad(s) }) },
    // The same from a machine that is not in use.
    far: b => told(() => timed(() => give(x.blood_code_far, b))),
  }
  return api
}
