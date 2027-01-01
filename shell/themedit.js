// The theme editor's hands: moving and sizing its panel, the colour picker, the CSS field's keys, and finding colours on the page.
// What a change means is decided in src/settings_themedit.blood.
import { extra, aside } from './main.js'; import { base } from './link.js'
import { clearThemeInspectorHighlights as unlight, clearThemeInspectorHover as unhover, showThemeInspectorHover as hover, refreshThemeInspectorSpotlight as follow, highlightThemeRoleUsage as light, inspectThemeRoleAtElement as ask, inspectThemeRoleFromUtilitiesAtElement as glance } from './themeseek.js'
const app = window.bloodCode, find = s => document.querySelector(s), later = (...all) => setTimeout(() => app.event(...all))
const PANEL = '[role=dialog][data-theme-editor-panel]:not([data-slot])', panel = () => room.querySelector(PANEL), picker = () => room.querySelector('[data-theme-picker]'), inside = e => !!e.target.closest?.('[data-theme-editor-panel],[data-theme-picker]')
const between = (n, a, b) => Math.min(Math.max(n, a), b), room = app.place('themer') ?? document.body

// Where the panel stands is kept as the reader left it and fitted to the window each time.
const EDGE = 8, WIDE = 280, TALL = 220; let place = null, size = null
const fit = (x, y, w) => ({ x: between(x, EDGE, Math.max(EDGE, innerWidth - w - EDGE)), y: between(y, EDGE, Math.max(EDGE, innerHeight - 48)) })
const lay = () => {
  const p = panel(); if (!p) return; const s = p.style, small = p.dataset.themeEditorPanel === 'small', w = size && Math.max(WIDE, Math.min(size.w, innerWidth - EDGE * 2)), h = size && Math.max(TALL, Math.min(size.h, innerHeight - EDGE * 2))
  s.width = size ? w + 'px' : ''; s.height = size && !small ? h + 'px' : ''; s.maxHeight = size && !small ? 'calc(100dvh - 1rem)' : ''
  if (place) { const at = fit(place.x, place.y, w ?? place.w); s.left = at.x + 'px'; s.top = at.y + 'px'; s.right = s.bottom = 'auto' } else s.left = s.top = s.right = s.bottom = ''
  hang()
}
// The picker hangs under its colour, or over it when there is more room.
const hang = () => {
  const p = picker(), b = p && find(`[data-act=theme-pick][data-id="${CSS.escape(p.dataset.themePicker)}"]`); if (!b) return
  const r = b.getBoundingClientRect(), q = p.getBoundingClientRect(), under = r.bottom + 10, over = r.top - 10 - q.height
  p.style.left = between(r.right - q.width, 5, innerWidth - q.width - 5) + 'px'; p.style.top = between(under + q.height <= innerHeight - 5 || r.top < innerHeight - r.bottom ? under : over, 5, Math.max(5, innerHeight - q.height - 5)) + 'px'; p.style.visibility = ''
}
let open = null, from = null, opener = null, stood = false
// What had the focus before the editor stood there gets it back, unless something else took it.
document.addEventListener('focusin', e => { if (!panel() && e.target !== document.body) opener = e.target })
new MutationObserver(all => {
  lay()
  if (stood !== !!panel()) { stood = !stood; if (!stood && opener?.isConnected && (document.activeElement === document.body || !document.activeElement)) opener.focus({ preventScroll: true }) }
  // A colour changed elsewhere shows in its field, unless the reader is typing there.
  for (const f of room.querySelectorAll('[data-theme-field]')) if (f !== document.activeElement && f.value !== f.defaultValue) f.value = f.defaultValue
  for (const f of room.querySelectorAll('[data-tone-key][type=range]')) if (f.value !== f.defaultValue) f.value = f.defaultValue
  const p = picker(); if (p?.dataset.themePicker !== open) {
    open = p?.dataset.themePicker
    if (p) { from = find(`[data-act=theme-pick][data-id="${CSS.escape(open)}"]`); p.querySelector('[data-tone-key]')?.focus({ preventScroll: true }) }
    else if (from) { if (from.isConnected && (document.activeElement === document.body || !document.activeElement)) from.focus({ preventScroll: true }); from = null }
  }
}).observe(room, { childList: true, subtree: true, attributes: true, attributeFilter: ['value', 'data-theme-editor-panel', 'data-theme-picker'] })
addEventListener('resize', lay); document.addEventListener('scroll', e => { if (picker() && panel()?.contains(e.target)) hang() }, true)

