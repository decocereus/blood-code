// The microphone: records, measures, and asks the chosen machine for the words. What is said and what comes next is decided in src/menus_voice.blood.
import { extra, hello } from './main.js'; import { take } from './menus.js'; import { live } from './livevoice.js'; import { pen } from './comp_rich.js'; import { boundary } from './comp_pen.js'; import { openMic } from './desktop.js'; import { peaks } from './voice_note.js'; import { stray } from './paste.js'
const app = window.bloodCode, find = s => document.querySelector(s), box = () => app.place('draft', 'data-input'), bridge = () => window.desktopBridge ?? (parent !== window ? parent.desktopBridge : undefined)
const wrong = (code, act, say) => Object.assign(Error(say), { code, act }), LOST = 'Voice transcription failed. Check the destination in Settings → Voice.'
let ear = null, kept = null
/** A box inside a page: shell/browser_voice.js says what is in it, hears how loud it is, and passes on its keys. */
export const guest = { on: null }
const link = import('./link.js')
// A machine's answer as JSON; `detail` of a refusal is what the machine said about it.
const reach = async (place, path, o = {}) => {
  const l = await link, r = await (place ? l.apiAt(place, path, o) : l.api(path, o)), text = await r.text(); let j = {}; try { j = JSON.parse(text || '{}') } catch { }
  if (!r.ok) throw Object.assign(Error(`The machine answered ${r.status}.`), { status: r.status, detail: typeof j.detail === 'string' ? j.detail.trim() : typeof j.message === 'string' ? j.message.trim() : '' }); return j
}
const send = (place, path, body, signal) => reach(place, path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}), signal })

// Whether this page can hear at all, whether the Mac can write by itself, and whether the machine in use is this one.
let tongues = []
const near = async () => { try { const h = new URL((await link).base() || window.bloodCodeServer || location.origin).hostname; return h === 'localhost' || h === '[::1]' || /^127\./.test(h) } catch { return false } }
const can = async () => {
  if (!tongues.length && /mac/i.test(navigator.platform)) tongues = await bridge()?.appleSpeech?.supportedLocales().catch(() => []) ?? []
  app.event('menus-mic-can', '', [navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode && 'mic', tongues.length && 'apple', await near() && 'near'].filter(Boolean).join(' '))
}
hello.push(can); can()

const quiet = m => { clearTimeout(m.hush); m.node?.disconnect(); m.node = undefined; m.stream?.getTracks().forEach(t => t.stop()); m.stream = undefined; const c = m.sound; m.sound = undefined; c?.close() }
const leave = m => { m.cut.abort(); m.talk?.cancel(); quiet(m); if (ear === m) ear = null }
const bad = (m, e) => { if (ear !== m) return; leave(m); app.event('menus-mic-bad', `${e.code ?? ''}|${e.act ?? ''}`, e.message) }

