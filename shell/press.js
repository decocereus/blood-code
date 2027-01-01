// A mouse drag under Linux on Windows (WSLg). Its X11 tells a press and its release as a mouse, but each move between them as a pen with another number
// and no press of its own. Such a move gets the number of the mouse here, before anyone hears it, and goes to what holds the mouse. After T3 Code's pressPointer.ts.
let press = null; const pens = new Set()
const lift = e => { pens.delete(e.pointerId); if (press?.id !== e.pointerId) return; for (const [el, id] of press.held) try { el.releasePointerCapture(id) } catch { } press = null }
addEventListener('pointerdown', e => { if (e.pointerType === 'pen') pens.add(e.pointerId); else if (e.pointerType === 'mouse') press = { id: e.pointerId, at: e.composedPath()[0], held: [] } }, true)
addEventListener('pointerup', lift, true); addEventListener('pointercancel', lift, true)
addEventListener('pointermove', e => {
  if (!press || e.pointerType !== 'pen' || !(e.buttons & 1) || pens.has(e.pointerId)) return
  const pen = e.pointerId, { id } = press
  for (let n = press.at; n?.hasPointerCapture; n = n.parentElement) if (n.hasPointerCapture(id)) { if (!n.hasPointerCapture(pen)) try { n.setPointerCapture(pen); press.held.push([n, pen]) } catch { } break }
  Object.defineProperties(e, { pointerId: { value: id }, pointerType: { value: 'mouse' } })
}, true)
