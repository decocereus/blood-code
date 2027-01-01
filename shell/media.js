// What pictures, video and sound need from the browser: whether they loaded, playing, zoom, saving and copying.
// What is shown and what may load is decided in src/media*.blood.
import { drawing } from './draw.js'
import { extra, hello, aside, scroller as pane, cut, save } from './main.js'; import { art } from './icon_art.js'; import { framed } from './copy.js'; import { pinned } from './link.js'
const app = window.bloodCode, find = s => document.querySelector(s), bridge = window.desktopBridge
const key = e => e.dataset?.media, tell = (name, e, v = '') => app.event(name, key(e), String(v))
const tenths = n => Number.isFinite(n) ? Math.floor(n * 10) : 0
// A medium above the reader grows without moving what they read; at the end they stay at the end.
let tail = true
document.addEventListener('scroll', e => { const s = e.target; if (s === pane()) tail = s.scrollHeight - s.scrollTop - s.clientHeight < 80 }, true)
const held = f => { const s = pane(), end = tail; f(); if (s && end) s.scrollTop = s.scrollHeight }
const seen = new WeakMap()
const on = (kinds, f) => { for (const k of kinds) document.addEventListener(k, e => { if (key(e.target)) f(e.target) }, true) }
on(['load', 'loadedmetadata', 'durationchange'], e => {
  if (e.localName === 'video' && e.paused && !e.currentTime && e.readyState < 2 && e.duration > 0 && Number.isFinite(e.duration)) e.currentTime = 0
  if (e.localName === 'img') fit(e)
  // A picture that changes its address keeps its place, so this is said once for each address.
  if (e.localName === 'img' && seen.get(e) === e.src) return
  seen.set(e, e.src); held(() => tell('media-loaded', e, tenths(e.duration)))
})
on(['error'], e => { if (e.getAttribute('src')) held(() => tell('media-failed', e, e.localName === 'video' && e.crossOrigin !== null && new URL(e.src).origin !== location.origin ? 'cors' : '')) })
on(['play', 'pause', 'ended', 'timeupdate'], e => { if (e.localName === 'audio') tell('media-sound', e, `${e.paused ? 0 : 1} ${tenths(e.currentTime)}`) })
// A video asks for its first picture when it comes near.
const near = new IntersectionObserver(all => { for (const x of all) if (x.isIntersecting) { x.target.preload = 'metadata'; near.unobserve(x.target) } }, { rootMargin: '200px' })
const gone = new Set()
new MutationObserver(all => { for (const m of all) { for (const n of m.addedNodes) if (n.nodeType === 1) for (const v of n.matches('video[data-media]') ? [n] : n.querySelectorAll('video[data-media]')) near.observe(v); for (const n of m.removedNodes) if (n.nodeType === 1) for (const v of n.matches('video,audio') ? [n] : n.querySelectorAll('video,audio')) gone.add(v) } for (const v of gone) if (!v.isConnected) { v.pause(); near.unobserve(v); v.removeAttribute('src'); v.load() } gone.clear() }).observe(document.body, { childList: true, subtree: true })
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const v of document.querySelectorAll('video[data-media]')) if (!document.fullscreenElement?.contains(v)) v.pause() })
const dark = () => app.event('media-dark', '', document.documentElement.classList.contains('dark') ? '1' : '')
new MutationObserver(dark).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); dark(); hello.push(dark)
// The pictures that stand around one that is pressed, in the order of the page.
let opener
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-act="media-open"],[data-media-one]'); if (!b) return
  opener = { e: b, lit: b.matches(':focus-visible') }
  if (b.dataset.act !== 'media-open') return
  const box = b.closest('[data-image-gallery],.chat-markdown') ?? b.parentElement
  const all = b.matches('[data-media-solo]') ? [b] : [...box.querySelectorAll('[data-act="media-open"]:not([data-media-solo])')]
  app.event('media-near', '', all.map(x => `${x === b ? '*' : ''}${x.dataset.id}\t${(x.getAttribute('alt') ?? x.dataset.name ?? '').replace(/\s+/g, ' ')}`).join('\n'))
}, true)
document.addEventListener('keydown', e => { if ((e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) && e.target.closest?.('[data-menu="menu-media"]')) { e.preventDefault(); const b = e.target.closest('[data-menu="menu-media"]'), r = b.getBoundingClientRect(); app.event('at', '', [r.left, r.bottom, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('menu-media', b.dataset.id) } })

// A message at least twice as tall as its folded form folds. This is told between layout and paint.
// All heights are read before the first is told, and the reader's place is put back once for all of them.
const tallness = new ResizeObserver(all => {
  const most = 22 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), told = []
  for (const x of all) { const e = x.target, id = e.parentElement?.dataset.tall, tall = (x.borderBoxSize?.[0]?.blockSize ?? e.offsetHeight) >= most ? '1' : ''; if (!id || !e.isConnected || (e._tall ?? '') === tall) continue; e._tall = tall; told.push([id, tall]) }
  if (told.length) held(() => { for (const [id, tall] of told) app.event('media-tall', id, tall) })
})
const measure = n => { for (const b of n.matches('[data-tall]') ? [n] : n.querySelectorAll('[data-tall]')) if (b.firstElementChild) tallness.observe(b.firstElementChild) }
new MutationObserver(all => { for (const m of all) for (const n of m.addedNodes) if (n.nodeType === 1) measure(n) }).observe(document.body, { childList: true, subtree: true }); measure(document.body)

// The own icon of a website or a program takes the place of the one that stands for it once it has loaded.
document.addEventListener('load', e => { const n = e.target; if (n.dataset?.lateIcon === undefined) return; n.classList.remove('invisible'); n.previousElementSibling?.classList.add('invisible') }, true)

// The buttons of a code block. Wrapped lines light the button up; a copy shows a check mark for a moment.
const CHECK = '<path d="M20 6 9 17l-5-5"/>', ticks = new WeakMap()
export const ticked = b => {
  const svg = b.querySelector('svg'), was = ticks.get(b) ?? { mark: svg.innerHTML, name: b.getAttribute('aria-label') }; clearTimeout(was.off); svg.innerHTML = art('check', CHECK); b.setAttribute('aria-label', 'Copied')
  was.off = setTimeout(() => { ticks.delete(b); svg.innerHTML = was.mark; b.setAttribute('aria-label', was.name) }, 1200); ticks.set(b, was)
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-act=wrap-code],[data-act=copy-code],[data-act=media-draw-copy]'), box = b?.closest('.chat-markdown-codeblock'); if (!b) return
  if (b.dataset.act === 'media-draw-copy') return ticked(b)
  if (!box) return
  e.preventDefault(); e.stopPropagation()
  if (b.dataset.act === 'copy-code') { navigator.clipboard.writeText(box.querySelector('pre').textContent.replace(/\n$/, '')).then(() => ticked(b), () => {}); return }
  const on = box.dataset.wrap !== 'true', plain = box.querySelector('[data-act=copy-code]'); b.dataset.lit ??= b.className
  box.dataset.wrap = on; b.className = on ? b.dataset.lit : plain.className; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Disable line wrap' : 'Wrap lines')
}, true)

