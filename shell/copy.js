// Copies text, a thread also as the chip T3 Code pastes, and tells Blood how it went. src/copy_ref.blood decides what.
import { extra } from './main.js'
const digest = t => {
  let a = 0x811c9dc5, b = 0x9dc5811c
  for (let i = 0; i < t.length; i++) { a = Math.imul(a ^ t.charCodeAt(i), 0x01000193) >>> 0; b = Math.imul(b ^ t.charCodeAt(t.length - 1 - i), 0x01000193) >>> 0 }
  return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0')
}
const idOf = t => /^[a-z0-9_-]{1,128}$/i.test(t) ? t : `${t.replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'ctx'}-${digest(t)}`
const safe = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const kinds = (text, c) => {
  if (!c) return { 'text/plain': text }
  const part = JSON.stringify({ version: 1, source: { environmentId: c.environmentId }, records: [{ version: 1, kind: 'thread', contextId: idOf(`thread_${c.threadId}`), label: c.title, environmentId: c.environmentId, threadId: c.threadId, title: c.title }] })
  return { 'text/plain': text, 'web application/x-t3-context-fragment+json': part, 'text/html': `<pre data-t3-context-fragment="${encodeURIComponent(part)}">${safe(text)}</pre>` }
}
// A page without a secure address has no clipboard of its own, only the one of a copy event.
const old = all => {
  const was = document.activeElement, box = document.createElement('textarea'); box.value = all['text/plain']; box.readOnly = true; box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  const fill = e => { e.preventDefault(); e.stopImmediatePropagation(); for (const k in all) e.clipboardData.setData(k, all[k]) }
  document.body.append(box); addEventListener('copy', fill, true)
  try { box.focus({ preventScroll: true }); box.select(); return document.execCommand('copy') } catch { return false } finally { removeEventListener('copy', fill, true); box.remove(); was?.focus?.({ preventScroll: true }) }
}
const write = async all => {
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
