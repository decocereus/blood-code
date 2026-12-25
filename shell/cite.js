// The caret of a comment box, and the list of people or issues that hangs on it. What is offered is decided in src/work_cite.blood.
import { extra } from './main.js'
const app = window.bloodCode, box = () => { const e = document.activeElement; return e?.matches?.('textarea[data-cite]') ? e : null }
let host, field = null, quiet = false, open = false
const side = r => { const below = innerHeight - r.bottom; return below < 320 && r.top > below ? 'top' : 'bottom' }
const tell = typed => {
  const e = box(); if (!e || quiet) return
  if (e.selectionStart !== e.selectionEnd || e.readOnly) { if (open) app.event('work-cite-off'); return }
  const at = e.selectionStart, before = e.value.slice(Math.max(0, at - 300), at)
  if (!open && !/[@#!][^\s]*$/.test(before)) return
  app.event('work-cite', e.dataset.input, `${side(e.getBoundingClientRect())}|${typed}|${at}|${{ '\n': '\r', '|': '/' }[e.value[at]] ?? e.value[at] ?? ''}\n${before}`)
}
const place = () => {
  const p = host?.firstElementChild, e = field; if (!p || !e?.isConnected) return
  p.style.width = 'max-content'; const r = e.getBoundingClientRect(), up = host.dataset.side === 'top', w = p.offsetWidth
  Object.assign(p.style, { position: 'fixed', left: `${Math.max(5, Math.min(r.left, innerWidth - w - 5))}px`, top: up ? '' : `${r.bottom + 4}px`, bottom: up ? `${innerHeight - r.top + 4}px` : '' })
  p.style.setProperty('--available-height', `${(up ? r.top : innerHeight - r.bottom) - 9}px`); p.style.setProperty('--available-width', `${innerWidth - 10}px`); p.style.setProperty('--transform-origin', up ? '0 100%' : '0 0')
}
Object.assign(extra, {
  citeShow: v => {
    open = !!v; if (!v) { if (host) host.innerHTML = ''; return }
    const [to, input, ...html] = v.split('\n'), fresh = !host?.firstElementChild
    if (!host) { host = document.createElement('div'); host.id = 'work-cites'; host.className = 'contents'; document.body.append(host) }
    field = box() ?? document.querySelector(`textarea[data-input="${CSS.escape(input)}"]`); host.dataset.side = to; host.innerHTML = html.join('\n'); place()
    if (fresh) { const p = host.querySelector('[data-slot=popover-popup]'); p.setAttribute('data-starting-style', ''); requestAnimationFrame(() => requestAnimationFrame(() => p.removeAttribute('data-starting-style'))) }
    host.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' })
  },
  citePut: v => {
    const { input, start, end, put, skip } = JSON.parse(v), e = document.querySelector(`textarea[data-input="${CSS.escape(input)}"]`); if (!e) return
    quiet = true; e.focus({ preventScroll: true }); e.setSelectionRange(start, end); if (!document.execCommand('insertText', false, put)) { e.setRangeText(put, start, end, 'end'); e.dispatchEvent(new Event('input', { bubbles: true })) }
    const at = start + put.length + skip; e.setSelectionRange(at, at); setTimeout(() => { quiet = false; tell(false) })
  },
})
document.addEventListener('input', e => { if (e.target === box()) setTimeout(() => tell(true)) })
document.addEventListener('selectionchange', () => { if (box()) tell(false) })
document.addEventListener('focusin', e => { if (e.target === box()) tell(false) })
document.addEventListener('focusout', e => { if (open && e.target.matches?.('textarea[data-cite]') && e.relatedTarget !== e.target) setTimeout(() => { if (!box() && open) app.event('work-cite-off') }) })
addEventListener('keydown', e => {
  if (!open || e.target !== box() || e.isComposing || e.keyCode === 229) return
  const plain = !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey, some = host.querySelector('[role=option]')
  if (e.key !== 'Escape' && !(plain && some && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab'].includes(e.key))) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('work-cite-key', e.key)
}, true)
// The box keeps its focus and its caret while the list is used.
document.addEventListener('mousedown', e => { if (host?.contains(e.target)) e.preventDefault() })
document.addEventListener('mousemove', e => { const o = open && e.target.closest?.('#work-cites [role=option]'); if (o && o.ariaSelected !== 'true') app.event('work-cite-over', o.dataset.id) })
addEventListener('scroll', place, true); addEventListener('resize', place)
