// Cuts in a text, `x[a..b]`, that may land inside a character or past the end: either one stops the whole program (utf8_boundary).
// A bound is fine when the same function shows why: it is 0 or the length, a search gave it, or a starts_with, ends_with or byte test covers the bytes it skips.
// Every other fixed place, `+ n` and `- n` is a finding. Places that are walked byte by byte or come in as a parameter are not: nobody can tell from here.
// Of the 12 crashes of this kind an audit found in this program, these rules see 10. A line that says `// cut: why` is left out.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ID = String.raw`[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z_][A-Za-z0-9_]*|\[[a-z_0-9]+\])*`, LIT = String.raw`"((?:[^"\\]|\\.)*)"`
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const all = (re, t) => [...t.matchAll(new RegExp(re, 'g'))].map(m => m[1])
const has = (re, t) => new RegExp(re).test(t)
const bytes = s => Buffer.byteLength(s.replace(/\\u\{[0-9A-Fa-f]+\}/g, 'xxx').replace(/\\[^u]/g, 'x'))

/** The top-level definitions, each with its first line. */
function definitions(text) {
  const lines = text.split('\n'), at = []
  lines.forEach((l, i) => { if (/^(pub |priv |@|test "|fn |const |struct |enum )/.test(l)) at.push(i) })
  return at.map((a, i) => [a + 1, lines.slice(a, at[i + 1] ?? lines.length).join('\n')])
}

/** Comments blanked, everything else at its place. A `//` inside a text stays. */
const blank = t => t.split('\n').map(l => {
  let i = 0
  for (let q = false; i < l.length; i++) { if (l[i] === '\\' && q) i++; else if (l[i] === '"') q = !q; else if (!q && l.startsWith('//', i)) break }
  return l.slice(0, i).padEnd(l.length)
}).join('\n')

/** Every `target[a..b]`. */
function* cuts(t) {
  for (const m of t.matchAll(new RegExp(`(?<![\\w.])(${ID}|\\))\\[`, 'g'))) {
    const from = m.index + m[0].length
    let i = from, deep = 1, dots = -1
    for (; i < t.length && deep && i - from < 200; i++) {
      if ('([{'.includes(t[i])) deep++; else if (')]}'.includes(t[i])) deep--; else if (deep === 1 && dots < 0 && t.startsWith('..', i)) dots = i
    }
    if (dots >= 0 && !deep) yield { at: m.index, target: m[1], from: t.slice(from, dots).trim(), to: t.slice(dots + 2, i - 1).trim() }
  }
}

/** The name of a field -> the types it has anywhere. */
function fieldTypes(texts) {
  const out = new Map()
  for (const t of texts) for (const s of t.matchAll(/struct \w[\w.]*(?:<[^>]*>)? \{([\s\S]*?)\n?\}/g)) for (const [, n, type] of s[1].matchAll(/(?:^|[,{\n]|pub |priv )\s*([a-z_]\w*): ((?:[^,=<\n]|<[^\n=]*?>(?=[,\s=]|$))+)/g)) {
    if (!out.has(n)) out.set(n, new Set())
    out.get(n).add(type.trim())
  }
  return out
}

/** Whether this is surely a list and not a text. */
function isList(target, code, fields) {
  if (target === ')' || target.endsWith(']')) return false
  if (target.includes('.')) { const types = fields.get(target.split('.').pop()); return !!types && ![...types].some(x => /^(view )?(Option<)?str/.test(x)) }
  const given = all(`\\b${esc(target)}: ((?:view |mut )?(?:Vec<|\\[|Bytes|str|std\\.bytes)[^,)=]*)`, code)
  if (given.length) return !given.some(x => x.includes('str') && !/^\s*(view )?(Vec|\[)/.test(x))
  const made = all(`\\blet (?:mut )?${esc(target)}(?:: [^=]+)? = ([^\\n]*)`, code)
  return made.length > 0 && made.every(x => /view_of\(\)|of_str\(|Vec\.|^\[|\.chars|std\.bytes/.test(x))
}

const values = (v, code) => all(`(?<![\\w.])(?:let (?:mut )?)?${v}(?:: \\w+)? (?:=|\\+=|-=) ([^\\n;]+)`, code)
/** Whether every value of `v` is a place that a search gave. */
function searched(v, code, seen = []) {
  if (seen.includes(v)) return true
  const from = values(v, code)
  if (!from.length || has(`(?<![\\w.])${v} (?:\\+=|-=) `, code)) return false
  return from.every(s => {
    if (/\.(find|find_from|rfind|floor_char_boundary|len)\(|find_byte|next_line|prefix_len|std\.u64\.MAX/.test(s) && !/\) [-+] \d/.test(s)) return true
    if (/^0(u64)?\b/.test(s.trim())) return true
    const other = s.trim().match(/^([a-z_]\w*)\b(?! [-+(.[])/)
    return !!other && searched(other[1], code, [...seen, v])
  })
}
/** The lengths of the texts whose place `v` is. */
const needles = (v, code) => values(v, code).flatMap(s => [...all(`\\.r?find(?:_from)?\\(${LIT}`, s).map(bytes), ...(s.includes('find_byte') ? [1] : [])])

/** A test above the cut that covers the first `n` bytes of `target`. */
function begins(target, n, head) {
  const T = esc(target)
  return all(`${T}\\.starts_with\\(${LIT}\\)`, head).some(x => bytes(x) >= n) || has(`${T}\\.byte\\(${n - 1}\\) (==|>=|<=|<)`, head) || has(`${T}\\.byte\\(${n}\\) ==`, head)
    // The same length to the byte, tested on a twin in small letters or trimmed.
    || (n > 1 && all(`\\.starts_with\\(${LIT}\\)`, head).some(x => bytes(x) === n)) || (n === 1 && /starts_with_any|one_of\(/.test(head))
}
function ends(target, n, head) {
  const T = esc(target)
  return all(`${T}\\.ends_with\\(${LIT}\\)`, head).some(x => bytes(x) >= n) || (n === 1 && has(`${T}\\.byte\\(${T}\\.len\\(\\) - 1\\) ==`, head))
}
// Names the program gives itself, as in `kind[9..]` of an answer: a wrong cut there is a bug of another kind.
const OWN = new Set(['kind', 'what', 'tab', 'key', 'act', 'about'])

/** Why nothing shows that this bound is fine, or ''. */
function doubt(target, b, code, head) {
  const T = esc(target)
  let m
  if (b === '' || b === '0' || b === '0u64' || has(`^(?:${T}\\.len\\(\\)|std\\.num\\.min\\(.*\\.len\\(\\)\\))$`, b) || b.includes('floor_char_boundary') || has(`^${ID}\\.len\\(\\)$`, b)) return ''
  if (/^\d+$/.test(b)) return OWN.has(target.split('.').pop()) || begins(target, +b, head) ? '' : `nothing shows what the first ${b} bytes are`
  if ((m = b.match(`^\\(${ID}\\.r?find\\(${LIT}\\) \\?\\? .*?\\) \\+ (\\d+)$`)) && bytes(m[1]) >= +m[2]) return ''
  if ((m = b.match(`^(${ID})\\.len\\(\\) \\+ \\d+$`)) && has(`starts_with\\("\\$\\{?${esc(m[1])}\\}?[^"]`, head)) return ''
  if (/^[a-z_]\w* \+ .*\+ \d+$/.test(b) && head.includes('.find(')) return ''
  if ((m = b.match(`^${T}\\.len\\(\\) - (\\d+)$`))) return ends(target, +m[1], head) ? '' : `nothing shows what the last ${m[1]} bytes are`
  if (has(`^${T}\\.len\\(\\) - .*len\\(\\)$`, b)) return ''
  if ((m = b.match(/^([a-z_]\w*) - (\d+)$/))) return has(`${T}\\.byte\\(${m[1]} - ${m[2]}\\) (==|<)`, head) ? '' : `the byte ${m[2]} before ${m[1]} may be the end of a longer character`
  if ((m = b.match(/^([a-z_]\w*) \+ (\d+)$/))) {
    const [, v, n] = m
    if (has(`${T}\\.byte\\(${v}${n > 1 ? ` \\+ ${n - 1}` : ''}\\) (==|!=|<)`, head) || has(`${T}\\.byte\\(${v} \\+ ${n}\\) ==`, head) || has(`\\[${v}\\.\\.[^\\]]*\\]\\.starts_with\\("`, head)) return ''
    const long = needles(v, code)
    if (long.length) return Math.max(...long) >= n ? '' : `${v} + ${n} skips more than was searched for`
    if (head.includes('starts_with(') && values(v, code).some(x => x.includes('.len()'))) return ''
    return searched(v, code) ? `nothing shows how long the thing at ${v} is` : ''
  }
  if (/^[a-z_]\w*$/.test(b)) return ''
  if (has(`^[a-z_]\\w* \\+ ${ID}\\.len\\(\\)$`, b)) return /find|starts_with/.test(head) ? '' : 'a place and a length, without a search'
  if (/"\.len\(\)$/.test(b)) return ''
  return /[-+] \d+$/.test(b) ? 'a sum of places' : ''
}

export function find(tree) {
  const names = readdirSync(join(tree, 'src')).filter(f => f.endsWith('.blood') && !/_tests\.blood$|^parts|^any_|icons_built_in/.test(f)).sort()
  const texts = names.map(f => readFileSync(join(tree, 'src', f), 'utf8')), fields = fieldTypes(texts), found = []
  let looked = 0
  names.forEach((f, k) => {
    for (const [first, text] of definitions(texts[k])) {
      const code = blank(text), name = text.match(/(?:fn|const|test) ("[^"]*"|[\w.]+)/)?.[1] ?? ''
      for (const { at, target, from, to } of cuts(code)) {
        if (isList(target, code, fields)) continue
        looked++
        const end = code.indexOf('\n', at), head = code.slice(0, end > 0 ? end : code.length), why = doubt(target, from, code, head) || doubt(target, to, code, head)
        if (!why) continue
        const line = code.slice(0, at).split('\n').length - 1
        if (/\/\/ cut: \S/.test(text.split('\n')[line])) continue
        const cut = `${target}[${from}..${to}]`
        found.push({ key: `${name} ${cut}`, at: `src/${f}:${first + line}`, say: `${cut} stops the program when it lands inside a character or past the end: ${why}. Use some_of or bit_at (src/text_bits.blood), first_part or after_prefix, test the text first, or end the line with \`// cut: why it is safe\`.` })
      }
    }
  })
  return { looked, found }
}
