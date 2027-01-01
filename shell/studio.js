// Browser media, pointer and canvas APIs. Blood supplies the current project, drawing commands and time ranges.
import { extra, hello } from './main.js'
import { take } from './comp_files.js'

const app = window.bloodCode, prefs = 'blood:workspaces', prefix = 'blood:video:', hidden = 'blood:studio-hidden'
const boards = 'blood:canvas:'
const restore = () => {
  const raw = localStorage.getItem(prefs)
  if (raw) app.event('studio-prefs', '', raw)
  const ids = localStorage.getItem(hidden)
  if (ids) app.event('studio-link-hidden', '', ids)
}
restore()
hello.push(restore)

const save = (key, data) => {
  try { localStorage.setItem(key, data) }
  catch { queueMicrotask(() => app.event('studio-storage-error')) }
}
extra['studio-keep'] = data => save(prefs, data)
extra['studio-hidden'] = data => save(hidden, data)
extra['studio-ids'] = tag => queueMicrotask(() => app.event('studio-link-ids', tag, crypto.randomUUID() + '/' + crypto.randomUUID()))
extra['studio-read'] = key => queueMicrotask(() => app.event('studio-marks', key, localStorage.getItem(prefix + key) ?? '[]'))
extra['studio-write'] = data => {
  const [key, marks] = JSON.parse(data)
  save(prefix + key, JSON.stringify(marks))
}

extra['studio-move'] = data => {
  const [from, to] = JSON.parse(data)
  for (const space of [prefix, boards]) {
    const raw = localStorage.getItem(space + from)
    if (raw && !localStorage.getItem(space + to)) {
      save(space + to, raw)
      if (localStorage.getItem(space + to) === raw) localStorage.removeItem(space + from)
    }
  }
}

const screen = () => app.place('panel-body')?.querySelector('x-studio')
// Use the same buttons for keyboard navigation, including inside a narrow
// panel where an unhandled Escape would close the whole panel.
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || !['Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return
  const area = e.target.closest?.('.sv-studio,.sv-home')
  if (!area) return
  if (e.key === 'Escape') {
    const close = area.querySelector('.sv-head [data-act=studio-link-cancel]')
    const select = area.querySelector('.sv-tool[data-id=""][aria-pressed=false]')
    const target = close ?? select
    if (!target) return
    e.preventDefault()
    target.click()
    target.focus({preventScroll:true})
    return
  }
  if (e.target.localName !== 'button') return
  const row = e.target.closest('.sv-palette,.sv-reel,.sv-group-bar')
  const list = e.target.closest('.sv-row') && area
  if (!row && !list) return
  const buttons = Array.from((row ?? list).querySelectorAll(row ? 'button' : '.sv-row'))
  const n = buttons.indexOf(e.target)
  const j = { ArrowRight:n+1,ArrowDown:n+1,ArrowLeft:n-1,ArrowUp:n-1,Home:0,End:buttons.length-1 }[e.key]
  if (n < 0 || j === undefined) return
  e.preventDefault()
  const next = buttons[(j + buttons.length) % buttons.length]
  next.focus({preventScroll:true})
  next.scrollIntoView({block:'nearest',inline:'nearest'})
}, true)
customElements.define('x-studio-popup', class extends HTMLElement {
  connectedCallback() {
    this.outside = e => {
      if (e.target.closest?.('.sv-pop,.sv-link')) return
      this.closest('.sv-studio')?.querySelector('.sv-head [data-act=studio-link-cancel]')?.click()
    }
    document.addEventListener('pointerdown',this.outside,true)
  }
  disconnectedCallback() { document.removeEventListener('pointerdown',this.outside,true) }
})
const withPlayer = (token, run) => {
  const stage = screen()
  if (stage?.dataset.token !== token || !stage.video) return
  const failed = () => { if (stage === screen()) app.event('studio-playback-error',token) }
  try { run(stage.video, stage)?.catch(failed) } catch { queueMicrotask(failed) }
}
extra['studio-play'] = token => withPlayer(token, video => video.paused ? video.play() : video.pause())
extra['studio-mute'] = token => withPlayer(token, video => { video.muted = !video.muted })
extra['studio-loop'] = token => withPlayer(token, (video, stage) => { video.loop = !video.loop; queueMicrotask(() => stage.report()) })
extra['studio-speed'] = rate => { const v = screen()?.video; if (v) v.playbackRate = Number(rate) }
extra['studio-full'] = token => withPlayer(token, (video, stage) => {
  if (document.fullscreenElement === stage) return document.exitFullscreen()
  if (stage.requestFullscreen) return stage.requestFullscreen()
  video.webkitEnterFullscreen()
})
extra['studio-pin'] = token => withPlayer(token, (video, stage) => {
  video.pause()
  const at = stage.ms()
  queueMicrotask(() => { if (stage === screen()) app.event('studio-pinned', token, String(at)) })
})
// Copy the already-decoded picture. A note never initiates a seek or a fetch.
function pixels(tile, image, maxWidth, maxHeight) {
  const w = image.videoWidth || image.width, h = image.videoHeight || image.height
  if (!w || !h) return
  const ratio = Math.min(maxWidth / w, maxHeight / h)
  tile.width = Math.max(1, Math.round(w * ratio))
  tile.height = Math.max(1, Math.round(h * ratio))
  tile.getContext('2d').drawImage(image, 0, 0, tile.width, tile.height)
}
const stillAt = index => app.place('panel-body')?.querySelector('[data-still="' + index + '"]')
extra['studio-thumb'] = data => {
  const [token, index, time] = data.split('/')
  withPlayer(token, (video, stage) => {
    const draw = () => queueMicrotask(() => {
      const tile = stillAt(index)
      if (!tile || tile.dataset.at !== time || stage !== screen() || stage.dataset.token !== token || stage.ms() !== Number(time) || video.readyState < 2 || !video.videoWidth) return
      pixels(tile, video, 224, 128)
      if (stage.canvas.width && stage.canvas.height) tile.getContext('2d').drawImage(stage.canvas, 0, 0, tile.width, tile.height)
      tile.closest('button')?.scrollIntoView({block:'nearest',inline:'nearest'})
    })
    if (video.seeking) video.addEventListener('seeked', draw, { once: true, signal: stage.listeners.signal })
    else draw()
  })
}

