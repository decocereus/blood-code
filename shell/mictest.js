// Trying a microphone on the voice page: records ten seconds, shows how loud it is and plays it back. The sound never leaves this page.
import { extra } from './main.js'
const app = window.hemo, find = s => document.querySelector(s), MOST = 10, still = matchMedia('(prefers-reduced-motion: reduce)')
let take = null, tape = null, state = {}
const tell = v => { state = v; setTimeout(() => app.event('set-mic-test', '', v.phase || v.wrong ? JSON.stringify(v) : '')) }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const drop = () => { if (!tape) return; tape.sound.pause(); URL.revokeObjectURL(tape.sound.src); tape = null }
const release = () => { const t = take; take = null; if (!t) return; clearTimeout(t.end); clearInterval(t.beat); if (t.recorder && t.recorder.state !== 'inactive') t.recorder.stop(); t.stream?.getTracks().forEach(x => x.stop()); t.context?.close().catch(() => { }) }
// The chosen microphone, or any when it is gone.
const open = async id => { try { return await navigator.mediaDevices.getUserMedia({ audio: id ? { deviceId: { exact: id } } : true }) } catch (e) { if (!id || !/^(OverconstrainedError|NotFoundError)$/.test(e?.name)) throw e; return navigator.mediaDevices.getUserMedia({ audio: true }) } }
const play = () => {
  const { sound, long } = tape, at = Math.min(sound.currentTime, long), part = long > 0 ? at / long * 100 : 0, bar = find('[data-mic-place]'), said = find('[data-mic-clock]')
  if (bar) { bar.value = at; bar.style.background = `linear-gradient(to right, var(--primary) ${part}%, var(--muted) ${part}%)` } if (said) said.textContent = `${clock(sound.currentTime)} / ${clock(long)}`
}
Object.assign(extra, {
  'set-mic-test': async id => {
    release(); drop(); tell({ phase: 'starting' })
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return tell({ wrong: 'none' })
    const t = take = {}, mine = () => take === t
    try {
      const stream = await open(id); if (!mine()) return stream.getTracks().forEach(x => x.stop())
      t.stream = stream; extra['set-mics']('')
      const r = t.recorder = new MediaRecorder(stream), bits = [], broken = () => { if (!mine()) return; release(); tell({ wrong: 'broken' }) }
      r.ondataavailable = e => { if (mine() && e.data.size) bits.push(e.data) }; r.onerror = broken
      r.onstop = () => {
        if (!mine()) return; const blob = new Blob(bits, { type: r.mimeType }), long = t.from === undefined ? 0 : (performance.now() - t.from) / 1000; release()
        if (!blob.size) return tell({ wrong: t.gone ? 'gone' : 'empty' })
        const sound = new Audio(URL.createObjectURL(blob)), ready = { phase: 'ready', ms: Math.round(long * 1000), ...t.gone && { wrong: 'gone' } }; tape = { sound, long }
        sound.onplay = () => tell({ ...ready, playing: true }); sound.onpause = sound.onended = () => { if (tape?.sound === sound) tell({ ...ready, failed: state.failed }) }; sound.ontimeupdate = () => { if (tape?.sound === sound) play() }; sound.onerror = () => { if (tape?.sound === sound) tell({ ...ready, failed: true }) }
        tell(ready); setTimeout(() => { if (tape?.sound === sound) play() }, 30)
      }
      for (const x of stream.getAudioTracks()) x.addEventListener('ended', () => { if (!mine()) return; t.gone = true; if (r.state !== 'inactive') r.stop() }, { once: true })
      const c = t.context = new AudioContext(), ear = c.createAnalyser(), data = new Float32Array(ear.fftSize = 2048), past = Array(24).fill(0); let level = 0, last = performance.now()
      c.createMediaStreamSource(stream).connect(ear); await c.resume(); if (!mine()) return
      t.from = performance.now(); r.start(); tell({ phase: 'recording' })
      t.beat = setInterval(() => {
        // Leaving the page lets the microphone go.
        if (!find('#microphone-test')) { release(); return tell({}) }
        const now = performance.now(), said = find('[data-mic-clock]'), bars = find('[data-voice-bars]'), meter = find('#microphone-test meter'); ear.getFloatTimeDomainData(data)
        // Short peaks are softened as T3 Code softens them.
        const aim = Math.min(1, Math.sqrt(data.reduce((a, x) => a + x * x, 0) / data.length) * 4); level = aim + (level - aim) * Math.exp(-(now - last) / 1000 / (aim > level ? .075 : .2)); last = now; past.shift(); past.push(level)
        bars?.childNodes.forEach((b, i) => { b.style.opacity = .3 + past[i] * .55; b.style.transform = `scaleY(${still.matches ? .4 : Math.max(.2, past[i])})` }); if (meter) meter.value = level
        const text = `${clock(Math.min(MOST, Math.floor((now - t.from) / 1000)))} / ${clock(MOST)}`; if (said && said.textContent !== text) said.textContent = text
      }, 50)
      t.end = setTimeout(() => { if (r.state !== 'inactive') r.stop() }, MOST * 1000)
    } catch (e) { if (!mine()) return; release(); tell({ wrong: e?.name || 'other', more: e?.message || '' }) }
  },
  'set-mic-stop': () => { if (take?.recorder && take.recorder.state !== 'inactive') take.recorder.stop() },
  'set-mic-drop': () => { release(); drop(); tell({}) },
  'set-mic-play': async () => { const p = tape?.sound; if (!p) return; if (!p.paused) return p.pause(); if (p.ended) p.currentTime = 0; try { await p.play() } catch { if (tape?.sound === p) tell({ phase: 'ready', ms: Math.round(tape.long * 1000), failed: true }) } },
})
document.addEventListener('input', e => { if (!e.target.matches?.('[data-mic-place]') || !tape) return; e.stopPropagation(); tape.sound.currentTime = +e.target.value; play() }, true)
// The page was left while a recording lay there.
new MutationObserver(() => { if (tape && !find('#microphone-test')) { drop(); tell({}) } }).observe(document.documentElement, { childList: true, subtree: true })