const follow_ = (e, box, move) => {
  const stop = new AbortController(), on = (n, f) => box.addEventListener(n, f, { signal: stop.signal }), end = () => stop.abort()
  box.setPointerCapture(e.pointerId); on('pointermove', move); on('pointerup', end); on('pointercancel', end)
}
const share = n => Math.round(between(n, 0, 1) * 10000)
addEventListener('pointerdown', e => {
  if (seeking) return
  const p = panel(); if (!p) return; const t = e.target
  if (picker() && !t.closest?.('[data-theme-picker]') && t.closest?.('[data-act=theme-pick]')?.dataset.id !== open) { from = null; app.event('theme-pick-off') }
  const touch = t.closest?.('[data-theme-touch]'); if (touch) app.event('theme-touch', touch.dataset.themeTouch)
  if (e.button) return
  const pad = t.closest?.('[data-tone-drag]')
  if (pad) {
    e.preventDefault(); const thumb = pad.querySelector('[data-tone-thumb]'), b = thumb.getBoundingClientRect(), held = t === thumb, x = held ? e.clientX - b.left : b.width / 2, y = held ? e.clientY - b.top : b.height / 2
    const move = m => { const r = pad.getBoundingClientRect(); app.event('theme-tone', pad.dataset.toneDrag, `${share((m.clientX - r.left - x) / (r.width - b.width))} ${share((m.clientY - r.top - y) / (r.height - b.height))}`) }
    ;(pad.querySelector('[data-tone-key]') ?? pad).focus({ preventScroll: true }); follow_(e, pad, move); if (!held) move(e); return
  }
  const bar = t.closest?.('[data-theme-move]'), r = p.getBoundingClientRect()
  if (bar && !t.closest('button,input,a')) { const dx = e.clientX - r.x, dy = e.clientY - r.y; follow_(e, bar, m => { place = { ...fit(m.clientX - dx, m.clientY - dy, r.width), w: r.width }; lay() }) }
  const grip = t.closest?.('[data-theme-size]')
  if (grip) { e.preventDefault(); place = { ...fit(r.x, r.y, r.width), w: r.width }; follow_(e, grip, m => { size = { w: between(r.width + m.clientX - e.clientX, WIDE, Math.max(WIDE, innerWidth - EDGE - r.x)), h: between(r.height + m.clientY - e.clientY, TALL, Math.max(TALL, innerHeight - EDGE - r.y)) }; lay() }) }
}, true)

