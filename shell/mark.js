// Blood decides when to reveal. The browser positions the static Blood drawing,
// plays the one-shot effect and swaps the palette under the opaque frame.
// Where the browser can draw it off the main thread, ride.js takes over behind
// the drawing and swaps the palette in its own dark, near its end.
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let prepared = '', finish
const rides = 'transferControlToOffscreen' in HTMLCanvasElement.prototype && 'Worker' in window && 'WebGL2RenderingContext' in window
// The drawing arrives already moving and shakes as it bites: [ms since the click, where the drawing is].
const PACE = [[0, 380], [150, 560], [360, 790], [450, 905], [820, 985], [900, 1060], [1230, 1650]]

export function prepareReveal(markup) {
  prepared = markup
  // Blood follows the drawing with a synchronous settings write. Discard it
  // if storage fails, so an unrelated theme change cannot trigger it later.
  queueMicrotask(() => { prepared = '' })
}

export function changeLook(apply) {
  finish?.()
  const markup = prepared
  prepared = ''
  if (!markup || document.hidden || reduced.matches) return apply()

  const rect = document.querySelector('[data-brand-drop]')?.getBoundingClientRect()
  const scene = document.createElement('template')
  // Only the built-in Blood vector drawing goes through this channel.
  scene.innerHTML = markup
  const overlay = scene.content.firstElementChild
  if (!overlay?.classList.contains('bv')) return apply()
  overlay.inert = true
  overlay.style.setProperty('--bc-origin-x', (rect?.width ? rect.left + rect.width / 2 : innerWidth / 2) + 'px')
  overlay.style.setProperty('--bc-origin-y', (rect?.height ? rect.top + rect.height / 2 : 0) + 'px')
  document.body.append(overlay)
  const sound = new Audio(new URL('./blood-reveal.mp3', import.meta.url).href)
  sound.volume = 0.46
  sound.play().catch(() => {})
  let pending = true
  const swap = () => {
    if (!pending) return
    pending = false
    apply()
  }
  let ride, swapTimer, exitTimer
  if (rides) {
    const clicked = performance.timeOrigin + performance.now()
    let air = null
    try { air = new AudioContext() } catch { }
    // Over, or not possible here: then the drawing swaps the palette by itself, while it still covers the page.
    const done = () => {
      if (finish !== close) return
      const left = clicked + 1230 - performance.timeOrigin - performance.now()
      if (left < 0) return close()
      clearTimeout(exitTimer)
      exitTimer = setTimeout(close, left)
      swapTimer = setTimeout(swap, left - 750)
    }
    import('./ride.js').then(m => { if (finish === close) ride = m.ride({ air, clicked, swap, done }); else air?.close() }).catch(done)
    exitTimer = setTimeout(() => overlay.remove(), 1230)
    pace(overlay)
  } else {
    swapTimer = setTimeout(swap, 530)
    exitTimer = setTimeout(close, 1650)
  }
  const events = new AbortController()
  const capture = { capture: true, signal: events.signal }
  function close() {
    events.abort()
    clearTimeout(swapTimer)
    clearTimeout(exitTimer)
    sound.pause()
    overlay.remove()
    finish = undefined
    ride?.()
    swap()
  }
  finish = close
  const skip = e => {
    // A click during the reveal must never reach a hidden approval or Send.
    e.preventDefault()
    e.stopImmediatePropagation()
    // Once the ride is there it has its own way out, so that a stray click does not end it.
    if (e.key === 'Escape' || (e.type === 'click' && (!rides || ride?.skip(e)))) close()
  }
  for (const type of ['pointerdown','mousedown','click','keydown']) window.addEventListener(type, skip, capture)
  document.addEventListener('visibilitychange', close, capture)
  reduced.addEventListener('change', close, capture)
}

function pace(overlay) {
  const all = overlay.getAnimations({ subtree: true })
  for (const a of all) a.pause()
  const from = performance.now()
  const step = () => {
    if (!overlay.isConnected) return
    const ms = performance.now() - from
    const i = Math.max(1, PACE.findIndex(p => ms <= p[0]))
    const [a, b] = [PACE[i - 1], PACE[i]]
    const at = ms >= 1230 ? 1650 : a[1] + (b[1] - a[1]) * (ms - a[0]) / (b[0] - a[0])
    for (const x of all) x.currentTime = at
    const bite = Math.min(1, Math.max(0, (ms - 420) / 440)), shake = ms > 420 && ms < 900 ? 3 + 5 * bite : 0
    overlay.style.transform = `translate(${Math.sin(ms * .11) * shake}px,${Math.cos(ms * .13) * shake}px) scale(${1 + .16 * bite})`
    requestAnimationFrame(step)
  }
  step()
}
