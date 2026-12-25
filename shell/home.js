// What the page of a project needs from the browser. What it means is decided in src/project_*.blood.
import { extra } from './main.js'; import { baseAt } from './link.js'
const app = window.bloodCode, find = s => document.querySelector(s), tell = (...a) => setTimeout(() => app.event(...a))
Object.assign(extra, {
  // A project without a picture of its own gets an address that says so; it keeps its letters, also when a picture does not load.
  'home-pic': v => { const [key, host, path] = v.split('\n'); if (/\/project-favicon-missing([?#]|$)/.test(path)) return; const at = (host ? baseAt(host) : baseAt('')) + path, i = new Image(); i.onload = () => tell('home-pic-at', key, at); i.src = at },
  'home-path': v => { const e = find('[data-set="home:path"]'); if (e) { e.value = v; e.focus() } },
  'home-desk': async root => { try { const p = await window.desktopBridge.pickProjectFavicon(root); if (p) app.event('home-pic', p) } catch (e) { app.event('home-pic-no', '', e.message) } },
})
// A picture is asked for once its row comes into view.
const seen = new IntersectionObserver(all => { for (const e of all) if (e.isIntersecting) { seen.unobserve(e.target); tell('home-thumb', e.target.dataset.homeThumb) } })
const watched = new WeakSet()
const homeLayer = app.place('layer')
if (homeLayer) new MutationObserver(() => { for (const e of document.querySelectorAll('[data-home-thumb]')) if (!watched.has(e)) { watched.add(e); seen.observe(e) } }).observe(homeLayer, { childList: true, subtree: true })
addEventListener('keydown', e => {
  if (e.isComposing || !/^(ArrowDown|ArrowUp|Enter)$/.test(e.key) || (e.key === 'Enter' && e.target.tagName !== 'INPUT')) return
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
  if (find('[data-home-pics]')) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { stop(); app.event('home-pic-step', e.key === 'ArrowDown' ? 'down' : 'up'); requestAnimationFrame(() => find('[data-home-pics] [aria-selected=true]')?.scrollIntoView({ block: 'nearest' })) } else { stop(); find('[data-act=home-pic][data-id]:is(button)')?.click() } }
  else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && find('[data-home-path]')) { stop(); find('button[data-act=home-folder]:not([disabled])')?.click() }
  else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && find('[data-home-mark]')) { stop(); find('button[data-act=home-mark-save]:not([disabled])')?.click() }
}, true)
