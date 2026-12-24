// The one renderer behind every living part of the app: one device, one frame loop, asleep while nothing moves.
// What is shown, where and why is decided in src/live_*.blood; here are the measuring, the card and the pointer.
import { extra } from './main.js'
const app = window.bloodCode, x = app.exports, doc = document.documentElement, find = s => document.querySelector(s), slow = matchMedia('(prefers-reduced-motion: reduce)')
const V = { M: 72, T: 3, B: 1200, C: 120, HEAD: 32 }, blobs = V.HEAD + V.T * V.M * 8, cells = blobs + V.B * 8, cols = cells + V.C * 8, ends = cols + 24, I = { HEAD: 16, S: 28, W: 132, H: 100 }, flow = I.HEAD + I.S * 8, inks = flow + I.W * I.H * 2
let scene = '', mode = '', lines = false, gpu, opening, plain = false, running = false, last = 0, dirty = true, frames = 0, spent = 0, worst = 0, out = 0, size = 0
const still = () => mode === 'calm' || slow.matches
// Numbers for Blood.
const lay = nums => { const n = nums.length, p = x.blood_alloc(n * 4, 16) >>> 0; new Float32Array(x.memory.buffer, p, n).set(nums); try { x.blood_code_living_lay(app.handle, p, n) } finally { x.blood_free(p, n * 4) } app.drain() }

// The card
const add = { srcFactor: 'one', dstFactor: 'one' }, over = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, half = 'rgba16float'
async function open() {
  const ad = await navigator.gpu?.requestAdapter({ powerPreference: 'low-power' }).catch(() => null); if (!ad) return null
  const d = await ad.requestDevice(), module = d.createShaderModule({ code: await (await fetch('./live_stage.wgsl')).text() }), format = navigator.gpu.getPreferredCanvasFormat()
  // A card that cannot take the drawing gets the plain one, and says why.
  const bad = (await module.getCompilationInfo()).messages.find(m => m.type === 'error'); if (bad) throw Error(`live_stage.wgsl:${bad.lineNum} ${bad.message}`)
  d.onuncapturederror = e => { console.warn('living', e.error.message); d.onuncapturederror = null; plain = true; gpu = null; doc.dataset.living = 'plain'; d.destroy(); renew(); wake() }
  const buf = (floats, usage) => d.createBuffer({ size: floats * 4, usage: usage | 8 })
  const g = { d, module, format, page: buf(12, 64), over: buf(12, 64), nums: buf(ends, 128), water: buf(inks, 128), stones: buf(36, 64), soft: d.createSampler({ magFilter: 'linear', minFilter: 'linear' }), pipes: {}, on: new Map() }
  d.lost.then(() => { if (gpu === g) { gpu = null; wake() } })
  return g
}
const pipe = (name, vs, fs, topology, targets) => gpu.pipes[name] ??= gpu.d.createRenderPipeline({ layout: 'auto', vertex: { module: gpu.module, entryPoint: vs }, fragment: { module: gpu.module, entryPoint: fs, targets }, primitive: { topology } })
const melt = [{ format: half, blend: { color: add, alpha: add } }, { format: half, blend: { color: add, alpha: add } }]
const bind = (p, list) => gpu.d.createBindGroup({ layout: p.getBindGroupLayout(0), entries: list.map(([binding, resource]) => ({ binding, resource })) })
const clear = view => ({ view, loadOp: 'clear', clearValue: [0, 0, 0, 0], storeOp: 'store' })
// The pigment of the water outlives its canvas: water() pours it into the next one.
const drop = tex => { if (tex && tex !== gpu.pigment?.tex) for (const t of tex) t.destroy() }
// A canvas with the textures it needs, made again when its size changes.
function fit(c, w, h, k, kinds) {
  const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)); let s = gpu.on.get(c)
  if (!s) { s = { ctx: c.getContext('webgpu') }; s.ctx.configure({ device: gpu.d, format: gpu.format, alphaMode: 'premultiplied' }); gpu.on.set(c, s); for (const o of gpu.on.keys()) if (!o.isConnected && o !== c) { drop(gpu.on.get(o).tex); gpu.on.delete(o) } }
  if (c.width !== W || c.height !== H || s.kinds !== kinds) {
    if (c.width !== W) c.width = W; if (c.height !== H) c.height = H; c.style.width = w + 'px'; c.style.height = h + 'px'
    drop(s.tex); s.kinds = kinds; s.groups = {}
    s.tex = kinds.split(' ').map(v => { const [format, part] = v.split('/'); return gpu.d.createTexture({ size: [Math.max(1, Math.round(W / (part ?? 1))), Math.max(1, Math.round(H / (part ?? 1)))], format, usage: 20 }) }); s.views = s.tex.map(t => t.createView())
  }
  return s
}
const paper = () => doc.classList.contains('dark') ? 0 : 1