// Fields
const field = e => e.target.dataset?.themeField
document.addEventListener('input', e => { const k = field(e); if (k) { app.event('theme-typed', k, e.target.value); if (k === 'css') caret(e.target) } })
document.addEventListener('focusin', e => { const t = e.target.closest?.('[data-theme-touch]'); if (t && t.matches(':focus-visible,input')) app.event('theme-touch', t.dataset.themeTouch); if (field(e) === 'css') app.event('theme-css-keys', 'on') })
document.addEventListener('focusout', e => { const k = field(e), t = e.target; if (!k) return; app.event('theme-left', k); setTimeout(() => { if (t.isConnected && t !== document.activeElement && t.value !== t.defaultValue) t.value = t.defaultValue }) })
document.addEventListener('keydown', e => { const t = e.target; if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229 || field(e) !== 'hex') return; app.event('theme-enter', 'hex'); setTimeout(() => { if (t.isConnected) t.value = t.defaultValue }) })
const caret = t => { const n = t.selectionDirection === 'backward' ? t.selectionStart : t.selectionEnd, rows = t.value.slice(0, n).split('\n'); app.event('theme-css-at', String(rows.length), String(rows.at(-1).length + 1)) }
document.addEventListener('selectionchange', () => { const t = document.activeElement; if (t?.dataset?.themeField === 'css') caret(t) })
// Inserted as if typed, so it can be undone.
const put = (t, text) => { if (!document.execCommand('insertText', false, text)) { t.setRangeText(text, t.selectionStart, t.selectionEnd, 'end'); app.event('theme-typed', 'css', t.value) } }
const code = (e, t, stays) => {
  const a = t.selectionStart, b = t.selectionEnd
  if (e.key === 'Tab') {
    stays(); const line = a === 0 ? 0 : t.value.lastIndexOf('\n', a - 1) + 1
    if (a === b && !e.shiftKey) put(t, '  ')
    else if (a === b) { const n = t.value.slice(line).match(/^(?: {1,2}|\t)/)?.[0].length ?? 0; if (!n) return; t.setSelectionRange(line, line + n); put(t, ''); t.setSelectionRange(Math.max(line, a - n), Math.max(line, b - n)) }
    else { const end = t.value[b - 1] === '\n' ? b - 1 : b, next = t.value.slice(line, end).split('\n').map(l => e.shiftKey ? l.replace(/^(?: {1,2}|\t)/, '') : '  ' + l).join('\n'); t.setSelectionRange(line, end); put(t, next); t.setSelectionRange(line, line + next.length) }
    caret(t)
  } else if (e.key === 'Enter' && a === b) { stays(); const row = t.value.slice(0, a).split('\n').at(-1); put(t, '\n' + row.match(/^[\t ]*/)[0] + (row.trimEnd().endsWith('{') ? '  ' : '')) }
}
addEventListener('keydown', e => {
  if (seeking || !inside(e) || !panel() || e.isComposing || e.keyCode === 229) return
  const t = e.target, stays = () => { e.preventDefault(); e.stopImmediatePropagation() }, plain = !e.ctrlKey && !e.metaKey && !e.altKey, tone = t.dataset?.toneKey
  if (tone && plain && /^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(e.key)) { stays(); return app.event('theme-tone-key', tone, (e.shiftKey ? 'Shift ' : '') + e.key) }
  if (e.key === 'Escape') {
    if (field(e) === 'css' && plain && (keys() || e.repeat)) { stays(); return app.event('theme-css-keys', 'off') }
    if (picker()) { stays(); return app.event('theme-pick-off', 'back') }
    if (field(e) === 'find' && t.value && plain && !e.shiftKey) { stays(); t.value = ''; return app.event('theme-typed', 'find', '') }
    stays(); if (!e.repeat) app.event('theme-close'); return
  }
  if (field(e) === 'css' && plain && (e.key === 'Enter' || (e.key === 'Tab' && keys()))) return code(e, t, stays)
  if (e.key === 'Tab' && picker()?.contains(t)) { const all = [...picker().querySelectorAll('input,[tabindex="0"]')], i = all.indexOf(t) + (e.shiftKey ? -1 : 1); if (i < 0 || i >= all.length) { stays(); all.at(i < 0 ? -1 : 0).focus() } else e.stopImmediatePropagation(); return }
  if (['Tab', 'Enter', ' '].includes(e.key) || t.dataset?.themeField) { if (t.getAttribute('role') === 'switch' && (e.key === 'Enter' || e.key === ' ')) { stays(); return t.click() } e.stopPropagation() }
}, true)
const keys = () => find('#theme-css-help')?.textContent.startsWith('Tab indents')