// One bounded set of browser surfaces for the last review. Never persist
// pixels or keep a detached player, DOM subtree, file handle or URL alive.
let lastPicture
hello.push(() => { lastPicture = undefined })
extra['studio-remember'] = token => withPlayer(token, video => {
  video.pause()
  lastPicture = undefined
  if (video.seeking || video.readyState < 2 || !video.videoWidth) return
  const poster = document.createElement('canvas'), notes = []
  pixels(poster, video, 720, 380)
  const strip = app.place('panel-body')?.querySelectorAll('[data-still][width]') ?? []
  for (const tile of Array.from(strip).slice(-24)) {
    const copy = document.createElement('canvas')
    pixels(copy,tile,tile.width,tile.height)
    notes.push([tile.dataset.still,tile.dataset.at,copy])
  }
  lastPicture = { token, poster, notes }
})
customElements.define('x-studio-poster', class extends HTMLElement {
  connectedCallback() {
    queueMicrotask(() => {
      const c = this.querySelector('canvas')
      if (c && lastPicture && this.dataset.token === lastPicture.token) pixels(c, lastPicture.poster, 720, 380)
    })
  }
})
extra['studio-restore-reel'] = data => queueMicrotask(() => {
  const [token, previous] = data.split('/')
  if (!lastPicture || previous !== lastPicture.token || screen()?.dataset.token !== token) return
  for (const [index,time,copy] of lastPicture.notes) {
    const tile = stillAt(index)
    if (tile?.dataset.at === time) pixels(tile,copy,copy.width,copy.height)
  }
})
extra['studio-pause'] = () => screen()?.video?.pause()
extra['studio-time'] = ms => {
  const video = screen()?.video
  if (video) { video.pause(); video.currentTime = Number(ms) / 1000 }
}
extra['studio-capture'] = token => screen()?.capture(token)
extra['studio-attach'] = token => {
  const stage = screen()
  if (stage?.dataset.token === token && stage.frame) {
    const file = stage.frame
    stage.frame = null
    queueMicrotask(() => { if (stage === screen() && stage.dataset.token === token) take([file]) })
  }
}

