// Writes shell/browser_stream.js: T3 Code's own client for a page that runs in the server's browser, without its types.
// T3=<folder of T3 Code's source> bun tools/browser_stream.ts
const from = process.env.T3 + "/packages/client-runtime/src/"
const stand: Record<string, string> = {
  "gt-i18n": "export const msg = (t, ...v) => typeof t === 'string' ? t : t.raw ? t.reduce((s, p, i) => s + p + (i < v.length ? Object.values(v[i])[0] : ''), '') : msg, mSource = t => t",
  "@t3tools/contracts/preview": "export const PREVIEW_STREAM_HOST_SETUP_CLOSE_CODE = 4503, PREVIEW_STREAM_UNAVAILABLE_CLOSE_CODE = 4500",
}
const made = await Bun.build({ entrypoints: [from + "preview/serverBrowserStream.ts"], target: "browser", format: "esm", plugins: [{ name: "stand-ins", setup(b) {
  b.onResolve({ filter: /^(gt-i18n|@t3tools)/ }, a => ({ path: a.path, namespace: "stand" }))
  b.onLoad({ filter: /.*/, namespace: "stand" }, a => ({ contents: stand[a.path] ?? "", loader: "js" }))
} }] })
if (!made.success) throw Error(made.logs.join("\n"))
const code = (await made.outputs[0].text()).replace(/^\/\/ (?:\.\.\/|\/|\w).*$/gm, "").replace(/\n{2,}/g, "\n")
await Bun.write(process.env.OUT ?? import.meta.dir + "/../shell/browser_stream.js", "// Made by tools/browser_stream.ts from T3 Code's client for its server's browser (MIT, see T3-LICENSE). Do not edit.\n" + code.trimStart())
console.log(code.length)
