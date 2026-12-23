// Takes the microphone in as 16 kHz mono and says how loud it is, twenty times a second. The filter is T3 Code's: a low-pass at every fraction of a sample, so nothing folds back.
const RATE = 16000, SIZE = 64, MASK = 63, STEPS = 64, MID = 31, clamp = x => x < -1 ? -1 : x > 1 ? 1 : x
class Thin {
  constructor(rate) {
    this.ratio = rate / RATE; this.phase = this.ratio < 1 ? 1 : 0; this.at = 0; this.last = 0; this.past = new Float32Array(SIZE); if (this.ratio <= 1) return
    const cut = 7200 / rate; this.rows = new Float32Array((STEPS + 1) * SIZE)
    for (let p = 0; p <= STEPS; p++) { let sum = 0; for (let t = 0; t < SIZE; t++) { const x = t - MID - p / STEPS; if (Math.abs(x) > MID) continue; const v = (x === 0 ? 2 * cut : Math.sin(2 * Math.PI * cut * x) / (Math.PI * x)) * (.54 + .46 * Math.cos(Math.PI * x / MID)); this.rows[p * SIZE + t] = v; sum += v } for (let t = 0; t < SIZE; t++) this.rows[p * SIZE + t] /= sum }
  }
  push(all, out) {
    for (const x of all) {
      if (this.ratio === 1) { out(clamp(x)); continue }
      if (this.ratio < 1) { for (; this.phase <= 1; this.phase += this.ratio) out(clamp(this.last + (x - this.last) * this.phase)); this.phase -= 1; this.last = x; continue }
      this.past[this.at] = x; this.phase += 1
      if (this.phase >= this.ratio) { this.phase -= this.ratio; const o = this.phase * STEPS, low = Math.floor(o), mix = o - low, row = low * SIZE; let v = 0; for (let t = 0; t < SIZE; t++) { const a = this.rows[row + t]; v += this.past[(this.at - t) & MASK] * (a + (this.rows[row + SIZE + t] - a) * mix) } out(clamp(v)) }
      this.at = (this.at + 1) & MASK
    }
  }
}
registerProcessor('blood-mic', class extends AudioWorkletProcessor {
  constructor() {
    super(); this.thin = new Thin(sampleRate); this.bits = new Float32Array(1600); this.n = 0; this.on = false; this.sum = 0; this.count = 0; this.level = 0
    this.put = x => { this.bits[this.n++] = x; if (this.n === 1600) this.send() }
    this.port.onmessage = ({ data }) => { if (data === 'start') this.on = true; else { if (this.on && this.thin.rows) this.thin.push(new Float32Array(SIZE - 1), this.put); this.on = false; this.send(); this.port.postMessage('stopped') } }
  }
  send() { if (!this.n) return; const b = this.bits.slice(0, this.n); this.n = 0; this.port.postMessage(b, [b.buffer]) }
  process([all]) {
    if (!this.on || !all?.[0]) return true
    const one = all.length === 1 ? all[0] : all[0].map((_, i) => all.reduce((s, c) => s + c[i], 0) / all.length)
    for (const x of one) { this.sum += x * x; if (++this.count >= sampleRate / 20) { const to = Math.min(1, Math.sqrt(this.sum / this.count) * 4); this.level = to + (this.level - to) * Math.exp(-this.count / sampleRate / (to > this.level ? .075 : .2)); this.port.postMessage(this.level); this.sum = this.count = 0 } }
    this.thin.push(one, this.put); return true
  }
})