// Diagrams. The file that draws them is large, so it comes when the first one is on the page.
let pen
const drawn = new WeakMap(), hung = new Set()
const hang = () => {
  for (const e of hung) if (!e.isConnected) { drawn.get(e)?.destroy(); hung.delete(e) }
  if (!pen) return
  const fresh = [...document.querySelectorAll('[data-diagram]')].filter(e => !drawn.has(e)); if (!fresh.length) return
  held(() => { for (const e of fresh) { drawn.set(e, undefined); hung.add(e); drawn.set(e, pen.draw(e, e.dataset.diagram, why => { if ((e.dataset.wrong ?? '') !== why) { e.dataset.wrong = why; queueMicrotask(() => app.event('media-draw-wrong', e.dataset.id, why)) } })) } })
}
new MutationObserver(hang).observe(document.body, { childList: true, subtree: true })
document.addEventListener('click', e => { const b = e.target.closest?.('[data-diagram-open]'), svg = b?.querySelector('svg'); if (!svg) return; e.stopPropagation(); opener = { e: b, lit: b.matches(':focus-visible') }; app.event('media-draw-open', '', pen.picture(svg)) }, true)
let formulas
extra['media-draw'] = v => {
  const [what, again] = cut(v), file = what === 'math' ? './diagram_math.js' : './diagram.js'
  import(file + (again === '0' ? '' : '?' + again)).then(async m => { if (what === 'math') formulas = m.default; else { await m.ready(); pen = m } pen?.ready(formulas); app.event('media-draw-here', what, '1') }).catch(() => app.event('media-draw-here', what))
}

