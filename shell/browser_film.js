// Pictures and films of a page in the browser tab, and the marks a reader draws on it, as T3 Code makes them. What is said about them is decided in src/browser_film.blood.
import { extra } from './main.js'; import { voice } from './browser_voice.js'
const app = window.bloodCode, bridge = window.desktopBridge?.preview, films = new Map(), taken = new Map(), wait = ms => new Promise(ok => setTimeout(ok, ms))
export const filmed = id => films.has(id)
let moved = () => { }
export const onFilm = f => { moved = f }

// The app answers a capture that failed with a plain record, since errors lose their fields on the way.
const WHY = {
  'renderer-unavailable': () => 'The preview renderer is unavailable. Reopen the preview tab before retrying.',
  'capture-unavailable': () => 'The preview capture surface is unavailable. Present the target tab and check that the preview host is unlocked, its display is on and its window is restored before retrying.',
  'capture-timeout': at => `Preview capture timed out during ${at}. Check the preview host's lock, display and window state before retrying.`,
  'recording-conflict': () => 'A recording capture is already starting, stopping or active. Wait for it to settle, or stop the active recording before retrying.',
  'capture-failed': at => `Preview capture failed during ${at}. Check the preview host and target tab before retrying.`,
}
const good = r => { if (r?._tag === 'PreviewCaptureFailure') throw Error((WHY[r.reason] ?? WHY['capture-failed'])(r.stage)); return r }
const bare = e => String(e?.message ?? e ?? '').replace(/^Error invoking remote method '[^']*': (?:\w*Error: )?/, '')
const failed = (what, e) => app.event('web-failed', what, bare(e))
const kept = (kind, a, blob) => { taken.set(a.id, { ...a, blob }); app.event('web-kept', kind, JSON.stringify({ id: a.id, path: a.path, mime: a.mimeType, size: a.sizeBytes })) }

// The app lets one page be captured at a time: it calls this once it is ready for the one it was asked for.
const wants = new Map(), TURN = '__t3DesktopPreviewRecordingCapture'
if (bridge) Object.defineProperty(globalThis, TURN, { configurable: true, value: id => { const f = wants.get(id); if (!f) return false; wants.delete(id); f(); return true } })
const halt = s => { for (const t of s?.getTracks() ?? []) t.stop() }
const listen = (id, rate, arm) => new Promise((ok, no) => {
  let late = false, timer; arm(() => { timer = setTimeout(() => { late = true; wants.delete(id); no(Error(`Browser recording media capture for tab ${id} did not settle within 5000ms.`)) }, 5000) })
  const off = e => { clearTimeout(timer); no(e?.name === 'NotReadableError' ? Error(`Unable to start the preview video source. Make sure the capture host is unlocked and its display is on, then retry. ${e.name}: ${e.message}`) : e) }
  wants.set(id, () => { try { navigator.mediaDevices.getDisplayMedia({ audio: false, video: { frameRate: { ideal: rate, max: rate } } }).then(s => { clearTimeout(timer); late ? halt(s) : ok(s) }, off) } catch (e) { off(e) } })
})
const KINDS = ['video/mp4;codecs=avc1', 'video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42e01e', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
const tell = () => { app.event('web-films', '', JSON.stringify([...films.keys()])); moved() }
let turn = Promise.resolve()

async function film(id) {
  if (films.has(id)) return
  const f = { chunks: [], off: false }; f.stopped = new Promise(ok => { f.cancel = ok }); films.set(id, f); tell()
  f.ready = (async () => {
    const set = await window.desktopBridge?.getClientSettings?.().catch(() => null) ?? {}, rate = set.browserRecordingFrameRate ?? 30
    // The page has to be drawn in full before it is filmed.
    await Promise.race([new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))), wait(250)])
    const mine = turn.then(async () => {
      if (f.off) return
      let late; const s = listen(id, rate, f => { late = f }); s.catch(() => { })
      try { good(await bridge.recording.startScreencast(id)) } catch (e) { wants.delete(id); throw e }
      late()
      // Stopped meanwhile: what still comes belongs to nobody.
      if (f.off) { s.then(halt, () => { }); return void await bridge.recording.stopScreencast(id).catch(() => { }) }
      f.live = true; const come = s.then(x => { if (f.off) halt(x); return x }); come.catch(() => { }); f.source = await Promise.race([come, f.stopped])
    }); turn = mine.catch(() => { }); await Promise.race([mine, f.stopped])
    if (f.off) return
    f.over = layered(f.source, { keys: set.browserRecordingShowKeyPresses ?? true, mouse: set.browserRecordingShowMousePresses ?? true, rate }, on => bridge.recording.onInput(e => { if (e.tabId === id) on(e.input) }))
    // A page that never shows its first picture must not keep the film from being ended.
    await Promise.race([f.over.ready, f.stopped]); if (f.off) return
    const v = f.over.stream.getVideoTracks()[0]?.getSettings() ?? {}, mimeType = KINDS.find(k => MediaRecorder.isTypeSupported(k))
    f.rec = new MediaRecorder(f.over.stream, { ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: Math.round(Math.min(5e7, Math.max(25e5, (v.width ?? 1920) * (v.height ?? 1080) * (v.frameRate ?? 30) * .05))) })
    f.rec.addEventListener('dataavailable', e => { if (e.data.size) f.chunks.push(e.data) }); f.rec.start(1000)
  })()
  try { await f.ready } catch (e) { await clean(id, f); if (!f.off) failed('film', e) }
}
async function clean(id, f) {
  if (f.live) { f.live = false; await bridge.recording.stopScreencast(id).catch(() => { }) }
  if (f.rec && f.rec.state !== 'inactive') { const end = new Promise(ok => f.rec.addEventListener('stop', ok, { once: true })); f.rec.stop(); await end }
  f.over?.end(); halt(f.source); if (films.get(id) === f) { films.delete(id); tell() }
}
async function stop(id) {
  const f = films.get(id); if (!f || f.off) return
  f.off = true; f.cancel()
  try {
    await f.ready.catch(() => { }); const rec = f.rec; await clean(id, f); if (!rec) return
    const type = rec.mimeType || f.chunks.find(c => c.type)?.type; if (!type) throw Error(`MediaRecorder did not report an output format for tab ${id}.`)
    const all = new Blob(f.chunks, { type }); kept('film', await bridge.recording.save(id, type, new Uint8Array(await all.arrayBuffer())), all)
  } catch (e) { failed('film-end', e) }
}