// The vessel, or with `up` what runs over the page: the letters of a sent message.
function body(c, w, h, k, up, f) {
  const { d } = gpu, s = fit(c, w, h, k, `${half} ${half} rgba8unorm`), page = up ? gpu.over : gpu.page, nt = up ? 0 : f[0], own = f[5], nb = up ? f[1] - own : own, nc = up ? 0 : f[2]
  const dx = up ? up.x : 0, dy = up ? up.y : 0
  d.queue.writeBuffer(page, 0, new Float32Array([w, h, k, paper(), dx, dy, up ? 1 : 0, 0]))
  const tube = pipe('tube', 'tube', 'field', 'triangle-strip', melt), drop = pipe('drop', 'drop', 'field', 'triangle-strip', melt), cell = pipe('cell', 'cell', 'disc', 'triangle-strip', [{ format: 'rgba8unorm', blend: { color: over, alpha: over } }]), all = pipe('body', 'all', 'body', 'triangle-list', [{ format: gpu.format }])
  const base = p => bind(p, [[0, { buffer: page }], [1, { buffer: gpu.nums }]]), g = s.groups
  if (!g.last) { g.tube = base(tube); g.drop = base(drop); g.cell = base(cell); g.last = bind(all, [[0, { buffer: page }], [1, { buffer: gpu.nums }], [2, s.views[0]], [3, s.views[1]], [4, s.views[2]], [5, gpu.soft]]) }
  const e = d.createCommandEncoder(); let p = e.beginRenderPass({ colorAttachments: [clear(s.views[0]), clear(s.views[1])] })
  if (nt) { p.setPipeline(tube); p.setBindGroup(0, g.tube); p.draw(V.M * 2, nt) } if (nb) { p.setPipeline(drop); p.setBindGroup(0, g.drop); p.draw(4, nb, 0, up ? own : 0) } p.end()
  p = e.beginRenderPass({ colorAttachments: [clear(s.views[2])] }); if (nc) { p.setPipeline(cell); p.setBindGroup(0, g.cell); p.draw(4, nc) } p.end()
  p = e.beginRenderPass({ colorAttachments: [clear(s.ctx.getCurrentTexture().createView())] }); p.setPipeline(all); p.setBindGroup(0, g.last); p.draw(3); p.end(); d.queue.submit([e.finish()])
}
// The water: its pigment is moved on, then lit.
let fresh = false
function water(c, w, h, k, f, times, seen = true) {
  const { d } = gpu, s = fit(c, w, h, k, `${half}/1.35 ${half}/1.35`)
  if (gpu.pigment?.tex !== s.tex) {
    const old = gpu.pigment; gpu.pigment = { tex: s.tex, views: s.views, turn: 0 }
    if (old && !fresh) { const p = pipe('spread', 'whole', 'spread', 'triangle-list', [{ format: half }]), e = d.createCommandEncoder(), q = e.beginRenderPass({ colorAttachments: [clear(s.views[0])] }); q.setPipeline(p); q.setBindGroup(0, bind(p, [[2, old.views[old.turn]], [5, gpu.soft]])); q.draw(3); q.end(); d.queue.submit([e.finish()]) }
    drop(old?.tex)
  }
  const now = gpu.pigment; fresh = false
  d.queue.writeBuffer(gpu.page, 0, new Float32Array([w, h, k, paper(), still() ? 1 : 0, 0, 0, 0]))
  const move = pipe('carry', 'all', 'carry', 'triangle-list', [{ format: half }]), show = pipe('show', 'all', 'show', 'triangle-list', [{ format: gpu.format }]), g = s.groups
  g.move ??= [0, 1].map(i => bind(move, [[0, { buffer: gpu.page }], [1, { buffer: gpu.water }], [2, s.views[i]], [5, gpu.soft], [6, { buffer: gpu.stones }]])); g.show ??= [0, 1].map(i => bind(show, [[0, { buffer: gpu.page }], [1, { buffer: gpu.water }], [2, s.views[i]], [5, gpu.soft], [6, { buffer: gpu.stones }]]))
  const e = d.createCommandEncoder(), from = now.turn; let p
  if (times) { p = e.beginRenderPass({ colorAttachments: [clear(s.views[1 - from])] }); p.setPipeline(move); p.setBindGroup(0, g.move[from]); p.draw(3); p.end(); now.turn = 1 - from }
  if (!seen) return d.queue.submit([e.finish()])
  p = e.beginRenderPass({ colorAttachments: [clear(s.ctx.getCurrentTexture().createView())] }); p.setPipeline(show); p.setBindGroup(0, g.show[now.turn]); p.draw(3); p.end(); d.queue.submit([e.finish()])
}
const put = (to, at, n) => n > 0 && gpu.d.queue.writeBuffer(to, at * 4, x.memory.buffer, out + at * 4, n * 4)

