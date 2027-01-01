// What the message box needs from the browser: ⌘ held or not, the stash in localStorage, the arrows at the edge of the draft, long pastes. Decisions are in src/comp*.blood.
import { extra, hello, beyond, aside } from './main.js'; import { held } from './menus.js'; import { stow } from './menus_keep.js'; import { carries, page, pen } from './comp_rich.js'; import { link } from './desktop.js'; import './comp_drop.js'
const app = window.bloodCode, find = s => document.querySelector(s), box = () => aside('[data-input=draft]'), mac = /mac|iphone|ipad|ipod/i.test(navigator.platform), key = mac ? 'metaKey' : 'ctrlKey'
// Send shows what a click would do while ⌘ is held, over it or on the keyboard.
let other = false; const mod = on => { if (on !== other) { other = on; app.event('comp-other', '', on ? '1' : '') } }
for (const n of ['keydown', 'keyup']) addEventListener(n, e => mod(e[key] && !/^(c|v|x|a|z|s)$/i.test(e.key)), true)
addEventListener('blur', () => mod(false)); addEventListener('paste', () => mod(false), true)
document.addEventListener('pointermove', e => { if (e.target.closest?.('[data-r=send]')) mod(e[key]) })
let landed = 0, sent = null
// Where and with what a click was made; nothing for the keyboard, which cannot repeat one.
const press = e => e.detail ? { at: performance.now(), x: e.clientX, y: e.clientY, by: typeof e.pointerType === 'string' ? e.pointerType : null } : null
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-r=send] button'); if (!b) return
  if (Date.now() - landed < 500) { e.preventDefault(); e.stopImmediatePropagation(); return }
  // Stop takes the place of Send, so the second half of a double click would land on it.
  const now = press(e); if (b.dataset.act !== 'stop') sent = now; else if (now && sent && now.at - sent.at < 500 && now.by === sent.by && Math.hypot(now.x - sent.x, now.y - sent.y) <= 10) { e.preventDefault(); e.stopImmediatePropagation(); return }
  if (b.type === 'submit' && e[key]) { e.preventDefault(); e.stopImmediatePropagation(); app.event('menus-other') }
}, true)
// Buttons above and in the message box leave the caret where it is.
document.addEventListener('pointerdown', e => { if (e.target.closest?.('[data-r=send] button, [data-r=stack] button') && document.activeElement === box()) e.preventDefault() })
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-r=send] button, [data-r=stack] button') && document.activeElement === box()) e.preventDefault() })

// The stash. T3 Code writes the same list, so every change starts from what is stored now.
const KEY = 't3code:prompt-stash:v2', MOST = 2_700_000; let memory
const read = () => { try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw).state?.entries ?? [] : memory ?? [] } catch { return memory ?? [] } }
const write = entries => { try { localStorage.setItem(KEY, JSON.stringify({ version: 2, state: { entries } })); memory = undefined; return 'ok' } catch { try { localStorage.length; return 'bad' } catch { memory = entries; return 'memory' } } }
const tell = () => app.event('comp-stash', '', JSON.stringify(read().map(e => ({ ...e, attachments: undefined, shots: (e.attachments ?? []).map(a => a.dataUrl) }))))
const url = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(f) })
const small = async f => { const b = await createImageBitmap(f); try { for (const [edge, q] of [[2000, .85], [1600, .78], [1200, .7]]) { const k = Math.min(1, edge / Math.max(b.width, b.height)), c = new OffscreenCanvas(Math.max(1, b.width * k | 0), Math.max(1, b.height * k | 0)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const w = await c.convertToBlob({ type: 'image/webp', quality: q }); if (w.size * 1.4 < MOST / 2) return w } } finally { b.close() } return null }
const blob = u => { const [head, body] = u.split(','), raw = atob(body), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i); return new Blob([b], { type: /^data:([^;,]+)/.exec(head)?.[1] ?? '' }) }
let took = false, paste = ''
Object.assign(extra, {
  'comp-landed': () => { landed = Date.now(); setTimeout(() => app.event('comp-landed'), 500) },
  // What a machine's notices leave behind in this browser, by name.
  'comp-recall': k => { let v = ''; try { v = localStorage.getItem(k) ?? '' } catch { } setTimeout(() => app.event('comp-recalled', k, v)) },
  'comp-keep': v => { const n = v.indexOf('\n'); try { localStorage.setItem(v.slice(0, n), v.slice(n + 1)) } catch { } },
  'comp-drop': k => { try { localStorage.removeItem(k) } catch { } },
  inline: async k => { const f = held.get(k); app.event('comp-inline', k, f ? await url(f).catch(() => '') : '') },
  'comp-took': () => { took = true },
  'comp-paste-is': v => { paste = v },
  'stash-put': async v => {
    const e = JSON.parse(v), kept = []; let used = 0
    for (const a of e.attachments) {
      try { let f = held.get(a.id); if (!f) throw 0; if (f.size > 400_000) f = await small(f).catch(() => f) ?? f; const dataUrl = await url(f); if (used + dataUrl.length > MOST) { e.droppedImageNames.push(a.name); e.prompt = cut(e.prompt, a.id); continue } used += dataUrl.length; kept.push({ ...a, mimeType: f.type || a.mimeType, sizeBytes: f.size, dataUrl }) } catch { e.unreadableImageNames.push(a.name); e.prompt = cut(e.prompt, a.id) }
    }
    e.attachments = kept; const now = read(); if (now.length >= 100) return app.event('comp-stash-kept', 'full')
    const how = write([e, ...now]); if (how !== 'bad') tell(); app.event('comp-stash-kept', how, [e.droppedImageNames.length && `${e.droppedImageNames.join(', ')} exceeded the stash size limit.`, e.unreadableImageNames.length && `${e.unreadableImageNames.join(', ')} could not be read.`].filter(Boolean).join(' '))
  },
  'stash-take': id => {
    const now = read(), e = now.find(x => x.id === id); if (!e) return tell(); const how = write(now.filter(x => x.id !== id)); tell()
    const attachments = e.attachments.map(a => { const b = blob(a.dataUrl), f = new File([b], a.name, { type: b.type || a.mimeType }); held.set(a.id, f); stow(a.id, f); return { ...a, dataUrl: undefined, sizeBytes: f.size, url: URL.createObjectURL(f) } })
    app.event('comp-stash-came', how, JSON.stringify({ ...e, attachments }))
  },
  'stash-drop': id => { const how = write(read().filter(x => x.id !== id)); tell(); if (how === 'bad') app.event('comp-stash-stuck') },
  'stash-reveal': () => requestAnimationFrame(() => find('[data-stash-entry][data-highlighted]')?.scrollIntoView({ block: 'nearest' })),
})
const cut = (t, id) => t.replace(new RegExp(`!?\\[[^\\]]*\\]\\(t3-context://v1/image/image_${id}\\) ?`, 'g'), '')
addEventListener('storage', e => { if (e.key === KEY || e.key === null) tell() }); hello.push(tell); tell()

