// Reads replies aloud, with a voice of this device or one a machine makes, and marks the word that is spoken. What the buttons say is in src/settings_aloud.blood.
import { extra } from './main.js'; import { api, apiAt, baseAt } from './link.js'
const app = window.bloodCode, doc = document.documentElement, find = s => document.querySelector(s), tick = 50, SAMPLE = 'read-aloud-preview'
const later = f => queueMicrotask(f), tell = (n, id, v) => later(() => app.event(n, id ?? '', v ?? ''))
export const want = { set: null, here: '' }
// How the words are said.
const MARKS = /["'”’“)\]）」』]*(?:[ \u00a0\u202f]*»["'”’)\]]*)?/u.source, ENDED = new RegExp(`[.!?؟۔।॥…:;。！？：；]${MARKS}$`, 'u'), BREAK = new RegExp(`(?:[.!?۔।॥]${MARKS})(?=\\s)|[。！？]["'”’）」』]?`, 'gu'), START = new RegExp(`[.!?۔।॥]${MARKS}\\s+|[。！？]["'”’）」』]?\\s*|\\n`, 'gu')
const KEYS = { '⌘': 'Command', '⌥': 'Option', '⇧': 'Shift', '⌃': 'Control', '⎋': 'Escape', '⏎': 'Return', '↵': 'Return', '↩': 'Return', '⌤': 'Enter', '⌫': 'Delete', '⌦': 'Forward Delete', '⇥': 'Tab', '⇪': 'Caps Lock', '⇞': 'Page Up', '⇟': 'Page Down', '↑': 'Up', '↓': 'Down', '←': 'Left', '→': 'Right' }, KEY = /[⌘⌥⇧⌃]+[↑↓←→]?|[⎋⏎↵⌤⌫⌦⇥⇪⇞⇟]|↩(?!\uFE0F)/gu
const MUTE = 'svg, button, [role=button], [data-thread-find-ignore], [aria-hidden=true], [data-footnote-ref], [data-footnote-backref], .sr-only, img', BLOCK = 'p, li, h1, h2, h3, h4, h5, h6, tr, pre', OWN = 'a, button, input, textarea, select, summary, label, pre, [role=button], [role=link], [contenteditable=true]'
const run = (t = '', m = []) => ({ t, m }), join = l => run(l.map(r => r.t).join(''), l.flatMap(r => r.m)), added = t => run(t, Array(t.length).fill(null))
const over = (t, node, from, to) => run(t, Array.from({ length: t.length }, (_, i) => [node, from + Math.floor(i * (to - from) / t.length)]))
const plain = (node, from = 0, to = node.length) => run(node.data.slice(from, to), Array.from({ length: to - from }, (_, i) => [node, from + i]))
// Emoji are said by name. The names are fetched for the first reply that has some.
const EMOJI = /\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3|\p{Extended_Pictographic}[\uFE0F\p{Emoji_Modifier}]*(?:\u200D\p{Extended_Pictographic}[\uFE0F\p{Emoji_Modifier}]*)*/gu
let faces; const learn = async t => { if (faces || !/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u.test(t)) return; try { faces = new Map((await (await fetch(new URL('./emoji.txt', import.meta.url))).text()).split('\n').map(l => l.split('\t'))) } catch { } }
const face = e => faces?.get(Array.from(e.replace(/[\uFE0F\u{1F3FB}-\u{1F3FF}]/gu, ''), c => c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join('-'))
const named = node => { const out = []; for (const k of node.data.matchAll(KEY)) out.push([k.index, k[0], Array.from(k[0], c => KEYS[c]).join(' ')]); if (!node.parentElement?.closest('code')) for (const k of node.data.matchAll(EMOJI)) { const n = face(k[0]); if (n) out.push([k.index, k[0], n]) } return out.sort((a, b) => a[0] - b[0]) }
const said = node => { const out = []; let at = 0; for (const [i, k, n] of named(node)) { if (i < at) continue; out.push(plain(node, at, i), added(' '), over(n, node, i, i + k.length), added(' ')); at = i + k.length } out.push(plain(node, at)); return join(out) }
// An address is said by its place, not letter by letter.
export const spoken = href => {
  const m = /^https?:\/\/(?:[^@/?#]*@)?(\[[0-9a-f.:]*\]|[^/?#:[\]]+)(?::\d*)?(\/[^?#]*)?([?#].*)?$/i.exec(href); if (!m) return href
  const host = m[1].toLowerCase().replace(/^www\./, ''), path = (m[2] ?? '').split('/').filter(Boolean), site = { 'github.com': 'GitHub', 'gitlab.com': 'GitLab' }[host], open = s => { try { return decodeURIComponent(s) } catch { return s } }
  if (site && path.length) {
    const dash = site === 'GitLab' ? path.indexOf('-') : -1, project = dash > 0 ? path.slice(0, dash) : site === 'GitLab' ? path : path.slice(0, 2), [kind, id, ...rest] = dash > 0 ? path.slice(dash + 1) : path.slice(project.length), repo = project.at(-1)
    const name = { pull: 'pull request', merge_requests: 'merge request', issues: 'issue', commit: 'commit' }[kind]
    if (name && id) return `${repo} ${name} ${kind === 'commit' ? id.slice(0, 7) : id}`
    return kind === 'blob' && rest.length ? `${open(rest.at(-1))} in ${repo}` : `${repo} on ${site}`
  }
  return m[3] || path.length !== 1 || `${host}/${path[0]}`.length > 32 ? host : `${host}/${open(path[0])}`
}
const texts = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) out.push(w.currentNode); return out }
const chip = a => {
  const all = texts(a.querySelector('[data-slot=context-chip-label]') ?? a), node = all[0]; if (!node) return run()
  const lines = / · L(\d+)(?:–(\d+))?/.exec(all.map(t => t.data).join(''))?.slice(1).filter(Boolean) ?? [], name = (a.dataset.id ?? '').replace(/:\d+$/, '').split(/[\\/]/).at(-1), at = node.data.indexOf(name), parts = [at < 0 ? plain(node) : plain(node, at, at + name.length)]
  lines.forEach((n, i) => { const host = all.find(t => t.data.lastIndexOf(n) >= (t === node ? Math.max(0, at) + name.length : 0)), p = host ? host.data.lastIndexOf(n) : -1; parts.push(added(i ? ' to ' : lines.length > 1 ? ' lines ' : ' line '), p < 0 ? added(n) : plain(host, p, p + n.length)) })
  return join(parts)
}
const inline = n => {
  if (n.nodeType === 3) return said(n)
  if (n.nodeType !== 1) return run()
  if (n.localName === 'br') return added('\n')
  if (n.matches('.chat-markdown-file-link')) return chip(n)
  if (n.matches(MUTE)) return run()
  if (n.localName === 'a') { const t = n.textContent.trim(), h = n.getAttribute('href') ?? '', all = texts(n); if (all.length === 1 && /^https?:/.test(h) && [t, 'http://' + t, 'https://' + t].some(x => x === h || x + '/' === h)) return join([added(' '), over(spoken(h), all[0], 0, all[0].length), added(' ')]) }
  return join([...n.childNodes].map(inline))
}
// The reply as it is said, and for each letter the place in the page it stands for.
export const speech = (root, skip = true) => {
  const text = [], map = [], blocks = []; let size = 0
  const push = r => { text.push(r.t); size += r.t.length; for (const x of r.m) map.push(x) }
  const speak = (r, el) => {
    let from = -1
    for (let a = 0; a <= r.t.length;) {
      let b = r.t.indexOf('\n', a); if (b < 0) b = r.t.length
      let t = '', m = []
      for (let i = a; i < b; i++) { const c = r.t[i], gap = /\s/.test(c); if (gap && (!t || t.endsWith(' '))) continue; if (/[,.;:!?…]/.test(c) && t.endsWith(' ') && !m.at(-1) && (i + 1 >= b || /\s/.test(r.t[i + 1]))) { t = t.slice(0, -1); m.pop() } t += gap ? ' ' : c; m.push(r.m[i]) }
      if (t.endsWith(' ')) { t = t.slice(0, -1); m.pop() }
      if (t) { if (size) push(added('\n')); if (from < 0) from = size; push(run(t, m)); if (!ENDED.test(t)) push(added('.')) }
      a = b + 1
    }
    if (from >= 0) blocks.push({ from, to: size, el })
  }
  const visit = el => {
    if (el.matches('.chat-markdown-codeblock')) { const code = el.querySelector('pre'); if (!skip && code && el.dataset.language !== 'mermaid') speak(join(texts(code).map(n => plain(n))), code); return }
    if (el.matches('p, h1, h2, h3, h4, h5, h6')) return speak(inline(el), el)
    if (el.localName === 'tr') return speak(join([...el.children].map(inline).filter(r => r.t.trim()).flatMap((r, i) => i ? [added(', '), r] : [r])), el)
    if (el.matches(MUTE)) return
    let own = []; const done = () => { if (own.length) speak(join(own), el); own = [] }
    for (const c of el.childNodes) { if (c.nodeType === 1 && (c.matches(BLOCK + ', ul, ol, table, thead, tbody, blockquote, div, section, details, hr') || c.querySelector(BLOCK))) { done(); visit(c) } else if (c.nodeType === 1 || c.nodeType === 3) own.push(inline(c)) }
    done()
  }
  visit(root); return { text: text.join(''), map, blocks }
}
export const cut = (text, most) => {
  const out = []; let rest = text.trim(), at0 = text.length - text.trimStart().length
  while (rest.length > most) { let at = 0; for (const m of rest.slice(0, most + 1).matchAll(BREAK)) { const e = m.index + m[0].length; if (e <= most) at = e } if (!at) at = rest.slice(0, most).lastIndexOf(' '); if (at <= 0) at = most; if (/[\uD800-\uDBFF]/.test(rest[at - 1])) at--; out.push({ at: at0, text: rest.slice(0, at).trim() }); const next = rest.slice(at); rest = next.trim(); at0 += at + next.length - next.trimStart().length }
  if (rest) out.push({ at: at0, text: rest }); return out
}
export const wordAt = (t, i) => { let a = Math.max(0, Math.min(i, t.length)); while (a < t.length && /\s/.test(t[a])) a++; let b = a; while (a > 0 && !/\s/.test(t[a - 1])) a--; while (b < t.length && !/\s/.test(t[b])) b++; return { start: a, end: b } }
const sentence = (t, at) => { let a = 0; for (const m of t.slice(0, at).matchAll(START)) a = m.index + m[0].length; return at - a > 400 ? at : a }

// Voices. Each plays one piece: play, pause, stop, done, words(f), and where it can, seek, speed and levels.
const apple = /AppleWebKit\//.test(navigator.userAgent) && !/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(navigator.userAgent) && /iPhone|iPad|iPod|Mac/.test(navigator.userAgent)
// Voices that said which word they are at.
const worded = new Set()
// Where each sentence ends, after the space that follows it. The last end is the end of the text.
const stops = t => { const out = []; for (const m of t.matchAll(START)) { const e = m.index + m[0].length; if (e < t.length && t.slice(out.at(-1) ?? 0, e).trim()) out.push(e) } return [...out, t.length] }
// On Linux Chromium stays silent after a pause, or skips the rest. There a pause ends the speech, and playing starts again at the word it was at.
const mute = /Linux(?!; Android)/.test(navigator.userAgent)
const device = (text, set) => {
  if (!('speechSynthesis' in window)) throw Error('System voices are not available in this browser.')
  const heard = new Set(), who = JSON.stringify([set.voice, set.language]), voice = speechSynthesis.getVoices().find(v => v.voiceURI === set.voice) ?? null
  // Chrome drops the events of what nothing holds on to, so every piece is kept.
  const kept = []; let ok, no, on = false, spot = 0, sent = 0, over = false, turn = 0; const done = new Promise((a, b) => { ok = a; no = b })
  // Not every voice says which word it is at. Until this one has, it gets a sentence at a time: the ones it finished tell where it is.
  const ends = worded.has(who) ? [text.length] : stops(text)
  const say = to => {
    const from = sent, mine = turn, u = new SpeechSynthesisUtterance(text.slice(from, to)); sent = to
    u.rate = apple && set.speed > 1 ? 1 + (Math.min(set.speed, 4) - 1) / 3 : set.speed; if (set.language && set.language !== 'auto') u.lang = set.language; u.voice = voice
    u.onend = () => { if (over || mine !== turn) return; spot = to; if (to === text.length) ok(); else if (sent === to) for (const e of ends) if (e > to) say(e) }
    u.onerror = () => { if (!over && mine === turn) no(Error('The system voice could not read this response.')) }
    u.onboundary = e => { if (over || mine !== turn || e.name !== 'word') return; worded.add(who); spot = from + e.charIndex; const w = wordAt(text, spot); for (const f of heard) f(w); if (sent < text.length) say(text.length) }
    kept.push(u); speechSynthesis.speak(u)
  }
  return { play: async () => { speechSynthesis.resume(); if (!on) { on = true; say(ends.find(e => e > sent) ?? text.length) } }, pause: () => { if (!mute) return speechSynthesis.pause(); turn += 1; speechSynthesis.cancel(); kept.length = 0; sent = wordAt(text, spot).start; on = false }, stop: () => { over = true; speechSynthesis.cancel(); kept.length = 0; ok() }, done, spot: () => wordAt(text, spot).start, words: f => { heard.add(f) } }
}
const WHY = { 'missing-key': n => `Add your ${n} API key in Settings → Voice.`, 'unreadable-key': n => `Unlock the API key vault on the selected environment. No text was sent to ${n}.`, 'key-changed': n => `The ${n} API key changed. Start reading again.`, 'rejected-key': n => `${n} rejected the API key. Check its permissions and billing.`, 'rate-limit': n => `${n} reached a usage limit. Try again later.`, 'model-unavailable': n => `Choose an available ${n} speech model in Settings → Voice.`, 'missing-model': () => 'Download a local speech model in Settings → Voice.', unavailable: n => `${n} could not generate speech. Try again later.` }
const NAMES = { local: 'Local model', xai: 'Grok TTS', openrouter: 'OpenRouter', elevenlabs: 'ElevenLabs' }, lost = 'Connect to the read-aloud environment selected in Settings → Voice.'
const far = set => !want.here || !set.environmentId || set.environmentId === want.here ? null : set.environmentId
const ask = async (set, path, body, signal) => {
  const o = { method: body ? 'POST' : 'GET', signal, ...(body ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) }, r = await (far(set) ? apiAt(far(set), path, o) : api(path, o)); if (r.ok) return r.status === 204 ? null : r.json()
  const e = await r.json().catch(() => ({})); throw Error(WHY[e.reason]?.(NAMES[e.provider ?? set.provider]) ?? (typeof e.message === 'string' && e.message ? e.message : `The machine answered ${r.status}.`))
}
let warmed = {}
export const warm = () => { const s = want.set; if (s?.provider !== 'local') return; const k = s.environmentId + s.model; if (Date.now() - (warmed[k] ?? 0) < 240_000) return; warmed[k] = Date.now(); ask(s, '/api/voice/synthesis/local/prepare', { model: s.model ?? '' }).catch(() => { delete warmed[k] }) }
const ease = (a, b) => b + (a - b) * Math.exp(-tick / (b > a ? 75 : 200))
const guess = (text, long) => { const w = [...text.matchAll(/\S+/g)], size = w.map(([x]) => x.length + 1 + (/[.!?。！？]$/u.test(x) ? 4 : /[,;:，、；：]$/u.test(x) ? 2 : 0)), all = size.reduce((a, b) => a + b, 0); let t = 0; return w.map((m, i) => { const startSeconds = t / all * long; t += size[i]; return { start: m.index, end: m.index + m[0].length, startSeconds, endSeconds: t / all * long } }) }
// Safari lets only the sound play that a click started. So one sound serves every piece, and the click starts it with a moment of silence.
const HUSH = 'data:audio/wav;base64,UklGRiUAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQEAAACA'
let sound
const prime = () => { const a = sound ??= new Audio(); if (a.onended || typeof a.captureStream === 'function') return; a.src = HUSH; a.play().catch(() => { }) }
const made = async (text, set, signal, from, shelf) => {
  const root = `/api/voice/synthesis/${set.provider}`, list = await (shelf.list ??= ask(set, root + '/models', null, signal)); if (list.error) throw Error(list.error)
  const model = set.model || list.defaultModel, one = list.models?.find(m => m.id === model), { token } = await ask(set, root + '/stream', { text, model, voice: set.voice ?? '', speed: set.speed, language: set.language ?? 'auto', ...(from ? { from } : {}) }, signal)
  // Ends a stopped reading at once: a tunnel tells the machine late that nobody listens. One that does not know this answers 404 and ends it by itself.
  const end = () => { const path = '/api/voice/synthesis/audio?token=' + encodeURIComponent(token); (far(set) ? apiAt(far(set), path, { method: 'POST' }) : api(path, { method: 'POST' })).catch(() => { }) }
  if (signal.aborted) end(); else signal.addEventListener('abort', end, { once: true })
  const made = (one?.speedAppliedByProvider ?? list.speedAppliedByProvider) ? set.speed : 1, src = at => { const u = new URL('/api/voice/synthesis/audio', baseAt(far(set))); u.searchParams.set('token', token); if (at) u.searchParams.set('at', at); return u.href }
  signal.throwIfAborted(); const a = sound ??= new Audio(), quit = new AbortController(), heard = new Set(), measured = typeof a.captureStream !== 'function'; let ok, no, opens = 0, words = [], levels = [], rough = false, now = -1, timer
  const done = new Promise((x, y) => { ok = x; no = y }); a.crossOrigin = 'anonymous'; a.src = src(); a.defaultPlaybackRate = a.playbackRate = set.speed / made; a.onended = ok; a.onerror = () => no(Error('Could not play the generated speech.'))
  const step = () => {
    clearTimeout(timer); if (quit.signal.aborted) return; const t = opens + a.currentTime; let i = words.length - 1; while (i >= 0 && words[i].startSeconds > t + .06) i--
    if (i !== now) { now = i; for (const f of heard) f(words[i] ?? null) } const next = words[i + 1]; if (!a.paused && next) timer = setTimeout(step, Math.max(0, (next.startSeconds - .06 - t) / Math.max(a.playbackRate, .1) * 1000))
  }
  for (const n of ['play', 'playing', 'pause', 'seeked', 'ratechange', 'waiting']) a.addEventListener(n, step, { signal: quit.signal })
  ; (async () => { const got = []; for (; ;) { const t = await ask(set, '/api/voice/synthesis/timings', { token, after: got.length, ...(measured ? { levelsAfter: levels.length } : {}) }, quit.signal); got.push(...t.words); levels.push(...(t.levels ?? [])); words = got; if (t.done && !got.length && t.durationSeconds) { words = guess(text, t.durationSeconds); rough = true } step(); if (t.done) return } })().catch(() => { })
  return {
    play: () => a.play(), pause: () => a.pause(), done, words: f => { heard.add(f); step() }, speed: v => { a.defaultPlaybackRate = a.playbackRate = v / made; step() },
    stop: () => { quit.abort(); clearTimeout(timer); ok(); if (a.onended !== ok) return; a.onended = a.onerror = null; a.pause(); a.removeAttribute('src'); a.load() },
    seek: at => { if (rough) return false; const w = words.find(w => w.end > at); if (!w || w.start < wordAt(text, at).start) return false; const t = w.startSeconds, r = a.seekable; let can = false; for (let i = 0; i < r.length; i++) can ||= r.start(i) <= t - opens && t - opens <= r.end(i); if (can) a.currentTime = t - opens; else { const on = !a.paused; opens = t; a.src = src(t); if (on) a.play().catch(() => { }) } step(); return true },
    levels: f => measured ? near(() => a.paused ? 0 : (levels.findLast(l => l.seconds <= opens + a.currentTime)?.level ?? 0), f) : hear(a, f),
  }
}
const near = (get, f) => { let v = 0; const t = setInterval(() => f(v = ease(v, get())), tick); return () => clearInterval(t) }
// How loud it is, from a copy of the sound, so playing never depends on the measuring.
const hear = (a, f) => {
  let stream, ctx, ear, from, track; const data = new Float32Array(1024), get = () => { if (a.paused) return 0; stream ??= a.captureStream(); const t = stream.getAudioTracks().findLast(t => t.readyState === 'live'); if (!t) return 0; if (!ctx) { ctx = new AudioContext(); ear = ctx.createAnalyser(); ear.fftSize = 1024 } if (t !== track) { from?.disconnect(); from = ctx.createMediaStreamSource(new MediaStream([t])); from.connect(ear); track = t } ear.getFloatTimeDomainData(data); return Math.min(1, Math.sqrt(data.reduce((x, y) => x + y * y, 0) / 1024) * 8) || 0 }
  const end = near(() => { try { return get() } catch { return 0 } }, f); return () => { end(); from?.disconnect(); ctx?.close(); for (const t of stream?.getTracks() ?? []) t.stop() }
}

// The reading itself. One at a time.
let state = { id: null, status: 'idle' }, job = null, asked = 0
const publish = (id, status, why = '') => { state = { id, status }; doc.toggleAttribute('data-read-aloud-highlights', status !== 'idle' && status !== 'error'); tell('aloud', id, status === 'error' ? 'error\t' + why : status); if (status === 'loading') requestAnimationFrame(() => bars(0)) }
const bars = v => { const b = find('[data-aloud-level]'); if (!b) return; const l = bars.l ??= Array(24).fill(0); l.shift(); l.push(v); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; [...b.children].forEach((e, i) => { const x = l[i] ?? 0; e.style.opacity = .3 + x * .55; e.style.transform = `scaleY(${calm ? .4 : Math.max(.2, x)})` }) }
const release = () => { const j = job; job = null; if (j) { j.quit.abort(); j.quiet?.(); j.wake?.(); const v = j.voice; j.voice = null; v?.stop() } bars.l = null; mark(null) }
export const stop = () => { asked++; release(); if (state.status !== 'idle') publish(null, 'idle') }
const root = id => find(`[data-r="text:${CSS.escape(id)}"], [data-cite-source="${CSS.escape(id)}"]`)
export const start = async (id, o = {}) => {
  const mine = ++asked, set = o.set ?? want.set; if (!set || set.provider === 'off') return
  if (set.provider !== 'system') prime()
  const el = root(id); if (el && !o.talk) { await learn(el.textContent); if (mine !== asked) return } const talk = o.talk ?? (o.text !== undefined ? { text: o.text, map: [], blocks: [] } : el && speech(el, set.skipCodeBlocks !== false)); if (!talk?.text) return
  const held = o.held && job?.held; release(); if (mine !== asked) return
  const at = o.at ?? 0, lead = o.word && set.provider !== 'system' ? sentence(talk.text, at) : at, list = cut(talk.text.slice(lead), set.provider === 'system' ? 3500 : 32000).map(c => ({ ...c, at: lead + c.at })); if (!list.length) return
  const j = job = { id, set, talk, quit: new AbortController(), held, spot: at, shelf: {} }
  const wait = () => j.held ? new Promise(r => { j.wake = r }).then(() => { j.wake = null }) : null
  try {
    for (const c of list) {
      publish(id, j.held ? 'paused' : 'loading'); const from = Math.max(0, Math.min(at, c.at + c.text.length) - c.at); j.spot = c.at + from
      const v = j.set.provider === 'system' ? device(c.text, j.set) : await made(c.text, j.set, j.quit.signal, from, j.shelf); if (job !== j) { v.stop(); return }
      j.voice = v; j.from = c.at; j.begin = c.at + from; j.end = c.at + c.text.length; v.done.catch(() => { })
      v.words(w => { if (job !== j) return; if (w) j.spot = c.at + w.start; mark(w && { start: c.at + w.start, end: c.at + w.end }) }); j.quiet = v.levels?.(bars)
      await wait(); if (job !== j) return
      for (; ;) { j.starting = true; await v.play(); j.starting = false; if (job !== j) return; if (!j.held) break; v.pause(); await wait(); if (job !== j) return }
      publish(id, 'playing'); await v.done; if (job !== j) return; j.quiet?.(); j.quiet = null; mark(null); j.voice = null; v.stop()
    }
    if (job === j) { release(); publish(null, 'idle') }
  } catch (e) { if (job !== j) return; release(); publish(id, 'error', e?.name === 'NotAllowedError' ? 'The browser did not allow sound. Click once more.' : e?.message || 'Could not read this response.') }
}
// Reads from a place in the page on.
export const readFrom = async (id, node, offset) => {
  const el = root(id), mine = ++asked; if (!el) return; await learn(el.textContent); if (mine !== asked) return; const talk = speech(el, want.set?.skipCodeBlocks !== false)
  const at = talk.map.findIndex(m => m && (m[0] === node ? m[1] >= offset : node.compareDocumentPosition(m[0]) & 4)); start(id, at < 0 ? {} : { at: wordAt(talk.text, at).start, word: true, talk })
}
export const pause = () => { if (!job || !['playing', 'loading'].includes(state.status)) return; job.held = true; publish(job.id, 'paused'); if (!job.starting) job.voice?.pause() }
export const resume = async () => {
  const j = job; if (!j || state.status !== 'paused') return; j.held = false; publish(j.id, 'loading'); if (j.wake) { j.wake(); return } if (j.starting || !j.voice) return
  try { j.starting = true; await j.voice.play(); j.starting = false; if (job !== j) return; if (j.held) j.voice.pause(); else publish(j.id, 'playing') } catch { if (job === j) { release(); publish(j.id, 'error', 'Could not resume speech.') } }
}
const seek = at => { const j = job; if (!j) return; const w = wordAt(j.talk.text, at).start; if (w >= j.begin && w < j.end && j.voice?.seek?.(w - j.from)) return; start(j.id, { at: w, word: true, set: j.set, talk: j.talk }) }
export const speed = v => { const j = job; if (!j) return; j.set = { ...j.set, speed: v }; if (j.voice?.speed) j.voice.speed(v); else { if (j.voice?.spot) j.spot = j.from + j.voice.spot(); start(j.id, { at: j.spot, word: true, held: true, set: j.set, talk: j.talk }) } }

// Marks in the page: the paragraph, the word in it, and the word a click would read from.
const can = typeof Highlight !== 'undefined' && CSS.highlights, ink = {}
if (can) for (const [k, p] of [['block', -2], ['word', -1], ['hover', 0]]) { ink[k] = new Highlight(); ink[k].priority = p; CSS.highlights.set('t3-read-aloud-' + k, ink[k]) }
let word = null, seat = null, moved = 0, over_ = 0, away = '', spotted = null
const span = (map, a, b) => { while (a < b && !map[a]) a++; while (b > a && !map[b - 1]) b--; if (a >= b) return null; const r = document.createRange(); r.setStart(map[a][0], map[a][1]); r.setEnd(map[b - 1][0], Math.min(map[b - 1][1] + 1, map[b - 1][0].length)); return r }
const gone = v => { if (v !== away) { away = v; tell('aloud-away', '', v) } }
const look = () => { if (!word) return gone(''); if (!spotted?.startContainer.isConnected || !seat) return gone(away || 'below'); const r = spotted.getBoundingClientRect(), v = seat.getBoundingClientRect(); gone(r.bottom < v.top ? 'above' : r.top > v.bottom ? 'below' : '') }
const watch = e => { if (e === seat) return; for (const [n, f] of [['wheel', hand], ['touchmove', hand], ['keydown', hand], ['pointerdown', hand], ['scroll', slid]]) { seat?.removeEventListener(n, f); e?.addEventListener(n, f, { passive: true }) } seat = e }
const hand = e => { if (e.type === 'keydown' && !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) return; if (e.type === 'pointerdown' && e.target !== seat) return; moved = performance.now() }, slid = () => { if (can) ink.hover.clear(); look() }
function mark(w) {
  word = w; if (can) { ink.block.clear(); ink.word.clear() } const j = job; if (!w || !j) { if (!j) { if (can) ink.hover.clear(); moved = 0; watch(null); spotted = null; gone('') } return }
  // The row was drawn again: the same words stand in new places.
  const el = root(j.id); if (el && (j.talk.map.find(Boolean)?.[0].isConnected !== true)) { const t = speech(el, j.set.skipCodeBlocks !== false); if (t.text === j.talk.text) j.talk = t }
  const { map, blocks } = j.talk, b = blocks.find(b => b.from <= w.start && w.start < b.to), br = b && el && span(map, b.from, b.to), wr = el && span(map, w.start, w.end); if (can) { if (br) ink.block.add(br); if (wr) ink.word.add(wr) }
  spotted = wr ?? br ?? null; if (el) { let s = el; while (s && !/auto|scroll/.test(getComputedStyle(s).overflowY)) s = s.parentElement; watch(s) } if (spotted) follow(spotted); look()
}
function follow(r, force) {
  if (!seat || (!force && performance.now() - over_ < 1500)) return; const b = r.getClientRects()[0] ?? r.getBoundingClientRect(), v = seat.getBoundingClientRect(); if (!b.width && !b.height) return
  if (moved && !force) { if (performance.now() - moved < 3000 || b.bottom < v.top || b.top > v.bottom) return; moved = 0 }
  if (b.top >= v.top + v.height * .2 && b.bottom <= v.top + v.height * .8) return
  seat.scrollBy({ top: b.top - (v.top + v.height * .4), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
const back = () => { if (!job) return; moved = 0; const el = root(job.id); if (spotted?.startContainer.isConnected) return follow(spotted, true); el ? el.scrollIntoView({ block: 'center' }) : tell('aloud-show', job.id) }
// The word under the pointer, as a place in what is said.
const under = e => {
  const el = job && root(job.id); if (!el || !(e.target instanceof Element) || !el.contains(e.target) || e.target.closest(OWN) || e.target.closest(MUTE)) return null
  const c = document.caretPositionFromPoint?.(e.clientX, e.clientY), k = c ? { node: c.offsetNode, at: c.offset } : (r => r && { node: r.startContainer, at: r.startOffset })(document.caretRangeFromPoint?.(e.clientX, e.clientY)); if (k?.node.nodeType !== 3) return null
  const { start: a, end: b } = wordAt(k.node.data, k.at); if (a === b) return null; const r = document.createRange(); r.setStart(k.node, a); r.setEnd(k.node, b); const x = r.getBoundingClientRect(); if (e.clientX < x.left || e.clientX > x.right || e.clientY < x.top || e.clientY > x.bottom) return null
  return { r, at: job.talk.map.findIndex(m => m && m[0] === k.node && m[1] >= a) }
}
document.addEventListener('pointermove', e => { if (!job || !can) return; const u = under(e), el = root(job.id); ink.hover.clear(); if (u) ink.hover.add(u.r); over_ = u ? performance.now() : 0; if (el) el.style.cursor = u ? 'pointer' : '' }, { passive: true })
document.addEventListener('click', e => { if (!job || e.defaultPrevented || e.button || e.detail > 1 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !getSelection().isCollapsed) return; const u = under(e); if (u && u.at >= 0) return seek(u.at); const el = root(job.id), p = e.target instanceof Element && el?.contains(e.target) && !e.target.closest(OWN) ? e.target.closest(BLOCK) : null, b = p && job.talk.blocks.find(b => b.el === p); if (b) start(job.id, { at: b.from, set: job.set, talk: job.talk }) })
document.addEventListener('click', e => { if (e.target.closest?.('[data-act="aloud-toggle"],[data-act="aloud-sample"]') && !['system', 'off', undefined].includes(want.set?.provider)) prime() }, true)
// A film or a sound in the page has the word.
document.addEventListener('play', () => pause(), true)
extra.aloud = v => later(() => {
  const [act, id, more] = JSON.parse(v)
  if (act === 'toggle') { if (state.id === id && ['playing', 'loading'].includes(state.status)) stop(); else if (state.id === id && state.status === 'paused') resume(); else start(id) }
  else if (act === 'hold') state.status === 'paused' ? resume() : pause()
  else if (act === 'stop') stop()
  else if (act === 'speed') speed(+more)
  else if (act === 'back') back()
  else if (act === 'here') { want.here = id; warm() }
  else if (act === 'sample') { if (state.id === SAMPLE && state.status !== 'error') stop(); else { start(SAMPLE, { text: more }); const t = setInterval(() => { if (find('[data-act="aloud-sample"]') && state.id === SAMPLE) return; clearInterval(t); if (state.id === SAMPLE) stop() }, 400) } }
  else if (act === 'voices') { if (!('speechSynthesis' in window)) return tell('aloud-voices', '', '[]'); const go = () => tell('aloud-voices', '', JSON.stringify(speechSynthesis.getVoices().map(v => ({ id: v.voiceURI, name: v.name })))); go(); if (!extra.aloud.on) { extra.aloud.on = true; speechSynthesis.addEventListener('voiceschanged', go) } }
})
// Asks a machine about voices and keys. The answer comes back as `aloud-got`, a refusal as `aloud-no`.
extra['aloud-ask'] = v => later(async () => {
  const [name, place, path, body] = JSON.parse(v), id = place && want.here && place !== want.here ? place : null; let send = body, paste
  // OpenRouter can come back to a machine only at an address it accepts. Otherwise it shows a code.
  if (name === 'aloud:sign') { const u = new URL('/api/voice/cloud/openrouter/callback', baseAt(id)); paste = !(u.protocol === 'https:' || u.hostname === 'localhost'); send = JSON.stringify({ callbackUrl: paste ? null : u.href }) }
  try {
    const o = { method: send ? 'POST' : 'GET', ...(send ? { headers: { 'content-type': 'application/json' }, body: send } : {}) }, r = await (id ? apiAt(id, path, o) : api(path, o)), text = await r.text(); let j = {}; try { j = JSON.parse(text || '{}') } catch { }
    if (!r.ok) return app.event('aloud-no', name, j.reason === 'speech_busy' || (name === 'voice-do' && j.reason === 'speech_model_unmatched') ? j.reason : r.status === 401 || r.status === 403 ? 'This device is not allowed to do that.' : typeof j.detail === 'string' && j.detail ? j.detail : j._tag === 'OpenRouterSignInError' && j.message ? j.message : `The machine answered ${r.status}.`)
    app.event('aloud-got', name, name === 'aloud:sign' ? JSON.stringify({ ...j, pasteCode: paste }) : text)
  } catch (e) { app.event('aloud-no', name, String(e?.message ?? e)) }
})
// The page of OpenRouter opens beside this one. A browser allows that only right at the click, so an empty one waits for its address.
let page; extra['aloud-window'] = () => { page = window.desktopBridge?.openExternal ? null : window.open('about:blank') }
extra['aloud-sign'] = v => { const [url] = JSON.parse(v); if (!/^https:/.test(url)) return; if (page) { page.opener = null; page.location = url } else window.desktopBridge?.openExternal?.(url) }
for (const [on, n] of [[window, 'focus'], [document, 'visibilitychange']]) on.addEventListener(n, () => { if (document.visibilityState === 'visible') app.event('aloud-back-here') })
document.addEventListener('keydown', e => { const act = e.key === 'Enter' && e.target.dataset?.enter; if (!act) return; e.preventDefault(); app.event(act, e.target.dataset.enterId ?? '') })