// Where things are
const canvas = () => find('canvas[data-living]')
let area, hears = false, quiet, cx = 0, cy = 0, stones = []
function measure() {
  const c = canvas(); if (!c) return; const r = (area = c.parentElement).getBoundingClientRect(), o = find('[data-slot=composer-shell]')?.getBoundingClientRect(); if (!o || !r.width) return
  cx = r.x; cy = r.y; dirty = false
  if (scene === 'vein') {
    const v = find('[data-vial]')?.getBoundingClientRect(), list = lines && find('[data-r=rows]'); let y = 0, has = 0
    // The last line of the last row: where the agent is.
    for (let e = list?.lastElementChild; e; e = e.previousElementSibling) if (e.classList.contains('messages-timeline-row-frame')) { const b = e.getBoundingClientRect(); if (b.height > 4) { const t = e.querySelector('[data-r^="text:"]')?.getBoundingClientRect(); y = (t?.height > 8 ? t.bottom - 12 : b.y + Math.min(b.height / 2, 16)) - r.y; has = 1; break } }
    lay([1, r.width, r.height, o.x - r.x, o.y - r.y, o.width, o.height, v ? v.x - r.x : 0, v ? v.y - r.y : 0, v ? v.width : 0, v ? v.height : 0, y, has, 0]); area.w = Math.max(24, Math.ceil(o.x - r.x + (hears ? o.width : 3))); area.h = r.height; area.box = o
  } else if (scene === 'ink') {
    const top = area.getBoundingClientRect(), all = [find('[data-r=hero]')?.firstElementChild, find('[data-slot=composer-host]') ?? find('[data-slot=composer-shell]'), find('[data-slot=composer-context-strip]'), find('[data-r=aside]')?.firstElementChild].map((e, i) => { const b = e?.getBoundingClientRect(); return b?.width ? [b.x - top.x - [26, 7, 4, 7][i], b.y - top.y - [14, 7, 4, 7][i], b.width + [52, 14, 8, 14][i], b.height + [28, 14, 8, 14][i]].map(Math.round) : null }).filter(Boolean)
    stones = all; lay([2, r.width, r.height, ...all.flat()]); area.w = r.width; area.h = r.height
  }
}

