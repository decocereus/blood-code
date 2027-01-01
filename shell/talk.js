// What questions, files and long threads need from the browser. Decisions are in src/talk*.blood.
import { extra, hello, beyond, under, aside, scroller, cut, save } from './main.js'
const app = window.bloodCode, find = s => document.querySelector(s), box = () => aside('[data-input=draft]'), apple = /mac|iphone|ipad|ipod/i.test(navigator.platform)
const rows = () => app.place('rows')
let later, stay
const keep = () => { const s = scroller(); if (s && stay !== undefined) s.scrollTop = s.scrollHeight - stay; stay = undefined }
Object.assign(extra, {
  'talk-draft': t => { const p = extra.pen?.(), d = box(); if (p) p.set(t); else if (d) d.textContent = t },
  'talk-later': id => { clearTimeout(later); later = setTimeout(() => app.event('talk-later', '', id), 200) },
  'talk-open': u => window.open(u, '_blank', 'noreferrer'),
  'talk-save': v => { const [u, name] = cut(v); save(name || 'file', u) },
  'talk-write': v => { const [name, text] = cut(v); save(name, new Blob([text], { type: 'text/markdown' })) },
  'talk-link': id => navigator.clipboard.writeText(`${location.origin}${location.pathname}#${id}`),
  // A turn that was not drawn yet comes with the next frame, and the reader's place is kept in it first.
  'talk-goto': (id, n) => { const e = find(`[data-r="row:${CSS.escape(id)}"]`), s = scroller(); if (!e && !(n > 9)) requestAnimationFrame(() => requestAnimationFrame(() => extra['talk-goto'](id, (n || 0) + 1))); else if (e && s) s.scrollTo({ top: s.scrollTop + e.getBoundingClientRect().top - s.getBoundingClientRect().top - 60, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) },
  // Older turns come in above, so what the reader looks at stays where it is.
  // As soon as they are in, for a frame before that would show another place.
  'talk-stay': () => { const s = scroller(); if (s) { stay = s.scrollHeight - s.scrollTop; queueMicrotask(keep) } },
})
// What lies over the conversation and closes with Escape: the numbers belong to it, not to the question behind.
const OVER = '[role=dialog][aria-modal=true],[role=alertdialog],[data-command-palette],[data-slot$=dialog-popup],[data-slot=command-overlay-popup],[data-slot=sheet-popup],[data-slot=menu-popup],[data-slot=select-popup],[data-slot=popover-popup],[data-slot=combobox-popup],[data-slot=autocomplete-popup],[data-context-menu=true],[data-slot=sidebar][data-mobile=true],[data-composer-stash-drawer],[data-mcp-app-fullscreen]'
// The sidebar of a narrow window stays a dialog while it is out of sight, past the edge.
const covered = () => [...document.querySelectorAll(OVER)].some(e => { const r = e.getBoundingClientRect(); return !e.closest('[data-fill]') && r.right > 0 && r.left < innerWidth && e.checkVisibility({ visibilityProperty: true }) })
const boxed = () => app.event('talk-box', '', document.activeElement === box() ? '1' : '')
document.addEventListener('focusin', boxed); document.addEventListener('focusout', () => setTimeout(boxed)); boxed()
document.addEventListener('keydown', e => {
  if (e.isComposing) return
  const n = /^Digit([1-9])$/.exec(e.code)?.[1]; if (!(+n <= +find('[data-pending-user-input-options]')?.dataset.pendingUserInputOptions) || e.metaKey || e.shiftKey) return
  // In the message box it takes Option, or Control on a Mac alone, where a digit that Option turns into a sign of its own is typed.
  const typing = e.target.closest?.('input,textarea,[contenteditable]'), held = e.altKey ? !e.ctrlKey && !(apple && /^[!-/:-~]$/.test(e.key)) : e.ctrlKey && apple
  if (typing ? e.target !== box() || !held : e.altKey || e.ctrlKey) return
  if (covered()) return
  e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) app.event('talk-digit', '', n)
}, true)
// Text that is marked from the conversation downwards ends there, before the message box. After T3 Code's timelineSelectionDragLock.ts.
document.addEventListener('pointerdown', e => {
  const lane = e.isPrimary && !e.button && e.target.closest?.('[data-workspace-area=conversation]') && aside('[data-chat-composer-overlay]'); if (!lane) return
  const over = new AbortController(), free = () => { lane.removeAttribute('data-timeline-selection-drag'); over.abort() }; lane.setAttribute('data-timeline-selection-drag', '')
  for (const n of ['pointerup', 'pointercancel', 'dragstart', 'blur']) addEventListener(n, x => { if (n !== 'blur' || x.target === window) free() }, { capture: true, signal: over.signal })
}, true)
// Enter and space press a row that is not a button.
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button][data-act]') && !(e.target.closest('[data-slot=sidebar]') && (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey))) { e.preventDefault(); e.target.click() } })
// Which turns are on screen, whether the end is far, and how much room there is left of the text.
let told = '', due = 0, moved = false
// Older turns are drawn between two frames, well before the reader gets to the top.
// One turn at a time fits in a frame. A reader who is almost there gets two.
let went = 0, olderDue = 0, filled = ''; const older = () => { olderDue = 0; app.event('talk-older', '', (scroller()?.scrollTop ?? 0) > 500 ? '1' : '') }
let base = ''
const look = () => {
  due = 0; if (base !== extra.base()) app.event('talk-base', '', base = extra.base()); const s = scroller(), list = rows(); if (!s || !list) return
  const top = s.getBoundingClientRect(), turns = Array.from(list.querySelectorAll('[data-message-role=user]'), e => e.getBoundingClientRect()), last = list.getBoundingClientRect().bottom
  let a = -1, b = -1, now = -1; turns.forEach((r, i) => { if (r.top >= top.bottom - 140) return; if ((turns[i + 1]?.top ?? last) > top.top + 52) { if (a < 0) a = i; b = i } if (now < 0 || turns[now].bottom <= top.top + 52) now = i })
  const lane = list.querySelector('.chat-content-lane'), left = lane ? Math.round(lane.getBoundingClientRect().left + parseFloat(getComputedStyle(lane).paddingLeft) - top.left) : 0
  // What was skipped in the middle of a long turn is asked for shortly before the reader who scrolls gets there.
  const gap = list.querySelector('[data-gap]')?.getBoundingClientRect(), down = s.scrollTop - went; went = s.scrollTop
  if (gap && moved && (down < 0 ? gap.top <= top.top && top.top - gap.top < 1200 : down > 0 && gap.top >= top.bottom && gap.top - top.bottom < 1200)) setTimeout(() => app.event('talk-gap', '', 'near'))
  const high = s.scrollTop, gone = s.scrollHeight - high - s.clientHeight, said = [a, b, moved && gone > 40 ? 1 : 0, left, Math.round(app.place('map')?.querySelector('[data-map-rail]')?.offsetHeight ?? 0), now, gone <= 40 ? 1 : 0].join(' ')
  if (gone <= 40) moved = false
  if (said !== told) app.event('talk-seen', '', told = said)
  if (high < 1200 && (moved || !tail)) olderDue ||= setTimeout(older)
  // A tall window has room for more than was drawn at first.
  else if (s.scrollHeight <= s.clientHeight + 40) { const all = `${location.pathname} ${list.childElementCount}`; if (filled !== all) { filled = all; setTimeout(() => app.event('talk-older', '', 'fill')) } }
}
// Once the frame is on screen everything is measured already and nothing waits for it.
const soon = () => { due ||= requestAnimationFrame(() => setTimeout(look)) }
// The reader stays at the end while a picture loads or the message box grows: the space under the last row is as tall as the box.
let tail = true, high = 0
const end = () => { const s = scroller(); if (s && tail) s.scrollTop = s.scrollHeight }
document.addEventListener('scroll', e => { const s = e.target; if (s === scroller()) tail = s.scrollHeight - s.scrollTop - s.clientHeight < 80 }, true)
document.addEventListener('load', e => { if (e.target.localName === 'img' && scroller()?.contains(e.target)) end() }, true)
const boxes = new ResizeObserver(all => { const n = all.at(-1).contentRect.height; if (!n || n === high) return; high = n; under('--chat-tail', n + 44); end() })
// So does opening the terminal or the panel: it makes the conversation lower or narrower.
// The conversation's own margin gives back what the scrollbar takes.
const sizes = new ResizeObserver(() => { const s = scroller(); if (s?.offsetWidth) under('--chat-timeline-gutter', (s.offsetWidth - s.clientWidth) / 2, '[data-chat-canvas]'); end(); soon() }); let seen = [], sized = () => { const s = scroller(), now = s ? [s, s.firstElementChild].filter(Boolean) : []; if (now.length === seen.length && now.every((e, i) => e === seen[i])) return; for (const e of seen) sizes.unobserve(e); for (const e of now) sizes.observe(e); seen = now }
let watched, watchDue = 0
const syncWatch = () => {
  watchDue = 0; sized()
  const f = box()?.closest('form'); if (f && f !== watched) { if (watched) boxes.unobserve(watched); boxes.observe(watched = f) }
  soon()
}
// Only what is in the conversation, the message box or the map, or brings one of them, moves what is looked at here. The list of threads does not, and of a panel `sizes` hears.
const ours = all => { const own = [rows(), box(), app.place('map')].filter(Boolean); let was; return all.some(({ target: t }) => t !== was && own.some(e => e.contains(was = t) || t.contains(e))) }
new MutationObserver(all => { if (!watchDue && beyond(all) && (base !== extra.base() || ours(all))) watchDue = requestAnimationFrame(syncWatch) }).observe(document.body, { childList: true, subtree: true })
// An All agents scroll never changes the geometry of the hidden transcript.
document.addEventListener('scroll', e => { if (!e.target.hasAttribute?.('data-fleet-scroll')) soon() }, true); addEventListener('resize', soon)
for (const k of ['wheel', 'touchmove']) document.addEventListener(k, e => { if (rows()?.contains(e.target)) { moved = true; soon(); if (e.deltaY < 0 && scroller()?.scrollTop <= 1) app.event('talk-older') } }, { passive: true, capture: true })
document.addEventListener('keydown', e => { if (/^(Page|Home|Arrow(Up|Down))/.test(e.key)) moved = true })
// The map follows the pointer; a press goes to that turn.
let over = -1
const at = e => { const m = e.target.closest?.('[data-talk-map]'); if (!m) return -1; const r = m.getBoundingClientRect(), n = +m.dataset.talkMap; return Math.max(0, Math.min(n - 1, Math.round((e.clientY - r.top) / r.height * (n - 1)))) }
// A button held down before it came here selects text, which the map leaves alone.
let held = false
const part = t => t?.closest?.('[data-map-part]')?.dataset.mapPart ?? ''
document.addEventListener('pointermove', e => { if (e.buttons && !held) return; const i = at(e); if (i !== over) app.event('talk-over', '', String(over = i)) })
document.addEventListener('mousedown', e => { held = !!part(e.target); if (held) e.preventDefault() })
document.addEventListener('mouseup', () => { held = false })
document.addEventListener('mouseover', e => { const p = part(e.target); if (p !== part(e.relatedTarget)) app.event('talk-map-hot', p) })
document.addEventListener('focusin', e => { const p = part(e.target); if (p) app.event('talk-map-on', p, e.target.matches(':focus-visible') ? '1' : '') })
document.addEventListener('focusout', e => { if (part(e.target) && !part(e.relatedTarget)) { app.event('talk-map-on', ''); over = -1 } })
document.addEventListener('keydown', e => {
  if (part(e.target) !== 'rail' || (e.key === 'Escape' && (!find('[data-map-card]') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)) || !/^(Arrow(Up|Down)|Home|End|Enter|Escape| )$/.test(e.key)) return
  e.preventDefault(); e.stopPropagation(); if (/Enter| /.test(e.key)) moved = true; app.event('talk-map-key', '', e.key === ' ' ? 'Enter' : e.key)
}, true)
document.addEventListener('click', e => { if (e.target.closest?.('[data-act=talk-map-step]')) moved = true; const i = at(e); if (i >= 0) { moved = true; app.event('talk-goto', '', String(i)) } })
// The map lies over the conversation, which goes on scrolling under it.
document.addEventListener('wheel', e => { if (e.target.closest?.('[data-map-rail]') && !e.ctrlKey) { moved = true; scroller()?.scrollBy({ top: e.deltaMode ? e.deltaY * 16 : e.deltaY, behavior: 'instant' }) } }, { passive: true })
// Another machine is in use: what it was told about the page is told again.
hello.push(() => { base = told = ''; look() })