// What has to be true before words can come back. Asked while the reader already speaks.
const seen = new Set()
async function prepare(m) {
  const { signal } = m.cut
  if (m.kind === 'device') {
    const a = bridge()?.appleSpeech, system = bridge()?.getPreferredSystemLanguages?.() ?? [], knows = l => tongues.some(t => t.toLowerCase().split('-')[0] === l.toLowerCase().split('-')[0]); if (!a) throw wrong('unavailable', 'retry', 'Apple Speech is not available on this Mac.')
    const want = m.options.speechLanguage, r = await a.prepare((knows(want) ? want : system.find(knows) ?? system[0]) ?? navigator.language)
    if (!r.ok) throw r.code === 'unsupported-locale' ? wrong('language-unsupported', 'retry', 'Apple Speech does not support this language.') : wrong('unavailable', 'retry', r.code === 'failed' ? 'Could not prepare voice transcription.' : 'Apple Speech is not available on this Mac.')
    m.locale = r.value; return
  }
  try {
    if (m.kind === 'cloud') {
      if (m.provider === 'openrouter' && !m.model) throw wrong('', 'retry', 'Choose an OpenRouter model in Settings → Voice.')
      const keys = await reach(m.place, '/api/voice/cloud/keys' + (m.provider === 'openrouter' ? '?warm=openrouter' : ''), { signal }); if (!keys[m.provider]) throw wrong('', 'retry', `Add your ${m.company} API key in Settings → Voice.`); return
    }
    const s = await reach(m.place, '/api/voice/status', { signal }); if (ear !== m) return
    if (!s.supported) { leave(m); return app.event('menus-mic-unfit', '', s.reason ?? '') }
    if (s.state === 'missing-model') { seen.delete(m.place); leave(m); return app.event('menus-mic-none', '', JSON.stringify(s)) }
    seen.add(m.place); m.about = s
  } catch (e) { if ('act' in e || signal.aborted) throw e; throw wrong('', 'retry', e.detail || (e.status ? 'Could not prepare voice transcription.' : 'Voice transcription is not available.')) }
}
// The first microphone of the reader's list that is plugged in. Before a page may listen it is not told which ones are.
async function choose(list) {
  const have = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'audioinput'); if (have.every(d => !d.deviceId)) return list[0] ?? ''
  return list.find(id => !id || have.some(d => d.deviceId === id)) ?? ''
}
async function open(m) {
  const id = await choose(m.mics)
  const s = await openMic(id, m.cut.signal)
  if (ear !== m) { s.getTracks().forEach(t => t.stop()); return false }
  m.stream = s; const gone = () => bad(m, wrong('microphone-disconnected', 'retry', 'The microphone disconnected.')), late = () => { m.hush ??= setTimeout(gone, 1000) }
  for (const t of s.getTracks()) { t.addEventListener('ended', gone); t.addEventListener('mute', late); t.addEventListener('unmute', () => { clearTimeout(m.hush); m.hush = undefined }); if (t.readyState === 'ended') gone(); else if (t.muted) late() }
  const c = m.sound = new AudioContext(), broke = () => { m.stopped?.(); bad(m, wrong('microphone-failed', 'retry', 'Microphone processing failed.')) }
  await c.audioWorklet.addModule(new URL('./mic_worklet.js', import.meta.url)); if (ear !== m) return false
  const n = m.node = new AudioWorkletNode(c, 'blood-mic', { channelCount: 1 }), past = Array(24).fill(0)
  n.port.onmessage = ({ data }) => {
    if (data === 'stopped') return m.stopped?.(); if (typeof data !== 'number') return m.talk ? m.talk.feed(data) : m.bits.push(data)
    past.shift(); past.push(data); if (m.field === 'web-mark') guest.level?.(data); find('[data-mic-level]')?.childNodes.forEach((b, i) => { b.style.transform = `scaleY(${Math.max(.2, past[i])})`; b.style.opacity = .3 + past[i] * .55 })
  }
  n.onprocessorerror = broke; c.createMediaStreamSource(s).connect(n); n.connect(c.destination); await c.resume(); if (ear !== m) return false
  c.addEventListener('statechange', () => { if (m.sound === c && c.state !== 'running') broke() }); n.port.postMessage('start'); return true
}
// While the reader speaks, when the machine and the model can. Whoever stops before it stands is written down afterwards.
async function speak(m) {
  await m.ready; const s = m.about, can = () => ear === m && !m.over; if (!s || !can() || !(s.supportsStreaming ? m.live : s.supportsBufferedStreaming)) return
  const l = await link, ask = p => m.place ? l.apiAt(m.place, p, { method: 'POST', signal: m.cut.signal }) : l.api(p, { method: 'POST', signal: m.cut.signal }), r = await ask('/api/auth/websocket-ticket/media'); if (!can()) return
  if (!r.ok) return bad(m, wrong('', 'retry', 'Could not prepare voice transcription.'))
  const u = new URL('/ws/voice', m.place ? l.baseAt(m.place) : l.base() || window.bloodCodeServer || location.origin); u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:'; u.searchParams.set('wsTicket', (await r.json()).ticket); if (!can()) return
  m.talk = live({ url: u.href, options: m.options, pcm16: s.supportsStreamPcm16, partial: m.field === 'voice-test', heard: t => { if (ear === m) app.event('menus-mic-live', t.tentative, t.committed) }, failed: say => { if (!m.over) bad(m, wrong('', 'retry', say)) } })
  for (const b of m.bits) m.talk.feed(b); m.bits = []
}
const sixteen = all => { const n = all.reduce((s, b) => s + b.length, 0), out = new Int16Array(n); let i = 0; for (const b of all) for (const x of b) out[i++] = Math.round(x < 0 ? x * 32768 : x * 32767); return out }
const wav = pcm => { const b = new ArrayBuffer(44 + pcm.byteLength), v = new DataView(b), w = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, b.byteLength - 8, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.byteLength, true); new Uint8Array(b, 44).set(new Uint8Array(pcm.buffer)); return b }
async function words(m) {
  const { signal } = m.cut
  if (m.kind === 'device') { const f = Float32Array.from(m.pcm, x => x / 32768), r = await bridge().appleSpeech.transcribe({ locale: m.locale, pcm: new Uint8Array(f.buffer) }); if (!r.ok) throw Error(); return r.value }
  // T3 Code's frame: the length of the options with a mark for 16-bit sound, the options, the sound.
  const about = new TextEncoder().encode(JSON.stringify(m.options)), body = new Uint8Array(4 + about.length + m.pcm.byteLength); new DataView(body.buffer).setUint32(0, about.length + 0x80000000, true); body.set(about, 4); body.set(new Uint8Array(m.pcm.buffer), 4 + about.length)
  const path = m.kind === 'cloud' ? `/api/voice/cloud/${m.provider}/transcribe${m.model ? `?model=${encodeURIComponent(m.model)}` : ''}` : '/api/voice/transcribe'
  return (await reach(m.place, path, { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body, signal })).text ?? ''
}
async function finish(m) {
  if (!m.pcm.length && !m.talk) return bad(m, wrong('finish-failed', 'retry', 'Could not finish voice recording.'))
  if (m.raw) {
    // It goes to the draft it was spoken in, which may not be in front any more.
    const key = crypto.randomUUID(), sound = wav(m.pcm), name = `recording-${Date.now()}.wav`; ear = null; app.event('comp-voice-wave', name, peaks(sound)); app.event('menus-mic-store', key); take([new File([sound], name, { type: 'audio/wav' })], key); app.event('comp-prep-off', key); return app.event('menus-mic-kept')
  }
  try { await m.ready } catch (e) { return bad(m, e) } if (ear !== m) return
  let text; try { text = m.talk ? await m.talk.finish() : await words(m) } catch (e) { if (ear === m) { if (m.talk) return bad(m, wrong('transcription-failed', 'retry', 'Could not transcribe this recording.')); kept = m; bad(m, wrong('transcription-failed', 'retry', e.detail || LOST)) } return }
  if (ear !== m) return
  if (m.clean && text.trim()) {
    app.event('menus-mic-clean'); const stop = new AbortController(), plain = new Promise(ok => { m.skip = () => { stop.abort(); ok(text) } })
    text = await Promise.race([plain, send('', '/api/voice/post-process', { options: m.clean, transcript: text, draft: m.draft }, stop.signal).then(r => r.text, e => { if (!stop.signal.aborted && ear === m) app.event('menus-mic-rough', '', e.detail ?? ''); return text })]); if (ear !== m) return
  }
  ear = null; app.event('menus-mic-text', '', text)
}
// Where the words go: the place of the caret when speaking began. It moves along with what is typed around it.
let spot = null, whole = null // and the whole text when all of it was selected: that is no wish to lose it, so the words go behind it
const covers = (p, text) => { const r = p.spoken(); return r.end - r.start === text.length }
const mark = m => {
  const p = pen(); spot?.drop(); spot = whole = null; m.draft = { text: '', selection: { start: 0, end: 0 } }; if (m.field === 'web-mark' && guest.draft) m.draft = guest.draft(); if (!p || m.field) return
  spot = p.spot(); const text = p.said(); let { start, end } = spot.get(); if (text && covers(p, text)) { spot.from = spot.to; start = end = text.length; whole = text }
  const from = Math.max(0, start - 1024), to = Math.min(end, start + 1024); m.draft = { text: text.slice(from, to) + text.slice(end, end + 1024), selection: { start: start - from, end: to - from } }
}
const LETTER = String.raw`\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Hebrew}\p{Script=Hangul}\p{Script=Bengali}\p{Script=Devanagari}\p{Script=Arabic}`
const L_END = RegExp(`(?:(?![\\p{M}\\p{Pd}])[${LETTER}0-9]\\p{M}*|[.!?,:;)\\]}'"।॥؟،؛۔])$`, 'u'), R_HEAD = RegExp(`^(?:[(\\[{'"]|(?!\\p{P})[${LETTER}0-9])`, 'u'), T_HEAD = RegExp(`^(?!\\p{P})[${LETTER}\\p{N}]`, 'u'), T_END = RegExp(`(?![\\p{M}\\p{Pd}])[${LETTER}\\p{N}]\\p{M}*$`, 'u')
// A percent or currency sign closes a value after a digit (`$HOME`, `€50` and `%s` stay whole); a degree sign or an emoji always ends a word.
const SIGN = /(?:\p{N}(?:\p{Zs}?(?:[%‰‱٪]|(?!\$)\p{Sc})|[\u00A0\u202F]?\$)|[°℃℉]|[\p{Emoji_Presentation}\p{Extended_Pictographic}]\uFE0F?)$/u
// A space where two words would touch, for scripts that part words at all.
export const spaced = (left, text, right, apart) => (T_HEAD.test(text) && (apart || L_END.test(left) || SIGN.test(left)) && (!right || /^\s/.test(right)) ? ' ' : '') + text + (T_END.test(text) && R_HEAD.test(right) && (!left || /\s$/.test(left)) ? ' ' : '')

