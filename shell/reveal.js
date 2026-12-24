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
    if (!r.matches(':hover')) (r.closest('li') ?? r).scrollIntoView({ block: 'nearest' })
  })
}
