// The message box: T3 Code's own editor (Tiptap on ProseMirror) without React. Follows ComposerPromptEditorTiptap.tsx of T3 Code (MIT, see shell/T3-LICENSE).
// What a chip looks like, which skills and models there are and what a key does is asked of the page; the text itself stays Markdown.
import { Editor, Extension, InputRule, Node, wrappingInputRule } from "@tiptap/core"
import { Paragraph } from "@tiptap/extension-paragraph"
import StarterKit from "@tiptap/starter-kit"
import { newlineInCode, splitBlockKeepMarks } from "@tiptap/pm/commands"
import { closeHistory, isHistoryTransaction, redoDepth } from "@tiptap/pm/history"
import { AllSelection, EditorState, NodeSelection, Plugin, PluginKey, TextSelection } from "@tiptap/pm/state"
import { Decoration, DecorationSet } from "@tiptap/pm/view"
import { Fragment, Slice } from "@tiptap/pm/model"
import { caretLineDirection, ComposerTextDirectionExtension } from "@t3tools/client-runtime/composer-editor/text-direction"
import { collapseShownMarkdownSource, ComposerMarkdownSourceExtension } from "@t3tools/client-runtime/composer-editor/markdown-source"
import { inlineMarkdownUnitMarks, MARKDOWN_SOURCE_MARK } from "@t3tools/client-runtime/composer-editor/rich-text"
import { collectComposerPromptInlineTokens, selectionTouchesMentionBoundary } from "@t3tools/client-runtime/composer-editor/mentions"
import {
  buildDocJson, buildTiptapContent, ComposerBlockExtensions, ComposerBoldExtension, ComposerCodeBlockExtension, ComposerCodeExtension, ComposerItalicExtension, ComposerListExtensions, ComposerStrikeExtension,
  ComposerTaskItemExtension, ComposerTaskListExtension, convertBulletItemToTask, flatToMarkdown, flatToPm, markdownToFlat, pmToFlat, serializedMarkdownOffset, serializeEditorDoc, serializeSelection,
  skillChipReplacements, splitOrLiftListItem, stepCaretAcrossStyledEdge, surroundSelectionWithMark,
} from "@t3tools/client-runtime/composer-editor/rich-text-doc"
import { convertCodeFenceOnEnter, exitCodeBlockOnClosingFence, exitCodeBlockOnTrailingBlankLines, indentCodeBlock, indentedNewlineInCodeBlock, selectionInOneCodeBlock } from "@t3tools/client-runtime/composer-editor/code-block"
import { COMPOSER_UNDO_GROUP_DELAY, groupUndoByChangeKind, markAsClipboardEdit, markAsCompositionReplace } from "@t3tools/client-runtime/composer-editor/undo-grouping"
import { restoreComposerDraftEditorState, saveComposerDraftEditorState } from "@t3tools/client-runtime/composer-editor/draft-history"
import { listToPaste, pasteList } from "@t3tools/client-runtime/composer-editor/list-paste"
import { readDraftSelection, saveDraftSelection } from "@t3tools/client-runtime/composer-editor/selection"
import { listContinuationForEnter, listIndentForTab, listOutdentForTab } from "@t3tools/client-runtime/composer-editor/list-continuation"
import { installMarkdownMathRanges } from "@t3tools/client-runtime/composer-editor/markdown-math"
import { restorePastedMarkdownLinks } from "@t3tools/shared/markdownClipboard"
import { collectComposerContextReferences, formatComposerContextReference, replaceComposerContextReferences } from "@t3tools/shared/composerContextReferences"

type Any = any
const MIME = "web application/x-t3-context-fragment+json"
installMarkdownMathRanges(t => t.includes("$") ? [...t.matchAll(/(?<![\\$])(\$+)(?!\$)[^\n]*?[^$\n]\1(?!\$)/g)].filter(m => m[1].length > 1 || !/^\$\s|\s\$$/.test(m[0])).map(m => ({ start: m.index!, end: m.index! + m[0].length })) : [])
const mac = /mac|iphone|ipad|ipod/i.test(navigator.platform)

// Chips and code blocks

const fragment = (html: string) => { const t = document.createElement("template"); t.innerHTML = html; return t.content.firstElementChild as HTMLElement | null }
const rawOf = (n: Any) => n.type.name === "composer-skill" ? `$${n.attrs.skillName}` : n.attrs.source
const chipNode = (name: string, attrs: string[], on: Any) => Node.create({
  name: `composer-${name}`, group: "inline", inline: true, atom: true, selectable: true,
  addAttributes: () => Object.fromEntries(attrs.map(a => [a, { default: a === "skillDescription" || a === "citation" ? null : "" }])),
  parseHTML: () => name === "secret" ? [] : [{ tag: `span[data-composer-${name}]` }],
  renderHTML: ({ node, HTMLAttributes }: Any) => name === "secret" ? ["span", {}, node.attrs.source] : ["span", { [`data-composer-${name}`]: "", ...HTMLAttributes }],
  addNodeView() {
    return ({ node }: Any) => {
      const raw = rawOf(node), dom = document.createElement("span"), wear = (html: string) => { const e = html && fragment(html); if (e) { dom.replaceChildren(...e.childNodes); dom.className = `${e.className} ${dom.classList.contains("ProseMirror-selectednode") ? "ProseMirror-selectednode" : ""}`.trim() } }
      dom.className = `react-renderer node-composer-${name}`; dom.contentEditable = "false"; dom.dataset.raw = raw; dom.textContent = raw
      const view = { raw, wear }; on.chips.add(view); const html = on.html(raw); if (html) wear(html); on.fresh()
      return {
        dom, update: (n: Any) => n.type === node.type && rawOf(n) === raw, ignoreMutation: () => true, destroy: () => on.chips.delete(view),
        selectNode: () => dom.classList.add("ProseMirror-selectednode"), deselectNode: () => dom.classList.remove("ProseMirror-selectednode"),
        stopEvent: (e: Event) => !!(e.target as Element).closest?.("button,input") && !/^d(rag|rop)/.test(e.type),
      }
    }
  },
})

