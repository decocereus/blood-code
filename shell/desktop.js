// What T3 Code's desktop app tells the page inside it, and what the page asks of it. What it means is decided in src/desktop.blood.
// The app may be older than this page, so everything is looked for before it is used. In a plain browser nothing here runs but the folders on the sidebar.
import { extra, hello } from './main.js'; import { art, worn } from './icon_art.js'; import { machines } from './link.js'
const app = window.bloodCode, doc = document.documentElement, find = s => document.querySelector(s), bridge = window.desktopBridge, on = (name, f) => { try { return bridge?.[name]?.(f) } catch (e) { console.warn('desktop', name, e) } }
const say = t => app.event('desk-cannot', '', t), quiet = p => { p?.catch?.(e => console.warn('desktop', e)) }
if (bridge) app.event('desk-on')

// The machine that is this computer: the app starts a server of its own, or knows the id of the one that runs here.
let near = ''
const seek = async () => { const env = await bridge.getHostEnvironmentId?.().catch(() => null) ?? '', all = await machines(), m = all.find(m => m.local) ?? all.find(m => m.id === env); near = m?.id ?? ''; app.event('desk-near', near, env) }
if (bridge) { hello.push(() => quiet(seek())); quiet(seek()); let n = 0; const wait = setInterval(() => { if (near || ++n > 24) clearInterval(wait); else quiet(seek()) }, 5000) }

// The menu. A paste as text comes in as a paste right after; T3 Code takes only its words, whatever else was copied.
let plain = 0
on('onMenuAction', a => { if (a === 'paste-as-text') { plain = Date.now() + 1000; quiet(bridge.pasteAsText?.()) } else app.event('desk-menu', a) })
addEventListener('keydown', e => { if (e.shiftKey && (e.metaKey || e.ctrlKey) && !e.altKey && e.code === 'KeyV') plain = Date.now() + 1000 }, true)
addEventListener('paste', e => {
  const armed = Date.now() <= plain; plain = 0; const t = e.clipboardData?.getData('text/plain'), box = e.target.closest?.('[data-input=draft]')
  if (!armed || !t || !box || !e.clipboardData.files.length) return; e.preventDefault(); e.stopPropagation(); if (box.pen) box.pen.paste(t); else document.execCommand('insertText', false, t)
}, true)

// The word about the quit keys stays a moment after a tap, so it can be read.
let quit, mode = ''
on('onQuitShortcut', e => { clearTimeout(quit); if (e.state === 'down') app.event('desk-quit', mode = e.mode); else if (mode === 'hold') quit = setTimeout(() => app.event('desk-quit'), 1200); else app.event('desk-quit') })

const full = is => doc.toggleAttribute('data-window-fullscreen', is === true)
if (bridge) { try { full(bridge.getWindowFullscreenState?.()) } catch { } on('onWindowFullscreenStateChange', full) }
// After sleep a socket may look open and be dead, so all of them are made anew.
on('onSystemResume', () => { extra.afresh?.(); extra.fleetAfresh?.() })

// Addresses open in the reader's own browser. The app refuses what is not one.
const out = async u => { try { if (await bridge.openExternal(u) === false) throw 0 } catch { say('Unable to open link.') } }
if (bridge?.openExternal) for (const k of ['panel-url', 'workOpen', 'talk-open', 'set-open']) { const was = extra[k]; extra[k] = v => /^(https?|mailto):/i.test(v) ? void out(v) : was?.(v) }

