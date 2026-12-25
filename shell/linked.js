// Threads read on a machine the one in use is linked with: the address of such a page, and connecting this device to that machine. src/linked.blood decides.
import { extra } from './main.js'
import { pair } from './link.js'; import { hash, write } from './address.js'
const app = window.bloodCode
// Whether the machine that answers there is the one that is meant, so its code never goes to another.
const reaches = async (url, id) => { try { const r = await fetch(new URL('/.well-known/t3/environment', url), { signal: AbortSignal.timeout(10000) }); return r.ok && (await r.json()).environmentId === id } catch { return false } }
Object.assign(extra, {
  'lk-here': at => { if (at || hash().startsWith('#/linked/')) write(at ? '#/linked/' + at : '') },
  // A tab is a frame of the page around it.
  'lk-up': v => { if (parent !== window) parent.bloodCode?.event(...JSON.parse(v)) },
  'lk-pick': () => extra.repick(),
  'lk-pair': async raw => {
    const p = JSON.parse(raw), say = (how, host = '') => app.event('lk-way', p.environmentId, JSON.stringify({ how, host })), tries = p.urls.map(u => reaches(u, p.environmentId)); let host
    // Asked together, taken in the order the machine prefers.
    for (let i = 0; i < tries.length && !host; i++) if (await tries[i]) host = p.urls[i]
    if (p.type !== 'credential') return say('manual', host ?? p.urls[0])
    if (!host) return say('unreachable')
    try { await pair({ host, code: p.credential }); say('paired', host); await extra.repick() } catch { say('manual', host) }
  },
  // Prompt link landing & new-thread-link actions (src/prompt_links.blood)
  // Always ensure standalone front mode is exited (`front('')`) before dispatching app routes/menus.
  promptLinkChoose: raw => {
    try {
      const { choice, remember } = JSON.parse(raw)
      if (remember && (choice === 'app' || choice === 'browser')) {
        try { localStorage.setItem('t3code:prompt-link-opener', JSON.stringify(choice)) } catch { }
      }
      if (choice === 'browser') {
        app.event('front', '', '')
        const q = location.search || (hash().includes('?') ? '?' + hash().split('?')[1] : '')
        if (q) app.event('page', 'new' + q, '')
      }
    } catch { }
  },
  // The box "Remember my choice" was ticked, with what was chosen last if anything was, or cleared.
  promptLinkKeep: choice => { try { localStorage.setItem('t3code:prompt-link-opener', JSON.stringify(choice || null)) } catch { } },
  promptLinkReopen: () => {
    app.event('front', '', '')
    const q = location.search || (hash().includes('?') ? '?' + hash().split('?')[1] : '')
    if (q) app.event('page', 'new' + q, '')
    else location.reload()
  },
  promptLinkClone: url => {
    if (!url) return
    requestAnimationFrame(() => {
      const inp = document.querySelector('[data-input=menus-pal]')
      if (inp) {
        if (inp.value !== url) inp.value = url
        inp.focus({ preventScroll: true })
      }
    })
  },
  promptLinkScratch: () => {
    app.event('front', '', '')
    app.event('no-project', '', '')
    const q = location.search || (hash().includes('?') ? '?' + hash().split('?')[1] : '')
    if (q) app.event('page', 'new' + q, '')
  },
  promptLinkCheckout: url => {
    if (!url) return
    app.event('front', '', '')
    app.event('page', 'pull-requests?q=' + encodeURIComponent(url), '')
  },
})