// The one loop
let held = 0
function frame(t) {
  const c = canvas(); if (!c || !area || document.hidden || !scene || scene === 'fleet') { running = false; return }
  const from = performance.now(), dt = Math.min(.1, Math.max(.001, (t - last) / 1000)); last = t
  if (dirty || lines || scene === 'ink' && frames % 20 === 0) measure()
  let more = x.blood_code_living(app.handle, still() ? -1 : dt, out, size), f = new Float32Array(x.memory.buffer, out, size)
  if (scene === 'vein') {
    if (still()) more = false
    if (!gpu) sketch(c, f); else {
      put(gpu.nums, 0, V.HEAD + f[0] * V.M * 8); put(gpu.nums, blobs, f[1] * 8); put(gpu.nums, cells, f[2] * 8); put(gpu.nums, cols, 24)
      body(c, area.w, area.h, Math.min(devicePixelRatio, 2), null, f); send(f)
    }
  } else if (gpu) {
    // Without motion the water is shown as it has settled.
    if (still()) { for (let i = 0; i < 4; i++) { if (i) { x.blood_code_living(app.handle, .0333, out, size); f = new Float32Array(x.memory.buffer, out, size) } push(f); water(c, area.w, area.h, 1, f, 1, held >= 148) } held += 4; more = held < 152; if (!more) held = 0 }
    else { push(f); water(c, area.w, area.h, Math.min(devicePixelRatio, 1.5), f, 1) }
  } else more = false
  frames++; const ms = performance.now() - from; spent += ms; if (ms > worst) worst = ms
  c.dataset.drawn = ''; if (more) requestAnimationFrame(frame); else running = false
}
function push(f) { const n = new Float32Array(36); n[0] = Math.min(8, stones.length); stones.slice(0, 8).forEach((r, i) => n.set(r, 4 + i * 4)); gpu.d.queue.writeBuffer(gpu.stones, 0, n); put(gpu.water, 0, I.HEAD + f[3] * 8); put(gpu.water, flow, f[1] * I.W * 2) }
// A canvas that has had one kind of drawing cannot take the other.
const renew = () => { const c = canvas(); if (c) c.replaceWith(c.cloneNode()) }
export async function wake() {
  if (!canvas() || !scene || scene === 'fleet') return
  size ||= x.blood_code_living_size() >>> 0; out ||= x.blood_alloc(size * 4, 16) >>> 0
  if (!gpu && !plain) { opening ??= open().catch(e => { console.warn('living', e); return null }).finally(() => { opening = null }); gpu = await opening; if (!gpu) { plain = true; doc.dataset.living = 'plain' } if (!canvas()) return }
  if (dirty) measure()
  if (!running && !document.hidden) { running = true; last = performance.now() - 16; requestAnimationFrame(frame) }
}
const again = () => { dirty = true; wake() }

// Without WebGPU the vessel is a plain line; the vial is drawn by the style sheet.
function sketch(c, f) {
  const k = Math.min(devicePixelRatio, 2), g = c.getContext('2d'); if (!g) return; const w = area.w, h = area.h; if (c.width !== w * k | 0) { c.width = w * k; c.height = h * k; c.style.width = w + 'px'; c.style.height = h + 'px' }
  const tone = o => f[o + 4] > .5 ? 'rgb(214 158 32)' : f[o + 5] > .5 ? 'rgb(226 104 28)' : `rgb(${70 + 150 * f[o + 3] | 0} ${12 + 10 * f[o + 3] | 0} ${18 + 12 * f[o + 3] | 0})`
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'round'
  for (let v = 0; v < Math.min(2, f[0]); v++) for (let i = v ? 0 : 5; i < V.M - 1; i++) { const o = V.HEAD + (v * V.M + i) * 8; g.strokeStyle = tone(o); g.lineWidth = f[o + 2] * 1.6; g.beginPath(); g.moveTo(f[o], f[o + 1]); g.lineTo(f[o + 8], f[o + 9]); g.stroke() }
  for (let b = 0; b < f[5]; b++) { const o = blobs + b * 8; g.fillStyle = tone(o); g.beginPath(); g.arc(f[o], f[o + 1], Math.max(0, f[o + 2]), 0, 7); g.fill() }
}

