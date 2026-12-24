// The pen of Blood Icons. A line drawing goes in; torn strokes, the room they enclose and their loose pieces come out.
import { along, elements, parse, path, type Sub } from "./geo.ts"
import { body, part } from "./moves.ts"
type P = [number, number]
const U = 10, PAD = 2, N = (24 + 2 * PAD) * U, S = N * N, TOL = .07, G = 20
const W = 1.6, SWELL = .3, TAPER = .25, WEB = .4, SAG = .1, ROUGH = .17, GRAIN = .8, FILL = .34
const gx = (x: number) => (x + PAD) * U
function noise(seed: number) { const h = (x: number, y: number) => { let n = (x * 374761393 + y * 668265263 + seed * 144665) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295 * 2 - 1 }
  const s = (t: number) => t * t * (3 - 2 * t); return (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v } }
const hash = (t: string) => { let h = 7; for (const c of t) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return h >>> 0 }
// Squared distance to the nearest set cell (Felzenszwalb).
function edt(on: (i: number) => boolean): Float32Array { const INF = 1e9, g = new Float32Array(S); for (let i = 0; i < S; i++) g[i] = on(i) ? 0 : INF
  const f = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1)
  const run = (o: number, st: number) => { for (let q = 0; q < N; q++) f[q] = g[o + q * st]; let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF
    for (let q = 1; q < N; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r) } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF }
    k = 0; for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; g[o + q * st] = (q - v[k]) ** 2 + f[v[k]] } }
  for (let x = 0; x < N; x++) run(x, N); for (let y = 0; y < N; y++) run(y * N, 1); for (let i = 0; i < S; i++) g[i] = Math.sqrt(g[i]) / U; return g }
function blur(a: Float32Array, r: number) { const s = r * U, k: number[] = [], h = Math.ceil(s * 2.5); let t = 0; for (let i = -h; i <= h; i++) { const w = Math.exp(-i * i / (2 * s * s)); k.push(w); t += w }
  const b = new Float32Array(S), c = new Float32Array(S); const cl = (v: number) => v < 0 ? 0 : v >= N ? N - 1 : v
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let n = 0; for (let i = -h; i <= h; i++) n += k[i + h] * a[y * N + cl(x + i)]; b[y * N + x] = n / t }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let n = 0; for (let i = -h; i <= h; i++) n += k[i + h] * b[cl(y + i) * N + x]; c[y * N + x] = n / t } return c }
function disc(f: Float32Array, x: number, y: number, r: number, reach = 2.6) { const R = (r + reach) * U, cx = gx(x), cy = gx(y); for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(N - 1, cy + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(N - 1, cx + R); i++) { const d = Math.hypot(i - cx, j - cy) / U - r; if (d < f[j * N + i]) f[j * N + i] = d } }
// Outlines of the field's inside, as smooth curves.
function trace(f: Float32Array, tol: number, least = .12): number[][] { const e = new Map<number, [number, P]>()
  const V = (i: number, j: number) => f[j * N + i], L = (a: number, b: number) => a / (a - b)
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = V(i, j), b = V(i + 1, j), c = V(i + 1, j + 1), d = V(i, j + 1), m = (a < 0 ? 1 : 0) | (b < 0 ? 2 : 0) | (c < 0 ? 4 : 0) | (d < 0 ? 8 : 0); if (!m || m === 15) continue
    const T: [number, () => P] = [(j * N + i) * 2, () => [i + L(a, b), j]], R: typeof T = [(j * N + i + 1) * 2 + 1, () => [i + 1, j + L(b, c)]], B: typeof T = [((j + 1) * N + i) * 2, () => [i + L(d, c), j + 1]], W: typeof T = [(j * N + i) * 2 + 1, () => [i, j + L(a, d)]]
    const go = (p: typeof T, q: typeof T) => e.set(p[0], [q[0], p[1]()])
    switch (m) { case 1: go(W, T); break; case 2: go(T, R); break; case 3: go(W, R); break; case 4: go(R, B); break; case 5: go(W, T); go(R, B); break; case 6: go(T, B); break; case 7: go(W, B); break; case 8: go(B, W); break; case 9: go(B, T); break; case 10: go(T, R); go(B, W); break; case 11: go(B, R); break; case 12: go(R, W); break; case 13: go(R, T); break; case 14: go(T, W); break } }
  const out: number[][] = []; while (e.size) { const s = e.keys().next().value!; let k = s; const pts: P[] = []; for (;;) { const n = e.get(k); if (!n) break; e.delete(k); pts.push([n[1][0] / U - PAD, n[1][1] / U - PAD]); k = n[0]; if (k === s) break }
    let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1] }); if (pts.length < 6 || Math.abs(area) / 2 < least) continue; out.push(curve(pts, tol)) } return out }
