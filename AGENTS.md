# Working on Blood Code, an unofficial T3 Code frontend

The whole client is written in the Blood language and compiled to WebAssembly. Blood owns the protocol, state, markdown, highlighting, views, theme and DOM diffing. `shell/` is JavaScript that only moves bytes and calls browser APIs Blood cannot reach. Put no decisions there.

**The layout and behaviour are T3 Code's, element for element. The colours are Blood Code's own** (`src/look.blood`, on by default). Compare against the original with `localStorage['blood:look'] = 't3'`, which wears the reader's T3 theme. Use T3's colour classes, never fixed colours, so both looks work, and check dark and light. Views return HTML with T3's own class names, styled by T3's own stylesheet (`shell/t3.css`, MIT). Tailwind classes T3 never used are not in that file, so check a class exists before using it.

## Layout

- `src/exports.blood` JS↔WASM ABI (`blood_code_*` exports, heap-indirected `Vec<App>` handle).
- `src/app.blood` state, protocol, events, render. `src/view.blood` sidebar, composer, timeline. `src/kit.blood` what areas share. `src/dom.blood` incremental region-based virtual DOM (`data-r`, `data-k`). `src/window.blood` bounded snapshots (`THREAD_ASK`), pagination, history cursors.
- Areas, one owner each: `menus` (pickers, composer), `talk` (what a thread can hold), `panel` (right panel), `settings` (every settings page, and usage), `work` (pull requests and issues, as pages and as panel tabs), `gaps` (what the first three left out; it may edit `menus*`, `talk*` and `panel*`), `fleet` (every agent on every connected machine), `graft` (the reader changes Blood Code from inside it), `flow` / `home_widgets` (workflows, tools, Home Widgets), `front` / `auth_agent` / `prompt_links` / `guest_page` (standalone routes), `desktop` (Electron `desktopBridge`). Each has `src/<area>.blood`, may add `src/<area>_*.blood`, `src/<area>_tests.blood` and `shell/<area>.js`.
- `src/live_*.blood` are the living graphics of the Blood look, off beside conversations unless someone chooses Full or Calm (the default, Quiet, draws nothing): `live_stage` decides what is shown and why, `live_vein` is the vessel of the open thread, `live_vial` its context, `live_ink` the water behind a new thread. `src/context.blood` is T3 Code's own context row in the thread details. `shell/live_stage.js` measures the page and runs the one frame loop, `shell/live_stage.wgsl` draws. `src/machines.blood` lists and connects machines. `native/mac` is the Mac app around the same files.
- `src/parts*.blood` are generated from captured T3 screens. For your area write `tools/parts.<area>.js` (copy the shape of `tools/parts.spec.js`), save captures as `.lab/<area>-*.html`, run `bun tools/parts.ts <area>`. Never edit the output by hand. Part names are global: prefix them.

## How an area works

- `App.<area>_event` gets clicks (`data-act="name" data-id="..."`), input (`data-input="name"`) and right clicks (`data-menu="menu:..."`). Return true when it was yours. Prefix names with your area, and layer openers with `menu`.
- `App.ask("<area>:what", "rpc.method", json)` sends a request. The answer, or each part of a stream, reaches `App.<area>_answer`. `App.hang_up(id)` ends a stream.
- `App.show_layer(name, about)` opens the one layer above the page; `App.<area>_layer` draws it; `s.beside(width, height, below)` places it next to what was clicked. Escape and outside clicks close it. Arrow keys and Enter arrive as `layer-key`.
- `s.dom.paint("region", html)` diffs into `<div data-r="region">`. `s.dom.tell('J', name, value)` calls a function your `shell/<area>.js` put in `extra`.
- Pages: `s.kit_event("page", "issues", "")` opens one, `"page-close"` leaves it, the address keeps it. `src/pages.blood` asks `App.work_page(page)` for a whole `<main>` in place of the thread (which stays, hidden), and `App.settings_window(page)` for a window over it.
- Your page paints its own regions in `App.work_paint` / `App.settings_paint`; its state is `s.pages.work` / `s.pages.settings`. `App.<area>_layer` draws menus over both.
- State lives in your own struct in your own file. `s.say("...")` shows a notice.

## Hard Invariants (Never Break)

