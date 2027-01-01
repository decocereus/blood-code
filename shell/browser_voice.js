// Carries the microphone's news into a mark on a page, and the presses of the reader back. The box is the desktop app's, inside the page; what happens is decided in src/browser_voice.blood.
import { extra } from './main.js'
import { spaced, guest } from './comp_mic.js'
const app = window.bloodCode, bridge = window.desktopBridge?.preview?.annotationVoice
let now = null, told = {}, last = 0
const send = (state, draft = null) => {
  const mine = now; if (!mine) return
  told = state; bridge.update({ ...state, tabId: mine.tab, sessionId: mine.id, level: mine.level, draft }).catch(e => { if (now === mine) app.event('web-voice-lost', '', String(e?.message ?? e)) })
}
/** Begins with one mark, or ends with null. Gives back what the page has to know, nothing when this desktop app cannot do it. */
export const voice = (tab, keys) => { now = bridge && tab ? { tab, id: crypto.randomUUID(), text: '', from: 0, to: 0, level: 0 } : null; guest.on = now; return now ? { sessionId: now.id, shortcuts: JSON.parse(keys || '[]') } : undefined }
if (bridge) {
  // A passage of the words around the caret, for whoever tidies up what was said.
  guest.draft = () => { const { text, from, to } = now ?? { text: '', from: 0, to: 0 }, a = Math.max(0, from - 1024), b = Math.min(to, from + 1024); return { text: text.slice(a, b) + text.slice(to, to + 1024), selection: { start: from - a, end: b - a } } }
  guest.level = n => { if (!now) return; now.level = n; const t = performance.now(); if (t - last < 50) return; last = t; send(told) }
  bridge.onEvent((tab, e) => {
    if (!now || tab !== now.tab || e.sessionId !== now.id) return
    now.text = e.text; now.from = Math.min(e.cursor, e.text.length); now.to = Math.min(e.selectionEnd ?? e.cursor, e.text.length)
    if (e.action === 'blur') return guest.release()
    if (e.action !== 'key') return app.event('web-voice', e.action)
    const k = e.keyboard; if (!k) return
    if (k.type === 'keyup') return guest.release(k)
    if (k.key === 'Escape') return app.event('web-voice', 'cancel')
    if (!k.repeat) { guest.press(k); app.event('web-voice', 'key') }
  })
  addEventListener('focus', () => { guest.release() })
  Object.assign(extra, {
    'web-voice-state': v => { const s = JSON.parse(v); if (now && s.phase !== 'recording') now.level = 0; send(s) },
    'web-voice-put': v => {
      if (!now) return; const cut = v.indexOf('\n'), said = v.slice(cut + 1), { text } = now, all = text && now.from === 0 && now.to === text.length, from = all ? text.length : now.from, to = all ? text.length : now.to
      const put = from === to ? spaced(text.slice(0, from).slice(-8), said, text.slice(to, to + 3)) : said
      now.text = text.slice(0, from) + put + text.slice(to); now.from = now.to = from + put.length; send(JSON.parse(v.slice(0, cut)), { text: now.text, cursor: now.from })
    },
  })
} else Object.assign(extra, { 'web-voice-state': () => { }, 'web-voice-put': () => { } })
