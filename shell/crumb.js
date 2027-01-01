// Whether the thread's origin and its own name both fit in the line above the conversation. What is drawn then is in src/crumb_up.blood.
const app = window.bloodCode
let list = null, told = false, due = 0
// The same whether it is folded or not: the width each name would have, without the dots.
const measure = () => {
  due = 0; const now = app.region('crumb'); if (now !== list) { if (list) sizes.unobserve(list); list = now; if (list) { sizes.observe(list); texts.observe(list, { childList: true, subtree: true, characterData: true }) } }
  const up = list?.querySelector('[data-act=talk-up]'); if (!up) { if (told) { told = false; app.event('talk-up-tight', '', '') } return }
  const gap = parseFloat(getComputedStyle(list).columnGap) || 0
  let wide = gap * (list.children.length - 1)
  for (const item of list.children) { const name = item.querySelector('[data-slot="workspace-breadcrumb-text"]'), dots = item.querySelector('[data-parent-breadcrumb-ellipsis]'); wide += (item.firstElementChild?.getBoundingClientRect().width ?? 0) + (name && getComputedStyle(name).maxWidth === 'none' ? name.scrollWidth - name.clientWidth : 0) - (dots?.getBoundingClientRect().width ?? 0) }
  const on = wide > list.clientWidth; if (on !== told) { told = on; app.event('talk-up-tight', '', on ? '1' : '') }
}
const soon = () => { due ||= requestAnimationFrame(measure) }
const sizes = new ResizeObserver(soon), texts = new MutationObserver(soon)
// The line is made anew with the page around it.
new MutationObserver(() => { if (!list?.isConnected) soon() }).observe(document.getElementById('root'), { childList: true, subtree: true })
document.fonts.addEventListener('loadingdone', soon); soon()