const codeBlockView = (on: Any) => ({ node, getPos }: Any) => {
  const dom = document.createElement("div"), head = document.createElement("div"), body = document.createElement("div"), pre = document.createElement("pre"), code = document.createElement("code")
  dom.dir = "ltr"; dom.className = "chat-markdown-codeblock my-[0.65rem] text-start overflow-hidden rounded-lg border border-border/70 bg-secondary leading-snug dark:border-transparent dark:bg-input/32"; dom.dataset.wrap = "true"
  head.contentEditable = "false"; head.className = "chat-markdown-codeblock-header flex items-center justify-between gap-2 pt-1.5 pr-1.5 pb-0 pl-3 select-none"
  body.className = "chat-markdown-shiki"; pre.className = "max-w-full overflow-x-auto px-3 pt-1 pb-2"; code.className = "block min-h-[1lh] font-mono whitespace-pre-wrap text-inherit [overflow-wrap:anywhere]"
  pre.append(code); body.append(pre); dom.append(head, body)
  let language: string
  const view = { get raw() { return `lang:${language}` }, wear: (html: string) => { head.innerHTML = html } }
  const show = (n: Any) => { const next = languageOf(n.attrs.language ?? ""); if (next === language) return; language = next; dom.dataset.language = next || "text"; const html = on.html(view.raw); if (html) view.wear(html) }
  show(node); on.chips.add(view); head.addEventListener("pointerdown", () => on.block(getPos), true); head.addEventListener("keydown", () => on.block(getPos), true)
  return { dom, contentDOM: code, update: (n: Any) => { if (n.type !== node.type) return false; show(n); return true }, destroy: () => on.chips.delete(view), stopEvent: (e: Event) => head.contains(e.target as Element), ignoreMutation: (m: Any) => m.type !== "selection" && !code.contains(m.target) }
}
const languageOf = (info: string) => info.trim().split(/\s+/, 1)[0] ?? ""
// Plain text clears the language unless words behind it would be read as one.
const withLanguage = (info: string, language: string) => { const lead = /^\s*/.exec(info)![0], rest = info.slice(lead.length + languageOf(info).length); return language ? `${lead}${language}${rest}` : rest.trim() ? `${lead}text${rest}` : "" }

// Colours of code: asked of the page once per text, kept while typing goes on.
const paintKey = new PluginKey<DecorationSet>("composerCodeBlockHighlight")
const codePaint = (on: Any) => Extension.create({
  name: "composerCodeBlockHighlight",
  addProseMirrorPlugins() {
    const known = new Map<string, Any[]>(), blocks = (doc: Any) => { const all: Any[] = []; doc.forEach((node: Any, pos: number) => { if (node.type.name === "codeBlock" && node.textContent.length <= 20000) all.push({ node, pos, sign: `${languageOf(node.attrs.language ?? "")}\n${node.textContent}` }) }); return all }
    const color = (from: number, to: number, style: string) => Decoration.inline(from, to, { style }, { style })
    const build = (doc: Any, was: DecorationSet) => {
      const out: Decoration[] = []
      for (const { node, pos, sign } of blocks(doc)) {
        const start = pos + 1, end = start + node.content.size, spans = known.get(sign)
        if (spans) for (const s of spans) out.push(color(start + s.from, start + s.to, s.style))
        else for (const d of was.find(start, end) as Any[]) { const from = Math.max(d.from, start), to = Math.min(d.to, end); if (from < to) out.push(color(from, to, d.spec.style)) }
      }
      return DecorationSet.create(doc, out)
    }
    return [new Plugin({
      key: paintKey, props: { decorations: s => paintKey.getState(s) },
      state: { init: (_, s) => build(s.doc, DecorationSet.empty), apply: (tr, was, _, s) => { const now = was.map(tr.mapping, tr.doc); return tr.docChanged || tr.getMeta(paintKey) ? build(s.doc, now) : now } },
      view(view) {
        let seen: Any, timer: Any, gone = false
        const scan = (late: boolean) => {
          if (view.state.doc === seen) return; clearTimeout(timer); seen = view.state.doc; const all = blocks(seen), live = new Set(all.map(b => b.sign)); for (const k of known.keys()) if (!live.has(k)) known.delete(k)
          for (const { node, sign } of all) {
            if (known.has(sign)) continue; if (late && node.textContent.length > 2000) { timer = setTimeout(() => { seen = null; scan(false) }, 300); continue }
            on.ink(languageOf(node.attrs.language ?? ""), node.textContent, (html: string) => {
              if (gone || known.has(sign)) return; const t = document.createElement("template"), spans: Any[] = []; t.innerHTML = html; let at = 0
              const walk = (n: Any, style: string) => { if (n.nodeType === 3) { if (style && n.data.trim()) spans.push({ from: at, to: at + n.data.length, style }); at += n.data.length } else for (const c of n.childNodes) walk(c, c.getAttribute?.("style") || style) }
              walk(t.content, ""); known.set(sign, spans.filter(s => s.to <= node.content.size)); if (blocks(view.state.doc).some(b => b.sign === sign)) view.dispatch(view.state.tr.setMeta(paintKey, true))
            })
          }
        }
        setTimeout(() => gone || scan(false)); return { update: () => scan(true), destroy: () => { gone = true; clearTimeout(timer) } }
      },
    })]
  },
})

// What typing turns into

