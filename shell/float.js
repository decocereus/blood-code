// A page or a device over the chat: where the small window is, how it is dragged and resized, and the lane the chat keeps beside it.
// Geometry, clamping, reflow, and gesture math live in src/float_geom.blood; this shim owns DOM measurement, pointer capture, and the sheet.
import { extra } from './main.js'
export const shapes = {}, laid = []

const sheet = new CSSStyleSheet(); document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
const probe = document.createElement('div'); probe.ariaHidden = 'true'; probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;height:0;width:var(--chat-content-max-width,768px);min-width:40rem'; document.body.append(probe)
// Its place and width by thread, for as long as it floats there.
const spots = new Map()
let grip = null, drawn = null, watched = [], text = '', mem = null, inPtr = 0, outPtr = 0, bar = 0
export const held = () => !!grip
const box = () => document.querySelector('[data-device-float]'), chat = e => e?.closest('[data-chat-canvas]'), key = e => e.dataset.home + '\t' + e.dataset.deviceFloat
const source = e => {
  if (e.dataset.platform === 'web') {
    const own = shapes.web?.(e.dataset.page); if (own) return own
    // The bar under a streamed page. Its last height is kept, so the next window starts at the right size.
    bar = e.querySelector('[data-far-bar]')?.getBoundingClientRect().height || bar
    return { ...shapes.far?.(e.dataset.page) ?? { width: 1280, height: 800 }, bar: e.querySelector('[data-server-browser-surface]') ? bar : 0 }
  }
  const w = +e.dataset.w, h = +e.dataset.h, a = Math.max(w, h), b = Math.min(w, h); if (!w) return { width: 1000, height: 1000 / (e.dataset.platform === 'ios' ? 9 / 19.5 : 9 / 20) }
  return e.dataset.turn?.startsWith('landscape') ? { width: a, height: b } : { width: b, height: a }
}
const room = c => ({ width: c.clientWidth, height: c.clientHeight })
const DIRS = { n: 1, s: 2, e: 4, w: 8, ne: 5, nw: 9, se: 6, sw: 10 }
function callGeom(name, args, outLen) {
  const x = window.bloodCode?.exports; if (!x?.[name] || !x.memory) return null
  if (mem !== x.memory) { mem = x.memory; inPtr = 0; outPtr = 0 }
  if (!inPtr) { inPtr = x.blood_alloc(24 * 8, 16) >>> 0; if (!inPtr) return null }
  if (!outPtr) { outPtr = x.blood_alloc(12 * 8, 16) >>> 0; if (!outPtr) return null }
  x.put(inPtr, Float64Array.from(args))
  const code = x[name](inPtr, args.length, outPtr, outLen) >>> 0
  return { code, out: new Float64Array(x.memory.buffer, outPtr, outLen).slice() }
}
function lay() {
  const e = box(), c = chat(e); let css = ''
  if (c && c.clientWidth) {
    const at = c.getBoundingClientRect(), part = q => { const p = [...c.querySelectorAll(q)].find(p => p.getClientRects().length)?.getBoundingClientRect(); return p?.width && p.height ? { left: p.left - at.left, right: p.right - at.left, top: p.top - at.top, bottom: p.bottom - at.top } : null }
    const low = part('[data-chat-composer-stack]') ?? part('[data-chat-composer-surface]'), kept = spots.get(e.dataset.home), size = getComputedStyle(probe), area = room(c)
    const src = grip?.dir ? grip.source : source(e), dc = part('[data-thread-details-card]'), fb = part('[data-thread-find-bar]')
    const res = callGeom('blood_code_float_layout', [
      area.width, area.height, kept?.width != null ? 1 : 0, kept?.width ?? 0, kept?.at ? 1 : 0, kept?.at?.x ?? 0, kept?.at?.y ?? 0,
      src.width, src.height, matchMedia('(min-width:40rem)').matches ? 48 : 12, parseFloat(size.width), parseFloat(size.minWidth),
      low ? area.height - low.top : 0, dc ? 1 : 0, dc?.left ?? 0, dc?.right ?? 0, dc?.bottom ?? 0,
      fb ? 1 : 0, fb?.left ?? 0, fb?.right ?? 0, fb?.bottom ?? 0, e.dataset.platform === 'android' ? 1 : 0, src.bar ?? 0,
    ], 12)
    if (res?.code) {
      const o = res.out, f = { x: o[1], y: o[2], width: o[3], height: o[4] }
      drawn = f
      css = `[data-device-float]{left:${f.x}px;top:${f.y}px;width:${f.width}px;height:${f.height}px;border-radius:${o[8]}px}[data-device-grip=""]{right:${o[9]}px;top:${o[9]}px}[data-chat-canvas]{--chat-lane-inset-start:${o[5]}px!important;--chat-lane-inset-end:${o[6]}px!important}` + (o[10] ? `[data-chat-canvas] [data-tail]{min-height:${o[10]}px}` : '')
    }
  }
  if (css !== text) sheet.replaceSync(text = css)
  for (const f of laid) f()
}
const sizes = new ResizeObserver(() => lay())
const watch = () => { const c = chat(box()), now = c ? [c, probe, ...c.querySelectorAll('[data-chat-composer-stack],[data-thread-details-card],[data-thread-find-bar],[data-far-bar]')] : []; if (now.length === watched.length && now.every((e, i) => e === watched[i])) return; sizes.disconnect(); watched = now; for (const e of now) sizes.observe(e) }

