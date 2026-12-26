// Makes src/any_answers_tests.blood: answers a T3 server may give, made up from T3's own types, for the tests with generated input.
//   node tools/any_answers.mjs <folder of t3code>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module'
const t3 = resolve(process.argv[2]), at = join(t3, 'packages/contracts'), of = createRequire(join(at, 'package.json'))
const get = async p => import(pathToFileURL(of.resolve(p)).href), { Schema, Arbitrary, Effect } = await get('effect')
const { WsRpcGroup } = await import(pathToFileURL(join(at, 'src/rpc.ts')).href)
const src = readdirSync('src').filter(f => f.endsWith('.blood') && !/_tests|any_/.test(f)).map(f => readFileSync('src/' + f, 'utf8')).join('\n')
const HAND = {
  'assets.createUrl': [{ relativeUrl: '/api/assets/token/picture.png', expiresAt: '2026-12-24T10:00:00.000Z' }],
  'attachments.createUploadUrl': [{ relativeUrl: '/api/attachments/upload/token', attachmentId: 'a1', expiresAt: '2026-12-24T10:00:00.000Z' }],
  'mcpGateway.signIn.start': [{ authorizationUrl: 'https://example.com/authorize', signInId: 's1' }],
}
// Some types have rules that made-up values rarely meet: smaller ones, one at a time, meet them more often.
const sample = (s, main) => {
  const a = Arbitrary.schema(s), run = o => Effect.runSync(Arbitrary.sampleEffect(a, o))
  try { return run({ count: main ? 2500 : 60, seed: 7 }) } catch (e) { const got = []; for (let i = 0; i < 40; i++) try { got.push(...run({ count: 1, seed: i, size: i % 12, maxDiscards: 3000 })) } catch { } if (!got.length) throw e; return got }
}
const out = [], missing = [], THREADS = ['t1', 't2', 't3'], TIED = { threadId: THREADS, parentThreadId: THREADS, childThreadId: THREADS, projectId: ['p1', 'p2'], runId: ['r1', 'r2'], latestRunId: ['r1', 'r2'], mirrorItemId: ['i1', 'i2', 'i3'], providerInstanceId: ['claudeAgent', 'codex'], instanceId: ['claudeAgent', 'codex'] }
// The same few names everywhere, so an answer is about something that is there. One in six keeps its own.
let turn = 0; const pick = l => { turn = (turn * 1103515245 + 12345) % 2147483648; return l[(turn >> 8) % l.length] }
const tie = (v, up) => {
  if (Array.isArray(v)) return v.map(x => tie(x, up)); if (!v || typeof v !== 'object') return v
  const o = {}; for (const [k, x] of Object.entries(v)) {
    const own = up === 'thread' || up === 'threads' ? THREADS : up === 'project' || up === 'projects' ? TIED.projectId : up === 'run' || up === 'runs' ? TIED.runId : up === 'item' || up === 'turnItems' ? TIED.mirrorItemId : null
    const l = k === 'id' ? own : TIED[k]; o[k] = l && typeof x === 'string' && pick([1, 1, 1, 1, 1, 0]) ? pick(l) : tie(x, k === 'payload' ? (/^run/.test(v.type) ? 'run' : /^turn-item/.test(v.type) ? 'item' : /^thread/.test(v.type) ? 'thread' : k) : k)
  }
  return o
}
const kind = v => [v?.kind, v?.type, v?._tag, v?.status, v?.event?.type, v?.event?.payload?.type, v?.item?.type].filter(x => typeof x === 'string').join(' ')
for (const [name, rpc] of [...WsRpcGroup.requests].sort(([a], [b]) => a < b ? -1 : 1)) {
  if (!src.includes(`"${name}"`)) continue
  let s = rpc.successSchema; if (s?.success) s = s.success
  const main = /subscribe(Shell|Thread)$/.test(name), many = [], code = Schema.encodeUnknownSync(Schema.toCodecJson(s))
  try { many.push(...sample(s, main)) } catch (e) { if (!HAND[name]) missing.push(name + ': ' + JSON.stringify(e).slice(0, 200)) }
  const said = [...(HAND[name] ?? [])]; for (const v of many) try { said.push(tie(code(v))) } catch { }
  // The fullest that are not too long, and one of each kind of message a stream has.
  const by = new Map(); for (const v of said) { const t = JSON.stringify(v); if (t.length < (main ? 9000 : 4500) || !by.size && t.length < 9000) { const k = kind(v), l = by.get(k) ?? []; if (!l.includes(t)) l.push(t); by.set(k, l) } }
  const kept = []; for (const [k, l] of by) kept.push(...l.sort((a, b) => b.length - a.length).slice(0, by.size > 1 ? 1 : 2))
  for (const t of kept.slice(0, main ? 90 : name === 'orchestration.getTurnItem' ? 40 : 8)) out.push([name, t])
}
const text = out.map(([n, t]) => n + '\t' + t).join('\n')
writeFileSync('src/any_answers_tests.blood', `namespace blood_code\n\n// Answers a T3 server may give, made up from T3's own types by tools/any_answers.mjs. Do not edit.\n// A line each: the call, a tab, the answer.\npub const ANY_ANSWERS: str = r###"${text}"###\n`)
console.log(out.length, 'answers of', new Set(out.map(o => o[0])).size, 'calls,', text.length, 'letters'); if (missing.length) console.log('without:\n' + missing.join('\n'))
