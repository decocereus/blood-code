// Links that open in the browser beside the thread. Whether they do is decided in src/link_in.blood.
import { extra } from './main.js'
const app = window.bloodCode, WHERE = '.chat-markdown a[href],[data-r=chat] a[target=_blank],[data-r=aside] a[target=_blank]'
let on = false
extra['link-in'] = v => { on = !!v }
app.event('linkin-ready')
// The last to hear of a press: what has a meaning of its own was taken before.
addEventListener('click', e => {
  const a = on && !e.defaultPrevented && !e.button && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) && e.target.closest?.(WHERE)
  if (a && /^https?:/.test(a.protocol) && a.origin !== location.origin) { e.preventDefault(); app.event('linkin-go', '', a.href) }
})
