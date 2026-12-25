// Drawings for the few icons the shell puts on the page by itself. Blood sends them while its own icons are worn.
import { extra } from './main.js'
let arts = {}
// The icons that are not built in. When they cannot be read, another try may follow half a minute later.
extra['icon-pack'] = async () => {
  const app = () => window.bloodCode
  try { const r = await fetch(new URL('./blood-icons.txt' + new URL(import.meta.url).search, import.meta.url)); if (!r.ok) throw Error(r.status); const t = await r.text(); app().event('icon-pack', '', t) }
  catch { setTimeout(() => app()?.event('icon-pack', '', ''), 30000) }
}
extra['icon-arts'] = v => { arts = v ? JSON.parse(v) : {} }
// What goes inside the <svg>, and the class it needs first.
export const art = (name, lucide) => arts[name] ?? lucide, worn = () => arts.check ? `blood-icon blood-icon-still ${arts.check.includes('bi-blood') ? '' : 'blood-icon-dry '}` : ''