// Two fingers to the side go back and forward, as in a browser. Numbers and rules are T3 Code's.
const FAR = 120, LOCK = 8, SURE = 30, TAIL = 5, OUTSIDE = '[role="dialog"], [role="alertdialog"], [data-preview-panel-mode], [data-preview-viewport], [data-server-browser-surface]'
const upright = (x, y) => x + y >= SURE && x <= 2 * y
const coasts = d => { if (d.length < TAIL || d.some(v => v <= 0)) return false; const r = d.slice(1).map((v, i) => v / d[i]); return r.every(v => v >= .7 && v < 1) && Math.max(...r) - Math.min(...r) < .1 }
const slides = path => path.some(e => e instanceof Element && e.scrollWidth > e.clientWidth && /auto|scroll/.test(getComputedStyle(e).overflowX))
let g = null, disc
const show = () => {
  const back = g.way === 'back', b = g.box, k = Math.min(1, g.far / FAR), off = 100 - k * 50
  if (!disc) { disc = document.createElement('div'); disc.ariaHidden = 'true'; disc.className = 'pointer-events-none fixed z-100 overflow-hidden'; document.body.append(disc) }
  if (disc.way !== g.way || !disc.firstChild) { disc.way = g.way; disc.innerHTML = `<div class="absolute flex size-14 items-center rounded-full bg-muted text-foreground dark:bg-black dark:text-white ${back ? 'left-0 justify-end pr-2' : 'right-0 justify-start pl-2'}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${worn()}size-4 transition-opacity duration-100">${back ? art('arrow-left', '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>') : art('arrow-right', '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>')}</svg></div>` }
  Object.assign(disc.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' })
  const c = disc.firstChild; c.classList.remove('transition-[opacity,transform]', 'duration-200', 'ease-out'); c.style.cssText = `top:clamp(0px, calc(${g.y - b.top}px - 1.75rem), calc(100% - 3.5rem));opacity:1;transform:translateX(${back ? -off : off}%)`
  c.firstChild.classList.toggle('opacity-100', k >= 1); c.firstChild.classList.toggle('opacity-40', k < 1)
}
const hide = () => { const c = disc?.firstChild; if (!c || c.style.opacity === '0') return; c.classList.add('transition-[opacity,transform]', 'duration-200', 'ease-out'); c.style.opacity = 0; c.style.transform = `translateX(${disc.way === 'back' ? -100 : 100}%)` }
// A mouse wheel turned sideways counts whole notches, 120 each and less where the page is enlarged. Fingers rarely stay on those numbers.
const notch = e => { const one = 120 / ((() => { try { return bridge?.getWindowZoomFactor?.() } catch { } })() || 1), d = [e.wheelDeltaX || 0, e.wheelDeltaY || 0], n = d.map(v => Math.round(v / one)); return n.some(Boolean) && d.every((v, i) => Math.abs(v - n[i] * one) < 1.5) }
const lift = () => { if (g?.way && !g.wheel && g.far >= FAR) app.event('desk-menu', 'navigation.' + g.way); g = { no: true }; hide() }
const can = way => { const n = window.navigation; return !n || (way === 'back' ? n.canGoBack : n.canGoForward) }
if (/mac/i.test(navigator.platform)) {
  on('onTrackpadScrollBegin', () => { if (g?.no) g = null }); on('onTrackpadScrollEnd', () => { if (g?.way) lift(); g = null })
  if (bridge?.onTrackpadScrollBegin) addEventListener('wheel', e => {
    if (e.shiftKey) { if (g?.way) hide(); g = { no: true }; return }
    g ??= e.ctrlKey || e.deltaMode ? { no: true } : { path: e.composedPath(), y: e.clientY, x: 0, v: 0, wheel: true }
    if (g.no) return
    if (g.wheel && (e.deltaX || e.deltaY) && !notch(e)) g.wheel = false
    if (!g.way) {
      g.x += e.deltaX; g.v += e.deltaY; const x = Math.abs(g.x), v = Math.abs(g.v); if (x + v < LOCK) return
      const path = [...g.path, ...e.composedPath()], way = g.x < 0 ? 'back' : 'forward'
      if (x <= v || upright(x, v) || path.some(n => n instanceof Element && n.matches(OUTSIDE)) || slides(path) || !can(way)) { g = { no: true }; return }
      g = { way, wheel: g.wheel, far: x, d: [], x, v, y: g.y, box: find('[data-slot=sidebar-inset]')?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight } }
    } else {
      const d = g.way === 'back' ? -e.deltaX : e.deltaX; if (!e.deltaX && !e.deltaY) return lift()
      g.x += Math.abs(e.deltaX); g.v += Math.abs(e.deltaY); if (upright(g.x, g.v)) { g = { no: true }; return hide() }
      g.d = [...g.d.slice(1 - TAIL), d]; if (coasts(g.d)) return lift(); g.far = Math.max(0, g.far + d)
    }
    if (!g.wheel) show()
  }, { capture: true, passive: true })
}