// A sent message
let sheet, seen
const top = () => sheet ??= document.body.appendChild(Object.assign(document.createElement('canvas'), { ariaHidden: 'true' })), veil = on => { const c = top(); c.dataset.livingOver = ''; c.style.display = on ? 'block' : 'none' }
let flies = false
// Before the text is gone: which letters stood where.
function letters() {
  const d = find('[data-input=draft]'); if (mode !== 'full' || slow.matches || scene !== 'vein' || !gpu || !d?.textContent.trim()) return
  const r = document.createRange(), g = getComputedStyle(d), box = d.getBoundingClientRect(), pen = new OffscreenCanvas(1, 1), w = Math.ceil(box.width), h = Math.ceil(Math.min(box.height, 120)); pen.width = w; pen.height = h
  const p = pen.getContext('2d', { willReadFrequently: true }); p.font = `${g.fontWeight} ${g.fontSize} ${g.fontFamily}`; p.textBaseline = 'middle'; p.fillStyle = '#fff'
  const walk = document.createTreeWalker(d, 4); let n, long = 0
  while ((n = walk.nextNode()) && long < 400) for (const m of n.data.matchAll(/\S+/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getClientRects()[0]; if (b && b.y < box.y + h) p.fillText(m[0], b.x - box.x, b.y - box.y + b.height / 2); if ((long += m[0].length) > 400) break }
  const px = p.getImageData(0, 0, w, h).data, all = []; for (let y = 1; y < h; y += 2) for (let q = 1 + y % 4 / 2; q < w; q += 2) if (px[(y * w + (q | 0)) * 4 + 3] > 110) all.push(q | 0, y)
  // At most eleven hundred of them, spread evenly over the text.
  const count = all.length / 2, by = Math.max(1, count / 1100), nums = [6]; for (let i = 0; i < count; i += by) { const j = (i | 0) * 2; nums.push(all[j] + box.x - cx, all[j + 1] + box.y - cy) }
  if (nums.length > 8) seen = { nums, at: performance.now() }
}
function send(f) {
  if (f[4] >= 1 || f[1] <= f[5]) { if (flies) { flies = false; veil(false); delete doc.dataset.sent } return }
  const o = area.box, x0 = Math.max(0, o.x - cx - 70), y0 = Math.max(0, o.y - cy - 40), w = Math.min(o.width + 90, innerWidth - cx - x0), h = Math.min(innerHeight - cy - y0, o.height + 60), c = top()
  if (!flies) { flies = true; veil(true) } c.style.left = cx + x0 + 'px'; c.style.top = cy + y0 + 'px'; body(c, Math.ceil(w), Math.ceil(h), Math.min(devicePixelRatio, 2), { x: x0, y: y0 }, f)
}
addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.dataset?.input === 'draft') { letters(); setTimeout(sent) } }, true)
addEventListener('submit', () => { letters(); setTimeout(sent) }, true)
function sent() { const s = seen; seen = null; if (!s || find('[data-input=draft]')?.textContent.trim()) return; doc.dataset.sent = ''; lay(s.nums); again() }

