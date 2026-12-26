// The files in shell/ that hold library code. The checks of our own code leave them out.
export const VENDORED = new Set([
  'comp_pen.js', 'diagram.js', 'diagram_math.js', 'heic.js', 'device_view.js',
  'panel_pdfjs.js', 'panel_pdfjs_worker.js', 'panel_locks.js', 'panel_pics.js',
  'panel_dmg.js', 'panel_sql.js', 'clip.js', 'device_stream.js', 'browser_stream.js',
])