const listRule = (find: RegExp, type: "bulletList" | "orderedList") => new InputRule({
  find, handler: ({ state, range, match, chain }: Any) => {
    const marker = match.groups?.marker ?? "-", space = match.groups?.space ?? " ", carried = match.groups?.carried ?? "", $from = state.doc.resolve(range.from)
    if ($from.parent.type.name !== "paragraph" || $from.depth !== 1) return null
    const command = chain().deleteRange(range).wrapInList(type, type === "orderedList" ? { start: Number.parseInt(marker, 10) || 1 } : {}).updateAttributes("listItem", { marker, space }); (carried ? command.insertContent(carried) : command).run()
  },
})
const bulletToTask = new InputRule({
  find: /^\[([ xX])\] $/, handler: ({ state, range, match, chain }: Any) => {
    const $from = state.doc.resolve(range.from), item = $from.node(-1); if ($from.parent.type.name !== "paragraph" || item?.type.name !== "listItem" || !["-", "*", "+"].includes(item.attrs.marker ?? "")) return null
    chain().command(({ tr }: Any) => { convertBulletItemToTask(tr, range.from, range.to, (match[1] ?? " ").toLowerCase() === "x"); return true }).run()
  },
})
const taskRule = (type: Any) => { const rule = wrappingInputRule({ find: /^- \[([ xX])\] $/, type, getAttributes: m => ({ checked: m[1]?.toLowerCase() === "x" }) }); return new InputRule({ find: rule.find, handler: (p: Any) => p.state.doc.resolve(p.range.from).depth === 1 ? rule.handler(p) : null }) }
const top = (state: Any, range: Any) => { const $from = state.doc.resolve(range.from); return $from.parent.type.name === "paragraph" && $from.depth === 1 }
const quoteRule = new InputRule({ find: /^>(\s)$/, handler: ({ state, range, match, chain }: Any) => { if (!top(state, range)) return null; chain().deleteRange(range).wrapIn("blockquote", { prefix: `>${match[1] ?? " "}` }).run() } })
const headingRule = new InputRule({ find: /^(#{1,6})(\s)$/, handler: ({ state, range, match, chain }: Any) => { if (!top(state, range)) return null; chain().deleteRange(range).setNode("heading", { level: match[1]?.length ?? 1, space: match[2] ?? " " }).run() } })
const ruleRule = new InputRule({
  find: /^(---|\*\*\*|___)\s?$/, handler: ({ state, range, match, chain }: Any) => {
    const source = match[0] ?? "---"; if ((!source.startsWith("---") && !/\s$/.test(source)) || !top(state, range)) return null
    chain().deleteRange(range).setHorizontalRule().command(({ tr }: Any) => { const $pos = tr.selection.$from, index = $pos.index(0) - 1; if (index < 0) return true; const at = $pos.posAtIndex(index, 0), rule = tr.doc.nodeAt(at); if (rule?.type.name === "horizontalRule") tr.setNodeMarkup(at, undefined, { ...rule.attrs, source }); return true }).run()
  },
})
const has = ($pos: Any, name: string) => { for (let d = $pos.depth; d > 0; d--) if ($pos.node(d).type.name === name) return true; return false }

const inBlock = (view: Any) => view.state.selection.$from.parent.type.spec.code === true
// Links and words that open a menu stay as they are in code, also in code shown as its Markdown.
function inCode(view: Any): boolean {
  if (inBlock(view)) return true
  const { selection: { $from }, schema } = view.state; if (schema.marks.code?.isInSet($from.marks())) return true
  const source = schema.marks[MARKDOWN_SOURCE_MARK]; if (!source) return false
  const regions: Any[] = []; $from.parent.forEach((child: Any, offset: number) => { if (!source.isInSet(child.marks)) return; const last = regions.at(-1); if (last?.to === offset) last.to += child.nodeSize; else regions.push({ from: offset, to: offset + child.nodeSize }) })
  const caret = $from.parentOffset, region = regions.find(r => r.from <= caret && caret <= r.to); if (!region) return false
  const units: Any = inlineMarkdownUnitMarks($from.parent.textBetween(region.from, region.to, undefined, "\uFFFC")), at = caret - region.from
  return !!(units[at - 1]?.includes("code") || units[at]?.includes("code"))
}

// macOS can take ⌘A to finish marked text while the editor skips its own keys.
const imeAll = Extension.create({
  name: "composer-ime-select-all",
  addProseMirrorPlugins() {
    if (!mac) return []
    let keep = false
    const asks = (view: Any, e: KeyboardEvent) => view.editable && view.composing && !e.defaultPrevented && !e.repeat && e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && (e.key.toLowerCase() === "a" || (e.code === "KeyA" && (e.key === "Process" || (e.key.length === 1 && !/^[a-z]$/.test(e.key.toLowerCase())))))
    return [new Plugin({
      appendTransaction(trs, { selection: before }, state) {
        if (!keep) return null; if (!(before instanceof AllSelection) || trs.some(tr => tr.docChanged || tr.getMeta("pointer"))) { keep = false; return null }
        const next = state.selection; if (!(next instanceof TextSelection)) return null; keep = false; const range = TextSelection.between(before.$from, before.$to)
        return next.empty || next.from !== range.from || next.to !== range.to ? null : state.tr.setSelection(new AllSelection(state.doc))
      },
      view(view) {
        const end = new AbortController(), { signal } = end; let turn = 0, waits = false
        const cancel = ({ type }: Event) => { turn++; waits = false; if (type !== "keyup") keep = false }
        for (const type of ["keyup", "blur", "pointerdown", "mousedown", "compositionstart"]) view.dom.addEventListener(type, cancel, { signal })
        view.dom.addEventListener("keydown", (e: Any) => { cancel(e); waits = asks(view, e) }, { signal })
        view.dom.addEventListener("compositionend", () => { if (!waits) return; waits = false; const mine = turn; queueMicrotask(() => { if (mine !== turn || signal.aborted || view.isDestroyed || !view.editable || view.composing || !view.hasFocus()) return; view.dispatch(view.state.tr.setSelection(new AllSelection(view.state.doc))); keep = view.state.selection instanceof AllSelection }) }, { signal })
        return { destroy: () => end.abort() }
      },
    })]
  },
})

// Chips inside a selection draw no highlight of their own.
const pickedKey = new PluginKey<DecorationSet>("composer-chip-range-selection")
const picked = ({ doc, selection }: EditorState) => {
  if (selection.empty) return DecorationSet.empty; const all: Decoration[] = []
  doc.nodesBetween(selection.from, selection.to, (node, pos) => { if (!node.type.name.startsWith("composer-")) return true; all.push(Decoration.node(pos, pos + node.nodeSize, { class: "composer-chip-range-selected" })); return false })
  return DecorationSet.create(doc, all)
}
const chipPick = Extension.create({
  name: "composer-chip-range-selection",
  addProseMirrorPlugins: () => [new Plugin({
    key: pickedKey, state: { init: (_, s) => picked(s), apply: (tr, was, _, s) => tr.docChanged || tr.selectionSet ? picked(s) : was },
    props: { decorations: s => pickedKey.getState(s), handleDOMEvents: { compositionstart: view => { if (pickedKey.getState(view.state)?.find().length) view.dispatch(markAsCompositionReplace(view.state.tr.deleteSelection())); return false } } },
  })],
})

const undoGroups = Extension.create({ name: "composer-undo-grouping", addStorage: () => ({ previous: null }), dispatchTransaction({ transaction, next }: Any) { this.storage.previous = groupUndoByChangeKind(transaction, this.storage.previous); next(transaction) } } as Any)

const extensions = (rich: boolean, on: Any): Any[] => [
  StarterKit.configure({ blockquote: false, bulletList: false, codeBlock: false, heading: false, horizontalRule: false, listItem: false, link: false, orderedList: false, underline: false, dropcursor: false, gapcursor: false, trailingNode: false, code: false, listKeymap: false, undoRedo: { newGroupDelay: COMPOSER_UNDO_GROUP_DELAY }, italic: false, bold: false, strike: false, paragraph: false }),
  Paragraph.extend({ selectable: false }), undoGroups, ComposerTextDirectionExtension,
  chipNode("mention", ["path", "source"], on), chipNode("secret", ["name", "source"], on), chipNode("skill", ["skillName", "skillLabel", "skillDescription"], on), chipNode("model", ["instanceId", "model", "source"], on), chipNode("citation", ["citation", "source", "citeKey"], on), chipNode("context-reference", ["kind", "contextId", "label", "source"], on),
  chipPick, imeAll,
  ...(rich ? [
    ComposerMarkdownSourceExtension, ComposerItalicExtension, ComposerBoldExtension, ComposerStrikeExtension, ComposerCodeExtension,
    ComposerCodeBlockExtension.extend({ addNodeView: () => codeBlockView(on), addInputRules: () => [] } as Any), codePaint(on),
    ...ComposerBlockExtensions.map((x: Any) => { const rule = ({ blockquote: quoteRule, horizontalRule: ruleRule, heading: headingRule } as Any)[x.name]; return rule ? x.extend({ addInputRules: () => [rule] }) : x }),
    ...ComposerListExtensions.map((x: Any) => x.name === "listItem" ? x : x.extend({ addInputRules: () => x.name === "bulletList" ? [listRule(/^(?<marker>[*+])(?<space>\s)$/, "bulletList"), listRule(/^(?<marker>-)(?<space>[ \t]+)(?<carried>[^\s[])$/, "bulletList")] : [listRule(/^(?<marker>\d{1,9}[.)])(?<space>\s)$/, "orderedList")] })),
    ComposerTaskListExtension, ComposerTaskItemExtension.extend({ addInputRules() { return [taskRule((this as Any).type), bulletToTask] } } as Any),
  ] : []),
]

const PAIRS: Record<string, string> = { "(": ")", "[": "]", "{": "}", "'": "'", '"': '"', "“": "”", "`": "`", "<": ">", "«": "»", "*": "*", _: "_" }

// Pasting

const plainOf = (d: DataTransfer) => d.getData("text/plain").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n")
const partsOf = (d: DataTransfer) => { try { const direct = d.getData(MIME), html = /data-t3-context-fragment=(?:"([^"]+)"|'([^']+)')/.exec(d.getData("text/html")), raw = direct || (html && decodeURIComponent(html[1] ?? html[2])) || "", f = raw && JSON.parse(raw); return f && f.version === 1 && Array.isArray(f.records) ? f : null } catch { return null } }
const clip = (d: DataTransfer, bare = false) => {
  const plain = plainOf(d); if (bare || !plain) return { text: plain, context: null, bare }
  const text = restorePastedMarkdownLinks(plain, d.getData("text/html")), f = partsOf(d); if (!f) return { text, context: null, bare }
  const ids = new Set<string>(collectComposerContextReferences(text).map(r => r.contextId)); for (const r of f.records) if (r.kind === "preview-annotation" && ids.has(r.contextId) && r.screenshotContextId) ids.add(r.screenshotContextId)
  return { text, context: { ...f, records: f.records.filter((r: Any) => ids.has(r.contextId)) }, bare }
}
/** How words said at the end of the draft are set apart so that what is there keeps its form. */
export { richTextAppendBoundary as boundary } from "@t3tools/client-runtime/composer-editor/rich-text-doc"
// The caret stays with a thread's own draft, not with an answer.
const lasts = (k: string) => !!k && !k.endsWith("\0answer")

/** Takes an element over as the message box. `page` answers what only the page knows. */
export function mount(el: HTMLElement, page: Any) {
  const chips = new Set<Any>(), cache = new Map<string, string>(); let blockAt: Any = null, skills = new Map<string, Any>(), models = new Set<string>(), mode = "rich", key = "", quiet = false, value = "", spots: Any[] = [], typed: Any = {}, aside: Any = null
  const on = {
    chips, block: (at: Any) => { blockAt = at }, ink: page.ink, fresh: page.fresh,
    html: (raw: string) => { const had = cache.get(raw); if (had !== undefined) return had; cache.set(raw, ""); queueMicrotask(() => page.ask(raw)); return "" },
  }
  const skillFor = (name: string) => skills.get(name) ?? null, isModel = (a: string, m: string) => models.has(`${a}/${m}`), literal = () => mode === "literal", styled = () => mode === "rich"
  const options = () => ({ styling: styled(), literalText: literal(), isKnownModel: isModel }), json = (text: string): Any => buildDocJson(text, skillFor, options())
  let editor: Any

  const map = () => serializeEditorDoc(editor.state.doc), mdAt = (m: Any, pos: number) => Math.max(0, Math.min(m.value.length, flatToMarkdown(m, pmToFlat(m, pos))))
  const range = () => { const m = map(), { from, to } = editor.state.selection, a = mdAt(m, from), b = mdAt(m, to); return { start: Math.min(a, b), end: Math.max(a, b) } }
  const select = (source: string, start: number, end = start) => {
    for (let pass = 0; pass < 2; pass++) {
      const m = map(), place = (at: number) => flatToPm(m, markdownToFlat(m, serializedMarkdownOffset(source, m.value, at))), from = place(start), to = start === end ? from : place(end), now = editor.state.selection
      if (pass > 0 && now.from === from && now.to === to) return; editor.commands.setTextSelection({ from, to })
    }
  }
  const reveal = () => editor.view.dispatch(editor.state.tr.scrollIntoView())
  const silently = (f: () => void) => { const was = quiet; quiet = true; try { f() } finally { quiet = was } }
  const tell = (kind = "", data: string | null = null) => { value = map().value; el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: kind, data })) }
  const swap = (all: Any[]) => { const tr = editor.state.tr.setMeta("addToHistory", false); for (const { from, to, node } of all) tr.replaceWith(from, to, node); editor.view.dispatch(tr) }
  const keep = () => { if (lasts(key)) saveDraftSelection(key, map().value, range()) }
  const changed = ({ transaction }: Any) => {
    if (quiet) return
    if (!literal() && isHistoryTransaction(transaction)) { const old = skillChipReplacements(editor.state.doc, skillFor, isModel).filter(r => r.node.isText); if (old.length) return swap(old) }
    keep(); const now = map().value; if (now !== value) { const t = typed; typed = {}; tell(t.kind, t.data) } else el.dispatchEvent(new CustomEvent("pen-moved", { bubbles: true }))
  }
  // The whole text anew, as T3 Code writes a prompt it changed itself. One step back takes it off again.
  const write = (text: string, start = text.length, end = start) => silently(() => { if (map().value !== text) editor.commands.setContent(json(text), { emitUpdate: false }); value = map().value; select(text, start, end); keep(); if (el.ownerDocument.activeElement === el) reveal() })
  const edit = (start: number, end: number, text: string, caret = start + text.length, last = caret) => { const now = map().value; write(now.slice(0, start) + text + now.slice(end), caret, last); tell("insertReplacementText"); return true }
  const listEdit = (e: KeyboardEvent, f: Any) => { if (!styled() || e.isComposing) return false; const { start, end } = range(), x = f(map().value, start, end); return !!x && edit(x.start, x.end, x.replacement, x.cursorAfter) }

  const paste = (view: Any, given: Any, lineAt?: number) => {
    const pasted = given.text; if (!pasted) return false; const fresh = lineAt !== undefined, { from, to, $from } = view.state.selection, source = view.state.schema.marks[MARKDOWN_SOURCE_MARK]
    if (!fresh && (inBlock(view) || (source?.isInSet($from.marks()) && !given.context?.records.length && !pasted.includes("\n") && !collectComposerPromptInlineTokens(`${pasted}\n`).length))) { view.dispatch(markAsClipboardEdit(view.state.tr.insertText(pasted, from, to), "paste").scrollIntoView()); return true }
    const ids: Any = given.context?.records.length ? page.bring(given.context) : null
    let text = ids?.size ? replaceComposerContextReferences(pasted, (r: Any) => ids.has(r.contextId) ? formatComposerContextReference({ ...r, contextId: ids.get(r.contextId) }) : r.source) : pasted
    if (!given.bare && (fresh || !inCode(view)) && !literal() && !page.bare() && (text.includes("app.t3.codes/threads/") || text.includes("t3-thread://v") || text.includes(location.origin + "/")) && page.links) text = page.links(text)
    const tokens: Any[] = literal() ? [] : [...collectComposerPromptInlineTokens(`${text}\n`)], isChip = (t: Any) => !!t && (t.type === "secret" || t.type === "mention" || t.type === "context-reference" || (t.type === "skill" && skillFor(t.value)) || (t.type === "model" && isModel(t.instanceId, t.model))), last = tokens.at(-1)
    if (isChip(last) && last.end === text.length) text += " "
    if (!fresh && isChip(tokens[0]) && tokens[0].start === 0) { const m = map(), at = mdAt(m, from); if (at > 0 && !/\s/.test(m.value[at - 1])) text = ` ${text}` }
    const literalLength = literal() || fresh || !page.path() || !/(^|\s)@\S*$/.test($from.parent.textBetween(0, $from.parentOffset, undefined, "\uFFFC")) ? 0 : /^\S*/.exec(text)![0].length
    const $at = fresh ? view.state.doc.resolve(lineAt!) : $from, nested = ["listItem", "taskItem", "blockquote"].some(n => has($at, n))
    const list = !fresh && $at.parentOffset === 0 && $at.depth >= 3 && ["listItem", "taskItem"].includes($at.node(-1).type.name) ? listToPaste(buildTiptapContent(text, skillFor, { ...options(), literalLength }) as Any[], $at.node(-2), $at.node(-1)) : undefined
    const made = buildTiptapContent(text, skillFor, { ...options(), blocks: !nested, literalLength } as Any) as Any[], content: Any = made.length === 1 && made[0]?.type === "paragraph" ? made[0].content ?? [] : made; if (!content.length) return true
    editor.chain().command(({ tr }: Any) => { markAsClipboardEdit(tr, "paste"); if (fresh) { tr.insert(lineAt!, tr.doc.type.schema.nodes.paragraph.create()); tr.setSelection(TextSelection.create(tr.doc, lineAt! + 1)) } return true })
      .command(collapseShownMarkdownSource)
      .command(({ tr, commands }: Any) => {
        if (list) { pasteList(tr, list); return true }
        const nodes = content.map((c: Any) => tr.doc.type.schema.nodeFromJSON(c)); if (nodes.length < 2 || !nodes.every((n: Any) => n.isBlock)) return commands.insertContent(content)
        const open = (n: Any) => n.type.name === "paragraph" ? 1 : 0; tr.replaceSelection(new Slice(Fragment.from(nodes), open(nodes[0]), open(nodes.at(-1)))); return true
      })
      .command(({ tr }: Any) => { const s = tr.selection; if (!(s instanceof NodeSelection) || !s.node.isBlock) return true; if (!tr.doc.resolve(s.to).nodeAfter?.isTextblock) tr.insert(s.to, tr.doc.type.schema.nodes.paragraph.create()); tr.setSelection(TextSelection.create(tr.doc, s.to + 1)); return true }).run()
    reveal(); return true
  }

  const keyDown = (view: Any, e: KeyboardEvent): boolean => {
    const bare = !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey, done = () => { e.preventDefault(); return true }
    // A menu over the box has these keys; the page hears them next.
    if (!e.shiftKey && !e.isComposing && page.layer() && /^(Escape|Enter|Tab|Arrow(Up|Down))$/.test(e.key)) return true
    const back = caretLineDirection(view.state) === "rtl" ? "ArrowRight" : "ArrowLeft", bound = e.metaKey ? /^Arrow(Left|Right)$/.test(e.key) ? "lineboundary" : /^Arrow(Up|Down)$/.test(e.key) ? "documentboundary" : null : /^(Home|End)$/.test(e.key) ? "lineboundary" : null
    if (mac && bound && !e.altKey && !e.ctrlKey && !e.isComposing) {
      const s: Any = view.dom.ownerDocument.getSelection()
      if (s?.anchorNode && view.dom.contains(s.anchorNode) && s.modify) {
        e.preventDefault(); e.stopPropagation(); const backward = e.key === "Home" || e.key === "ArrowUp" || e.key === back
        for (;;) {
          const { focusNode, focusOffset } = s; s.modify(e.shiftKey ? "extend" : "move", backward ? "backward" : "forward", bound); const chip = focusNode?.childNodes[focusOffset]
          if (backward || !focusNode || s.focusNode !== focusNode || s.focusOffset !== focusOffset || !(chip instanceof HTMLElement) || chip.isContentEditable) break
          if (e.shiftKey) s.extend(focusNode, focusOffset + 1); else s.collapse(focusNode, focusOffset + 1)
        }
        if (s.anchorNode && s.focusNode) {
          const tr = view.state.tr.setSelection(TextSelection.create(view.state.doc, view.posAtDOM(s.anchorNode, s.anchorOffset), view.posAtDOM(s.focusNode, s.focusOffset)))
          if (styled() && tr.selection.empty) { const { $head } = tr.selection; tr.setStoredMarks((backward ? $head.nodeBefore : $head.nodeAfter)?.marks ?? []) }
          view.dispatch(tr.scrollIntoView())
        }
        return true
      }
    }
    if (/^Arrow/.test(e.key) && bare && !e.isComposing && view.state.selection.empty) {
      const { $from } = view.state.selection, way = e.key === "ArrowUp" || e.key === back ? -1 : 1, flat = e.key === "ArrowLeft" || e.key === "ArrowRight", rim = $from.pos === (way === -1 ? TextSelection.atStart(view.state.doc).from : TextSelection.atEnd(view.state.doc).to)
      const step = flat || rim ? stepCaretAcrossStyledEdge(view.state, way) : null; if (step) { e.stopPropagation(); view.dispatch(step); return done() }
      const beside: Any = way === -1 ? $from.nodeBefore : $from.nodeAfter; if (flat && beside?.type.name.startsWith("composer-")) { e.stopPropagation(); view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, $from.pos + way * beside.nodeSize)).scrollIntoView()); return done() }
    }
    if (e.key === "Enter" && (e.isComposing || e.keyCode === 229)) { e.stopPropagation(); return true }
    if (e.key === "Enter" && e.target instanceof HTMLInputElement) return done()
    if (e.key === "Tab" && !e.metaKey && !e.ctrlKey && selectionInOneCodeBlock(view.state)) { e.preventDefault(); e.stopPropagation(); return indentCodeBlock(view.state, e.shiftKey ? "out" : "in", tr => view.dispatch(tr)) }
    if (e.key === "Enter" && styled() && !e.metaKey && !e.ctrlKey) {
      if (selectionInOneCodeBlock(view.state)) { e.preventDefault(); e.stopPropagation(); const go = (tr: Any) => view.dispatch(tr.scrollIntoView()); return exitCodeBlockOnClosingFence(view.state, go) || exitCodeBlockOnTrailingBlankLines(view) || indentedNewlineInCodeBlock(view.state, go) || newlineInCode(view.state, go) }
      if (convertCodeFenceOnEnter(view.state, tr => view.dispatch(tr))) { e.preventDefault(); e.stopPropagation(); return true }
    }
    if (e.key === "Enter") {
      // The page sends; anything else is a new line, which goes on with a list.
      if (page.sends(e)) return true
      e.preventDefault(); e.stopPropagation(); const task = styled() && editor.isActive("taskItem"), item = task || (styled() && editor.isActive("listItem"))
      if (!task && listEdit(e, (v: string, a: number, b: number) => a === b ? listContinuationForEnter(v, a) : null)) return true
      if (item && splitOrLiftListItem(editor, collapseShownMarkdownSource)) return true
      if (styled() && has(view.state.selection.$from, "blockquote") && view.state.selection.$from.parent.content.size === 0 && editor.commands.lift("blockquote")) return true
      return editor.chain().command(collapseShownMarkdownSource).command(({ state, dispatch }: Any) => splitBlockKeepMarks(state, dispatch)).scrollIntoView().run()
        // An empty bullet under a checkbox can do neither: it leaves the list.
        || editor.chain().liftEmptyBlock().scrollIntoView().run()
    }
    if (e.key === "Tab" && !e.metaKey && !e.ctrlKey && !e.altKey && listEdit(e, e.shiftKey ? listOutdentForTab : listIndentForTab)) { e.stopPropagation(); return done() }
    return false
  }

  const make = () => {
    const attributes: Any = { class: el.className, "data-composer-rich-text": String(styled()), "data-testid": "composer-editor" }
    editor = new Editor({
      element: { mount: el } as Any, extensions: extensions(styled(), on), enablePasteRules: false, editable: !still, onUpdate: changed, onSelectionUpdate: changed,
      editorProps: {
        attributes, handleKeyDown: keyDown,
        handleDOMEvents: {
          beforeinput: (view: Any, e: Any) => { typed = { kind: e.inputType, data: e.data }; if (/^history(Undo|Redo)$/.test(e.inputType) && !view.hasFocus()) { e.preventDefault(); return true }
            // Chromium leaves the caret one character early per new line when a dictation tool puts several lines in at once, so they go in one by one. A new line alone is read as Enter and stays as it is.
            const { data } = e; if (e.inputType !== "insertText" || !data?.includes("\n") || !/\S/.test(data) || view.composing) return false
            const page = view.dom.ownerDocument; let did = false
            data.split(/\r\n?|\n/).forEach((line: string, i: number) => { if (i) did = page.execCommand("insertParagraph") || did; if (line) did = page.execCommand("insertText", false, line) || did })
            // Firefox refuses these here; its own edit goes ahead.
            if (did) e.preventDefault(); return did
          },
          keydown: (view: Any, e: Any) => {
            typed = { kind: e.key.length === 1 ? "insertText" : e.key.startsWith("Backsp") || e.key === "Delete" ? "deleteContentBackward" : "", data: e.key.length === 1 ? e.key : null }
            // With Caps Lock on, ⇧Z comes as a small z. ProseMirror would try an empty redo again without ⇧, and that undoes. The page has had its look at the key by now.
            if (e.shiftKey && (e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "я") && redoDepth(view.state) === 0) return true
            if (e.key !== "Escape" || e.isComposing || e.keyCode === 229) return false
            if (view.composing) { e.stopPropagation(); return true } if (view.someProp("handleKeyDown", (h: Any) => h(view, e)) && !page.layer()) e.preventDefault(); return true
          },
        },
        handleTextInput: (view: Any, from: number, to: number, text: string) => {
          if (!styled() || view.composing || text.length !== 1) return false; const close = PAIRS[text], s = view.state.selection; if (!close || !(s instanceof TextSelection) || s.empty || s.from !== from || s.to !== to) return false
          let special = false; view.state.doc.nodesBetween(from, to, (n: Any) => { if ((n.isAtom && n.isInline && !n.isText) || (n.isText && n.marks.some((m: Any) => m.type.name !== MARKDOWN_SOURCE_MARK))) { special = true; return false } return true }); if (special) return false
          if (!selectionInOneCodeBlock(view.state)) { const m = map(); if (selectionTouchesMentionBoundary(m.value, mdAt(m, from), mdAt(m, to))) return false }
          const marked = surroundSelectionWithMark(view.state, from, to, text); if (marked) { view.dispatch(marked); return true }
          const tr = view.state.tr.insertText(close, to).insertText(text, from); tr.setSelection(TextSelection.create(tr.doc, from + text.length, to + text.length)); view.dispatch(tr); return true
        },
        handlePaste: (view: Any, e: ClipboardEvent) => { const d = e.clipboardData; if (!d) return false; typed = { kind: "insertFromPaste" }; const given = clip(d, literal() || inCode(view) || page.bare()); if (d.files.length && !given.context?.records.length) return false; if (!paste(view, given)) return false; e.preventDefault(); return true },
        handleDrop: (view: Any, e: DragEvent, _: Any, moved: boolean) => {
          const d = e.dataTransfer; if (moved || view.dragging || !d || d.files.length) return false; const target = view.posAtCoords({ left: e.clientX, top: e.clientY }); if (!target || !plainOf(d)) return false
          let pos = target.pos; const $t = view.state.doc.resolve(pos)
          if (!$t.parent.inlineContent) {
            const empty = (n: Any) => n?.type.name === "paragraph" && n.content.size === 0
            if (empty($t.nodeAfter)) pos++; else if (empty($t.nodeBefore)) pos--; else { const i = $t.index(); if (!$t.parent.canReplaceWith(i, i, view.state.schema.nodes.paragraph)) return false; view.focus(); return paste(view, clip(d, literal()), pos) }
          }
          view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos))); view.focus(); return paste(view, clip(d, literal() || inCode(view)))
        },
      },
      onTransaction: ({ transaction: tr }: Any) => { if (tr.docChanged) for (const s of spots) { const a = tr.mapping.mapResult(s.from, -1), b = tr.mapping.mapResult(s.to, 1); s.from = a.pos; s.to = b.pos; if (s.from > s.to) s.to = s.from } },
    } as Any)
    silently(() => { if (value) editor.view.updateState(EditorState.create({ doc: editor.schema.nodeFromJSON(json(value)), plugins: editor.state.plugins })); select(value, value.length) })
  }
  let still = false

  // The caret stops blinking after a while without anything happening, so the page can rest.
  if ((window as Any).CSS?.supports?.("caret-animation", "manual")) {
    let timer: Any, until = 0; const settle = () => { const left = until - performance.now(); if (left > 0) { timer = setTimeout(settle, left); return } timer = undefined; if (editor.view.hasFocus() && !editor.view.composing) el.setAttribute("data-idle-caret", "") }
    const wake = () => { until = performance.now() + 15000; if (timer !== undefined) return; el.removeAttribute("data-idle-caret"); timer = setTimeout(settle, 15000) }
    for (const n of ["focus", "keydown", "pointerdown", "beforeinput", "compositionstart", "compositionend"]) el.addEventListener(n, wake); el.addEventListener("pen-moved", () => { if (editor.view.hasFocus()) wake() }); el.addEventListener("blur", () => { clearTimeout(timer); timer = undefined; el.removeAttribute("data-idle-caret") })
  }

  const copy = (e: ClipboardEvent) => {
    const cut = e.type === "cut", { from, to } = editor.state.selection; if ((cut && !editor.isEditable) || from === to || !e.clipboardData) return
    const text = serializeSelection(editor.state.doc, from, to), ids = literal() ? [] : [...new Set(collectComposerContextReferences(text).map(r => r.contextId))], f = ids.length ? page.records(ids) : ""; e.preventDefault(); e.stopPropagation(); e.clipboardData.setData("text/plain", text)
    if (f) { e.clipboardData.setData(MIME, f); e.clipboardData.setData("text/html", `<pre data-t3-context-fragment="${encodeURIComponent(f)}">${text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>`) }
    if (cut) { typed = { kind: "deleteByCut" }; editor.chain().focus().command(({ tr }: Any) => { markAsClipboardEdit(tr, "cut"); return true }).deleteSelection().run() }
  }
  el.addEventListener("copy", copy, true); el.addEventListener("cut", copy, true)
  // The browser's own word of an edit comes before the editor has read it; the page hears the editor's.
  window.addEventListener("input", e => { if (e.isTrusted && el.contains(e.target as Element) && !(e.target as Element).closest("input,textarea")) e.stopImmediatePropagation() }, true)

  make()
  // Focus from outside keeps the caret where it was.
  let inside = false; el.focus = (o?: FocusOptions) => { if (inside || !editor.view) return HTMLElement.prototype.focus.call(el, o); inside = true; try { editor.view.focus() } finally { inside = false } }

  const caretBox = (r: Range, first: boolean) => {
    const all = [...r.getClientRects()].filter(b => b.height), box = first ? all.at(-1) : all[0]; if (box) return box; const n: Any = r.startContainer; if (n.nodeType !== 3) { const near = n.childNodes[r.startOffset] ?? n.childNodes[r.startOffset - 1] ?? n, b = (near.nodeType === 3 ? null : near.getBoundingClientRect?.()) ?? n.getBoundingClientRect?.(); return b?.height ? b : null } if (!n.data.length) return null
    const p = document.createRange(), at = Math.max(0, Math.min(first ? r.startOffset : r.startOffset - 1, n.data.length - 1)); p.setStart(n, at); p.setEnd(n, at + 1); return [...p.getClientRects()].find(b => b.height) ?? null
  }
  const known = (html: string) => { const t = document.createElement("template"); t.innerHTML = html; for (const c of t.content.querySelectorAll<HTMLElement>("[data-raw]")) cache.set(c.dataset.raw!, c.outerHTML); const said = (n: Any): string => n.nodeType === 3 ? n.data : n.dataset?.raw ?? (n.localName === "br" ? "\n" : [...n.childNodes].map(said).join("")); return said(t.content) }
  return {
    said: () => map().value, range, edit, tell, known,
    // Maps a rendered inline chip DOM node directly to its exact serialized markdown range (immune to literal duplicates in code blocks).
    chipRange: (domNode: HTMLElement | null) => {
      if (!domNode || !el.contains(domNode)) return null
      let hit: { pos: number; size: number } | null = null
      editor.state.doc.descendants((node: Any, pos: number) => {
        if (hit || !node.type.name.startsWith("composer-")) return !hit
        const rendered = editor.view.nodeDOM(pos)
        if (rendered && (rendered === domNode || rendered.contains(domNode) || domNode.contains(rendered))) {
          hit = { pos, size: node.nodeSize }
          return false
        }
        return true
      })
      if (!hit) return null
      const m = map(), { pos, size } = hit as { pos: number; size: number }
      return { start: mdAt(m, pos), end: mdAt(m, pos + size) }
    },
    // No menu opens for words in code or beside a chip.
    mute: () => literal() || inCode(editor.view) || [editor.state.selection.$from.nodeBefore, editor.state.selection.$from.nodeAfter].some((n: Any) => n?.isInline && n.isAtom && !n.isText && n.type.name !== "hardBreak"),
    set: (text: string) => write(text),
    // The system's own Select All passes over Markdown at the start and over leading rules: to dictation the whole draft is selected then.
    spoken: () => {
      if (styled()) { const { doc, selection: s } = editor.state, all = TextSelection.between(doc.resolve(0), doc.resolve(doc.content.size)); if (s instanceof AllSelection || (s instanceof TextSelection && !s.empty && s.from === all.from && s.to === all.to)) return { start: 0, end: map().value.length } }
      return range()
    },
    rich: styled,
    end: () => { el.focus(); const v = map().value; silently(() => { select(v, v.length); reveal() }) },
    paste: (text: string) => paste(editor.view, { text, context: null }),
    // A place in the text that moves along with what is typed around it.
    spot: () => { const { from, to } = editor.state.selection, s = { from, to, live: () => spots.includes(s), get: () => { const m = map(); return { start: mdAt(m, s.from), end: mdAt(m, s.to) } }, drop: () => { spots = spots.filter(x => x !== s) } }; spots.push(s); return s },
    /** Ends when the input method has put its word in, or after ten seconds. Nothing when none is open. */
    composed: () => { if (!editor.view.composing) return; return new Promise<void>(ok => { const end = () => { clearTimeout(t); el.removeEventListener("compositionend", end); setTimeout(ok) }, t = setTimeout(end, 10000); el.addEventListener("compositionend", end) }) },
    still: (yes: boolean) => { still = yes; editor.setEditable(!yes, false) },
    empty: () => map().value === "",
    edge: (up: boolean) => {
      const m = map(); if (!m.value) return true; const { selection } = editor.state; if (!selection.empty) return false; const at = mdAt(m, selection.head); if ((up ? m.value.slice(0, at) : m.value.slice(at)).includes("\n")) return false
      const s = el.ownerDocument.getSelection(); if (!s?.isCollapsed || !s.rangeCount || !el.contains(s.anchorNode)) return false; const box = caretBox(s.getRangeAt(0), up), rim = ((up ? el.firstElementChild : el.lastElementChild) ?? el).getBoundingClientRect(); if (!box) return false
      return up ? box.top - rim.top < box.height / 2 : rim.bottom - box.bottom < box.height / 2
    },
    // Another thread's text: its own steps back stay with it.
    turn: (next: string, text: string) => {
      if (next === key) { if (map().value !== text) write(text); return } silently(() => {
        const was = editor.state; if (lasts(key)) saveComposerDraftEditorState(key, was, mode as Any); const set = aside; aside = !lasts(key) || next !== `${key}\0answer` ? null : { key, state: was }; key = next; spots = []
        let state: Any = lasts(next) ? restoreComposerDraftEditorState({ draftKey: next, mode: mode as Any, expectedValue: text, serialize: s => serializeEditorDoc(s.doc).value, targetSchema: editor.schema, targetPlugins: was.plugins }) : null
        if (!state && set?.key === next && serializeEditorDoc(set.state.doc).value === text) state = set.state.reconfigure({ plugins: was.plugins })
        if (state) { editor.view.updateState(state); editor.view.dispatch(closeHistory(editor.state.tr)) } else { editor.view.updateState(EditorState.create({ doc: editor.schema.nodeFromJSON(json(text)), plugins: was.plugins })) }
        value = map().value; const left = lasts(next) ? readDraftSelection(next, text) : null; select(text, left?.start ?? text.length, left?.end)
      })
    },
    mode: (next: string) => { if (next === mode) return; const had = editor.view.hasFocus(), { start, end } = range(); value = map().value; mode = next; spots = []; editor.destroy(); el.removeAttribute("data-composer-rich-text"); make(); silently(() => select(value, start, end)); if (had) el.focus() },
    // Skills and models as they are offered now; words that name one become chips, chips of one that is gone become words.
    offer: (s: [string, string][], m: string[]) => { skills = new Map(s.map(([n, label]) => [n, { label, description: null }])); models = new Set(m); for (const c of chips) if (!c.raw.startsWith("lang:") && !c.raw.includes("](")) { cache.delete(c.raw); on.html(c.raw) } if (literal()) return; const all = skillChipReplacements(editor.state.doc, skillFor, isModel); if (all.length) silently(() => { swap(all); value = map().value }) },
    drawn: (raw: string, html: string) => { cache.set(raw, html); for (const c of chips) if (c.raw === raw) c.wear(html); on.fresh() },
    // Relabels only matching live ProseMirror context-reference atom nodes without touching code blocks or stealing focus/selection.
    relabel: (oldRaw: string, newRaw: string, label: string, html: string) => {
      if (!oldRaw || !newRaw) return false
      if (html) cache.set(newRaw, html)
      const hits: { pos: number; attrs: Any }[] = []
      editor.state.doc.descendants((node: Any, pos: number) => {
        if (node.type.name === "composer-context-reference" && rawOf(node) === oldRaw) {
          hits.push({ pos, attrs: node.attrs })
          return false
        }
        return !node.type.spec.code
      })
      if (!hits.length) return false
      silently(() => {
        const tr = editor.state.tr.setMeta("addToHistory", false)
        for (const h of hits) {
          tr.setNodeMarkup(h.pos, undefined, { ...h.attrs, label: label || h.attrs.label, source: newRaw })
        }
        editor.view.dispatch(tr)
        value = map().value
      })
      if (html) for (const c of chips) if (c.raw === newRaw) c.wear(html)
      on.fresh()
      return true
    },
    // Takes chips out with the space behind them.
    cut: (match: (raw: string) => boolean) => {
      const tr = editor.state.tr, all: Any[] = []; editor.state.doc.descendants((n: Any, pos: number) => { if (n.type.name.startsWith("composer-") && match(rawOf(n))) all.push([pos, pos + n.nodeSize]) }); if (!all.length) return false
      for (const [from, to] of all.reverse()) { const after = tr.doc.resolve(to).nodeAfter?.text?.[0] === " ", ahead = tr.doc.resolve(from).nodeBefore?.text?.endsWith(" "); tr.delete(!after && ahead ? from - 1 : from, after ? to + 1 : to) } typed = { kind: "deleteContent" }; editor.view.dispatch(tr); return true
    },
    language: (next: string) => { const pos = blockAt?.(), node = typeof pos === "number" && editor.state.doc.nodeAt(pos); if (!node || !editor.isEditable) return; editor.view.dispatch(editor.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, language: withLanguage(node.attrs.language ?? "", next) })); editor.chain().focus(pos + 1 + node.content.size).run() },
  }
}
