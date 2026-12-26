// Pull requests and issues. Most parts here are only the class of one control: work.blood puts them on buttons, chips and menus.
const at = (d, sel, t) => [...d.querySelectorAll(sel)].find((e) => (e.getAttribute('aria-label') ?? e.textContent).trim().startsWith(t))
const look = (name, from, sel, t = '') => ({ name: 'work_c_' + name, from: 'work-' + from + '.html', inner: true, find: (d) => at(d, sel, t), edit: (e) => { const c = e.getAttribute('class'); e.textContent = c } })
// parts.ts reads the names of the captures from here.
const from = ['work-list.html', 'work-thread-more.html', 'work-list-hover.html', 'work-list-checks.html', 'work-list-f-author.html', 'work-list-f-labels.html', 'work-list-views.html', 'work-list-views-save.html', 'work-list-sort.html', 'work-list-nomatch.html', 'work-pr.html', 'work-pr-code.html', 'work-pr-comment.html', 'work-thread.html', 'work-pr-review.html', 'work-pr-reviewers.html', 'work-pr-merged.html', 'work-pr-title.html', 'work-pr130-checks.html', 'work-pr-react.html', 'work-i-one.html', 'work-i-title.html']
const B = 'button', P = '[data-workspace-area=panel] '
export const parts = [
  look('outline', 'list', B, 'Sort'), look('outline_icon', 'list', B, 'Refresh pull requests'), look('outline_sm', 'pr', B, 'Check out'), look('outline_bad', 'list-hover', B, 'Close #'),
  look('header', 'list', 'header'), look('card', 'thread', '[data-slot=empty-media] > div:last-child'), look('outline_small', 'list-nomatch', B, 'Clear search'),
  look('main', 'pr', P + B, 'Merge'), look('ghost_sm', 'pr', B, 'Linked from'), look('ghost_icon', 'pr', B, 'Request a review'), look('icon_xs', 'pr', B, 'More pull request actions'), look('ghost_xs', 'pr', B, 'Filter comments'), look('ghost_text', 'pr', P + 'article ' + B, 'Resolve'),
  look('who', 'pr', P + 'article a', 'Open mina'), look('label', 'pr', P + '[data-slot=badge]', 'bug'), look('label_row', 'list', '[data-pull-request-key] [data-slot=badge]', 'bug'), look('good', 'pr', '[data-slot=badge]', 'Approved'),
  look('toggle', 'pr', '[data-slot=toggle]', 'Timeline'), look('toggles', 'pr', '[data-slot=toggle-group]', 'Summary'), look('toggles_mode', 'pr-comment', '[data-slot=toggle-group]', 'Composer mode'), look('toggles_diff', 'pr-code', '[data-slot=toggle-group]', 'Diff layout'),
  look('sub', 'list-f-author', '[data-slot=menu-sub-trigger]', 'State'), look('radio', 'list-f-author', '[data-slot=menu-radio-item]', 'Anyone'), look('radio_wide', 'list-sort', '[data-slot=menu-radio-item]'), look('check', 'list-f-labels', '[data-slot=menu-checkbox-item]'), look('item', 'list-views', '[data-slot=menu-item]'),
  look('copy', 'pr', B, 'Copy checkout command'), look('copy_branch', 'pr', B, 'Copy pull request branch'), look('fab', 'pr', B, 'Comment on pull request'),
  look('pop', 'pr-comment', '[data-slot=popover-popup]'), look('pop_view', 'list-checks', '[data-slot=popover-viewport]'), look('area', 'pr-comment', '[data-slot=textarea-control]'),
  look('field', 'list', '[data-slot=input-group]'), look('field_lead', 'list', '[data-slot=input-group-addon]'), look('box', 'pr-code', '[data-slot=checkbox]'), look('scope', 'pr-code', B, 'Diff scope'), look('line', 'list-views-save', '[data-slot=input-control]'),
  look('dialog', 'list-views-save', '[data-slot=dialog-popup]'), look('dialog_ok', 'list-views-save', '[data-slot=dialog-footer] ' + B, 'Save'), look('dialog_x', 'list-views-save', '[data-slot=dialog-popup] ' + B, 'Close'), look('outline_free', 'list-views-save', '[data-slot=dialog-footer] ' + B, 'Cancel'),
  look('panel_button', 'pr', '[aria-label="Toggle right panel"]'), look('badge', 'pr-merged', P + '[data-slot=badge]', 'Merged'), look('line_sm', 'pr-title', P + '[data-slot=input-control]'),
  look('verdict', 'pr-review', '[data-slot=select-trigger]'), look('mic', 'pr-comment', '[data-slot=popover-popup] ' + B, 'Start voice'), look('option', 'pr-reviewers', '[data-slot=combobox-item]'),
  look('ghost_toggle', 'pr-code', '[data-slot=toggle]', 'Show file tree'), look('ghost_code', 'pr-code', B, 'Expand all files'), look('fold', 'pr-code', '[slot=header-prefix] ' + B), look('box_on', 'pr-code', '[data-slot=checkbox-indicator]'),
  look('compact', 'pr-code', '[slot^=annotation] ' + B, 'Fix in'), look('note_resolve', 'pr-code', '[slot^=annotation] ' + B, 'Resolve'), look('note_reply', 'pr-code', '[slot^=annotation] ' + B, 'Reply'),
  look('pop_react', 'pr-react', '[data-slot=popover-popup]:has([aria-label="thumbs down"])'), look('pop_react_view', 'pr-react', '[data-slot=popover-viewport]:has([aria-label="thumbs down"])'), look('pop_list', 'pr130-checks', '[data-slot=popover-popup].w-80'),
  look('i_shell', 'i-one', '[data-slot=composer-shell]'), look('i_host', 'i-one', P + '[data-slot=composer-host]'), look('i_go', 'i-one', P + '[data-slot=composer-shell] button[type=submit]'),
  look('i_save', 'i-title', P + B, 'Save'),
  look('b_row', 'thread', B, 'Pull request #128'), look('b_checks', 'thread', B, 'Open checks'), look('b_merge', 'thread', '[data-thread-details-unit] ' + B, 'Merge'), look('b_more', 'thread-more', '[data-thread-details-unit] ' + B, 'Show 1 more'),
]
