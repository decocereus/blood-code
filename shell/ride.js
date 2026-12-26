// Starts the ride into Blood Mode over the page, and takes every trace of it away again. Loaded when the drop is clicked, never before.
// ride_show.js draws it in a worker. What happens when, and every sound, comes from ride/src.
import { picture } from './ride_page.js'
const at = f => new URL(f + new URL(import.meta.url).search, import.meta.url), epoch = () => performance.timeOrigin + performance.now()
// The ride is told in parts of 1440 by 900 that always cover the window: where they lie, and where the page's own things are in them.
export function place() {
  const vw = innerWidth, vh = innerHeight, k = Math.max(vw / 1440, vh / 900), x = (vw - 1440 * k) / 2, y = (vh - 900 * k) / 2, X = v => (v - x) / k, Y = v => (v - y) / k
  const edge = [X(0), Y(0), X(vw), Y(vh)], main = document.querySelector('main')?.getBoundingClientRect(), side = main?.width > 40 ? Math.max(edge[0], Math.min(X(main.left), edge[2] - 200)) : edge[0]
  const fleet = document.querySelector('[data-fleet]')?.getBoundingClientRect(), band = fleet?.width ? Math.min(300, Math.max(170, fleet.width * .24)) : 0
  return { x, y, k, w: 1440 * k, edge, side, own: band ? [X(fleet.left), X(fleet.left + band)] : [0, 0], root: [band ? X(fleet.left + band / 2) : side + (edge[2] - side) * .14, edge[1] + (edge[3] - edge[1]) * .51] }
}
export function leafOf(p, words) {
  const paper = [document.body, document.documentElement].map(e => getComputedStyle(e).backgroundColor).find(c => c && !/[,/]\s*0\)$|transparent/.test(c)) ?? '#000', g = new OffscreenCanvas(1, 1).getContext('2d'); g.fillStyle = paper; g.fillRect(0, 0, 1, 1); const [r, gr, b] = g.getImageData(0, 0, 1, 1).data
  // Six places where words begin, spread over the page.
  const all = words.map(([l, t]) => [(l - p.x) / p.k, (t - p.y) / p.k]).filter(([l, t]) => l > p.side + 8 && l < p.edge[2] - 40 && t > p.edge[1] + 50 && t < p.edge[3] - 160).sort((a, b) => a[0] - b[0]), runs = new Float32Array(12).fill(-1000), taken = []
  for (let i = 0; i < 6 && all.length; i++) { const want = p.side + (p.edge[2] - p.side) * (i + .5) / 6, q = all.reduce((a, b) => { const far = v => Math.abs(v[0] - want) + (taken.some(o => Math.abs(o[0] - v[0]) < 40) ? 900 : 0); return far(b) < far(a) ? b : a }); taken.push(q); runs.set([q[0] + 10, q[1]], i * 2) }
  return { pale: r * .3 + gr * .6 + b * .1 > 128 ? 1 : 0, from: Math.max(0, p.edge[0] / 1440), to: Math.min(1, p.edge[2] / 1440), runs }
}
// `air` was opened in the click, or the browser would keep it silent. swap: the page may change its colours, nobody sees it. done: it is over, or cannot be.
export function ride({ air, clicked, swap, done }) {
  const p = place(), box = document.createElement('div'), canvas = document.createElement('canvas'), skip = document.createElement('button'), events = new AbortController(), timers = [], later = (ms, f) => timers.push(setTimeout(f, Math.max(0, ms)))
  box.className = 'bc-ride'; box.dataset.ride = ''; skip.type = 'button'; skip.innerHTML = 'Skip <kbd>Esc</kbd>'; box.append(canvas, skip)
  const lay = q => Object.assign(canvas.style, { left: q.x + 'px', top: q.y + 'px', width: q.w + 'px', height: q.w * .625 + 'px' }); lay(p); document.body.append(box)
  let over = false, ear, out, zero = 0, moments, ground = 0; const waiting = []
  const show = new Worker(at('ride_show.js'), { type: 'module' })
  const stop = () => {
    if (over) return; over = true; events.abort(); timers.forEach(clearTimeout); show.terminate(); ear?.terminate(); box.remove(); document.documentElement.classList.remove('bc-riding')
    if (air) { if (out && air.state === 'running') { out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(0, air.currentTime, .05); setTimeout(() => air.close(), 400) } else air.close() }
    done()
  }
  stop.skip = e => skip.contains(e.target)
  const t0 = () => (epoch() - zero) / 1000
  // Every sound at its moment. One that comes too late to be heard in time is left out.
  const score = { notes: [], beds: [] }
  const sound = (id, wave) => {
    const b = air.createBuffer(1, wave.length, air.sampleRate); b.copyToChannel(wave, 0); const [voice, way] = id.split('/').map(Number), now = air.currentTime, t = t0()
    const play = (when, gain, loop) => { const s = air.createBufferSource(), g = air.createGain(); s.buffer = b; s.loop = loop; g.gain.value = gain; s.connect(g).connect(out); s.start(when); return g }
    if (voice > 8) { const c = score.beds[voice - 9], from = Math.max(0, Math.floor(t / .05)), rest = c?.subarray(from); if (rest?.length > 1) { const g = play(now, 0, true); g.gain.setValueCurveAtTime(rest, now, (rest.length - 1) * .05) } return }
    for (const [when, v, gain, w] of score.notes) if (v === voice && (w === way || way === 0 && score.ways[v] === 1) && when >= t - .02) play(now + Math.max(0, when - t), gain, false)
  }
  const listen = wasm => {
    if (!air) return; const soft = air.createDynamicsCompressor(); out = air.createGain(); out.gain.value = .7; out.connect(soft).connect(air.destination)
    ear = new Worker(at('ride_step.js'), { type: 'module', name: 'ride-step' }); ear.onmessage = ({ data: d }) => { if (d.notes) { Object.assign(score, d) } else if (zero) sound(d.id, d.sound); else waiting.push([d.id, d.sound]) }
    ear.postMessage({ job: 'hear', wasm, end: 56, rate: air.sampleRate })
  }
  const begin = () => {
    // Out of the dark that the monster left, as soon as everything is there.
    const { GONE, BACK, END } = moments; let page; try { page = picture(p, Math.min(2880, Math.round(p.w * Math.min(2, devicePixelRatio))), Math.min(1800, Math.round(p.w * .625 * Math.min(2, devicePixelRatio)))) } catch { return stop() }
    show.postMessage({ image: page.image, leaf: leafOf(p, page.words) }, [page.image])
    const t = 1.2; zero = epoch() - t * 1000; show.postMessage({ zero })
    canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.3,0,.5,1)', fill: 'both' }); waiting.splice(0).forEach(q => sound(...q))
    const until = s => (s - t) * 1000
    // Under it the page need not be drawn.
    later(900, () => { document.documentElement.classList.add('bc-riding'); box.style.background = '' })
    if (air) { const a = air.currentTime - t; out.gain.setValueAtTime(.7, a + GONE - .05); out.gain.linearRampToValueAtTime(0, a + GONE); out.gain.setValueAtTime(0, a + BACK - .3); out.gain.linearRampToValueAtTime(.7, a + BACK - .1) }
    later(until(GONE + .25), swap); later(until(BACK - .7), () => document.documentElement.classList.remove('bc-riding')); later(until(END + 1.5), () => stop())
  }
  show.onerror = () => stop()
  show.onmessage = ({ data: d }) => {
    if (d.failed) { console.warn('Blood Mode ride:', d.failed); stop() }
    else if (d.ready) { moments = d.moments; box.dataset.report = JSON.stringify({ ...d.report, after: Math.round(epoch() - clicked) }); begin() }
    else if (d.end) stop()
  }
  const since = ms => ms - (epoch() - clicked)
  // Its jaws close over the page: from there on it is dark behind them.
  later(since(450), () => { box.style.background = '#000' }); later(since(1240), () => show.postMessage({ night: 1 }))
  later(since(8000), () => { if (!zero) stop() })
  fetch(at('ride.wasm')).then(r => { if (!r.ok) throw Error('no ride.wasm'); return r.arrayBuffer() }).then(wasm => {
    if (over) return; listen(wasm); const off = canvas.transferControlToOffscreen()
    show.postMessage({ canvas: off, wasm, edge: p.edge, side: p.side, root: p.root, own: p.own, wide: Math.min(2560, p.w * Math.min(2, devicePixelRatio)) }, [off])
  }).catch(() => stop())
  // Nothing that is done during it may reach the page. Clicks and keys mark.js already keeps from it, and it ends this when the reader wants out.
  const on = (type, f, more) => addEventListener(type, f, { capture: true, signal: events.signal, passive: false, ...more })
  for (const type of ['pointerup', 'mouseup', 'dblclick', 'contextmenu', 'keyup', 'keypress', 'beforeinput', 'paste', 'drop', 'wheel', 'touchmove']) on(type, e => { e.preventDefault(); e.stopImmediatePropagation() })
  on('pointermove', e => { e.stopImmediatePropagation(); const t = e.timeStamp; if (t - ground < 16) return; ground = t; show.postMessage({ mouse: { x: (e.clientX - p.x) / p.k, y: (e.clientY - p.y) / p.k } }) })
  // A window of another size: it still covers all of it.
  on('resize', () => { const q = place(); lay(q); Object.assign(p, { x: q.x, y: q.y, k: q.k }); show.postMessage({ edge: q.edge }) })
  return stop
}
