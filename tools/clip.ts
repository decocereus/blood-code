// Writes shell/clip.js: T3 Code's own way to put rendered text and tables on the clipboard, as Markdown, CSV, HTML, plain columns or a picture.
// T3=<folder of T3 Code's source> bun tools/clip.ts
const web = process.env.T3 + "/apps/web/src/", shared = process.env.T3 + "/packages/shared/src/"
const start = `
export { chatMarkdownClipboardPayload as picked, serializeTableElementToMarkdown as markdown, serializeTableElementToCsv as csv, serializeTableElementToHtml as html, serializeTableElementForChat as chat } from "${shared}markdownClipboard.ts"
export { renderTablePng as png } from "${web}components/chat/tablePng.ts"`
const made = await Bun.build({ entrypoints: ["start"], target: "browser", format: "esm", minify: { whitespace: true, syntax: true }, plugins: [{ name: "stand-ins", async setup(b) {
  b.onResolve({ filter: /^start$/ }, () => ({ path: "start", namespace: "stand" }))
  b.onLoad({ filter: /^start$/, namespace: "stand" }, () => ({ contents: start, loader: "ts" }))
  b.onResolve({ filter: /^@t3tools\/shared\// }, a => ({ path: shared + a.path.slice(16) + ".ts" }))
  // The browser's own encoder stands in for T3's worker, and pairs of dollars on a line for its whole Markdown parser.
  const stand: Record<string, string> = {
    imageCompression: "export const encodeCanvas = (c, _s, quality, type) => c.convertToBlob({ type, quality })",
    imageCanvas: "export const createCanvas = (w, h, colorSpace) => { const canvas = new OffscreenCanvas(w, h), context = canvas.getContext('2d', { colorSpace }); return context ? { canvas, context } : null }",
    markdownMath: "export const markdownMathRanges = t => [...t.matchAll(/(?<![\\\\$])(\\$+)(?!\\$)[^\\n]*?[^$\\n]\\1(?!\\$)/g)].map(m => ({ start: m.index, end: m.index + m[0].length }))",
    markdownLinks: `export const UNFINISHED_DRIVE_PATH = ${/UNFINISHED_DRIVE_PATH = (.*);/.exec(await Bun.file(shared + "markdownLinks.ts").text())![1]}`,
  }
  b.onResolve({ filter: /\/(imageCompression|imageCanvas|markdownMath|markdownLinks)(\.ts)?$/ }, a => ({ path: a.path.replace(/.*\/|\.ts$/g, ""), namespace: "stand" }))
  b.onLoad({ filter: /^[a-z]+[A-Z]/, namespace: "stand" }, a => ({ contents: stand[a.path], loader: "js" }))
  b.onResolve({ filter: /^~\// }, a => ({ path: web + a.path.slice(2) + ".ts" }))
} }] })
if (!made.success) throw Error(made.logs.join("\n"))
const code = await made.outputs[0].text()
await Bun.write(import.meta.dir + "/../shell/clip.js", "// Made by tools/clip.ts from T3 Code's clipboard code (MIT, see T3-LICENSE). Do not edit.\n" + code)
console.log(code.length)
