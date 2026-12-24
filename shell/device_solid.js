// The 3D view of a device: T3 Code's own viewers (device_view.js) drawing over the flat picture they take the screen from. Loaded only when one is opened.
import { createCanvasFrameSink, createDuoPinch, createDuoViewer, createPhoneViewer, mountDeviceViewer, resolveDeviceShape } from './device_view.js'
import { base } from './link.js'

// The bodies of a few devices are models that belong to Apple. Every T3 server carries them for its own page, so they are read from there and none is in here.
const lists = new Map()
async function model(id) {
  const from = window.bloodCodeServer || base() || location.origin
  if (!lists.has(from)) { const list = fetch(new URL('/.vite/manifest.json', from), { signal: AbortSignal.timeout(20_000) }).then(r => { if (!r.ok) throw Error(`The list of models was not found (${r.status}).`); return r.json() }); lists.set(from, list); list.catch(() => lists.delete(from)) }
  const file = (await lists.get(from))[`src/components/device/models/${id}.glb`]?.file; if (!file) throw Error(`This server has no model for ${id}.`)
  return new URL('/' + file, from).href
}
const source = async (id, more) => ({ id, ...more, url: await model(id) }), missing = e => console.warn('Device 3D asset could not load', e)
const ref = () => ({ current: null }), KEYS = 'ipad-pro-13-m5-magic-keyboard'

// `d` is the x-device it stands in. What it returns is told about changes and taken away with `stop`.
export function stand(d) {
  const duo = d.dataset.model === 'iphone-duo', viewer = ref(), hand = ref(), o = {}, box = document.createElement('div'); let press = null, pinch = null, gone = false, keys = null
  box.className = 'absolute inset-0'
  box.innerHTML = '<div class="absolute inset-0"><div aria-hidden="true" class="pointer-events-none absolute bottom-[6%] left-1/2 h-5 w-2/5 -translate-x-1/2 rounded-full bg-foreground/10 blur-xl"></div><canvas class="size-full touch-none"></canvas></div>'
  const canvas = box.querySelector('canvas'); canvas.setAttribute('aria-label', duo ? 'Interactive 3D iPhone Duo. Drag the screen to interact. Drag outside it or swipe with two fingers to turn. Pinch over the device to open or close its hinge.' : 'Interactive 3D device. Drag the screen to interact. Drag outside it or swipe with two fingers to turn.')
  d.append(box)
  const at = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } }
  const shape = () => { const s = d.screen, a = s ? Math.min(s.width, s.height) / Math.max(s.width, s.height) : d.dataset.platform === 'ios' ? 9 / 19.5 : 9 / 20; return resolveDeviceShape({ platform: d.dataset.platform, name: d.dataset.name, portraitAspect: a }) }
  const lost = () => { if (!gone) d.say({ solid: false }) }, preview = () => d.state.duo?.requested?.control === 'angle' ? d.state.duo.requested.value : null
  canvas.addEventListener('pointerdown', e => { if (e.button || !hand.current?.begin(e.pointerId, at(e), e.altKey)) return; press = e.pointerId; e.preventDefault(); canvas.setPointerCapture(e.pointerId); d.focus({ preventScroll: true }) })
  canvas.addEventListener('pointermove', e => { if (press === e.pointerId) hand.current?.move(e.pointerId, at(e)) })
  canvas.addEventListener('pointerup', e => { hand.current?.move(e.pointerId, at(e)); hand.current?.end(e.pointerId) })
  for (const k of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(k, e => hand.current?.end(e.pointerId))
  const shared = { viewerRef: viewer, interactionRef: hand, onInputCancel: f => { o.cancel = f }, onResetReady: f => { o.reset = f }, onFrameListener: f => { d.drawn = f }, onUnavailable: lost }
  let kind = duo ? '' : shape()
  const off = mountDeviceViewer(canvas, box, duo ? {
    ...shared,
    load: async () => {
      const it = await source('iphone-duo')
      return () => {
        const sources = { 1: document.createElement('canvas'), 3: document.createElement('canvas') }
        return { ...createDuoViewer({ canvas, sources, model: it, onUnavailable: lost, onModelError: missing, onPanelRequested: p => d.client?.controlDuo({ control: 'physical', value: p === 1 ? 'facedown' : 'faceup' }), onOrientationRequested: value => d.client?.controlDuo({ control: 'orientation', value }) }), sources }
      }
    },
    touch: (phase, p) => d.client?.sendRawTouch(phase, p.x, p.y),
    cancelInput: v => v.cancelInput(),
    ready: ({ viewer: v, cancelTrackpad }) => {
      const client = d.client; let s = d.screen
      d.refused = () => { cancelTrackpad(); v.rejectOrientation() }
      v.setScreen(s); v.setHingePreview(preview())
      client?.setDuoPanels({ onScreen: next => { s = next; hand.current?.end(); v.setScreen(next) }, cover: createCanvasFrameSink(v.sources[1], () => v.frameUpdated(1)), inner: createCanvasFrameSink(v.sources[3], () => v.frameUpdated(3)) })
      o.screen = next => { s = next; hand.current?.end(); v.setScreen(next) }
      pinch = createDuoPinch({
        angle: () => preview() ?? s?.hingeAngle ?? (s?.screenId === 1 ? 0 : 180), contains: (x, y) => !!s && v.beginHinge(x, y),
        change: angle => { v.setHingePreview(angle ?? preview(), true); if (angle !== null) d.client?.controlDuo({ control: 'angle', value: angle }) },
      })
      return { frame: () => { if (s?.screenId === 1 || s?.screenId === 3) v.frameUpdated(s.screenId, d.canvas) }, pinch: { begin: (x, y) => { hand.current?.end(); return pinch.begin(x, y) }, move: pinch.move, end: pinch.end }, dispose: () => { pinch = null; d.refused = null; client?.setDuoPanels(null) } }
    },
  } : {
    ...shared,
    load: async () => () => createPhoneViewer({ canvas, source: d.canvas, onUnavailable: lost, onModelError: missing, profile: kind, model: null, accessory: null, foldAngle: d.angle ?? null }),
    touch: (phase, p) => d.client?.sendTouch(phase, p.x, p.y),
    ready: ({ viewer: v }) => {
      v.setScreen(d.screen); if (d.dataset.model) source(d.dataset.model).then(m => { if (gone) return; v.setModel(o.model = m); o.keys() }).catch(missing)
      return { frame: v.frameUpdated }
    },
  })
  // The keyboard hangs on the model it was made for.
  o.keys = () => { const on = !!d.dataset.keys; if (duo || !o.model || on === !!keys) return; hand.current?.end(); if (!on) { keys = null; viewer.current?.setAccessory(null) } else { const mine = keys = {}; source(KEYS, { modelId: 'ipad-pro-13-m5' }).then(m => { if (!gone && keys === mine) viewer.current?.setAccessory(m) }).catch(missing) } }
  return {
    // A new size or turn of the screen, the angle of a foldable, what the buttons asked for.
    screen() { if (duo) return o.screen?.(d.screen); const next = shape(); hand.current?.end(); viewer.current?.setScreen(d.screen, next.id === kind.id ? kind : kind = next) },
    angle() { if (!duo) viewer.current?.setFoldAngle(d.angle ?? null) },
    asked() { if (duo && !pinch?.active) viewer.current?.setHingePreview(preview()) },
    keys: () => o.keys(), reset: () => o.reset?.(), cancel: () => o.cancel?.(),
    stop() { gone = true; off(); box.remove(); d.drawn = null },
  }
}
