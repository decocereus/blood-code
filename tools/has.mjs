// T3 Code's stylesheet has a few rules that look for anything at all inside an element (`:has(:not(…))`, `:has(… > *)`, `:has(> div…)`).
// With one of them on the page the browser restyles most of it whenever any element comes or goes: 1.8 ms for a letter in the message box instead of 0.2.
// This writes each in an equal form that names what it looks for. `node tools/has.mjs` after a new shell/t3.css, `--check` in the gate.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const file = new URL('../shell/t3.css', import.meta.url), was = readFileSync(file, 'utf8')
const equal = [
  // The box around one text field, while that field does not have the focus.
  [':has(:not(:focus-visible)):not(', ':not(:has(:focus-visible)):not('],
  // A box with one field in it, once something is written there.
  [':has(input:not(:placeholder-shown))', ':has(input):not(:has(input:placeholder-shown))'],
  // A dialog has at most one footer.
  [':has([data-slot=dialog-footer]:not(.border-t))', ':has([data-slot=dialog-footer]):not(:has([data-slot=dialog-footer].border-t))'],
  // After the button of a list comes its hidden field, always.
  ['+[data-slot=select-trigger]:focus-visible+*,+[data-slot=number-field]:focus-within)', '+[data-slot=select-trigger]:focus-visible,+[data-slot=number-field]:focus-within)'],
  [':has(>li[data-marker-width=', ':has(>[data-marker-width='],
  // These three are said by Blood: `card_marks` in src/chat_card.blood, `held` in src/work_code.blood.
  [':has(>:not([data-resolved-threads]))', '[data-held]'],
  [':has(:is([data-thread-details-block]>*))', ':has([data-thread-details-block=full])'],
  [':has([data-thread-details-block]>*)', ':has([data-thread-details-block=full])'],
  [':has(>div:last-child:empty)', ':has(>[data-bare]:last-child)'],
]
let now = was; for (const [a, b] of equal) now = now.replaceAll(a, b)
// What a rule looks for must have an id, a class, an attribute or a state of its own, or be a kind of element that rarely comes and goes.
const wide = [], parts = (s, by) => { const out = ['']; let deep = 0; for (const c of s) { if ('([{'.includes(c)) deep++; if (')]}'.includes(c)) deep--; if (!deep && by.includes(c)) out.push(''); else out[out.length - 1] += c } return out.map(x => x.trim()).filter(Boolean) }
const look = (arg, rule) => { for (const one of parts(arg, ',')) for (const x of parts(one, ' >+~')) { const is = /^:is\((.*)\)$/.exec(x); if (is) look(is[1], rule); else if (x === '*' || /:not\(/.test(x) || /^(div|span|p|li|a|br|svg)\b/.test(x)) wide.push(rule.slice(0, 160)) } }
for (const [, rule] of now.matchAll(/([^{};]*[^\\]:has\([^{}]*)\{/g)) for (const m of rule.matchAll(/(?<!\\):has\(/g)) { let i = m.index + 5, deep = 1; const from = i; while (deep) { if (rule[i] === '(') deep++; if (rule[i] === ')') deep--; i++ } look(rule.slice(from, i - 1), rule) }
if (wide.length) { console.error(`has: ${wide.length} rule(s) in shell/t3.css look for anything inside an element. Give each an equal form in tools/has.mjs:\n  ` + [...new Set(wide)].join('\n  ')); process.exit(1) }
// Nor may a rule of ours ask every element of a kind what is in it (`div:has(…)`): the browser then marks each box around the conversation, and restyles the sidebar with every message that comes.
const open = [], home = new URL('../shell/', import.meta.url)
for (const name of readdirSync(home)) if (name.endsWith('.css') && name !== 't3.css') { const css = readFileSync(new URL(name, home), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); for (const m of css.matchAll(/(?<![\w\\\]).:#-])(div|section|main|span|ul|li|p|\*):has\(/g)) { let i = m.index + m[0].length, deep = 1; while (deep) { if (css[i] === '(') deep++; if (css[i] === ')') deep--; i++ } if (!/[.#[:]/.test(css[i])) open.push(`${name}: ${css.slice(m.index, i + 20).split('{')[0]}`) } }
if (open.length) { console.error(`has: ${open.length} rule(s) ask every element of a kind what is in it. Give the element a name of its own:\n  ` + open.join('\n  ')); process.exit(1) }
if (process.argv.includes('--check')) { if (now !== was) { console.error('has: run node tools/has.mjs'); process.exit(1) } console.log('has: ok') } else { writeFileSync(file, now); console.log(now === was ? 'has: nothing to do' : 'has: written') }
