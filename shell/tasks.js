// What scheduled tasks need from the browser: names of time zones, dates in the reader's own time, and the address of a machine.
import { extra } from './main.js'; import { baseAt } from './link.js'
const app = window.bloodCode, two = n => String(n).padStart(2, '0'), local = d => isNaN(d) ? '' : `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`
// With a moment the zone as it is then ("EST"), without one its name for the whole year ("ET").
const zoneSaid = (zone, at) => {
  if (/^(?:UTC|Etc\/UTC|GMT|Etc\/GMT)$/.test(zone)) return 'UTC'
  try { const said = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: at ? 'short' : 'shortGeneric' }).formatToParts(at ? new Date(at) : new Date()).find(p => p.type === 'timeZoneName')?.value; return said ?? '' } catch { return '' }
}
extra['task-zones'] = list => { const out = {}; for (const k of JSON.parse(list)) { const cut = k.lastIndexOf('|'); out[k] = zoneSaid(k.slice(0, cut), k.slice(cut + 1)) } app.event('set-task-zones', '', JSON.stringify(out)) }
// A date field has no zone. "out" fills it from a stored moment, "next" with the coming hour, "in" reads it back.
extra['task-once'] = v => {
  const [what, a, b] = v.split('\t')
  if (what === 'out') return app.event('set-task-once', 'out', local(new Date(a)))
  if (what === 'next') { const d = new Date(); d.setMinutes(0, 0, 0); d.setTime(d.getTime() + 3600000); return app.event('set-task-once', 'next', `${local(d)}\t${d.toISOString()}`) }
  const at = new Date(a), kept = b ? new Date(b) : null, say = iso => app.event('set-task-once', 'in', `${a}\t${iso}`)
  if (!a || isNaN(at)) return say('bad')
  if (local(at) !== a) return say('gap')
  if (kept && local(kept) === a) return say(b)
  // In an hour that comes twice the stored moment's offset decides which one is meant.
  const same = kept ? new Date(Date.parse(a + 'Z') + kept.getTimezoneOffset() * 60000) : null
  say(same && local(same) === a ? same.toISOString() : at.toISOString())
}
extra['task-base'] = id => app.event('set-task-base', id, new URL(baseAt(id)).origin)
// The end of the list of branches brings the next ones; the address of a webhook is marked whole when it gets the focus.
document.addEventListener('scroll', e => { const l = e.target; if (l.dataset?.taskMore === 'yes' && l.scrollHeight - l.scrollTop - l.clientHeight < 120) app.event('set-task-refs') }, true)
document.addEventListener('focusin', e => { if (e.target.hasAttribute?.('data-pick-all')) e.target.select() })
