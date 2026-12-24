// Where the keyboard is on the pages of pull requests and issues.
import { beyond } from './main.js'
const find = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)]
// The keyboard goes where the reader goes, as T3 Code moves it: into the search when the page of pull requests opens, and into what a row or a tab opened beside it.
// A part of the page the reader comes back to has the keyboard where it was. Any key or press before that keeps it where it is.
const CAN = 'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[contenteditable=true],[tabindex]', seen = e => e.checkVisibility({ visibilityProperty: true }) && !e.closest('[inert],[hidden]') && e.getClientRects().length > 0
const beside = () => find('[data-r=work-side] [data-workspace-area=panel]') ?? all('[data-workspace-area=panel]').find(e => find('[data-r=work-list]')?.firstElementChild && seen(e)), held = new Map()
let page = '', side = '', acted = 0, wanted = 0, last, among
const spot = a => a.dataset.workspaceArea === 'panel' ? 'panel ' + a.ariaLabel : a.dataset.workspaceArea
document.addEventListener('focusin', e => { const a = e.target.closest?.('[data-workspace-area]'); last = undefined; if (a && find('[data-r=work-list]')?.contains(a) || a && a === beside()) last = e.target, among = a.dataset.workspaceArea, held.set(spot(a), { e: e.target, tag: e.target.tagName, id: e.target.id, name: e.target.ariaLabel, text: e.target.localName === 'button' ? e.target.textContent.trim() : '' }) })
for (const t of ['pointerdown', 'keydown']) window.addEventListener(t, () => { acted = performance.now(); wanted++ }, true)
const enter = pick => {
  const turn = ++wanted, end = performance.now() + 2000, go = () => {
    if (turn !== wanted) return
    const a = pick(), late = performance.now() > end; if (!a) { if (!late) setTimeout(go, 50); return }
    const can = [...a.querySelectorAll(CAN)].filter(seen), was = held.get(spot(a)), old = was && (was.e.isConnected && a.contains(was.e) && seen(was.e) ? was.e : can.find(e => e.tagName === was.tag && (was.id && e.id === was.id || was.name && e.ariaLabel === was.name || was.text && e.textContent.trim() === was.text)))
    const to = old ?? [...a.querySelectorAll('[data-workspace-focus-default]')].find(seen); if (!to && a.dataset.workspaceArea === 'panel' && !late && a.querySelector('[aria-busy=true],[data-slot=skeleton]')) return setTimeout(go, 50)
    const body = a.querySelector('[data-work-surface]') ?? a; (to ?? can.find(e => e.tabIndex >= 0 && body.contains(e)) ?? a).focus({ preventScroll: true })
  }; go()
}
const follow = () => {
  const l = find('[data-r=work-list]')?.querySelector('[data-workspace-area=pull-requests]'), now = l && seen(l) ? 'pull-requests' : find('[data-r=work-list]')?.firstElementChild ? 'other' : '', b = now && beside(), s = b ? b.ariaLabel : ''
  if (now !== page) { page = now; side = s; if (now === 'pull-requests') enter(() => find('[data-r=work-list] [data-workspace-area=pull-requests]')); return }
  // What had the keyboard is gone, a button that was pressed for one: its part of the page takes over.
  if (last && !last.isConnected && document.activeElement === document.body) { last = undefined; if (now && s === side) { const name = among; enter(() => name === 'panel' ? beside() : find(`[data-r=work-list] [data-workspace-area=${name}]`)) } }
  if (s !== side) { side = s; if (s && performance.now() - acted < 1500) enter(beside) }
}
new MutationObserver(l => { if (beyond(l)) follow() }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] })