// Folders held over the sidebar become projects; on the message box they become links to them. Files go on to menus.js.
const has = e => e.dataTransfer?.types.includes('Files'), side = e => e.target.closest?.('[data-slot=sidebar-container]'), path = f => { try { return bridge?.getPathForFile?.(f) ?? '' } catch { return '' } }
const sort = d => { const files = [], folders = []; for (const i of d.items) { if (i.kind !== 'file') continue; const f = i.getAsFile(); if (f) (i.webkitGetAsEntry?.()?.isDirectory ? folders : files).push(f) } return { files, folders } }
let over = false
const mark = e => { const s = e && side(e); if (!!s === over) return; over = !!s; const r = s?.getBoundingClientRect(); app.event('desk-over', '', r ? [r.x, r.y, r.width, r.height].map(Math.round).join(' ') : '') }
for (const k of ['dragenter', 'dragover']) addEventListener(k, e => { if (!has(e)) return; mark(e); if (side(e)) { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'copy' } }, true)
addEventListener('dragleave', e => { if (!e.relatedTarget) mark() }, true)
addEventListener('drop', e => {
  if (!has(e)) return; mark(); const at = side(e), { files, folders } = sort(e.dataTransfer)
  if (at) { e.preventDefault(); e.stopPropagation(); for (const f of folders) app.event('desk-folder', '', path(f) + '\n' + f.name); if (files.length) app.event('desk-files'); return }
  if (!folders.length) return
  e.preventDefault(); e.stopPropagation(); app.event('desk-put', '', folders.map(f => path(f) + '\n' + f.name).join('\0')); if (files.length) extra.hold?.(files)
}, true)
addEventListener('dragend', () => mark(), true)

// A file named in a message can be dragged out of the window as the file itself.
let let_go = false
addEventListener('pointerup', () => { let_go = true }, true); addEventListener('pointerdown', () => { let_go = false }, true)
addEventListener('dragstart', e => { const a = e.target.closest?.('a.chat-markdown-file-link'); if (!a || !bridge?.startFileDrag || !near) return; app.event('desk-drag', '', a.getAttribute('href')); if (dragged) { e.preventDefault(); e.stopPropagation(); carry(dragged); dragged = '' } }, true)
let dragged = ''
const carry = async v => { const wrong = 'Unable to drag file\nThe file is unavailable on this computer.'; try { if (!let_go && !await bridge.startFileDrag(JSON.parse(v)) && !let_go) say(wrong) } catch { if (!let_go) say(wrong) } }

