// A thread in a window of its own: this page is then a frame in that window, and `main` is what the page that opened it does for it. It comes before everything else.
// The app speaks to the page that made the window only, so that page lends what a single thread needs of it. The rest stays unknown here: updates, the menu, links from outside, the browser.
const params = new URLSearchParams(location.search), id = params.get('pop'), key = params.get('popKey') || id, up = id && parent !== window ? parent.bloodMain : undefined
export const popped = up ? id : '', popKey = up ? key : '', main = up?.for(key)
const LENT = 'getHostEnvironmentId getLocalEnvironmentBootstraps getConnectionCatalog setConnectionCatalog getClientSettings setClientSettings getSystemLocale getPreferredSystemLanguages getPathForFile getWindowZoomFactor openExternal pickFolder startFileDrag openSystemSettings checkSystemPermission probeRemoteEditors onQuitShortcut getPrimaryPasteEnabled revealWindow isCustomFrontend appleSpeech'.split(' ')
if (up) {
  const b = up.bridge, own = {}; for (const k of LENT) if (b[k] !== undefined) own[k] = typeof b[k] === 'function' ? (...a) => b[k](...a) : b[k]
  if (b.pasteAsText) own.pasteAsText = () => b.pasteAsText(main.name)
  // The window's own buttons lie over the page, but not in full screen.
  const mac = /mac/i.test(navigator.platform), full = is => { document.body.toggleAttribute('data-popout-window-buttons', mac && !is); document.documentElement.toggleAttribute('data-window-fullscreen', is) }
  own.getWindowFullscreenState = () => false; full(false)
  if (b.onWindowFullscreenStateChange) { const off = b.onWindowFullscreenStateChange(is => { if (typeof is === 'boolean') full(is) }, main.name); addEventListener('pagehide', () => off?.()) }
  window.desktopBridge = own
  // The app keeps the middle button from pasting in its main window only, for a reader who turned that off on Linux.
  if (b.getPrimaryPasteEnabled?.() === false) addEventListener('mouseup', e => { if (e.button === 1) e.preventDefault() }, true)
}
