// Draws what src/fleet_flow.blood computed. Every tube and drop first adds its thickness to a field, so they melt
// together where they meet. The field is then lit once as one body: a wet, clear wall, blood that swallows light,
// and the cells inside it. Last come its shadow on the page and the light it throws around.
// `flesh` is 2 in Blood Mode. These stay 32 bytes: a page that was open during an update asks for this file with the numbers it knows.
struct Page { size: vec2f, scale: f32, light: f32, time: f32, beat: f32, trunks: f32, flesh: f32 }
@group(0) @binding(0) var<uniform> page: Page;
@group(0) @binding(1) var<storage, read> s: array<f32>;
const M = 28u; const HEAD = 24u; const VEINS = 88u; const BLOBS = 120u;
const EDGE = 0.5625;

const CHAMBER_LOBES = 5u; // FLOW_MASS in fleet_flow.blood
struct Mark { @builtin(position) at: vec4f, @location(0) q: vec2f, @location(1) r: f32, @location(2) tone: vec4f, @location(3) fade: f32, @location(4) fibre: vec2f }
struct Field { @location(0) sum: vec4f, @location(1) size: vec4f }
fn spot(o: u32) -> vec4f { return vec4f(s[o], s[o + 1u], s[o + 2u], s[o + 3u]); }
fn put(p: vec2f) -> vec4f { let c = p * page.scale / page.size * 2.0 - 1.0; return vec4f(c.x, -c.y, 0, 1); }

