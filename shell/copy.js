// Copies text, a thread also as the chip T3 Code pastes, and tells Blood how it went. src/copy_ref.blood decides what.
import { extra } from './main.js'
const safe = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** A fragment of a message as HTML, which every clipboard takes. */
export const framed = (text, part) => `<pre data-t3-context-fragment="${encodeURIComponent(part)}">${safe(text)}</pre>`
const kinds = (text, c) => {
  if (!c) return { 'text/plain': text }
  const part = JSON.stringify({ version: 1, source: { environmentId: c.environmentId }, records: [{ version: 1, kind: 'thread', contextId: c.contextId, label: c.title, environmentId: c.environmentId, threadId: c.threadId, title: c.title }] })
  return { 'text/plain': text, 'web application/x-t3-context-fragment+json': part, 'text/html': framed(text, part) }
}
// A page without a secure address has no clipboard of its own, only the one of a copy event.
const old = all => {
  const was = document.activeElement, box = document.createElement('textarea'); box.value = all['text/plain']; box.readOnly = true; box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  const fill = e => { e.preventDefault(); e.stopImmediatePropagation(); for (const k in all) e.clipboardData.setData(k, all[k]) }
  document.body.append(box); addEventListener('copy', fill, true)
  try { box.focus({ preventScroll: true }); box.select(); return document.execCommand('copy') } catch { return false } finally { removeEventListener('copy', fill, true); box.remove(); was?.focus?.({ preventScroll: true }) }
}
export const write = async all => {
  const c = navigator.clipboard
  if (!c?.writeText) { if (old(all)) return ''; return 'gone' }
  if (all['text/html'] && c.write && window.ClipboardItem) for (const skip of ['', 'web ']) {
    try { await c.write([new ClipboardItem(Object.fromEntries(Object.entries(all).filter(([k]) => !skip || !k.startsWith(skip)).map(([k, v]) => [k, new Blob([v], { type: k })])))]); return '' } catch {}
  }
  try { await c.writeText(all['text/plain']); return '' } catch (e) { if (old(all)) return ''; console.error(e); return 'refused' }
}
extra['copy-out'] = async v => {
  const o = JSON.parse(v); if (!o.text) return
  const bad = await write(kinds(o.text, o.chip))
  if (bad) window.bloodCode.event('menu-uncopied', o.wrong, o.short ? '' : bad === 'gone' ? `Clipboard API is unavailable while copying ${o.what}.` : `Failed to copy ${o.what} to the clipboard.`)
  else if (o.then) window.bloodCode.event(o.then, o.of)
  else if (o.done) window.bloodCode.event('menu-copied', o.done, o.note)
}
