// Ties T3 Code's editor (comp_pen.js) to the page: it takes the message box over as soon as there is one, asks Blood what chips
// and code look like (src/comp_rich.blood), and is what every other script reads and writes the draft through.
import { mount } from './comp_pen.js'; import { extra, hello, beyond, aside, cut } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), MIME = 'web application/x-t3-context-fragment+json'
let mode = 'rich', offer = { skills: [], models: [] }, turned = '', plain = 0, brought = '', linked = '', copied = '', inks = 0, fresh = 0
const waits = new Map(), layer = () => !!app.place('layer')?.firstElementChild
export const page = {
  ask: raw => app.event('pen-ask', '', raw),
  ink: (lang, code, cb) => { const n = String(++inks); waits.set(n, cb); app.event('pen-ink', `${n} ${lang}`, code) },
  fresh: () => { if (fresh) return; fresh = 1; queueMicrotask(() => { fresh = 0; extra['chips-again']?.() }) },
  layer, sends: e => !e.shiftKey && !e.isComposing && !extra.holds?.(e),
  path: () => !!find('[data-r=layer] [data-fill=path]'),
  bare: () => Date.now() - plain < 1000,
  bring: f => { brought = ''; app.event('pen-bring', '', JSON.stringify(f)); return new Map(brought.split('\n').filter(Boolean).map(l => l.split(' '))) },
  links: text => { linked = text; app.event('pen-links', '', text); return linked },
  records: ids => { copied = ''; app.event('pen-records', '', ids.join('\n')); return copied },
}
/** The editor of the message box, or nothing where there is no box. */
export const pen = () => {
  const e = aside('[data-input=draft]'); if (!e) return; if (e.pen) return e.pen
  // What was typed or put in before the editor was there stays.
  const had = e.innerHTML, on = document.activeElement === e; e.textContent = ''; const p = e.pen = mount(e, page)
  p.offer(offer.skills, offer.models); p.mode(mode); const text = p.known(had).replace(/\n$/, ''); if (turned) p.turn(turned, text); else if (text) p.set(text); if (on) e.focus(); return p
}
extra.pen = pen
Object.assign(extra, {
  'pen-is': v => { const [raw, html] = cut(v); pen()?.drawn(raw, html) },
  'pen-relabel': v => { try { const d = JSON.parse(v); pen()?.relabel(d.old, d.next, d.label, d.html) } catch { } },
  'pen-ink-is': v => { const [n, html] = cut(v), cb = waits.get(n); waits.delete(n); cb?.(html) },
  'pen-records-are': v => { copied = v }, 'pen-brought': v => { brought = v }, 'pen-links-are': v => { linked = v },
  'pen-offer': v => { offer = JSON.parse(v); pen()?.offer(offer.skills, offer.models) },
  'pen-mode': v => { mode = v; pen()?.mode(v) },
  'pen-lang': v => pen()?.language(v),
  // The menu of the app pastes as text without a key.
  'paste-plain': () => { plain = Date.now() },
  'triage-copy': said => { const [to, text] = said.split('\t'), back = on => app.event('comp-triage-copied', to, on); navigator.clipboard.writeText(text).then(() => { back('1'); if (to === 'hero') setTimeout(() => back(''), 1500) }, () => back('')) },
  'skill-where': () => { const p = pen(); if (!p) return app.event('comp-skill-at', '0'); const { start, end } = p.range(); app.event('comp-skill-at', start === end ? '1' : '0', p.said().slice(0, start)) },
  // An answer to a question has the thread's own steps back wait for it.
  'pen-turn': v => { const [key, text] = cut(v); turned = key.includes('|') ? key.split('|')[0] + '\0answer' : key; pen()?.turn(turned, text) },
})
addEventListener('keydown', e => { if (e.shiftKey && (e.metaKey || e.ctrlKey) && !e.altKey && e.code === 'KeyV') plain = Date.now() }, true)
/** True when what is pasted came from a message, with its records. */
export const carries = d => !!d.getData(MIME) || /data-t3-context-fragment=/.test(d.getData('text/html'))
new MutationObserver(l => { if (!beyond(l)) return; const e = aside('[data-input=draft]'); if (e && !e.matches('[data-composer-rich-text][data-testid]')) pen() }).observe(document.getElementById('root'), { childList: true, subtree: true })
const here = () => app.event('pen-here'); hello.push(here); pen(); here()
