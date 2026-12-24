// How wide the main sidebar is. The numbers are T3 Code's: rows grow with the interface font, and the conversation keeps 640 px.
const KEY = 'chat_thread_sidebar_width', SLIMMEST = 208, REST = 640
export const USUAL = 256
export const frame = () => document.querySelector('#root [data-slot=sidebar-wrapper]')
// The name in the corner is never cut. The button that puts the sidebar away stands beside it, or above it on the Mac.
const name = () => {
  const a = frame()?.querySelector('[data-stage-head] a[data-act=look]'), r = a?.getBoundingClientRect(); if (!r?.width) return 0
  const b = document.querySelector('#root [data-sidebar-control] button')?.getBoundingClientRect(), word = a.closest('[data-stage-head]').querySelector('[data-r=stage-word] > *'), beside = b && b.top < r.bottom && b.bottom > r.top
  return parseFloat(getComputedStyle(a).marginLeft) + a.scrollWidth + (word ? word.offsetWidth + 8 : 0) + 12 + (beside ? b.width + 8 : 0)
}
export const least = () => Math.max(SLIMMEST, 13 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), Math.ceil(name()))
export const most = (min = least()) => Math.max(min, Math.floor(innerWidth) - REST)
export const kept = () => { const w = parseFloat(localStorage.getItem(KEY)); return w > 0 ? Math.max(SLIMMEST, w) : USUAL }
// What the page wears: the width that was chosen, as far as this window has room for it.
export const wear = (w = kept()) => { const f = frame(); if (!f) return; const min = least(), to = `${Math.min(most(min), Math.max(min, w))}px`; if (f.style.getPropertyValue('--sidebar-width') !== to) f.style.setProperty('--sidebar-width', to) }
export const keep = w => { try { localStorage.setItem(KEY, JSON.stringify(w)) } catch { } wear(w) }
