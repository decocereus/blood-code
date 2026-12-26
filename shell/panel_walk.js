import { extra } from './main.js'
// The up and down arrow keys and Tab move through the menu in front; Enter presses the row they are on.
extra['layer-walk'] = k => requestAnimationFrame(() => {
  const menu = [...document.querySelectorAll('[data-r=layer] :is([role=menu],[role=listbox])')].at(-1); if (!menu) return
  const rows = [...menu.querySelectorAll('[role^=menuitem],[role=option]')].filter(e => !e.hasAttribute('data-disabled') && e.getAttribute('aria-disabled') !== 'true'), at = rows.findIndex(e => e.hasAttribute('data-highlighted'))
  if (k === 'Enter') return rows[at]?.click()
  const next = { ArrowDown: at + 1, ArrowUp: at < 0 ? -1 : at - 1, Tab: at + 1, first: 0 }[k]; if (next === undefined || !rows.length) return
  const row = rows[(next + rows.length) % rows.length]; rows[at]?.removeAttribute('data-highlighted'); row.setAttribute('data-highlighted', ''); row.scrollIntoView({ block: 'nearest' })
})
// The mouse lights the row it is on, in the panel's menus.
document.addEventListener('mouseover', e => {
  const row = e.target.closest?.('[data-r=layer] [role=menu] [role^=menuitem][data-act^=panel-]'), menu = row?.closest('[role=menu]'); if (!row || row.hasAttribute('data-disabled')) return
  for (const o of menu.querySelectorAll('[data-highlighted]')) if (o !== row) o.removeAttribute('data-highlighted'); row.setAttribute('data-highlighted', '')
})
