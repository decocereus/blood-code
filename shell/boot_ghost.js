// CSP-safe instant first-paint shell ghost. Paints only sanitized sidebar/header layout chrome
// from tab-scoped sessionStorage at t < 15ms while WASM compiles and WS connects underneath.
(() => {
  const KEY = 'blood:boot-ghost:v1', TTL = 10 * 60 * 1000
  const skip = () => /^\/(pair|guest|approve-agent|connect-agent)\/?$/.test(location.pathname) || /[?&](pop|one)=/.test(location.search)
  const wantDark = () => {
    try {
      const t = JSON.parse(localStorage.getItem('t3code:theme') || '"system"')
      if (t === 'dark') return true
      if (t === 'light') return false
    } catch { }
    return matchMedia('(prefers-color-scheme: dark)').matches
  }
  // The drop in index.html stands until Blood has drawn, on the colour the page had last time. A chat beside another one starts at once and needs none.
  const drop = document.getElementById('boot-shell'), PAPER = 'blood:boot-paper'
  try {
    const last = JSON.parse(localStorage.getItem(PAPER) || 'null'), dark = wantDark()
    if (drop) drop.style.background = last?.dark === dark && CSS.supports('color', last.paper) ? last.paper : dark ? '#101010' : '#f6f6f6'
  } catch { }
  if (parent !== window) drop?.remove()
  addEventListener('pagehide', () => { try { const paper = document.body.style.backgroundColor; if (parent === window && paper) localStorage.setItem(PAPER, JSON.stringify({ dark: document.documentElement.classList.contains('dark'), paper })) } catch { } })
  const clear = () => { drop?.remove(); document.getElementById('blood-boot-ghost')?.remove() }
  window.__bloodGhostClear = clear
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
    if (!saved?.html || Date.now() - saved.t > TTL || saved.dark !== wantDark()) return
    const host = document.createElement('div')
    host.id = 'blood-boot-ghost'
    host.setAttribute('aria-hidden', 'true')
    host.style.cssText = 'position:fixed;inset:0;z-index:45;pointer-events:none;background:var(--background,#101010)'
    host.innerHTML = saved.html
    document.body.appendChild(host)
    setTimeout(() => host.remove(), 2500)
  } catch { }
})()
