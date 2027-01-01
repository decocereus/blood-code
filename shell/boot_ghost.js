// The picture of the sidebar that stands while the program starts after a reload: what was in view of the sidebar and the header, from this tab's
// sessionStorage. It is only to look at. Never in it: messages, what was typed, drafts, scripts, handlers, ids, or a name by which Blood or a script finds a place.
(() => {
  const KEY = 'blood:boot-ghost:v1', TTL = 10 * 60 * 1000, MOST = 524288, HOST = 'blood-boot-ghost', doc = document.documentElement
  const skip = () => parent !== window || /^\/(pair|guest|approve-agent|connect-agent)\/?$/.test(location.pathname) || /[?&](pop|one)=/.test(location.search)
  const start = window.__bloodBoot, drop = document.getElementById('boot-shell'), raw = k => { try { return localStorage.getItem(k) } catch { return null } }
  if (parent !== window) drop?.remove()
  addEventListener('pagehide', () => { try { if (parent === window && start.worn) localStorage.setItem('blood:boot-paper', JSON.stringify({ chosen: start.worn, dark: doc.classList.contains('dark'), paper: getComputedStyle(document.body).backgroundColor })) } catch { } })
  // What has to be the same for the picture to be right: the address, the window, the look, the machine and the account.
  const same = chosen => JSON.stringify([location.href, innerWidth, innerHeight, devicePixelRatio, chosen, ...['blood:broadcast', 'blood:machine', 'blood:account', 'blood:icons', 'blood:sidebar', 'chat_thread_sidebar_width'].map(raw), ...['t3code:themes:v1', 't3code:environment-themes:v1'].map(k => raw(k)?.length)])
  let picture, who
  const gone = () => { picture?.remove(); picture = window.__bloodGhostSeen = window.__bloodGhostShow = undefined }
  // A row of the list that is not a draft: a thread, a heading, or the words that say there is none.
  const row = e => e.dataset.r?.startsWith('side:') || e.localName === 'div' || !!e.querySelector('[data-act^="fold-"]')
  // The page that Blood drew is shown once it wears its colours. When those do not come, it is shown without them. The picture stays until the list has rows.
  const clear = () => drop?.remove()
  window.__bloodGhostClear = () => { if (start.worn) clear(); else setTimeout(clear, 1000) }
  window.__bloodWorn = chosen => { const first = !start.worn; start.worn = chosen; if (first && document.getElementById('root')?.firstElementChild) clear() }
  // The machine in use. When the picture is of another one, or none answers, it goes.
  window.__bloodGhostAt = id => { if (id !== who) gone() }

  // Only read from the page. What is written is the copy, which is not on it, so nothing is laid out twice.
  const BARE = /^(script|style|iframe|object|embed|input|textarea|select|video|audio|canvas)$/, SVG = 'http://www.w3.org/2000/svg'
  const KEEP = /^(class|style|dir|hidden|data-(slot|sidebar|sidebar-control|app-sidebar|sidebar-state|state|side|variant|collapsible|size|active|pressed|panel-animations|workspace-area|workspace-titlebar-controls|panel-layout-controls|chat-header|stage-head|brand-drop|icon-token|(has-)?overflow-[xy](-start|-end)?))$/
  const bare = e => {
    const svg = e.namespaceURI === SVG, to = svg ? document.createElementNS(SVG, e.localName) : document.createElement(e.localName)
    for (const { name, value } of e.attributes) {
      if (svg && name === 'id') to.setAttribute('id', 'boot-' + value)
      // The styles know the name in the corner by what a press does (mark.css). Nothing here can be pressed.
      else if (KEEP.test(name) || name === 'data-act' && value === 'look' || svg && !/^(on|data-|aria-|role$|tabindex$|.*href$)/i.test(name)) to.setAttribute(name, value.replace(/url\((["']?)#/g, 'url($1#boot-'))
      else if (svg && name === 'href' && value[0] === '#') to.setAttribute(name, value)
    }
    return to
  }
  // `range` is the part of the list that will be in view. What is above it leaves its height behind.
  const copy = (e, range, listed) => {
    if (e.nodeType === 3) return e.cloneNode()
    if (e.nodeType !== 1 || BARE.test(e.localName) || e.isContentEditable) return e.localName === 'input' && e.placeholder ? label(e) : null
    const out = bare(e), list = e.dataset.r === 'list'; let gap, top
    for (const c of e.childNodes) {
      if (c.nodeType === 1 && e.namespaceURI !== SVG) {
        const own = c.getBoundingClientRect()
        if (listed || list) {
          const box = own.height ? own : c.firstElementChild?.getBoundingClientRect()
          if (box?.height && box.top >= range.bottom) break
          if (box?.height && (box.bottom <= range.top || list && !row(c))) { if (!gap) { gap = document.createElement('div'); top = box.top; out.append(gap) } gap.style.cssText = `flex:none;height:${box.bottom - top}px`; continue }
          gap = undefined
        }
        // What cannot be seen: put away, or laid over the rest without a colour until the pointer is there.
        const shown = c.getClientRects().length; if (!shown || /\bopacity-0\b/.test(c.className)) { const look = getComputedStyle(c); if (shown ? look.opacity === '0' && look.position === 'absolute' : look.display !== 'contents') continue }
      }
      const got = copy(c, range, listed || list); if (got) out.append(got)
    }
    return out
  }
  const label = e => { const s = document.createElement('span'); s.className = e.className; s.dataset.slot = e.dataset.slot ?? ''; s.textContent = e.placeholder; s.style.color = getComputedStyle(e, '::placeholder').color; return s }
  // The box around a part, without what else is in it.
  const inside = (e, part, end) => { for (let p = e.parentElement; p && p !== end; p = p.parentElement) { const box = bare(p); box.append(part); part = box } return part }
  const draw = () => {
    const wrap = document.querySelector('#root [data-slot="sidebar-wrapper"]'), side = wrap?.querySelector('[data-app-sidebar]'), list = side?.querySelector('[data-r=list]'), view = list?.closest('[data-slot=scroll-area-viewport]'); if (!view) return
    // Away, in a sheet, or under a page or a menu: then it is not what comes first. A search is typed anew.
    const at = side.getBoundingClientRect(), pane = view.getBoundingClientRect(); if (at.left < 0 || !at.width || wrap.hasAttribute('data-sidebar-sheet') || side.querySelector('[data-input=search]')?.value) return
    if (!side.contains(document.elementFromPoint(at.left + at.width / 2, pane.top + pane.height / 2)) || ![...list.children].some(row)) return
    // The page comes back with the list at its start, or as far down as the open thread needs (reveal.js).
    const head = pane.top - view.scrollTop, open = list.querySelector('[data-act=open].bg-sidebar-row-active')?.closest('li')?.getBoundingClientRect(), down = open ? Math.max(0, open.bottom - head - pane.height) : 0, from = head + down
    const whole = side.closest('[data-slot=sidebar]'), left = bare(whole); for (const c of whole.children) left.append(c === side ? copy(c, { top: from, bottom: from + pane.height }) : bare(c))
    if (down) left.querySelector('[data-slot=scroll-area-viewport]').firstElementChild.style.marginTop = `${-down}px`
    const out = bare(wrap); out.append(left)
    const top = [...wrap.querySelectorAll('[data-chat-header]')].find(e => e.getClientRects().length)
    const knob = wrap.querySelector(':scope > [data-sidebar-control]'); if (knob) out.append(copy(knob))
    if (top) { const main = inside(top, copy(top), wrap); main.style.cssText += ';align-self:flex-start;min-height:0;height:auto'; out.append(main) }
    return out.outerHTML
  }
  /** Keeps the picture for the next start. `id` is the machine it is of; without one there is none to keep. */
  window.__bloodGhostSave = id => {
    // While a picture stands, the page under it is not there yet, and what was kept is still right.
    if (skip() || id && picture) return
    try {
      const chosen = start.worn, html = id && !raw('blood:broadcast') && chosen === start.chosen() ? draw() : ''
      if (!html) return sessionStorage.removeItem(KEY)
      const css = [...document.adoptedStyleSheets[0].cssRules].map(r => r.cssText).join('\n')
      const said = JSON.stringify({ t: Date.now(), who: id, same: same(chosen), css, html, root: [...doc.attributes].map(a => [a.name, a.value]) })
      if (said.length > MOST) return sessionStorage.removeItem(KEY)
      sessionStorage.setItem(KEY, said)
    } catch { }
  }
  if (skip()) return
  // Drawing it takes a moment of the thread that also starts the program. So main.js says when: once the program and the connection are on their way,
  // because then there is time while they are waited for. Where main.js itself takes long, the picture is first.
  window.__bloodGhostShow = () => {
    window.__bloodGhostShow = undefined
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY)), age = Date.now() - saved?.t
      if (!saved?.html || !(age >= 0 && age <= TTL) || saved.same !== same(start.chosen()) || document.getElementById('root').firstElementChild) return
      // In a document of its own: what the starting page does to its styles does not reach the picture and is not made dearer by it, and no script or
      // style of the page can take anything in it for the real one. Nothing in there runs.
      picture = document.createElement('iframe'); picture.id = HOST; picture.inert = true; picture.tabIndex = -1; picture.setAttribute('aria-hidden', 'true'); picture.setAttribute('sandbox', 'allow-same-origin')
      // Over the drop, which stays in the middle and says that the page is on its way.
      picture.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:45;pointer-events:none;background:none;color-scheme:inherit;visibility:hidden'
      who = saved.who; document.body.append(picture)
      const page = picture.contentDocument; page.open(); page.write(`<!DOCTYPE html><html><head>${[...document.querySelectorAll('link[rel=stylesheet]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('')}</head><body></body></html>`); page.close()
      for (const [k, v] of saved.root) page.documentElement.setAttribute(k, v)
      const look = page.createElement('style'); look.textContent = saved.css; page.head.append(look); for (const e of [page.documentElement, page.body]) e.style.setProperty('background', 'none', 'important'); page.body.innerHTML = saved.html
      window.__bloodGhostSeen = list => { if (list && [...list.children].some(row)) gone() }
      // Its styles are asked for again, and the desktop app keeps no file of a frontend. Until all are there the picture is bare HTML, so nobody sees it.
      const mine = picture, worn = l => l.sheet || new Promise((yes, no) => { l.onload = yes; l.onerror = no })
      Promise.all([...page.querySelectorAll('link')].map(worn)).then(() => {
        if (picture !== mine) return
        mine.style.visibility = ''
        // A start that takes long is not to look like a page that hears nothing: the picture fades, and does not stay for ever.
        setTimeout(() => mine.animate([{ opacity: 1 }, { opacity: .5 }], { duration: 300, fill: 'forwards' }), 1500); setTimeout(() => { if (picture === mine) gone() }, 8000)
      }, () => { if (picture === mine) gone() })
    } catch { gone() }
  }
  setTimeout(() => window.__bloodGhostShow?.(), 400)
})()
