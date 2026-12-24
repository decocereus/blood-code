// The password or code a machine wants while the desktop app connects to it over SSH. The window is drawn by src/ssh_ask.blood; what is typed goes from the field to the app and nowhere else.
import { extra } from './main.js'
const app = window.bloodCode, bridge = window.desktopBridge, find = q => document.querySelector(q), words = e => String(e?.message ?? e ?? '').replace(/^Error invoking remote method '[^']*': (?:\w*Error: )?/, '')
if (typeof bridge?.onSshPasswordPrompt === 'function' && typeof bridge.resolveSshPasswordPrompt === 'function') {
  let clock, before
  const field = () => find('[data-ssh-ask] input'), done = id => app.event('ssh-settled', id)
  bridge.onSshPasswordPrompt(r => { const ends = Date.parse(r.expiresAt); app.event('ssh-ask', r.requestId, JSON.stringify({ ...r, ends: Number.isFinite(ends) ? ends : 0, now: Date.now() })) })
  bridge.onSshPasswordPromptSettled?.(done)
  Object.assign(extra, {
    'ssh-front': id => { clearInterval(clock); if (!id) { before?.isConnected && before.focus(); before = null; return } before ??= document.activeElement; clock = setInterval(() => app.event('ssh-tick', '', String(Date.now())), 1000); requestAnimationFrame(() => { const f = field(); if (f) { f.value = ''; f.focus() } }) },
    'ssh-answer': id => bridge.resolveSshPasswordPrompt(id, field()?.value ?? '').then(() => done(id), e => { app.event('ssh-wrong', id, words(e)); requestAnimationFrame(() => field()?.focus()) }),
    'ssh-refuse': id => bridge.resolveSshPasswordPrompt(id, null).catch(() => { }).then(() => done(id)),
  })
  addEventListener('submit', e => { if (e.target.closest?.('[data-ssh-ask]')) { e.preventDefault(); e.stopImmediatePropagation(); app.event('ssh-go') } }, true)
  // A press in it is no press beside the menu or window below it.
  addEventListener('pointerdown', e => { if (e.target.closest?.('[data-ssh-ask]')) e.stopImmediatePropagation() }, true)
  // Keys stay in the window while it is open.
  addEventListener('keydown', e => {
    const box = find('[data-ssh-ask] [role=dialog]'); if (!box) return
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return app.event('ssh-no') }
    if (e.key === 'Tab') { const all = [...box.querySelectorAll('input,button')].filter(b => !b.disabled), i = all.indexOf(document.activeElement); e.preventDefault(); e.stopImmediatePropagation(); all[(i + (e.shiftKey ? all.length - 1 : 1) + (i < 0 && e.shiftKey ? 1 : 0)) % all.length]?.focus(); return }
    if (box.contains(e.target)) e.stopImmediatePropagation()
  }, true)
}
