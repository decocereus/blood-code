// The end of the branch list asks for more. The rest is in src/ref_pick.blood.
const app = window.bloodCode
document.addEventListener('scroll', e => { const l = e.target; if (l.dataset?.refMore === 'yes' && l.scrollHeight - l.scrollTop - l.clientHeight < l.clientHeight / 2) app.event('ref-more') }, true)
