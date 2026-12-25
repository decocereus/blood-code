// A picture of the page as it is now, drawn once: words, boxes, icons and pictures at the places the browser gave them.
// The ride needs one, because a page cannot be bent, burst or sunk while it is still a page. It is seen for a few seconds, moving.
const clear = c => !c || c === 'transparent' || /[,/]\s*0\)$/.test(c)
// A picture that another site gave could be drawn but never handed on.
const ours = (e, t) => { if (t === 'canvas') return true; const u = e.currentSrc; if (!u) return false; const at = new URL(u, location.href); return at.origin === location.origin || /^(data|blob):$/.test(at.protocol) || !!e.crossOrigin }
// It stands on its head, as WebGL reads pictures. It is drawn without the graphics card: there Chrome loses what comes after a WebGPU canvas.
export function picture(stage, wide, tall) {
  const c = new OffscreenCanvas(wide, tall), g = c.getContext('2d', { willReadFrequently: true }), k = wide / stage.w, vw = innerWidth, vh = innerHeight, words = []; let left = 6000
  const paper = [document.body, document.documentElement].map(e => getComputedStyle(e).backgroundColor).find(v => !clear(v)) ?? '#101010'
  g.fillStyle = paper; g.fillRect(0, 0, wide, tall); const base = () => g.setTransform(k, 0, 0, -k, -stage.x * k, tall + stage.y * k); base(); g.textBaseline = 'alphabetic'
  const round = (r, s) => { g.beginPath(); const q = Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.width / 2, r.height / 2); q ? g.roundRect(r.left, r.top, r.width, r.height, q) : g.rect(r.left, r.top, r.width, r.height) }
  const icon = (e, s) => { for (const p of e.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse')) { const m = p.getScreenCTM(), q = getComputedStyle(p); if (!m || q.display === 'none' || p.closest('defs,clipPath,mask,[clip-path],.bi-wet')) continue; const n = a => +p.getAttribute(a) || 0, t = p.tagName, path = new Path2D(t === 'path' ? p.getAttribute('d') ?? '' : t.startsWith('poly') ? 'M' + (p.getAttribute('points') ?? '') + (t === 'polygon' ? 'Z' : '') : t === 'line' ? `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}` : ''); if (t === 'circle') path.arc(n('cx'), n('cy'), n('r'), 0, 7); if (t === 'ellipse') path.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, 7); if (t === 'rect') path.roundRect(n('x'), n('y'), n('width'), n('height'), n('rx'))
      g.save(); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); g.lineCap = q.strokeLinecap; g.lineJoin = q.strokeLinejoin; g.lineWidth = parseFloat(q.strokeWidth) || 1; g.globalAlpha *= +q.opacity; if (q.fill !== 'none') { g.fillStyle = q.fill.startsWith('url') ? '#c30b20' : q.fill; g.fill(path) } if (q.stroke !== 'none') { g.strokeStyle = q.stroke; g.stroke(path) } g.restore() } }
  const line = (text, r, s) => { const m = g.measureText(text), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent; g.fillText(text, r.left, r.top + (r.height - up - down) / 2 + up); if (r.width > 24) words.push([r.left, r.top, r.width]) }
  const write = (n, s) => { const raw = n.data; if (!raw.trim()) return; const say = t => { t = t.replace(/\s+/g, ' '); return s.textTransform === 'uppercase' ? t.toUpperCase() : t }, range = document.createRange(); range.selectNodeContents(n); const all = range.getClientRects(); if (!all.length) return
    g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; g.fillStyle = s.color
    if (all.length === 1) { if (all[0].bottom > 0 && all[0].top < vh) line(say(raw.trim()), all[0], s); return }
    // Broken over several lines: word by word, those of a line together.
    let text = '', at = null; const done = () => { if (at && at.bottom > 0 && at.top < vh) line(say(text), at, s); text = ''; at = null }
    for (const m of raw.matchAll(/\S+\s*/g)) { if (--left < 0) break; range.setStart(n, m.index); range.setEnd(n, m.index + m[0].trimEnd().length); const r = range.getBoundingClientRect(); if (at && Math.abs(r.top - at.top) > 3) done(); if (!at) at = { left: r.left, top: r.top, bottom: r.bottom, height: r.height, width: 0 }; at.width = r.right - at.left; text += m[0] } done() }
  const walk = e => {
    if (--left < 0 || e.classList.contains('bv') || e.hasAttribute('data-ride')) return
    const s = getComputedStyle(e); if (s.display === 'none' || +s.opacity === 0) return
    const r = e.getBoundingClientRect(), seen = s.visibility !== 'hidden', gone = r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh, clips = s.overflowX !== 'visible' || s.overflowY !== 'visible'
    if (gone && (clips || r.height > 0) && s.display !== 'contents') return
    g.save(); g.globalAlpha *= +s.opacity
    if (seen && !gone && r.width && r.height && s.maskImage === 'none') { if (!clear(s.backgroundColor)) { round(r, s); g.fillStyle = s.backgroundColor; g.fill() } const b = parseFloat(s.borderTopWidth), l = parseFloat(s.borderLeftWidth), d = parseFloat(s.borderBottomWidth), q = parseFloat(s.borderRightWidth); if (b && l && d && q) { if (!clear(s.borderTopColor)) { round(r, s); g.strokeStyle = s.borderTopColor; g.lineWidth = b; g.stroke() } } else for (const [n, col, x, y, w, h] of [[b, s.borderTopColor, r.left, r.top, r.width, b], [d, s.borderBottomColor, r.left, r.bottom - d, r.width, d], [l, s.borderLeftColor, r.left, r.top, l, r.height], [q, s.borderRightColor, r.right - q, r.top, q, r.height]]) if (n && !clear(col)) { g.fillStyle = col; g.fillRect(x, y, w, h) } }
    if (seen && s.maskImage !== 'none' && s.maskImage && !clear(s.backgroundColor) && r.width < 40) { g.globalAlpha *= .5; g.fillStyle = s.backgroundColor; g.beginPath(); g.arc(r.left + r.width / 2, r.top + r.height / 2, r.width * .32, 0, 7); g.fill() }
    if (clips && r.width && r.height) { round(r, s); g.clip() }
    const t = e.tagName.toLowerCase()
    if (t === 'svg') { if (seen) icon(e, s) } else if (t === 'img' || t === 'canvas' || t === 'video') { if (seen) try { if (r.width && r.height && ours(e, t)) g.drawImage(e, r.left, r.top, r.width, r.height) } catch { } }
    else if ((t === 'input' || t === 'textarea') && seen && e.type !== 'password') { const v = e.value || e.placeholder; if (v && r.width > 24) { g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.fillStyle = s.color; if (!e.value) g.globalAlpha *= .6; line(v.split('\n')[0], { left: r.left + parseFloat(s.paddingLeft), top: r.top, width: r.width, height: t === 'input' ? r.height : parseFloat(s.lineHeight) || 20 }, s) } }
    else if (t !== 'iframe' && t !== 'script' && t !== 'style') for (const n of e.childNodes) n.nodeType === 1 ? walk(n) : n.nodeType === 3 && seen && write(n, s)
    g.restore()
  }
  walk(document.body)
  return { image: c.transferToImageBitmap(), words }
}
