// The program: blood-code.wasm, and the part most visits need late or never, in a file of its own that `rest` of the first one names
// (tools/split.mjs). A build without that part is whole, and `rest` is undefined.
const V = new URL(import.meta.url).search, compile = async (url, more) => {
  const r = await fetch(new URL(url + V, import.meta.url), more); if (!r.ok) throw Object.assign(Error(`${url}: ${r.status}`), { gone: r.status < 500 })
  // Only a server that says it is WebAssembly can have it compiled while it comes.
  if (WebAssembly.compileStreaming && /^application\/wasm/.test(r.headers.get('content-type') ?? '')) return WebAssembly.compileStreaming(r)
  return WebAssembly.compile(await r.arrayBuffer())
}
const nap = ms => new Promise(done => { setTimeout(done, ms); addEventListener('online', done, { once: true }) })
// Until it is there, however long the network is away. Only a file that is not what it should be ends it: the server has another build by now.
const late = async url => { for (let n = 0; ; n++) try { return await compile(url, { priority: 'low' }) } catch (e) { if (e.gone || e instanceof WebAssembly.CompileError || n > 40) throw e; await nap(Math.min(15e3, 500 * 2 ** n)) } }
export async function load() {
  const first = await compile('./blood-code.wasm'), name = WebAssembly.Module.customSections(first, 'rest')[0]; let rest
  return { first, rest: name && (() => rest ??= late('./' + new TextDecoder().decode(name))) }
}
const LATE = Symbol('late'), missing = () => { throw LATE }, stand = { 'placeholder.deferred': new Proxy({}, { get: () => missing }) }

/**
 * Runs the program with what is there of it. `x` is what it offers, `x.put` the only way to write into its memory.
 * It takes nothing from outside but what goes through here, so a call that needs the late part is not lost: when the part is there a new copy
 * hears everything again up to that call, stands exactly where the old one stood, and goes on. Until then `held()` is true and every call answers 0.
 */
export async function run({ first, rest }, { dead, back, stale }) {
  let raw = (await WebAssembly.instantiate(first, stand)).exports, log = rest && [], waits = null, over = false
  const x = { memory: raw.memory, put: (p, b) => { if (waits || over) return; const u = new Uint8Array(b.buffer, b.byteOffset, b.byteLength); new Uint8Array(raw.memory.buffer, p, u.length).set(u); log?.push(['', p, u.slice()]) } }
  const join = async to => { await WebAssembly.instantiate(await rest(), { primary: to }) }
  const stop = e => { if (!over) { over = true; log = null; dead?.(e) } return 0 }
  // The late part cannot be had: the page starts again with what the server has now, or stops if that did not help before.
  const lost = e => { if (stale?.(e)) { over = true; log = null; return 0 } return stop(e) }
  const again = async () => {
    const [name, args] = log.pop(), next = (await WebAssembly.instantiate(first, stand)).exports; await join(next)
    for (const [k, a, b] of log) if (!k) new Uint8Array(next.memory.buffer).set(b, a); else if (k === 'blood_alloc' || k === 'blood_code_open' ? next[k](...a) !== b : (next[k](...a), false)) throw Error('the late part of the program does not fit')
    raw = next; x.memory = next.memory; log = waits = null
    // What waits to be read is asked for again anyway.
    back(() => { if (name !== 'blood_code_poll' && name !== 'blood_code_read') x[name](...args) })
  }
  for (const k in raw) if (k.startsWith('blood_')) x[k] = (...a) => {
    if (waits) return 0; if (over && k.startsWith('blood_code_')) return 0
    const at = log?.push([k, a]); try { const v = raw[k](...a); if (at) log[at - 1][2] = v; return v } catch (e) {
      if (e !== LATE) return stop(e); if (!log) return lost(Error('A part of Blood Code could not be loaded.'))
      waits = again().catch(e => { waits = null; if (!over) e instanceof WebAssembly.RuntimeError ? stop(e) : lost(e) }); return 0
    }
  }
  // It is asked for once the page is there and quiet, so that it takes no time from the first conversation. Nothing has to be written down from then on.
  const whole = () => { if (rest) setTimeout(() => (window.requestIdleCallback ?? setTimeout)(join1), 1500) }, join1 = () => { if (rest && log && !waits) join(raw).then(() => { if (!waits) log = null }, () => { if (!waits) log = null }) }
  return { x, held: () => !!waits, gone: () => over, whole, ready: async () => { while (waits) await waits } }
}
