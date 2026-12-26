// The fonts of this computer: asks the browser for their names and measures letters. After T3's appearanceFonts.ts. Which one may be used is decided in src/settings_fonts.blood.
import { extra } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s)
export const SANS = '-apple-system, BlinkMacSystemFont, "Inter Variable", "Segoe UI", system-ui, sans-serif', CODE = '"SF Mono", "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace'
const PLAIN = /^(system-ui|sans-serif|serif|monospace|ui-monospace|-apple-system|BlinkMacSystemFont)$/i
export const css = v => String(v ?? '').split(',').map(n => n.trim()).filter(Boolean).map(n => /^(['"]).*\1$/.test(n) || /^[a-zA-Z][a-zA-Z0-9-]*$/.test(n) ? n : `"${n.replaceAll('"', '')}"`).join(', ')
let pen
const wide = (list, text = 'mmmmmmmmMMWli1O0@# fjord', look = '16px') => { pen ??= document.createElement('canvas').getContext('2d'); if (!pen) return null; pen.font = `${look} ${list}`; return pen.measureText(text).width }
// A canvas answers with the fall-back's width for a font that is not there.
const there = v => { const n = css(v); return !!n && (/^(system-ui|sans-serif|serif|monospace|ui-monospace)$/i.test(n) || ['monospace', 'serif', 'sans-serif'].some(g => wide(`${n}, ${g}`) !== wide(g))) }
const even = v => { const n = css(v); return !n || ['normal 400', 'normal 700', 'italic 400', 'italic 700'].every(l => { const all = [...'iMW0@#. '].map(c => wide(`${n}, monospace`, c, l + ' 32px')); return !(all[0] > 0) || all.some(w => !(w > 0)) || all.every(w => Math.abs(w - all[0]) < .01) }) }
// A font of a style sheet is fetched on first use, and until then it measures like one that is missing.
const fetched = v => document.fonts.load(`16px ${css(v) || 'monospace'}`).catch(() => { })
const span = f => { const e = document.createElement('span'); e.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font-size:100px'; e.style.fontFamily = f; e.textContent = 'RagIl10O@ fjord quiz'; document.body.append(e); const w = e.getBoundingClientRect().width; e.remove(); return w }
const near = (a, b) => Math.abs(a - b) < .01
// The name of what a word like "monospace" stands for here.
const generic = g => {
  if (/^serif$/i.test(g)) return null
  const mono = /monospace/i.test(g), w = span(g)
  for (const f of mono ? ['Menlo', 'Consolas', 'Cascadia Mono', 'DejaVu Sans Mono', 'Ubuntu Mono', 'Liberation Mono', 'Noto Sans Mono', 'Roboto Mono', 'Monaco', 'Courier New'] : ['Segoe UI', 'Roboto', 'Noto Sans', 'Ubuntu', 'Cantarell', 'DejaVu Sans', 'Liberation Sans', 'Helvetica Neue', 'Arial']) if (there(f) && near(w, span(`"${f}"`))) return f
  return /mac|iphone|ipad|ipod/i.test(navigator.platform) ? near(w, span('-apple-system')) || !mono ? 'SF Pro' : 'SF Mono' : null
}
const first = stack => { for (const raw of stack.split(',')) { const f = raw.trim().replace(/^(['"])(.*)\1$/, '$2'), n = PLAIN.test(f) ? generic(f) : there(f) ? f : null; if (n) return n } return '' }
let state = typeof window.queryLocalFonts === 'function' ? 'unknown' : 'unavailable', families = [], asked = false
const say = () => app.event('set-faces', '', JSON.stringify({ state, sans: first(SANS), code: first(CODE), families }))
// The first call asks the person; a refusal can come back as an empty list.
const list = async () => {
  if (state !== 'unknown' || asked) return; asked = true
  try { families = [...new Set((await window.queryLocalFonts()).map(f => f.family))].filter(f => !f.startsWith('.')).sort((a, b) => a.localeCompare(b)) } catch { families = [] }
  asked = false; state = families.length ? 'granted' : 'unavailable'
  const on = document.activeElement?.dataset?.face; say()
  if (on && state === 'granted') setTimeout(() => find(`[data-face-pick="${on}"]`)?.click())
}
// Where the browser already may, no press is needed.
navigator.permissions?.query?.({ name: 'local-fonts' }).then(p => p.state === 'granted' && list(), () => { })
extra['faces'] = () => document.fonts.ready.then(say)
extra['face-even'] = v => { const [family, name] = v.split('\t'); fetched(name).then(() => app.event('set-face-is', family, JSON.stringify({ name, even: even(name) }))) }
// A name is measured once typing rests, or at once with Enter and when the field is left.
let wait = 0, held = null
const done = () => { clearTimeout(wait); wait = 0; const e = held; held = null; if (!e) return; const name = e.value; fetched(name).then(() => app.event('set-face-typed', e.dataset.face, JSON.stringify({ name, there: there(name), even: even(name) }))) }
document.addEventListener('focusin', e => { if (e.target.dataset?.face) list() })
document.addEventListener('focusout', e => { const f = e.target; if (!f.dataset?.face) return; if (held === f) done(); if (f.isConnected && f.value.trim() === f.getAttribute('value')) f.value = f.value.trim() })
document.addEventListener('input', e => { const f = e.target; if (!f.dataset?.face) return; clearTimeout(wait); if (f.hasAttribute('aria-invalid')) app.event('set-face-new', f.dataset.face); held = f; wait = setTimeout(done, 400) })
addEventListener('keydown', e => { const f = e.target; if (!f.dataset?.face || e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter') { e.preventDefault(); done() }
  // Escape takes back what was typed and leaves the window open.
  if (e.key === 'Escape' && f.value !== (f.getAttribute('value') ?? '')) { e.preventDefault(); e.stopImmediatePropagation(); clearTimeout(wait); held = null; app.event('set-face-new', f.dataset.face); f.value = f.getAttribute('value') ?? '' } }, true)