// A download of the model: the machine answers when it is there, and is asked every second how far it got.
let load = null
const list = place => reach(place, '/api/voice/models?benchmarks=1'), own = () => [...(bridge()?.getPreferredSystemLanguages?.() ?? []), ...navigator.languages].map(t => t.toLowerCase().split(/[-_]/)[0]).join(' ')
Object.assign(extra, {
  'mic-start': async v => {
    const m = { ...JSON.parse(v), bits: [], cut: new AbortController() }; if (ear) leave(ear); ear = m; mark(m)
    if (kept && kept.owner === m.owner && !m.raw) { m.pcm = kept.pcm; m.locale = kept.locale; m.ready = Promise.resolve(); kept = null; app.event('menus-mic-write'); return finish(m) }
    kept = null; if (m.hears && !m.raw && localStorage.getItem('t3code:voice-raw-audio:v1') === null) { localStorage.setItem('t3code:voice-raw-audio:v1', 'false'); app.event('menus-mic-hears') }
    try {
      m.ready = m.raw ? Promise.resolve() : prepare(m); m.ready.catch(e => { if (!m.over) bad(m, e) })
      // Without a model there is nothing to record for, so the first time the machine is asked before the microphone opens.
      if (!m.raw && m.kind === 'here' && !seen.has(m.place)) await m.ready
      if (ear !== m || !await open(m) || ear !== m) return; app.event('menus-mic-on'); if (m.kind === 'here' && !m.raw) speak(m).catch(e => { if (!m.over && !('act' in e)) bad(m, wrong('', 'retry', 'Could not prepare voice transcription.')) })
    } catch (e) { if ('act' in e) return; bad(m, e.name === 'NotAllowedError' || e.name === 'SecurityError' ? wrong('microphone-blocked', 'retry', 'Microphone access is required for voice input.') : e.name === 'NotFoundError' ? wrong('microphone-missing', 'settings', 'No microphone found.') : wrong('start-failed', 'retry', 'Could not start voice recording.')) }
  },
  'mic-stop': async () => {
    const m = ear; if (!m?.node || m.over) return; m.over = true
    const ok = await new Promise(done => { m.stopped = () => done(true); m.node.port.postMessage('stop'); setTimeout(done, 5000, false) }); if (ear !== m) return
    quiet(m); m.pcm = sixteen(ok ? m.bits : []); m.bits = []; finish(m)
  },
  'mic-drop': () => { kept = null; if (ear) leave(ear) },
  'mic-then': v => app.event(v), 'mic-later': () => setTimeout(() => app.event('menus-mic-later'), 2500),
  'mic-key': () => app.event('menus-mic-key'),
  'mic-skip': () => ear?.skip?.(),
  'mic-put': v => {
    const p = pen(); if (!p) return; const t = p.said(), now = p.range(), all = whole !== null && whole === t, { start, end } = !all && spot?.live() ? spot.get() : { start: t.length, end: t.length }; spot?.drop(); spot = whole = null
    const how = p.rich() && start === end && end === t.length && boundary(t, v), text = how === 'line' ? `\n${v}` : how === 'space' ? ` ${v}` : start === end ? spaced(t.slice(0, start).slice(-8), v, t.slice(end, end + 3), how === 'mark') : v, more = text.length - (end - start), after = n => n >= end ? n + more : n
    // A caret that went elsewhere meanwhile stays there.
    if ((now.start === start && now.end === end) || (all && covers(p, t))) p.edit(start, end, text); else p.edit(start, end, text, after(now.start), after(now.end))
  },
  'mic-models': async place => { try { app.event('menus-mic-models', own(), JSON.stringify((await list(place)).models)) } catch { app.event('menus-mic-models', own(), '') } },
  'mic-get': async v => {
    const { place, id } = JSON.parse(v), me = load = {}, tell = ms => { const m = ms.find(x => x.id === id); if (m && load === me) app.event('menus-mic-got', m.state, JSON.stringify({ downloaded: m.downloaded ?? null, size: m.size })) }
    let asks = false; const t = setInterval(async () => { if (load !== me) return clearInterval(t); if (asks) return; asks = true; try { tell((await list(place)).models) } catch { } asks = false }, 1000), end = say => { clearInterval(t); if (load !== me) return; load = null; app.event('menus-mic-ready', '', say) }
    try {
      const r = await send(place, '/api/voice/models/download', { modelId: id }); if (load !== me) return; const m = r.cancelled ? null : r.models.find(x => x.id === id), there = m?.state === 'installed'
      if (there && !m.active) try { await send(place, '/api/voice/models/select', { modelId: id }) } catch { return end('The model downloaded, but this environment could not select it. Try again.') }
      const s = await reach(place, '/api/voice/status'); if (there && s.supported && s.modelId === id && s.state !== 'missing-model') { seen.add(place); end('') } else end('The model is not ready. Try downloading it again.')
    } catch (e) { end(e.detail || "Could not download the model. Check this environment's connection and try again.") }
  },
  'mic-get-stop': v => { const { place, id } = JSON.parse(v); load = null; send(place, '/api/voice/models/cancel', { modelId: id }).catch(() => { }) },
  // The model is loaded before the button is pressed, at most every two minutes.
  'mic-warm': place => { if (Date.now() - (warm.get(place) ?? 0) < 120000) return; warm.set(place, Date.now()); send(place, '/api/voice/models/prepare').catch(() => warm.delete(place)) },
  // The key that started a recording ends it when it was held.
  'mic-held': mode => { held = pressed && { ...pressed, mode, at: performance.now() } },
})
const warm = new Map(), over = e => { if (e.target.closest?.('[data-act=menus-mic]') && !ear) app.event('menus-mic-warm') }
document.addEventListener('pointerover', over); document.addEventListener('focusin', over)
let pressed = null, held = null
const release = e => { if (!held || (e?.type === 'keyup' && (e.code || e.key) !== held.code && !held.mods.includes(e.key))) return; const h = held; held = null; if (h.mode === 'hold' || (h.mode === 'auto' && performance.now() - h.at >= 300)) app.event('menus-mic-let') }
addEventListener('keydown', e => { if (!e.repeat && !/^(Shift|Alt|Meta|Control)$/.test(e.key)) pressed = { code: e.code || e.key, mods: ['Alt', 'Control', 'Meta', 'Shift'].filter(k => e.getModifierState(k)) } }, true)
guest.release = release; guest.press = k => { pressed = { code: k.code || k.key, mods: ['Alt', 'Ctrl', 'Meta', 'Shift'].filter(n => k[n.toLowerCase() + 'Key']).map(n => n === 'Ctrl' ? 'Control' : n) } }
addEventListener('keyup', release, true); addEventListener('blur', release)
// Escape throws a recording away, after whatever lies over the message box.
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.isComposing || e.keyCode === 229 || !(ear || find('[data-mic-bad]'))) return
  const l = app.place('layer'); if ((l?.firstElementChild && !l.querySelector('[data-act=work-mic]')) || find('[data-composer-stash-drawer]') || e.target.closest?.('[role=search]')) return
  e.preventDefault(); e.stopImmediatePropagation(); held = null; app.event('menus-mic-off')
}, true)
// Enter sends what is being said also with nothing focused. The box gets the same key, so it means there what it always does.
let sends = false; extra['mic-enter'] = () => { sends = true }
addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !ear || e.repeat || e.shiftKey || e.isComposing || e.keyCode === 229 || !stray(e)) return
  sends = false; app.event('menus-mic-enter'); const b = box(), { altKey, ctrlKey, metaKey } = e; if (!sends || !b || extra.holds?.({ altKey, ctrlKey, metaKey, target: b })) return
  e.preventDefault(); e.stopImmediatePropagation(); b.focus({ preventScroll: true }); b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: e.code, keyCode: 13, altKey, ctrlKey, metaKey, bubbles: true, cancelable: true, composed: true }))
}, true)
// The buttons leave the caret where it is.
for (const n of ['pointerdown', 'mousedown']) document.addEventListener(n, e => { if (e.target.closest?.('[data-r=mic] button, [data-r=voice] button, [data-r=voice-far] button')) e.preventDefault() })
