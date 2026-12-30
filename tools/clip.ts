// Writes shell/clip.js: T3 Code's own way to put rendered text and tables on the clipboard, as Markdown, CSV, HTML, plain columns or a picture.
// T3=<folder of T3 Code's source> bun tools/clip.ts
const web = process.env.T3 + "/apps/web/src/", shared = process.env.T3 + "/packages/shared/src/"
const start = `
export { chatMarkdownClipboardPayload as picked, serializeTableElementToMarkdown as markdown, serializeTableElementToCsv as csv, serializeTableElementToHtml as html, serializeTableElementForChat as chat } from "${shared}markdownClipboard.ts"
export { captureAssistantTextSelection as capture, resolveAssistantCitationRange as range } from "${web}lib/assistantTextSelection.ts"
export { observeSelectionActions as watch, resolveSelectionToolbarPosition as place, resolveSelectionToolbarMaxWidth as room, isSelectionRectVisible as seen, selectionClipRects as clips, intersectSelectionRects as meet } from "${web}lib/selectionActions.ts"
export { renderTablePng as png } from "${web}components/chat/tablePng.ts"`
const made = await Bun.build({ entrypoints: ["start"], target: "browser", format: "esm", minify: { whitespace: true, syntax: true }, plugins: [{ name: "stand-ins", async setup(b) {
  b.onResolve({ filter: /^start$/ }, () => ({ path: "start", namespace: "stand" }))
  b.onLoad({ filter: /^start$/, namespace: "stand" }, () => ({ contents: start, loader: "ts" }))
  b.onResolve({ filter: /^@t3tools\/shared\// }, a => ({ path: shared + a.path.slice(16) + ".ts" }))
  // The browser's own encoder stands in for T3's worker, and pairs of dollars on a line for its whole Markdown parser.
  const stand: Record<string, string> = {
    limitsAndNames: "export const ASSISTANT_CITATION_CONTEXT_LENGTH = 32, ASSISTANT_CITATION_MAX_TEXT_LENGTH = 8000, ASSISTANT_CITATION_MAX_COMMENT_LENGTH = 8000, ASSISTANT_CITATION_MAX_ID_LENGTH = 4096, AssistantCitation = null, decodeUnknownOption = () => () => null, getOrNull = x => x, none = () => null; export { none as fromJsonString, none as Array, none as Struct, none as optional, none as String, none as match }",
    imageCompression: "export const encodeCanvas = (c, _s, quality, type) => c.convertToBlob({ type, quality })",
    imageCanvas: "export const createCanvas = (w, h, colorSpace) => { const canvas = new OffscreenCanvas(w, h), context = canvas.getContext('2d', { colorSpace }); return context ? { canvas, context } : null }",
    pixelRatio: "export const readPixelRatio = view => view.devicePixelRatio || 1",
    markdownMath: "export const markdownMathRanges = t => [...t.matchAll(/(?<![\\\\$])(\\$+)(?!\\$)[^\\n]*?[^$\\n]\\1(?!\\$)/g)].map(m => ({ start: m.index, end: m.index + m[0].length }))",
    markdownLinks: `export const UNFINISHED_DRIVE_PATH = ${/UNFINISHED_DRIVE_PATH = (.*);/.exec(await Bun.file(shared + "markdownLinks.ts").text())![1]}`,
  }
  // Quotes are read and written by our own code; only the constants are needed.
  b.onResolve({ filter: /^(@t3tools\/contracts(\/\w+)?|effect\/(Option|Schema))$/ }, () => ({ path: "limitsAndNames", namespace: "stand" }))
  b.onResolve({ filter: /\/(imageCompression|imageCanvas|pixelRatio|markdownMath|markdownLinks)(\.ts)?$/ }, a => ({ path: a.path.replace(/.*\/|\.ts$/g, ""), namespace: "stand" }))
  b.onLoad({ filter: /^[a-z]+[A-Z]/, namespace: "stand" }, a => ({ contents: stand[a.path], loader: "js" }))
  b.onResolve({ filter: /^~\// }, a => ({ path: web + a.path.slice(2) + ".ts" }))
} }] })
if (!made.success) throw Error(made.logs.join("\n"))
const code = await made.outputs[0].text()
// A name the stand-ins lack becomes nothing, and calling it stops the whole file while it loads.
if (code.includes("(void 0)(")) throw Error("The stand-ins lack something T3 Code's source now calls: " + /.{60}\(void 0\)\(.{60}/.exec(code))
await Bun.write(import.meta.dir + "/../shell/clip.js", "// Made by tools/clip.ts from T3 Code's clipboard code (MIT, see T3-LICENSE). Do not edit.\n" + code)
console.log(code.length)