@vertex fn tube(@builtin(vertex_index) v: u32, @builtin(instance_index) instance: u32) -> Mark {
  let fibres = select(1u, 3u, page.flesh > 0.5);
  let n = instance / fibres;
  let layer = instance % fibres;
  let i = v / 2u; let side = f32(v % 2u) * 2.0 - 1.0; let base = HEAD + n * M * 8u; let o = base + i * 8u;
  let a = spot(o); let b = spot(o + 4u); let back = spot(base + max(i, 1u) * 8u - 8u).xy; let on = spot(base + min(i + 1u, M - 1u) * 8u).xy;
  var d = on - back; d = d / max(length(d), 0.001); let r = max(a.z, 0.01); let t = f32(i) / f32(M - 1u);
  // Extend each trunk past the edge and taper the muscle into its moving centreline.
  // Keep its cross-section vertical at the sidebar, even for steep branches.
  let trunk = f32(n) < page.trunks;
  var center = a.xy;
  var normal = vec2f(-d.y, d.x);
  var radius = r;
  var start = smoothstep(0.0, select(0.05, 0.14, trunk), t);
  if (page.flesh > 0.5) {
    let root = pow(1.0 - t, 1.88);
    if (trunk) {
      let heart = spot(HEAD + VEINS * M * 8u);
      center.x -= (spot(base).x + 6.0) * root;
      normal = mix(vec2f(0.0, 1.0), normal, smoothstep(0.40, 0.95, t));
      radius += heart.z * 0.86 * root * smoothstep(0.0, 1.0, r);
      start = 1.0;
    } else {
      radius *= 1.0 + smoothstep(3.5, 5.8, r) * (0.28 + 0.65 * root);
    }
    radius *= 1.0 + 0.038 * sin(19.0 * t + f32(n)) + 0.023 * sin(33.0 * t + f32(n) * 0.8);
  }
  // Two hairline fibres bow away from the wall and rejoin at the tips.
  // Only broad vessels need them. Thin branches collapse to a degenerate strip.
  if (layer > 0u) {
    let sign = select(-1.0, 1.0, layer == 2u);
    let seed = f32(n) * 7.0 + sign * 4.0;
    let arc = sin(t * 10.0 + seed) + 0.55 * sin(t * 19.0 - seed);
    center += normal * sign * (radius * 0.86 + 2.9 * arc);
    radius = (0.54 + 0.15 * sin(40.0 * t - seed)) * smoothstep(4.0, 6.5, radius)
      * smoothstep(0.0, 0.13, t) * smoothstep(1.0, 0.80, t);
  }
  var m: Mark;
  m.fibre = vec2f(t * select(170.0, 124.0, trunk), side * 2.0 * radius);
  m.at = put(center + normal * side * radius * 2.0); m.q = vec2f(side, 0.0); m.r = radius; m.tone = vec4f(a.w, b.xyz);
  // Both ends lie inside a drop, so they fade there instead of being cut.
  m.fade = start * smoothstep(1.0, b.w, t) * smoothstep(0.35, 0.9, r); return m;
}
@vertex fn drop(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Mark {
  let o = HEAD + VEINS * M * 8u + n * 8u; let a = spot(o); let b = spot(o + 4u); let q = vec2f(f32(v % 2u), f32(v / 2u)) * 2.0 - 1.0; let r = max(a.z, 0.01);
  var m: Mark;
  // In the wide view the flared trunks themselves form the reservoir.
  let hidden = page.flesh > 0.5 && page.trunks > 0.0 && n < CHAMBER_LOBES;
  m.fibre = vec2f((q.x - 1.0) * r - 1.0, q.y * 2.0 * r);
  m.at = put(a.xy + q * r * 2.0); m.q = q; m.r = r; m.tone = vec4f(a.w, b.xyz); m.fade = select(smoothstep(0.2, 1.2, r), 0.0, hidden); return m;
}
@fragment fn field(m: Mark) -> Field {
  // Interpolate the signed distance first. Interpolating the normalized
  // coordinates of a tapered strip gives a sawtooth at each triangle.
  let strand = vec2f(m.fibre.x, m.fibre.y / max(m.r, 0.01));
  var k = 1.0 - dot(m.q, m.q);
  if (page.flesh > 0.5 && m.r > 3.0) {
    // Slight fraying at the silhouette, in material space so it tracks each pulse.
    if (m.fibre.x >= 0.0) { k = 1.0 - 0.25 * strand.y * strand.y; }
    let ridge = mist(strand * vec2f(0.117, 3.1)) + 0.33 * mist(strand * vec2f(0.58, 7.1));
    k += (ridge - 0.67) * 0.041;
  }
  if (k <= 0.0 || m.fade <= 0.0) { discard; }
  let w = k * k * m.fade;
  var f: Field;
  f.sum = vec4f(w, w * m.tone.x, w * m.tone.y, w * m.tone.z);
  // Blend the actual strands at junctions. Mixing their UVs causes a crawling seam.
  var tissue = vec2f(0.0);
  if (page.flesh > 0.5 && m.r > 1.5) { tissue = fascia(strand, m.r); }
  f.size = vec4f(w * m.r, w * m.tone.w, w * tissue);
  return f;
}

// The cells: solid discs with a dimple on both sides, tumbling as they go.
const KEY = vec3f(-0.42, -0.66, 0.62);
struct Disc { @builtin(position) at: vec4f, @location(0) q: vec2f, @location(1) tone: vec3f, @location(2) @interpolate(flat) up: vec3f, @location(3) far: f32 }
@vertex fn cell(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Disc {
  let o = HEAD + VEINS * M * 8u + BLOBS * 8u + n * 8u; let a = spot(o); let b = spot(o + 4u); let q = vec2f(f32(v % 2u), f32(v / 2u)) * 2.0 - 1.0;
  let turn = b.w * 9.0; let tilt = 0.35 + 0.95 * sin(a.w * 0.7 + turn); let round_ = a.w * 0.5 + turn;
  var d: Disc; d.at = put(a.xy + q * a.z * 1.12); d.q = q * 1.12; d.tone = b.xyz; d.up = vec3f(sin(tilt) * cos(round_), sin(tilt) * sin(round_), cos(tilt)); d.far = a.z; return d;
}
@fragment fn disc(d: Disc) -> @location(0) vec4f {
  // Where a straight look through this point meets a flat ball around the axis `up`.
  let thick = 0.36; let u = d.up; let o = vec3f(d.q, 0.0); let e = 1.0 / (thick * thick) - 1.0; let ou = dot(o, u);
  let A = 1.0 + e * u.z * u.z; let B = e * ou * u.z; let C = dot(o, o) + e * ou * ou - 1.0; let D = B * B - A * C;
  let a = smoothstep(-0.06, 0.10, D / A) * d.tone.y; if (a <= 0.0) { discard; }
  let z = (-B + sqrt(max(D, 0.0))) / A; let p = vec3f(d.q, z); let h = dot(p, u); let flat_ = p - u * h; let far = length(flat_);
  var n = normalize(p + u * h * e); let dent = smoothstep(0.78, 0.18, far); n = normalize(n - flat_ * dent * 1.5);
  let lamp_ = max(dot(n, KEY), 0.0); let rim = pow(1.0 - max(n.z, 0.0), 3.0); let shine = pow(max(dot(reflect(vec3f(0, 0, -1), n), KEY), 0.0), 26.0);
  var c = mix(vec3f(0.085, 0.004, 0.012), vec3f(0.86, 0.030, 0.022), d.tone.x);
  c = mix(c, vec3f(0.70, 0.26, 0.02), d.tone.z * 0.75);
  c = c * (0.26 + 1.05 * lamp_) * (1.0 - 0.34 * dent) + c * rim * 0.55 + vec3f(1.0, 0.62, 0.52) * shine * 0.42 * (0.3 + 0.7 * d.tone.x);
  return vec4f(c * a, a);
}

@group(0) @binding(2) var sum_: texture_2d<f32>;
@group(0) @binding(3) var size_: texture_2d<f32>;
@group(0) @binding(4) var cells_: texture_2d<f32>;
@group(0) @binding(5) var soft: sampler;
@vertex fn all(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { let p = array(vec2f(-1, -3), vec2f(-1, 1), vec2f(3, 1)); return vec4f(p[i], 0, 1); }
fn dome(uv: vec2f) -> f32 { let f = textureSampleLevel(sum_, soft, uv, 0.0).x; let r = textureSampleLevel(size_, soft, uv, 0.0).x / max(f, 0.001); let t = clamp((f - EDGE) / (1.0 - EDGE), 0.0, 1.0); return min(r, 20.0 + r * 0.12) * sqrt(1.0 - (1.0 - t) * (1.0 - t)); }
fn lamp(r: vec2f, c: vec2f, h: vec2f, blur: f32) -> f32 { let q = abs(r - c) - h; return smoothstep(blur, -blur, max(q.x, q.y)); }
fn grain(p: vec2f) -> f32 { return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715)))); }

