// Asks for the program before anything else is read. A chat beside another one takes it from the page around it (see main.js), so it does not.
if (parent === window || !/[?&]one=[^&]/.test(location.search)) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = ''; l.href = './blood-code.wasm' + new URL(document.currentScript.src).search; document.head.append(l) }
// A start that fails says so (failed.js, which the page has fetched by then). That of the app's own script is heard here, as nothing of it runs.
window.__bloodFailed = e => { import('./failed.js').then(m => m.show(e)) }
addEventListener('error', e => { const at = e.target?.localName === 'script' && e.target.type === 'module' && e.target.src; if (at) window.__bloodFailed(Error(`A part of Blood Code could not be loaded: ${at}`)) }, true)
// The drop in index.html stands until Blood has drawn, on the colour the page will have. That is settled here, before anything is on the page:
// it can be painted while the scripts after it are still on their way.
{
  const doc = document.documentElement, beside = parent !== window, asked = matchMedia('(prefers-color-scheme: dark)')
  const raw = k => { try { return localStorage.getItem(k) } catch { return null } }, get = k => { const v = raw(k); if (v?.[0] !== '"' && /^(t3code:theme|t3code:theme-appearance-mode|blood:look)$/.test(k)) return v; try { return JSON.parse(v) } catch { return v } }
  // What the reader chose, as one text. The colour the page had last time holds for as long as this is the same.
  const chosen = () => JSON.stringify([asked.matches, ...['blood:look', 'blood:palette', 't3code:theme', 't3code:theme-appearance-mode', 't3code:theme-follow-system', 't3code:theme-halves:v1'].map(raw)])
  const last = get('blood:boot-paper'), known = last?.chosen === chosen() && CSS.supports('color', last.paper)
  // Without that, as App.dress in src/theme.blood decides it.
  const mode = get('t3code:theme-appearance-mode') ?? '', theme = get('t3code:theme') ?? 'system', t3 = get('blood:look') === 't3' && get('blood:palette') !== 'mode', want = mode || theme
  const system = mode === 'system' || !mode && (theme === 'system' || get('t3code:theme-follow-system') === true)
  const dark = known ? !!last.dark : want === 'dark' || want !== 'light' && (system || t3 ? asked.matches : true)
  doc.classList.toggle('dark', dark)
  doc.style.setProperty('--boot-paper', known ? last.paper : dark ? '#101010' : t3 ? '#fff' : '#f6f6f6')
  // A chat beside another one starts at once and needs no drop.
  if (beside) doc.style.setProperty('--boot-drop', 'none')
  // `worn` is what the page was last dressed by (main.js).
  window.__bloodBoot = { dark, chosen, worn: '' }
}
