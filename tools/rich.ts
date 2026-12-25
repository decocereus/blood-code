// Writes shell/comp_pen.js: T3 Code's message editor (Tiptap on ProseMirror, both MIT) with what tools/rich.src.ts puts in place of React.
// T3=<folder of T3 Code's source> bun tools/rich.ts
const t3 = process.env.T3!, web = t3 + "/apps/web", shared = t3 + "/packages/shared/src/", run = t3 + "/packages/client-runtime/src/"
const text = (f: string) => Bun.file(f).text(), grab = async (f: string, name: string) => new RegExp(`export const ${name}\\b[^=]*= ([^;]+);`).exec(await text(f))?.[1] ?? (() => { throw Error(name) })()
const links = await text(shared + "markdownLinks.ts")
// Checking of data and lists of providers would bring half a megabyte along for a few patterns, so those stand here by themselves.
const stand: Record<string, string> = {
  contracts: `export const COMPOSER_CONTEXT_LABEL_MAX_CHARS = ${await grab([...new Bun.Glob("**/*.ts").scanSync(t3 + "/packages/contracts/src")].map(f => t3 + "/packages/contracts/src/" + f).find(f => require("fs").readFileSync(f, "utf8").includes("export const COMPOSER_CONTEXT_LABEL_MAX_CHARS"))!, "COMPOSER_CONTEXT_LABEL_MAX_CHARS")}; export const ComposerContextId = { make: x => x }; export const THREAD_SEARCH_QUERY_MAX_LENGTH = 200, MODEL_SLUG_ALIASES_BY_PROVIDER = {}, ModelCapabilities = {}, ProviderDriverKind = { make: x => x }`,
  assistantCitations: `const LINK = /\\[Assistant quote\\]\\((t3-citation:\\/\\/v1\\/[^\\s)]+)\\)/g; export const collectAssistantCitations = t => t.includes("t3-citation:") ? [...t.matchAll(LINK)].map(m => ({ citation: { href: m[1] }, source: m[0], start: m.index, end: m.index + m[0].length })) : []; export const expandAssistantCitationsForProvider = t => t; export const serializeAssistantCitation = c => "[Assistant quote](" + c.href + ")"`,
  secretRequest: `const F = ${/const PASTED_SECRET_REFERENCE_FILE =\s*(\/.*\/g);/.exec(await text(run + "secretRequest.ts"))![1]}; export const pastedSecretReferenceFiles = t => t.includes("never print it)") ? [...t.matchAll(F)].map(m => ({ name: m[1], file: m[2], start: m.index, end: m.index + m[0].length })) : []`,
  threadLinks: "export const replaceThreadLinks = t => t, threadLinkCandidates = () => [], threadLinkLabelText = t => t",
  markdownMath: "export const markdownMathRanges = () => []",
  modelSearch: "export const rankModelPickerSearch = () => []",
}
// The packages that end up in the file, for their licence texts.
const packs = new Set<string>(), fs = require("fs")
const made = await Bun.build({ entrypoints: [import.meta.dir + "/rich.src.ts"], target: "browser", format: "esm", minify: true, plugins: [{ name: "t3", setup(b) {
  b.onResolve({ filter: /^@t3tools\/contracts$/ }, () => ({ path: "contracts", namespace: "stand" }))
  b.onResolve({ filter: /(assistantCitations|threadLinks|secret-request|modelSearch|shared\/markdownMath|\.\/markdownMath)(\.ts)?$/ }, a => a.importer.includes("composerEditor") && a.path.includes("markdownMath") ? undefined : { path: a.path.includes("secret-request") ? "secretRequest" : a.path.replace(/.*\/|\.ts$/g, ""), namespace: "stand" })
  b.onLoad({ filter: /node_modules/ }, a => { packs.add(/^.*\/node_modules\/(?:@[^/]+\/)?[^/]+/.exec(a.path)![0]); return undefined })
  b.onLoad({ filter: /.*/, namespace: "stand" }, a => ({ contents: stand[a.path], loader: "js" }))
  b.onResolve({ filter: /^@t3tools\/client-runtime\/composer-editor\// }, a => ({ path: run + "composerEditor/" + a.path.split("/").at(-1)!.replace(/-(.)/g, (_, c) => c.toUpperCase()) + ".ts" }))
  b.onResolve({ filter: /^@t3tools\/client-runtime\/composer-model-mentions$/ }, () => ({ path: run + "composerModelMentions.ts" }))
  b.onResolve({ filter: /^@t3tools\/shared\// }, a => ({ path: shared + a.path.slice(16) + ".ts" }))
  b.onResolve({ filter: /^@tiptap\// }, a => a.importer.startsWith(import.meta.dir) ? { path: Bun.resolveSync(a.path, web + "/src") } : undefined)
} }] })
if (!made.success) throw Error(made.logs.join("\n"))
// The empty line at the end of a paragraph carries a class that nothing reads. An element with an attribute makes the browser look at every `:has()` rule again, 4 ms for each new line.
let code = await made.outputs[0].text(); const plain = code.replace(/if\(\w+=="BR"\)\w+\.className="ProseMirror-trailingBreak";/, ""); if (plain.includes("ProseMirror-trailingBreak")) throw Error("the class of the empty line is still there"); code = plain
if (code.includes(process.env.HOME!)) throw Error("a path of this computer is in it")
const texts = new Map<string, string[]>()
for (const dir of [...packs].sort()) {
  const about = JSON.parse(fs.readFileSync(dir + "/package.json", "utf8")), file = fs.readdirSync(dir).find((f: string) => /^licen[sc]e/i.test(f))
  const words = file ? fs.readFileSync(dir + "/" + file, "utf8").trim() : "(no licence file in the package; its package.json says: " + (about.license ?? "nothing") + ")"
  texts.set(words, [...new Set([...(texts.get(words) ?? []), about.name + " " + about.version])])
}
await Bun.write(import.meta.dir + "/../shell/PEN-LICENSES", "What is inside comp_pen.js besides T3 Code's own code (T3-LICENSE). Written by tools/rich.ts.\n\n" + [...texts].map(([words, names]) => names.join("\n") + "\n\n" + words).join("\n\n----------\n\n") + "\n")
await Bun.write(import.meta.dir + "/../shell/comp_pen.js", "// Made by tools/rich.ts from T3 Code's message editor (T3-LICENSE), Tiptap, ProseMirror and others (PEN-LICENSES). Do not edit.\n" + code)
console.log(code.length, packs.size)