// A finished pull keeps the edges it left when the picture changed its shape under it.
function end() {
  const g = grip; if (!g) return null; grip = null; const e = box()
  if (g.dir && e && key(e) === g.key && drawn) {
    const src = source(e), area = room(chat(e))
    const res = callGeom('blood_code_float_settle', [g.dir, drawn.x, drawn.y, drawn.width, drawn.height, g.source.width, g.source.height, src.width, src.height, area.width, area.height, g.source.bar ?? 0, src.bar ?? 0], 4)
    if (res?.code) spots.set(e.dataset.home, { width: res.out[2], at: { x: res.out[0], y: res.out[1] } })
  }
  lay(); return g
}
addEventListener('pointerdown', e => {
  const h = e.target.closest?.('[data-device-grip]'); for (const p of document.querySelectorAll('[data-pill-open]')) if (!p.contains(e.target)) p.removeAttribute('data-pill-open')
  if (!h || e.button || e.target.closest('button') || !drawn) return
  end(); const b = h.closest('[data-device-float]')
  grip = { pointerId: e.pointerId, pointerType: e.pointerType, pointerX: e.clientX, pointerY: e.clientY, frame: drawn, dir: DIRS[h.dataset.deviceGrip] ?? 0, source: source(b), moved: false, key: key(b), h }; try { h.setPointerCapture(e.pointerId) } catch { }
  e.preventDefault(); e.stopPropagation(); for (const f of laid) f()
}, true)
addEventListener('pointermove', e => {
  const g = grip, b = box(); if (!g || g.pointerId !== e.pointerId) return; if (!b || key(b) !== g.key) { grip = null; return lay() }
  const area = room(chat(b))
  const res = callGeom('blood_code_float_step', [e.buttons, g.pointerX, g.pointerY, e.clientX, e.clientY, g.moved ? 1 : 0, g.dir, g.frame.x, g.frame.y, g.frame.width, g.frame.height, g.source.width, g.source.height, area.width, area.height, g.source.bar ?? 0], 4)
  if (!res || res.code === 0) return; if (res.code === 1) return end()
  g.moved = true; const kept = spots.get(b.dataset.home), o = res.out
  spots.set(b.dataset.home, res.code === 2 ? { width: kept?.width ?? null, at: { x: o[0], y: o[1] } } : { width: o[2], at: { x: o[0], y: o[1] } }); lay()
}, true)
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(k, e => { if (grip?.pointerId !== e.pointerId) return; const g = end(); if (k === 'pointerup' && !g.dir && !g.moved && e.pointerType === 'touch') setTimeout(() => g.h.toggleAttribute('data-pill-open')) }, true)
addEventListener('blur', end)
Object.assign(extra, {
  'device-place': () => requestAnimationFrame(() => { watch(); lay() }),
  // It was closed: the next one starts in the usual corner again.
  'float-forget': home => spots.delete(home),
})