// Down a vessel into a thread, and back: a ring of its wall passes, and the page is already there.
let ride, from = [innerWidth / 2, innerHeight / 2]
addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; ride = null }, true); addEventListener('keydown', () => { ride = null }, true)
async function travel(out_) {
  if (still() || document.hidden) return; if (!gpu) { await wake(); if (!gpu) return }
  const mine = ride = { t: performance.now() }, m = find('main:not([style*="display:none"])')?.getBoundingClientRect() ?? { x: 0, y: 0, width: innerWidth, height: innerHeight }, x0 = 0, c = top(), w = innerWidth, h = innerHeight; c.style.left = c.style.top = '0'; c.style.zIndex = 70
  const p = pipe('ride', 'all', 'ride', 'triangle-list', [{ format: gpu.format }]), mid = [m.x + m.width / 2, m.y + m.height / 2]; let group
  const go = t => {
    const k = Math.min(1, (t - mine.t) / 330); if (ride !== mine || k >= 1) { if (ride === mine || !ride) { veil(false); c.style.zIndex = ''; ride = null } return }
    const from_ = performance.now(), s = fit(c, w, h, Math.min(devicePixelRatio, 1), 'rgba8unorm/64'); gpu.d.queue.writeBuffer(gpu.over, 0, new Float32Array([w, h, Math.min(devicePixelRatio, 1), paper(), k, out_ ? 1 : 0, 0, 0, ...from, ...mid])); s.groups.ride ??= bind(p, [[0, { buffer: gpu.over }]])
    const e = gpu.d.createCommandEncoder(), q = e.beginRenderPass({ colorAttachments: [clear(s.ctx.getCurrentTexture().createView())] }); q.setPipeline(p); q.setBindGroup(0, s.groups.ride); q.draw(3); q.end(); gpu.d.queue.submit([e.finish()]); veil(true); frames++; spent += performance.now() - from_; requestAnimationFrame(go)
  }
  requestAnimationFrame(go)
}

// What Blood tells, and what the page does
const sizes = new ResizeObserver(again); let watched, inner
Object.assign(extra, {
  'living-css': css => { document.head.appendChild(document.createElement('style')).textContent = css },
  living: v => {
    const [s, m, l, go] = v.split('\n'); if (s !== scene) dirty = fresh = true; scene = s; mode = m; lines = !!l; const c = canvas()
    if (c && c !== watched) { sizes.disconnect(); sizes.observe((watched = c).parentElement) } const o = find('[data-slot=composer-shell]'); if (o && (o !== inner || c)) sizes.observe(inner = o)
    dirty = true; queueMicrotask(wake); if (go) travel(go === 'out')
  },
  livingVoice: v => { if (scene !== 'vein' || mode !== 'full') return; lay([5, v]); clearTimeout(quiet); if (v < 0) quiet = setTimeout(() => { hears = false; again() }, 1500); else if (!hears) { hears = true; dirty = true } wake() },
})
document.addEventListener('scroll', e => { if (lines && !running && scene === 'vein' && e.target.contains?.(find('[data-r=rows]'))) again() }, { capture: true, passive: true })
let px = 0, py = 0, pt = 0
addEventListener('pointermove', e => {
  const dt = Math.max(8, e.timeStamp - pt) / 1000, dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; pt = e.timeStamp
  if (scene !== 'ink' || !gpu || mode !== 'full' || slow.matches || dt > .1 || Math.hypot(dx, dy) < 1.5 || e.clientX < cx || e.clientY < cy) return
  lay([3, px - cx, py - cy, dx / dt * .5, dy / dt * .5]); wake()
}, { passive: true })
addEventListener('input', e => {
  if (e.target.dataset?.input !== 'draft' || scene !== 'ink' || !gpu || mode !== 'full' || slow.matches || e.inputType?.startsWith('delete')) return
  const s = getSelection(), o = find('[data-slot=composer-context-strip]')?.getBoundingClientRect() ?? find('[data-slot=composer-shell]').getBoundingClientRect(), g = s.rangeCount ? s.getRangeAt(0).getBoundingClientRect() : null, b = e.target.getBoundingClientRect()
  lay([4, (g?.x || b.x) - cx, o.bottom - cy + 13, 0]); wake()
})
addEventListener('resize', again); document.addEventListener('visibilitychange', wake); slow.addEventListener('change', again); new MutationObserver(again).observe(doc, { attributes: true, attributeFilter: ['class', 'style'] })
export const living = window.living = { get frames() { return frames }, get spent() { return spent }, get worst() { return worst }, reset() { frames = spent = worst = 0 }, get running() { return running }, get plain() { return plain }, get scene() { return scene } }
lay([0, 0])
