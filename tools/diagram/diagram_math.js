// Sets the `$$…$$` in diagram labels. shell/diagram_math.js is this file with KaTeX in it; only such a diagram loads it.
import katex from 'katex'

const known = new Map()
let probe
/// pele asks on every layout, so an answer is kept.
export default (tex, size) => {
  const key = `${size}:${tex}`; if (known.has(key)) return known.get(key)
  let markup = null
  try {
    if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:absolute;left:-9999px;visibility:hidden;display:inline-block;white-space:nowrap'; document.body.append(probe) }
    probe.style.fontSize = size + 'px'
    // No commands that write links, classes or HTML.
    probe.innerHTML = katex.renderToString(tex, { displayMode: true, output: 'mathml', throwOnError: true, trust: false, strict: 'ignore', maxSize: 20, maxExpand: 1000 })
    const e = probe.querySelector('math'); e?.querySelector('annotation')?.remove()
    if (e) { const { width, height } = e.getBoundingClientRect(); markup = { html: e.outerHTML, width, height } }
  } catch { /* What KaTeX cannot read stays readable as its source. */ }
  known.set(key, markup); return markup
}
