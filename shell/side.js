// Changes to threads that wait for their machine are kept here, each under a name of its own so two tabs never write over each other. What they mean is decided in src/side_triage.blood.
import { extra } from './main.js'
const app = window.bloodCode, KEPT = 'blood:triage:', ours = () => Object.keys(localStorage).filter(k => k.startsWith(KEPT))
extra['triage-put'] = v => { const at = v.indexOf('\n'); let ok = 'yes'; try { localStorage.setItem(KEPT + v.slice(0, at), v.slice(at + 1)) } catch { ok = 'no' } queueMicrotask(() => app.event('menus-triage-wrote', v.slice(0, at), ok)) }
extra['triage-drop'] = id => localStorage.removeItem(KEPT + id)
const tell = () => app.event('menus-triage', ours().map(k => localStorage.getItem(k)).join('\n'))
addEventListener('storage', e => { if (e.key === null || e.key.startsWith(KEPT)) tell() }); if (ours().length) tell()