function paint(ctx, mark, w, h, color, shadow) {
  const p = mark.points, x = p[0] * w / 10000, y = p[1] * h / 10000
  const dx = p.at(-2) * w / 10000 - x, dy = p.at(-1) * h / 10000 - y
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = ctx.strokeStyle = color
  ctx.lineWidth = Math.max(2, w / 280)
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.shadowColor = shadow
  ctx.shadowBlur = ctx.lineWidth
  ctx.beginPath()
  if (mark.kind === 'text') {
    ctx.font = '600 ' + Math.max(14, w / 25) + 'px system-ui'
    ctx.textBaseline = 'middle'
    ctx.fillText(mark.text, 0, 0, Math.max(1, w - x))
  } else if (mark.kind === 'box') {
    ctx.strokeRect(0, 0, dx, dy)
  } else if (mark.kind === 'arrow') {
    const len = Math.hypot(dx, dy), tip = Math.min(len / 2, ctx.lineWidth * 5)
    ctx.rotate(Math.atan2(dy, dx)); ctx.moveTo(0, 0); ctx.lineTo(len, 0)
    ctx.lineTo(len - tip, -tip / 2); ctx.moveTo(len, 0); ctx.lineTo(len - tip, tip / 2)
    ctx.stroke()
  } else {
    ctx.moveTo(0, 0)
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * w / 10000 - x, p[i + 1] * h / 10000 - y)
    ctx.stroke()
  }
  ctx.restore()
}

