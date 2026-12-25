// Copies a pairing link or its code and tells Blood how it went. src/share.blood decides what.
import { extra } from './main.js'; import { thumb } from './link.js'
const app = window.bloodCode, able = () => window.isSecureContext && navigator.clipboard?.writeText != null
Object.assign(extra, {
  'share-start': () => app.event('share-can', able() ? '1' : ''),
  // This device's own key, by which a machine tells it from others. A browser without secure storage has none.
  'caller-key': async () => { let key = ''; try { key = await thumb() } catch {} app.event('caller-key', key) },
  'share-copy': async v => {
    const [id, text] = JSON.parse(v)
    try { await navigator.clipboard.writeText(text) } catch { return app.event('share-uncopied', id, text) }
    app.event('share-copied', id, text); setTimeout(() => app.event('share-rest', id, text), 2000)
  },
})