// Finding colours. With roles: marks what wears them. With "?": the next press on the page says which colour is there.
let watch = null, seeking = null
const mark = roles => {
  const stop = new AbortController(), REST = 500; let frame = 0, wait = 0, last = 0, move = 0
  const run = () => { frame = wait = 0; last = performance.now(); later('theme-uses', String(light(roles))) }
  const again = () => { if (frame || wait) return; const n = REST - (performance.now() - last); if (n > 0) wait = setTimeout(run, n); else frame = requestAnimationFrame(run) }
  const seen = new MutationObserver(all => { if (!all.every(m => m.target.closest?.('#theme-inspector-spotlight,[data-theme-editor-panel],[data-r=themer]'))) again() }); seen.observe(document.body, { childList: true, subtree: true })
  const shift = () => { move ||= requestAnimationFrame(() => { move = 0; follow() }) }
  addEventListener('resize', shift, { signal: stop.signal }); addEventListener('scroll', shift, { capture: true, signal: stop.signal })
  requestAnimationFrame(run)
  return () => { stop.abort(); seen.disconnect(); cancelAnimationFrame(frame); clearTimeout(wait); cancelAnimationFrame(move); unlight() }
}
const seek = names => {
  const stop = new AbortController(), o = { capture: true, signal: stop.signal }; let at = null, hit = null, timer = 0, done = false
  const clear = () => { clearTimeout(timer); at = hit = null; unhover() }, show = i => { hit = i; hover(i, names[i.role] ?? i.role) }
  document.addEventListener('pointerover', e => {
    const t = e.target; if (!(t instanceof Element) || inside(e)) return clear()
    clearTimeout(timer); at = t; hit = null; const quick = glance(t); if (quick) return show(quick)
    unhover(); timer = setTimeout(() => { if (at !== t || !t.isConnected) return; const i = ask(t); if (i) show(i) }, 140)
  }, o)
  document.addEventListener('pointerout', e => { if (e.relatedTarget === null) clear() }, o)
  addEventListener('pointerdown', e => {
    if (!(e.target instanceof Element) || inside(e)) return; e.preventDefault(); e.stopImmediatePropagation(); clearTimeout(timer)
    const i = at === e.target && hit ? hit : ask(e.target); if (!i) return; clear(); document.activeElement?.blur?.(); done = i.role
  }, o)
  addEventListener('click', e => { if (!(e.target instanceof Element) || inside(e)) return; e.preventDefault(); e.stopImmediatePropagation(); if (done) app.event('theme-found', done); done = false }, o)
  addEventListener('keydown', e => { if (e.key !== 'Escape' || e.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopImmediatePropagation(); clear(); app.event('theme-inspect') }, o)
  addEventListener('scroll', clear, o); addEventListener('resize', () => { if (hit) hover(hit, names[hit.role] ?? hit.role) }, o)
  return () => { clear(); stop.abort() }
}
let was = ''
Object.assign(extra, {
  'theme-seek': v => { if (v === was) return; was = v; watch?.(); watch = null; seeking = null; if (v.startsWith('?')) { try { watch = seeking = seek(JSON.parse(v.slice(1))) } catch {} } else if (v) watch = mark(v.split(' ')) },
  'theme-css-clear': () => setTimeout(() => { const t = find(`${PANEL} [data-theme-field="css"]`); if (!t) return; t.focus({ preventScroll: true }); t.select(); put(t, ''); caret(t) }),
  'theme-focus': k => setTimeout(() => find(`${PANEL} [data-theme-field="${k}"]`)?.focus()),
  'theme-reveal': role => requestAnimationFrame(() => find(`${PANEL} [data-theme-color-role="${CSS.escape(role)}"]`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' })),
})

// The picture a published theme brings, as T3 gives it to theme CSS. It is copied, so its address may run out.
let art = null, art_ = null, asked = ''
// One that could not be had is tried again when the network is back.
addEventListener('online', () => { if (asked && !art_) extra['theme-art'](asked) })
extra['theme-art'] = path => {
  asked = path
  art?.abort(); art = null; document.documentElement.style.removeProperty('--theme-background-image'); if (art_) URL.revokeObjectURL(art_); art_ = null; if (!path) return
  const mine = art = new AbortController(), signal = mine.signal, waits = [1000, 2000, 4000, 8000]
  const load = async () => { try { const r = await fetch(new URL(path, base() || location.href), { signal }), b = r.ok && await r.blob(); if (!b || !b.type.startsWith('image/')) throw 0; if (signal.aborted) return; art_ = URL.createObjectURL(b); document.documentElement.style.setProperty('--theme-background-image', `url("${art_}")`) } catch { const n = waits.shift(); if (n && !signal.aborted) setTimeout(load, n) } }
  load()
}

// The library: resting on one side of a collection spreads its themes.
let fan = ''; const spread = id => { if (id !== fan) { fan = id; app.event('set-theme-fan', id) } }
document.addEventListener('mouseover', e => { const b = e.target.closest?.('[data-fan]'); if (b) spread(b.dataset.fan); else if (fan && !e.target.closest?.('[data-fans]')) spread('') })
document.addEventListener('focusin', e => { const b = e.target.closest?.('[data-fan]'); if (b) spread(b.dataset.fan) })
document.addEventListener('focusout', e => { if (fan && e.target.closest?.('[data-fans]') && !e.relatedTarget?.closest?.('[data-fans]')) spread('') })
addEventListener('keydown', e => { const g = e.key === 'Escape' && fan && e.target.closest?.('[data-fans]'); if (!g) return; e.preventDefault(); e.stopImmediatePropagation(); const b = g.querySelector(`[data-radial-trigger="${fan.split('\t')[1]}"]`); if (e.target !== b) b?.focus(); spread('') }, true)
document.addEventListener('change', e => { const id = e.target.dataset?.themeOff; if (id) app.event('set-theme-off', id) })
