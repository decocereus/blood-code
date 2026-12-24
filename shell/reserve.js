// The levels of the plans, drawn. src/reserve_tube.blood moves them; a frame is asked for only while one of them moves.
import { extra } from './main.js'
const app = window.bloodCode, x = app.exports, doc = document.documentElement, slow = matchMedia('(prefers-reduced-motion: reduce)'), MAX = 32
let mode = '', gpu, opening, plain = false, running = false, last = 0, frames = 0, spent = 0, worst = 0, out = 0, touched = -1, all = true, list = [], view
const still = () => mode === 'calm' || slow.matches, nums = new Float32Array(8)
async function open() {
  const ad = await navigator.gpu?.requestAdapter({ powerPreference: 'low-power' }).catch(() => null); if (!ad) return null
  const d = await ad.requestDevice(), module = d.createShaderModule({ code: await (await fetch('./reserve.wgsl')).text() }), format = navigator.gpu.getPreferredCanvasFormat()
  const bad = (await module.getCompilationInfo()).messages.find(m => m.type === 'error'); if (bad) throw Error(`reserve.wgsl:${bad.lineNum} ${bad.message}`)
  const pipe = await d.createRenderPipelineAsync({ layout: 'auto', vertex: { module, entryPoint: 'all' }, fragment: { module, entryPoint: 'tube', targets: [{ format }] } }), g = { d, pipe, format }
  d.lost.then(() => { if (gpu === g) { gpu = null; for (const t of list) t.ctx = null; wake() } })
  return g
}
// The size comes from the observer, so nothing is measured while something moves.
const sizes = new ResizeObserver(es => { for (const e of es) { const t = list.find(t => t.c === e.target); if (!t) continue; const b = e.contentRect, k = Math.min(devicePixelRatio, 3); t.w = b.width; t.h = b.height; t.k = k; t.W = Math.max(1, Math.round(b.width * k)); t.H = Math.max(1, Math.round(b.height * k)) } all = true; wake() })
function gather() {
  const now = [...document.querySelectorAll('canvas[data-tube]')]; if (now.length === list.length && now.every((c, i) => list[i].c === c)) return
  for (const t of list) if (!now.includes(t.c)) { sizes.unobserve(t.c); t.buf?.destroy() }
  list = now.map(c => list.find(t => t.c === c) ?? (sizes.observe(c), { c, w: 0 })); all = true
}
function paint(t, o) {
  const { d } = gpu; if (!t.ctx) { t.ctx = t.c.getContext('webgpu'); t.ctx.configure({ device: d, format: gpu.format, alphaMode: 'premultiplied' }); t.buf = d.createBuffer({ size: 32, usage: 72 }); t.group = d.createBindGroup({ layout: gpu.pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: t.buf } }] }) }
  if (t.c.width !== t.W) t.c.width = t.W; if (t.c.height !== t.H) t.c.height = t.H
  nums[0] = t.w; nums[1] = t.h; nums[2] = t.k; nums[3] = doc.classList.contains('dark') ? 0 : 1; nums[4] = view[o]; nums[5] = view[o + 1]; nums[6] = view[o + 2]; d.queue.writeBuffer(t.buf, 0, nums)
  const e = d.createCommandEncoder(), p = e.beginRenderPass({ colorAttachments: [{ view: t.ctx.getCurrentTexture().createView(), loadOp: 'clear', clearValue: [0, 0, 0, 0], storeOp: 'store' }] }); p.setPipeline(gpu.pipe); p.setBindGroup(0, t.group); p.draw(3); p.end(); d.queue.submit([e.finish()])
  if (!t.shown) { t.shown = true; t.c.dataset.drawn = '' }
}
function frame(now) {
  if (!gpu || !mode || document.hidden) { running = false; return }
  const from = performance.now(), dt = Math.min(.1, Math.max(.001, (now - last) / 1000)); last = now
  const more = x.blood_code_reserve(app.handle, still() ? -1 : dt, touched, out, MAX * 8), every = all; if (view?.buffer !== x.memory.buffer) view = new Float32Array(x.memory.buffer, out, MAX * 8); touched = -1; all = false
  for (const t of list) { const o = +t.c.dataset.tube * 8; if (t.w && (every || view[o + 3])) paint(t, o) }
  frames++; const ms = performance.now() - from; spent += ms; if (ms > worst) worst = ms
  if (more || all) requestAnimationFrame(frame); else running = false
}
async function wake() {
  if (!mode || mode === 'off' || plain) return
  gather(); if (!list.length) return
  if (!gpu) { opening ??= open().catch(e => { console.warn('reserve', e); return null }).finally(() => { opening = null }); gpu = await opening; if (!gpu) { plain = true; return } gather() }
  out ||= x.blood_alloc(MAX * 32, 16) >>> 0
  if (!running && !document.hidden) { running = true; last = performance.now() - 16; requestAnimationFrame(frame) }
}
Object.assign(extra, {
  'reserve-css': css => { document.head.appendChild(document.createElement('style')).textContent = css },
  // Told after the rows are on the page, whenever a level, their order or the wish for motion changed. Empty when the page is closed.
  reserve: v => { mode = v; if (!v) { sizes.disconnect(); for (const t of list) t.buf?.destroy(); list = []; return } all = true; queueMicrotask(wake) },
})
document.addEventListener('pointerover', e => {
  if (!mode || still() || !gpu) return; const row = e.target.closest?.('.rv-row'); if (!row || row.contains(e.relatedTarget)) return
  const c = row.querySelector('canvas[data-tube]'); if (c) { touched = +c.dataset.tube; wake() }
}, { passive: true })
document.addEventListener('visibilitychange', () => { all = true; wake() }); slow.addEventListener('change', () => { all = true; wake() }); new MutationObserver(() => { if (mode) { all = true; wake() } }).observe(doc, { attributes: true, attributeFilter: ['class'] })
window.reserve = { get frames() { return frames }, get spent() { return spent }, get worst() { return worst }, reset() { frames = spent = worst = 0 }, get running() { return running }, get plain() { return plain } }
