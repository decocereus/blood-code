// Brings the open thread's row into view, once. main.js always has this: a script that loads later would do it late, after the reader has begun to scroll.
let waits = null
const row = id => document.querySelector(`#root [data-slot=sidebar] [data-act=open][data-id="${CSS.escape(id)}"]`)
// A sidebar that is away or in a closed sheet has its rows but no place for them. The row is shown when they have one, unless another is asked for by then.
export function reveal(id) {
  waits?.disconnect(); waits = null
  requestAnimationFrame(() => {
    const r = row(id); if (!r) return
    if (!r.getClientRects().length) { const box = r.closest('li') ?? r, w = waits = new ResizeObserver(() => { if (waits !== w || !r.getClientRects().length) return; if (r.isConnected) reveal(id); else w.disconnect() }); w.observe(box); return }
    // A row under the pointer was just clicked, so it is in view.
    if (!r.matches(':hover')) { (r.closest('li') ?? r).scrollIntoView({ block: 'nearest' }); near() }
  })
}
// In a long list the rows far from the view are drawn light, and Blood makes them whole (src/side_light.blood). Here is only where the view is: the first and the last row
// around it, as far on each side as the browser prepares what it may show next. It is said while a row between them is light, in the frame that scrolls and before it is painted.
let light = false, due = 0
const box = e => e.dataset.r?.startsWith('side:') ? e.firstElementChild : e
export function near() {
  if (!light) return
  const app = window.bloodCode, l = app.place('list'), v = l?.closest('[data-slot=scroll-area-viewport]'); if (!v?.clientHeight) return
  const all = l.children, more = innerHeight * 1.5, top = v.getBoundingClientRect().top, high = v.clientHeight
  // The first one that ends below `y`. A few have no place of their own: the next one that has counts.
  const at = y => { let a = 0, b = all.length; while (a < b) { const m = (a + b) >> 1; let k = m, r; while (k < b && !(r = box(all[k])?.getBoundingClientRect())?.height) k++; if (k === b) b = m; else if (r.bottom > y) b = m; else a = k + 1 } return a }
  let first, last, some = false
  for (let i = at(top - more), end = at(top + high + more); i <= end && i < all.length; i++) { const id = all[i].dataset.r; if (!id?.startsWith('side:')) continue; first ??= id; last = id; some ||= all[i].firstElementChild?.dataset.light !== undefined }
  if (some) app.event('side-seen', '', `${first.slice(5)}\n${last.slice(5)}`)
}
export const lights = v => { light = !!v; if (light) due ||= requestAnimationFrame(() => { due = 0; near() }) }
document.addEventListener('scroll', e => { if (light && e.target.dataset?.slot === 'scroll-area-viewport') near() }, { capture: true, passive: true })
addEventListener('resize', near)
