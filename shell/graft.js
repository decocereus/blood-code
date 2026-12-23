// Pointing at the page, and starting it again when a change is live. What is asked, shown and sent is in src/graft.blood.
import { extra } from './main.js'
const app = window.hemo, KEPT = 'blood:graft', kept = () => { try { return JSON.parse(localStorage.getItem(KEPT)) } catch { return null } }, find = s => document.querySelector(s)
const css = new CSSStyleSheet(); document.adoptedStyleSheets.push(css); css.replaceSync(`
[data-r=graft]{position:fixed;z-index:140;left:50%;top:4rem;translate:-50% 0;max-width:min(36rem,calc(100vw - 2rem));-webkit-app-region:no-drag}
[data-r=graft]:has([data-graft-box]){position:static;translate:none}[data-graft-box]{z-index:140}
body:has([data-r=notice]>*) [data-r=graft]{top:7.25rem}
[data-graft]>i{flex:none;width:9px;height:9px;border-radius:50%;background:oklch(.64 .23 24)}[data-graft=off]>i,[data-graft=wait]>i{background:oklch(.78 .16 75)}
[data-graft=work]>i{animation:g-beat 1s infinite}@keyframes g-beat{0%,45%,100%{scale:1;box-shadow:0 0 0 0 oklch(.64 .23 24/.5)}10%{scale:1.35}20%{scale:1}30%{scale:1.2;box-shadow:0 0 0 7px oklch(.64 .23 24/0)}}
[data-graft-box] :is(textarea,input){display:block;width:100%;margin:8px 0;padding:8px 10px;resize:none;border-radius:8px;border:1px solid var(--input);background:var(--background);color:var(--foreground);line-height:1.45}
[data-graft-box] :is(textarea,input,button):focus-visible{outline:2px solid var(--ring);outline-offset:0}[data-graft-box] ::placeholder{color:var(--placeholder)}
[data-graft-box] .g-row{display:flex;align-items:center;gap:6px}[data-graft-box] .g-row>span{flex:1;min-width:0}[data-graft-box] .g-row>button:first-of-type{margin-left:auto}
[data-graft-box] [type=submit]{flex:none;padding:5px 12px;border-radius:8px;font-weight:600;background:var(--primary);color:var(--primary-foreground)}[data-graft-box] [type=submit]:hover{background:var(--message-action-hover)}[data-graft-box] [type=submit]:disabled{opacity:.5}[data-graft-box] button{cursor:pointer}
#graft-ring{position:fixed;z-index:139;pointer-events:none;border:2px solid oklch(.64 .23 24);background:oklch(.64 .23 24/.1);box-shadow:0 0 22px oklch(.6 .23 24/.35);transition:left .09s ease-out,top .09s ease-out,width .09s ease-out,height .09s ease-out}
#graft-ring b{position:absolute;left:-2px;top:calc(100% + 6px);padding:2px 8px;border-radius:6px;font:600 12px/18px var(--font-sans,system-ui);white-space:nowrap;background:oklch(.5 .2 24);color:#fff}#graft-ring.up b{top:auto;bottom:calc(100% + 6px)}
#graft-ring.live{background:none;transition:none;animation:g-live 1s 2 ease-in-out both}@keyframes g-live{0%,100%{opacity:0;scale:1.06}35%{opacity:1;scale:1}}
html.g-picking,html.g-picking *{cursor:crosshair!important}
@media(prefers-reduced-motion:reduce){[data-graft=work]>i{animation:none}#graft-ring{transition:none}#graft-ring.live{animation:g-calm 2s both}@keyframes g-calm{0%,80%{opacity:1}100%{opacity:0}}}`)

