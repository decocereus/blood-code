// Broadcast mode: covers emails, addresses of machines, keys, tokens and prices wherever they are on the page, as T3 Code does (useBroadcastMode.ts).
// Only what is seen changes, never the text. The browser paints the covers (CSS highlights), which Blood cannot reach.
const KEY = 'blood:broadcast', css = `
::selection { background-color: rgb(75 130 255 / 40%) }
/* In forced colours Chromium needs the rule on the element the text is in. */
::highlight(broadcast), [data-broadcast-highlight]::highlight(broadcast), .ProseMirror *::highlight(broadcast) { color: transparent; background-color: #808080; text-shadow: none }
@media (forced-colors: active) {
  [data-broadcast-highlight], .ProseMirror * { forced-color-adjust: none; color: CanvasText; background-color: Canvas }
  :where([data-broadcast-highlight]) > :not([data-broadcast-highlight]) { forced-color-adjust: auto }
}
:is(input, textarea):is([data-broadcast-mask], [data-broadcast-field]) {
  -webkit-text-security: disc; caret-color: var(--foreground);
  @supports not (-webkit-text-security: disc) { forced-color-adjust: none; color: transparent; &::selection { color: transparent } }
}
[data-broadcast-private] { visibility: hidden }
[data-broadcast-mask]:not(input, textarea) { clip-path: inset(50%); pointer-events: none }
`
// Each chip by itself, so that a recording's 1:07 and the next $ do not make a price.
const chip = '.composer-tiptap [contenteditable="false"]', block = `p, .line, [data-line], li, td, th, h1, h2, h3, h4, h5, h6, blockquote, ${chip}`
const sensitive = new RegExp([
  /[\w.+%-]{1,64}@[\w.-]+\.[a-z]{2,}/,
  /\b(?:\d{1,3}\.){3}\d{1,3}\b/,
  /(?:[\da-f]{0,4}:){3,7}[\da-f]{0,4}|[\da-f]{0,4}::[\da-f]{1,4}\b/,
  /\b(?:sk[-_]|gh[pousr]_|github_pat_|glpat-|xox[baprs]-|AIza|AKIA|npm_|hf_)[\w-]{8,}/,
  /\b(?:bearer\s+|[\w-]{0,64}(?:api[_-]?key|token|password|secret)\b["']?\s*[:=]\s*["']?)[\w.+/%=~-]{6,}/,
  /(?:US\$|[$€£])\s?\d[\d,.\u00a0\u202f]*|\b\d[\d,.\u00a0\u202f]{0,32}\s?(?:US\$|\$US\b|[$€£]|USD\b)/,
].map(p => p.source).join('|'), 'gi')
const element = n => n?.nodeType === 1, field = n => element(n) && (n.localName === 'input' || n.localName === 'textarea')
// The text of a paragraph in one piece: a key can be split over several spans. Anywhere else only text side by side belongs together.
const words = root => {
  const whole = element(root) && root.matches(block), parts = []; let text = ''
  const take = n => {
    if (n.nodeType === 3) { const start = text.length; text += n.nodeValue; parts.push({ node: n, start, end: text.length }) }
    else if (n !== root && element(n) && (!whole || n.matches(block))) text += whole && n.matches(chip) ? '\uFFFC' : '\n'
    else for (let c = n.firstChild; c; c = c.nextSibling) take(c)
  }
  take(root); return { text, parts }
}
const begin = sheet => {
  const mask = CSS.highlights && new Highlight(); if (mask) { mask.priority = 2147483647; CSS.highlights.set('broadcast', mask) }
  const watched = new Map(), covers = new Map(), dirty = new Set()
  const queue = n => { if (n) dirty.add(element(n) && n.closest(block) || n) }
  const bare = root => { for (const { range, owner } of covers.get(root) ?? []) { mask?.delete(range); owner?.removeAttribute('data-broadcast-highlight') } covers.delete(root) }
  const flush = () => {
    for (const root of dirty) bare(root)
    for (const root of dirty) {
      if (!root.isConnected) continue
      const { text, parts } = words(root)
      // A browser without highlights hides the whole paragraph.
      if (!mask) { if (element(root) && !field(root)) root.toggleAttribute('data-broadcast-mask', text.search(sensitive) >= 0); continue }
      const painted = []; let i = 0
      for (const m of text.matchAll(sensitive)) {
        const end = m.index + m[0].length
        while (i < parts.length) {
          const p = parts[i]; if (p.start >= end) break
          if (p.end > m.index && p.end > p.start) {
            const range = new StaticRange({ startContainer: p.node, startOffset: Math.max(0, m.index - p.start), endContainer: p.node, endOffset: Math.min(p.end, end) - p.start }), at = p.node.parentElement ?? root.host
            // The editor draws a paragraph again when its attributes change, which would bring us back here without end: there the style sheet names all of it instead.
            const owner = at?.closest('.ProseMirror') ? null : at
            mask.add(range); owner?.toggleAttribute('data-broadcast-highlight', true); painted.push({ range, owner })
          }
          if (p.end >= end) break
          i++
        }
      }
      if (painted.length) covers.set(root, painted)
    }
    dirty.clear()
  }
  const scan = n => { if (field(n)) n.toggleAttribute('data-broadcast-mask', n.value.search(sensitive) >= 0) }, typed = e => scan(e.target)
  const visit = root => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
    for (let n = root; n; n = walk.nextNode()) {
      if (n.nodeType === 3) { queue(n.parentNode); continue }
      if (!element(n)) continue
      if (covers.has(n)) dirty.add(n)
      scan(n); const inner = n.shadowRoot
      if (inner && n.isConnected && !watched.has(inner)) watch(inner)
      if (inner && !n.isConnected && watched.has(inner)) { leave(inner); visit(inner) }
    }
  }
  const changed = list => {
    for (const c of list) {
      if (c.type === 'characterData') queue(c.target.parentNode); else if (c.type === 'attributes') scan(c.target)
      else { queue(c.target); c.removedNodes.forEach(visit); c.addedNodes.forEach(visit); scan(c.target) }
    }
    flush()
  }
  const watch = root => {
    const eye = new MutationObserver(changed), at = root === document ? document.body : root; watched.set(root, eye); root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet]; visit(at)
    eye.observe(at, { subtree: true, childList: true, characterData: true, attributeFilter: ['value', 'type'] }); root.addEventListener('input', typed, true); root.addEventListener('focusout', typed)
  }
  const leave = root => {
    watched.get(root)?.disconnect(); watched.delete(root); root.adoptedStyleSheets = root.adoptedStyleSheets.filter(s => s !== sheet); root.removeEventListener('input', typed, true); root.removeEventListener('focusout', typed)
    for (const e of root.querySelectorAll('[data-broadcast-mask]')) e.removeAttribute('data-broadcast-mask')
  }
  watch(document); flush()
  return () => { for (const root of [...watched.keys()]) leave(root); for (const root of [...covers.keys()]) bare(root); CSS.highlights?.delete('broadcast') }
}
let stop
/// Starts or ends it. The next start covers from its first frame on, before the settings are read (main.js), and shows no picture of the last page (boot_ghost.js).
export const broadcast = on => {
  if (on === !!stop) return
  try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY) } catch { }
  if (on) { const sheet = new CSSStyleSheet(); sheet.replaceSync(css); stop = begin(sheet) } else { stop(); stop = undefined }
}
try { if (localStorage.getItem(KEY)) broadcast(true) } catch { }