- **Single DOM ownership:** Blood owns every `[data-r="..."]` region; ProseMirror (`shell/comp_pen.js` via `draft.pen`) owns `[data-input=draft]`. **Never** mutate composer chips via `.replaceWith()`, `.remove()`, or `.innerHTML` — always go through `d.pen.edit(...)` (enforced by `tools/bridge-check.mjs`).
- **Checked JS↔Blood protocol:** Every `s.dom.tell('J', "cmd", ...)` in `src/` must have a matching `extra` handler in `shell/`, and every `app.event('name', ...)` in `shell/` must be handled in `src/` (enforced by `tools/bridge-check.mjs`).
- **Never trap in WASM:** Any WASM trap kills the instance and falls back to the crash screen. Never slice `x[N..x.len()]` without proving `x.len() >= N` (prefer `after_prefix(x, prefix)` or `some_of(x, a, b)`). Reserve `0` for trap/error returns in WASM FFI exports (fail-closed: `1` safe, `2` blocked).
- **Verbatim upstream copy:** All user-facing strings must match upstream T3 Code verbatim (except branding `Blood Code`).
- **Multi-machine isolation:** Never broadcast per-machine credentials or mutate a local project when a colliding remote project ID is selected. Always bind writes, uploads, and callbacks to `(machine/seat, project/owner, generation)` (formally checked in `src/formal_verify_tests.blood`).

## Performance Laws

- **Zero-copy `App` handle (`src/exports.blood`):** `App` is ~67 KB. Keep it heap-allocated inside a 1-element `Vec<App>` (`std.hot.box_new<Vec<App>>([App.new()])`) so exported calls move 24 B instead of 67 KB and stay well under the 1 MB WASM stack limit.
- **Zero-copy JSON parsing:** Blood auto-borrows `str` to `[u8]`. Always write `std.json.Cursor.new(raw)` — never `std.json.Cursor.new(std.bytes.of_str(raw))` (enforced by `tools/blood-lint.mjs`).
- **Single-pass snapshot ingestion:** In `App.on_thread` and all `*_heard` listeners, walk the incoming `std.json.Cursor` directly instead of copying `v.raw()` into a multi-MB `str` and re-parsing `"projection"`. Keep `"acceptCompactItemBodies":true` in `THREAD_ASK`.
- **Incremental rendering:** Dirty-gate expensive regions (`s.frame_key`, `s.aside_dirty`, per-row sidebar regions `data-r="side:$id"`). Keep `App.rows()` and `put_item_fast()` `O(N)`. Prefer `std.bytes.Bytes` writers over chained `${...}` / `.replace()` in hot or large HTML view functions.
- **Thin, non-thrashing JS shell:** Use `WebAssembly.compileStreaming` + `WebAssembly.Module` (never retain raw WASM `ArrayBuffer`). Coalesce WebSocket bursts per animation frame (`shell/main.js`), debounce `MutationObserver`s via `requestAnimationFrame` with fast early-exit guards, avoid `getComputedStyle` on idle 1s ticks, and keep heavy vendored modules (`device_stream.js`, `heic.js`, `panel_pdfjs*`, `diagram*`, `panel_sql*`, `device_view.js`, `clip.js`) dynamically imported on demand.

## Linting & Verification Workflow

Blood 0.0.19 ships a native linter (`blood lint [--fix] [--dead]`) covering soundness, style, and performance (`map_double_probe`, `remove_front_in_loop`, `needless_clone`, `clone_in_loop`, `large_copy_struct`, `silent_catch`), though it does not yet expose a user-defined custom lint plugin DSL. Repo-specific rules therefore live in `tools/bridge-check.mjs` and `tools/blood-lint.mjs`.

```sh
export PATH="$HOME/.blood/bin:$PATH"

# 1. Static JS syntax, JS<->WASM bridge contract, Blood arch lint & blood check
./tools/check-all.sh
blood --db .db lint src/<touched-files>.blood

# 2. Unit & property tests (targeted during dev, full suite before push)
blood --db .db test

# 3. Formal state-space model checking & real-App conformance (pkg/verify)
blood --db .db test src/formal_verify_tests.blood --show-output

# 4. Release WASM build (uses --compress-relocations via tools/wasm-ld-compress.sh)
OUT=dist DB=.db ./tools/build.sh

# 5. Automated real-browser E2E parity suite (zero upstream writes, 1 sequential tab)
node e2e/run.mjs --dist dist --suite all --headless
```

