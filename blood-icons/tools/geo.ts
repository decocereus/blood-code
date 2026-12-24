// Strokes as measured lines, so that a detail can be placed where nothing else is drawn.
export type Seg = { k: "L" | "C" | "A"; p: number[]; at: (t: number) => [number, number]; cut: (a: number, b: number) => string; len: number }
export type Sub = { segs: Seg[]; closed: boolean; len: number; from: [number, number]; el: number }
const f = (v: number) => { const s = (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, ""); return s === "-0" ? "0" : s }
export const num = f
const measured = (s: Omit<Seg, "len">): Seg => { let n = 0, q = s.at(0); for (let i = 1; i <= 24; i++) { const r = s.at(i / 24); n += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r } return { ...s, len: n } }
const line = (x0: number, y0: number, x1: number, y1: number): Seg => { const at = (t: number): [number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]
  return measured({ k: "L", p: [x0, y0, x1, y1], at, cut: (_a, b) => { const e = at(b); return `L${f(e[0])} ${f(e[1])}` } }) }
const cubic = (p: number[]): Seg => { const B = (q: number[], t: number, o: number) => { const u = 1 - t; return u * u * u * q[o] + 3 * u * u * t * q[2 + o] + 3 * u * t * t * q[4 + o] + t * t * t * q[6 + o] }
  const at = (t: number): [number, number] => [B(p, t, 0), B(p, t, 1)]
  const d = (t: number, o: number) => { const u = 1 - t; return 3 * (u * u * (p[2 + o] - p[o]) + 2 * u * t * (p[4 + o] - p[2 + o]) + t * t * (p[6 + o] - p[4 + o])) }
  return measured({ k: "C", p, at, cut: (a, b) => { const h = (b - a) / 3, s = at(a), e = at(b); return `C${f(s[0] + d(a, 0) * h)} ${f(s[1] + d(a, 1) * h)} ${f(e[0] - d(b, 0) * h)} ${f(e[1] - d(b, 1) * h)} ${f(e[0])} ${f(e[1])}` } }) }
