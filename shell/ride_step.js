// Carries bytes between ride.wasm and whoever draws or plays them. As a worker named ride-step it runs one of three jobs on its own thread:
// `blood` the burst, `skin` what is seen of it, `tide` the boat on its sea, `ear` every sound. What happens in them is decided in ride/src.
export const load = async bytes => { const x = (await WebAssembly.instantiate(bytes, {})).instance.exports; x.__wasm_call_ctors?.(); return x }
const room = x => { const at = n => x.blood_alloc(n * 4, 16) >>> 0, f = (p, n) => new Float32Array(x.memory.buffer, p, n); return { at, f } }
export function Blood(x) {
  const { at, f } = room(x), NF = x.flood_floats(), NC = x.flood_cells(), S = 228 * 144 * 32, L = 228 * 144, w = at(NF), cells = at(NC), mind = at(8), thick = at(S * 2), vox = x.blood_alloc(S, 16) >>> 0, flat = x.blood_alloc(L, 16) >>> 0
  return { get t() { return f(mind, 1)[0] }, get all() { const n = f(w, 1)[0]; return f(w, 64 + n * 7) }, set all(v) { f(w, v.length).set(v) }, start: (px, py) => x.blood_empty(w, NF, cells, NC, mind, 8, px, py), step: (m, rounds = 20) => x.blood_flow(w, NF, cells, NC, mind, 8, m?.x ?? -9000, m?.y ?? -9000, rounds),
    look: () => { x.flood_skin(w, NF, thick, S * 2, vox, S, flat, L, 2.45); return { vox: new Uint8Array(x.memory.buffer, vox, S), flat: new Uint8Array(x.memory.buffer, flat, L) } } }
}
export function Tide(x) {
  const { at, f } = room(x), N = 262144, R = 131072, all = [[at(N), N], [at(N), N], [at(N), N], [at(R), R], [at(24), 24], [at(12), 12]], args = all.flat(), [, , sea, ring, boat, mind] = all.map(a => a[0])
  return { get t() { return f(mind, 1)[0] }, set t(v) { f(mind, 1)[0] = v }, start: () => x.tide_start(...args), step: dt => x.tide_step(...args, dt),
    look: () => { const m = f(mind, 12); return { sea: f(sea, N), ring: f(ring + m[2] * R * 2, R / 2), boat: Array.from(f(boat, 24)), home: m[1], big: Array.from(m.subarray(5, 9)), t: m[0] } } }
}
if (self.name === 'ride-step') {
  let job, sim, x, zero = 0, dt = 1 / 60, from = 0, to = 0, free = [], mouse = null, slow = 0, port, next = null
  const now = () => (performance.timeOrigin + performance.now() - zero) / 1000 - from
  const tick = () => {
    const t = now()
    // Always one step ahead of the picture. Whoever was held up goes on from here instead of racing after it.
    if (sim.t <= t) {
      if (job === 'tide' && t - sim.t > .25) sim.t = t - dt
      const a = performance.now(); if (job === 'tide') sim.step(dt); else { sim.step(mouse, slow > 13 ? 11 : 20); if (t - sim.t < .3 && t - sim.t > dt) sim.step(mouse, 11) }
      slow += (performance.now() - a - slow) * .1
      if (job === 'tide') { const l = sim.look(), old = free.pop(), sea = old?.[0] ?? new Float32Array(262144), ring = old?.[1] ?? new Float32Array(65536); sea.set(l.sea); ring.set(l.ring); postMessage({ ...l, sea, ring, slow }, [sea.buffer, ring.buffer]) }
      else { const all = sim.all.slice(); port.postMessage({ all, t: sim.t }, [all.buffer]); postMessage({ slow }) }
    }
    if (t < to) setTimeout(tick, Math.max(0, (sim.t - now()) * 1000 - .5))
  }
  // Only ever the newest blood gets its skin.
  const coat = () => { if (!next) return; const { all, t } = next, a = performance.now(); next = null; sim.all = all; const l = sim.look(), [vox, flat] = free.pop() ?? [new Uint8Array(l.vox.length), new Uint8Array(l.flat.length)]; vox.set(l.vox); flat.set(l.flat); slow += (performance.now() - a - slow) * .1; postMessage({ vox, flat, t, slow }, [vox.buffer, flat.buffer]) }
  onmessage = async ({ data: d }) => {
    if (d.job === 'hear') {
      x = await load(d.wasm); const { at, f } = room(x), p = at(4096), n = x.ride_score(-1, 99, p, 4096), notes = Array.from({ length: n }, (_, i) => Array.from(f(p + i * 16, 4))), beds = [[], [], []], step = .05
      for (let t = 0; t < d.end; t += step) { x.ride_now(t, p, 12); const v = f(p + 8, 3); beds.forEach((b, i) => b.push(v[i])) }
      const ways = Array.from({ length: 12 }, (_, i) => x.ride_ways(i)); postMessage({ notes, ways, beds: beds.map(b => new Float32Array(b)) })
      // In the order they are needed.
      const wanted = [...new Set(notes.map(q => q[1] + '/' + (x.ride_ways(q[1]) > 1 ? q[3] : 0)))]; wanted.splice(6, 0, '9/0'); wanted.push('10/0', '11/0')
      for (const id of wanted) { const [voice, way] = id.split('/').map(Number), many = Math.round(x.ride_long(voice) * d.rate), q = at(many); f(q, many).fill(0); x.ride_voice(voice, q, many, d.rate, way); const sound = f(q, many).slice(); x.blood_free(q, many * 4); postMessage({ id, sound }, [sound.buffer]) }
      return close()
    }
    if (d.job) { job = d.job; port = d.port; x = await load(d.wasm); sim = job === 'tide' ? Tide(x) : Blood(x); sim.start(...(d.at ?? [])); from = d.from ?? 0; to = d.to - from; if (job === 'skin') port.onmessage = e => { if (!next) setTimeout(coat); next = e.data }; postMessage({ ready: 1 }) }
    else if (d.zero) { zero = d.zero; dt = job === 'tide' ? d.dt : 1 / 60; setTimeout(tick, Math.max(0, (sim.t - now()) * 1000)) }
    else if (d.back) free.push(d.back)
    else if ('mouse' in d) mouse = d.mouse
  }
}
