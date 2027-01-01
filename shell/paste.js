// Where a paste and what is typed go. With nothing focused they go to the end of the message, as after a click into the conversation. What a paste into the message
// holds is sorted here too: pictures and files are attached, folders go in by their path, words stay words. After T3 Code's composerFocusRedirect.ts.
import { aside } from './main.js'; import { asText, path, sort } from './desktop.js'; import { hold, kind } from './comp_files.js'; import { carries, pen } from './comp_rich.js'; import { linux } from './wsl.js'; import { letter } from './letter.js'
const app = window.bloodCode, beside = parent !== window && new URLSearchParams(location.search).has('one')
const FIELD = 'input,textarea,select,[contenteditable=true],[contenteditable=plaintext-only],[role=textbox]'
const CONTROL = 'button,a[href],summary,audio[controls],video[controls],[role=application],[role=button],[role=checkbox],[role=menuitem],[role=option],[role=radio],[role=switch],[role=tab]'
// What lies over the conversation. The list under the message box belongs to the box.
const OVER = '[role=dialog][aria-modal=true],[role=alertdialog],[data-command-palette],[data-slot$=dialog-popup],[data-slot=command-overlay-popup],[data-slot=sheet-popup],[data-slot=menu-popup],[data-slot=select-popup],[data-slot=popover-popup],[data-slot=combobox-popup],[data-slot=autocomplete-popup],[data-context-menu=true],[data-slot=sidebar][data-mobile=true],[data-machines],[data-page-big]'
// The sidebar of a narrow window stays a dialog while it is out of sight, past the edge.
const shown = e => { const r = e.getBoundingClientRect(); return !e.closest('[data-fill]') && r.right > 0 && r.left < innerWidth && e.checkVisibility({ visibilityProperty: true }) }
const onControl = () => { for (let e = document.activeElement; e; e = e.shadowRoot?.activeElement) if (e.closest(CONTROL)) return true; return false }
/** Whether something lies over the conversation. */
export const covered = () => [...document.querySelectorAll(OVER)].some(shown)
/** Whether a paste or a key that no field took is meant for the message. */
export const stray = e => {
  const on = document.activeElement, has = s => e.composedPath().some(n => n instanceof Element && n.matches(s))
  // What is typed into a request for a secret never goes through the message. A browser aims a paste at the selection, which can lie in a button that has no focus.
  if (beside || e.defaultPrevented || has(FIELD) || has('[data-v2-item-type=secret_request],[data-side-chat-pane]') || (has(CONTROL) && (e.type !== 'paste' || !e.isTrusted || onControl()))) return false
  if (document.fullscreenElement || on?.closest('[data-term],[data-terminal-owner],webview,x-device,x-far') || (on?.closest('[data-preview-panel-mode]') && !on.closest('[data-side-chat-pane]'))) return false
  return !covered()
}
// The message box, when it can be written in.
const ready = () => { const b = aside('[data-input=draft]'); return b?.isContentEditable && b.ariaDisabled !== 'true' && !b.closest('[inert]') && b.checkVisibility({ visibilityProperty: true }) ? b : null }
// Whether the page that was copied is a picture alone, or words with pictures.
const copied = html => { const b = html && new DOMParser().parseFromString(html, 'text/html').body; return !b || !b.querySelector('img') ? '' : b.textContent.trim() ? 'both' : 'picture' }
// Word and Pages add a picture of the words, which stay words. Copy Image adds the address of the picture, and the Finder the names of the files.
const attaches = (files, text, html) => {
  if (files.some(f => /^image\/(svg\+xml|x-adobe-dng)$/.test(kind(f)[1]))) return true
  const lines = text.split(/\r?\n/).filter(Boolean), names = files.map(f => f.name), shot = files.some(f => kind(f)[0] !== 'file')
  return !text || (lines.length ? lines.every(l => names.includes(l)) || (shot && html === 'picture') : shot)
}
document.addEventListener('paste', e => {
  const d = e.clipboardData; if (!d) return
  const { files, folders, late } = sort(d), some = files.length + folders.length + late, text = d.getData('text/plain'), stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
  if (!e.target.closest?.('[data-input=draft]')) {
    const box = ready(); if (!box || !(text || some || linux(d, e.isTrusted)) || !stray(e)) return
    // The same paste again, now into the box: whoever takes a part of it there does so here too.
    stop(); pen().end(); box.dispatchEvent(Object.assign(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true }), { asText, real: e.isTrusted })); return
  }
  if (!some || carries(d)) return
  // A Mac fetches a photo from the phone only when it is asked for, so the first paste can come without it.
  if (!folders.length && [...d.types].every(t => t === 'Files') && (files.length ? files.every(f => !f.size && kind(f)[0] === 'image') : late)) { stop(); return app.event('say', 'error', 'The pasted image has not finished copying. Paste again in a moment.') }
  const html = text && files.length ? copied(d.getData('text/html')) : ''
  if (folders.length || (files.length && attaches(files, text, html))) { stop(); if (folders.length) app.event('desk-put', '', folders.map(f => path(f) + '\n' + f.name).join('\0')); if (files.length) hold(files); return }
  if (html === 'both') hold(files.filter(f => kind(f)[0] !== 'file'))
}, true)
// A letter, a sign or a space goes there too, unless a shortcut took it, or the empty panel, the open question or what has the focus has it as its own key.
addEventListener('keydown', e => {
  if (e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey || e.altKey || !/^.$/u.test(e.key) || !stray(e) || !ready()) return
  const k = letter(e), named = (e.shiftKey ? 'Shift+' : '') + (e.key === ' ' ? 'Space' : (k ?? e.key).toUpperCase()), set = n => document.querySelector(`[data-${n}]`)?.getAttribute('data-' + n) ?? ''
  if (k && set('surface-launcher-keys').toLowerCase().includes(k)) return
  if (/^[1-9]$/.test(e.key) && +e.key <= +set('pending-user-input-options')) return
  if (e.composedPath().some(n => n instanceof Element && n.getAttribute('aria-keyshortcuts')?.split(/\s+/).includes(named))) return
  // The browser types into what has the focus when the press is over.
  pen().end()
})
// Back in the window, the reader can go on writing, unless they had selected something or the focus is where they put it. After T3 Code's shouldRefocusComposerOnWindowFocus.
const STAYS = `${FIELD},iframe,webview,x-device,x-far,[data-term],[data-workspace-keyboard-focus],[data-sidebar-row]:focus-visible,[role=dialog],[role=alertdialog],[role=application],[role=menu],[role=listbox],[data-slot$="-popup"],[data-terminal-owner],[aria-keyshortcuts]:not(.messages-timeline-scroll *,[data-approval-detail],[data-thread-details-card] *,[data-slot=composer-banner] *),[aria-keyshortcuts]:focus-visible,[data-assistant-selection-menu],[data-side-chat-pane]`
let left = document.activeElement
addEventListener('blur', () => { left = document.activeElement })
addEventListener('focus', e => {
  if (e.target !== window || beside) return
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const on = document.activeElement, box = ready(); if (!box || on === box || document.fullscreenElement || document.querySelector('[data-mcp-app-fullscreen]') || app.place('panel-drawer')?.firstElementChild || matchMedia('(max-width: 639px), (pointer: coarse)').matches) return
    if ((on !== left && on?.matches(':focus-visible')) || !(getSelection()?.isCollapsed ?? true) || on?.closest(STAYS) || on?.shadowRoot?.activeElement?.closest(FIELD) || covered()) return
    box.focus({ preventScroll: true })
  }))
})