// Letters no reader sees can carry words only a model reads, so a prompt from a link comes in without them.
const HIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B\u200C\u200E\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0D\uFEFF\uFFA0\uFFF0-\uFFFB\u{1BCA0}-\u{1BCA3}\u{1D173}-\u{1D17A}\u{E0000}-\u{E0FFF}]/gu
const face = c => { const n = c?.codePointAt(0); return n >= 0x1f000 && n <= 0x1faff || n >= 0x2190 && n <= 0x2bff || n === 0xfe0f }
const clean = raw => {
  if (raw === null) return { text: '', hidden: 0, wrong: '' }; if (raw.length > 8000) return { text: '', hidden: 0, wrong: 'This prompt is longer than 8,000 characters, so T3 Code did not open it.' }
  let hidden = 0; const seen = Array.from(raw.replace(/\r\n?|[\u2028\u2029]/g, '\n').replace(HIDDEN, () => { hidden++; return '' }))
  const text = seen.filter((c, i) => { if (c !== '\u200D') return true; const ok = face(seen[i - 1]) && face(seen[i + 1]); if (!ok) hidden++; return ok }).join('').trim()
  return { text, hidden, wrong: !text && hidden ? 'This prompt had only hidden characters, so it may be malicious. T3 Code did not open it.' : '' }
}
export const link = url => {
  let u; try { u = new URL(url) } catch { return say('Could not open the link\n' + url) }
  // An address of the app's own is not a web address to every browser, so what comes after // is read again as one.
  const web = /^https?:$/.test(u.protocol), w = web ? u : new URL(url.replace(/^[^:]+:\/*/, 'http://')), q = Object.fromEntries(w.searchParams), host = web ? u.host : url.replace(/^[^:]+:\/*/, '').split(/[/?#]/)[0].toLowerCase()
  let pair = ''; if (q.pairingUrl) try { const p = new URL(q.pairingUrl), h = p.searchParams.get('host'); pair = h ? new URL(/^https?:/.test(h) ? h : 'https://' + h).origin : p.origin } catch { return say('Could not add backend\nThat is not a pairing link.') }
  delete q.prompt
  app.event('desk-link', '', JSON.stringify({ url, scheme: u.protocol.slice(0, -1), host, origin: web ? u.origin : '', path: w.pathname.split('/').filter(Boolean).map(p => { try { return decodeURIComponent(p) } catch { return p } }), query: q, pair, asked: w.searchParams.has('prompt'), prompt: clean(w.searchParams.get('prompt')) }))
}
try { bridge?.webLinks?.onOpen?.(link); bridge?.appActivation?.onRequest?.(r => {
  if (r.platform && r.platform !== 'darwin' && /mac/i.test(navigator.platform)) return quiet(bridge.appActivation.complete({ version: 1, requestId: r.requestId, ok: false, code: 'platform-mismatch', message: `The command path is for ${{ win32: 'windows' }[r.platform] ?? r.platform}, but the desktop app's primary environment uses darwin. Cross-platform path mapping is not supported.` }))
  app.event('desk-folder', r.requestId, r.workspaceRoot)
}) } catch (e) { console.warn('desktop', e) }

const pick = async from => { try { return await bridge.pickFolder(from ? { initialPath: from } : undefined) } catch { say("Couldn't open the folder picker"); return null } }
Object.assign(extra, {
  'desk-ready': v => { quiet(bridge?.appActivation?.setReady?.(v.includes('folders'))); quiet(bridge?.webLinks?.setReady?.(v.includes('links'))) },
  'desk-answer': v => quiet(bridge?.appActivation?.complete?.(JSON.parse(v))),
  'desk-wake': () => queueMicrotask(() => app.event('desk-wake')),
  'desk-pick': async v => { const p = await pick(v); if (p) app.event('desk-picked', '', p) },
  'desk-pick-put': async v => { const p = await pick(v); if (p) app.event('desk-put', '', p + '\n') },
  'desk-drag': v => { dragged = v },
})

// What the app says of itself. It reads the login shell only after it started, so whether traces are allowed is asked again until it knows.
const say_of = n => { try { return bridge?.[n]?.() } catch (e) { console.warn('desktop', n, e) } }, platform = say_of('getClientPlatform') ?? ''
const facts = () => { const relay = say_of('getRelayTelemetryEnabled') ?? null; app.event('desk-facts', '', JSON.stringify({ branding: say_of('getAppBranding') ?? null, platform, paste: say_of('getPrimaryPasteEnabled') !== false, relay })); return relay !== null }
if (bridge && !facts() && bridge.getRelayTelemetryEnabled) { let n = 0; const ask = setInterval(() => { if (facts() || ++n > 24) clearInterval(ask) }, 5000) }
on('onWindowHiddenStateChange', hidden => app.event('desk-hidden', hidden ? '1' : ''))
// While this computer's server still updates its database, the page says how far it is. It is over when that server is ready: only then does the app
// give a token for it. Nothing to report is no end by itself, as a server that starts anew goes on with its update.
if (bridge?.getDatabaseMigrationProgress) {
  let was = ''
  const ready = () => { try { return bridge.getLocalEnvironmentEnabled?.() === false || (bridge.getLocalEnvironmentBootstraps?.() ?? []).some(e => e.id === 'primary' && e.bootstrapToken) } catch { return false } }
  const step = async () => {
    let p = null; try { p = await bridge.getDatabaseMigrationProgress() } catch (e) { console.warn('desktop', e) }
    const now = p ? JSON.stringify(p) : ''; if (now !== was) app.event('desk-moving', '', was = now)
    if (p || !ready()) setTimeout(step, p ? 1000 : 2000)
  }
  quiet(step())
}
// The middle button pastes on Linux unless the reader turned that off.
let middle = 0
addEventListener('mousedown', e => { if (e.button === 1 && doc.dataset.primaryPaste === 'off' && e.target.closest?.('[data-term]')) middle = Date.now() }, true)
addEventListener('paste', e => { if (Date.now() - middle < 1000 && e.target.closest?.('[data-term]')) { e.preventDefault(); e.stopImmediatePropagation() } middle = 0 }, true)
// Opens a microphone: the chosen one, or any when it is gone. A sound service that hangs hides every microphone on Linux, so it is started anew once and
// asked again. After T3 Code's requestMicrophone.ts.
export const openMic = async (id = '', signal) => {
  const media = navigator.mediaDevices, open = async () => {
    let s
    try { s = await media.getUserMedia({ audio: id ? { deviceId: { exact: id } } : true }) } catch (e) {
      if (!id || (e?.name !== 'OverconstrainedError' && e?.name !== 'NotFoundError')) throw e
      signal?.throwIfAborted(); s = await media.getUserMedia({ audio: true })
    }
    if (signal?.aborted) { s.getTracks().forEach(t => t.stop()); signal.throwIfAborted() }
    return s
  }
  try { return await open() } catch (e) {
    if (signal?.aborted || !(e instanceof DOMException) || (e.name !== 'NotFoundError' && e.name !== 'NotReadableError') || platform !== 'linux' || !await bridge?.restartAudioService?.().catch(() => false)) throw e
    signal?.throwIfAborted(); return open()
  }
}
const waits = new Map()
Object.assign(extra, {
  'desk-menu-show': async v => { let id = null, key = ''; try { const m = JSON.parse(v); key = m.key; id = await bridge.showContextMenu(m.items, { x: m.x, y: m.y }, 'mouse') } catch (e) { console.warn('desktop', e) } app.event('desk-menu-took', id ?? '', key) },
  // Each sign-in page has a key, which everything said of it names. One that is given up stays known until the app is done waiting for it, however long
  // that takes and even when the app refuses to stop: only then is it over, and what came of it is not told.
  'desk-auth-open': async v => {
    let key = '', wait, back
    try {
      const m = JSON.parse(v); key = m.key
      if (!bridge?.receiveProviderAuthCallback) return void extra['auth-open']?.(m.url)
      waits.set(key, wait = { off: false }); back = await bridge.receiveProviderAuthCallback(m.url)
    } catch (e) { if (!wait?.off) console.warn('desktop', e) }
    waits.delete(key); app.event(wait?.off ? 'desk-auth-stopped' : back ? 'desk-auth-back' : 'desk-auth-failed', key, back ?? '')
  },
  'desk-auth-stop': async v => {
    try {
      const { key, url } = JSON.parse(v), wait = waits.get(key)
      if (!wait) return void app.event('desk-auth-stopped', key)
      wait.off = true; await bridge.cancelProviderAuthCallback?.(url)
    } catch (e) { console.warn('desktop', e) }
  },
  'desk-snap-plan': async v => { try { app.event('desk-snap-plan', '', JSON.stringify(await bridge.previewSnapShotConfig(JSON.parse(v)) ?? null)) } catch (e) { app.event('desk-snap-plan-not', '', e instanceof Error ? e.message : '') } },
  'desk-snap-apply': async id => { try { app.event('desk-snap-applied', '', JSON.stringify(await bridge.applySnapShotConfig(id))) } catch (e) { app.event('desk-snap-apply-not', '', e instanceof Error ? e.message : '') } },
})

// The rest of what the app offers, after the links above are in place.
import('./app_own.js'); import('./ports.js'); import('./ssh_ask.js'); import('./edit_far.js'); import('./ssh.js'); import('./browser_who.js'); import('./popout.js')
