// Blood decides when to reveal. The browser positions the static Blood drawing,
// plays the one-shot effect and swaps the palette under the opaque frame.
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let prepared = '', finish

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
  const swapTimer = setTimeout(swap, 530)
  const exitTimer = setTimeout(close, 1650)
  const events = new AbortController()
  const capture = { capture: true, signal: events.signal }
  function close() {
    events.abort()
    clearTimeout(swapTimer)
    clearTimeout(exitTimer)
    sound.pause()
    overlay.remove()
    finish = undefined
    swap()
  }
  finish = close
  const skip = e => {
    // A click during the reveal must never reach a hidden approval or Send.
    e.preventDefault()
    e.stopImmediatePropagation()
    if (e.type === 'click' || e.key === 'Escape') close()
  }
  for (const type of ['pointerdown','mousedown','click','keydown']) window.addEventListener(type, skip, capture)
  document.addEventListener('visibilitychange', close, capture)
  reduced.addEventListener('change', close, capture)
}