function arc(x0: number, y0: number, rx: number, ry: number, rot: number, big: number, sweep: number, x1: number, y1: number): Seg {
  rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry || (x0 === x1 && y0 === y1)) return line(x0, y0, x1, y1)
  const w = rot * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), dx = (x0 - x1) / 2, dy = (y0 - y1) / 2, u = c * dx + s * dy, v = -s * dx + c * dy
  const l = u * u / (rx * rx) + v * v / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l) }
  const q = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u))) * (big === sweep ? -1 : 1)
  const cu = q * rx * v / ry, cv = -q * ry * u / rx, cx = c * cu - s * cv + (x0 + x1) / 2, cy = s * cu + c * cv + (y0 + y1) / 2
  const t0 = Math.atan2((v - cv) / ry, (u - cu) / rx); let d = Math.atan2((-v - cv) / ry, (-u - cu) / rx) - t0; if (sweep && d < 0) d += 2 * Math.PI; if (!sweep && d > 0) d -= 2 * Math.PI
  const at = (t: number): [number, number] => { if (t === 0) return [x0, y0]; if (t === 1) return [x1, y1]; const a = t0 + d * t, X = rx * Math.cos(a), Y = ry * Math.sin(a); return [c * X - s * Y + cx, s * X + c * Y + cy] }
  return measured({ k: "A", p: [rx, ry], at, cut: (a, b) => { const e = at(b); return `A${f(rx)} ${f(ry)} ${f(rot)} ${Math.abs(d) * (b - a) > Math.PI ? 1 : 0} ${sweep} ${f(e[0])} ${f(e[1])}` } })
}
export function parse(d: string, el: number): Sub[] {
  const out: Sub[] = []; let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = "", segs: Seg[] = [], px = 0, py = 0, was = ""
  const ws = () => { while (i < d.length && /[\s,]/.test(d[i])) i++ }
  const n = () => { ws(); const m = /^[+-]?(\d*\.\d+|\d+\.?)(e[+-]?\d+)?/i.exec(d.slice(i)); if (!m) throw Error(`number at ${i} in ${d}`); i += m[0].length; return +m[0] }
  const flag = () => { ws(); return +d[i++] }
  const end = (closed: boolean) => { if (segs.length) out.push({ segs, closed, len: segs.reduce((a, s) => a + s.len, 0), from: [sx, sy], el }); segs = [] }
  for (;;) { ws(); if (i >= d.length) break
    if (/[a-z]/i.test(d[i])) cmd = d[i++]; else if (cmd === "M") cmd = "L"; else if (cmd === "m") cmd = "l"
    const r = cmd === cmd.toLowerCase(), X = () => n() + (r ? x : 0), Y = () => n() + (r ? y : 0), C = cmd.toUpperCase()
    if (C === "M") { const a = X(), b = Y(); end(false); x = sx = a; y = sy = b }
    else if (C === "Z") { if (Math.hypot(x - sx, y - sy) > .005) segs.push(line(x, y, sx, sy)); end(true); x = sx; y = sy }
    else if (C === "L" || C === "H" || C === "V") { const a = C === "V" ? x : X(), b = C === "H" ? y : Y(); segs.push(line(x, y, a, b)); x = a; y = b }
    else if (C === "C" || C === "S") { let a = x, b = y; if (C === "C") { a = X(); b = Y() } else if (/[CS]/.test(was)) { a = 2 * x - px; b = 2 * y - py } const c2 = X(), d2 = Y(), e = X(), g = Y(); segs.push(cubic([x, y, a, b, c2, d2, e, g])); px = c2; py = d2; x = e; y = g }
    else if (C === "Q" || C === "T") { let a = x, b = y; if (C === "Q") { a = X(); b = Y() } else if (/[QT]/.test(was)) { a = 2 * x - px; b = 2 * y - py } const e = X(), g = Y(); segs.push(cubic([x, y, x + 2 / 3 * (a - x), y + 2 / 3 * (b - y), e + 2 / 3 * (a - e), g + 2 / 3 * (b - g), e, g])); px = a; py = b; x = e; y = g }
    else if (C === "A") { const a = n(), b = n(), c = n(), l = flag(), s = flag(), e = X(), g = Y(); segs.push(arc(x, y, a, b, c, l, s, e, g)); x = e; y = g }
    else throw Error(cmd)
    was = C }
  end(false)
  // A path drawn back to where it began is closed, whether it says so or not.
  for (const s of out) { const last = s.segs.at(-1)!.at(1); if (s.len > 1 && Math.hypot(last[0] - s.from[0], last[1] - s.from[1]) < .02) s.closed = true }
  return out
}
export type El = { tag: string; a: Record<string, string> }
export const elements = (inner: string): El[] => [...inner.matchAll(/<(\w+)((?: [\w-]+="[^"]*")*)\s*><\/\1>/g)].map(m => ({ tag: m[1], a: Object.fromEntries([...m[2].matchAll(/ ([\w-]+)="([^"]*)"/g)].map(x => [x[1], x[2]])) }))
export function path(e: El): string {
  const v = (k: string, d = 0) => e.a[k] === undefined ? d : +e.a[k]
  switch (e.tag) {
    case "path": return e.a.d
    case "line": return `M${v("x1")} ${v("y1")}L${v("x2")} ${v("y2")}`
    case "polyline": case "polygon": return "M" + e.a.points.trim() + (e.tag === "polygon" ? "Z" : "")
    case "circle": case "ellipse": { const x = v("cx"), y = v("cy"), a = v("rx", v("r")), b = v("ry", v("r")); return `M${x} ${y - b}A${a} ${b} 0 0 1 ${x} ${y + b}A${a} ${b} 0 0 1 ${x} ${y - b}Z` }
    case "rect": { const x = v("x"), y = v("y"), w = v("width"), h = v("height"), r = Math.min(v("rx", v("ry")), w / 2, h / 2), s = Math.min(v("ry", v("rx")), w / 2, h / 2)
      return r ? `M${x + r} ${y}H${x + w - r}A${r} ${s} 0 0 1 ${x + w} ${y + s}V${y + h - s}A${r} ${s} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${s} 0 0 1 ${x} ${y + h - s}V${y + s}A${r} ${s} 0 0 1 ${x + r} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z` }
  }
  throw Error(e.tag)
}
/// The point at a length along a stroke.
export function along(s: Sub, at: number): { seg: number; t: number; p: [number, number] } {
  if (s.closed) at = ((at % s.len) + s.len) % s.len
  for (let i = 0; i < s.segs.length; i++) { const g = s.segs[i]; if (at <= g.len || i === s.segs.length - 1) { const w = Math.min(1, Math.max(0, at / (g.len || 1)))
    // Curves are not drawn at an even speed, so look for the place.
    if (g.k !== "C") return { seg: i, t: w, p: g.at(w) }
    let n = 0, q = g.at(0); for (let k = 1; k <= 200; k++) { const r = g.at(k / 200), h = Math.hypot(r[0] - q[0], r[1] - q[1]); if (n + h >= at) { const t = (k - 1 + (at - n) / (h || 1)) / 200; return { seg: i, t, p: g.at(t) } } n += h; q = r }
    return { seg: i, t: 1, p: g.at(1) } } at -= g.len }
  throw Error("empty")
}
/// The stroke from one length to another. On a closed one it may run past the start.
export function piece(s: Sub, a: number, b: number): string {
  const m = along(s, a), e = along(s, b); let out = `M${f(m.p[0])} ${f(m.p[1])}`, i = m.seg, t = m.t
  const around = s.closed && ((a % s.len) + s.len) % s.len >= ((b % s.len) + s.len) % s.len
  for (let k = 0; k <= s.segs.length + 1; k++) { const last = i === e.seg && (!around || k > 0 || e.t > t); const to = last ? e.t : 1; if ((to - t) * s.segs[i].len > .02) out += s.segs[i].cut(t, to); if (last) break; i = (i + 1) % s.segs.length; t = 0 }
  return out
}
