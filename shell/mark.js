// A short spray confined to the wordmark. The incoming snapshot stays live,
// so the tip and its trailing filament can move as the colour reaches the name.
function splash(x, y, size) {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  if (!g) return
  const unit = size / 16, ratio = Math.min(devicePixelRatio, 2)
  c.width = 156 * unit * ratio; c.height = 60 * unit * ratio
  c.setAttribute('aria-hidden', 'true')
  c.style.cssText = `position:fixed;pointer-events:none;z-index:145;left:${x - 16 * unit}px;top:${y - 30 * unit}px;width:${156 * unit}px;height:${60 * unit}px`
  document.body.append(c)
  g.scale(unit * ratio, unit * ratio); g.translate(16, 30)
  const start = performance.now()
  // One heavy bead lands on the B. Its fine satellites separate and fall
  // faster than the short trail that sticks to the letter.
  const ink = g.createLinearGradient(8, -6, 13, 7)
  ink.addColorStop(0, '#8f051e')
  ink.addColorStop(.45, '#ed1735')
  ink.addColorStop(1, '#79031d')
  const bead = (px, py, r, stretch, angle) => {
    g.fillStyle = ink
    g.beginPath()
    g.ellipse(px, py, r * stretch, r, angle, 0, 2 * Math.PI)
    g.fill()
    if (r < .9) return
    g.fillStyle = '#ffb5a2'
    g.beginPath()
    g.ellipse(px - r * .14, py - r * .54, r * .45, r * .14, -.35, 0, 2 * Math.PI)
    g.fill()
  }
  function frame(now) {
    const t = Math.max(0, (now - start) / 535)
    if (t >= 1 || !c.isConnected) { c.remove(); return }
    g.clearRect(-16, -30, 156, 60)
    const hit = Math.min(1, t / .16), u = Math.max(0, (t - .16) / .84)
    const spread = 1 - (1 - u) ** 3
    g.globalAlpha = 1 - u * u
    if (u < .38) {
      const tip = 16 * hit + 9 * spread, neck = 3 + 13 * spread
      g.fillStyle = ink
      g.beginPath()
      g.moveTo(neck, 3)
      g.bezierCurveTo(10, 2, 12, 2 - 16 * spread, tip, -2)
      g.quadraticCurveTo(tip + 3, 6 + 5 * spread, neck, 3)
      g.fill()
      bead(tip, 1.8, 4 * (1 - u / .38), 1.18, .03)
    }
    if (u > 0) for (let i = 0; i < 34; i++) {
      const speed = .5 + .5 * Math.sin(i * 7.42 + 1.2)
      const dx = 3 + 79 * speed ** 2 + 11 * Math.cos(i * 3.9)
      const dy = (9 + 16 * (1 - speed)) * Math.sin(i * 2.39) - 3
      const px = 16 + dx * spread, py = dy * spread + 18 * u * u
      const r = (.48 + 1.3 * (1 - speed) ** 2) * (1 - u ** 2)
      bead(px, py, r, 1 + 1.4 * (1 - spread), Math.atan2(dy, dx))
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return () => c.remove()
}

let current
export function changeLook(apply) {
  const root = document.documentElement
  current?.skipTransition()
  const card = document.querySelector('[data-app-modal] [data-theme-library-card=blood]')
  const drop = document.querySelector('[data-brand-drop]')
  const anchor = (card || drop)?.getBoundingClientRect()
  if (!anchor?.width || !document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
  const entering = root.dataset.themeId !== 'blood'
  const x = anchor.left + anchor.width / 2, y = anchor.top + anchor.height / 2
  root.style.setProperty('--drop-origin', `${x}px ${y}px`)
  root.style.setProperty('--drop-reach', Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 'px')
  root.dataset.lookShift = entering ? 'in' : 'out'
  const transition = current = document.startViewTransition(apply)
  // A root view transition targets the document instead of the underlying link.
  // Allow a second click on that same wordmark to reverse the change.
  const reverse = e => {
    if (current !== transition || e.target !== root || e.button !== 0) return
    const link = document.querySelector('[data-stage-head] a[data-act=look]')
    const box = link?.getBoundingClientRect()
    if (box?.width && e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom) link.click()
  }
  if (!card) document.addEventListener('click', reverse)
  let clear
  transition.ready.then(() => {
    if (entering && !card && current === transition) clear = splash(x, y, anchor.height)
  }, () => {}) // A second switch or a hidden tab can skip the animation.
  transition.finished.finally(() => {
    document.removeEventListener('click', reverse)
    clear?.()
    if (current !== transition) return
    current = null
    delete root.dataset.lookShift
    root.style.removeProperty('--drop-origin')
    root.style.removeProperty('--drop-reach')
  })
}
