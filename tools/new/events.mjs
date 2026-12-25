// The other half of bridge-check.mjs: what is there and nobody can reach.
//   a handler shell/ puts into `extra` whose name Blood never says
//   an arm `"name" =>` of an *_event function whose name nothing in src/ or shell/ can send
// It goes by the text alone, so it only calls something unreached when the name stands nowhere else, whole or as a beginning that names are made from.
// A line that says `// sent by: who` is left out.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { VENDORED } from '../vendored.mjs'

/** How often `n` stands in `t`, counted no further than `most`. */
const times = (t, n, most) => { let k = 0; for (let i = t.indexOf(n); i >= 0 && k < most; i = t.indexOf(n, i + n.length)) k++; return k }
const lineAt = (t, at) => { let n = 1; for (let i = t.indexOf('\n'); i >= 0 && i < at; i = t.indexOf('\n', i + 1)) n++; return n }

/** The names an object literal gives, with their places. It opens at `at`. */
function keys(t, at) {
  const out = []
  let deep = 0, quote = '', starts = true
  for (let i = at; i < t.length; i++) {
    const c = t[i]
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue }
    if (t.startsWith('//', i)) { while (i < t.length && t[i] !== '\n') i++; continue }
    if (deep === 1 && starts) {
      const m = t.slice(i, i + 90).match(/^\s*(?:async\s+)?(?:(['"])([\w.:-]+)\1|([A-Za-z_$][\w$]*))\s*(?=[:(,}])/)
      if (m) { out.push([m[2] ?? m[3], i + m[0].search(/\S/)]); i += m[0].length - 1; starts = false; continue }
    }
    if (/['"`]/.test(c)) quote = c
    else if ('{(['.includes(c)) { if (++deep === 1) starts = true }
    else if ('})]'.includes(c)) { if (--deep === 0) break }
    else if (c === ',' && deep === 1) starts = true
    else if (!/\s/.test(c)) starts = false
  }
  return out
}

export function find(tree) {
  // Whole lines of comment are emptied, so that a name in one does not count as a sender.
  const read = (dir, re) => readdirSync(join(tree, dir)).filter(f => re.test(f) && !VENDORED.has(f) && statSync(join(tree, dir, f)).isFile())
    .map(f => [f, readFileSync(join(tree, dir, f), 'utf8').replace(/^[ \t]*\/\/.*$/gm, '')])
  const blood = read('src', /(?<!_tests)\.blood$/), js = read('shell', /\.(js|html)$/)
  const allBlood = blood.map(x => x[1]).join('\n'), allJs = js.map(x => x[1]).join('\n')
  const found = [], excused = (t, at) => /\/\/ sent by: \S/.test(t.slice(at).split('\n', 1)[0])
  let looked = 0

  const madeFrom = [...allBlood.matchAll(/tell\('J', "([^"$]*)\$/g)].map(m => m[1]).filter(Boolean)
  for (const [f, t] of js) {
    const all = []
    // An object with a name can be given to `extra` later: `acts` by main.js, others by Object.assign(extra, name) in the same file.
    const given = ['extra', 'acts', ...[...t.matchAll(/Object\.assign\(\s*extra\s*,([\w$\s,]+)\)/g)].flatMap(m => m[1].split(',')).map(n => n.trim().replace(/\$/g, '\\$&')).filter(Boolean)].join('|')
    for (const m of t.matchAll(new RegExp(`Object\\.assign\\(\\s*extra\\s*,\\s*\\{|\\b(?:const|let|var)\\s+(?:${given})\\s*=\\s*\\{`, 'g'))) all.push(...keys(t, m.index + m[0].length - 1))
    for (const m of t.matchAll(/\bextra(?:\.([\w$]+)|\[['"]([^'"]+)['"]\])\s*=[^=]/g)) all.push([m[1] ?? m[2], m.index])
    for (const [name, at] of all) {
      looked++
      if (allBlood.includes(`"${name}"`) || madeFrom.some(b => name.startsWith(b)) || excused(t, at)) continue
      // Said in shell/ itself, other than where it is given.
      const n = name.replace(/[.$]/g, '\\$&')
      if (new RegExp(`\\b(?:${given})(?:\\??\\.${n}(?![\\w$])|(?:\\?\\.)?\\[['"]${n}['"]\\])(?!\\s*=[^=>])`).test(allJs)) continue
      found.push({ key: `handler ${name}`, at: `shell/${f}:${lineAt(t, at)}`, say: `Blood never says "${name}", so nothing runs this handler. Delete it, or tell it from src/.` })
    }
  }

  // Beginnings that names are made from: 'talk-page-' + name, "side-$x", `${page}-off`.
  const starts = [...new Set([...allJs.matchAll(/['"`]([a-z][\w:-]*-)(?:['"`]\s*\+|\$\{)/g), ...allBlood.matchAll(/"([a-z][\w-]*-)\$/g)].map(m => m[1]))]
  const arms = new Map(), said = new Map()
  // Counted once for all names. Only a name that does not stand alone often enough is looked for inside longer ones, which takes some milliseconds each.
  for (const [w] of allBlood.matchAll(/[a-z0-9]+(?:-[a-z0-9]+)+/g)) said.set(w, (said.get(w) ?? 0) + 1)
  for (const m of allBlood.matchAll(/"([a-z][a-z0-9-]+)"(?= \||(?: if [^\n]*?)? =>)/g)) arms.set(m[1], (arms.get(m[1]) ?? 0) + 1)
  for (const [f, t] of blood) for (const fn of t.matchAll(/^(?:pub |priv )?fn (App\.\w*event\w*)\([\s\S]*?\n\}/gm)) for (const arm of fn[0].matchAll(/^\s*((?:"[a-z][a-z0-9-]+"(?: \| )?)+)(?: if [^\n]*?)? =>/gm)) for (const word of arm[1].matchAll(/"([^"]+)"/g)) {
    looked++
    const name = word[1], at = fn.index + arm.index + arm[0].indexOf(arm[1]) + word.index, many = arms.get(name) ?? 0
    if (!name.includes('-') || (said.get(name) ?? 0) > many || allJs.includes(name) || times(allBlood, name, many + 1) > many || starts.some(s => name.startsWith(s)) || excused(t, at)) continue
    const bits = name.split('-')
    if (bits.some((_, i) => i && allBlood.includes(`${bits.slice(0, i).join('-')}-$`))) continue
    found.push({ key: `event ${name}`, at: `src/${f}:${lineAt(t, at)}`, say: `Nothing sends the event "${name}", so nobody can get here. Delete this arm and what only it calls, give it a sender, or write \`// sent by: who\` on the line when it comes from outside src/ and shell/.` })
  }
  return { looked, found }
}
