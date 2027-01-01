// Keys that work everywhere. Which key does what is in src/menus_keys.blood; this says what was pressed and where the caret is, does the few things only a page can do, and keeps the way back.
import { extra, aside, hello } from './main.js'; import { hash } from './address.js'; import { place } from './link.js'
const app = window.bloodCode, find = s => document.querySelector(s), mac = /mac|iphone|ipad|ipod/i.test(navigator.platform)
const SIGNS = { Backquote: '`', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Comma: ',', Equal: '=', Minus: '-', Period: '.', Quote: "'", Semicolon: ';', Slash: '/' }, WRITES = 'input,textarea,select,[contenteditable=""],[contenteditable=true],[contenteditable=plaintext-only],[role=textbox]'
let table = new Set(), did = '', claims = false, ends = 0
const ASKS = '[data-slot=dialog-popup],[data-slot=alert-dialog-popup],[data-slot=sheet-popup]'
const seen = new WeakSet(), deep = () => { let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; return e }
// Every way the table may write this key: the letter or sign that is typed, the bracket under a brace, then the key's place on the board.
const spelled = e => {
  const mods = [e.metaKey && 'meta', e.ctrlKey && 'ctrl', e.altKey && 'alt', e.shiftKey && 'shift'].filter(Boolean), k = e.key.toLowerCase(), all = []
  if (/^(meta|control|shift|alt|capslock|fn)$/.test(k)) return all
  if (k !== 'dead' && k !== 'unidentified') all.push(k === 'escape' ? 'esc' : k === ' ' ? 'space' : k)
  if (e.shiftKey && !e.altKey && '{}'.includes(e.key)) all.push(e.key === '{' ? '[' : ']')
  const letter = /^Key(.)$/.exec(e.code)?.[1].toLowerCase(), number = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1]
  if (letter && !/^[a-z]$/.test(k) && (e.altKey || /[^\x00-\x7f]/.test(k))) all.push(letter); if (SIGNS[e.code]) all.push(SIGNS[e.code]); if (number) all.push(number)
  return [...new Set(all)].map(x => [...mods, x].join('+')).filter(x => table.has(x))
}
const first = () => { const p = extra.pen?.(), r = p?.range(); return !!r && !r.start && !r.end }
const here = e => { const on = deep(), box = on?.dataset?.input === 'draft'; return [e.repeat && 'again', mac && 'isMac', aside(ASKS) && 'modalOpen', window.desktopBridge ? 'isDesktop' : 'isWeb', on?.closest('[data-term]') && 'terminalFocus', (on?.localName === 'webview' || on?.closest('[data-preview-panel-mode]') && !on.closest('x-chat,[data-term]')) && 'previewFocus', (on?.getRootNode().host ?? on)?.closest('[aria-label="File explorer"]') && 'treeFocus', (on?.closest(WRITES) || on?.getRootNode().host?.closest(WRITES)) && 'editableFocus', box && 'composerFocus', claims && 'undoMine', box && first() && 'caretFirst'].filter(Boolean).join(' ') }
/// True when the key was one of the table's and did something. Asked twice about the same press, it answers for the first time only.
export const take = e => {
  if (seen.has(e) || e.isComposing || e.keyCode === 229) return false
  const keys = spelled(e); if (!keys.length) return false; seen.add(e); did = ''
  if (e.target.closest?.('[role=alertdialog]')) { if (!/^(Enter| |Escape|Tab)$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation() } return false }
  app.event('menus-press', here(e), keys.join('\n')); if (!(did === 'thread.undo')) claims = false; if (!did) return false
  e.preventDefault(); e.stopImmediatePropagation(); return true
}
// The word that something can be taken back stays five seconds. ⌘Z is its own until another key or an edit.
const undo = v => { if (!v) { clearTimeout(ends); claims = false; setTimeout(() => app.event('menus-undo-gone'), 250); return } if (v === 'new') { claims = true; clearTimeout(ends); ends = setTimeout(() => { app.event('menus-undo-over'); undo('') }, 5000) } }
window.addEventListener('beforeinput', () => { claims = false }, true)
const own = e => e.target.closest?.('[data-set-record],[data-keys]') || aside('[data-set-record]')
// An editor keeps the keys of its own search; everything else in the table comes before what has the focus.
const editor = e => /^panel-(pen|find|file)/.test(e.composedPath()[0]?.dataset?.input ?? '') && !e.shiftKey && e.code === 'KeyF'
// ⌘G steps through what was found, in the bar the reader is in or else in the thread's, and ⇧⌘G goes back. A shortcut on the same key waits meanwhile.
window.addEventListener('keydown', e => {
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter' && e.target.dataset?.input === 'panel-look-find' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); return app.event('panel-look-next', e.shiftKey ? '-1' : '1') }
  if (e.altKey || e.metaKey !== mac || e.ctrlKey === mac || !(e.key.toLowerCase() === 'g' || (e.code === 'KeyG' && /[^\x00-\x7f]/.test(e.key)))) return
  const by = e.shiftKey ? '-1' : '1', own = e.target.closest?.('[data-web-find],[data-term-bar],[data-pdf-find],[data-thread-find-bar]'), t = deep()
  const bar = own ?? (!app.place('layer')?.firstElementChild && !t?.closest('[data-term],[data-preview-panel-mode],[data-set-pane]') && (t?.dataset.input === 'draft' || !t?.closest(WRITES)) ? find('[data-thread-find-bar]') : null)
  if (!bar) return
  e.preventDefault(); e.stopImmediatePropagation()
  if (bar.matches('[data-web-find]')) app.event(e.shiftKey ? 'web-find-last' : 'web-find-next')
  else if (bar.matches('[data-term-bar]')) app.event(e.shiftKey ? 'panel-term-back' : 'panel-term-ahead', bar.dataset.termBar)
  else app.event(bar.matches('[data-pdf-find]') ? 'panel-look-next' : 'menus-hunt-step', by)
}, true)
// An input method puts its open word in after this press, so going to another thread now would take the word along.
window.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (extra.recentKey?.(e, here, spelled)) return; if (e.key !== 'Escape' && !own(e) && !editor(e)) take(e) }, true)
// Escape closes what is open first.
window.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !own(e) && !app.place('layer')?.firstElementChild && !find('[role=dialog]:not([data-set-pane]),[role=alertdialog],[role=menu],[role=listbox]')) { if (find('[data-picked]')) { e.preventDefault(); app.event('menus-pick-off') } else take(e) } })

