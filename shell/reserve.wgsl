// The level of a plan: blood in a glass tube that lies on its side. src/reserve_tube.blood says where its front stands.
// The front is the reading, so it is the sharpest and brightest edge in the picture; all else is quiet.
struct Tube { size: vec2f, scale: f32, light: f32, level: f32, bend: f32, fresh: f32, pad: f32 }
@group(0) @binding(0) var<uniform> t: Tube;
@vertex fn all(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { let p = array(vec2f(-1, -3), vec2f(-1, 1), vec2f(3, 1)); return vec4f(p[i], 0, 1); }

fn pill(p: vec2f, half_: vec2f) -> f32 { let r = half_.y; return length(vec2f(max(abs(p.x) - half_.x + r, 0.0), p.y)) - r; }
fn over(a: vec4f, b: vec4f) -> vec4f { return a + b * (1.0 - a.a); }

@fragment fn tube(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let px = 1.0 / t.scale; let size = t.size; let p = at.xy / t.scale; let mid = size * 0.5; let q = p - mid;
  // How far this point is ahead of the front, and how fast that changes from one pixel to the next.
  let wall = 1.5; let r = mid.y - wall; let c = clamp(q.y / r, -1.0, 1.0); let deep = sqrt(max(1.0 - c * c, 0.0));
  let front = wall + (size.x - 2.0 * wall) * t.level + 3.0 * (1.0 - t.level) * step(0.0001, t.level) - (5.0 + t.bend) * deep * smoothstep(1.0, 0.97, t.level);
  let ahead = p.x - front; let soft = clamp(fwidth(ahead), px, 4.0 * px) * 0.6;
  let glass = pill(q, mid); let shape = 1.0 - smoothstep(-px, 0.0, glass); if (shape <= 0.0) { return vec4f(0); }
  // The bore is a little inside the wall. Across it, `c` is 0 in the middle and 1 at the wall.
  let inner = pill(q, mid - wall);

  // Empty glass: hardly there, a wall and one line of light.
  let ink = mix(vec3f(1.0, 0.86, 0.84), vec3f(0.30, 0.05, 0.08), t.light);
  var a = mix(0.055, 0.075, t.light) + 0.085 * smoothstep(-2.6, -0.2, glass) * (0.6 + 0.4 * abs(c));
  let shine = exp(-pow((c + 0.50) / 0.20, 2.0)) * smoothstep(0.0, 9.0, -inner);
  var out = vec4f(ink * a, a);
  if (t.light < 0.5) { let w = shine * 0.045; out = over(vec4f(vec3f(1.0, 0.93, 0.91) * w, w), out); } else { let w = shine * 0.35; out = over(vec4f(vec3f(1.0) * w, w), out); }

  // The blood. Its rim climbs the wall in front of the middle, so the front is a hollow curve.
  let body = (1.0 - smoothstep(-soft, soft, ahead)) * (1.0 - smoothstep(-px, 0.0, inner)) * step(0.0001, t.level);
  if (body > 0.0) {
    // Light goes through: thin at the walls it is bright, through the middle it is deep.
    let thin = mix(vec3f(0.98, 0.15, 0.16), vec3f(0.86, 0.055, 0.095), t.light); let core = mix(vec3f(0.76, 0.035, 0.075), vec3f(0.60, 0.012, 0.050), t.light);
    var b = mix(thin, core, pow(deep, 1.35));
    // Lit from above: the lower wall catches what came through.
    b += vec3f(0.17, 0.035, 0.035) * pow(max(c, 0.0), 2.5) * (1.0 - t.light * 0.5); b *= 1.0 - 0.20 * smoothstep(-0.55, -1.0, c);
    // What just came in is full of oxygen.
    b = mix(b, b * 1.18 + vec3f(0.13, 0.035, 0.025), t.fresh * exp(min(ahead, 0.0) / 120.0));
    // The front itself: a thin bright skin, and the shade of its hollow right behind.
    let skin = exp(-pow((ahead + 0.9) / 0.75, 2.0)); let shade = exp(min(ahead + 1.5, 0.0) / 4.5) * deep;
    b = b * (1.0 - 0.28 * shade) ; b = mix(b, vec3f(1.0, 0.47, 0.42), skin * 0.85 * smoothstep(1.0, 0.985, t.level));
    b = mix(b, vec3f(1.0, 0.86, 0.83), shine * 0.20 * smoothstep(1.0, 9.0, -ahead));
    out = over(vec4f(min(b, vec3f(1.0)) * body, body), out);
  }
  return out * shape;
}
