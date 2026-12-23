// Draws Mermaid diagrams. shell/diagram.js is this file with pele and DOMPurify in it (tools/diagram/build.sh).
// The page loads it when a diagram is on it. How labels, links and math are treated is T3's MermaidDiagram.tsx.
import * as pele from 'pele/lazy'
import DOMPurify from 'dompurify'

const KINDS = 'flowchart sequence class state er pie gantt gitGraph mindmap timeline journey xychart quadrantChart requirement c4 sankey block packet kanban architecture radar treemap info agentflow usecase railroad treeView venn cynefin wardley swimlane ishikawa eventmodeling'.split(' ')
let math = null
/// Everything a diagram needs, so that drawing one later takes no turn of the event loop.
export const ready = async typeset => { if (typeset) math = typeset; await Promise.all(KINDS.map(k => pele.load(k))) }

// Diagrams come from messages. pele escapes labels, and links and pictures are off; this is the second guard.
const FORBID_ATTR = ['href', 'xlink:href', 'src', 'srcset']
const plain = svg => DOMPurify.sanitize(svg, { FORBID_ATTR, FORBID_TAGS: ['a', 'image', 'foreignObject', 'style'], USE_PROFILES: { svg: true, svgFilters: true }, RETURN_DOM_FRAGMENT: true })
// What KaTeX writes, without its note of the source.
const TAGS = new Set('math menclose mfrac mi mlabeledtr mn mo mover mpadded mphantom mroot mrow mspace msqrt mstyle msub msubsup msup mtable mtd mtext mtr munder munderover'.split(' '))
const TRAITS = new Set('accent accentunder columnalign columnlines columnspacing depth displaystyle fence largeop linebreak linethickness lspace mathbackground mathcolor mathsize mathvariant maxsize minsize notation rowlines rowspacing rspace scriptlevel separator stretchy voffset'.split(' '))
const mathly = svg => DOMPurify.sanitize(svg, { ADD_TAGS: ['foreignObject', ...TAGS], ADD_ATTR: (name, tag) => TAGS.has(tag) && TRAITS.has(name), HTML_INTEGRATION_POINTS: { foreignobject: true }, FORBID_ATTR, FORBID_TAGS: ['a', 'img', 'image', 'script', 'style'], USE_PROFILES: { svg: true, svgFilters: true, html: true }, RETURN_DOM_FRAGMENT: true })

/// Draws `source` in `e` and draws it again when the room changes. `said` hears the error, or nothing when it is drawn.
export function draw(e, source, said) {
  const typeset = source.includes('$$') ? math : null
  // T3 keeps the author's direction: a wide diagram gets smaller instead of turning.
  return pele.mount(e, source, { links: false, images: false, zoom: false, autoDirection: false, ...(typeset ? { math: typeset, sanitize: mathly } : { sanitize: plain }), onRender: () => said(''), onError: x => said(x instanceof Error && x.message || 'The diagram could not be rendered.') })
}

const COLORS = ['bg', 'fg', 'muted', 'line', 'surface', 'surface-alt', 'border', 'accent', 'critical', ...Array.from({ length: 8 }, (_, i) => `series-${i + 1}`)]
let last
/// An address for the diagram as a picture. The one before it ends.
export function picture(svg) {
  const e = svg.cloneNode(true), now = getComputedStyle(svg)
  for (const c of COLORS) { const v = now.getPropertyValue('--pele-' + c).trim(); if (v) e.style.setProperty('--pele-' + c, v) }
  e.style.maxWidth = 'none'; e.style.backgroundColor = getComputedStyle(document.body).backgroundColor
  if (last) URL.revokeObjectURL(last)
  return last = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(e)], { type: 'image/svg+xml' }))
}
