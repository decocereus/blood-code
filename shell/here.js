// Whether someone looks at this page, told to Blood (src/here.blood), which tells the machines.
import { hello } from './main.js'
const app = window.bloodCode, KEY = 't3.backgroundActivity.clientId', STALE = 30000
let touched = Date.now(), told = 0, soon
const who = () => { try { let id = localStorage.getItem(KEY); if (!id) localStorage.setItem(KEY, id = crypto.randomUUID?.() ?? [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('')); return id } catch { return 'ephemeral-browser-client' } }
const now = () => { clearTimeout(soon); soon = setTimeout(() => { told = Date.now(); app.event('here-now', '', `${document.hidden ? 0 : 1} ${document.hasFocus() ? 1 : 0} ${told - touched}`) }, 250) }
const touch = () => { touched = Date.now(); if (touched - told > STALE) { told = touched; now() } }
document.addEventListener('visibilitychange', now)
for (const on of ['focus', 'blur', 'online']) addEventListener(on, now)
for (const on of ['pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(on, touch, { passive: true })
const start = () => { app.event('here-who', who(), window.desktopBridge ? 'app' : navigator.userAgent + (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 ? ' iPad' : '')); now() }
start(); hello.push(start)