// The parts of the card that are shut. The groups of the list are kept apart from them, in blood:folds.
extra['keep-parts'] = v => localStorage.setItem('blood:parts', v)
const folds = () => { const v = localStorage.getItem('blood:parts'); if (v !== null) app.event('talk-folds', v) }
folds(); hello.push(folds)

// Until when the notice about the Codex CLI rests, for each connection, where T3 Code keeps it too.
const CLI = 't3code:codex-cli-notice-dismissals', cliHad = () => app.event('talk-note-cli-had', '', localStorage.getItem(CLI) ?? '')
extra['cli-off'] = v => { try { localStorage.setItem(CLI, v) } catch { } }
addEventListener('storage', e => { if (e.key === CLI) cliHad() }); cliHad(); hello.push(cliHad)

// A row, a card or a chip that opens a subagent, a side chat or a linked thread: the modifier and the middle button ask for the other place. Which that is, is in src/talk_side.blood.
const sided = e => { const b = e.target.closest?.('button,a,[role=button],[data-act=talk-side]'); return b?.matches('[data-act=talk-side]:not(:disabled)') ? b : undefined }
const elsewhere = (e, b) => { e.preventDefault(); e.stopImmediatePropagation(); app.event('talk-side', b.dataset.id, 'alternate') }
document.addEventListener('click', e => { const b = (apple ? e.metaKey : e.ctrlKey) && sided(e); if (b) elsewhere(e, b) }, true)
document.addEventListener('keydown', e => { const b = e.key === 'Enter' && (apple ? e.metaKey : e.ctrlKey) && sided(e); if (b) elsewhere(e, b) }, true)
document.addEventListener('mousedown', e => { if (e.button === 1 && sided(e)?.dataset.side === '') e.preventDefault() })
document.addEventListener('auxclick', e => { if (e.button !== 1) return; const b = sided(e); if (b?.dataset.side === '') elsewhere(e, b) })
