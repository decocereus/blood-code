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
export const hash = () => {
  if (!paths) return location.hash
  const p = location.pathname, under = history.state?.under ?? ''
  if (PAGE.test(p)) return '#' + under + '?' + p.slice(1).replace(/\/$/, '') + location.search + location.hash
  return p === '/' || /^\/(new|draft)(\/|$)/.test(p) ? '' : '#' + p
}
// The address for `#…` as above, and what the history has to remember with it.
export const write = to => {
  if (!paths) return history.replaceState(null, '', to || location.pathname + location.search)
  const cut = to.indexOf('?'), under = (cut < 0 ? to : to.slice(0, cut)).slice(1), page = cut < 0 ? '' : to.slice(cut + 1)
  history.replaceState(page ? { under } : null, '', page ? '/' + (page.startsWith('settings/') && !page.includes('?') ? page.replace('&', '?') : page) : /^\/[^/]+\/./.test(under) ? under : '/')
}
