// Sends what the microphone hears to the machine while the reader still speaks, as T3 Code does: at most two pieces wait for their answer.
const MOST = 64000
export function live({ url, options, pcm16, partial, heard, failed }) {
  const s = new WebSocket(url); let bits = [], size = 0, out = 0, ready = false, ending = false, asked = false, over = false, count = -1, timer, yes, no
  const text = new Promise((a, b) => { yes = a; no = b }); text.catch(() => { })
  const close = () => { over = true; clearTimeout(timer); bits = []; size = 0; s.close() }
  const fail = (say, tell = true) => { if (over) return; close(); no(Error(say)); if (tell) failed(say) }
  const wait = () => { clearTimeout(timer); timer = setTimeout(() => fail('Live transcription stopped responding.'), 120000) }
  const piece = () => { const n = Math.min(size, MOST), all = new Uint8Array(n); let at = 0; while (at < n) { const b = bits[0], take = Math.min(b.length, n - at); all.set(b.subarray(0, take), at); at += take; if (take === b.length) bits.shift(); else bits[0] = b.subarray(take) } size -= n; return all }
  const pump = () => {
    if (!ready || over || asked) return
    while (out < 2 && size) { s.send(piece()); out++; wait() }
    if (ending && !size) { asked = true; s.send('{"type":"finish"}'); wait() }
  }
  s.onopen = () => { if (!over) s.send(JSON.stringify({ type: 'start', options, ...(pcm16 ? { audioEncoding: 'pcm16' } : {}), ...(partial ? {} : { partialText: false }) })) }
  s.onmessage = e => {
    if (over) return; let m; try { m = JSON.parse(e.data) } catch { return fail('Invalid speech stream response.') }
    if (m.type === 'ready' && !ready) { ready = true; clearTimeout(timer); pump() }
    else if (m.type === 'update' && out && m.revision >= count) { count = m.revision; out--; clearTimeout(timer); if (m.text) heard(m.text); pump(); if (out || asked) wait() }
    else if (m.type === 'finished' && asked) { close(); yes(m.text) }
    else fail(m.type === 'error' ? m.message : 'Unexpected speech stream response.')
  }
  s.onclose = () => fail('The voice connection closed. Please record again.'); s.onerror = () => fail('Could not connect to live transcription.'); wait()
  return {
    feed: f => { if (over || ending) return; let b; if (pcm16) { const p = new Int16Array(f.length); for (let i = 0; i < f.length; i++) p[i] = Math.round(f[i] < 0 ? f[i] * 32768 : f[i] * 32767); b = new Uint8Array(p.buffer) } else b = new Uint8Array(f.slice().buffer); if (b.length) { bits.push(b); size += b.length } pump() },
    finish: () => { ending = true; pump(); return text },
    cancel: () => fail('Voice transcription was cancelled.', false),
  }
}