// The parts of the window F6 goes round, each with the control that had the focus there last.
const kept = new Map(), shown = e => e.isConnected && !e.closest('[hidden],[inert],[aria-hidden=true],[data-slot=sidebar][data-state=collapsed]') && e.checkVisibility({ visibilityProperty: true }) && [...e.getClientRects()].some(r => r.width > 0 && r.height > 0), around = e => { const a = e?.closest?.('[data-workspace-area]'); return a ?? (e?.getRootNode?.().host ? around(e.getRootNode().host) : null) }
let was = ''
document.addEventListener('focusin', e => { const a = around(e.target); if (a) { was = a.dataset.workspaceArea; kept.set(was, e.composedPath()[0]) } })
const step = by => {
  if ([...document.querySelectorAll('[role=dialog],[role=alertdialog],[aria-modal=true]')].some(d => (d.matches('[aria-modal=true]') || d.contains(document.activeElement)) && !d.closest('[data-app-modal]') && !d.querySelector('[data-workspace-area]') && shown(d))) return
  const place = a => { const out = a.parentElement?.closest('[data-workspace-area]'); return out ? place(out) : +(a.dataset.workspaceOrder ?? 1) }, all = [...document.querySelectorAll('[data-workspace-area]')].filter(shown).sort((a, b) => place(a) - place(b) || a.dataset.workspaceOrder - b.dataset.workspaceOrder); if (!all.length) return
  const on = around(document.activeElement); let i = on ? all.indexOf(on) : all.findIndex(a => a.dataset.workspaceArea === was); i = i < 0 ? by > 0 ? 0 : all.length - 1 : (i + by + all.length) % all.length
  const area = all[i], name = area.dataset.workspaceArea, mine = e => around(e) === area && shown(e) && !e.matches(':disabled'), some = q => [...area.querySelectorAll(q)].find(mine)
  if (!area.hasAttribute('tabindex')) area.tabIndex = -1
  for (const e of [name !== 'conversation' && kept.get(name), some('[data-workspace-focus-default],[aria-current=page],[data-term] textarea,[contenteditable=true]'), name !== 'conversation' && some('button:not(:disabled):not([tabindex="-1"]),a[href],input,textarea,select,[tabindex="0"]'), area]) if (e && mine(e) || e === area) { e.focus({ preventScroll: true }); if (deep() === e) { e.scrollIntoView({ block: 'nearest' }); return } }
}

