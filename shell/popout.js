// Threads in windows of their own, both sides of it: the page that opens and closes the windows, and what a page in one asks of it. Decisions are in src/popout.blood.
import { extra } from './main.js'; import { popped, main } from './popped.js'
const app = window.hemo, bridge = window.desktopBridge, doc = document.documentElement, find = s => document.querySelector(s)

if (!popped && bridge?.allowThreadPopout && bridge.revealThreadPopout) {
  const outs = new Map(), later = f => setTimeout(f), quiet = p => p?.catch?.(() => { }); let n = 0
  const gone = id => { const o = outs.get(id); if (!o) return; outs.delete(id); if (o.on) app.event('pop-off', id) }
  // What a page in such a window may do here. It runs in this page's own time, so it outlives that window.
  window.bloodMain = { bridge, for: id => { const o = outs.get(id); return o && {
    name: o.name, say: (...a) => void later(() => app.event(...a)), ask: (...a) => void later(() => { app.event(...a); quiet(bridge.revealWindow?.()) }),
    ready: () => void later(() => { if (outs.get(id) === o) { o.on = true; app.event('pop-on', id) } }), front: on => void later(() => { if (on || front === id) { front = on ? id : ''; app.event('pop-front', front) } }),
    end: () => void later(() => extra['pop-close'](id)), title: t => { o.w.document.title = t },
  } } }
  let front = ''
  addEventListener('focus', () => { if (front) app.event('pop-front', front = '') })
  Object.assign(extra, {
    'pop-open': async v => {
      const { id, place, title } = JSON.parse(v); if (outs.has(id)) return extra['pop-show'](id)
      // A window that closes keeps its name for a moment, so each has a new one.
      const o = { name: `t3-thread-popout:${++n}` }; outs.set(id, o)
      try {
        await bridge.allowThreadPopout(o.name); if (outs.get(id) !== o) return
        const w = o.w = window.open('about:blank', o.name, 'popup'); if (!w) throw 0
        const d = w.document, f = o.f = d.createElement('iframe'), to = new URL(location.pathname, location.origin), paint = getComputedStyle(document.body).backgroundColor
        w.bloodMain = window.bloodMain; d.title = title; d.documentElement.style.cssText = `height:100%;background:${paint};color-scheme:${doc.classList.contains('dark') ? 'dark' : 'light'}`; d.body.style.cssText = 'margin:0;height:100%;overflow:hidden'
        to.searchParams.set('pop', id); to.hash = `/${encodeURIComponent(place)}/${encodeURIComponent(id)}`; f.src = to; f.title = title; f.allow = 'clipboard-read; clipboard-write; microphone; fullscreen'; f.style.cssText = 'display:block;width:100%;height:100%;border:0;visibility:hidden'
        // The reader closes the window: the thread is here again.
        w.addEventListener('pagehide', () => later(() => { if (outs.get(id) === o) gone(id) })); w.addEventListener('focus', () => f.contentWindow?.focus())
        d.body.append(f); setTimeout(() => { f.style.visibility = '' }, 8000)
      } catch (e) { outs.delete(id); o.w?.close(); app.event('pop-bad', '', e instanceof Error ? e.message : '') }
    },
    'pop-close': id => { const w = outs.get(id)?.w; later(() => { gone(id); w?.close() }) },
    'pop-show': id => { const o = outs.get(id); if (o) quiet(bridge.revealThreadPopout(o.name)) },
    'pop-box': v => { const cut = v.indexOf('\n'), f = outs.get(v.slice(0, cut))?.f; later(() => { f?.contentWindow?.hemo?.event('pop-box', '', v.slice(cut + 1)); if (f) { f.style.visibility = ''; f.contentWindow.focus() } }) },
    // The reader is in one of the windows, so news shows there.
    'pop-note': v => { const w = outs.get(front)?.f?.contentWindow; (w?.bloodNote ?? extra.note)(v) },
  })
  // Windows are empty without this page.
  addEventListener('pagehide', () => { for (const o of outs.values()) o.w?.close() })
  app.event('pop-ready')
}

if (popped) {
  Object.assign(extra, { 'pop-main': v => main.ask(...JSON.parse(v)), 'pop-end': () => main.end(), 'pop-title': main.title })
  window.bloodNote = v => extra.note(v)
  app.event('pop-me', popped); const ready = setInterval(() => { if (!window.ready) return; clearInterval(ready); main.ready() }, 50)
  addEventListener('focus', () => main.front(true)); addEventListener('blur', () => main.front(false)); if (document.hasFocus()) main.front(true)
  // The look and the settings are chosen in the main window.
  let soon; addEventListener('storage', e => { if (!/^(t3code:|t3code\.|blood:look)/.test(e.key ?? '')) return; clearTimeout(soon); soon = setTimeout(async () => { const all = await extra['set-read']?.(); await extra.look?.(); return all }, 150) })
  // The window is moved by its top row. The app looks for that in the window's own page, not in a frame, so the row and the holes for its buttons are laid out there again.
  const d = parent.document, bar = d.createElement('div'); bar.style.cssText = 'position:fixed;inset:0;pointer-events:none'; d.body.append(bar)
  const part = (r, what) => { const e = d.createElement('div'); e.style.cssText = `position:absolute;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;-webkit-app-region:${what}`; return e }
  let was = '', due = 0
  const lay = () => {
    due = 0; const heads = find('[data-r=layer]')?.firstElementChild ? [] : [...document.querySelectorAll('header')].filter(e => e.checkVisibility() && e.getBoundingClientRect().top < 8), parts = []
    for (const h of heads) { parts.push([h, 'drag']); for (const e of document.querySelectorAll('header :is(button,a,input,nav,[data-act]), [data-r=panel-bar] :is(button,a,input,[data-act])')) if (e.checkVisibility()) parts.push([e, 'no-drag']) }
    const all = parts.map(([e, what]) => { const r = e.getBoundingClientRect(); return [{ x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) }, what] }).filter(p => p[0].width && p[0].y < 60)
    const now = JSON.stringify(all); if (now !== was) { was = now; bar.replaceChildren(...all.map(p => part(...p))) }
  }
  const again = () => { due ||= setTimeout(lay, 200) }
  new MutationObserver(again).observe(document.getElementById('root'), { childList: true, subtree: true }); addEventListener('resize', again); again()
}
