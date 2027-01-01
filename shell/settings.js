// What the settings need from the browser: storage of this device, keys, and fields that save when left. Decisions are in src/settings*.blood.
import { extra, hello, aside } from './main.js'; import { request, base } from './link.js'; import { times, wear } from './prefs.js'; import './hue.js'; import './snapset.js'; import './rowedit.js'; import './tip.js'; import './themedit.js'; import './themeadd.js'; import { css, SANS, CODE } from './fonts.js'; import './mictest.js'; import './hear.js'; import './tasks.js'; import './map.js'
import './share.js'
import { changeLook, prepareReveal } from './mark.js'
import './here.js'
import { came } from './address.js'
const mac = /mac|iphone|ipad|ipod/i.test(navigator.platform)
const app = window.bloodCode, find = s => document.querySelector(s), KEY = 't3code:client-settings:v1', bridge = window.desktopBridge
// Settings T3 keeps beside its client settings.
const OWN = { '@pins': 'blood:pins', '@repos': 't3code:worktree-repository-choices:v1', '@skew': 't3code:version-mismatch-dismissals:v1', '@resize': 't3code.resizeImageAttachments', '@nav': 't3code.hiddenNavigationEntries', '@bloodNav': 'blood:hidden-navigation', '@raw': 't3code:voice-raw-audio:v1', '@voice': 't3code:voice-audio-grant:v1', '@voiceclean': 't3code:voice-cleanup-grant:v1', '@theme': 't3code:theme', '@mode': 't3code:theme-appearance-mode', '@follow': 't3code:theme-follow-system', '@halves': 't3code:theme-halves:v1', '@themes': 't3code:themes:v1', '@look': 'blood:look', '@bloodPalette': 'blood:palette', '@bloodSeen': 'blood:mode-seen', '@bloodScare': 'blood:mode-scare', '@separate': 't3code:typography-advanced', '@published': 't3code:environment-themes:v1', '@usage': 't3code:usage-page-preferences:v1', '@fleetHarnesses': 'blood:usage-harnesses', '@fleetMuted': 'blood:agent-ambience-muted', '@icons': 'blood:icons', '@iconWeight': 'blood:icon-weight' }
// These hold bare words, so a theme called Null or 123 is its name. Only one in quotes is JSON.
const BARE = /^(t3code:theme|t3code:theme-appearance-mode|blood:look)$/, parse = v => { try { return JSON.parse(v) } catch { return v } }, own = k => { const v = localStorage.getItem(OWN[k]); return v === null ? undefined : BARE.test(OWN[k]) && v[0] !== '"' ? v : parse(v) }
// What this browser took over from each machine, kept as T3 keeps it.
const ADOPT = { theme: 't3code:default-theme-applied:v2:', mode: 't3code:default-appearance-applied:v1:' }
const adopted = () => { const all = { theme: {}, mode: {} }; for (const [what, lead] of Object.entries(ADOPT)) for (const k of Object.keys(localStorage)) if (k.startsWith(lead)) all[what][k.slice(lead.length)] = localStorage.getItem(k); return all }
const stored = async () => await bridge?.getClientSettings?.().catch(() => null) ?? parse(localStorage.getItem(KEY)) ?? {}
// One change after another, so none is lost. When the desktop app cannot read what it keeps, nothing is written over it.
let last = Promise.resolve()
// Changes that are not kept yet. What is read or answered meanwhile is older than they are, so they are laid over it.
let kept = 0
const queued = [], fresh = all => Object.assign({ ...all }, ...queued)
const read = async () => { const n = kept, all = { ...await stored() }; if (bridge && localStorage.getItem(OWN['@pins']) === null) try { all['@pins'] = JSON.parse(await bridge.getConnectionCatalog()).pinnedEnvironmentIds ?? [] } catch { } for (const k in OWN) { let v = own(k); if (k === '@voice' && v?.pending) { const kept = localStorage.getItem(OWN[k] + ':saved:' + v.pending.id); v = kept === null ? v.previous : kept === 'true' ? v.pending : 'off' } if (v !== undefined) all[k] = v } all['@adopted'] = adopted(); if (n !== kept) return read(); app.event('settings-device', bridge ? 'desktop' : '', JSON.stringify({ '@resize': true, '@zone': Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', ...times, ...fresh(all) })) }
// An answer waits until the paint that asked is over: the painter cannot be entered twice.
const answer = (...all) => setTimeout(() => app.event(...all))
export const write = change => { queued.push(change); const done = () => { const i = queued.indexOf(change); if (i >= 0) { queued.splice(i, 1); kept++ } }; const now = last.then(async () => { try { const all = { ...await bridge?.getClientSettings?.() ?? parse(localStorage.getItem(KEY)), ...change }; if (bridge?.setClientSettings) await bridge.setClientSettings(all); localStorage.setItem(KEY, JSON.stringify(all)); done(); app.event('menus-settings', '', JSON.stringify(fresh(all))); await dress() } finally { done() } }); last = now.catch(() => { }); return now }
const unsaved = e => app.event('say', '', `That could not be saved on this device: ${e.message ?? e}`)
// A new look starts from a bare page, so nothing of the old one stays.
const bare = () => { const d = document.documentElement; for (const k of [...d.style]) if (k.startsWith('--app-theme-')) d.style.removeProperty(k); d.style.removeProperty('background-color'); document.body.style.backgroundColor = ''; d.removeAttribute('data-theme-id'); d.removeAttribute('data-theme-selected'); document.adoptedStyleSheets[0]?.replaceSync('') }
// Fonts, as T3's appearanceFonts.ts sets them.
const fonts = async settings => {
  const s = document.documentElement.style, all = settings ?? await stored(), many = own('@separate') === true
  for (const [k, v, base] of [['--font-sans', all.fontFamilySans, SANS], ['--font-mono', all.fontFamilyCode, CODE], ['--font-composer', many ? all.fontFamilyComposer : '', 'var(--font-sans)']]) { const n = css(v); if (n) s.setProperty(k, `${n}, ${base}`); else s.removeProperty(k) }
  s.setProperty('--font-size-prompt', many ? `${all.fontSizePrompt ?? 14}px` : 'var(--text-sm)')
  if (all.fontSizeCode) s.setProperty('--diffs-font-size', all.fontSizeCode + 'px')
  wear(all)
  if (all.fontSmoothing === false) s.removeProperty('-webkit-font-smoothing'); else s.setProperty('-webkit-font-smoothing', 'antialiased')
}
// Use one desktop settings read for both the palette and fonts. Keep the
// current colours in place until the replacement is ready to paint.
const dress = async (reset = false) => {
  const clientSettings = await stored()
  if (reset) bare()
  await extra.look?.({ clientSettings })
  await fonts(clientSettings)
}
let notices = [], lost = false, door = null
const page = () => aside('[data-app-modal]'), input = () => aside('[data-input=settings-find]'), layer = () => app.place('layer')?.firstElementChild
// Why a machine did not do what it was asked, for words that name it: not connected, not allowed, a strange answer or none.
const failed = e => e.cause === 0 ? 'off' : e.cause === 401 || e.cause === 403 ? 'no' : e.cause ? 'odd' : 'late'
Object.assign(extra, {
  'set-read': read,
  'blood-transition': prepareReveal,
  'look-adopted': v => { const { what, id, mark } = JSON.parse(v); try { localStorage.setItem(ADOPT[what] + id, mark) } catch { } },
  // One choice of several that are kept together, over what is stored now.
  'set-mix': v => { const { key, rest, change } = JSON.parse(v), now = own(key); extra['set-device'](JSON.stringify({ [key]: { ...rest, ...(now && typeof now === 'object' && !Array.isArray(now) ? now : {}), ...change } })) },
  'set-device': v => {
    if (lost) return
    const all = JSON.parse(v), rest = {}, was = {}
    // Storage that is full or closed keeps none of a change, and the page takes back what it showed.
    try { for (const k in all) if (OWN[k]) { was[k] = localStorage.getItem(OWN[k]); if (all[k] === null) localStorage.removeItem(OWN[k]); else localStorage.setItem(OWN[k], typeof all[k] === 'string' && BARE.test(OWN[k]) ? all[k] : JSON.stringify(all[k])) } else rest[k] = all[k] }
    catch (e) { lost = true; for (const k in was) try { was[k] === null ? localStorage.removeItem(OWN[k]) : localStorage.setItem(OWN[k], was[k]) } catch { } return void setTimeout(async () => { lost = false; await read(); if (Object.keys(all).some(k => /^@(look|bloodPalette|theme|mode|follow|halves|themes|published)$/.test(k))) app.event('set-theme-lost'); else unsaved(e); dress() }) }
    if (('@bloodPalette' in all || '@look' in all) && !Object.keys(rest).length) {
      return changeLook(() => dress(true))
    }
    if (Object.keys(all).some(k => /^@(look|bloodPalette|theme|mode|follow|halves|themes|published)$/.test(k))) bare()
    if (Object.keys(rest).length) write(rest).catch(unsaved); else dress()
  },
  'set-clear': () => { const e = input(); if (e) { e.value = ''; e.focus() } },
  // Settings took the place of `from`: the focus goes in with the reader, or to the row of the page they come back from.
  'set-enter': from => { if (!from.startsWith('settings')) door = document.activeElement
    setTimeout(() => { const p = page(), on = document.activeElement; if (!p || layer()) return
      const row = p.dataset.setPane === 'home' && p.querySelector(`[data-pane-link][data-id="${CSS.escape(from)}"]`)
      if (row) { row.focus({ preventScroll: true }); row.scrollIntoView({ block: 'nearest' }) } else if (!p.contains(on) || !on.checkVisibility()) p.focus({ preventScroll: true }) }) },
  'set-leave': () => { const to = door; door = null; setTimeout(() => { if (!page() && to?.isConnected && to !== document.body && to.checkVisibility()) to.focus({ preventScroll: true }) }) },
  'set-find-focus': () => setTimeout(() => { const e = input(); e?.focus(); e?.select() }),
  'set-near': () => requestAnimationFrame(() => find('[data-set-hot]')?.scrollIntoView({ block: 'nearest' })),
  // Brings a found setting into view and marks it for a moment.
  'set-show': id => setTimeout(() => { const e = document.getElementById(id); if (!e) return; e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); e.animate([{ backgroundColor: 'color-mix(in srgb, currentColor 12%, transparent)' }, { backgroundColor: 'transparent' }], 1600) }, 60),
  // The field of a shortcut, or the button it came from, once it is drawn; and the list that opens with a new row.
  'set-key-focus': q => setTimeout(() => q ? find(q)?.focus() : document.activeElement?.blur()),
  'set-key-press': q => setTimeout(() => find(q)?.click()),
  'set-focus': k => setTimeout(() => (find(`[data-set="${CSS.escape(k)}"]`) ?? document.getElementById(k))?.focus(), 40),
  // Scrolls the open provider into its list, and leaves the page where it is.
  'set-agent-near': id => setTimeout(() => { const row = find(`[data-provider-list] [data-id="${CSS.escape(id)}"]`), list = row?.closest('[data-provider-list]'); if (!list) return
    const a = list.getBoundingClientRect(), b = row.getBoundingClientRect()
    if (b.left < a.left || b.right > a.right) list.scrollLeft += b.left - a.left - 24
    if (b.top < a.top || b.bottom > a.bottom) list.scrollTop += b.top - a.top - 24 }, 40),
  // The rows of arguments moved: each field shows what its row holds now, and `k` gets the focus.
  'set-rows': k => setTimeout(() => { for (const e of document.querySelectorAll('[data-lines]')) if (e.value !== e.defaultValue) e.value = e.defaultValue; if (k) find(`[data-set="${CSS.escape(k)}"]`)?.focus() }, 40),
  // Asks the open machine over HTTP. The answer comes back as `set-http`, a refusal as `set-http-no`.
  'set-http': async v => { const [name, path, body, at] = JSON.parse(v); try { answer('set-http', name, await request(path, body, 'POST', at)) } catch (e) { answer('set-http-no', name, name.startsWith('caller:') ? failed(e) : e.message) } },
  'set-later': v => { const [ms, name] = JSON.parse(v); setTimeout(() => answer('set-later', name), ms) },
  // T3 keeps a consent to send audio with an id of its own, so another choice is another consent.
  'set-grant': v => { const [k, to] = JSON.parse(v); localStorage.setItem(OWN[k], JSON.stringify(to === null || to === 'off' ? to : k === '@voiceclean' ? crypto.randomUUID() : { id: crypto.randomUUID(), destination: to })); read() },
  // Two megabytes of notices stay here; the list goes without their texts.
  'set-notices': async () => { try { const r = await fetch(new URL('/third-party-licenses.json', base() || location.href), { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw Error(`The machine answered ${r.status}.`); notices = (await r.json()).entries; answer('set-http', 'notices', JSON.stringify(notices.map(({ noticeText, ...e }) => e))) } catch (e) { answer('set-http-no', 'notices', e.message) } },
  'set-notice': i => answer('set-http', 'notice:' + i, JSON.stringify(notices[i]?.noticeText ?? '')),
  'set-base': () => answer('set-base', '', base()),
  'set-copy-version': async v => { try { if (!navigator.clipboard) return answer('set-copied', '', 'Clipboard API is unavailable while copying version.'); await navigator.clipboard.writeText(v); answer('set-copied', v) } catch { answer('set-copied', '', 'Failed to copy version to the clipboard.') } },
  'set-copy': v => navigator.clipboard.writeText(v),
  // Whether the machine is this computer: then its sign-in can end on its own localhost, unless T3's desktop app catches it here.
  'set-from': id => { const here = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(base() || location.href).hostname); answer('set-from', id, here ? 'server' : 'client') },
  'gpt-from': id => { const here = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(base() || location.href).hostname); answer('gpt-from', id, (here && !bridge ? 'server' : bridge ? here ? 'desktop' : 'desktop-far' : 'client') + '\t' + location.href) },
  'auth-open': v => { try { if (bridge?.openExternal) bridge.openExternal(v).catch(() => app.event('auth-failed', 'open')); else window.open(v, '_blank', 'noreferrer') } catch { app.event('auth-failed', 'open') } },
  'auth-copy': async v => { try { await navigator.clipboard.writeText(v); app.event('auth-copied', '1'); setTimeout(() => app.event('auth-copied', ''), 2000) } catch { app.event('auth-failed', 'copy') } },
  'gpt-id': name => answer('gpt-id', 'codex_' + crypto.randomUUID(), name),
  'gpt-open': async v => { const [id, flow, url] = v.split('\t'); try { if (!bridge?.receiveProviderAuthCallback) return void window.open(url, '_blank', 'noreferrer'); const back = await bridge.receiveProviderAuthCallback(url); app.event('gpt-back', id + '\t' + flow, back) } catch { app.event('gpt-failed') } },
  'set-open': v => window.open(v, '_blank', 'noreferrer'),
  'set-file': v => { const { name, text } = JSON.parse(v), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click() },
  'set-allow': async mode => { if (typeof Notification === 'undefined' || !isSecureContext) return answer('set-allowed', mode, 'none'); try { answer('set-allowed', mode, await Notification.requestPermission() === 'granted' ? 'yes' : 'no') } catch { answer('set-allowed', mode, 'failed') } },
})
document.addEventListener('pointerdown', e => { if (e.target.hasAttribute?.('data-set-back') && !layer()) app.event('page-close') })
// Tab and Shift+Tab stay in the page: past its last control comes its first. The browser takes the steps between.
const round = e => {
  const p = page(), on = document.activeElement, seen = x => x.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true })
  const all = [...p.querySelectorAll('a[href],button,input,select,textarea,summary,iframe,[tabindex],[contenteditable=true]')].filter(x => x.tabIndex >= 0 && !x.matches(':disabled') && !x.closest('[inert]') && seen(x) && !(x.type === 'radio' && !x.checked && p.querySelector(`input[type=radio][name="${CSS.escape(x.name)}"]:checked`)))
  if (p.contains(on) && all.some(x => x !== on && on.compareDocumentPosition(x) & (e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING) && !x.contains(on))) return
  e.preventDefault(); (all.at(e.shiftKey ? -1 : 0) ?? p).focus()
}
// Something lies over the page that is no menu or window of `layer`, or the key was pressed in it: the page's letters are not meant.
const under = e => !!e.target.closest?.('[role=dialog]:not([data-app-modal]),[aria-modal=true]:not([data-app-modal]),[data-slot$=popup]:not([data-app-modal]),[data-context-menu=true]') || [...document.querySelectorAll('[aria-modal=true],[role=alertdialog],[data-context-menu=true]')].some(d => !d.hasAttribute('data-app-modal') && !d.closest('[inert]') && d.checkVisibility())
document.addEventListener('keydown', e => {
  if (!page() || e.defaultPrevented || (layer() && !find('[data-set-record]'))) return
  const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable, box = input()
  // The sidebar beside the settings keeps the keys of its own fields.
  if (typing && page().matches('[data-set-pane]') && e.target.closest('[data-app-sidebar]')) return
  // The field of a shortcut takes every key, but Tab leaves it when it does not listen.
  const own = e.target.dataset?.record
  if (find('[data-set-record]') || (own !== undefined && e.key !== 'Tab')) { e.preventDefault(); e.stopPropagation(); return app.event('set-keys-press', JSON.stringify([e.key, e.code, e.metaKey, e.ctrlKey, e.altKey, e.shiftKey, mac, !!e.getModifierState?.('AltGraph')]), own ?? '') }
  if (e.key === 'Tab' && !e.metaKey && !e.ctrlKey && !e.altKey) return round(e)
  if (e.target === box && box) { if (['Escape', 'ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); app.event('set-find-key', e.key) } return }
  if (e.target.dataset?.age && !e.isComposing && e.keyCode !== 229 && age(e)) { e.preventDefault(); e.stopPropagation(); return }
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!typing) return app.event('page-close'); e.target.blur(); return page()?.focus({ preventScroll: true }) }
  if (box && ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key === 'f')) && !under(e)) { e.preventDefault(); if (box.checkVisibility()) { box.focus(); box.select() } else app.event('set-find-open') }
  if (app.place('use-head') && !typing && !e.repeat && e.key !== 'Tab' && e.key !== ' ' && e.key !== 'Enter' && !under(e)) app.event('set-use-key', JSON.stringify([e.key, e.code, e.metaKey, e.ctrlKey, e.altKey, e.shiftKey, mac]))
  if (e.key === 'Enter' && e.target.dataset?.set && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur() }
  if ((e.key === ' ' || e.key === 'Enter') && e.target.getAttribute?.('role') === 'switch') { e.preventDefault(); e.target.click() }
}, true)
// The days of a rule: what is typed is saved with Enter or when the focus leaves the row, never while it moves to the switch beside it.
const edited = f => f && f.value !== f.getAttribute('value') ? f.value : ''
const age = e => { const f = e.target, k = f.dataset.age, side = f.closest('[data-age-row]')
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { side.querySelector(`[data-slot=number-field-${e.key === 'ArrowUp' ? 'increment' : 'decrement'}]`).click(); return true }
  if (e.key === 'Enter') { app.event('set-age-enter', k, edited(f)); f.value = f.getAttribute('value') ?? f.value; f.select(); return true }
  if (e.key !== 'Escape' || (!edited(f) && !f.hasAttribute('data-age-new') && !f.held)) return false
  app.event('set-age-back', k); if (f.isConnected) { f.value = f.getAttribute('value'); f.select() } return true }
