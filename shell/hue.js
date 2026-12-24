// Drags and keys of T3's colour picker, and what closes something that lies over a settings window. The colours themselves are in src/settings_over.blood.
const app = window.bloodCode, over = () => document.querySelector('[data-r=layer] [data-set-over],[data-r=layer] [data-set-list]'), deep = () => !!document.querySelector('[data-r=layer] [data-set-over]') || (document.querySelector('[data-r=layer] [data-set-list]') && document.querySelector('[data-r=layer] [role=dialog]'))
const share = n => Math.round(Math.min(1, Math.max(0, n)) * 10000)
addEventListener('pointerdown', e => {
  const pad = e.target.closest?.('[data-hue-drag]')
  if (!pad) {
    // A press beside it closes only this, not the window below.
    if (deep() && !e.target.closest('[data-set-over],[data-set-list]')) { e.preventDefault(); e.stopImmediatePropagation(); const no = c => { c.preventDefault(); c.stopImmediatePropagation() }; addEventListener('click', no, { capture: true, once: true }); setTimeout(() => removeEventListener('click', no, true), 400); app.event('over-off') }
    return
  }
  if (e.button) return
  e.preventDefault(); e.stopPropagation()
  const thumb = pad.querySelector('[data-hue-thumb]'), t = e.target === thumb ? thumb.getBoundingClientRect() : null, grip = t ? { x: e.clientX - t.left, y: e.clientY - t.top, w: t.width, h: t.height } : { x: 0, y: 0, w: 0, h: 0 }, stop = new AbortController(), on = (n, f) => pad.addEventListener(n, f, { signal: stop.signal })
  const move = m => { const b = pad.getBoundingClientRect(); app.event('hue-move', pad.dataset.hueDrag, `${share((m.clientX - b.left - grip.x) / (b.width - grip.w))} ${share((m.clientY - b.top - grip.y) / (b.height - grip.h))}`) }
  pad.setPointerCapture(e.pointerId); (pad.querySelector('[data-hue-key=s]') ?? pad).focus({ preventScroll: true })
  const end = () => { stop.abort(); app.event('hue-end') }
  on('pointermove', move); on('pointerup', end); on('pointercancel', end); if (!t) move(e)
}, true)
addEventListener('keydown', e => {
  if (e.isComposing) return
  if (e.key === 'Escape' && deep()) { e.preventDefault(); e.stopImmediatePropagation(); return app.event('over-off') }
  const off = e.key === 'Escape' && e.target.closest?.('[data-escape]')
  if (off) { e.preventDefault(); e.stopImmediatePropagation(); return app.event(off.dataset.escape) }
  const k = e.target.dataset?.hueKey; if (!k || !/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(e.key)) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('hue-key', k, (e.shiftKey ? 'Shift ' : '') + e.key)
}, true)
