// The cells of a workbook: a canvas over a wide scroller, the headers, choosing and copying cells, their links, and making rows and columns wider. The engine paints the cells in its worker.
// Made from T3 Code's Spreadsheet (T3-LICENSE). What is said about it are codes; the words are in src/panel_office.blood.
import * as kit from './office_kit.js'; import { write } from './copy.js'
const make = (cls, name = 'div') => { const n = document.createElement(name); n.className = cls; return n }
// `now` is the sheet: its layout, a cell to go to, what was chosen, and whether it takes the focus. Returns what ends it.
export function grid(root, now, { engine, note, keep, to }) {
  const { layout, target: first } = now, space = make('pointer-events-none absolute left-0 top-0'), stuck = make('sticky left-0 top-0 h-0 w-0'), canvas = make('absolute left-0 top-0 block', 'canvas'), columns = make('absolute left-11 top-0 h-5 touch-none'), rows = make('absolute left-0 top-5 w-11 touch-none'), heard = make('sr-only')
  space.setAttribute('aria-hidden', 'true'); stuck.setAttribute('aria-hidden', 'true'); stuck.append(canvas, columns, rows); root.replaceChildren(space, stuck, heard)
  const pen = canvas.getContext('2d'); if (!pen) return () => { }
  const stop = new AbortController(), { signal } = stop, on = (name, f) => root.addEventListener(name, f, { signal })
  let info = layout.info, { chartWidth, chartHeight } = layout; const sheet = info.activeSheet, frozen = { rows: info.frozenRows, cols: info.frozenCols }, heads = { width: 44, height: kit.headerHeight }
  let painted, cells, raf = 0, asked = '', sent = 0, came = 0, drag = false, track, waits = false, head, pressed, end, left = info.initialScrollX, top = info.initialScrollY, drawn = { x: left, y: top }, reachX = 0, reachY = 0, reading, revealing
  const at = cell => kit.selectCell(cell, layout.merges, layout.hidden), extend = (from, cell) => kit.extendSelection(from, cell, layout.merges), range = () => kit.coverMerges(kit.normalizeRange(chosen), layout.merges)
  let chosen = first ? at(first) : now.selection ?? at({ row: 0, col: 0 })
  const soon = () => { if (!raf && !signal.aborted) raf = requestAnimationFrame(() => { raf = 0; paint() }) }
  const room = () => {
    const wide = Math.min((end?.x ?? Infinity) + (painted?.frame.frozen.width ?? 0), Math.max(info.contentWidth, chartWidth, reachX, left + root.clientWidth) + root.clientWidth), tall = Math.min((end?.y ?? Infinity) + (painted?.frame.frozen.height ?? 0), Math.max(info.contentHeight, chartHeight, reachY, top + root.clientHeight) + root.clientHeight)
    space.style.width = heads.width + wide + 'px'; space.style.height = heads.height + tall + 'px'
  }
  const fetchFrame = (input, key) => {
    asked = key; const order = ++sent
    engine.call('frame', input, { key: 'frame', signal }).then(reply => {
      if (order < came || signal.aborted) return void reply?.bitmap.close(); came = order
      if (!reply) { if (asked === key) asked = ''; return note('cells-undrawn-here') }
      // What is there covers the view and what came does not: the reader has scrolled back since.
      if (painted && kit.retainCachedViewport(painted.frame.viewport, reply.viewport, { x: root.scrollLeft, y: root.scrollTop, width: root.clientWidth - heads.width, height: root.clientHeight - heads.height })) { reply.bitmap.close(); if (asked === key) asked = JSON.stringify(painted.request); return }
      note(''); painted?.frame.bitmap.close(); painted = { request: input, frame: reply }; end = reply.end; soon()
    }).catch(e => { if (e instanceof kit.SupersededError || signal.aborted) return; if (asked === key) asked = ''; note('cells-undrawn') })
  }
  const paint = () => {
    const ratio = devicePixelRatio || 1, width = root.clientWidth, height = root.clientHeight, size = { width: width - heads.width, height: height - heads.height }; if (size.width <= 0 || size.height <= 0) return
    columns.style.width = size.width + 'px'; rows.style.height = size.height + 'px'; left = root.scrollLeft; top = root.scrollTop; keep({ sheet, x: left, y: top }); room()
    const view = { x: left, y: top, ...size }; drawn = painted ? kit.cachedViewport(painted.frame.viewport, view) : view
    const input = { sheet, ...view, ratio, offset: { x: 0, y: 0 }, wider: kit.bufferedViewport(view) }, key = JSON.stringify(input), was = painted?.request
    if ((!was || asked === '' || drawn.x !== left || drawn.y !== top || was.width !== size.width || was.height !== size.height || was.ratio !== ratio) && key !== asked) fetchFrame(input, key)
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) { canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); canvas.style.width = width + 'px'; canvas.style.height = height + 'px' }
    if (!painted) { pen.fillStyle = '#fff'; pen.fillRect(0, 0, canvas.width, canvas.height); return }
    kit.paintCells(pen, painted, { ratio, headers: heads, ...drawn, ...size })
    cells = painted.frame.grid && kit.shiftGrid(painted.frame.grid, frozen, painted.frame.frozen, { x: painted.frame.viewport.x - drawn.x, y: painted.frame.viewport.y - drawn.y }); if (!cells) return
    const { row, col } = chosen.anchor
    kit.paintSelection(pen, { grid: cells, ratio, headers: heads, ...size, range: range(), active: kit.coverMerges({ top: row, left: col, bottom: row, right: col }, layout.merges) })
    kit.paintHeaders(pen, { grid: cells, ratio, headers: heads, width, height, selected: range() })
    if (!track) return
    const edge = track.edge + track.delta; pen.save(); pen.setTransform(ratio, 0, 0, ratio, 0, 0); pen.strokeStyle = '#217346'; pen.lineWidth = 1; pen.setLineDash([4, 3]); pen.beginPath()
    if (track.axis === 'column') { pen.moveTo(edge + heads.width, 0); pen.lineTo(edge + heads.width, height) } else { pen.moveTo(0, edge + heads.height); pen.lineTo(width, edge + heads.height) } pen.stroke(); pen.restore()
  }
  // A screen reader hears the cells around the chosen one.
  const read = () => {
    keep({ sheet, x: root.scrollLeft, y: root.scrollTop, selection: chosen }); const { row, col } = chosen.focus; root.setAttribute('aria-activedescendant', `office-cell-${row}-${col}`); reading?.abort(); reading = new AbortController()
    const from = { top: Math.max(0, row - 5), left: Math.max(0, col - 3) }, around = { ...from, bottom: Math.min(kit.lastCell.row, from.top + 10), right: Math.min(kit.lastCell.col, from.left + 6) }
    engine.call('cells', { sheet, range: around }, { key: 'reader', signal: reading.signal }).then(all => {
      if (signal.aborted) return
      heard.replaceChildren(...all.map((texts, r) => {
        const line = make(''); line.setAttribute('role', 'row'); line.setAttribute('aria-rowindex', from.top + r + 1)
        line.append(...texts.map((text, c) => { const n = make('', 'span'), x = from.left + c; n.id = `office-cell-${from.top + r}-${x}`; n.setAttribute('role', 'gridcell'); n.setAttribute('aria-colindex', x + 1); n.setAttribute('aria-label', `${kit.columnName(x)}${from.top + r + 1}`); n.textContent = text; return n })); return line
      }))
    }).catch(() => { })
  }
  const choose = next => { revealing?.abort(); chosen = next; read(); soon() }
  const reveal = () => {
    const cell = chosen.focus, mine = revealing = new AbortController()
    engine.call('position', { sheet, cell }, { key: 'position', signal: mine.signal }).then(p => {
      if (!p || mine.signal.aborted) return; const panes = painted?.frame.frozen ?? { width: 0, height: 0 }, place = (start, next, current, seen) => start < current ? start : next > current + seen ? next - seen : current
      const x = cell.col < info.frozenCols ? left : place(p.start.x, p.next.x, left, root.clientWidth - heads.width - panes.width), y = cell.row < info.frozenRows ? top : place(p.start.y, p.next.y, top, root.clientHeight - heads.height - panes.height)
      reachX = Math.max(reachX, x + root.clientWidth); reachY = Math.max(reachY, y + root.clientHeight); room(); root.scrollTo({ left: Math.max(0, x), top: Math.max(0, y) }); soon()
    }).catch(() => { })
  }
  const spot = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left - heads.width, y: e.clientY - r.top - heads.height } }
  const hit = e => {
    if (!cells) return; const { x, y } = spot(e), f = painted?.frame
    if (f && (x >= f.frozen.width && x < f.frozen.width + f.viewport.x - drawn.x || y >= f.frozen.height && y < f.frozen.height + f.viewport.y - drawn.y)) return
    const cell = kit.cellAtPoint(cells, Math.max(0, Math.min(x, root.clientWidth - heads.width - 1)), Math.max(0, Math.min(y, root.clientHeight - heads.height - 1))); return cell ? { cell, x, y } : undefined
  }
  const edgeAt = e => {
    if (!cells || waits) return; const { x, y } = spot(e), axis = x >= 0 && y < 0 ? 'column' : y >= 0 && x < 0 ? 'row' : undefined; if (!axis) return
    const col = axis === 'column', ends = col ? cells.colOffsets : cells.rowOffsets, which = col ? cells.colIndices : cells.rowIndices, start = col ? cells.startCol : cells.startRow
    for (let i = 1; i < ends.length; i++) { const edge = ends[i]; if (edge > 0 && edge - ends[i - 1] > 0 && Math.abs((col ? x : y) - edge) <= 4) return { axis, pointerId: e.pointerId, pointerType: e.pointerType, index: which?.[i - 1] ?? start + i - 1, start: col ? e.clientX : e.clientY, delta: 0, edge } }
  }
  const follow = cell => {
    const merge = layout.merges.find(m => kit.contains(m, cell)), c = merge ? { row: merge.top, col: merge.left } : cell, link = painted?.frame.hyperlinks.find(h => kit.contains(h, c)) ?? layout.hyperlinks.find(h => kit.contains(h, c)); if (!link) return
    const url = kit.safeExternalHyperlink(link), safe = url && kit.externalUrl(url); if (safe) { window.open(safe, '_blank', 'noopener,noreferrer'); return true }
    const own = info.sheetNames[sheet] ?? '', inside = link.location && kit.parseHyperlinkLocation(link.location, own); if (!inside) return
    if (inside.sheetName.toLowerCase() !== own.toLowerCase()) to(inside.sheetName, { row: inside.row, col: inside.col }); else { choose(at({ row: inside.row, col: inside.col })); reveal() }
    return true
  }
  const copy = () => {
    const used = layout.used, all = range(), part = { ...all, bottom: Math.min(all.bottom, Math.max(all.top, used?.bottom ?? 0)), right: Math.min(all.right, Math.max(all.left, used?.right ?? 0)) }
    if ((part.bottom - part.top + 1) * (part.right - part.left + 1) > 200_000) return note('copy-too-many')
    engine.call('copy', { sheet, range: part }, { signal }).then(async text => { if (text === undefined || await write({ 'text/plain': text })) throw Error('not copied') }).catch(() => { if (!signal.aborted) note('copy-failed') })
  }
  const last = kit.lastCell
  on('pointerdown', e => {
    if (e.button !== 0 || waits || track) return; const r = canvas.getBoundingClientRect(); if (e.clientX >= r.left + root.clientWidth || e.clientY >= r.top + root.clientHeight) return
    const edge = edgeAt(e); if (edge) { e.preventDefault(); root.focus({ preventScroll: true }); root.setPointerCapture(e.pointerId); track = edge; pressed = undefined; return soon() }
    const f = hit(e); if (!f) return; root.focus({ preventScroll: true }); root.setPointerCapture(e.pointerId); drag = true; head = f.x < 0 ? (f.y < 0 ? 'all' : 'row') : f.y < 0 ? 'column' : undefined; pressed = head || e.shiftKey ? undefined : f.cell
    if (head === 'all') choose({ anchor: { ...last }, focus: { row: 0, col: 0 } }); else if (head === 'row') choose({ anchor: { row: f.cell.row, col: last.col }, focus: { row: f.cell.row, col: 0 } }); else if (head) choose({ anchor: { row: last.row, col: f.cell.col }, focus: { row: 0, col: f.cell.col } })
    else choose(e.shiftKey ? extend(chosen, f.cell) : at(f.cell))
  })
  on('pointermove', e => {
    if (track) { if (!kit.isPressMove(track, e)) return; track.delta = Math.round((track.axis === 'column' ? e.clientX : e.clientY) - track.start); return soon() }
    const edge = edgeAt(e); root.style.cursor = edge ? (edge.axis === 'column' ? 'col-resize' : 'row-resize') : ''; if (!drag) return
    const f = hit(e); if (f && head !== 'all') choose((head ? kit.extendTo : extend)(chosen, { row: head === 'column' ? 0 : f.cell.row, col: head === 'row' ? 0 : f.cell.col }))
  })
  on('pointerup', e => {
    if (track) {
      if (e.pointerId !== track.pointerId) return; const { axis, index, delta } = track; track = undefined; root.style.cursor = ''; root.releasePointerCapture(e.pointerId); soon(); if (delta === 0) return
      waits = true; note('resizing')
      engine.call('resize', { sheet, axis, index, delta }, { signal }).then(next => {
        if (signal.aborted) return; ({ info, chartWidth, chartHeight } = next); painted?.frame.bitmap.close(); painted = cells = end = undefined; came = ++sent; asked = ''; soon()
      }).catch(() => { if (!signal.aborted) note('resize-failed') }).finally(() => { waits = false }); return
    }
    drag = false; const from = pressed; pressed = undefined; const f = hit(e); if (f && from && f.cell.row === from.row && f.cell.col === from.col) follow(f.cell)
  })
  const cancel = e => { if (track && e.pointerId !== track.pointerId) return; drag = false; pressed = track = undefined; root.style.cursor = ''; soon() }
  on('pointercancel', cancel); on('lostpointercapture', cancel); on('pointerleave', () => { if (!drag && !track) root.style.cursor = '' })
  on('keydown', e => {
    if (e.key === 'Escape' && (track || e.repeat)) { e.preventDefault(); e.stopPropagation(); if (!track) return; root.releasePointerCapture(track.pointerId); track = undefined; root.style.cursor = ''; return soon() }
    if (e.key === 'Tab' || e.altKey || e.isComposing) return; const command = e.ctrlKey || e.metaKey, { anchor, focus } = chosen
    if (e.key === 'Enter' && !command && !e.shiftKey && !e.repeat && anchor.row === focus.row && anchor.col === focus.col && follow(focus)) return e.preventDefault()
    if (command && !e.shiftKey && kit.resolveEventKeys(e).has('c')) { e.preventDefault(); return copy() }
    const { merges, hidden } = layout, limits = { rows: Math.max((layout.used?.bottom ?? 0) + 1, focus.row + 1), cols: Math.max((layout.used?.right ?? 0) + 1, focus.col + 1), rowsPerPage: Math.max(1, Math.floor((root.clientHeight - heads.height) / 20)) }
    // Given any, the reducer keeps a range at the edge of the sheet instead of collapsing it.
    const veiled = hidden.rows.length || hidden.columns.length ? { isRowHidden: r => kit.hiddenSpan(r, hidden.rows) !== undefined, isColHidden: c => kit.hiddenSpan(c, hidden.columns) !== undefined } : undefined
    const act = kit.selectionKeyReducer(chosen, e, limits, undefined, veiled, { mergeAt: (row, col) => merges.find(m => kit.contains(m, { row, col })) ?? null }); if (act.type !== 'move') return
    e.preventDefault(); const next = act.selection; choose(next.anchor.row === next.focus.row && next.anchor.col === next.focus.col ? at(next.focus) : next); reveal()
  })
  on('scroll', soon); const fit = new ResizeObserver(soon); fit.observe(root)
  const ratio = () => matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => { ratio(); soon() }, { once: true, signal }); ratio()
  room(); root.scrollTo({ left, top }); if (first) reveal(); if (now.focus) root.focus({ preventScroll: true }); read(); soon()
  return () => { stop.abort(); reading?.abort(); revealing?.abort(); cancelAnimationFrame(raf); fit.disconnect(); painted?.frame.bitmap.close() }
}
