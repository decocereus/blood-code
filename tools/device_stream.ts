// Writes shell/device_stream.js: T3 Code's own client for the picture and the input of a simulator or emulator, without its types.
// T3=<folder of T3 Code's source> bun tools/device_stream.ts
// What T3 checks with Effect's Schema is checked by the few lines below, and its messages stay English.
const from = process.env.T3 + "/packages/client-runtime/src/device/"
const stand: Record<string, string> = {
  "effect/Option": "export const isSome = o => o.ok, isNone = o => !o.ok",
  "gt-i18n": "export const msg = (t, ...v) => typeof t === 'string' ? t : t.raw ? t.reduce((s, p, i) => s + p + (i < v.length ? Object.values(v[i])[0] : ''), '') : msg, mSource = t => t",
  "@t3tools/contracts": "",
  "effect/Schema": `
    // A check takes a value and returns it, or throws.
    const no = () => { throw 0 }, is = (f, g) => Object.assign(v => f(v) ? v : no(), { check: (...c) => is(v => f(v) && c.every(x => x(v))), opt: g })
    export const Unknown = is(() => true), Boolean = is(v => typeof v === 'boolean'), String = is(v => typeof v === 'string'), Number = is(v => typeof v === 'number'), Finite = is(v => globalThis.Number.isFinite(v)), Int = is(v => globalThis.Number.isSafeInteger(v))
    export const Literals = all => is(v => all.includes(v)), Literal = one => Literals([one]), isGreaterThan = n => v => v > n, isBetween = ({ minimum, maximum }) => v => v >= minimum && v <= maximum
    const fits = (c, v) => { try { c(v); return true } catch { return false } }
    export const Union = all => is(v => all.some(c => fits(c, v))), NullOr = c => is(v => v === null || fits(c, v)), Array = c => is(v => globalThis.Array.isArray(v) && v.every(x => fits(c, x))), optionalKey = c => is(v => fits(c, v), true)
    export const Struct = fields => v => { if (typeof v !== 'object' || v === null) no(); const out = {}; for (const k in fields) if (k in v) out[k] = fields[k](v[k]); else if (!fields[k].opt) no(); return out }
    export const fromJsonString = c => v => c(JSON.parse(v)), decodeUnknownOption = c => v => { try { return { ok: true, value: c(v) } } catch { return { ok: false } } }`,
}
const made = await Bun.build({ entrypoints: [from + "stream.ts"], target: "browser", format: "esm", plugins: [{ name: "stand-ins", setup(b) {
  b.onResolve({ filter: /^(effect|gt-i18n|@t3tools)/ }, a => ({ path: a.path, namespace: "stand" }))
  b.onLoad({ filter: /.*/, namespace: "stand" }, a => ({ contents: stand[a.path] ?? "", loader: "js" }))
} }] })
if (!made.success) throw Error(made.logs.join("\n"))
const code = (await made.outputs[0].text()).replace(/^\/\/ (?:\.\.\/|\/).*$/gm, "").replace(/^\/\/ oxlint.*$/gm, "").replace(/\n{2,}/g, "\n")
await Bun.write(import.meta.dir + "/../shell/device_stream.js", "// Made by tools/device_stream.ts from T3 Code's device stream client (MIT, see T3-LICENSE). Do not edit.\n" + code.trimStart())
console.log(code.length)