extra['age-focus'] = k => setTimeout(() => { const f = find(`[data-age="${CSS.escape(k)}"]`); f?.focus(); f?.select() }, 20)
document.addEventListener('beforeinput', e => { if (e.target.dataset?.age && e.data && /[^\d.,\s+-]/.test(e.data)) e.preventDefault() }, true)
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-age-row] [role=switch]')) e.preventDefault() })
document.addEventListener('focusout', e => { const r = e.target.closest?.('[data-age-row]'), f = r?.querySelector('[data-age]'); if (!f) return; const stays = r.contains(e.relatedTarget), text = e.target === f ? edited(f) : ''
  setTimeout(() => { if (f.isConnected) app.event(stays ? 'set-age-keep' : 'set-age-leave', f.dataset.age, text) }) })
// Arrow keys, Home, End, Enter and letters work in an open list, as they do in T3's own.
let letters = '', lettersAt = 0
addEventListener('keydown', e => {
  const list = aside('[data-r=layer] :is([data-set-list],[data-set-menu])'); if (!list || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return
  const rows = [...list.querySelectorAll('[role=option],[role^=menuitem]')], i = rows.findIndex(r => r.hasAttribute('data-highlighted')), typing = e.target.closest?.('input'), stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
  const go = r => { if (!r) return; for (const o of rows) o.removeAttribute('data-highlighted'); r.setAttribute('data-highlighted', ''); r.scrollIntoView({ block: 'nearest' }) }
  if (e.key === 'ArrowDown') { stop(); go(rows[Math.min(i + 1, rows.length - 1)]) } else if (e.key === 'ArrowUp') { stop(); go(rows[i < 0 ? rows.length - 1 : Math.max(i - 1, 0)]) }
  else if (!typing && e.key === 'Home') { stop(); go(rows[0]) } else if (!typing && e.key === 'End') { stop(); go(rows.at(-1)) }
  else if (e.key === 'Enter' || (e.key === ' ' && !typing && !letters)) { stop(); rows[i]?.click() }
  else if (!typing && e.key.length === 1) { stop(); const now = Date.now(); letters = (now - lettersAt < 700 ? letters : '') + e.key.toLowerCase(); lettersAt = now; const from = letters.length > 1 ? Math.max(i, 0) : i + 1; go([...rows.slice(from), ...rows.slice(0, from)].find(r => r.textContent.trim().toLowerCase().startsWith(letters))) }
}, true)
document.addEventListener('mouseover', e => { const r = e.target.closest?.('[data-r=layer] [data-set-menu] [role^=menuitem],[data-r=layer] [data-set-list] [role=option]'); if (!r) return; for (const o of r.closest('[data-set-menu],[data-set-list]').querySelectorAll('[data-highlighted]')) if (o !== r) o.removeAttribute('data-highlighted'); r.setAttribute('data-highlighted', '') }, true)
// A setting's field that nobody is typing in shows what holds: new values, a reset and a refused one also reach a field that was typed in.
const level = e => { if (/^[ds]:/.test(e.dataset?.set ?? '') && /^(text|number|textarea)$/.test(e.type) && e !== document.activeElement && e.value !== e.defaultValue) e.value = e.defaultValue }
new MutationObserver(list => { for (const m of list) level(m.target) }).observe(document, { subtree: true, attributeFilter: ['value'] })
document.addEventListener('focusout', e => { if (e.target.dataset?.set) setTimeout(level, 50, e.target) })
// The field of a colour, in the settings and in a group: Enter and leaving it take three digits, Escape forgets them.
const hued = (e, how) => { const t = e.target; if (t.dataset?.set !== 'hue:hex' && t.dataset?.input !== 'menus-grp-hex') return; app.event('hue-field', '', how); if (how !== 'Escape') setTimeout(() => { if (t.isConnected && (how === 'left' || t.defaultValue.length === 7)) t.value = t.defaultValue }) }
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === 'Escape') && !e.isComposing && e.keyCode !== 229) hued(e, e.key) }, true)
document.addEventListener('focusout', e => hued(e, 'left'))
// Leaving the field would take this button away in the middle of the click.
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-act=hue-keep]')) e.preventDefault() })
document.addEventListener('click', e => { if (e.target.closest?.('[data-act=set-reset]')) setTimeout(() => document.querySelectorAll('textarea[data-set]').forEach(level), 50) })
document.addEventListener('change', e => { const k = e.target.dataset?.set; if (k) app.event('set-text', k, e.target.value) })
// Lines pasted into the row of an argument become a row each. A single line copied with its line break stays in its row.
document.addEventListener('paste', e => {
  const f = e.target; if (!f.hasAttribute?.('data-lines')) return
  const t = e.clipboardData.getData('text/plain'); if (!/[\r\n]/.test(t.replace(/^[\r\n]+|[\r\n]+$/g, ''))) return
  e.preventDefault(); const from = f.selectionStart ?? f.value.length
  app.event('set-lines', f.dataset.set, f.value.slice(0, from) + t + f.value.slice(f.selectionEnd ?? from))
})
// A slider shows its value as it moves and is saved once it rests.
let rest
document.addEventListener('input', e => { const k = e.target.dataset?.slide, now = e.target.dataset?.set; if (now && e.target.closest('[data-set-now]') || e.target.hasAttribute?.('data-live')) app.event('set-text', now, e.target.value); if (k) { clearTimeout(rest); rest = setTimeout(() => app.event('set-slide', k, e.target.value), 30) } })
// The small picture of panels opens and closes at the chosen speed.
document.addEventListener('click', e => { const b = e.target.closest?.('[data-replay]'); if (!b) return; const [left, middle, right] = b.children, foot = middle.lastElementChild; for (const [n, ...cs] of [[left, 'w-4', 'w-0'], [right, 'w-5', 'w-0'], [foot, 'h-2', 'h-0', 'border-t', 'border-t-0']]) for (const c of cs) n.classList.toggle(c) })
// A chart tells which day the pointer is over; what it says about that day follows the pointer.
let plot = null, day = -1
const aim = e => { const p = e.target.closest?.('[data-use-plot]') ?? null, box = p?.getBoundingClientRect(), n = +(p?.dataset.n ?? 0), at = p && n && box.width ? Math.min(n - 1, Math.max(0, Math.round((e.clientX - box.left) / box.width * (n - 1)))) : -1
  if (at !== day || (p && p !== plot)) { const was = plot; plot = p; day = at; if (p || was) app.event('set-use-at', (p ?? was).dataset.usePlot, String(at)) }
  if (at < 0) return
  const tip = p.querySelector('[data-use-tip]'); if (!tip) return
  const x = e.clientX - box.left, y = e.clientY - box.top, w = tip.offsetWidth, h = tip.offsetHeight, keep = (v, size, most) => Math.min(Math.max(0, v + 12 + size <= most ? v + 12 : v - 12 - size), Math.max(0, most - size))
  tip.style.left = keep(x, w, box.width) + 'px'; tip.style.top = keep(y, h, box.height) + 'px' }