Project-local agent skills:
- `.agents/skills/verify-blood-code/SKILL.md` — scripted real-browser verification & feature map (`e2e/mock-server.mjs`, `e2e/run.mjs`)
- `.agents/skills/formal-verify-blood-code/SKILL.md` — exhaustive `pkg/verify` model checking & real-`App` conformance proofs (`src/formal_verify_tests.blood`)

## Shared folder rules

Several agents work in this folder at once.

- Edit only your own area's files. For `app.blood`, `view.blood`, `kit.blood`, `state.blood`, `shell/main.js`: the smallest possible edit, read again right before it, and check at once.
- An error in a file that is not yours means its owner is mid-edit. Wait 20 seconds and check again. Never fix or revert it.
- Use your own compiler store and output, or commands refuse each other: `blood --db .db-<area> check`, `blood --db .db-<area> test`, `OUT=.out/<area> DB=.db-<area> ./tools/build.sh`, and `OUT=$PWD/.out/<area> PORT=<yours> LAB=<lab> bun tools/serve.ts`.
- Never build into `dist/`: someone is using it live.
- No commits, no pushes. Nothing personal in this folder: captures, machine names, paths and themes stay in the lab.

## Changing it from inside

The reader can point at anything in the page and say what should be different (`src/graft.blood`, `shell/graft.js`). That starts an agent in this folder with a brief that says how to publish: `./tools/graft.sh begin`, change it, `./tools/graft.sh apply ID "what changed"`. The script tests, builds, starts and publishes, and `undo` puts the page and the source back. It is the one way to write into `dist/`. Its undo reverts everything edited since `begin`, so begin right before you edit.

## What went wrong before

- Checked only in the T3 look: icons vanished and hover was blue in our own. Check both looks, dark and light, and with T3's contrast setting at 170 (it is in the lab's `orig/storage.json`).
- Checked by sending events: a button sat under something and could not be clicked. Click with the mouse at its place on screen.
- Text from captured threads stayed in `aria-label`s and showed up in messages. Every name in a part is a hole or a plain word.
- Direct DOM `.replaceWith()` / `.remove()` on ProseMirror citation chips inside `[data-input=draft]` destroyed the citation URL and truncated comments to 64 characters. Always mutate via `draft.pen.edit(...)`.

## Blood in one minute

`export PATH=~/.blood/bin:$PATH`. Read `blood guide`, `blood guide traps` and `blood guide std` first. No `use`, no `as`, no `|>`. `$$` is a literal `$` in strings. Views need `.clone()` to be kept or returned, `for` elements too. `region` is a keyword. `Vec.insert`, `Vec.remove`, `Map.get` and `Map.remove` can fail: `?? default` or `try`. Read fields from a `std.json.Cursor` before iterating it. `lower` and `esc` are in `view.blood`. `blood check` takes under a second.

## Limits of the plans
`src/settings_limits.blood` counts them exactly as T3 Code does, without drawing: give it a `LimPlace` for each machine (its `config.providers` and `usageLimitSources` as JSON), then `lim_pools(lim_accounts(places), now)` gives what is left, pace, resets and accounts, the same account on several machines once; `lim_notices`, `lim_links`, `lim_quotas` and `lim_choices` give the rest. Build on it, do not copy it.

In the Blood look the limits page is `src/reserve.blood` (which limit speaks for a plan, when it runs out, the order, the words), `src/reserve_view.blood` (what is asked, and the rows) and `src/reserve_tube.blood` with `shell/reserve.js` and `reserve.wgsl` (the levels: a frame only while one moves). `App.limit_notice` is the one sentence for a page where agents work, or nothing when no limit deserves it. Readings come on a slim `subscribeServerConfig` per machine while someone looks (48 KB; `server.getConfig` is 3 MB). `server.refreshProviders` with `limitsOnly` always answers without agents, so never store that answer.

## Several machines
`s.threads` and `s.projects` hold those of every connected machine. `host` says which one, empty for the machine in use. `s.command` sends to the
machine a thread is on by itself; every other request (`s.ask`) goes to the machine in use, so use `s.own_projects()` where a request about each project follows.
`App.sit` (src/seats.blood) moves to another machine without a reload: it makes a new `App` and carries over only what is listed there. State of a
machine needs nothing; what the reader typed or folded must be added to that list. A shell file that tells Blood something once while loading must also
`hello.push(() => ...)` (from main.js) to say it again after a move, and must read addresses through link.js each time.