// The smallest thing under the pointer that has a name, or else the thing itself.
const NAMED = '[data-act],[aria-label],[data-input],button,a,input,textarea,[role=button],[data-slot]', OURS = '[data-r=graft],#graft-ring'
const short = t => t.replace(/\s+/g, ' ').trim()
function name(e) {
  const own = e.getAttribute('aria-label') ?? e.getAttribute('placeholder') ?? '', role = e.closest('[data-app-sidebar]') === e ? 'the sidebar' : { HEADER: 'the header', MAIN: 'the page', TEXTAREA: 'this box', PRE: 'this code' }[e.tagName]
  if (role) return role; if (e.matches('[data-act=open]')) return 'a thread in the list'; if (e.closest('[data-r=rows]') && !e.matches('button,a')) return 'the conversation'
  if (e.closest('[data-r=hero]')) return 'the headline'; if (e.matches('canvas')) return 'the living graphics'
  const kind = e.matches('button,[role=button]') ? ' button' : e.matches('input,textarea,[contenteditable]') ? ' box' : e.matches('a') ? ' link' : ' area', said = short(own || (kind === ' button' ? e.innerText : '')); if (said && said.length < 40) return `the “${said}”${kind}`
  const slot = e.dataset.slot ?? e.closest('[data-slot]')?.dataset.slot; return slot ? 'the ' + slot.replaceAll('-', ' ') : 'this ' + e.localName
}
// Finds it again in the next build. Text the reader's threads brought in is not used.
function path(e) {
  const one = n => { const d = n.dataset, q = v => CSS.escape(v); return d.act ? `[data-act="${q(d.act)}"]` : d.input ? `[data-input="${q(d.input)}"]` : d.slot ? `[data-slot="${q(d.slot)}"]` : d.r && !d.r.includes(':') ? `[data-r="${q(d.r)}"]` : '' }
  const steps = []; for (let n = e; n && n !== document.body && steps.length < 3; n = n.parentElement) { const s = one(n); if (s) steps.unshift(s); else if (n === e) steps.unshift(n.localName) } return steps.join(' ')
}
const behind = e => { for (let n = e; n; n = n.parentElement) { const b = getComputedStyle(n).backgroundColor; if (!/^rgba\(.*, 0\)$|\/ 0\)$|^transparent$/.test(b)) return b } return 'nothing' }
function about(e) {
  const shell = e.cloneNode(false).outerHTML.replace(/<\/[^>]*>$/, '').replace(/ data-id="[^"]*"/, '').slice(0, 900), c = getComputedStyle(e), r = e.getBoundingClientRect(), up = []
  for (let n = e; n && n.id !== 'root'; n = n.parentElement) if (n.dataset.r && !n.dataset.r.includes(':')) up.push(n.dataset.r)
  return `Its tag: ${shell}\nIt is in the region${up.length > 1 ? 's' : ''} ${up.join(', inside ') || 'root'} (painted with s.dom.paint). Selector: ${path(e)}\nNow ${Math.round(r.width)} by ${Math.round(r.height)} px at ${Math.round(r.x)}, ${Math.round(r.y)}; font ${c.fontSize}/${c.lineHeight} weight ${c.fontWeight}; colour ${c.color}, and behind it ${behind(e)}; radius ${c.borderRadius}. Window ${innerWidth} by ${innerHeight}, ${document.documentElement.classList.contains('dark') ? 'dark' : 'light'}. Theme now: ${['--background', '--sidebar', '--foreground', '--muted-foreground', '--primary', '--border', '--accent'].map(k => k + ' ' + getComputedStyle(document.documentElement).getPropertyValue(k).trim()).join('; ')}.`
}

