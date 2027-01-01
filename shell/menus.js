// What the menus and the composer need from the browser. Decisions are in src/menus*.blood.
import { extra, hello, within, aside } from './main.js'; import { pinned } from './link.js'; import { art, worn } from './icon_art.js'; import './menus_keys.js'; import './recent.js'; import './ref_pick.js'; import './calendar.js'; import './copy.js'; import './menus_drag.js'; import './menus_focus.js'; import './side_frame.js'; import { stow, drop } from './menus_keep.js'; import { held, hold, shrink, take } from './comp_files.js'; import { pen } from './comp_rich.js'
const app = window.bloodCode, find = s => document.querySelector(s), get = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, mac = /mac|iphone|ipad|ipod/i.test(navigator.platform)
let plays = 0
Object.assign(extra, {
  // Plays the motion of the icon in the picker once more, also while it is pointed at. The class goes when it ends, so pointing at it plays it again.
  'icon-play': () => requestAnimationFrame(() => {
    const e = find('[data-icon-preview] .blood-icon'); if (!e || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    e.classList.add('blood-icon-still'); e.classList.remove('blood-icon-go'); e.getBoundingClientRect(); e.classList.remove('blood-icon-still'); e.classList.add('blood-icon-go')
    const n = ++plays; Promise.allSettled(e.getAnimations({ subtree: true }).filter(a => a.animationName).map(a => a.finished)).then(() => { if (n === plays) e.classList.remove('blood-icon-go') })
  }),
  focus: k => { if (k === 'menus-pal') return requestAnimationFrame(() => find('[data-input=menus-pal]')?.focus({ preventScroll: true })); if (k === '@first') return find('[data-r=layer] [role=alertdialog] button, [data-r=layer] [role=dialog] button')?.focus(); const e = find(`[data-input="${k}"]`); if (!e) return; e.focus({ preventScroll: true }); if (k !== 'draft') e.select?.() },
  'form-top': () => requestAnimationFrame(() => find('[data-form-grid]')?.scrollTo(0, 0)),
  reveal: () => requestAnimationFrame(() => { find('[data-r=layer] [data-highlighted]')?.scrollIntoView({ block: 'nearest' }); tip() }),
  press: q => find(q)?.click(),
  // Puts text or a chip where the caret is, in place of the word that asked for it.
  put: v => {
    const { cut, text, chip } = JSON.parse(v), p = pen(); if (!p) return; const t = p.said(), { start, end } = p.range(); if (chip) p.known(chip)
    const from = cut && t.slice(0, start).endsWith(cut) ? start - cut.length : start, put = chip ? text + ' ' : text, to = put.endsWith(' ') && t[end] === ' ' ? end + 1 : end
    p.edit(from, to, put)
  },
  // The same without a word before it: something from elsewhere comes to where the caret was last.
  'put-all': v => { const p = pen(); if (!p) return; draft().focus({ preventScroll: true }); for (const one of JSON.parse(v)) { const { start } = p.range(); if (/\S$/.test(p.said().slice(0, start))) p.edit(start, p.range().end, ' '); extra.put(JSON.stringify(one)) } },
  'pick-files': () => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.onchange = () => hold(i.files); i.click() },
  'drop-files': () => { sent = { text: pen()?.said() ?? '', files: [...held] }; drop([...held.keys()]); held.clear() },
  'keep-file': async k => { const f = await stow(k); if (f) held.set(k, f); app.event('menus-keep-file', k, f ? URL.createObjectURL(f) : '') },
  'caret-end': () => pen()?.end(),
  // Files of a message that came back to the draft are read again, so they can leave with it once more. Each is asked of its own machine, or of none.
  again: async v => { const all = await Promise.all(JSON.parse(v).map(async f => { try { const r = await fetch(new URL(f.url, pinned(f.from).http), { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw 0; const b = new File([await r.blob()], f.name, { type: f.mime }); held.set(f.key, b); stow(f.key, b); return { key: f.key, name: f.name, mime: f.mime, size: b.size, url: f.image ? URL.createObjectURL(b) : '' } } catch { return { key: f.key, name: f.name, lost: true } } })); app.event('menus-held-back', '', JSON.stringify(all)) },
  // The draft with its links drawn as chips.
  'draft-chips': h => { const p = pen(); if (!p) return; const t = p.known(h), had = p.said() === t; if (!had) p.set(t); extra['chips-again'](); p.tell(); if (had) draft().focus({ preventScroll: true }); else p.end() }, // a draft that is there already keeps its caret
  // A message that waits elsewhere now: its files are kept for it.
  unsend: () => { for (const [k, f] of sent?.files ?? []) { held.set(k, f); stow(k, f) } },
  undraft: () => { const p = pen(); if (!sent || !p?.empty()) return; for (const [k, f] of sent.files) { held.set(k, f); stow(k, f) } p.set(sent.text); extra['chips-again'](); p.tell() },
  // The palette's input holds what its view starts with, and the caret goes behind it.
  pal: v => requestAnimationFrame(() => { const e = find('[data-input=menus-pal]'); if (!e) return; if (e.value !== v) e.value = v; e.focus({ preventScroll: true }); e.setSelectionRange(v.length, v.length); extra['pal-top']() }),
  'pal-top': () => { const l = find('[data-command-palette] [data-fade], [data-command-palette] [data-slot=scroll-area-viewport]'); if (l) l.scrollTop = 0 },
  'pal-begin': id => setTimeout(() => app.event('menus-pal-begin', '', id)),
  // Marks every match in the conversation and scrolls to the one that counts.
  hunt: v => { hunted = JSON.parse(v); requestAnimationFrame(() => mark(true)) },
  'hunt-row': id => { const go = n => { const e = find(`[data-r="row:${CSS.escape(id)}"]`); if (e) e.scrollIntoView({ block: 'center' }); else if (n) setTimeout(go, 60, n - 1) }; requestAnimationFrame(() => go(20)) },
  'keep-scopes': v => { localStorage.setItem('blood:scopes', v); sessionStorage.setItem('blood:scopes', v) },
  'keep-folds': v => localStorage.setItem('blood:folds', v),
  'keep-hides': v => localStorage.setItem('blood:hides', v),
  'keep-editor': v => localStorage.setItem('blood:editor', v),
  'keep-marks': v => localStorage.setItem('blood:lucide-marks', v),
  'keep-group-marks': v => localStorage.setItem('blood:group-marks', v),
  'keep-model': v => localStorage.setItem('blood:model', v),
})
// What was picked, pasted or dropped for the next message.
let sent
export { held, shrink, take }
const files = e => e.dataTransfer?.types.includes('Files'), over_ = on => find('[data-chat-composer-surface]')?.classList[on ? 'add' : 'remove']('bg-accent/45', 'ring-1', 'ring-inset', 'ring-primary/70')
// Files over the message box light it up; anywhere else over the conversation a frame says where they go.
const veil = on => { const box = find('[data-chat-canvas]'), had = find('[data-chat-workspace-drop-overlay]'); if (!on) return had?.remove(); if (box && !had) { const e = document.createElement('div'); e.innerHTML = dropVeil(); box.append(e.firstElementChild) } }
const dropVeil = () => '<div class="pointer-events-none absolute inset-2 z-40 flex items-center justify-center rounded-2xl border-2 border-dashed border-primary/60 bg-primary/[0.035]" data-chat-workspace-drop-overlay="true"><div role="status" class="flex items-center gap-2 rounded-full border border-primary/25 bg-background/95 px-4 py-2.5 text-sm font-medium text-foreground shadow-lg"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="' + worn() + 'lucide lucide-paperclip size-4 text-primary" aria-hidden="true">' + art('paperclip', '<path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"></path>') + '</svg>Drop files to attach</div></div>'
const lit = e => { const on = e && e.target.closest?.('[data-chat-composer-surface]'); over_(!!on); veil(!!e && !on && !!e.target.closest?.('[data-chat-canvas]')) }
document.addEventListener('dragover', e => { if (files(e)) { e.preventDefault(); lit(e) } })
document.addEventListener('dragleave', e => { if (!e.relatedTarget) lit() })
// A drag given up with Escape only ends in the window it began in, which another one of the app may not be.
const ends = new BroadcastChannel('blood:drag-end'); ends.onmessage = () => lit()
document.addEventListener('dragend', () => { lit(); ends.postMessage('') }, true)
document.addEventListener('drop', e => { if (files(e)) { e.preventDefault(); lit(); hold(e.dataTransfer.files) } })
const draft = () => aside('[data-input=draft]')
const caret = edited => {
  const p = pen(); if (!p || document.activeElement !== draft()) return; const { start, end } = p.range(); if (start !== end) return
  const t = p.mute() ? '' : p.said(), after = t.slice(start), b = aside('[data-chat-composer-main-surface]').getBoundingClientRect()
  app.event('menus-caret', [edited, after.trim() ? 1 : 0, ...[b.x, b.y, b.width, innerHeight].map(v => Math.round(v * 100)), after.match(/^\S*/)[0]].join(' '), t.slice(0, start))
}
const fill = () => aside('[data-r=layer] [data-fill]')
document.addEventListener('input', e => { if (e.target !== draft()) return; if (held.size) app.event('menus-check'); caret(1) })
// A search for a file can go on with nothing to show; it ends when the caret leaves it.
let lurks = false
extra['fill-lurks'] = v => { lurks = v === 'true' }
document.addEventListener('pen-moved', () => { if (fill() || lurks) caret(0) })
// Tab or → takes the suggested prompt, Escape puts it away.
window.addEventListener('keydown', e => { const to = { Tab: 'menus-tip', ArrowRight: 'menus-tip', Escape: 'menus-tip-off' }[e.key]; if (!to || e.target !== draft() || e.isComposing || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey || !aside('[data-r=hint] [data-act=menus-tip]') || app.place('layer')?.firstElementChild) return; e.preventDefault(); e.stopImmediatePropagation(); app.event(to) }, true)
// A screen reader can have the focus on that button: a letter begins the draft there and then, Space still presses it.
document.addEventListener('keydown', e => { if (e.target.closest?.('[data-act=menus-tip]') && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== ' ' && /^.$/u.test(e.key)) pen()?.end() })
addEventListener('resize', () => { if (fill()) caret(0) })
document.addEventListener('mousedown', e => { if (e.target.closest('[data-fill]')) e.preventDefault() }, true)
// The whole description of the row the highlight is on, when the row cuts it.
const tip = () => {
  const t = find('[data-r=layer] [data-tip]'), d = find('[data-fill] [data-highlighted] [data-slot=tooltip-trigger]'); if (!t) return
  if (!d || d.scrollWidth <= d.clientWidth) { t.style.visibility = 'hidden'; return }
  const r = d.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, under = r.bottom + 4 + h <= innerHeight - 5 || innerHeight - r.bottom > r.top
  t.style.left = Math.max(5, Math.min(innerWidth - w - 5, r.x + (r.width - w) / 2)) + 'px'; t.style.top = (under ? r.bottom + 4 : r.top - 4 - h) + 'px'; t.style.visibility = 'visible'
}
document.addEventListener('scroll', e => { if (e.target.closest?.('[data-fill]')) { const t = find('[data-tip]'); if (t && !e.target.querySelector('[data-highlighted]:hover')) t.style.visibility = 'hidden' } }, true)
// Where an opener is, to a hundredth of a pixel. `in` is a menu opened from inside a layer.
const at = (e, x, y) => { const r = e ? e.getBoundingClientRect() : { x, y, width: 0, height: 0 }; app.event('menus-at', e?.closest('[data-r=layer]') ? 'in' : '', [r.x, r.y, r.width, r.height, innerWidth, innerHeight].map(v => Math.round(v * 100)).join(' ')) }
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && (/^menu/.test(b.dataset.act) || b.hasAttribute('aria-haspopup'))) at(b.closest('[data-anchor]') ?? b) }, true)
let over = '', spot = ''
document.addEventListener('pointermove', e => { spot = e.screenX + ' ' + e.screenY }, { passive: true, capture: true })
// Rows that scroll under a resting pointer do not take the highlight.
document.addEventListener('pointerover', e => { if (e.screenX + ' ' + e.screenY === spot && (find('[data-command-palette]') || fill())) return; const id = e.target.closest?.('[data-hover]')?.dataset.hover ?? ''; if (id !== over) { app.event('menus-hover', over = id); if (fill()) tip() } })
// The model picked last. T3 Code keeps its own; it counts until one is picked here.
const theirs = () => { const s = get('t3code:composer-drafts:v1')?.state; return s?.stickyActiveProvider ? { agent: s.stickyActiveProvider, picks: Object.values(s.stickyModelSelectionByProvider ?? {}), known: Object.entries(s.stickyOptionsByModelByProvider ?? {}).flatMap(([instanceId, m]) => Object.entries(m).map(([model, options]) => ({ instanceId, model, options }))) } : null }
const last = get('blood:model') ?? theirs(); if (last) app.event('menus-last', '', JSON.stringify(last))
let hunted = {}
// What is cut off around a match opens: a long message, a plan, a script or folded details.
const open = (r, b) => { for (let e = r.startContainer.parentElement?.closest('[data-thread-find-fold],details'); e; e = e.parentElement?.closest('[data-thread-find-fold],details')) if (e.localName === 'details') { if (!r.startContainer.parentElement.closest('summary')) e.open = true } else if (b.bottom > e.getBoundingClientRect().bottom) { const [act, id] = e.dataset.threadFindFold.split(' '); queueMicrotask(() => { app.event(act, id); requestAnimationFrame(() => mark(true)) }) } }
const see = (rows, b) => { const h = innerHeight; if (b.top < 80 || b.bottom > h - 220) { let s = rows; while (s && !/auto|scroll/.test(getComputedStyle(s).overflowY)) s = s.parentElement; s?.scrollBy({ top: b.top - h * .4 }) } }
// A page an agent drew holds words that cannot be marked from here: all of it is.
const LIT = ['outline-2', 'outline-(color:--app-theme-search-match-active-background,oklch(0.774202_0.151946_74.331))']
// Lower case that keeps every place: a letter that would grow longer stays as it is.
const low = t => { const l = t.toLowerCase(); return l.length === t.length ? l : Array.from(t, c => { const s = c.toLowerCase(); return s.length === c.length ? s : c }).join('') }
const mark = go => {
  const rows = app.place('rows'); if (!rows || !window.Highlight) return
  const q = low(hunted.query ?? ''), some = new Highlight(), one = new Highlight(); rows.toggleAttribute('data-thread-find-highlights', !!q)
  CSS.highlights.set('t3-thread-find', some); CSS.highlights.set('t3-thread-find-active', one); for (const v of rows.querySelectorAll('[data-thread-find-visual].outline-2')) v.classList.remove(...LIT); if (!q) return
  for (const row of rows.querySelectorAll('[data-r^="row:"]')) {
    let n = 0; const here = row.dataset.r === 'row:' + hunted.row, w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT), nodes = []; let all = ''
    for (let t; t = w.nextNode();) { if (t.parentElement.closest('button,.sr-only,time,svg,[data-thread-find-ignore]')) continue; nodes.push([all.length, t]); all += t.data }
    all = low(all); const at = i => { let k = nodes.length - 1; while (nodes[k][0] > i) k--; return [nodes[k][1], i - nodes[k][0]] }
    for (let i = all.indexOf(q); i >= 0; i = all.indexOf(q, i + q.length), n++) {
      const r = document.createRange(); r.setStart(...at(i)); const [e, o] = at(i + q.length - 1); r.setEnd(e, o + 1)
      if (here && n === hunted.nth) { one.add(r); if (go) { const b = r.getBoundingClientRect(); open(r, b); see(rows, b) } } else some.add(r)
    }
    const page = here && row.querySelector('[data-thread-find-visual]'); if (page) { page.classList.add(...LIT); if (go && n <= hunted.nth) see(rows, page.getBoundingClientRect()) }
  }
}
let marks = 0
new MutationObserver(() => { if (hunted.query) marks ||= requestAnimationFrame(() => { marks = 0; mark(false) }) }).observe(document.getElementById('root'), { childList: true, subtree: true, characterData: true })
window.addEventListener('keydown', e => {
  if (e.target.dataset?.input !== 'menus-hunt' || e.isComposing) return
  if (e.key === 'Enter') { if (e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-hunt-step', e.shiftKey ? '-1' : '1') } else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-hunt-close') }
}, true)
// The field that takes a script's shortcut down. The last script of each project is kept on this device.
let ran = localStorage.getItem('blood:acts') ?? ''; if (ran) app.event('menus-act-last', '', ran)
extra['act-last'] = v => { const id = v.split(' ')[0]; ran = [v, ...ran.split('\n').filter(l => l && !l.startsWith(id + ' '))].join('\n'); localStorage.setItem('blood:acts', ran) }
const pressed = e => {
  const c = e.code, k = /^Key/.test(c) ? c.slice(3).toLowerCase() : /^Digit/.test(c) ? c.slice(5) : e.key === ' ' ? 'space' : e.key === 'Escape' ? 'esc' : e.key.toLowerCase()
  return /^(meta|control|shift|alt|capslock|dead)$/.test(k) ? '' : [(mac ? e.metaKey : e.ctrlKey) && 'mod', (mac ? e.ctrlKey && 'ctrl' : e.metaKey && 'meta'), e.altKey && 'alt', e.shiftKey && 'shift', k].filter(Boolean).join('+')
}
window.addEventListener('keydown', e => {
  if (e.isComposing) return
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }, to = e.target.dataset?.keys, bare = !(e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
  if (to) { if (e.key === 'Tab' || (e.key === 'Escape' && bare)) return; const k = (e.key === 'Backspace' || e.key === 'Delete') && bare ? '' : pressed(e); if (k || bare) stop(); if (k || e.key === 'Backspace' || e.key === 'Delete') app.event(to, '', k); return }
  if (e.target.matches?.('[data-r=layer] textarea') && /^(Enter|Arrow(Up|Down))$/.test(e.key)) return e.stopImmediatePropagation()
}, true)
let copied = false; extra['pal-copied'] = () => { copied = true }
// Whether text in the palette's field is selected decides what its foot says of the copy key.
document.addEventListener('selectionchange', () => { const t = document.activeElement; if (t?.dataset?.input !== 'menus-pal') return; const on = t.selectionStart !== t.selectionEnd; if (on !== !!t.palSelected) { t.palSelected = on; app.event('menus-pal-selected', on ? 'on' : '') } })
// The palette's keys, before anything else sees them.
window.addEventListener('keydown', e => {
  const cmd = e.metaKey || e.ctrlKey, stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
  const box = aside('[data-command-palette]'); if (!box || e.isComposing) return
  if (box.matches('[data-palette-mode=content]') && /^(Enter|Arrow(Up|Down))$/.test(e.key) && (cmd || e.altKey || e.shiftKey)) return e.stopImmediatePropagation()
  // A press that goes on must not take the next step as well.
  if (e.key === 'Enter' && e.repeat) return stop()
  if (e.key === 'Enter') { if (e.target.closest?.('button')) return e.stopImmediatePropagation(); stop(); return app.event('menus-pal-key', cmd ? 'Go' : 'Enter') }
  if (e.key === 'Backspace') { if (e.target.value === '') { stop(); app.event('menus-pal-key', 'Backspace') } return }
  // The copy key takes the thread that is lit, unless text in the field is selected.
  if (!e.repeat && !e.altKey && !e.shiftKey && (mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey) && (e.key.toLowerCase() === 'c' || (e.code === 'KeyC' && /[^\x00-\x7f]/.test(e.key)))) {
    const t = e.target; if (t.dataset?.input !== 'menus-pal' || t.selectionStart !== t.selectionEnd) return
    copied = false; app.event('menus-pal-key', 'Copy'); if (copied) stop(); return
  }
  // With a key held the arrows move in the text, not in the list.
  if (/^Arrow(Up|Down)$/.test(e.key) && (cmd || e.altKey || e.shiftKey)) return e.stopImmediatePropagation()
  if (['Escape', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.key) && !e.shiftKey) { stop(); app.event('menus-pal-key', e.key) }
}, true)
// Escape closes a menu inside a layer before the layer, and typing goes on where it was.
document.addEventListener('keydown', e => {
  const layer = app.place('layer'), box = layer?.querySelector('[role=dialog]:not([inert] *),[role=alertdialog]')
  if (!layer?.firstElementChild) return
  if (fill()) {
    const some = layer.querySelector('[role=option]'), stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
    if (e.isComposing) return e.stopImmediatePropagation()
    if (e.key === 'Escape') { stop(); app.event('menus-fill-stop') } else if (e.key === 'Enter' && !some && extra.holds?.(e)) return; else if (e.key === 'Enter' && !e.shiftKey && (!some || e.metaKey || e.ctrlKey)) { stop(); app.event('send') }
    else if (/^(Arrow(Up|Down)|Enter|Tab)$/.test(e.key) && (e.shiftKey || !some)) e.stopImmediatePropagation()
    return
  }
  if (box && e.target.matches('select') && /^(ArrowUp|ArrowDown|Enter)$/.test(e.key)) return e.stopImmediatePropagation()
  if (box && e.target.matches('[data-input=menus-grp-query]') && e.key === 'Enter') {
    e.stopImmediatePropagation()
    if (!e.isComposing) { e.preventDefault(); box.querySelector('[data-act=menus-grp-check]')?.focus() }
    return
  }
  if (box && (e.key === 'Tab' || (e.key === 'Enter' && e.target.closest('button')))) {
    e.stopImmediatePropagation(); if (e.key === 'Enter') return
    const all = [...box.querySelectorAll('button:not([tabindex="-1"]),input,select,textarea,[role=switch]:not([data-disabled])')].filter(x => !x.disabled), i = all.indexOf(document.activeElement); e.preventDefault(); all[(i + (e.shiftKey ? all.length - 1 : 1)) % all.length]?.focus(); return
  }
  // The press that opened the menu beside a row goes on: it must not take the first line there as well.
  if (e.repeat && (e.key === 'Enter' || e.key === ' ') && layer.querySelector('[data-context-menu]')) { e.preventDefault(); return e.stopImmediatePropagation() }
  if (/^Arrow(Left|Right)$/.test(e.key) && layer.querySelector('[data-context-menu]')) { e.preventDefault(); app.event('layer-key', e.key); return }
  if (e.key !== 'Escape') return
  if (layer.childElementCount > 1 || layer.querySelector('[data-level="1"]')) { e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-back') }
  setTimeout(() => { if (document.activeElement === document.body) app.place('draft', 'data-input')?.focus() })
}, true)
// A lit line that is scrolled out of view goes out, and what is open beside it closes: Enter would do something nobody sees.
document.addEventListener('scroll', e => {
  const m = e.target.closest?.('[data-r=layer] [data-context-menu]'); if (!m) return
  const row = m.querySelector('[data-highlighted]') ?? m.querySelector('[aria-expanded=true]'); if (!row) return
  const a = e.target.getBoundingClientRect(), b = row.getBoundingClientRect(); if (b.bottom > a.top && b.top < a.bottom) return
  over = ''; app.event('menus-unlit')
}, true)
// A menu beside a line closes when the pointer goes off the line and off the menus, also when it leaves the page right at the edge.
let gone = 0
document.addEventListener('pointerout', e => {
  clearTimeout(gone); const row = e.target.closest?.('[data-r=layer] [data-context-menu] [aria-expanded=true]')
  if (row && !e.relatedTarget?.closest?.('[data-context-menu]')) gone = setTimeout(() => { over = ''; app.event('menus-sub-away', row.dataset.hover ?? row.dataset.id) }, 40)
}, true)
document.addEventListener('pointerover', e => { if (e.target.closest?.('[data-context-menu]')) clearTimeout(gone) }, true)
// A right click on a thread's row opens its menu there.
document.addEventListener('contextmenu', e => {
  const row = e.target.closest('[data-act=open][data-id],[data-act=menu-unsent-open]'); if (!row || e.target.matches('input')) return
  e.preventDefault(); app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event(row.dataset.act === 'open' ? 'menu-thread' : 'menu-unsent-menu', row.dataset.id)
})
// A right click on a group's heading, the same.
document.addEventListener('contextmenu', e => {
  const g = e.target.closest('[data-group]'); if (!g || e.target.closest('[data-r=layer]')) return
  e.preventDefault(); app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('menu-group-at', g.dataset.group)
})
// The title above the conversation opens the same menu under itself.
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-act=menu-title]'); if (!b) return
  e.stopImmediatePropagation(); const r = b.getBoundingClientRect(); app.event('at', '', [r.left, r.bottom + 4, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('menu-title')
}, true)
// The title field: Enter and leaving it keep the name, Escape does not.
const titled = e => e.target.dataset?.input === 'menus-title'
document.addEventListener('keydown', e => { if (!titled(e)) return; e.stopImmediatePropagation(); if (e.isComposing || (e.key !== 'Enter' && e.key !== 'Escape')) return; e.preventDefault(); const top = e.target.closest('[data-r=crumb]'), row = e.target.closest('[data-slot=sidebar] [data-act=open][data-id]')?.dataset.id; app.event(e.key === 'Enter' ? 'menus-title-done' : 'menus-title-stop'); setTimeout(() => (top ? find('[data-r=crumb] [data-act=menu-title]') : row && find(`[data-slot=sidebar] [data-act=open][data-id="${CSS.escape(row)}"]`))?.focus({ preventScroll: true }), 30) }, true)
document.addEventListener('focusout', e => { if (titled(e)) setTimeout(() => app.event('menus-title-done')) })
// A tab keeps its own filter across reloads. What all tabs share is only where a new one begins.
const scoped = () => { let v = sessionStorage.getItem('blood:scopes'); if (v === null) sessionStorage.setItem('blood:scopes', v = localStorage.getItem('blood:scopes') ?? '[]'); return v }
// What the reader set on this device.
const kept = (key, name, v = localStorage.getItem(key)) => { if (v) app.event(name, '', v) }, editor = () => { const e = localStorage.getItem('blood:editor'); if (e) app.event('menus-editor-is', e) }
const mine = async () => { const m = await window.desktopBridge?.getClientSettings?.().catch(() => null) ?? get('t3code:client-settings:v1'); if (m) app.event('menus-settings', '', JSON.stringify(m)) }
await mine(); if (scoped() !== '[]') kept('blood:scopes', 'menus-scopes', scoped()); kept('blood:hides', 'menus-hides')
// Said again to a machine that is in use from now on.
hello.push(async () => { kept('blood:acts', 'menus-act-last'); kept('blood:scopes', 'menus-scopes', scoped()); kept('blood:hides', 'menus-hides'); editor(); await mine() })
const dresses = localStorage.getItem('blood:group-marks'); if (dresses) app.event('menus-grp-marks', '', dresses)
// Another window of this device changed them.
addEventListener('storage', e => { if (e.key === 'blood:group-marks') app.event('menus-grp-marks', '', e.newValue ?? '') })
const folds = localStorage.getItem('blood:folds'); if (folds) app.event('menus-folds', '', folds)
editor()
// ⇧click and ⇧Enter in the project filter add to it.
document.addEventListener('click', e => { const row = e.shiftKey && !e.target.closest('button') && e.target.closest('[data-act=menus-scope]'); if (row) { e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-scope-also', row.dataset.id) } }, true)
document.addEventListener('keydown', e => { if (e.shiftKey && e.key === 'Enter' && aside('[data-r=layer] [data-act=menus-scope]')) { e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-scope-also') } }, true)
// A list that scrolls fades at its cut ends and shows a slim bar while it moves, as T3 Code's scroll areas do.
let moving
const area = v => {
  const bar = v.parentElement.querySelector(':scope > [data-slot=scroll-area-scrollbar]'), end = v.scrollHeight - v.clientHeight - v.scrollTop, set = (k, n) => v.style.setProperty(k, n + 'px')
  v.style.overflow = 'scroll'; set('--scroll-area-overflow-y-start', Math.round(v.scrollTop)); set('--scroll-area-overflow-y-end', Math.round(end)); if (!bar) return
  Object.assign(bar.style, { position: 'absolute', top: 0, bottom: 0, insetInlineEnd: 0, touchAction: 'none', display: v.scrollHeight > v.clientHeight ? '' : 'none' })
  const thumb = bar.firstElementChild, room = bar.clientHeight, size = Math.max(16, room * v.clientHeight / v.scrollHeight); if (!thumb) return
  thumb.style.height = size + 'px'; thumb.style.transform = `translate3d(0, ${(room - size) * v.scrollTop / Math.max(1, v.scrollHeight - v.clientHeight)}px, 0)`
}, areas = '[data-r=layer] [data-slot=scroll-area-viewport],[data-slot=sidebar] [data-slot=scroll-area-viewport]'
new MutationObserver(all => { if (within(all, '[data-r=layer]')) document.querySelectorAll(areas).forEach(area) }).observe(document.getElementById('root'), { childList: true, subtree: true })
document.addEventListener('scroll', e => { const v = e.target; if (!v.matches?.(areas)) return; area(v); const bar = v.parentElement.querySelector(':scope > [data-slot=scroll-area-scrollbar]'); bar?.setAttribute('data-scrolling', ''); clearTimeout(moving); moving = setTimeout(() => bar?.removeAttribute('data-scrolling'), 500) }, true)

// A chip in the message box that was clicked stays marked until the caret goes elsewhere.
let ringed; const unring = () => { ringed?.classList.remove('ProseMirror-selectednode'); ringed = null }
document.addEventListener('click', e => { const n = e.target.closest?.('[data-input=draft] [data-raw]'); if (n === ringed) return; unring(); if (n?.closest('.composer-tiptap')) { ringed = n; n.classList.add('ProseMirror-selectednode') } })
document.addEventListener('input', unring); document.addEventListener('keydown', e => { if (e.target.dataset?.input === 'draft') unring() })
