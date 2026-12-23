// The fields of a card that asks for a secret. What it says is in src/chat_asks.blood.
import { extra } from './main.js'
const kept = new Map(), puts = new Map(), unput = id => { clearTimeout(puts.get(id)); puts.delete(id) }, card = id => document.querySelector(`[data-ask="${CSS.escape(id)}"]`), put = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }
Object.assign(extra, {
  // A password field that leaves the page with text in it can make the browser offer to save a login, so it is emptied while the answer is on its way.
  'ask-quiet': id => { const all = [...card(id)?.querySelectorAll('input') ?? []]; unput(id); kept.set(id, new Map(all.map(e => [e.dataset.input, e.value]))); for (const e of all) e.value = '' },
  'ask-back': id => { const was = kept.get(id); kept.delete(id); card(id)?.querySelectorAll('input').forEach(e => { const v = was?.get(e.dataset.input); if (v && !e.value) e.value = v }) },
  'ask-gone': id => { unput(id); kept.delete(id) },
  // The value goes into the field it was typed in alone, never into the page's HTML nor into another field. The field is drawn after this is told.
  'ask-put': v => {
    const cut = v.indexOf('\n'), at = v.slice(0, cut), id = at.slice(0, at.lastIndexOf('|')); unput(id)
    puts.set(id, setTimeout(() => { puts.delete(id); const e = document.getElementById('ask-' + at); if (e?.dataset.input === 'talk-ask-text:' + at && !e.value) e.value = v.slice(cut + 1) }))
  },
  'ask-unput': unput,
  'ask-fill': v => { const cut = v.indexOf('\n'), e = document.getElementById('ask-' + v.slice(0, cut)); if (e) { put(e, v.slice(cut + 1)); e.focus() } },
})
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-ask-eye],[data-hold-focus]')) e.preventDefault() })
// Showing a value keeps the caret where it was.
document.addEventListener('click', e => {
  const eye = e.target.closest?.('[data-ask-eye]')
  if (eye) { const i = eye.closest('[data-slot=input-group]')?.querySelector('input'); if (i && i === document.activeElement) { const { selectionStart: a, selectionEnd: b } = i; requestAnimationFrame(() => { i.getBoundingClientRect(); i.setSelectionRange(a, b) }) } return }
  // A press anywhere else on the card goes to its first empty field, unless it ended a selection.
  const f = e.target.closest?.('form[data-ask]'); if (!f || e.target.closest('input,button,a') || getSelection()?.isCollapsed === false) return
  const all = [...f.querySelectorAll('input')]; (all.find(i => !i.value.trim()) ?? all[0])?.focus()
}, true)