document.addEventListener('mousemove', e => { if (find('[data-use-plot]')) aim(e) })
// A price takes only what can become an amount; a row with a missing price is told once the focus has left it.
const rateLike = /^\s*(?:\d*[.,]?\d*|(?:\d+[.,]?\d*|[.,]\d+)e[+-]?\d*)\s*$/i
document.addEventListener('beforeinput', e => { if (e.target.hasAttribute?.('data-rate')) e.target.before = e.target.value }, true)
document.addEventListener('input', e => { const t = e.target; if (!t.hasAttribute?.('data-rate')) return; const was = t.before ?? '', next = t.value; if (rateLike.test(next)) return; if (next.length < was.length) { let n = 0; while (n < next.length && next[n] === was[n]) n++; if (next.slice(n) === was.slice(was.length - (next.length - n))) return } t.value = was; e.stopImmediatePropagation() }, true)
for (const [on, to] of [['focusin', e => e.target], ['focusout', e => e.relatedTarget]]) document.addEventListener(on, e => { const r = e.target.closest?.('[data-price-row]'), n = to(e)?.closest?.('[data-price-row]'); if (r && (on === 'focusin' || n !== r)) app.event('set-use-price-row', n?.dataset.priceRow ?? '') })
// Some boxes open while the pointer rests on their button and close when it leaves both. A press keeps them open.
let peek, wait
document.addEventListener('mouseover', e => {
  const b = e.target.closest?.('[data-peek]'); clearTimeout(wait)
  if (b) { if (peek === b && layer() || layer() && !peek) return; wait = setTimeout(() => { if (!b.isConnected) return; peek = b; const r = b.getBoundingClientRect(); app.event('at', '', [r.x, r.y, r.width, r.height, innerWidth, innerHeight].map(Math.round).join(' ')); app.event(b.dataset.act, b.dataset.id ?? '') }, peek && layer() ? 0 : 300) }
  else if (peek && !e.target.closest?.('[data-r=layer]')) wait = setTimeout(() => { peek = null; if (layer()) app.event('layer-close') }, 120)
})
document.addEventListener('click', () => { clearTimeout(wait); peek = null }, true)
// Lists fade where they go on.
const fade = e => { for (const [way, at, n] of [['y', e.scrollTop, e.scrollHeight - e.clientHeight], ['x', e.scrollLeft, e.scrollWidth - e.clientWidth]]) { e.style.setProperty(`--scroll-area-overflow-${way}-start`, at + 'px'); e.style.setProperty(`--scroll-area-overflow-${way}-end`, n - at + 'px') } }
const fades = () => { for (const e of document.querySelectorAll('[data-set-fade]')) fade(e) }
document.addEventListener('scroll', e => { if (e.target.hasAttribute?.('data-set-fade')) fade(e.target) }, true)
addEventListener('resize', fades)
new MutationObserver(fades).observe(app.place('window') ?? document.body, { childList: true, subtree: true })
// T3 Code's window on a Mac has no bar of its own: ours stays below its buttons.
if (came) answer('gpt-came', '', came)
if (document.documentElement.matches('.electron.mac')) document.documentElement.style.setProperty('--titlebar', '52px')
// A window of the settings takes the focus when it opens, its first control first, as T3's do.
// One that names its first control, by data-first, does so everywhere.
let shown = null, opener = null, leads = false
// Safari types where the caret was, not where the focus is, so the message box behind such a window takes no keys from the moment it opens.
const shut = () => { const over = !!page(), box = find('[data-input=draft]')?.parentElement; if (!box || box.inert === over) return; box.inert = over
  // What was told to take the focus while it was shut gets it now.
  if (!over && !matchMedia('(pointer: coarse)').matches) requestAnimationFrame(() => { if (document.activeElement === document.body && !layer() && !page()) box.querySelector('[data-input=draft]')?.focus({ preventScroll: true }) }) }
