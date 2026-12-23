// Draws what src/live_*.blood computed. The vessel is a field: every tube and drop adds its thickness, so they melt
// together where they meet, and the sum is lit once as one wet body. The water keeps its pigment in a texture that the
// flow from Blood carries along; light goes through it as through real ink: thin is red, deep is nearly black.
struct Page { size: vec2f, scale: f32, light: f32, off: vec2f, up: f32, pad: f32, from_: vec2f, mid: vec2f }
@group(0) @binding(0) var<uniform> page: Page;
@group(0) @binding(1) var<storage, read> s: array<f32>;
const M = 72u; const HEAD = 32u; const BLOBS = 1760u; const CELLS = BLOBS + 9600u; const COLS = CELLS + 960u; const EDGE = 0.5625;

struct Mark { @builtin(position) at: vec4f, @location(0) q: vec2f, @location(1) r: f32, @location(2) tone: vec4f, @location(3) fade: f32 }
struct Field { @location(0) sum: vec4f, @location(1) size: vec4f }
fn spot(o: u32) -> vec4f { return vec4f(s[o], s[o + 1u], s[o + 2u], s[o + 3u]); }
fn put(p: vec2f) -> vec4f { let c = (p - page.off) / page.size * 2.0 - 1.0; return vec4f(c.x, -c.y, 0, 1); }
@vertex fn all(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { let p = array(vec2f(-1, -3), vec2f(-1, 1), vec2f(3, 1)); return vec4f(p[i], 0, 1); }

@vertex fn tube(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Mark {
  let i = v / 2u; let side = f32(v % 2u) * 2.0 - 1.0; let base = HEAD + n * M * 8u; let o = base + i * 8u;
  let a = spot(o); let b = spot(o + 4u); let back = spot(base + max(i, 1u) * 8u - 8u).xy; let on = spot(base + min(i + 1u, M - 1u) * 8u).xy;
  var d = on - back; d = d / max(length(d), 0.001); let r = max(a.z, 0.01);
  var m: Mark; m.at = put(a.xy + vec2f(-d.y, d.x) * side * r * 2.0); m.q = vec2f(side, 0.0); m.r = r; m.tone = vec4f(a.w, b.xyz); m.fade = b.w * smoothstep(0.15, 0.8, r); return m;
}
@vertex fn drop(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Mark {
  let o = BLOBS + n * 8u; let a = spot(o); let b = spot(o + 4u); let q = vec2f(f32(v % 2u), f32(v / 2u)) * 2.0 - 1.0; let r = max(a.z, 0.01);
  // One that falls is drawn out by its speed.
  let long = max(b.w, 1.0); var m: Mark; m.at = put(a.xy + q * vec2f(r / sqrt(long), r * long) * 2.0); m.q = q; m.r = r; m.tone = vec4f(a.w, b.xyz); m.fade = smoothstep(0.1, 0.9, r); return m;
}
@fragment fn field(m: Mark) -> Field {
  let k = 1.0 - dot(m.q, m.q); if (k <= 0.0) { discard; } let w = k * k * m.fade;
  var f: Field; f.sum = vec4f(w, w * m.tone.x, w * m.tone.y, w * m.tone.z); f.size = vec4f(w * m.r, w * m.tone.w, 0, 0); return f;
}
struct Disc { @builtin(position) at: vec4f, @location(0) q: vec2f, @location(1) tone: vec3f }
@vertex fn cell(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Disc {
  let o = CELLS + n * 8u; let a = spot(o); let b = spot(o + 4u); let q = vec2f(f32(v % 2u), f32(v / 2u)) * 2.0 - 1.0;
  let c = cos(a.w * 0.6); let e = sin(a.w * 0.6); let p = vec2f(q.x, q.y * (0.62 + 0.38 * cos(a.w * 1.3)));
  var d: Disc; d.at = put(a.xy + vec2f(p.x * c - p.y * e, p.x * e + p.y * c) * a.z); d.q = q; d.tone = b.xyz; return d;
}
@fragment fn disc(d: Disc) -> @location(0) vec4f {
  let l = length(d.q); let a = smoothstep(1.0, 0.35, l) * d.tone.y; let ring = smoothstep(0.0, 0.55, l) * smoothstep(1.05, 0.6, l);
  let c = mix(mix(vec3f(0.30, 0.012, 0.03), vec3f(1.0, 0.13, 0.10), d.tone.x), vec3f(1.0, 0.72, 0.20), d.tone.z) * (0.62 + 0.42 * ring); return vec4f(min(c, vec3f(1.0)) * a, a);
}

@group(0) @binding(2) var sum_: texture_2d<f32>;
@group(0) @binding(3) var size_: texture_2d<f32>;
@group(0) @binding(4) var cells_: texture_2d<f32>;
@group(0) @binding(5) var soft: sampler;
fn dome(uv: vec2f) -> f32 { let f = textureSampleLevel(sum_, soft, uv, 0.0).x; let r = textureSampleLevel(size_, soft, uv, 0.0).x / max(f, 0.001); let x = max(f - EDGE, 0.0) / (1.0 - EDGE); let t = select(x, 1.0 - 0.3 * exp((0.7 - x) / 0.3), x > 0.7); return r * (sqrt(1.0 - (1.0 - t) * (1.0 - t)) + 0.55 * log(max(f, 1.0))); }
fn lamp(r: vec2f, c: vec2f, h: vec2f, blur: f32) -> f32 { let q = abs(r - c) - h; return smoothstep(blur, -blur, max(q.x, q.y)); }
fn ink(c: vec3f) -> vec3f { let k = c / (1.0 + c * 0.16); return pow(clamp(k, vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 1.95)); }
fn under(top: vec4f, below: vec4f) -> vec4f { return top + below * (1.0 - top.a); }

// A glass with a round bottom. Negative inside.
fn glass(p: vec2f, half_: vec2f, low: f32, high: f32) -> f32 { let r = select(high, low, p.y > 0.0); let q = abs(p) - half_ + r; return min(max(q.x, q.y), 0.0) + length(max(q, vec2f(0.0))) - r; }
fn column(t: f32) -> f32 { let g = clamp(t, 0.0, 1.0) * 23.0; let i = u32(g); let k = smoothstep(0.0, 1.0, fract(g)); return mix(s[COLS + i], s[COLS + min(i + 1u, 23u)], k); }
struct Vial { back: vec4f, front: vec4f }
fn vial(p: vec2f, px: f32) -> Vial {
  var v: Vial; v.back = vec4f(0.0); v.front = vec4f(0.0); let b = vec4f(s[9], s[10], s[11], s[12]); if (s[8] < 0.5) { return v; }
  let half_ = b.zw * 0.5; let q = p - b.xy - half_; let wall = 2.4; let d = glass(q, half_, half_.x * 0.92, 5.0); if (d > 3.0) { return v; }
  let e = glass(q, half_ - wall, half_.x * 0.92 - wall, 3.5); let paper = page.light > 0.5; let inside = smoothstep(px, -px, e); let body = smoothstep(px, -px, d);
  let nx = clamp(q.x / (half_.x - wall), -1.0, 1.0); let round = sqrt(max(1.0 - nx * nx, 0.0));
  // The surface: the wave from Blood, drawn up where it wets the glass.
  let dry = half_.x - wall - abs(q.x); let y = b.y + b.w - 3.0 - (b.w - 6.0) * s[13] - column(nx * 0.5 + 0.5) - 2.4 * exp(-max(dry, 0.0) / 1.9);
  let full = smoothstep(px, -px, y - p.y) * inside; let warm = s[14];
  let deep = (p.y - y) / max(b.w, 1.0); let swirl = 0.5 + 0.5 * sin(p.y * 0.21 + 2.2 * sin(q.x * 0.23 + s[3] * 1.4) - s[3] * 2.3);
  let thick = 0.35 + 1.5 * round; var c = vec3f(0.95, 0.10, 0.10) * exp(-vec3f(0.62, 2.9, 2.6) * thick) + vec3f(0.17, 0.004, 0.012) * (1.0 - deep * 0.4);
  c += vec3f(0.62, 0.018, 0.03) * s[15] * swirl * exp(-max(p.y - y, 0.0) / 26.0) * round;
  c = mix(c, vec3f(0.80, 0.36, 0.02) * (0.55 + 0.45 * round), warm * 0.85);
  // Seen a little from above: the surface is an oval that catches the light.
  let oval = 2.7 * round; let lid = smoothstep(1.2 * px + 0.5, 0.0, abs(p.y - y - oval * 0.5) - oval * 0.5) * inside; c = mix(c, mix(vec3f(0.62, 0.045, 0.05), vec3f(0.9, 0.5, 0.08), warm) * (0.8 + 0.5 * smoothstep(0.7, -0.8, nx)), lid * 0.8);
  c += vec3f(0.9, 0.55, 0.5) * smoothstep(1.0, 0.0, abs(p.y - y) / (0.7 + px)) * inside * 0.34 * round;
  let has = max(full, lid); let empty = select(vec4f(1.0, 0.86, 0.84, 1.0) * 0.035, vec4f(0.35, 0.05, 0.07, 1.0) * 0.045, paper) * body;
  v.back = under(vec4f(ink(c), 1.0) * has, empty);
  // The glass in front: its thick edge, one long light, one short one.
  let edge = body * smoothstep(-wall - 0.6, -0.5, d); let rim = smoothstep(1.4, 0.0, abs(p.y - b.y - 1.4)) * body;
  let tone = select(vec3f(1.0, 0.80, 0.78), vec3f(0.30, 0.05, 0.07), paper); let ga = edge * select(0.26, 0.34, paper) * (0.65 + 0.35 * abs(nx)) + rim * 0.22;
  let run = smoothstep(half_.y * 0.92, half_.y * 0.55, abs(q.y)); let shine = (smoothstep(1.5, 0.3, abs(q.x + half_.x * 0.56)) * 0.42 + smoothstep(1.0, 0.2, abs(q.x - half_.x * 0.66)) * 0.17) * run * inside;
  // Marks at every quarter.
  let at = 1.0 - (p.y - b.y - 3.0) / (b.w - 6.0); let quarter = abs(fract((at - 0.05) / 0.225 + 0.5) - 0.5) * 0.225 * (b.w - 6.0); let mark = smoothstep(0.5 + px, 0.5 - px, quarter) * step(0.12, at) * step(at, 0.9) * smoothstep(half_.x - 9.0, half_.x - 8.0, q.x) * inside * 0.40;
  v.front = under(vec4f(vec3f(1.0, 0.93, 0.91), 1.0) * min(shine, 1.0), vec4f(tone, 1.0) * min(ga + mark, 0.8)); return v;
}

@fragment fn body(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let px = 1.0 / page.scale; let p = at.xy * px + page.off; let uv = at.xy * px / page.size; var o = blood(at.xy, uv);
  if (page.up < 0.5) { let v = vial(p, px); o = under(v.front, under(o, v.back)); } return o;
}
fn blood(at: vec2f, uv: vec2f) -> vec4f {
  let texel = 1.0 / (page.size * page.scale); let f = textureSampleLevel(sum_, soft, uv, 0.0); let slope = length(vec2f(textureSampleLevel(sum_, soft, uv + vec2f(texel.x, 0.0), 0.0).x - f.x, textureSampleLevel(sum_, soft, uv + vec2f(0.0, texel.y), 0.0).x - f.x)) + 0.0005; if (f.x < 0.004) { return vec4f(0.0); }
  let w = max(f.x, 0.0001); let fresh = clamp(f.y / w, 0.0, 1.0); let warm = clamp(f.z / w, 0.0, 1.0); let hurt = clamp(f.w / w, 0.0, 1.0); let g = textureSampleLevel(size_, soft, uv, 0.0); let lit = g.y / w; let r_ = g.x / w;
  let edge = smoothstep(-0.8, 0.8, (f.x - EDGE) / slope); let near = smoothstep(0.0, EDGE, f.x);
  let hue = mix(mix(vec3f(0.46, 0.012, 0.03), vec3f(0.62, 0.42, 0.04), warm), vec3f(0.7, 0.22, 0.02), hurt); let glow = near * near * (0.06 + 0.40 * fresh + 0.42 * max(warm, hurt) + lit * 0.5);
  let halo = select(vec4f(hue * glow * 0.6, glow * 0.32), vec4f(vec3f(0.20, 0.02, 0.03) * near * near * 0.16, near * near * 0.16), page.light > 0.5); if (edge <= 0.0) { return halo; }
  let e = texel * max(page.scale * 0.6, 1.0); let h = dome(uv); let n = normalize(vec3f(dome(uv - vec2f(e.x, 0.0)) - dome(uv + vec2f(e.x, 0.0)), dome(uv - vec2f(0.0, e.y)) - dome(uv + vec2f(0.0, e.y)), 1.7));
  // Blood in a clear wall: light passes the thin sides and is swallowed by the depth, the side turned to the lamp glows.
  let r = reflect(vec3f(0.0, 0.0, -1.0), n); let red = fresh * fresh * (3.0 - 2.0 * fresh); let paper = page.light > 0.5; let sun = clamp(dot(n.xy, vec2f(-0.80, -0.60)) * 0.5 + 0.5, 0.0, 1.0);
  let deep = mix(vec3f(0.050, 0.0022, 0.006), vec3f(0.24, 0.0030, 0.010), red); let live = mix(select(vec3f(0.135, 0.006, 0.014), vec3f(0.17, 0.006, 0.018), paper), vec3f(0.98, 0.020, 0.030), red);
  var c = mix(deep, live, smoothstep(0.05, 0.95, n.z * 0.62 + sun * 0.42)); c *= 0.55 + 0.55 * smoothstep(0.0, 0.75, n.z);
  c += vec3f(0.95, 0.10, 0.07) * pow(clamp(dot(n, normalize(vec3f(0.72, 0.46, 0.34))), 0.0, 1.0), 5.0) * (0.10 + 0.34 * fresh) + vec3f(0.42, 0.028, 0.030) * lit * n.z;
  c = mix(c, vec3f(0.92, 0.50, 0.035) * (0.40 + 0.75 * n.z), warm * 0.9); c = mix(c, vec3f(0.95, 0.27, 0.018) * (0.30 + 0.72 * n.z), hurt * 0.9);
  let k = textureSampleLevel(cells_, soft, uv - n.xy * texel * page.scale * 1.2, 0.0); c = mix(c, k.rgb / max(k.a, 0.001) * (0.35 + 0.75 * n.z), k.a * 0.60 * (1.0 - warm * 0.3));
  let fr = 0.028 + 0.97 * pow(1.0 - n.z, 5.0); let key = lamp(r.xy, vec2f(-0.56, -0.36), vec2f(0.13, 0.60), 0.16); let inner = smoothstep(0.02, 0.25, f.x - EDGE) * smoothstep(0.9, 3.2, r_);
  c += inner * vec3f(1.0, 0.86, 0.82) * key * (0.34 + fr) + vec3f(0.5, 0.05, 0.07) * fr * 0.20;
  return vec4f(ink(c) * edge, edge) + halo * (1.0 - edge);
}

// The water. `s` is another buffer here: a head, what is poured in, then the flow.
struct Stones { head: vec4f, at: array<vec4f, 8> }
@group(0) @binding(6) var<uniform> stones: Stones;
const POURS = 16u; const FLOW = 240u; const WIDE = 132;
fn flow(p: vec2f) -> vec2f {
  // A smooth curve through nine cells, so the coarse grid never shows.
  let g = p / s[2] + 0.5; let i = floor(g + 0.5); let t = g - i; let a = 0.5 * (0.5 - t) * (0.5 - t); let m = 0.75 - t * t; let z = 0.5 * (0.5 + t) * (0.5 + t); let wx = vec3f(a.x, m.x, z.x); let wy = vec3f(a.y, m.y, z.y); var v = vec2f(0.0);
  for (var y = 0; y < 3; y++) { for (var x = 0; x < 3; x++) { let c = vec2i(i) + vec2i(x - 1, y - 1); let o = FLOW + u32(clamp(c.y, 0, i32(s[1]) - 1) * WIDE + clamp(c.x, 0, i32(s[0]) - 1)) * 2u; v += wx[x] * wy[y] * vec2f(s[o], s[o + 1u]); } } return v * s[2];
}
fn solid(p: vec2f) -> f32 { var d = s[6] - p.y; for (var i = 0u; i < u32(stones.head.x); i++) { let r = stones.at[i]; let q = abs(p - r.xy - r.zw * 0.5) - r.zw * 0.5 + 18.0; d = min(d, min(max(q.x, q.y), 0.0) + length(max(q, vec2f(0.0))) - 18.0); } return d; }
// Keeps threads thin while they are carried: a cubic through sixteen texels, in nine reads.
fn dye(uv: vec2f) -> vec4f {
  let size = vec2f(textureDimensions(sum_)); let p = uv * size; let c = floor(p - 0.5) + 0.5; let f = p - c; let w0 = f * (-0.5 + f * (1.0 - 0.5 * f)); let w1 = 1.0 + f * f * (-2.5 + 1.5 * f); let w2 = f * (0.5 + f * (2.0 - 1.5 * f)); let w3 = f * f * (-0.5 + 0.5 * f);
  let m = w1 + w2; let a = (c - 1.0) / size; let b = (c + w2 / m) / size; let d = (c + 2.0) / size;
  var o = textureSampleLevel(sum_, soft, b, 0.0) * m.x * m.y + textureSampleLevel(sum_, soft, vec2f(b.x, a.y), 0.0) * m.x * w0.y + textureSampleLevel(sum_, soft, vec2f(a.x, b.y), 0.0) * w0.x * m.y + textureSampleLevel(sum_, soft, vec2f(d.x, b.y), 0.0) * w3.x * m.y + textureSampleLevel(sum_, soft, vec2f(b.x, d.y), 0.0) * m.x * w3.y;
  return max(o / (m.x * m.y + m.x * w0.y + w0.x * m.y + w3.x * m.y + m.x * w3.y), vec4f(0.0));
}
@fragment fn carry(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let size = vec2f(textureDimensions(sum_)); let p = at.xy / size * page.size; let dt = s[4]; let mid = flow(p); let v = flow(p - mid * dt * 0.5);
  var o = dye((p - v * dt) / page.size) * exp(-dt * s[8]);
  for (var i = 0u; i < u32(s[3]); i++) { let k = POURS + i * 8u; let q = p - vec2f(s[k], s[k + 1u]); let g = exp(-dot(q, q) / (s[k + 2u] * s[k + 2u])) * s[k + 3u]; o += vec4f(1.0, s[k + 4u], s[k + 5u], s[k + 6u]) * g; }
  return o * smoothstep(-3.0, 2.0, solid(p));
}
// The same pigment in a texture of another size, when the page around it changed.
struct Whole { @builtin(position) at: vec4f, @location(0) uv: vec2f }
@vertex fn whole(@builtin(vertex_index) i: u32) -> Whole { let p = array(vec2f(-1, -3), vec2f(-1, 1), vec2f(3, 1)); var w: Whole; w.at = vec4f(p[i], 0, 1); w.uv = vec2f(p[i].x + 1.0, 1.0 - p[i].y) * 0.5; return w; }
@fragment fn spread(w: Whole) -> @location(0) vec4f { return dye(w.uv); }
fn rough(p: vec2f) -> f32 { return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715)))); }
@fragment fn show(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let uv = at.xy / (page.size * page.scale); let px = 1.35 / (page.size * page.scale); let d = textureSampleLevel(sum_, soft, uv, 0.0);
  let l = textureSampleLevel(sum_, soft, uv - vec2f(px.x, 0.0), 0.0).x; let r = textureSampleLevel(sum_, soft, uv + vec2f(px.x, 0.0), 0.0).x; let t = textureSampleLevel(sum_, soft, uv - vec2f(0.0, px.y), 0.0).x; let b = textureSampleLevel(sum_, soft, uv + vec2f(0.0, px.y), 0.0).x;
  let thick = d.x; if (thick < 0.0008) { return vec4f(0.0); } let w = max(d.x, 0.0001); let fresh = clamp(d.y / w, 0.0, 1.0); let warm = clamp(d.z / w, 0.0, 1.0); let hurt = clamp(d.w / w, 0.0, 1.0);
  let away = smoothstep(0.0, 16.0, solid(uv * page.size) + 1.0) * step(0.5, stones.head.x + 1.0) * (1.0 + s[3] * 0.0); let n = normalize(vec3f(l - r, t - b, 0.16)); let grain = (rough(at.xy) - 0.5) / 255.0;
  if (page.light > 0.5) {
    // On paper it takes light away.
    let take = mix(mix(mix(vec3f(0.62, 2.7, 2.35), vec3f(0.24, 3.1, 2.7), fresh), vec3f(0.12, 0.85, 3.4), warm), vec3f(0.10, 1.5, 3.4), hurt); let left = exp(-take * thick * 1.15); let paper = vec3f(0.992, 0.976, 0.973); var c = paper * left;
    c += vec3f(1.0, 0.9, 0.88) * pow(max(dot(n, normalize(vec3f(-0.5, -0.7, 0.75))), 0.0), 26.0) * smoothstep(0.15, 1.1, thick) * 0.20; let a = clamp(1.0 - min(left.x, min(left.y, left.z)), 0.0, 1.0); return vec4f(max(c - paper * (1.0 - a), vec3f(0.0)) + grain, a) * away;
  }
  // In the dark it is lit from within: a veil glows, a deep fold keeps its light.
  let veil = 1.0 - exp(-thick * 2.4); let hue = mix(mix(mix(vec3f(0.42, 0.010, 0.030), vec3f(1.0, 0.020, 0.035), fresh), vec3f(1.0, 0.52, 0.045), warm), vec3f(1.0, 0.27, 0.03), hurt);
  let side = clamp(dot(n, normalize(vec3f(-0.60, -0.70, 0.40))), 0.0, 1.0); let bend = smoothstep(0.02, 0.30, length(vec2f(l - r, t - b))); let through = exp(-thick * 0.95);
  var c = hue * veil * (0.10 + 1.05 * through) * (0.34 + 0.80 * side) + hue * bend * veil * (0.10 + 0.34 * side); c += vec3f(1.0, 0.30, 0.24) * pow(side, 9.0) * bend * 0.20 + vec3f(1.0, 0.78, 0.72) * pow(side, 42.0) * smoothstep(0.12, 0.9, thick) * 0.34; c = c / (1.0 + c * 0.22);
  return vec4f(pow(max(c, vec3f(0.0)), vec3f(1.0 / 1.9)) + grain, veil * 0.82) * away;
}