function curve(p: P[], tol: number): number[] { const n = p.length; let far = 0, m = 0; p.forEach((q, i) => { const d = Math.hypot(q[0] - p[0][0], q[1] - p[0][1]); if (d > m) { m = d; far = i } })
  const tan = (i: number): P => { const a = p[(i - 3 + n) % n], b = p[(i + 3) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  const R = (v: number) => Math.round(v * G); let x = R(p[0][0]), y = R(p[0][1]); const out = [x, y]
  // Whole steps of a twentieth, each from the end of the last curve.
  const emit = (b: P[]) => { for (const q of b.slice(1)) out.push(R(q[0]) - x, R(q[1]) - y); x = R(b[3][0]); y = R(b[3][1]) }
  const fit = (i0: number, i1: number, depth = 0) => { const q: P[] = []; for (let i = i0; i <= i1; i++) q.push(p[i % n]); const t0 = tan(i0 % n), e = tan(i1 % n), t1: P = [-e[0], -e[1]], a = q[0], z = q.at(-1)!
    const u = [0]; for (let i = 1; i < q.length; i++) u.push(u[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const L = u.at(-1) || 1; for (let i = 0; i < u.length; i++) u[i] /= L
    let best: P[] = [a, a, z, z], err = 0, at = 0
    for (let it = 0; it < 4; it++) { let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0; for (let i = 0; i < q.length; i++) { const t = u[i], s = 1 - t, b0 = s * s * s, b1 = 3 * t * s * s, b2 = 3 * t * t * s, b3 = t * t * t, A: P = [t0[0] * b1, t0[1] * b1], B: P = [t1[0] * b2, t1[1] * b2]; c00 += A[0] * A[0] + A[1] * A[1]; c01 += A[0] * B[0] + A[1] * B[1]; c11 += B[0] * B[0] + B[1] * B[1]; const r: P = [q[i][0] - a[0] * (b0 + b1) - z[0] * (b2 + b3), q[i][1] - a[1] * (b0 + b1) - z[1] * (b2 + b3)]; x0 += A[0] * r[0] + A[1] * r[1]; x1 += B[0] * r[0] + B[1] * r[1] }
      const D = c00 * c11 - c01 * c01, sl = Math.hypot(z[0] - a[0], z[1] - a[1]); let l = D ? (x0 * c11 - x1 * c01) / D : 0, r = D ? (c00 * x1 - c01 * x0) / D : 0; if (!(l > .01 * sl) || !(r > .01 * sl) || l > 3 * L || r > 3 * L) l = r = sl / 3
      best = [a, [a[0] + t0[0] * l, a[1] + t0[1] * l], [z[0] + t1[0] * r, z[1] + t1[1] * r], z]; err = 0
      for (let i = 0; i < q.length; i++) { const t = u[i], s = 1 - t, B = (o: 0 | 1) => s * s * s * best[0][o] + 3 * s * s * t * best[1][o] + 3 * s * t * t * best[2][o] + t * t * t * best[3][o], dx = B(0) - q[i][0], dy = B(1) - q[i][1], d = Math.hypot(dx, dy); if (d > err) { err = d; at = i }
        const d1 = (o: 0 | 1) => 3 * (s * s * (best[1][o] - best[0][o]) + 2 * s * t * (best[2][o] - best[1][o]) + t * t * (best[3][o] - best[2][o])), d2 = (o: 0 | 1) => 6 * (s * (best[2][o] - 2 * best[1][o] + best[0][o]) + t * (best[3][o] - 2 * best[2][o] + best[1][o])), den = d1(0) ** 2 + d1(1) ** 2 + dx * d2(0) + dy * d2(1); if (den) u[i] = Math.min(1, Math.max(0, t - (dx * d1(0) + dy * d1(1)) / den)) }
      if (err < tol) break }
    if (err < tol || q.length < 5) emit(best); else { at = Math.min(q.length - 3, Math.max(2, at)); fit(i0, i0 + at, depth + 1); fit(i0 + at, i1, depth + 1) } }
  fit(0, far); fit(far, n); return out }


export type Piece = { move: string; ink: number[][]; at?: P }
/// `room`: what the outline holds. Without it the strokes themselves are dipped, from `level` down.
export type Icon = { move: string; level: number; room: number[][]; ink: number[][]; parts: Piece[] }
type Line = { x: number; y: number }
/// Elements that are a piece of their own although they touch the rest.
const LOOSE: [RegExp, (d: string, i: number) => boolean, string][] = [
  [/^trash(-2|-off|-leaf)?$/, d => /^M3 6h18|^M19 6V4|^M8 6V4|^M10 2h4/.test(d), "lift"],
  [/^(lock|lock-keyhole)$/, d => /^M7 11V7/.test(d), "lift"],
]
export function pen(name: string, inner: string): Icon {
  const els = elements(inner), subs: Sub[] = els.flatMap((e, i) => parse(path(e), i)), seed = hash(name), rnd = noise(seed % 9973), edge = noise(seed % 7919), r0 = W / 2
  const loose = LOOSE.find(l => l[0].test(name)), lines: Line[][] = [], fields: Float32Array[] = [], box: number[][] = []
  subs.forEach((s, si) => { const f = new Float32Array(S).fill(9), line: Line[] = [], solid = els[s.el].a.fill === "currentColor", dot = s.len < .05, n = Math.max(1, Math.ceil(s.len / .12)), ph = (seed >> (si % 7)) % 100
    for (let i = 0; i <= n; i++) { const at = i / n * s.len, { p } = along(s, Math.min(at, s.len - 1e-6)), q = along(s, s.closed ? at + .1 : Math.min(at + .1, s.len)).p, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ny = (q[0] - p[0]) / l
      if (dot) { disc(f, p[0], p[1], r0 * 1.3); line.push({ x: p[0], y: p[1] }); break }
      let r = r0 * (1 + SWELL * (.95 * rnd(at * .13 + ph, si * 3.1) + .12 * rnd(at * .5 + ph, si * 7.7 + 40)))
      if (!s.closed && s.len > 5) { const k = Math.min(1, (s.len - at) / Math.min(7, s.len * .55)); r *= 1 - TAPER * (1 - k) ** 1.5 }
      const flat = Math.abs(ny); disc(f, p[0], p[1] + SAG * flat * .5, r * (1 + SAG * flat * .55)); if (solid) disc(f, p[0], p[1], r0); line.push({ x: p[0], y: p[1] }) }
    fields.push(f); lines.push(line); const xs = line.map(q => q.x), ys = line.map(q => q.y); box.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]) })
  // Strokes that touch belong together.
  const of = subs.map((_, i) => i), root = (i: number): number => of[i] === i ? i : (of[i] = root(of[i])), pulled = (i: number) => !!loose && loose[1](els[subs[i].el].a.d ?? "", subs[i].el)
  for (let a = 0; a < subs.length; a++) for (let b = a + 1; b < subs.length; b++) { if (root(a) === root(b) || pulled(a) !== pulled(b)) continue; if (box[a][0] > box[b][2] + 1.4 || box[b][0] > box[a][2] + 1.4 || box[a][1] > box[b][3] + 1.4 || box[b][1] > box[a][3] + 1.4) continue
    if (lines[a].some(p => lines[b].some(q => Math.hypot(p.x - q.x, p.y - q.y) < 1.35))) of[root(a)] = root(b) }
  type Set = { ids: number[]; b: number[]; pulled: boolean }
  const sets: Set[] = [...new Set(of.map((_, i) => root(i)))].map(r => { const ids = of.map((_, i) => i).filter(i => root(i) === r); return { ids, pulled: ids.some(pulled), b: [Math.min(...ids.map(i => box[i][0])), Math.min(...ids.map(i => box[i][1])), Math.max(...ids.map(i => box[i][2])), Math.max(...ids.map(i => box[i][3]))] } })
  const span = (b: number[]) => (b[2] - b[0] + 1.6) * (b[3] - b[1] + 1.6), whole = [0, 1, 2, 3].map(k => (k < 2 ? Math.min : Math.max)(...sets.map(s => s.b[k])))
  const main = sets.filter(s => !s.pulled).toSorted((a, b) => span(b.b) - span(a.b))[0] ?? sets[0], led = span(main.b) >= .5 * span(whole)
  let rest = led ? sets.filter(s => s !== main) : sets.length > 1 ? sets : []
  // In the order they are read, in at most four pieces.
  const wide = whole[2] - whole[0] >= whole[3] - whole[1], key = (s: Set) => { const rows = new Set(rest.map(r => Math.round((r.b[1] + r.b[3]) / 6))); return rows.size > 1 && !(wide && rows.size < 2) ? (s.b[1] + s.b[3]) * 10 + s.b[0] : s.b[0] + s.b[2] }
  rest = rest.toSorted((a, b) => key(a) - key(b)); const four: Set[][] = []; rest.forEach((s, i) => (four[Math.min(3, Math.floor(i * Math.min(4, rest.length) / rest.length))] ??= []).push(s))
  const draw = (ids: number[]) => { const f = new Float32Array(S).fill(9); for (const i of ids) for (let k = 0; k < S; k++) if (fields[i][k] < f[k]) f[k] = fields[i][k]
    const o = edt(i => f[i] > WEB), g = new Float32Array(S); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, v = f[k] > WEB ? f[k] : Math.min(f[k], WEB - o[k]), x = i / U, y = j / U; g[k] = v > .6 ? v : v + ROUGH * (edge(x * GRAIN, y * GRAIN) * .65 + edge(x * GRAIN * 2.3 + 9, y * GRAIN * 2.3) * .45) }
    return { f, ink: trace(blur(g, .09), TOL) } }
  const base = led || !rest.length ? draw(main.ids) : { f: new Float32Array(S).fill(9), ink: [] }, parts: Piece[] = [], f = base.f.slice()
  const cx = (main.b[0] + main.b[2]) / 2, cy = (main.b[1] + main.b[3]) / 2, hub = led && rest.length === 1 && lines[rest[0].ids[0]].some(p => Math.hypot(p.x - cx, p.y - cy) < 2.2), move = loose && four.length ? "" : part(name, rest.length, hub)
  for (const g of four) { const d = draw(g.flatMap(s => s.ids)); for (let k = 0; k < S; k++) if (d.f[k] < f[k]) f[k] = d.f[k]; let m = move || (g[0].pulled ? loose![2] : part(name, rest.length, hub))
    // A piece that may hold blood of its own keeps to its place, or it would leave the blood behind.
    if (/^(pop|write|whirl|twinkle|bounce)$/.test(m) && g.some(s => s.ids.some(i => subs[i].closed && span(box[i]) > 34))) m = "nudge"; parts.push({ move: m, ink: d.ink, ...(m === "turn" ? { at: [cx, cy] as P } : {}) }) }
  // The room inside, reaching a little under the strokes.
  const seal = 1.1, d1 = edt(i => f[i] <= 0), wall = edt(i => d1[i] > seal), out = new Uint8Array(S), q = [0]; out[0] = 1
  while (q.length) { const c = q.pop()!, x = c % N, y = (c / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * N + X; if (X < 0 || Y < 0 || X >= N || Y >= N || out[k] || wall[k] > seal || f[k] <= 0) continue; out[k] = 1; q.push(k) } }
  const dw = edt(k => out[k] > 0 || f[k] <= 0), back = edt(k => dw[k] > .5); let top = N, bot = 0, area = 0; for (let k = 0; k < S; k++) if (!out[k] && f[k] > 0 && back[k] <= .5) { const y = (k / N) | 0; area++; if (y < top) top = y; if (y > bot) bot = y }
  let room: number[][] = [], level: number
  if (area / U / U > 9) { const h = new Float32Array(S); for (let k = 0; k < S; k++) h[k] = out[k] ? .4 : back[k] - 1.1; room = trace(blur(h, .12), TOL * 1.6, .6); level = (bot - (bot - top) * FILL) / U - PAD }
  else { const lo = whole[1], hi = whole[3]; level = hi - lo < 2 ? hi : hi - Math.max(1.5, (hi - lo) * .33) }
  return { move: body(name, !rest.length || !led), level: Math.round(level * 10) / 10, room, ink: base.ink, parts }
}
