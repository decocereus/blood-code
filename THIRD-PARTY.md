# Third-party work in Blood Code

Blood Code is under the [MIT License](LICENSE). It is an independent, unofficial client for T3 Code and is not affiliated with T3 Tools Inc. These parts were made by others and keep their own licences.

| Files | From | Licence |
| --- | --- | --- |
| `shell/t3.css`, layout, interface words, icons, MCP client logos, and the files whose first line says "Made from T3 Code" | [T3 Code](https://t3.codes), T3 Tools Inc. | MIT, `shell/T3-LICENSE` |
| `shell/comp_pen.js` | Tiptap, ProseMirror and what they use | MIT and others, `shell/PEN-LICENSES` |
| `shell/heic.js` | [heic-to](https://github.com/hoppergee/heic-to) 1.5.2, unchanged | LGPL-3.0, `shell/HEIC-LICENSE` |
| `shell/panel_pdfjs.js`, `shell/panel_pdfjs_worker.js` | [PDF.js](https://mozilla.github.io/pdf.js/) | Apache-2.0 |
| `shell/panel_sql.js`, `shell/panel_sql.wasm` | [sql.js](https://github.com/sql-js/sql.js), SQLite | MIT, public domain |
| `shell/diagram.js` | [pele](https://pele.run), [DOMPurify](https://github.com/cure53/DOMPurify) 3.4.17 | MIT; Apache-2.0 or MPL-2.0 |
| `shell/diagram_math.js` | [KaTeX](https://katex.org) | MIT |
| `shell/device_view.js` | [three.js](https://threejs.org) | MIT |
| `shell/panel_locks.js`, `shell/panel_pics.js`, `shell/panel_dmg.js`, `shell/panel_epub.js`, `shell/panel_epub_page.js`, `shell/panel_find_read.js`, `shell/panel_legacy.js` | T3 Code, JSZip, noble, saxes, zip.js, tiff, entities, fast-xml-parser, parse5, Effect | in each file |
| `shell/office_kit.js`, `shell/office_open.js`, `shell/office_word.js`, `shell/office_book.js`, `shell/office_deck.js`, and `office_engine_*.wasm` in a build | [BetterOffice](https://betteroffice.dev) 0.8.0, [T3 Code](https://t3.codes) with parts of [opencode](https://opencode.ai), Effect, JSZip, saxes, noble, zip.js | Apache-2.0, MIT, ISC and BSD-3-Clause, `shell/OFFICE-LICENSES` |
| `office_font_*.zst` in a build | the fonts of BetterOffice 0.6.1: Carlito, Caladea, Liberation, Noto and others, unchanged | OFL-1.1 and others, `shell/OFFICE-LICENSES` |
| `shell/emoji.txt` | [emojibase-data](https://emojibase.dev) | MIT |
| Interface icons | [Blood Icons](https://github.com/decocereus/blood-icons), [Lucide](https://lucide.dev), Pierre | MIT, ISC, Apache-2.0 |
| `md`, `syntax`, `ansi`, `verify` | [Blood](https://github.com/anomalyco/blood) | MIT |

The Office engines and fonts are not in this repository. A build takes them unchanged from the npm packages in `tools/office_assets.txt`.

`shell/heic.js` is loaded as a file of its own, only when a picture needs it, and can be replaced with another build of heic-to under the same name.

Sounds: `note-done.mp3`, `note-input.mp3`, `snap-click.mp3` and `snap-whoosh.mp3` are T3 Code's own. `blood-reveal.mp3` and `agent-drips.mp3` were generated with OpenAI's sound tools for Blood Code and are under its MIT License.

Blood Mono (`shell/BloodMono.woff2`) was drawn for Blood Code and is under its MIT License.

Product names and logos belong to their owners.
