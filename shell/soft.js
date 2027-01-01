// The keyboard on a phone's screen. Its Enter makes a new line, as the send button is right there, and it goes away once a message is sent. After T3 Code's softwareKeyboard.ts.
import { pen } from './comp_rich.js'
const desk = !!window.desktopBridge, view = desk ? null : window.visualViewport, board = desk ? null : navigator.virtualKeyboard, size = () => ({ w: Math.round(view.width), h: Math.round(view.height), by: view.scale })
// The page is told only how much of it can be seen: less than 150 pixels is a bar of the browser.
let was = view && size(), open = !!view && innerHeight - was.h * was.by > 150
view?.addEventListener('resize', () => {
  const now = size(), less = (was.h - now.h) * now.by
  if (Math.abs(now.h - innerHeight / now.by) <= 1) open = false; else if (was.w === now.w && less > 150) open = true
  was = now
})
export const risen = () => { const h = board?.boundingRect.height ?? 0; return h > 0 || (!board?.overlaysContent && open) }
/** Whether this Enter came from such a keyboard. It names no key of a real one. */
export const soft = e => e.key === 'Enter' && !e.metaKey && !e.ctrlKey && (risen() || (!desk && e.code === '' && matchMedia('(pointer: coarse)').matches))
document.addEventListener('submit', e => {
  const on = document.activeElement; if (!risen() || on?.dataset.input !== 'draft' || !e.target.contains(on) || !pen()?.said() || document.querySelector('[data-act=stop]')) return
  setTimeout(() => { if (!pen()?.said()) on.blur() })
}, true)
