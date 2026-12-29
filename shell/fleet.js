// What the page of all agents needs from the browser: a socket to every other machine, the graphics card, and where its lines are.
// Which machine is asked what, and everything that moves, is decided in src/fleet*.blood.
import { extra } from './main.js'; import { machines } from './link.js'
const app = window.bloodCode, x = app.exports, find = s => document.querySelector(s), enc = new TextEncoder(), doc = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), KEPT = 'blood:replies', FOLDS = 'blood:fleet', mac = /Mac|iP/.test(navigator.platform)
const give = (fn, bytes, n = bytes.length) => { const p = x.blood_alloc(bytes.byteLength || 1, 16) >>> 0; x.put(p, bytes); try { return app.timed(() => fn(app.handle, p, n)) } finally { x.blood_free(p, bytes.byteLength || 1) } }

const socks = new Map(), hang = id => { const s = socks.get(id); socks.delete(id); s?.close() }
async function dial(id) {
  hang(id); const mine = {}; socks.set(id, { close: () => { mine.off = true } })
  try {
    const m = (await machines()).find(m => m.id === id); if (!m || m.off) throw Error('gone'); app.event('fleet-try', id)
    const url = await m.socket(); if (mine.off) return; const s = new WebSocket(url); socks.set(id, s)
    s.onopen = () => { if (socks.get(id) === s) app.event('fleet-up', id) }
    s.onmessage = e => { if (socks.get(id) === s) app.far(enc.encode(id + '\n' + e.data)) }
    s.onclose = () => { if (socks.get(id) === s) { socks.delete(id); app.event('fleet-gone', id) } }
  } catch (e) { if (!mine.off) { socks.delete(id); app.event('fleet-gone', id, JSON.stringify(e.why ?? { step: 'other-end', detail: e.message })) } }
}