// Cmd (Ctrl elsewhere) on a file goes to the editor. A middle click must not follow the path as an address.
const filed = e => e.target.closest?.('[data-act="media-link"]'), mac = /Mac|iP/.test(navigator.platform)
document.addEventListener('click', e => { const f = filed(e); if (f && (mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey)) { e.preventDefault(); e.stopPropagation(); app.event('media-link-press', f.dataset.id) } }, true)
// A file is named from where the agent worked, so what is done with it has to know which reply names it.
for (const k of ['click', 'contextmenu', 'keydown']) addEventListener(k, e => { if (k === 'keydown' && !/^(Enter|ContextMenu|F10)$/.test(e.key)) return; const a = e.target.closest?.('.chat-markdown-file-link'); if (a) app.event('media-reply', a.closest('[data-r^="text:"]')?.dataset.r.slice(5) ?? '') }, true)
document.addEventListener('auxclick', e => { if (e.button === 1 && filed(e)) e.preventDefault() })

// The large preview: fits the window, grows to eight times around a point.
const box = () => find('[data-media-zoom]')
let zoom = 1, drag, moved = false, pressed = false
// Under 768 px the drawing buttons stand below the picture, in two rows.
const room = () => ({ w: innerWidth * .92 - (innerWidth >= 640 ? 96 : 0), h: Math.max(1, Math.min(innerHeight * .86, innerHeight - 160 - (drawing() && innerWidth < 768 ? 128 : 0))) })
function fit(img) {
  const b = img.closest('[data-media-zoom]'); if (!b) return
  b.addEventListener('wheel', zoomWheel, { passive: false })
  const w = img.naturalWidth || 1, h = img.naturalHeight || 1, r = room(), f = Math.min(b.dataset.mediaZoom === 'vector' ? Infinity : 1, r.w / w, r.h / h) * zoom
  for (const e of [b, img]) { e.style.width = w * f + 'px'; e.style.height = h * f + 'px' }
  b.style.maxHeight = r.h + 'px'; b.style.cursor = zoom > 1 ? drag ? 'grabbing' : 'grab' : 'zoom-in'
  const said = b.parentElement.querySelector('[data-media-said]'); if (said) said.dataset.mediaSaid = `${Math.round(zoom * 100)}% zoom`
}
function grow(to, x, y) {
  const b = box(), img = b?.firstElementChild, next = Math.min(8, Math.max(1, to)); if (!img || next === zoom) return
  const r = b.getBoundingClientRect(), dx = x === undefined ? b.clientWidth / 2 : x - r.left, dy = y === undefined ? b.clientHeight / 2 : y - r.top, ax = (b.scrollLeft + dx) / zoom, ay = (b.scrollTop + dy) / zoom
  zoom = next; fit(img); const n = b.getBoundingClientRect(); b.scrollLeft = ax * zoom - (r.left + dx - n.left); b.scrollTop = ay * zoom - (r.top + dy - n.top)
}
const pan = k => { const b = box(); if (!b || zoom <= 1 || (/Left|Right/.test(k) && b.scrollWidth <= b.offsetWidth)) return false; if (k === 'ArrowLeft') b.scrollLeft -= 40; else if (k === 'ArrowRight') b.scrollLeft += 40; else if (k === 'ArrowUp') b.scrollTop -= 40; else if (k === 'ArrowDown') b.scrollTop += 40; else return false; return true }
const refit = () => { zoom = 1; const i = box()?.firstElementChild; if (i) fit(i) }
addEventListener('resize', refit); extra.refit = refit
let stay
extra.zoomHold = () => { const b = box(); stay = b && zoom > 1 ? { zoom, x: b.scrollLeft, y: b.scrollTop } : undefined }
extra.zoomBack = () => { const s = stay, b = box(), i = b?.firstElementChild; stay = undefined; if (!s || !i) return; zoom = s.zoom; fit(i); b.scrollLeft = s.x; b.scrollTop = s.y }
function zoomWheel(e) { const b = e.target.closest?.('[data-media-zoom]'); if (!b || !e.ctrlKey || !e.deltaY) return; e.preventDefault(); grow(zoom * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? b.clientHeight : 1) * .01), e.clientX, e.clientY) }
document.addEventListener('pointerdown', e => {
  pressed = e.target.matches?.('[data-media-empty]'); const b = e.target.closest?.('[data-media-zoom]'); if (!b) return; moved = false
  if (e.pointerType !== 'mouse' || e.button || zoom <= 1) return
  drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY, l: b.scrollLeft, t: b.scrollTop }; b.setPointerCapture(e.pointerId); b.style.cursor = 'grabbing'
})
document.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) moved = true; drag.b.scrollLeft = drag.l - e.clientX + drag.x; drag.b.scrollTop = drag.t - e.clientY + drag.y })
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, () => { if (drag) { drag.b.style.cursor = zoom > 1 ? 'grab' : 'zoom-in'; drag = undefined } })
document.addEventListener('click', e => { if (e.target.closest?.('[data-media-zoom]')) { if (!drawing() && !moved && e.detail < 2) grow(zoom > 1 ? 1 : 2, e.clientX, e.clientY) } else if (pressed && e.target.matches?.('[data-media-empty]')) app.event('media-close') })
addEventListener('keydown', e => {
  const view = aside('[data-media-view]'); if (!view || e.isComposing) return
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }, plain = !e.ctrlKey && !e.metaKey && !e.altKey
  if (e.key === 'Escape') { stop(); return app.event('layer-close') }
  if (e.key === 'Tab') { stop(); const all = [...view.querySelectorAll('button:not(:disabled),a,input,[data-media-zoom]')], i = all.indexOf(document.activeElement); return all.at((i + (e.shiftKey ? i < 0 ? 0 : -1 : 1)) % all.length)?.focus() }
  if (!plain || e.target.localName === 'video') return
  if (pan(e.key)) return stop()
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { stop(); return app.event(e.key === 'ArrowLeft' ? 'media-before' : 'media-after') }
  if (!e.target.closest?.('[data-media-zoom]')) return e.stopImmediatePropagation()
  const by = { Enter: zoom > 1 ? 1 : 2, ' ': zoom > 1 ? 1 : 2, '+': zoom * 1.5, '=': zoom * 1.5, '-': zoom / 1.5, 0: 1 }[e.key]
  stop(); if (by) grow(by)
}, true)

