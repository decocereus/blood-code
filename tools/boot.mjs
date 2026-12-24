// Starts a build without a browser and stamps it: node tools/boot.mjs <folder> <id> <title> <state>
// A build that cannot draw its page, its composer or the way to undo a change never reaches the reader.
import { readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'
const [dir, id, title = '', state = 'live'] = process.argv.slice(2), page = join(dir, 'index.html')
if (state === 'live') {
  const { instance } = await WebAssembly.instantiate(readFileSync(join(dir, 'blood-code.wasm')), {}), x = instance.exports, h = x.blood_code_open(), enc = new TextEncoder(), dec = new TextDecoder()
  const give = (f, s) => { const b = enc.encode(s), p = x.blood_alloc(b.length || 1, 16) >>> 0; new Uint8Array(x.memory.buffer).set(b, p); const r = f(h, p, b.length); x.blood_free(p, b.length || 1); return r }
  const read = () => { const n = x.blood_code_poll(h) >>> 0; if (!n) return ''; const p = x.blood_alloc(n, 16) >>> 0; x.blood_code_read(h, p, n); const t = dec.decode(new Uint8Array(x.memory.buffer, p, n).slice()); x.blood_free(p, n); return t }
  const at = new Date().toISOString(), thread = { id: 't', projectId: 'p', title: 'A thread to open', status: 'idle', createdAt: at, updatedAt: at, providerInstanceId: 'claudeAgent' }
  const say = (of, v) => { if (!give(x.blood_code_frame, JSON.stringify({ _tag: 'Chunk', requestId: of, values: [v] }))) throw Error('it refused a message from the server') }
  x.blood_code_tick(h, Date.now(), 0); give(x.blood_code_event, `look\n\n${JSON.stringify({ look: '', theme: 'dark', settings: {}, themes: [[], []], dark: true })}`); give(x.blood_code_start, 'boot')
  say('1', { kind: 'snapshot', snapshot: { projects: [{ id: 'p', title: 'boot', workspaceRoot: '/tmp/boot' }], threads: [thread] } }); let seen = read()
  give(x.blood_code_event, 'open\nt\n'); seen += read(); const sub = seen.match(/"id":"(\d+)","tag":"orchestration.subscribeThread"/)?.[1]
  if (!sub) throw Error('opening a thread asks the server for nothing')
  say(sub, { kind: 'snapshot', projection: { runs: [], turnItems: [{ id: 'i', type: 'assistant_message', text: 'It is **alive**.', status: 'completed', ordinal: 1, startedAt: at, completedAt: at }] } }); seen += read()
  for (const [what, word] of [['the composer', 'draft'], ['the thread list', 'A thread to open'], ['a message', 'alive'], ['the way to undo this', 'graft-pick']]) if (!seen.includes(word)) throw Error(`the page starts without ${what}`)
}
const esc = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;'), html = readFileSync(page, 'utf8').replace(/<meta name="graft"[^>]*>\n?/, '')
writeFileSync(page, html.replace('<head>', `<head>\n<meta name="graft" content="${esc(id)}" data-title="${esc(title)}" data-state="${state}" data-at="${Date.now()}">`))
