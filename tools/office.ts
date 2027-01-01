// Writes shell/office_*.js and tools/office_assets.txt: how T3 Code shows Word, Excel and PowerPoint files. Its own workers (MIT, adapted from opencode) with the engines and fonts of BetterOffice (Apache-2.0, fonts OFL-1.1).
// The packages are installed without their scripts, in the versions of T3's apps/web/package.json, effect and jszip in those of its pnpm-workspace.yaml.
// The engines and fonts stay out of Git: the list says where they are, and tools/office_get.mjs brings them to a build.
// T3=<folder of T3 Code's source> PACKS=<folder with their node_modules> bun tools/office.ts
import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { basename, dirname, join } from "node:path"
const t3 = process.env.T3!, packs = process.env.PACKS!, out = join(import.meta.dir, "../shell"), files = t3 + "/apps/web/src/components/files/", mods = packs + "/node_modules/"
const read = (f: string) => readFileSync(f, "utf8"), ending = (f: string) => existsSync(f + ".ts") ? f + ".ts" : f
// What T3 exports by a name with hyphens lies in a file with capitals.
const shared = (from: string, name: string) => { const all = JSON.parse(read(`${t3}/packages/${from}/package.json`)).exports["./" + name]; return join(t3, "packages", from, typeof all === "string" ? all : all.import ?? all.default ?? all.types) }
const wanted = JSON.parse(read(t3 + "/apps/web/package.json")).dependencies
for (const n of ["docx", "xlsx", "pptx", "fonts", "fonts-cjk"].map(n => "@betteroffice/" + n)) { const has = JSON.parse(read(`${mods}${n}/package.json`)).version; if (has !== wanted[n]) throw Error(`${n} is ${has}, and T3 Code has ${wanted[n]}`) }
for (const f of readdirSync(out)) if (f.startsWith("office_") && readFileSync(join(out, f)).subarray(0, 200).includes("Made by tools/office.ts") || /^office_(font_|engine_)/.test(f)) rmSync(join(out, f))
const used = new Set<string>(), assets = new Map<string, string>()
// A file beside the code: its name in a build and the address it has there, in the same version as the script that asks.
const asset = (path: string) => { const name = `office_${path.endsWith(".wasm") ? "engine" : "font"}_${basename(path).replace(/_bg\.wasm$/, ".wasm")}`, had = assets.get(name); if (had && had !== path && !readFileSync(had).equals(readFileSync(path))) throw Error("two files called " + name); assets.set(name, path); return `new URL("./${name}"+new URL(import.meta.url).search,import.meta.url)` }
const made = async (name: string, entry: string) => {
  const r = await Bun.build({ entrypoints: [entry], target: "browser", format: "esm", minify: true, define: { "process.env.NODE_ENV": '"production"', __filename: '""' }, plugins: [{ name: "t3", setup(b) {
    b.onResolve({ filter: /^@files\// }, a => ({ path: ending(files + a.path.slice(7)) }))
    b.onResolve({ filter: /^@lib\// }, a => ({ path: `${t3}/apps/web/src/lib/${a.path.slice(5)}.ts` }))
    b.onResolve({ filter: /^@t3tools\/(shared|client-runtime)\// }, a => { const [, from, ...rest] = a.path.split("/"); return { path: shared(from, rest.join("/")) } })
    // The engines look for more fonts in a package T3 Code does not have.
    b.onResolve({ filter: /^@betteroffice\/fonts-intl$/ }, () => ({ path: "none", namespace: "none" }))
    b.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: `throw Error("Cannot find package '@betteroffice/fonts-intl'")`, loader: "js" }))
    b.onResolve({ filter: /^(@betteroffice|@noble|@zip\.js|effect|jszip|saxes)(\/|$)/ }, a => a.importer.startsWith(packs) ? undefined : { path: Bun.resolveSync(a.path, packs) })
    b.onLoad({ filter: /node_modules/ }, a => {
      used.add(/^.*\/node_modules\/(?:@[^/]+\/)?[^/]+/.exec(a.path)![0]); 
      if (!/\/(@betteroffice|@zip\.js)\//.test(a.path)) return undefined
      let code = read(a.path)
      // As in T3 Code's own patch: no reader of a rare format is fetched from anywhere.
      if (a.path.includes("/@zip.js/")) return { contents: code.replace(/setCodecStreams\(format, await import\([^;]*codecURI\)\);/, "throw new Error(ERR_UNSUPPORTED_COMPRESSION);"), loader: "js" }
      // Each Asian font is listed twice, whole and in slices. T3 Code only asks for the whole ones.
      if (a.path.includes("/fonts-cjk/dist/")) { const whole = code.replace(/^[ \t]*"[^"\n/]+\/[^"\n]*": \(\) => new URL\([^\n]*\),?[ \t]*$/gm, ""); if (whole === code) throw Error("no slices of fonts were found"); code = whole }
      code = code.replace(/new URL\(\s*["'`]([^"'`]+\.(?:wasm|zst))["'`]\s*,\s*import\.meta\.url\s*\)/g, (_, f) => asset(join(dirname(a.path), f)))
      return { contents: code, loader: "js" }
    })
  } }] })
  if (!r.success) throw Error(r.logs.join("\n"))
  const code = await r.outputs[0].text(); if (code.includes(process.env.HOME!)) throw Error("a path of this computer is in " + name)
  writeFileSync(join(out, name), "// Made by tools/office.ts from T3 Code's Office previews (T3-LICENSE), opencode, BetterOffice and others (OFFICE-LICENSES). Do not edit.\n" + code)
  return code
}
const here = import.meta.dir, code = (await Promise.all([made("office_open.js", here + "/office.open.ts"), made("office_kit.js", here + "/office.kit.ts"), made("office_word.js", files + "office/document.worker.ts"), made("office_book.js", files + "office/spreadsheet.worker.ts"), made("office_deck.js", files + "office/presentation.worker.ts")])).join("\n")
// Three more are named and never asked for: T3 Code's workers start with the whole Excel engine, and the Word engine reads and unpacks a file itself once it runs.
const SPARE = ["office_engine_xlsx_wasm_lean.wasm", "office_engine_docx_parse.wasm", "office_engine_ooxml_opc.wasm"]
const lock = JSON.parse(read(packs + "/package-lock.json")).packages, lists = new Map<string, string[]>(); let heavy = 0
for (const [name, path] of [...assets].sort()) {
  if (!code.includes(`./${name}"`) || SPARE.includes(name)) continue
  const [, pack, rest] = /^.*\/node_modules\/((?:@[^/]+\/)?[^/]+)\/(.+)$/.exec(path)!, { version, integrity } = lock["node_modules/" + pack], bytes = readFileSync(path), head = `${pack} ${version} ${integrity}`; heavy += bytes.length
  lists.set(head, [...(lists.get(head) ?? []), `  ${name} ${bytes.length} ${createHash("sha256").update(bytes).digest("hex")} ${rest}`])
}
writeFileSync(join(import.meta.dir, "office_assets.txt"), "# The engines and fonts of Office files, which tools/office_get.mjs brings to a build. Written by tools/office.ts.\n# package, version, hash of its archive\n#   name in the build, bytes, sha256, path in the package\n" + [...lists].sort().map(([head, all]) => [head, ...all].join("\n")).join("\n") + "\n")
// Every licence once, with what it is for.
const texts = new Map<string, string[]>(), add = (who: string, words: string) => texts.set(words, [...new Set([...(texts.get(words) ?? []), who])])
add("opencode, whose previews T3 Code adapted", read(files + "office/LICENSE.opencode").trim())
for (const dir of [...used].sort()) {
  const about = JSON.parse(read(dir + "/package.json")), who = `${about.name} ${about.version}${about.license.includes(" OR ") ? " (used under the MIT License)" : ""}`, all = readdirSync(dir), one = all.filter(f => /^(licen[sc]e|notice)/i.test(f) && statSync(`${dir}/${f}`).isFile())
  // saxes only names its licence.
  if (!one.length && about.license !== "ISC") throw Error(who + " has no licence file")
  if (!one.length) add(who, `ISC License\n\nCopyright (c) ${about.author}\n\nPermission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n\nTHE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.`)
  for (const f of one) add(who, read(`${dir}/${f}`).trim())
  if (all.includes("LICENSES")) for (const f of readdirSync(dir + "/LICENSES")) add(`${who}: ${f.replace(/\.txt$/, "")}`, read(`${dir}/LICENSES/${f}`).trim())
}
writeFileSync(join(out, "OFFICE-LICENSES"), "What is inside the files office_* besides T3 Code's own code (T3-LICENSE). The engines and the fonts are unchanged. Written by tools/office.ts.\n\n" + [...texts].map(([words, names]) => names.join("\n") + "\n\n" + words).join("\n\n----------\n\n") + "\n")
let all = 0; for (const f of readdirSync(out).filter(f => /^(office_|OFFICE)/.test(f))) { const n = statSync(join(out, f)).size; all += n; console.log(String(n).padStart(9), f) }
console.log(all, "bytes in shell/,", heavy, "in the files of the list")
