// Files that came with a message or stand in the draft: brings their bytes to save them or to put them into the draft. Decisions are in src/panel_given.blood.
import { extra } from './main.js'; import { held, take } from './menus.js'; import { isPage, urlOf } from './comp_files.js'
const app = window.bloodCode, local = new Map(); let ready = null
const bytes = async url => { let r; try { r = await fetch(url) } catch { throw Error('The file could not be loaded. Try again.') } if (!r.ok) throw Error('The file could not be loaded. Try again.'); return r.blob() }
Object.assign(extra, {
  'given-save': async v => { const { name, url } = JSON.parse(v); try { const a = document.createElement('a'), b = await bytes(url); a.href = URL.createObjectURL(b); setTimeout(() => URL.revokeObjectURL(a.href), 30000); a.download = name; a.click(); app.event('panel-given-saved') } catch (e) { app.event('panel-given-saved', '', e.message) } },
  'given-add': async v => { const { name, mime, thread, url } = JSON.parse(v); try { ready = new File([await bytes(url)], name, { type: mime }); app.event('panel-given-added', thread) } catch (e) { app.event('panel-given-added', thread, e.message) } },
  'given-put': () => { if (ready) take([ready]); ready = null },
})
// A chip of the draft opens what it stands for. A file that is not sent is shown from this page's own copy.
document.addEventListener('click', async e => {
  const chip = e.target.closest?.('[data-input=draft] [data-raw]'), raw = chip?.dataset.raw; if (!raw || !e.target.closest('[data-act=menus-none]')) return
  const key = /_([\w-]+)\)$/.exec(raw)?.[1], f = held.get(key); if (f && !local.has(key)) local.set(key, isPage(f) ? await urlOf(f) : URL.createObjectURL(f)); app.event('panel-chip', raw, local.get(key) ?? '')
})
document.addEventListener('error', e => { const n = e.target; if (n?.dataset?.panelSize) app.event('panel-given-bad', n.dataset.panelSize, 'image' + (n.dataset.why ? ' ' + n.dataset.why : '')); else if (n?.dataset?.givenClip) app.event('panel-given-bad', n.dataset.givenClip, 'video') }, true)
