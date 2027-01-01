// The page for a start that failed: nothing of Blood runs then, so it is made here and depends on nothing. After T3 Code's bootError.ts.
// The page after a crash (src/broken.blood) takes the command and the copying from here.
const bridge = window.desktopBridge, AGAIN = 'blood:start-failed-at'
// PowerShell runs a quoted path only after `&`, and takes curly quotes for plain ones.
const quoted = p => p.endsWith('.cmd') ? /^[\w:\\.-]+$/.test(p) ? p : `& '${p.replace(/['\u2018\u2019\u201A\u201B]/g, '$&$&')}'` : /^[\w@%+=:,./-]+$/.test(p) ? p : `'${p.replaceAll("'", `'"'"'`)}'`
/** What opens T3 Code's own help in a terminal. The app has a `t3` that needs no Node; on the PATH of WSL it is not on that of this computer. */
export const command = async (from = bridge) => {
  try { const s = await from?.cliCommand?.getState(); if (s?.launcherPath) return s.onPath && s.wslDistro === undefined ? 't3 triage' : `${quoted(s.launcherPath)} triage` } catch (e) { console.warn('cli', e) }
  return 'npx t3 triage'
}
/** Copies what `e` says. Where that is refused, its words are selected and `no` is told the keys. */
export const copy = async (e, yes, no) => {
  try { await navigator.clipboard.writeText(e.textContent) } catch {
    getSelection().selectAllChildren(e); let did = false; try { did = document.execCommand('copy') } catch { }
    if (!did) return no(/Mac|iPhone|iPad/.test(navigator.platform) ? 'Press ⌘C to copy' : 'Press Ctrl+C to copy')
  }
  yes()
}
// Addresses can name private machines, and what stands behind ? and # can open one.
const bare = t => t.replace(/\b[a-z][\w+.-]*:\/\/[^\s/?#'"()]+/gi, '').replace(/[?#][^\s'"()]*=[^\s'"()]*?((?::\d+){1,2})?(?=[\s'"()]|$)/g, '$1')
const told = e => { if (!(e instanceof Error)) return String(e); const head = e.message ? `${e.name}: ${e.message}` : e.name, stack = e.stack ?? ''; return stack.startsWith(head) ? stack : `${head}\n${stack}`.trim() }
const report = e => {
  const parts = [], seen = new Set(); for (let at = e; at != null && !seen.has(at) && parts.length < 4; at = at instanceof Error ? at.cause : null) { seen.add(at); parts.push((parts.length ? 'Caused by: ' : '') + told(at)) }
  const all = bare(parts.join('\n') || '(no error message)'); let where = navigator.platform; try { where = bridge?.getClientPlatform?.() ?? where } catch { }
  return [all.length > 6000 ? all.slice(0, 6000) + '\n[truncated]' : all, '', `Version: ${document.querySelector('meta[name=version]')?.content}`, `Surface: ${bridge ? 'desktop' : 'web'}`, `Platform: ${where}`, `User agent: ${navigator.userAgent}`, `Time: ${new Date().toISOString()}`].join('\n')
}
const svg = d => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const COPY = svg('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'), DONE = svg('<path d="M20 6 9 17l-5-5"/>')
const el = (tag, more, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e }
const LOOK = `#boot-shell:has(>#boot-error){height:100%;overflow:hidden auto}
#boot-error{--fg:#262626;--bg:var(--boot-paper,#fff);--line:color-mix(in srgb,currentColor 12%,transparent);display:flex;flex-direction:column;align-items:flex-start;align-self:flex-start;width:min(400px,calc(100% - 48px));padding:clamp(24px,22vh,220px) 0 24px;color:var(--fg);font-size:13px;line-height:20px}
html.dark #boot-error{--fg:#f5f5f5}
#boot-error h1{margin:0;font-size:15px;font-weight:600;line-height:22px}#boot-error p{margin:4px 0 0;opacity:.7;overflow-wrap:anywhere;text-wrap:pretty}
#boot-error :is(code,pre){font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:12px;overflow-wrap:anywhere;user-select:text}
#boot-error button{height:32px;padding:0 14px;border:1px solid var(--line);border-radius:6px;background:transparent;color:inherit;font:inherit;font-weight:500;cursor:pointer}
#boot-error :is(button,summary,pre):focus-visible{outline:2px solid var(--fg);outline-offset:2px}
#boot-error-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}#boot-error #boot-error-reload{border-color:var(--fg);background:var(--fg);color:var(--bg)}#boot-error-reload:hover{opacity:.9}
#boot-error details{width:100%;margin-top:32px}#boot-error summary{display:inline-flex;align-items:center;gap:8px;border-radius:4px;list-style:none;opacity:.7;cursor:pointer}#boot-error summary::-webkit-details-marker{display:none}
#boot-error summary::before{content:"";width:5px;height:5px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(-45deg)}#boot-error details[open] summary::before{transform:rotate(45deg)}#boot-error :is(summary:hover,details[open] summary){opacity:1}
#boot-error details>:not(summary){display:grid;gap:8px;margin-top:20px}#boot-error details p{margin:0;font-size:12px;line-height:18px}
#boot-error-command{display:flex;align-items:center;gap:8px;padding:4px 4px 4px 10px;border:1px solid var(--line);border-radius:6px}#boot-error-command code{flex:1;min-width:0;opacity:.8}
#boot-error .boot-error-icon{display:grid;flex:none;place-items:center;min-width:24px;height:24px;padding:0 4px;border:0;border-radius:4px;font-size:12px;font-weight:400;opacity:.7}#boot-error .boot-error-icon:hover{opacity:1;background:color-mix(in srgb,currentColor 8%,transparent)}
#boot-error-details{max-height:200px;margin:0;padding:10px 12px;overflow:auto;border:1px solid var(--line);border-radius:6px;white-space:pre-wrap;opacity:.8}#boot-error #boot-error-details{font-size:11px;line-height:16px}
#boot-error-report button{height:28px;padding:0 10px}#boot-error-report{display:flex}.boot-error-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`
let shown = false
/** Shows it in place of the drop. */
export const show = error => {
  console.error('Blood Code failed to start.', error); if (shown) return; shown = true
  // The picture of the last page lies over the drop, or is still to come.
  window.__bloodGhostShow = undefined; document.getElementById('blood-boot-ghost')?.remove()
  const old = document.getElementById('boot-shell'), shell = old ?? el('div', { id: 'boot-shell', style: 'position:fixed;inset:0;z-index:44;display:grid;place-items:center;background:var(--boot-paper,#101010)' }); if (!old) document.body.append(shell); shell.removeAttribute('aria-hidden')
  const live = el('span', { className: 'boot-error-sr', ariaLive: 'polite' }); let soon
  const say = t => { clearTimeout(soon); live.textContent = ''; soon = setTimeout(() => { live.textContent = t }, 100) }, blocked = () => say('Copy was blocked. The text is selected so you can copy it manually.')
  let again = false; try { const now = Date.now(); again = now - Number(sessionStorage.getItem(AGAIN)) < 3e5; sessionStorage.setItem(AGAIN, now) } catch { }
  const offline = !bridge && navigator.onLine === false
  const line = el('code', { textContent: 'npx t3 triage' }), name = t => { take.title = t; take.ariaLabel = t }, take = el('button', { className: 'boot-error-icon', type: 'button', innerHTML: COPY, onclick: () => copy(line, () => { take.innerHTML = DONE; name('Copied'); say('Copied to clipboard.') }, keys => { take.textContent = keys; name(keys); blocked() }) })
  name('Copy command'); command().then(c => { line.textContent = c })
  const pre = el('pre', { id: 'boot-error-details', tabIndex: 0, textContent: report(error) }), all = el('button', { type: 'button', textContent: 'Copy error details', onclick: () => copy(pre, () => { all.textContent = 'Copied'; say('Copied to clipboard.') }, keys => { all.textContent = keys; blocked() }) })
  let own = false; try { own = bridge?.isCustomFrontend?.() === true } catch { }
  shell.replaceChildren(el('style', { textContent: LOOK }), el('div', { id: 'boot-error' },
    el('div', { role: 'alert' }, el('h1', { textContent: 'Blood Code failed to start' }), el('p', { textContent: offline ? 'This browser appears to be offline. Check the connection, then reload.' : 'We are not sure why. Try a reload first.' })),
    el('div', { id: 'boot-error-actions' }, el('button', { id: 'boot-error-reload', type: 'button', textContent: 'Reload', onclick: () => location.reload() }), ...(own ? [el('button', { type: 'button', textContent: 'Use bundled frontend', onclick: () => bridge.restoreBundledFrontend?.() })] : [])),
    el('details', { open: again }, el('summary', { textContent: 'More options if it keeps failing' }),
      el('div', {}, el('p', { textContent: 'Run this on the computer that runs T3 Code. Your agent can check the local logs and help you file a bug report.' }), el('div', { id: 'boot-error-command' }, line, take)),
      el('div', {}, pre, el('p', { textContent: 'Details may include local file paths and names. Check before sharing.' }), el('div', { id: 'boot-error-report' }, all))), live))
}
