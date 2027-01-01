// The files in shell/ that hold library code. The checks of our own code leave them out.
export const VENDORED = new Set([
  'comp_pen.js', 'diagram.js', 'diagram_math.js', 'heic.js', 'device_view.js',
  'panel_pdfjs.js', 'panel_pdfjs_worker.js', 'panel_locks.js', 'panel_pics.js',
  'panel_dmg.js', 'panel_find_read.js', 'panel_legacy.js', 'panel_epub.js', 'panel_epub_page.js', 'office_kit.js', 'office_open.js', 'office_word.js', 'office_book.js', 'office_deck.js', 'panel_sql.js', 'clip.js', 'device_stream.js', 'browser_stream.js',
])