new MutationObserver(shut).observe(app.place('window') ?? document.body, { childList: true, subtree: !app.place('window') })
new MutationObserver(() => { const lead = find('[data-r=layer] [data-first]'), d = page() || lead ? find('[data-r=layer] [role=dialog]:not([inert] *),[data-r=layer] [role=alertdialog]') : null; if (d === shown) return; if (!shown) opener = document.activeElement; shown = d; const led = leads; leads = !!lead
  // Closed, the focus goes back to what opened it.
  if (!d) { const from = opener; if ((page() || led) && from && from !== document.body) setTimeout(() => { if (from.isConnected && (page() || led) && !layer()) from.focus({ preventScroll: true }) }) }
  if (d) setTimeout(() => { if (d.isConnected && !d.contains(document.activeElement)) [...d.querySelectorAll('[data-first]'), ...d.querySelectorAll('button,input,textarea,select,a[href],[tabindex="0"]')].find(e => !e.disabled && e.tabIndex >= 0 && e.checkVisibility())?.focus({ preventScroll: true }) }, 60) }).observe(app.place('layer') ?? document.body, { childList: true, subtree: true })
for (const [on, name] of [['focusin', 'set-key-hear'], ['focusout', 'set-key-quiet']]) document.addEventListener(on, e => { const id = e.target.dataset?.record; if (id !== undefined && (on === 'focusout' || !e.target.hasAttribute('data-set-record'))) answer(name, id) })
const tellMac = () => app.event('set-mac', mac ? 'yes' : 'no', /linux/i.test(navigator.platform) ? 'linux' : '')
read(); fonts(); tellMac(); hello.push(read, tellMac)
// Another tab, or T3 Code itself at this address, changed something.
addEventListener('storage', e => { if (e.key === KEY || Object.values(OWN).includes(e.key)) { read(); dress() } })
