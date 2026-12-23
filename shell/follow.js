// Links in messages, descriptions and comments. Where one leads is decided in src/work_follow.blood; here is only what needs the browser.
import { extra } from './main.js'
const app = window.hemo, find = (s, e = document) => e.querySelector(s)
const TEXT = '.chat-markdown a[href], a[data-slot=inline-button][target=_blank]'
const web = a => a && !a.dataset.act && /^https?:/i.test(a.getAttribute('href') ?? '') ? a.getAttribute('href') : ''
let took = false
extra.followed = () => { took = true }
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const a = e.composedPath()[0]?.closest?.(TEXT), url = web(a); if (!url) return
  took = false; app.event(a.dataset.pullRequestAutolink === 'reference' ? 'work-follow-either' : 'work-follow', '', url)
  if (took) { e.preventDefault(); e.stopPropagation() }
})
document.addEventListener('contextmenu', e => {
  const url = web(e.target.closest?.('.chat-markdown a[href]')); if (!url || e.defaultPrevented) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('at', '', [e.clientX, e.clientY, 0, 0, innerWidth, innerHeight].map(Math.round).join(' ')); app.event('work-follow-menu', url)
}, true)
// What a link is about shows after 350 ms.
document.addEventListener('pointerover', e => { const a = e.target.closest?.('.chat-markdown a[href]'), url = web(a); if (url && !a.dataset.workPeek) { a.dataset.workPeek = 'link ' + url; a.dataset.workWait = 350; a.removeAttribute('title') } }, true)
document.addEventListener('focusin', e => { const a = e.target.closest?.('.chat-markdown a[href]'), url = web(a); if (url && !a.dataset.workPeek) { a.dataset.workPeek = 'link ' + url; a.dataset.workWait = 350 } }, true)
// A time says its whole date as this device writes it.
for (const k of ['pointerover', 'focusin']) document.addEventListener(k, e => { const a = e.target.closest?.('[data-work-when]'); if (!a) return; const how = a.dataset.workClock; a.dataset.workTip = new Date(a.dataset.workWhen).toLocaleString(undefined, how === '12-hour' || how === '24-hour' ? { hour12: how === '12-hour' } : undefined) + (a.href ? ' · Open comment on host' : '') }, true)
// Files are named by a fingerprint of their path: SHA-256 at GitHub, SHA-1 at GitLab.
extra.followFile = async raw => {
  led = performance.now()
  const { print, paths } = JSON.parse(raw), how = print.length === 64 ? 'SHA-256' : 'SHA-1'; let hit = ''
  if (print.length !== 32) for (const p of paths) { const all = new Uint8Array(await crypto.subtle.digest(how, new TextEncoder().encode(p))); if ([...all].map(b => b.toString(16).padStart(2, '0')).join('').startsWith(print)) { hit = p; break } }
  app.event('work-follow-file', '', hit)
}
let led = -1e9 // when a link was last followed: it decides where the page is then
// The place appears once it is drawn, and stays in view while what is above it still grows.
const slug = t => t.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
const place = q => {
  const w = find('[data-work-scroll]'); if (!w) return []
  if (q === 'top') return [w, w]
  if (q === 'lines') return [w, [...w.querySelectorAll('diffs-container')].flatMap(h => [...h.shadowRoot?.querySelectorAll('[data-gutter] > [data-selected-line]') ?? []])]
  if (!q.startsWith('#')) return [w, find(q, w)]
  let id = q.slice(1); try { id = decodeURIComponent(id) } catch {}
  return [w, [...w.querySelectorAll('[id]')].find(e => e.id === id || e.id === 'user-content-' + id) ?? [...w.querySelectorAll('.chat-markdown :is(h1,h2,h3,h4,h5,h6)')].find(e => slug(e.textContent) === id.toLowerCase())]
}
let run = 0
const INTENT = ['wheel', 'pointerdown', 'keydown', 'touchstart']
// Each tab of each pull request comes back where it was left, once enough of it is there again.
const tops = new Map()
const back = () => {
  const w = find('[data-work-of]'), of = w?.dataset.workOf; if (!w || w.workOf === of) return
  w.workOf = of; w.workDown = !!find('[data-work-head=thin]'); const to = tops.get(of) ?? 0; w.scrollTop = to; if (!to || performance.now() - led < 2500) return
  const mine = ++run, start = performance.now(); let stop = false; for (const k of INTENT) addEventListener(k, () => { stop = true }, { once: true, capture: true, passive: true })
  const step = () => { if (mine !== run || stop || w.workOf !== of || !w.isConnected || performance.now() - start > 2500) return; if (Math.abs(w.scrollTop - to) > 1) w.scrollTop = to; requestAnimationFrame(step) }
  requestAnimationFrame(step)
}
new MutationObserver(back).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-work-of'] })
document.addEventListener('scroll', e => { const w = e.target; if (w.dataset?.workOf && w.workOf === w.dataset.workOf) tops.set(w.workOf, w.scrollTop) }, true)
extra.followTo = q => {
  led = performance.now()
  const mine = ++run, start = performance.now(); let stop = false, met = false
  const off = () => { stop = true }; for (const k of INTENT) addEventListener(k, off, { once: true, capture: true, passive: true })
  const step = () => {
    if (mine !== run || stop || performance.now() - start > 2500) return
    const [w, e] = place(q)
    if (e === w && w) { w.scrollTop = 0; return }
    // Lines come to the middle with what hangs below them. Once the head has given its room away they stay where they are.
    if (Array.isArray(e)) {
      if (w.workDown) return
      if (e.length) { const top = e[0].getBoundingClientRect().top, end = e.at(-1).getBoundingClientRect().bottom, r = w.getBoundingClientRect(), d = Math.round((top + end) / 2 - (r.top + r.bottom) / 2); if (Math.abs(d) > 1) w.scrollTop += d }
      return requestAnimationFrame(step)
    }
    if (e) {
      // By now the reader may be typing elsewhere.
      if (!met) { met = true; const on = document.activeElement; if (!on?.isContentEditable && !/^(INPUT|TEXTAREA|SELECT)$/.test(on?.tagName)) { e.tabIndex = -1; e.style.outline = 'none'; e.focus({ preventScroll: true }) } }
      const head = e.closest('[data-pull-request-summary-section]')?.firstElementChild, over = head && head !== e.firstElementChild ? head.offsetHeight + 8 : 0, d = Math.round(e.getBoundingClientRect().top - w.getBoundingClientRect().top - over - (q.startsWith('[data-pr-link') ? 16 : 0))
      if (Math.abs(d) > 1 && !(d > 0 && w.scrollTop + w.clientHeight >= w.scrollHeight - 1)) w.scrollTop += d
    }
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
// An attachment's address does not say what it is: its first byte is asked for, and the answer names the type.
extra.hostKind = async v => {
  const i = v.indexOf('\n'), key = v.slice(0, i)
  try { const r = await fetch(new URL(v.slice(i + 1), location.href), { headers: { Range: 'bytes=0-0' } }), type = r.headers.get('content-type')?.trim().toLowerCase() ?? ''; r.body?.cancel().catch(() => {}); if (r.ok && /^(image|video)\//.test(type)) app.event('work-follow-host', key, type.split('/')[0]) } catch {}
}
