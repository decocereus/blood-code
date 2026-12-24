// The keys of a calendar and which day the reader's week starts with. The rest is in src/calendar.blood.
import { extra } from './main.js'
const app = window.bloodCode
extra['cal-focus'] = day => requestAnimationFrame(() => (day ? document.querySelector(`[data-cal="${CSS.escape(day)}"]`) : document.querySelector('[data-act=menus-day]'))?.focus())
addEventListener('keydown', e => {
  const day = e.target.dataset?.cal, open = document.querySelector('[data-cal]'); if (!open) return
  if (e.key !== 'Escape' && !(day && /^(Arrow(Left|Right|Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key))) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('cal-key', (e.shiftKey ? 'shift ' : '') + e.key, day ?? '')
}, true)
try { const l = new Intl.Locale(Intl.DateTimeFormat().resolvedOptions().locale), first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay; app.event('cal-week', '', String((first ?? 7) % 7)) } catch {}
