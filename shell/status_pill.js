// The status above the message box: how tall it is, and a press beside it. What it says and does is in src/pill.blood.
import { beyond, under } from './main.js'
const app = window.bloodCode
let seen = null, high = 0, due = 0
const tall = n => { if (n === high) return; high = n; under('--pill-high', n) }
// It lies outside the box whose height the conversation leaves free, so its own is added to that.
const sizes = new ResizeObserver(() => tall(seen?.isConnected ? seen.offsetHeight : 0))
const look = () => { due = 0; const p = app.region('comp-pill')?.querySelector(':scope > [data-pill]') ?? null; if (p === seen) return; if (seen) sizes.unobserve(seen); seen = p; if (p) sizes.observe(p); else tall(0) }
new MutationObserver(l => { if (beyond(l)) due ||= requestAnimationFrame(look) }).observe(document.body, { childList: true, subtree: true })
document.addEventListener('pointerdown', e => { if (document.querySelector('[data-pill][data-open=true]') && !e.target.closest?.('[data-pill],[data-r=layer]')) app.event('talk-note-pill-away', '', '') }, true)