fn hash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn mist(p: vec2f) -> f32 { let i = floor(p); let f = p - i; let u = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2f(1, 0)), u.x), mix(hash(i + vec2f(0, 1)), hash(i + vec2f(1, 1)), u.x), u.y); }
// Longitudinal bundles separate into finer wet strands. The coordinates travel
// with the surface rather than sliding on screen when a project moves.
fn fascia(uv: vec2f, radius: f32) -> vec2f {
  let p = vec2f(uv.x, uv.y * (7.5 + 0.28 * radius));
  let cross = p.y + 4.5 * mist(p * vec2f(0.032, 0.058)) + 1.4 * mist(p * vec2f(0.098, 0.19));
  let q = vec2f(p.x, cross);
  let ribbon = mist(q * vec2f(0.060, 0.49));
  let strand = mist(q * vec2f(0.14, 1.65));
  let thread = mist(q * vec2f(0.32, 3.40));
  let wet = smoothstep(0.66, 0.95, ribbon * 0.27 + strand * 0.48 + thread * 0.25);
  let vein = abs(sin(0.75 * cross + 4.1 * mist(q * 0.038)));
  let lip = exp(-vein * 12.0) * smoothstep(0.39, 0.75, ribbon);
  return vec2f(0.08 + ribbon * ribbon * 1.1 + 0.68 * strand * strand + 0.20 * thread, wet + 0.34 * lip);
}