customElements.define('x-studio', class extends HTMLElement {
  static observedAttributes = ['data-marks', 'data-tool']
  attributeChangedCallback() {
    this.marks = JSON.parse(this.dataset.marks ?? '[]')
    this.drag = null
    this.redraw()
  }
  connectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected || this.watch) return
      const video = this.video = this.querySelector('video'), canvas = this.canvas = this.querySelector('canvas')
      const seek = this.seek = this.querySelector('[data-studio-seek]')
      this.volume = this.querySelector('.sv-volume')
      this.volume.oninput = () => {
        video.volume = this.volume.valueAsNumber
        video.muted = false
      }
      this.listeners = new AbortController()
      const {signal} = this.listeners
      this.ink = getComputedStyle(canvas)
      this.surface = getComputedStyle(canvas.parentElement)
      if (this.dataset.resume) {
        const resume = () => { video.currentTime = Number(this.dataset.resume) / 1000 }
        if (video.readyState >= 1) resume()
        else video.addEventListener('loadedmetadata', resume, {once:true,signal})
      }
      for (const event of ['loadedmetadata','durationchange','play','pause','volumechange','ended']) {
        video.addEventListener(event, () => this.report(), {signal})
      }
      document.addEventListener('fullscreenchange', () => this.report(), {signal})
      video.onseeked = video.ontimeupdate = () => this.sync()
      video.onkeydown = e => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); video.click() }
      }
      seek.oninput = () => {
        video.pause()
        video.currentTime = seek.valueAsNumber / 1000
        this.sync()
      }
      seek.onkeydown = e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        seek.stepUp((e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 1000 : 100))
        seek.oninput()
      }
      video.onerror = () => { if (this.isConnected) app.event('studio-play-error', this.dataset.token) }
      this.watch = new ResizeObserver(() => this.redraw())
      this.watch.observe(video)
      const sample = e => {
        const r = canvas.getBoundingClientRect(), scale = (p, n) => Math.round(Math.max(0, Math.min(1, p / n)) * 10000)
        return [scale(e.clientX - r.left, r.width), scale(e.clientY - r.top, r.height)]
      }
      canvas.onpointerdown = e => {
        if (e.button || !e.isPrimary || !video.videoWidth || !this.dataset.tool) return
        video.pause()
        canvas.setPointerCapture(e.pointerId)
        this.drag = { kind: this.dataset.tool, points: sample(e), text: '' }
      }
      canvas.onpointermove = e => {
        if (!this.drag || !canvas.hasPointerCapture(e.pointerId)) return
        const p = this.drag.points
        if (p.length >= 1022) p.length -= 2
        p.push(...sample(e))
        if (!this.paintFrame) this.paintFrame = requestAnimationFrame(() => { this.paintFrame = 0; this.redraw() })
      }
      canvas.onpointercancel = () => { this.drag = null; this.redraw() }
      canvas.onpointerup = e => {
        if (!this.drag || !canvas.hasPointerCapture(e.pointerId)) return
        const points = this.drag.points
        this.drag = null
        app.event('studio-draw', this.dataset.token, JSON.stringify([this.ms(), ...points, ...sample(e)]))
        this.redraw()
      }
      this.report()
    })
  }
  disconnectedCallback() {
    this.listeners?.abort()
    cancelAnimationFrame(this.paintFrame)
    this.paintFrame = 0
    this.lastReport = this.lastTime = undefined
    this.captureRequest?.abort()
    this.captureRequest = null
    this.watch?.disconnect()
    this.watch = this.drag = null
    this.video?.pause()
  }
  ms() { return Math.round(this.video.currentTime * 1000) }
  report() {
    const v = this.video
    if (!this.isConnected || !v || this !== screen()) return
    this.volume.valueAsNumber = v.muted ? 0 : v.volume
    const duration = Number.isFinite(v.duration) ? Math.round(v.duration * 1000) : 0
    const data = JSON.stringify([duration, v.videoWidth, v.videoHeight, +!v.paused, +v.muted, +v.loop, +(document.fullscreenElement === this)])
    if (data !== this.lastReport) {
      this.lastReport = data
      app.event('studio-media', this.dataset.token, data)
    }
    this.sync()
  }
  sync() {
    if (!this.isConnected || this !== screen()) return
    const at = this.ms(), duration = this.video.duration
    if (Number.isFinite(duration) && duration > 0) {
      this.seek.max = Math.round(duration * 1000)
      this.seek.valueAsNumber = at
      this.seek.style.setProperty('--sv-position', (at / (duration * 1000) * 100) + '%')
    }
    if (this.lastTime !== at) {
      this.lastTime = at
      app.event('studio-clock', this.dataset.token, String(at))
      this.seek.setAttribute('aria-valuetext', this.querySelector('.sv-time').textContent)
    }
    this.redraw()
  }
  redraw() {
    const c = this.canvas, v = this.video
    if (!c || !v.videoWidth || !v.clientWidth || !this.isConnected) return
    const scale = Math.min(v.clientWidth / v.videoWidth, v.clientHeight / v.videoHeight)
    const w = Math.round(v.videoWidth * scale), h = Math.round(v.videoHeight * scale)
    if (c.width !== w || c.height !== h) {
      c.width = w; c.height = h
      c.style.width = w + 'px'; c.style.height = h + 'px'
    }
    const left = (v.clientWidth - w) / 2 + 'px', top = (v.clientHeight - h) / 2 + 'px'
    if (c.style.left !== left) c.style.left = left
    if (c.style.top !== top) c.style.top = top
    if (!this.marks.length && !this.drag && !this.painted) return
    const ctx = c.getContext('2d'), ms = this.ms()
    ctx.clearRect(0, 0, w, h)
    this.painted = !!this.drag
    for (const mark of this.marks) if (mark.kind !== 'pin' && ms >= mark.at && ms < mark.until) {
      this.painted = true
      paint(ctx, mark, w, h, this.ink.color, this.surface.backgroundColor)
    }
    if (this.drag) paint(ctx, this.drag, w, h, this.ink.color, this.surface.backgroundColor)
  }
  capture(token) {
    const v = this.video
    if (!v || token !== this.dataset.token) return
    v.pause()
    this.captureRequest?.abort()
    this.captureRequest = null
    const ms = this.ms()
    if (!v.hasAttribute('crossorigin')) return app.event('studio-frame', token, String(ms))
    const request = this.captureRequest = new AbortController(), { signal } = request
    const current = () => this.captureRequest === request && this.isConnected && this === screen() && token === this.dataset.token && this.getClientRects().length
    const done = blob => {
      if (!current()) return
      request.abort()
      this.captureRequest = null
      this.frame = blob ? new File([blob], 'frame-' + ms + '.png', { type: 'image/png' }) : null
      app.event('studio-frame', token, blob ? String(ms) : '-1')
    }
    // currentTime changes before the decoder supplies the picture at that time.
    if (!v.seeking && v.readyState >= v.HAVE_CURRENT_DATA) return this.snapshot(done)
    const timer = setTimeout(() => done(), 10000)
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
    const ready = () => {
      if (!current() || !v.paused || this.ms() !== ms) return request.abort()
      if (v.seeking || v.readyState < v.HAVE_CURRENT_DATA) return
      request.abort() // Stop listening before the asynchronous PNG encode.
      this.snapshot(done)
    }
    for (const event of ['seeked', 'loadeddata', 'canplay']) v.addEventListener(event, ready, { signal })
    v.addEventListener('play', () => request.abort(), { signal })
    v.addEventListener('seeking', () => { if (this.ms() !== ms) request.abort() }, { signal })
    v.addEventListener('error', () => done(), { signal })
  }
  snapshot(done) {
    const v = this.video, out = document.createElement('canvas')
    this.redraw()
    out.width = Math.min(1600, v.videoWidth)
    out.height = Math.round(v.videoHeight * out.width / v.videoWidth)
    const ctx = out.getContext('2d')
    try {
      ctx.drawImage(v, 0, 0, out.width, out.height)
      ctx.drawImage(this.canvas, 0, 0, out.width, out.height)
      out.toBlob(done)
    } catch { done() }
  }
})

