// A pinch on a picture or a PDF beside the thread. Without this the browser would zoom the whole app. How far is decided in src/panel_files.blood.
const app = window.bloodCode, known = new WeakSet()
/** Calls `by(factor, x, y)` for each step of a pinch: a wheel with Ctrl in Chromium, gestures with a growing scale in Safari. */
export const pinch = (node, by) => {
  if (known.has(node)) return; known.add(node); let was = 1
  node.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); by(Math.exp(-Math.max(-25, Math.min(25, e.deltaY)) / 100), e.clientX, e.clientY) }, { passive: false })
  for (const k of ['gesturestart', 'gesturechange']) node.addEventListener(k, e => { e.preventDefault(); const to = e.scale; if (!(to > 0) || !Number.isFinite(to)) return; if (k === 'gesturechange') by(to / was, e.clientX ?? 0, e.clientY ?? 0); was = to }, { passive: false })
}
// Attached when the pointer comes near, so that no other wheel has to wait for it.
document.addEventListener('pointerover', e => { const n = e.target.closest?.('[data-watch=panel-image]'); if (n) pinch(n, f => app.event('panel-zoom', 'by', String(Math.round(f * 1000)))) }, { passive: true, capture: true })