// The film with the keys and presses drawn on it. It keeps the size of its first picture; a page that changes its size gets black edges.
function layered(source, set, hear) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false }), v = document.createElement('video'), at = source.getVideoTracks()[0]?.getSettings() ?? {}
  if (!x) throw Error('Recording canvas is unavailable.')
  v.muted = true; v.playsInline = true; v.srcObject = source; c.width = at.width ?? 1920; c.height = at.height ?? 1080
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || 'white'
  let done = false, sized = false, frame, timer, ring = null, key = null
  const over = (w, h, now) => {
    const k = w / (key?.width ?? ring?.width ?? 1280)
    if (ring && (ring.held || (ring.left !== null && now < ring.left + 600))) {
      const p = ring.left === null ? 0 : Math.min(1, (now - ring.left) / 600), a = .9 * (1 - p); x.save(); x.strokeStyle = x.fillStyle = ink; x.lineWidth = 2 * k; x.beginPath()
      x.ellipse(ring.x * w / ring.width, ring.y * h / ring.height, 20 * w / ring.width * (1 + p * .5), 20 * h / ring.height * (1 + p * .5), 0, 0, Math.PI * 2); x.globalAlpha = a * .15; x.fill(); x.globalAlpha = a; x.stroke(); x.restore()
    }
    if (key && (key.till === null || now < key.till)) {
      x.save(); x.font = `500 ${26 * k}px system-ui, sans-serif`; const bw = Math.min(w - 32 * k, x.measureText(key.label).width + 36 * k), bh = 54 * k, l = (w - bw) / 2, t = h - 24 * k - bh
      x.fillStyle = 'rgba(32,32,34,.86)'; x.beginPath(); x.roundRect(l, t, bw, bh, 14 * k); x.fill(); x.fillStyle = 'white'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(key.label, w / 2, t + bh / 2, bw - 24 * k); x.restore()
    }
  }
  const draw = () => {
    if (done || v.readyState < 2) return
    if (!sized) { c.width = v.videoWidth || c.width; c.height = v.videoHeight || c.height; sized = true }
    const sw = v.videoWidth || c.width, sh = v.videoHeight || c.height, fit = Math.min(c.width / sw, c.height / sh), w = Math.round(sw * fit), h = Math.round(sh * fit), l = Math.floor((c.width - w) / 2), t = Math.floor((c.height - h) / 2), now = performance.now()
    if (w < c.width || h < c.height) { x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height) }
    x.drawImage(v, l, t, w, h); x.save(); x.translate(l, t); over(w, h, now); x.restore()
    clearTimeout(timer); const idle = 1000 / set.rate, next = ring?.left != null && now < ring.left + 600 ? idle : key?.till != null && now < key.till ? key.till - now : idle; timer = setTimeout(draw, Math.min(next, idle))
  }
  const step = () => { if (done) return; draw(); frame = v.requestVideoFrameCallback(step) }, out = c.captureStream(set.rate)
  const off = hear(i => {
    const now = performance.now()
    if (i.type === 'clear') ring = key = null
    else if (i.type === 'key' && set.keys) key = i.label ? { label: i.label, width: i.width, till: i.held ? null : now + 900 } : null
    else if (i.type === 'pointer' && set.mouse) {
      const p = { x: i.x, y: i.y, width: i.width, height: i.height }
      if (i.phase === 'down' || i.phase === 'click') ring = { ...p, held: i.phase === 'down', left: i.phase === 'click' ? now : null }; else if (ring?.held) ring = { ...p, held: i.phase !== 'up', left: i.phase === 'up' ? now : null }
    }
    draw()
  })
  const end = () => { if (done) return; done = true; off?.(); clearTimeout(timer); if (frame !== undefined) v.cancelVideoFrameCallback(frame); v.pause(); v.srcObject = null; halt(out) }
  try { frame = v.requestVideoFrameCallback(step); return { stream: out, end, ready: v.play().then(draw) } } catch (e) { end(); throw e }
}