// Back and Forward go by the app's own pages, as `history` also counts those a page shown inside of it went through. Quick presses count from where the last one leads.
let aim
const hop = to => { const n = window.navigation, by = to - (n.currentEntry?.index ?? NaN), e = n.entries()[to]; return by === -1 ? n.canGoBack && n.back() : by === 1 ? n.canGoForward && n.forward() : e && n.traverseTo(e.key) }
const follow = (a, move) => {
  a.left++; const done = at => { a.left--; if (aim !== a || a.left) return; const more = at && at === window.navigation.currentEntry && at.index !== a.to && hop(a.to); if (more) follow(a, more); else aim = undefined }
  move.committed.then(done, () => done()); move.finished.catch(() => { })
}
const travel = by => {
  const from = aim?.to ?? window.navigation?.currentEntry?.index, move = from !== undefined && hop(from + by)
  // A browser can still leave the app's first page; the desktop app has nothing before it.
  if (!move) { if (!window.desktopBridge) by < 0 ? history.back() : history.forward(); return }
  aim ??= { to: from, left: 0 }; aim.to = from + by; addEventListener('pageshow', () => { aim = undefined }, { once: true }); follow(aim, move)
}
// The desktop app has buttons for both, which are off when there is nowhere to go.
if (window.desktopBridge && window.navigation) { const ways = () => app.event('menus-ways', '', `${navigation.canGoBack} ${navigation.canGoForward}`); navigation.addEventListener('currententrychange', ways); ways(); hello.push(ways) }

// Back and forward go through the threads and pages that were open; the address keeps one for each.
let walks = false, fresh = true
for (const k of ['here', 'page']) { const put = extra[k]; extra[k] = v => { const from = location.href, bare = !hash(), was = history.state; put(v); const to = location.href, now = history.state; if (to === from || walks) return; if (bare || fresh) { fresh = false; return } history.replaceState(was, '', from); history.pushState(now, '', to) } }
setTimeout(() => { fresh = false }, 1500)
addEventListener('popstate', () => {
  const { machine, thread, far } = place(), page = hash().split('?').slice(1).join('?'); walks = true
  try { if (app.place('layer')?.firstElementChild) app.event('layer-close'); if (far) app.event('lk-open', far); app.event('menus-walk', far ? '-' : thread && `${encodeURIComponent(machine)}/${encodeURIComponent(thread)}`, page) } finally { walks = false }
})
Object.assign(extra, {
  undo, spelled,
  'key-table': v => { table = new Set(v.split('\n').filter(Boolean)) },
  'key-did': c => { did = c },
  'key-do': what => queueMicrotask(() => { if (what === 'sidebar') extra.sidebar?.(); else travel(what === 'back' ? -1 : 1) }),
  'key-press': q => queueMicrotask(() => { for (const one of q.split(', ')) { const b = [...document.querySelectorAll(one)].find(b => shown(b) && !b.disabled); if (b) { b.focus({ preventScroll: true }); (extra.menuBy ?? ((_, go) => go()))('now', () => b.click()); return } } }),
  area: by => queueMicrotask(() => step(+by)),
})
extra.keyTake = take
