// Find in file for drawn Markdown: reads what is on the page, marks the places and scrolls to one. What counts is decided in src/panel_page_find.blood.
import { extra } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), field = () => find('[data-input=panel-page-find]')
// Blink draws every range again with each change, so a page with more places than this shows only the one the reader is at.
let tools, surface, text = '', got, active, before, at = -1, show = false, frame = 0
const inks = (() => { let both; return () => both ??= CSS.highlights && window.Highlight ? [['t3-file-find', 0], ['t3-file-find-active', 1]].map(([n, p]) => { const h = new Highlight(); h.priority = p; CSS.highlights.set(n, h); return h }) : [new Set(), new Set()] })()
const calm = () => { if (!active) return; for (const r of active.text) inks()[1].delete(r); for (const e of active.math) if (got?.paintedMath.has(e)) e.dataset.fileFindMatch = 'match'; else delete e.dataset.fileFindMatch; active = null }
const drop = () => { calm(); for (const r of got?.painted ?? []) inks()[0].delete(r); for (const e of got?.paintedMath ?? []) delete e.dataset.fileFindMatch; got = null }
const row = () => surface?.querySelector('[data-markdown-find-row]')
// What hides a place is opened first; the page changes with it and comes back here.
const open = range => {
  let did = tools.revealFolded(range, surface)
  for (let e = range.startContainer.parentElement?.closest('details'); e; e = e.parentElement?.closest('details')) if (!e.open && !range.startContainer.parentElement.closest('summary')) { e.open = true; did = true }
  return did
}
const place = () => {
  calm(); if (!got || at < 0 || at >= got.offsets.length) return
  const range = tools.matchRange(got, at); if (!range) return
  active = { range, ...tools.splitMathRange(range) }
  for (const r of active.text) inks()[1].add(r); for (const e of active.math) e.dataset.fileFindMatch = 'active'
  if (show && !open(range)) { show = false; tools.scrollRangeIntoView(range, surface) }
}
const read = () => {
  frame = 0; drop(); const r = row(); if (!r || !text) return
  got = tools.indexRowMatches(r, text)
  for (const one of got.painted) inks()[0].add(one); for (const e of got.paintedMath) e.dataset.fileFindMatch = 'match'
  const n = got.offsets.length; place()
  app.event('panel-page-count', `${n}`, `${n ? tools.firstMatchBelow(r, got, surface.getBoundingClientRect().top) : 0}`)
}
const soon = () => { frame ||= requestAnimationFrame(read) }
const eyes = new MutationObserver(soon)
extra['panel-page-find'] = async v => {
  const on = find('[data-page-find]'); if (v === text && on === surface && (!v || got)) return
  if (v !== text) at = -1
  text = v; surface = on; eyes.disconnect(); if (!v || !on) { cancelAnimationFrame(frame); frame = 0; return drop() }
  tools ??= await import('./panel_find_read.js'); if (text !== v || surface !== on) return
  eyes.observe(on, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open', 'data-wrap', 'data-thread-find-math'] }); soon()
}
extra['panel-page-at'] = v => { const [to, go] = v.split(' ').map(Number); at = to; if (go) show = true; if (tools) place() }
extra['panel-page-focus'] = () => { const on = document.activeElement; if (!on?.closest?.('[data-page-find-bar]')) before = on; requestAnimationFrame(() => { const f = field(); f?.focus({ preventScroll: true }); f?.select() }) }
extra['panel-page-shut'] = () => { text = ''; at = -1; eyes.disconnect(); drop(); const to = before?.isConnected && before !== document.body ? before : find('[data-page-find] [tabindex]'); before = null; to?.focus({ preventScroll: true }) }
addEventListener('keydown', e => {
  const box = e.target.closest?.('[data-page-find-box]'), bar = box && box.querySelector('[data-page-find-bar]'); if (!bar || e.isComposing || e.keyCode === 229) return
  const mac = /Mac|iP/.test(navigator.platform), g = e.key.toLowerCase() === 'g' && !e.altKey && (mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey), enter = e.key === 'Enter' && e.target === field() && !e.metaKey && !e.ctrlKey && !e.altKey
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-page-shut') }
  else if (bar.contains(e.target) && (g || enter)) { e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-page-go', e.shiftKey ? '-1' : '1') }
}, true)
