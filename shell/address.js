// How the address says what is open. In the desktop app it is `#/<machine>/<thread>?<page>`. A page that a T3 server serves itself has T3 Code's own
// addresses, `/<machine>/<thread>` and `/settings/general`; everything here still speaks the first form, and this file translates.
let paths = false
// T3 Code's desktop app brings the answer of a ChatGPT sign-in back after the #. It leaves the address before anything reads that.
const CAME = '#codex-auth='
export const came = location.hash.startsWith(CAME) ? location.hash.slice(CAME.length) : ''
if (came) { let back = ''; try { back = JSON.parse(decodeURIComponent(came)).returnHash } catch { } history.replaceState(history.state, '', location.pathname + location.search + (/^#agents:[\w-]+$/.test(back) ? back : '')) }
// A chat in a frame, beside this one or in a window of its own, is told its thread after the #: the path there is that of the page around it.
const framed = parent !== window && /[?&](one|pop)=/.test(location.search)
export const usePaths = () => { paths = !framed }
const PAGE = /^\/(settings|usage|pull-requests|issues|workflows|agents)(?=\/|$)/
// Addresses of T3 Code that are no thread, though some have two parts as one has. What none of these knows is for Blood to say.
const OWN = /^\/(welcome|projects|draft|new)(?=\/|$)/, THREAD = /^\/(?:threads\/|linked\/[^/]+\/)?[^/]+\/[^/]+\/?$/
// The desktop app of T3 Code keeps its own addresses after the #.
if (!framed && /^#\/(settings|usage|pull-requests|issues|workflows|welcome|projects|draft|new)(?=[/?]|$)/.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search + '#?' + location.hash.slice(2))
export const hash = () => {
  if (!paths) return location.hash
  const p = location.pathname, under = history.state?.under ?? ''
  if (p === '/' || p === '/index.html') return ''
  return THREAD.test(p) && !PAGE.test(p) && !OWN.test(p) ? '#' + p : '#' + under + '?' + p.slice(1).replace(/\/$/, '') + location.search + location.hash
}
// The page that the address asks for when it is opened. Words for a thread, and a link for a new one, leave the address: a reload does not bring them again.
export const arrived = () => {
  const p = location.pathname
  if (!framed && /\/new\/?$/.test(p) && !paths) { const to = 'new' + location.search; history.replaceState(null, '', p.replace(/new\/?$/, '') + location.hash); return to }
  const at = hash(), cut = at.indexOf('?'), ask = paths ? location.search : cut < 0 ? '' : at.slice(cut), thread = (cut < 0 || !paths ? at.split('?')[0] : '').split('/').slice(1)
  if (thread.length > 1 && /^\?(.*&)?prompt=/.test(ask)) { const to = 'threads/' + thread.slice(-2).join('/') + ask; history.replaceState(history.state, '', paths ? p : location.pathname + location.search + at.slice(0, cut)); return to }
  return cut < 0 ? '' : at.slice(cut + 1)
}
// The address for `#…` as above, and what the history has to remember with it.
export const write = to => {
  if (!paths) return history.replaceState(null, '', to || location.pathname + location.search)
  const cut = to.indexOf('?'), under = (cut < 0 ? to : to.slice(0, cut)).slice(1), page = cut < 0 ? '' : to.slice(cut + 1)
  history.replaceState(page ? { under } : null, '', page ? '/' + (page.startsWith('settings/') && !page.includes('?') ? page.replace('&', '?') : page) : /^\/[^/]+\/./.test(under) ? under : '/')
}