// Inside a vessel for a third of a second: its wall comes past as a ring, and the page is seen through the middle.
@fragment fn ride(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let k = select(page.off.x, 1.0 - page.off.x, page.off.y > 0.5); let e = 1.0 - pow(1.0 - k, 2.2); let p = at.xy / page.scale; let c = mix(page.from_, page.mid, smoothstep(0.0, 0.8, k)); let far = length(page.size) * 0.62;
  let q = p - c; let a = atan2(q.y, q.x); let wob = 1.0 + 0.030 * sin(a * 3.0 + k * 5.0) + 0.018 * sin(a * 5.0 - k * 7.0); let r = length(q) / wob; let outer = far * 2.1 * smoothstep(0.0, 0.55, e) + 4.0; let hole = far * 1.7 * pow(e, 2.0); if (r > outer || r < hole) { return vec4f(0.0); }
  // How deep into the wall: wet and bright at its lip, soon dark, with folds that run by.
  let in_ = r - hole; let z = log(1.0 + r / 60.0) * 3.0 - k * 7.0; let fold = 0.5 + 0.5 * sin(z * 6.0 + 1.1 * sin(a * 3.0 + z)); let vein_ = pow(0.5 + 0.5 * sin(a * 11.0 + 2.2 * sin(z * 1.7)), 6.0); let depth = exp(-in_ / (far * 0.20));
  var col = vec3f(0.030, 0.0012, 0.004) + vec3f(0.34, 0.006, 0.012) * depth * (0.45 + 0.75 * fold) + vec3f(0.16, 0.003, 0.006) * vein_ * depth; let lip = exp(-pow((in_ - 9.0) / 7.0, 2.0)); let sun = smoothstep(0.35, -0.95, sin(a + 0.75));
  col += vec3f(0.80, 0.05, 0.04) * lip * 0.55 + vec3f(1.0, 0.80, 0.76) * exp(-pow((in_ - 12.0) / 2.6, 2.0)) * sun * 0.75; let alpha = smoothstep(0.0, 5.0, in_) * smoothstep(outer, mix(outer, hole, 0.45), r) * smoothstep(1.0, 0.80, k); return vec4f(ink(col) * alpha, alpha);
}
