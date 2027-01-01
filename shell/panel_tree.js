// The tree of the project's files: keys, saving several files, and dragging rows into a message. Decisions are in src/panel_tree_pick.blood.
import { aside, extra, save } from './main.js'
import { read } from './media.js'
import { pen } from './comp_rich.js'
const app = window.bloodCode, MENTION = 'application/x-t3code-composer-mention'
const row = e => e.composedPath().find(n => n.dataset?.act === 'panel-node')
const shade = e => e.getRootNode().host?.localName === 'file-tree-container'
document.addEventListener('keydown', e => {
  const r = row(e); if (!r || !shade(r) || e.altKey || e.isComposing) return
  const more = e.metaKey || e.ctrlKey, key = more ? e.key.toLowerCase() : e.key
  if (more ? !['a', ' '].includes(key) : !/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(key)) return
  e.preventDefault(); e.stopImmediatePropagation(); app.event('panel-tree-key', r.dataset.id, (e.shiftKey ? 's' : '') + (more ? 'm' : '') + ' ' + key)
}, true)
extra['panel-tree-focus'] = v => {
  const cut = v.indexOf('\n'), top = +v.slice(0, cut), id = v.slice(cut + 1)
  const go = n => requestAnimationFrame(() => {
    const root = document.querySelector('file-tree-container')?.shadowRoot, list = root?.querySelector('[data-watch=panel-tree]'); if (!list) return
    if (top < list.scrollTop) list.scrollTop = top; else if (top + 24 > list.scrollTop + list.clientHeight) list.scrollTop = top + 24 - list.clientHeight
    const r = root.querySelector(`[data-k="${CSS.escape(id)}"]`); if (r) r.focus({ preventScroll: true }); else if (n) go(n - 1)
  })
  go(20)
}
// Files that are saved one after another, with the pause a browser needs between two downloads.
extra['panel-pack-wait'] = turn => setTimeout(() => app.event('panel-pack-slow', turn), 300)
extra['panel-pack'] = async v => {
  const [id, name, url] = v.split('\n'); let why = ''
  try { save(name, await read(url)); await new Promise(done => setTimeout(done, 100)) } catch (e) { why = e.message || 'away' }
  app.event('panel-pack-did', id, why)
}
let said = ''
extra['panel-tree-mention'] = t => { said = t }
document.addEventListener('dragstart', e => {
  const r = row(e); if (!r || !shade(r)) return
  said = ''; app.event('panel-tree-drag', r.dataset.id)
  if (!said) return void e.preventDefault()
  e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData(MENTION, said)
}, true)
const box = e => e.dataTransfer?.types.includes(MENTION) && e.target.closest?.('[data-chat-composer-surface]')
const light = on => { for (const b of document.querySelectorAll('[data-chat-composer-surface]')) for (const c of ['bg-accent/45', 'ring-1', 'ring-inset', 'ring-primary/70']) b.classList.toggle(c, b === on) }
for (const k of ['dragenter', 'dragover']) document.addEventListener(k, e => { const b = box(e); if (!e.dataTransfer?.types.includes(MENTION)) return; light(b); if (b) { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'move' } }, true)
document.addEventListener('dragleave', e => { if (!e.relatedTarget && e.dataTransfer?.types.includes(MENTION)) light() }, true)
document.addEventListener('dragend', () => light(), true)
document.addEventListener('drop', e => {
  if (!box(e)) return
  e.preventDefault(); e.stopPropagation(); light()
  const field = aside('[data-input=draft]'); if (!pen() || !field || field.getAttribute('contenteditable') === 'false') return void app.event('panel-tree-no')
  app.event('panel-tree-drop', '', e.dataTransfer.getData(MENTION))
}, true)
