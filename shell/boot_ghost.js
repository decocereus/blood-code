// CSP-safe instant first-paint shell ghost. Paints only sanitized sidebar/header layout chrome
// from tab-scoped sessionStorage at t < 15ms while WASM compiles and WS connects underneath.
(() => {
  const KEY = 'blood:boot-ghost:v1', TTL = 10 * 60 * 1000
  const skip = () => /^\/(pair|guest|approve-agent|connect-agent)\/?$/.test(location.pathname) || /[?&](pop|one)=/.test(location.search)
  const start = window.__bloodBoot, drop = document.getElementById('boot-shell')
  if (parent !== window) drop?.remove()
  addEventListener('pagehide', () => { try { if (parent === window && start.worn) localStorage.setItem('blood:boot-paper', JSON.stringify({ chosen: start.worn, dark: document.documentElement.classList.contains('dark'), paper: getComputedStyle(document.body).backgroundColor })) } catch { } })
  // The page that Blood drew is shown once it wears its colours. When those do not come, it is shown without them.
  const clear = () => { drop?.remove(); document.getElementById('blood-boot-ghost')?.remove() }
  window.__bloodGhostClear = () => { if (start.worn) clear(); else setTimeout(clear, 1000) }
  window.__bloodWorn = () => { const first = !start.worn; start.worn = start.chosen(); if (first && document.getElementById('root')?.firstElementChild) clear() }
  window.__bloodGhostSave = () => {
    if (skip()) return
    const wrap = document.querySelector('[data-slot="sidebar-wrapper"]')
    if (!wrap || !wrap.querySelector('[data-slot="sidebar"]')) return
    try {
      const clone = wrap.cloneNode(true)
      // Never persist chat messages, inputs, drafts, scripts, or interactive hooks — only layout chrome.
      clone.querySelectorAll('script,iframe,input,textarea,[contenteditable],[data-r="rows"],[data-r="layer"],[data-r="panel"],[data-r="comp"]').forEach(n => n.remove())
      clone.querySelectorAll('*').forEach(el => {
        for (const a of [...el.attributes]) {
          if (/^on/i.test(a.name) || a.name === 'data-act' || a.name === 'data-id' || a.name === 'data-menu') el.removeAttribute(a.name)
        }
      })
      // A sheet that was open is not when the page comes back.
      clone.querySelectorAll('[data-slot="sidebar"][data-mobile]').forEach(n => { for (const k of ['data-mobile', 'role', 'aria-modal', 'aria-label']) n.removeAttribute(k) })
      clone.querySelectorAll('[data-slot="sheet-backdrop"]').forEach(n => n.remove()); clone.removeAttribute('data-sidebar-sheet')
      const html = clone.outerHTML
      if (html.length > 98304) return
      sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), dark: document.documentElement.classList.contains('dark'), html }))
    } catch { }
  }
  if (skip()) return
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return
    const saved = JSON.parse(raw)
    if (!saved?.html || Date.now() - saved.t > TTL || saved.dark !== start.dark) return
    const host = document.createElement('div')
    host.id = 'blood-boot-ghost'
    host.setAttribute('aria-hidden', 'true')
    host.style.cssText = 'position:fixed;inset:0;z-index:45;pointer-events:none;background:var(--boot-paper)'
    host.innerHTML = saved.html
    document.body.appendChild(host)
    setTimeout(() => host.remove(), 2500)
  } catch { }
})()