// Drawing. Nothing runs while the page is closed, hidden or still. The picture lies in the scrolled page, a little higher
// than the window, so the browser moves it together with the words; every frame draws the part that is in view.
// Avoid searching the entire thread tree in the frame and scroll handlers.
let surface, viewport
const canvas = () => surface?.isConnected ? surface : (surface = find('canvas[data-fleet-flow]'))
const scroller = () => viewport?.isConnected ? viewport : (viewport = find('[data-fleet-scroll]'))
const OVER = 128, HEAD = 24, V = HEAD, B = HEAD + 88 * 28 * 8, C = B + 120 * 8
let gpu, opening, running = false, last = 0, frames = 0, spent = 0, plain = false
async function open() {
  const ad = await navigator.gpu?.requestAdapter({ powerPreference: 'low-power' }).catch(() => null); if (!ad) return null
  const d = await ad.requestDevice(), module = d.createShaderModule({ code: await (await fetch(new URL('./fleet.wgsl' + new URL(import.meta.url).search, import.meta.url))).text() }), format = navigator.gpu.getPreferredCanvasFormat(), n = (await app.ready(), x.blood_code_flow_size() >>> 0), half = 'rgba16float'
  const page = d.createBuffer({ size: 32, usage: 72 }), nums = d.createBuffer({ size: n * 4, usage: 136 }), one = { srcFactor: 'one', dstFactor: 'one' }, over = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }
  const pipe = (vs, fs, topology, targets) => d.createRenderPipelineAsync({ layout: 'auto', vertex: { module, entryPoint: vs }, fragment: { module, entryPoint: fs, targets }, primitive: { topology } }), strip = 'triangle-strip', full = 'triangle-list', melt = [{ format: half, blend: { color: one, alpha: one } }, { format: half, blend: { color: one, alpha: one } }]
  const [tube, drop, cell, body, shrink, halve, across, down, show] = await Promise.all([pipe('tube', 'field', strip, melt), pipe('drop', 'field', strip, melt), pipe('cell', 'disc', strip, [{ format: half, blend: { color: over, alpha: over } }]), ...['body', 'shrink', 'halve', 'across', 'down'].map(f => pipe('all', f, full, [{ format: half }])), pipe('all', 'show', full, [{ format }])])
  const base = p => d.createBindGroup({ layout: p.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: page } }, { binding: 1, resource: { buffer: nums } }] })
  d.lost.then(() => { gpu = null; wake() })
  return { d, queued: 0, format, page, nums, n, tube, drop, cell, body, shrink, halve, across, down, show, groups: [base(tube), base(drop), base(cell)], soft: d.createSampler({ magFilter: 'linear', minFilter: 'linear' }) }
}
function fit(c, w, h) {
  if (gpu.c === c && c.width === w && c.height === h) return
  if (gpu.c !== c) { gpu.c = c; gpu.ctx = c.getContext('webgpu'); gpu.ctx.configure({ device: gpu.d, format: gpu.format, alphaMode: 'premultiplied' }) }
  c.width = w; c.height = h; for (const t of gpu.tex ?? []) t.destroy()
  const q = [Math.ceil(w / 4), Math.ceil(h / 4)], o = [Math.ceil(w / 8), Math.ceil(h / 8)]
  gpu.tex = [[w, h], [w, h], [w, h], [w, h], q, q, o, o].map(size => gpu.d.createTexture({ size, format: 'rgba16float', usage: 20 })); const v = gpu.views = gpu.tex.map(t => t.createView())
  const bind = (p, list) => gpu.d.createBindGroup({ layout: p.getBindGroupLayout(0), entries: Object.entries(list).map(([k, r]) => ({ binding: +k, resource: r })) }), soft = gpu.soft, buffer = { buffer: gpu.page }
  // What is drawn after the field: from which picture into which.
  gpu.steps = [[gpu.body, bind(gpu.body, { 0: buffer, 2: v[0], 3: v[1], 4: v[2], 5: soft }), v[3]], [gpu.shrink, bind(gpu.shrink, { 5: soft, 6: v[3] }), v[4]], [gpu.across, bind(gpu.across, { 5: soft, 6: v[4] }), v[5]], [gpu.down, bind(gpu.down, { 5: soft, 6: v[5] }), v[4]], [gpu.halve, bind(gpu.halve, { 5: soft, 6: v[4] }), v[6]], [gpu.across, bind(gpu.across, { 5: soft, 6: v[6] }), v[7]], [gpu.down, bind(gpu.down, { 5: soft, 6: v[7] }), v[6]]]
  gpu.last = bind(gpu.show, { 0: buffer, 5: soft, 6: v[3], 7: v[4], 8: v[6] })
}
let at2, ink, ratio = 0
function draw(t) {
  const c = canvas(), list = scroller(); if (!c || !list || document.hidden || (!gpu && !plain)) { running = false; return }
  // Everything that changed since the last frame is measured once, here.
  if (dirty) lay()
  // Do not let an expensive frame leave a trail of obsolete scroll positions.
  // The compositor continues to scroll the overscanned layer in the meantime.
  if (gpu?.queued >= 2) { requestAnimationFrame(draw); return }
  const from = performance.now(), n = x.blood_code_flow_size() >>> 0, out = at2 ||= x.blood_alloc(n * 4, 16) >>> 0, dt = Math.min(.1, (t - last) / 1000 || .016); last = t; if (!n || !out) { requestAnimationFrame(draw); return }
  const view = list.scrollTop, deep = list.clientHeight + 2 * OVER, top = Math.round(view / OVER) * OVER - OVER, step = s => x.blood_code_flow(app.handle, s, view, top, deep, out, n)
  const more = calm.matches ? (step(-1), false) : step(dt)
  const f = new Float32Array(x.memory.buffer, out, n), [nv, nb, nc] = f, wide = Math.ceil(f[7]) || bandWidth
  // Bound the texture area on high-DPI displays when drawing across the report.
  const k = Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(2000000 / (wide * deep))))
  const w = Math.max(1, Math.round(wide * k)), h = Math.max(1, Math.round(deep * k)); ratio = k
  if (c.flowWidth !== wide) { c.flowWidth = wide; c.style.width = wide + 'px' }
  if (!gpu) { if (!sketch(c, f, k, w, h, nv, nb, B)) { requestAnimationFrame(draw); return } } else {
    fit(c, w, h); const { d } = gpu, put = (o, size) => size && d.queue.writeBuffer(gpu.nums, o * 4, x.memory.buffer, out + o * 4, size * 4)
    const flesh = doc.dataset.themeId === 'blood'
    d.queue.writeBuffer(gpu.page, 0, new Float32Array([w, h, k, doc.classList.contains('dark') ? 0 : 1, f[3], f[4], f[5], flesh ? 1 + f[6] : 0])); put(V, nv * 28 * 8); put(B, nb * 8); put(C, nc * 8)
    const e = d.createCommandEncoder(), clear = view => ({ view, loadOp: 'clear', clearValue: [0, 0, 0, 0], storeOp: 'store' }), pass = (p, group, into) => { const r = e.beginRenderPass({ colorAttachments: [clear(into)] }); r.setPipeline(p); r.setBindGroup(0, group); r.draw(3); r.end() }
    let p = e.beginRenderPass({ colorAttachments: [clear(gpu.views[0]), clear(gpu.views[1])] }); p.setPipeline(gpu.tube); p.setBindGroup(0, gpu.groups[0]); if (nv) p.draw(56, nv * (flesh ? 3 : 1)); p.setPipeline(gpu.drop); p.setBindGroup(0, gpu.groups[1]); if (nb) p.draw(4, nb); p.end()
    p = e.beginRenderPass({ colorAttachments: [clear(gpu.views[2])] }); p.setPipeline(gpu.cell); p.setBindGroup(0, gpu.groups[2]); if (nc) p.draw(4, nc); p.end()
    for (const s of gpu.steps) pass(...s); pass(gpu.show, gpu.last, gpu.ctx.getCurrentTexture().createView()); d.queue.submit([e.finish()])
    const frame = gpu
    frame.queued++
    const done = () => { frame.queued-- }
    d.queue.onSubmittedWorkDone().then(done, done)
  }
  // Keep at least half the overscan on each side. Moving the layer only
  // when crossing that band avoids invalidating its transform every frame.
  if (c.flowTop !== top) { c.flowTop = top; c.style.transform = `translate3d(0,${top}px,0)` }
  if (c.flowHeight !== deep) { c.flowHeight = deep; c.style.height = deep + 'px' }
  const m = c.closest('[data-fleet]'); if (nv + nb && !('drawn' in m.dataset)) m.dataset.drawn = ''
  if (m.hasAttribute('data-fed') !== !!f[7]) m.toggleAttribute('data-fed', !!f[7])
  frames++; spent += performance.now() - from; if (more) requestAnimationFrame(draw); else running = false
}
// Without WebGPU the same tubes are drawn as plain lines.
function sketch(c, f, k, w, h, nv, nb, B) {
  // A canvas the graphics card drew on takes no lines: a new one stands in for it.
  const g = ink?.canvas === c ? ink : ink = c.getContext('2d'); if (!g) { c.replaceWith(c.cloneNode()); return false } if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
  const tone = (o, warm = f[o], hurt = f[o + 1]) => warm > .5 ? 'rgb(226 212 204)' : hurt > .5 ? 'rgb(226 104 28)' : `rgb(${62 + 160 * f[o - 1] | 0} ${10 + 12 * f[o - 1] | 0} ${16 + 14 * f[o - 1] | 0})`
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'round'
  for (let v = 0; v < nv; v++) for (let i = 0; i < 27; i++) { const o = V + (v * 28 + i) * 8; if (f[o + 2] < .3) continue; g.strokeStyle = tone(o + 4); g.lineWidth = f[o + 2] * 2; g.beginPath(); g.moveTo(f[o], f[o + 1]); g.lineTo(f[o + 8], f[o + 9]); g.stroke() }
  for (let b = 0; b < nb; b++) { const o = B + b * 8; g.fillStyle = tone(o + 4); g.beginPath(); g.arc(f[o], f[o + 1], Math.max(0, f[o + 2]), 0, 7); g.fill() }
  // Clip the cells to the tubes just drawn, as the GPU field does.
  g.save(); g.globalCompositeOperation = 'source-atop'
  for (let i = 0; i < f[2]; i++) {
    const o = C + i * 8
    if (f[o + 5] <= 0 || f[o + 2] <= 0) continue
    g.globalAlpha = .56 * f[o + 5]; g.fillStyle = tone(o + 5, f[o + 6], 0)
    g.beginPath(); g.ellipse(f[o], f[o + 1], f[o + 2], f[o + 2] * .58, f[o + 3], 0, 2 * Math.PI); g.fill()
  }
  g.restore()
  return true
}
// Where every line of text begins, so its vessel ends there. Only asked for when the lines changed, never for a scroll.
// A line that has a new place glides there by the rule the vessels follow (FLOW_GLIDE), and the line being read stays where it is.
let bandWidth = 1, dirty = true, laid = new Map(), was = { view: 0, wide: 0 }, tap = '', tapped = 0
const GLIDE = 95.6, LONG = GLIDE * 5, EASE = `linear(${Array.from({ length: 33 }, (_, i) => ((1 - Math.exp(-5 * i / 32)) / (1 - Math.exp(-5))).toFixed(4)).join()})`
const LINES = '.f-over,.f-soul,.f-away', name = e => e.dataset.fleetKey ?? e.className + '|' + (e.querySelector('[data-id^="#"]')?.dataset.id ?? e.querySelector('b')?.textContent ?? '')
const high = (e, col) => { let y = 0; for (; e && e !== col; e = e.offsetParent) y += e.offsetTop; return y }
function lay() {
  const c = canvas(), list = scroller(), col = find('.f-col'); if (!c || !list || !col) return; dirty = false
  const now = document.timeline.currentTime ?? performance.now(), wide = list.clientWidth, tall = list.clientHeight, still = calm.matches || was.wide !== wide || !laid.size, next = new Map()
  for (const e of col.querySelectorAll(LINES)) { next.set(name(e), { e, y: high(e, col), off: 0, t: now }) }
  // What the reader pressed keeps its place, or else the first line in sight.
  let view = list.scrollTop, jump = 0; if (view > 0 && laid.size) {
    const seen = k => { const o = laid.get(k); return o && next.has(k) && o.y >= was.view - 20 && o.y < was.view + tall }, at = now - tapped < 1500 && seen(tap) ? tap : [...laid.keys()].find(seen); if (at !== undefined) { const by = next.get(at).y - laid.get(at).y; if (by) { list.scrollTop = view + by; jump = list.scrollTop - view; view += jump } }
  }
  for (const [k, n] of next) {
    const o = laid.get(k), near = y => y > view - 400 && y < view + tall + 400; if (still) continue
    if (!o) { if (near(n.y)) n.e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); continue }
    const rest = o.off * Math.exp((o.t - now) / GLIDE), off = o.y + jump - n.y + rest; if (Math.abs(off) < .5 || !near(n.y) || Math.abs(off) > tall) continue
    if (Math.abs(off - rest) < .5) { n.off = o.off; n.t = o.t; n.a = o.a; continue }
    o.a?.cancel(); n.off = off; n.a = n.e.animate([{ transform: `translateY(${off}px)` }, { transform: 'none' }], { duration: LONG, easing: EASE }); n.a.startTime = now
  }
  laid = next; was = { view, wide }
  const page = col.parentElement, ends = [...page.querySelectorAll('[data-fleet-end]')]
  const band = col.offsetLeft, origin = page.getBoundingClientRect()
  bandWidth = band + 64
  const layout = [wide, tall, band, view, jump, ends.length, ...ends.map(e => high(e, page) + e.offsetHeight / 2)]
  for (const meter of page.querySelectorAll('[data-fleet-meter]')) {
    const r = meter.getBoundingClientRect()
    if (r.height) layout.push(r.right - origin.left, r.top + r.height / 2 - origin.top, +meter.dataset.fleetMeter, +meter.closest('[data-meter-group]').dataset.meterGroup)
  }
  give(x.blood_code_fleet_lay, new Float32Array(layout))
}
export async function wake() {
  if (!canvas()) return
  if (!gpu && !plain) { opening ??= open().catch(e => { console.warn('fleet', e); return null }).finally(() => { opening = null }); gpu = await opening; if (!gpu) plain = true; if (!canvas()) return }
  if (!running && !document.hidden) { running = true; last = document.timeline.currentTime ?? performance.now(); requestAnimationFrame(draw) }
}
// An agent that moves to another set keeps the focus it had.
let held = '', parts = 0; const row = key => [...document.querySelectorAll('[data-fleet-key]')].find(e => e.dataset.fleetKey === key)
const again = () => { dirty = true; wake() }, sizes = new ResizeObserver(again); let watched
// While the reader is further down, or points into the list, no line changes places. A pointer that lay still for half a minute is not pointing.
// How far down is kept from the scroll itself: asking the list right after it changed would lay the page out once more.
let eyes = '', moved = -1e9, inside = false, down = false
const look = () => { const now = down || (inside && performance.now() - moved < 30000) || !!document.activeElement?.closest?.('.f-write,.f-form') ? '1' : ''; if (canvas() && now !== eyes) { eyes = now; app.event('fleet-eyes', '', now) } }
document.addEventListener('pointermove', e => { if (!canvas()) return; moved = performance.now(); inside = !!e.target.closest?.('.f-col'); look() }, { passive: true })
doc.addEventListener('pointerleave', () => { inside = false; look() })
// Blood decides whether an agent is working. The browser owns one looping
// voice and pauses it when the document leaves the screen.
let ambience, requested = false, blocked = false
function playAmbience() {
  if (!requested || document.hidden) { ambience?.pause(); return }
  if (!ambience) {
    ambience = new Audio(new URL('./agent-drips.mp3', import.meta.url).href)
    ambience.loop = true
    ambience.volume = 0.48
  }
  if (!ambience.paused) return
  blocked = false
  ambience.play().catch(error => { blocked = error.name === 'NotAllowedError' })
}
function unlockAmbience() { if (blocked && requested) playAmbience() }
window.addEventListener('click', unlockAmbience)
window.addEventListener('keydown', unlockAmbience)
window.addEventListener('pagehide', () => ambience?.pause())
window.addEventListener('pageshow', playAmbience)
document.addEventListener('visibilitychange', playAmbience)
Object.assign(extra, {
  'fleet-ambience': v => { requested = v === 'play'; playAmbience() },
  fleetDial: id => { dial(id) }, fleetHang: hang, fleetSend: v => { const i = v.indexOf('\n'), s = socks.get(v.slice(0, i)); if (s?.readyState === 1) s.send(v.slice(i + 1)) },
  fleetWake: v => {
    const c = canvas(); if (c && c !== watched) { sizes.disconnect(); sizes.observe(scroller()); watched = c; sizes.observe(find('.f-col')); sizes.observe(find('.f-report')); laid = new Map(); eyes = ''; down = scroller().scrollTop > 60; scroller().addEventListener('scroll', () => { was.view = scroller()?.scrollTop ?? 0; down = was.view > 60; look(); wake() }, { passive: true }) }
    if (v) { dirty = true; if (held && document.activeElement === document.body) requestAnimationFrame(() => document.activeElement === document.body && row(held)?.querySelector('h3 button')?.focus({ preventScroll: true })) }
    look(); queueMicrotask(wake)
  },
  // The next of the groups that changed together, once the ones before them are on screen.
  'fleet-parts': () => { parts ||= requestAnimationFrame(() => setTimeout(() => { parts = 0; app.event('fleet-parts') })) },
  fleetFold: v => localStorage.setItem(FOLDS, v),
  fleetFocus: key => requestAnimationFrame(() => { const at = row(key); (at?.querySelector('textarea') ?? at?.querySelector('[data-act=fleet-reply]') ?? at?.querySelector('h3 button'))?.focus() }),
  // Words that came back stand above what is typed in an open field. The cursor stays in its place.
  fleetBack: v => { const i = v.indexOf('\n'), e = row(v.slice(0, i))?.querySelector('textarea'); if (!e) return; const n = e.value.length, [from, to] = [n - e.selectionStart, n - e.selectionEnd]; e.value = v.slice(i + 1); e.setSelectionRange(Math.max(0, e.value.length - from), Math.max(0, e.value.length - to)) },
  fleetKeep: v => { localStorage.setItem(KEPT, v); window.desktopBridge?.flushLocalStorage?.().catch(() => { }) },
  // The machine's socket goes over to main.js, which is in use from then on.
  fleetAfresh: () => { for (const id of [...socks.keys()]) { hang(id); app.event('fleet-gone', id) } },
  fleetTake: id => { const s = socks.get(id); socks.delete(id); if (s?.readyState === 1) return s; s?.close() },
})
export const fleet = window.fleet = { get frames() { return frames }, get spent() { return spent }, get running() { return running }, get plain() { return plain }, socks }
document.addEventListener('visibilitychange', () => { app.event('fleet-away', '', document.hidden ? '1' : ''); wake() }); calm.addEventListener('change', wake); new MutationObserver(wake).observe(doc, { attributes: true, attributeFilter: ['class', 'data-theme-id'] })
let over; document.addEventListener('pointerover', e => { const k = e.target.closest?.('[data-fleet-key]')?.dataset.fleetKey ?? ''; if (canvas() && k !== over) { over = k; app.event('fleet-over', k) } })
document.addEventListener('pointerdown', () => { held = '' }, true)
document.addEventListener('click', e => { const at = canvas() && e.target.closest?.(LINES); if (at) { tap = name(at); tapped = document.timeline.currentTime ?? performance.now() } }, true)
document.addEventListener('focusin', e => { const k = e.target.closest?.('[data-fleet-key]')?.dataset.fleetKey; held = k ?? ''; if (k && k !== over) { over = k; app.event('fleet-over', k) } })
document.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'e' && (mac ? e.metaKey && !e.ctrlKey : e.ctrlKey) && !e.shiftKey && !e.altKey && !e.target.closest?.('[data-panel-term],.xterm')) { e.preventDefault(); return app.event('fleet-toggle') }
  // An earlier handler can close the popover before this listener runs.
  if (e.defaultPrevented || !canvas() || e.isComposing || app.place('layer')?.firstElementChild || find('[data-machines]')) return
  if (e.key === 'Enter' && !e.shiftKey && e.target.matches('[data-fleet-say]')) { e.preventDefault(); e.target.form.requestSubmit() }
  else if (e.key === 'Escape' && app.place('window')?.firstElementChild == null) { e.preventDefault(); app.event('fleet-escape') }
  // Up and down go from line to line, left folds and right unfolds; from what is folded already, left goes to what it is in.
  else if (/^Arrow/.test(e.key) && !e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.target.value && !e.target.matches('textarea,input,pre')) {
    if (!e.target.closest('[data-fleet],body')) return
    const all = [...document.querySelectorAll('.f-over h2 button,.f-soul h3 button,.f-report>div>h2 button')], here = e.target.closest('.f-soul')?.querySelector('h3 button') ?? e.target.closest('.f-over')?.querySelector('h2 button') ?? e.target, i = all.indexOf(here); if (!all.length) return
    if (/Up|Down/.test(e.key)) { e.preventDefault(); return all[Math.max(0, Math.min(all.length - 1, i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : -1)))].focus() }
    const soul = here.closest('.f-soul'), own = here.matches('.f-mach h3 button') ? here : soul ? soul.querySelector('.f-kids') : here.matches('[aria-expanded]') ? here : null; if (i < 0) return; e.preventDefault()
    if (own && (own.getAttribute('aria-expanded') === 'true') === (e.key === 'ArrowLeft')) own.click()
    else if (e.key === 'ArrowLeft' && soul) (row(soul.dataset.helps)?.querySelector('h3 button') ?? soul.closest('.f-nest').querySelector('h2 button')).focus()
  }
})
app.event('fleet-folds', '', localStorage.getItem(FOLDS) ?? ''); {
  // Replies and drafts once lay where menus_keep.js keeps its own, and each wrote over the other. They are fetched from there one time.
  const kept = localStorage.getItem(KEPT); app.event('fleet-ready', kept === null ? 'old' : '', kept ?? localStorage.getItem('blood:unsent') ?? ''); app.tick()
}