// The open stash hears the keys before the message box does.
const drawer = () => aside('[data-composer-stash-drawer]')
addEventListener('keydown', e => {
  if (!/^(Escape|Enter|Backspace|Arrow(Up|Down))$/.test(e.key) || (e.key === 'Enter' && e.shiftKey)) return
  const d = drawer(); if (!d || e.isComposing || !(e.target === document.body || d.contains(e.target) || box()?.contains(e.target) || e.target.closest?.('[data-prompt-stash-badge]') || (e.key === 'Escape' && e.target.closest?.('form')))) return
  const bare = !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey
  if (e.key === 'Escape' || (bare && /^Arrow(Up|Down)$/.test(e.key)) || (bare && e.key === 'Enter' && !e.target.closest?.('button[aria-label]:not([data-stash-restore])')) || (e.key === 'Backspace' && (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat || /^Arrow/.test(e.key)) app.event('comp-stash-press', e.key) }
}, true)
document.addEventListener('pointerdown', e => { if (drawer() && !drawer().contains(e.target) && !e.target.closest('[data-prompt-stash-badge]')) app.event('comp-stash-open') }, true)
document.addEventListener('mousemove', e => { const r = e.target.closest?.('[data-stash-entry]:not([data-highlighted])'); if (r) app.event('comp-stash-hot', r.dataset.stashEntry) })

// ↑ on the first line and ↓ on the last bring back what was sent before.
addEventListener('keydown', e => {
  if (e.target !== box() || e.defaultPrevented || e.isComposing || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey || app.place('layer')?.firstElementChild) return
  if (e.key === 'Escape' && find('[data-act=comp-unhold]')) { e.preventDefault(); e.stopImmediatePropagation(); return app.event('comp-unhold') }
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
  took = false; app.event('comp-past', e.key === 'ArrowUp' ? 'up' : 'down', pen()?.edge(e.key === 'ArrowUp') ? '1' : ''); if (took) { e.preventDefault(); e.stopImmediatePropagation(); setTimeout(() => app.event('comp-past-drawn')) }
})

// A question that only takes its choices, or an answer on its way: the box takes no typing.
extra['comp-still'] = on => { const e = box(); if (!e) return; pen().still(!!on); e.toggleAttribute('aria-disabled', !!on); if (on) e.setAttribute('aria-disabled', 'true'); e.classList.toggle('cursor-not-allowed', !!on); e.classList.toggle('opacity-60', !!on); const add = find('[data-act=menu-attach],[data-act=menus-attach]'); if (add) (add.closest('.me-2') ?? add).hidden = on === '2' }
// The first words of an answer as the reader sees them, for a reply to it.
extra['comp-opening'] = id => { const all = (find(`[data-r="text:${CSS.escape(id)}"]`)?.innerText ?? '').replace(/\s+/g, ' ').trim(), text = all.slice(0, 300).replace(/[\ud800-\udbff]$/, '').trimEnd(); app.event('comp-reply', id, JSON.stringify({ text, start: 0, end: text.length, suffix: all.slice(text.length, text.length + 32).trimEnd() })) }

// A long paste becomes a file unless ⇧ is held.
let rest = null
const KEYS = /(?:^|[\s"'=])(?:sk-|gh[pousr]_|github_pat_|AIza|gsk_|xai-|hf_|pplx-|r8_|[sr]k_(?:live|test)_|npm_|lin_api_|SG\.|xox[bp]-)[\w-]{16}/
extra['comp-keys-rest'] = v => { rest = v }
// The menu of the app pastes without a key.
extra['paste-plain'] = () => { plain = Date.now() }
extra['comp-keys-put'] = v => { pen()?.end(); extra['put-all'](v) }
extra['comp-keys-cut'] = v => { const p = pen(), at = p?.said().indexOf(v) ?? -1; if (at >= 0) p.edit(at, at + v.length, '') }
addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.dataset?.input === 'comp-key-name') { e.preventDefault(); e.stopImmediatePropagation(); app.event('comp-key-rename', e.target.dataset.id) } }, true)
document.addEventListener('paste', e => {
  if (!e.target.closest?.('[data-input=draft]') || e.clipboardData.files.length || carries(e.clipboardData)) return
  const t = e.clipboardData.getData('text/plain'); if (!t) return
  // A line that may be an API key: Blood takes the keys out and says what is left. ⇧ pastes everything as it is.
  if (!page.bare() && KEYS.test(t)) { rest = null; app.event('comp-keys-paste', '', t); if (rest !== null) { e.preventDefault(); e.stopImmediatePropagation(); const { start, end } = pen().range(); if (rest) pen().paste(rest); else if (end > start) pen().edit(start, end, ''); return } }
  const ask = () => { paste = ''; app.event('comp-paste', `${t.length} ${(({ start, end }) => end - start)(pen().range())} ${page.bare() ? 1 : 0}`, String(t.length < 8000 ? t.length : new Blob([t]).size)) }; ask(); if (!paste) return
  e.preventDefault(); e.stopImmediatePropagation(); if (paste === 'no') return
  // While the input method writes a word the file waits, and another long paste may take its name meanwhile.
  const first = paste, go = () => { if (!/^file /.test(paste)) { if (paste === 'no') return; paste = first } const f = new File([t], paste.slice(5), { type: 'text/plain;charset=utf-8' }); return extra.hold([f]).then(() => app.event('comp-pasted', f.name, f.size + (mac ? ' isMac' : ''))) }, waits = pen().composed()
  if (waits) waits.then(() => { ask(); go() }); else go()
}, true)
// Enter in the search for a group's icon leaves the group as it is.
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.input === 'menus-grp-find') { e.preventDefault(); e.stopImmediatePropagation() } }, true)
// Shift adds a model to the chosen ones of a new thread.
document.addEventListener('click', e => { const r = e.shiftKey && e.target.closest?.('[data-model-picker-content] [data-act]'); if (r?.dataset?.act === 'menus-model') { e.preventDefault(); e.stopImmediatePropagation(); app.event('comp-many', r.dataset.id) } }, true)
// Held down, or with a key that changes them, Enter and Escape are not for the model picker's search.
document.addEventListener('keydown', e => { if (/^(Enter|Escape)$/.test(e.key) && e.target.dataset?.input === 'menus-find' && find('[data-model-picker-content]') && (e.repeat || e.altKey || e.ctrlKey || e.metaKey || (e.key === 'Escape' && e.shiftKey))) e.stopImmediatePropagation() }, true)
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey && !e.isComposing && e.target.dataset?.input === 'menus-find' && find('[data-model-picker-content]')) { e.preventDefault(); e.stopImmediatePropagation(); app.event('comp-many-hot') } }, true)

// A notice whose words are cut off gets a button that shows them all. The words are in its `data-say`, see tip.js.
const cuts = () => { const list = document.querySelectorAll('[data-r=stack] [data-cut]'); if (!list.length) return; for (const e of list) { const b = e.nextElementSibling, no = e.scrollWidth <= e.clientWidth || e.clientWidth < 2; if (b?.dataset.act === 'comp-more' && b.hidden !== no) b.hidden = no } }
let due = 0; const soon = () => { due ||= requestAnimationFrame(() => { due = 0; cuts() }) }
new MutationObserver(l => { if (beyond(l)) soon() }).observe(document.getElementById('root'), { childList: true, subtree: true }); addEventListener('resize', soon)
// The address `/new?prompt=…` opens a new thread with these words, as T3 Code's own page does.
if (/\/new\/?$/.test(location.pathname)) {
  const to = 'https://app.t3.codes/new' + location.search; history.replaceState(null, '', location.pathname.replace(/new\/?$/, '') + location.hash)
  let first = setInterval(() => { if (!window.ready) return; clearInterval(first); setTimeout(() => link(to), 400) }, 100)
}