@fragment fn body(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let px = 1.0 / page.size; let uv = at.xy * px; let f = textureSampleLevel(sum_, soft, uv, 0.0);
  let slope = length(vec2f(dpdx(f.x), dpdy(f.x))) + 0.0005; if (f.x < 0.2) { return vec4f(0.0); }
  let w = max(f.x, 0.0001); let g = textureSampleLevel(size_, soft, uv, 0.0); let fresh = clamp(f.y / w, 0.0, 1.0); let warm = clamp(f.z / w, 0.0, 1.0); let hurt = clamp(f.w / w, 0.0, 1.0); let lit = g.y / w; let r0 = g.x / w;
  let edge = smoothstep(-0.75, 0.75, (f.x - EDGE) / slope); if (edge <= 0.0) { return vec4f(0.0); }
  let e = px * page.scale; let h = dome(uv);
  // Where a tube runs on inside a drop the surface is the drop's, so what the tube would do to it is left out.
  let skin = 1.0 - smoothstep(0.90, 0.995, f.x);
  let n = normalize(vec3f((dome(uv - vec2f(e.x, 0.0)) - dome(uv + vec2f(e.x, 0.0))) * skin, (dome(uv - vec2f(0.0, e.y)) - dome(uv + vec2f(0.0, e.y))) * skin, 2.0));
  let big = smoothstep(3.0, 11.0, r0); let ripe = fresh * fresh * (3.0 - 2.0 * fresh);
  let hall = smoothstep(16.0, 44.0, r0);
  // Blood swallows light the deeper it gets, blue first.
  let own = mix(mix(mix(vec3f(0.115, 0.006, 0.016), vec3f(0.72, 0.016, 0.022), hall), vec3f(0.94, 0.030, 0.028), ripe), mix(vec3f(1.0, 0.50, 0.035), vec3f(1.0, 0.24, 0.018), step(warm, hurt)), max(warm, hurt) * 0.92);
  // A chamber is deeper than it is wide, and the blood in it is never still.
  let round_ = clamp((f.x - EDGE) / 1.5, 0.0, 1.0); var depth = h + hall * 44.0 * smoothstep(0.0, 0.9, round_);
  if (hall > 0.0) { let q = at.xy / page.scale * 0.017; let t = page.time * 0.16; let a = mist(q + vec2f(t, -t * 0.7)); let b = mist(q * 2.3 + vec2f(-t, t) + a * 2.2); depth += hall * (a * 0.55 + b * 0.65 - 0.6) * 54.0; }
  let deep = exp(-max(depth, 0.0) * mix(vec3f(0.050, 0.115, 0.105), vec3f(0.021, 0.082, 0.080), ripe));
  let diff = 0.30 + 0.70 * max(dot(n, KEY), 0.0);
  var c = own * deep * diff * mix(1.0, 0.66, big);
  // Light from behind comes through where the tube is thin.
  let thin = pow(1.0 - n.z, 1.6); c += own * thin * mix(0.30, 0.85, ripe) * vec3f(1.0, 1.5, 1.4);
  // The cells swim in it, seen through the curved wall, each with a shadow behind it.
  let bend = n.xy * e * (1.4 + 2.4 * big); let k = textureSampleLevel(cells_, soft, uv - bend, 0.0); let under = textureSampleLevel(cells_, soft, uv - bend - vec2f(1.6, 2.4) * e, 0.0).a;
  c *= 1.0 - 0.42 * under * (1.0 - k.a); c = mix(c, k.rgb / max(k.a, 0.001) * mix(1.25, 1.45, big), k.a * mix(0.60, 0.94, big));
  if (page.flesh > 0.5 && r0 > 1.5) {
    let fibre = g.zw / w;
    let mask = smoothstep(1.5, 5.8, r0) * (1.0 - max(warm, hurt));
    let lamp = 0.37 + 0.63 * max(dot(n, KEY), 0.0);
    let shade = (0.40 + 0.60 * ripe) * lamp;
    // Lift the midtones under the membrane, preserving dark grooves and amber status tips.
    let exposure = mix(1.60, 1.12, page.light);
    let meat = vec3f(0.245, 0.007, 0.012) * shade * fibre.x * fibre.x * exposure;
    let dew = vec3f(0.59, 0.29, 0.26) * fibre.y * lamp * lamp;
    // In Blood Mode the cells are seen rushing under it.
    let flow = k.rgb * mix(vec3f(0.11, 0.026, 0.032), vec3f(0.62, 0.10, 0.10), step(1.5, page.flesh));
    c = mix(c, meat + dew + flow + 0.1 * c, mask);
  }
  // A big one lights up from its wall inwards, not all at once.
  c += own * lit * mix(0.85, 0.12 + 1.5 * pow(1.0 - clamp(round_ * 1.6, 0.0, 1.0), 2.0), hall);
  // The wall: clear, wet, brighter where it turns away.
  let fr = 0.97 * pow(1.0 - n.z, 4.6) + 0.02 * (1.0 - hall); let r = reflect(vec3f(0, 0, -1), n);
  let key = lamp(r.xy, vec2f(-0.36, -0.70), vec2f(0.46, 0.060), mix(0.34, 0.10, big)) * mix(0.62, 1.0, big); let side = lamp(r.xy, vec2f(0.80, 0.30), vec2f(0.03, 0.36), 0.08); let point_ = pow(max(dot(r, normalize(vec3f(-0.30, -0.52, 0.80))), 0.0), 220.0);
  let room = mix(vec3f(0.34, 0.09, 0.10), vec3f(0.95, 0.72, 0.68), smoothstep(0.5, -0.9, r.y)); let wet = smoothstep(0.02, 0.20, f.x - EDGE) * mix(0.42, 1.0, big);
  c += (1.0 - 0.84 * min(page.flesh, 1.0)) * (room * fr * mix(0.38, 0.62, page.light) + wet * (vec3f(1.0, 0.92, 0.88) * (key * (0.52 + fr) + point_ * 2.6) + vec3f(1.0, 0.62, 0.56) * side * (0.09 + fr * 0.5)));
  return vec4f(c * edge, edge);
}

