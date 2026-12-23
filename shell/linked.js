// Threads read on a machine the one in use is linked with: the address of such a page, and connecting this device to that machine. src/linked.blood decides.
import { extra } from './main.js'
import { pair } from './link.js'
const app = window.hemo
// Whether the machine that answers there is the one that is meant, so its code never goes to another.
const reaches = async (url, id) => { try { const r = await fetch(new URL('/.well-known/t3/environment', url), { signal: AbortSignal.timeout(10000) }); return r.ok && (await r.json()).environmentId === id } catch { return false } }
Object.assign(extra, {
  'lk-here': at => { if (at || location.hash.startsWith('#/linked/')) history.replaceState(null, '', at ? '#/linked/' + at : location.pathname + location.search) },
  // A tab is a frame of the page around it.
  'lk-up': v => { if (parent !== window) parent.hemo?.event(...JSON.parse(v)) },
  'lk-pick': () => extra.repick(),
  'lk-pair': async raw => {
    const p = JSON.parse(raw), say = (how, host = '') => app.event('lk-way', p.environmentId, JSON.stringify({ how, host })), tries = p.urls.map(u => reaches(u, p.environmentId)); let host
    // Asked together, taken in the order the machine prefers.
    for (let i = 0; i < tries.length && !host; i++) if (await tries[i]) host = p.urls[i]
    if (p.type !== 'credential') return say('manual', host ?? p.urls[0])
    if (!host) return say('unreachable')
    try { await pair({ host, code: p.credential }); say('paired', host); await extra.repick() } catch { say('manual', host) }
  },
})