// A capture goes into the message: its bytes when it fits, else the place where it lies.
const attach = async id => {
  const a = taken.get(id); if (!a) return
  try {
    const { take } = await import('./menus.js'), name = a.path.split(/[\\/]/).pop() || 'capture', most = a.mimeType.startsWith('image/') ? 10485760 : 52428800
    if (a.sizeBytes > most && !a.blob) throw Error(`'${name}' is too large to attach.`)
    take([a.sizeBytes <= most ? new File([await bridge.readArtifact(id, most)], name, { type: a.mimeType }) : new File([a.blob], name, { type: a.mimeType })]); app.event('web-attached', id, '')
  } catch (e) { app.event('web-attached', id, bare(e) || 'An error occurred.') }
}

// One reader's marks on a page. Giving up while the page still answers must not bring them in.
let pick = null
const PNG = 'data:image/png;base64,'
const cut = (url, name) => { if (!url.startsWith(PNG)) return null; try { const b = Uint8Array.from(atob(url.slice(PNG.length)), c => c.charCodeAt(0)); return b.length ? new File([b], name, { type: 'image/png' }) : null } catch { return null } }
async function draw({ id, send, keys }) {
  const was = document.activeElement, mine = pick = { id }; let sent = false
  try {
    await bridge.setAnnotationSendEnabled?.(id, send); if (pick !== mine) return
    // Only the page's own element can take the keys away from this document.
    document.querySelector(`[data-preview-viewport="${CSS.escape(id)}"] webview`)?.focus()
    const r = await bridge.pickElement(id, voice(id, keys)); if (!r || pick !== mine) return
    sent = true; const { screenshot, ...note } = r.annotation, file = screenshot ? cut(screenshot.dataUrl, `preview-annotation-${note.id}.png`) : null
    app.event('web-picked', file ? 'shot' : '', JSON.stringify(note)); if (r.screenshotFailed || (screenshot && !file)) app.event('web-failed', 'pick', '')
    if (file) (await import('./menus.js')).take([file], note.id)
    if (r.submission === 'send') { await wait(60); app.event('web-pick-send') }
  } catch { } finally {
    if (pick === mine) { pick = null; voice(''); app.event('web-pick-end') } if ((sent || !pick) && was?.isConnected) try { was.focus({ preventScroll: true }) } catch { }
  }
}

let shift = false
if (bridge) {
  addEventListener('click', e => { shift = e.shiftKey }, true)
  Object.assign(extra, {
    'web-shoot': id => { if (shift) return void film(id); bridge.captureScreenshot(id).then(good).then(a => kept('shot', a), e => failed('shot', e)) },
    'web-film-end': id => void stop(id), 'web-attach': id => void attach(id), 'web-show-file': path => { bridge.revealArtifact(path).catch(() => { }) },
    'web-copy-path': path => navigator.clipboard.writeText(path).then(() => { app.event('web-copied', '1'); setTimeout(() => app.event('web-copied', ''), 2000) }, e => failed('copy', e)),
    'web-pick': v => void draw(JSON.parse(v)), 'web-pick-off': () => { const p = pick; pick = null; voice(''); if (p) { bridge.cancelPickElement(p.id).catch(() => { }); setTimeout(() => app.event('web-pick-end')) } },
  })
}