// Its light and its shadow, blurred: colour is what is bright, alpha what covers the page.
@group(0) @binding(6) var from_: texture_2d<f32>;
@fragment fn shrink(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let d = 1.0 / vec2f(textureDimensions(from_)); let uv = at.xy * 4.0 * d; var c = vec4f(0.0);
  for (var i = 0; i < 4; i++) { let t = textureSampleLevel(from_, soft, uv + (vec2f(f32(i % 2), f32(i / 2)) * 2.0 - 1.0) * d, 0.0); let top = max(t.r, max(t.g, t.b)); c += vec4f(t.rgb * smoothstep(0.30, 1.10, top), t.a); }
  return c * 0.25;
}
@fragment fn halve(@builtin(position) at: vec4f) -> @location(0) vec4f { return textureSampleLevel(from_, soft, at.xy * 2.0 / vec2f(textureDimensions(from_)), 0.0); }
fn blur(at: vec2f, d: vec2f) -> vec4f {
  let px = 1.0 / vec2f(textureDimensions(from_)); let uv = at * px; var c = textureSampleLevel(from_, soft, uv, 0.0) * 0.1964;
  c += (textureSampleLevel(from_, soft, uv + d * px * 1.4117, 0.0) + textureSampleLevel(from_, soft, uv - d * px * 1.4117, 0.0)) * 0.2969;
  c += (textureSampleLevel(from_, soft, uv + d * px * 3.2941, 0.0) + textureSampleLevel(from_, soft, uv - d * px * 3.2941, 0.0)) * 0.0945;
  c += (textureSampleLevel(from_, soft, uv + d * px * 5.1765, 0.0) + textureSampleLevel(from_, soft, uv - d * px * 5.1765, 0.0)) * 0.0104; return c;
}
@fragment fn across(@builtin(position) at: vec4f) -> @location(0) vec4f { return blur(at.xy, vec2f(1.0, 0.0)); }
@fragment fn down(@builtin(position) at: vec4f) -> @location(0) vec4f { return blur(at.xy, vec2f(0.0, 1.0)); }

@group(0) @binding(7) var near_: texture_2d<f32>;
@group(0) @binding(8) var wide_: texture_2d<f32>;
@fragment fn show(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let uv = at.xy / page.size; let px = page.scale / page.size; let b = textureLoad(from_, vec2i(at.xy), 0);
  let near = textureSampleLevel(near_, soft, uv, 0.0); let wide = textureSampleLevel(wide_, soft, uv, 0.0);
  let drop_ = textureSampleLevel(near_, soft, uv - vec2f(2.0, 5.0) * px, 0.0).a; let thrown = textureSampleLevel(wide_, soft, uv - vec2f(5.0, 14.0) * px, 0.0).a;
  var c = b.rgb + near.rgb * 0.22 * b.a; c = c * (1.0 + c * 0.16) / (1.0 + c * 0.62); var o = pow(clamp(c, vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 2.1)) * step(0.001, b.a);
  let shade = clamp(drop_ * 0.34 + thrown * 0.26, 0.0, 1.0) * (1.0 - b.a);
  if (page.light > 0.5) {
    // On paper: a warm shadow, and a blush where the blood shines through.
    let blush = (1.0 - 0.65 * min(page.flesh, 1.0)) * clamp(near.r * 0.30 + wide.r * 0.42, 0.0, 0.5) * (1.0 - b.a);
    let a = shade * mix(0.85, 0.29, min(page.flesh, 1.0)); let under = vec4f(vec3f(0.20, 0.035, 0.040) * a, a); let red = vec4f(vec3f(0.95, 0.20, 0.17) * blush * 0.55, blush * 0.55);
    let back = red + under * (1.0 - red.a); return vec4f(o + back.rgb, b.a + back.a) + (grain(at.xy) - 0.5) / 255.0 * step(0.004, b.a + back.a);
  }
  let glow = (1.0 - 0.56 * min(page.flesh, 1.0)) * pow(max(near.rgb * 0.34 + wide.rgb * 0.62, vec3f(0.0)), vec3f(0.80)) * (1.0 - b.a) * (0.9 + 0.25 * page.beat);
  let a = shade * 0.8; let back = vec4f(glow, max(a, clamp(glow.r * 0.55, 0.0, 1.0)));
  return vec4f(o + back.rgb, b.a + back.a) + (grain(at.xy) - 0.5) / 255.0 * step(0.004, b.a + back.a);
}
