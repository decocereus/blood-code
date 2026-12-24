// What the review guide of a pull request needs from the browser. Decisions are in src/work_guide.blood.
import { extra, aside } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), tour = () => aside('[data-guide-tour]')
// Notes between lines keep to the part of the code one sees, however long its lines are.
const fit = code => { const n = code.querySelector('[data-gutter],[data-column-number]'); if (!n) return; const all = Math.round(code.clientWidth), own = Math.ceil(n.getBoundingClientRect().width); if (all) for (const [k, v] of [['width', all], ['number-width', own], ['content-width', all - own]]) code.style.setProperty(`--diffs-column-${k}`, `${v}px`) }
const sizes = new ResizeObserver(all => { for (const e of all) if (e.target.isConnected) fit(e.target) }), seen = new WeakSet()
Object.assign(extra, {
  guideDrawn: () => requestAnimationFrame(() => { for (const h of document.querySelectorAll('[data-work-area] diffs-container')) for (const c of h.shadowRoot?.querySelectorAll('[data-code]') ?? []) { if (!seen.has(c)) { seen.add(c); sizes.observe(c) } fit(c) } }),
  // A new stop starts at its top. What had the focus in the old one is gone, so the tour takes it.
  guideTop: () => { const t = tour(), on = document.activeElement; if (!t) return; if (on !== t && t.contains(on) && !on.closest('[data-guide-rail]')) t.focus({ preventScroll: true, focusVisible: false }); requestAnimationFrame(() => t.scrollTo({ top: 0 })) },
  // A guide is written, or it failed. Who looks at its tab knows already.
  guideOver: v => { const n = JSON.parse(v), here = document.visibilityState === 'visible' && document.hasFocus(); if (here && n.shown) return; extra.note(JSON.stringify({ ...n, place: '', in: false })); if (here) app.event('work-guide-told', n.id) },
})
const LAYER = '[role="dialog"],[role="alertdialog"],[aria-modal="true"],[role="menu"],[role="combobox"],[data-slot$="popup"]'
// J and K go through the stops, whatever alphabet the keyboard writes.
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
  const t = tour(); if (!t?.checkVisibility() || find('[data-r=layer] [role=dialog]')) return
  const k = /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : e.key.charCodeAt(0) > 127 ? { KeyJ: 'j', KeyK: 'k' }[e.code] : ''; if (k !== 'j' && k !== 'k') return
  const on = e.composedPath()[0]; if (on.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(on.tagName)) return
  const box = on.closest?.(LAYER); if (box && !box.contains(t)) return
  e.preventDefault(); app.event('work-guide-step', k === 'j' ? '1' : '-1')
})
document.addEventListener('keydown', e => {
  const form = e.target.closest?.('[data-guide-form]'); if (!form) return; if (e.isComposing || e.keyCode === 229) return e.stopImmediatePropagation()
  const id = form.dataset.guideForm
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); app.event('work-guide-note-off', id) } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); e.stopImmediatePropagation(); app.event('work-guide-note-add', id) }
}, true)
