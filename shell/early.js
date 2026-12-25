// Asks for the program before anything else is read. A chat beside another one takes it from the page around it (see main.js), so it does not.
if (parent === window || !/[?&]one=[^&]/.test(location.search)) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = ''; l.href = './blood-code.wasm' + new URL(document.currentScript.src).search; document.head.append(l) }
// The drop in index.html stands until Blood has drawn, on the colour the page had last time. That is settled here, before the drop is there:
// the page can be painted while a script after it is still on its way.
{
  let dark = matchMedia('(prefers-color-scheme: dark)').matches, paper = ''
  try { const t = JSON.parse(localStorage.getItem('t3code:theme') || '"system"'); dark = t === 'dark' || t !== 'light' && dark } catch { }
  try { const last = JSON.parse(localStorage.getItem('blood:boot-paper') || 'null'); if (last?.dark === dark && CSS.supports('color', last.paper)) paper = last.paper } catch { }
  window.__bloodBootDark = dark
  document.documentElement.style.setProperty('--boot-paper', paper || (dark ? '#101010' : '#f6f6f6'))
}