let on = false, hot = null, ring
function mark(e, cls = '', text = '') {
  ring ??= Object.assign(document.createElement('div'), { id: 'graft-ring' }); if (!ring.isConnected) document.body.append(ring); ring.className = cls; ring.replaceChildren()
  const r = e.getBoundingClientRect(), k = 3; Object.assign(ring.style, { left: r.x - k + 'px', top: r.y - k + 'px', width: r.width + 2 * k + 'px', height: r.height + 2 * k + 'px', borderRadius: `calc(${getComputedStyle(e).borderTopLeftRadius} + ${k}px)` })
  if (text) { const b = document.createElement('b'); b.textContent = text; ring.append(b); if (r.bottom > innerHeight - 40) ring.classList.add('up') }
}
const aim = e => { if (!e || e === hot) return; hot = e; mark(e, '', name(e)) }, off = () => { on = false; hot = null; ring?.remove(); document.documentElement.classList.remove('g-picking') }
const under = e => { const t = document.elementFromPoint(e.clientX, e.clientY); if (!t || t.closest(OURS)) return null; const n = t.closest('button,a,[role=button],[data-act]') ?? t.closest(NAMED); return n && n.id !== 'root' ? n : t }
const stop = e => { e.preventDefault(); e.stopImmediatePropagation() }
const spot = e => { const r = e.getBoundingClientRect(), tall = Math.min(r.height, 120); app.event('at', '', [r.x, r.y, r.width, r.height > innerHeight * .6 ? tall : r.height, innerWidth, innerHeight].map(Math.round).join(' ')); const text = `${name(e)}\n${about(e)}`, where = path(e); off(); mark(e); app.event('graft-spot', where, text) }
addEventListener('pointermove', e => { if (on) aim(under(e)) }, true)
for (const k of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'contextmenu', 'dblclick']) addEventListener(k, e => { if (on && !e.target.closest?.(OURS)) stop(e) }, true)
addEventListener('click', e => { if (!on) return; if (e.target.closest(OURS)) { off(); return } stop(e); const t = under(e); if (t) spot(t) }, true)
addEventListener('keydown', e => {
  if (on) { if (e.key === 'Escape') { stop(e); app.event('graft-close') } else if (e.key === 'ArrowUp' && hot) { stop(e); const p = hot.parentElement; if (p && p.id !== 'root' && p !== document.body) aim(p) } else if (e.key === 'Enter' && hot) { stop(e); spot(hot) } return }
  if (e.key === 'Escape' && find('[data-graft-box]')) { stop(e); return app.event('graft-close') }
  if (e.target.closest?.('[data-graft-box]')) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches('textarea,input')) { stop(e); app.event('graft-send') } return }
  if ((e.metaKey || e.ctrlKey) && e.altKey && !e.shiftKey && e.code === 'KeyG') { stop(e); app.event('graft-pick') }
}, true)

// A build that holds a change says so in its page. T3 Code reloads by itself when served by tools/dev.mjs; everywhere else this does.
const stamp = d => { const m = d.querySelector('meta[name=graft]'); return m ? { live: m.content, liveTitle: m.dataset.title, liveState: m.dataset.state, at: m.dataset.at } : {} }, mine = stamp(document)
let clock
const watch = () => { clearInterval(clock); const k = kept(); if (!/^(work|undo|done)$/.test(k?.step)) return; const from = Date.now()
  clock = setInterval(async () => { try { const s = stamp(new DOMParser().parseFromString(await (await fetch('./index.html', { cache: 'no-store' })).text(), 'text/html')); if (Date.now() - from > 9e5) clearInterval(clock); if (s.live && s.live === kept()?.id && s.at !== mine.at) { clearInterval(clock); location.reload() } } catch { } }, 1000) }
Object.assign(extra, {
  'graft-pick': v => { off(); if (v) { on = true; document.documentElement.classList.add('g-picking') } },
  'graft-keep': v => { if (v) localStorage.setItem(KEPT, v); else localStorage.removeItem(KEPT); if (!/^\{"step":"ask"/.test(v)) ring?.remove(); watch() },
  'graft-focus': () => requestAnimationFrame(() => find('[data-graft-box] :is(textarea,input)')?.focus()),
  // Shows where the change is, once the page is there.
  'graft-show': async s => { for (let i = 0; s && i < 40; i++) { const e = find(s); if (e?.getBoundingClientRect().width) { mark(e, 'live'); setTimeout(() => ring?.classList.contains('live') && ring.remove(), 2100); return } await new Promise(r => setTimeout(r, 100)) } },
})
// Served from its own source, the page can say where that is.
fetch('./graft.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).then(j => j.root && app.event('graft-root', '', j.root)).catch(() => {})
const was = kept(); if (was) { app.event('graft-was', '', JSON.stringify({ ...was, ...mine })); watch() }