// What went wrong is one word here; src/chat_media.blood says it.
const painted = (i, w, h) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; if (!w || !h || w * h > 64e6) throw Error('size')
  const pen = c.getContext('2d'); if (!pen) throw Error('canvas'); pen.drawImage(i, 0, 0)
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('png')), 'image/png'))
}
// The video a menu was opened on, and whether its picture can be read.
let film
const still = v => Boolean(v && v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0 && !v.error && (v.crossOrigin !== null || !/^https?:/i.test(v.currentSrc) || new URL(v.currentSrc).origin === location.origin))
document.addEventListener('contextmenu', e => { const b = e.target.closest?.('[data-menu=menu-media]'); if (!b) return; film = b.querySelector('video'); app.event('media-still', '', still(film) ? '1' : '') }, true)
const png = async blob => {
  if (blob.type.split(';')[0] === 'image/png') return blob
  const u = URL.createObjectURL(blob), i = new Image(); i.src = u
  try {
    await i.decode().catch(() => { throw Error('decode') })
    return await painted(i, i.naturalWidth, i.naturalHeight)
  } finally { URL.revokeObjectURL(u) }
}
// The desktop app may not fetch a `data:` address, so it is read here. Escapes in one are bytes, not letters.
const inline = u => {
  try {
    const [, head, body] = /^data:([^,]*),([^#]*)/i.exec(u), raw = /;\s*base64\s*$/i.test(head) ? atob(decodeURIComponent(body)) : body.replace(/[^\0-\x7f]+/g, encodeURIComponent).replace(/%([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    return new Blob([Uint8Array.from(raw, c => c.charCodeAt(0))], { type: head.split(';')[0].trim() || 'text/plain' })
  } catch { throw Error('inline') }
}
// Another site may not let a page read its picture. The desktop app can.
export const read = async u => {
  if (/^data:/i.test(u)) return inline(u)
  const r = await fetch(u).catch(() => null); let b
  if (r?.ok) b = await r.blob()
  else {
    const m = bridge?.readMedia && /^https?:/i.test(u) ? await bridge.readMedia(u).catch(() => null) : null, code = m?.status ?? r?.status
    if (!(m?.status >= 200 && m.status < 300)) throw Error(code === undefined ? bridge ? 'away desktop' : 'away' : `http ${code}`)
    b = new Blob([new Uint8Array(m.data)], { type: m.mimeType })
  }
  if (b.type.split(';')[0] === 'text/html') throw Error('page'); return b
}
// The clipboard is asked for while the press still counts; the picture may come later.
const clipped = make => {
  if (!bridge?.writeClipboardPng && !(navigator.clipboard?.write && window.ClipboardItem)) throw Error('clipboard')
  const b = make(); b.catch(() => { })
  if (bridge?.writeClipboardPng) return b.then(async b => bridge.writeClipboardPng(new Uint8Array(await b.arrayBuffer())))
  // The browser has its own words for a picture that never came, so the reason is taken from the picture.
  return navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).catch(async e => { await b; throw e })
}
const deeds = {
  copy: u => clipped(() => read(u).then(png)),
  // A captured window goes with what a message box reads to make it one again. HTML carries the same where the browser takes no formats of ours.
  snap: async (u, rest) => {
    if (!navigator.clipboard?.write || !window.ClipboardItem) throw Error('clipboard')
    const [text, part] = cut(rest), image = read(u).then(png), as = type => s => new Blob([s], { type }); image.catch(() => { })
    const all = { 'image/png': image, 'text/plain': as('text/plain')(text), 'text/html': as('text/html')(framed(text, part)) }, MIME = 'web application/x-t3-context-fragment+json'
    try { await navigator.clipboard.write([new ClipboardItem({ ...all, [MIME]: as(MIME)(part) })]) } catch { await image; await navigator.clipboard.write([new ClipboardItem(all)]) }
    const b = document.querySelector('[data-act=media-snap]'); if (b) ticked(b)
  },
  frame: () => clipped(() => { if (!still(film)) throw Error('gone'); return painted(film, film.videoWidth, film.videoHeight) }),
  add: async (u, name) => { const b = await read(u), d = new DataTransfer(), to = app.place('draft', 'data-input'); if (!to) throw Error("The chat isn't ready to accept input right now."); d.items.add(new File([b], name, { type: b.type })); to.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })) },
}
let slow
const able = () => { if (!navigator.clipboard?.write || !window.ClipboardItem) app.event('media-no-copy'); if (typeof bridge?.copyFile === 'function') app.event('media-takes') }
setTimeout(able); hello.push(able)
Object.assign(extra, {
  'media-play': id => { const a = [...document.querySelectorAll('audio[data-media]')].find(e => key(e) === id); if (!a) return; if (a.paused) a.play().catch(e => { if (e.name !== 'AbortError') setTimeout(() => tell('media-failed', a)) }); else a.pause() },
  'media-view': v => {
    zoom = 1; stay = undefined
    if (v) requestAnimationFrame(() => find('[data-media-view] [data-act="media-close"]')?.focus({ focusVisible: false }))
    else if (opener?.e.isConnected) { const { e, lit } = opener; opener = undefined; setTimeout(() => e.focus({ preventScroll: true, focusVisible: lit })) }
  },
  'media-page': u => new URL(u, location.href).origin === location.origin ? extra['panel-url']?.(u) : app.event('media-link-beside', u),
  // A copy has a number; a download has none, and only its wait is called off.
  'media-wait': of => { if (of) return void setTimeout(() => app.event('media-slow', of), 300); clearTimeout(slow); slow = setTimeout(() => app.event('media-slow'), 300) },
  'media-take': v => {
    const { of, place, ...file } = JSON.parse(v), said = how => setTimeout(() => app.event('media-took', of, how))
    try { file.url = new URL(file.url, place ? pinned(place).http + '/' : location.href).href } catch { return said('fetch-failed') }
    Promise.resolve().then(() => bridge.copyFile(file)).then(how => said(how || 'clipboard-failed'), e => said(e?.message ?? ''))
  },
  // `what`, the address and the name, each on its own line. "add 3" says which picture it is about.
  'media-deed': v => {
    const [what, rest] = cut(v), [u, name] = cut(rest), said = (ok, why) => setTimeout(() => { if (what === 'file') clearTimeout(slow); ok ? app.event('media-did', what, '1') : app.event('media-undone', what, why) })
    let run; try { run = Promise.resolve((deeds[what.split(' ')[0]] ?? (async (u, name) => save(name, await read(u))))(u, name)) } catch (e) { run = Promise.reject(e) }
    run.then(() => said(true), e => said(false, e?.message ?? ''))
  },
})