// The layout is a separate device preference. No media or asset URLs go in it.
extra['studio-layout-read'] = raw => {
  const [token,key] = JSON.parse(raw)
  queueMicrotask(() => app.event('studio-layout',String(token),localStorage.getItem(boards+key) ?? ''))
}
extra['studio-layout-write'] = raw => {
  const [key,layout] = JSON.parse(raw)
  save(boards+key,JSON.stringify(layout))
}

// Send pointer motion once per paint. Blood owns the transform, node positions,
// connections and zoom. Child controls (including the annotation canvas) keep
// their ordinary event and capture paths.
customElements.define('x-studio-board',class extends HTMLElement {
  static observedAttributes = ['data-token']
  attributeChangedCallback() {
    this.disconnectedCallback()
    if (this.isConnected) this.connectedCallback()
  }
  connectedCallback() {
    if (!this.dataset.token || this.listeners) return
    const token = this.dataset.token
    this.listeners = new AbortController()
    const {signal} = this.listeners
    const emit = (node,x,y,done) => {
      if (!signal.aborted) app.event('studio-motion',token,JSON.stringify([node,Math.round(x),Math.round(y),+done]))
    }
    this.watch = new ResizeObserver(([entry]) => {
      emit(-2,entry.contentRect.width,entry.contentRect.height,false)
    })
    this.watch.observe(this)
    let delta = 0, anchorX = 0, anchorY = 0
    const pinch = done => {
      cancelAnimationFrame(this.wheelFrame)
      this.wheelFrame = 0
      if (!signal.aborted) app.event('studio-motion',token,JSON.stringify([-3,anchorX,anchorY,+done,Math.round(delta)]))
      delta = 0
    }
    this.addEventListener('wheel',e => {
      if ((!e.ctrlKey && !e.metaKey) || held) return
      e.preventDefault()
      const rect = this.getBoundingClientRect()
      anchorX = Math.round(e.clientX-rect.left-rect.width/2)
      anchorY = Math.round(e.clientY-rect.top-rect.height/2)
      delta += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rect.height : 1)
      if (!this.wheelFrame) this.wheelFrame = requestAnimationFrame(() => pinch(false))
      clearTimeout(this.wheelEnd)
      this.wheelEnd = setTimeout(() => pinch(true),140)
    },{signal,passive:false})
    let held
    this.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary || held) return
      const handle = e.target.closest('[data-node]')
      if (!handle && e.target !== this && !e.target.matches('.sv-plane,.sv-wires')) return
      this.setPointerCapture(e.pointerId)
      held = { id:e.pointerId, node:Number(handle?.dataset.node ?? -1), x:e.clientX, y:e.clientY }
    }, {signal})
    const flush = done => {
      cancelAnimationFrame(this.sample)
      this.sample = 0
      if (!held) return
      const {node,x,y,toX=x,toY=y} = held
      if (done) held = null
      else { held.x = toX; held.y = toY }
      emit(node,toX-x,toY-y,done)
    }
    this.addEventListener('pointermove', e => {
      if (held?.id !== e.pointerId) return
      held.toX = e.clientX
      held.toY = e.clientY
      if (!this.sample) this.sample = requestAnimationFrame(() => flush(false))
    }, {signal})
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      this.addEventListener(type, e => {
        if (held?.id !== e.pointerId) return
        if (type === 'pointerup') { held.toX = e.clientX; held.toY = e.clientY }
        flush(true)
      }, {signal})
    }
    this.addEventListener('keydown', e => {
      if (e.target !== this && !e.target.hasAttribute('data-node')) return
      const offset = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if (!Array.isArray(offset)) return
      e.preventDefault()
      const step = e.shiftKey ? 64 : 16
      emit(Number(e.target.dataset.node ?? -1),offset[0]*step,offset[1]*step,true)
    },{signal})
  }
  disconnectedCallback() {
    this.listeners?.abort()
    this.watch?.disconnect()
    cancelAnimationFrame(this.wheelFrame)
    this.wheelFrame = 0
    clearTimeout(this.wheelEnd)
    cancelAnimationFrame(this.sample)
    this.sample = 0
    this.watch = this.listeners = null
  }
})
