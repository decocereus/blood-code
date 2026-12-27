# Working on Blood Code, an unofficial T3 Code frontend

The whole client is written in the Blood language and compiled to WebAssembly. Blood owns the protocol, state, markdown, highlighting, views, theme and DOM diffing. `shell/` is JavaScript that only moves bytes and calls browser APIs Blood cannot reach. Put no decisions there.

**The layout and behaviour are T3 Code's, element for element. The colours are Blood Code's own** (`src/look.blood`, on by default). Compare against the original with `localStorage['blood:look'] = 't3'`, which wears the reader's T3 theme. Use T3's colour classes, never fixed colours, so both looks work, and check dark and light. Views return HTML with T3's own class names, styled by T3's own stylesheet (`shell/t3.css`, MIT). Tailwind classes T3 never used are not in that file, so check a class exists before using it.

## Layout

- `src/exports.blood` JS↔WASM ABI (`blood_code_*` exports, heap-indirected `Vec<App>` handle).
- `src/app.blood` state, protocol, events, render. `src/view.blood` sidebar, composer, timeline. `src/kit.blood` what areas share. `src/dom.blood` incremental region-based virtual DOM (`data-r`, `data-k`). `src/window.blood` bounded snapshots (`THREAD_ASK`), pagination, history cursors.
- Areas: `menus` (pickers, composer), `talk` (what a thread can hold), `panel` (right panel), `settings` (every settings page, and usage), `work` (pull requests and issues, as pages and as panel tabs), `gaps` (only its generated `src/parts_gaps.blood` is left: new work goes into the area it belongs to), `fleet` (every agent on every connected machine), `flow` / `home_widgets` (workflows, tools, Home Widgets), `front` / `auth_agent` / `guest_page` (standalone routes), `desktop` (Electron `desktopBridge`). Every other one has `src/<area>.blood`, may add `src/<area>_*.blood`, `src/<area>_tests.blood` and `shell/<area>.js`.
- `src/parts*.blood` are generated from captured T3 screens. For your area write `tools/parts.<area>.js` (copy the shape of `tools/parts.spec.js`), save captures as `.lab/<area>-*.html`, run `bun tools/parts.ts <area>`. Never edit the output by hand. Part names are global: prefix them.
- `ride/` is the ride into Blood Mode, a Blood program of its own (`ride.wasm`: the liquid, the sea and boat, the story's moments, the sound), fetched only when the drop is first clicked. `shell/mark.js` starts it, `ride.js` measures the page and owns the overlay, `ride_step.js` runs the Blood in workers, `ride_show.js` and `ride_glsl.js` draw it in another. Nothing of it stays after the end. Test it with `cd ride && blood --db ../.db-ride test --release`.

## How an area works

- `App.<area>_event` gets clicks (`data-act="name" data-id="..."`), input (`data-input="name"`) and right clicks (`data-menu="menu:..."`). Return true when it was yours. Prefix names with your area, and layer openers with `menu`.
- `App.ask("<area>:what", "rpc.method", json)` sends a request. The answer, or each part of a stream, reaches `App.<area>_answer`. `App.hang_up(id)` ends a stream.
- `App.show_layer(name, about)` opens the one layer above the page; `App.<area>_layer` draws it; `s.beside(width, height, below)` places it next to what was clicked. Escape and outside clicks close it. Arrow keys and Enter arrive as `layer-key`.
- `s.dom.paint("region", html)` diffs into `<div data-r="region">`. `s.dom.tell('J', name, value)` calls a function your `shell/<area>.js` put in `extra`.
- Pages: `s.kit_event("page", "issues", "")` opens one, `"page-close"` leaves it, the address keeps it. `src/pages.blood` asks `App.work_page(page)` for a whole `<main>` in place of the thread (which stays, hidden), and `App.settings_window(page)` for a window over it.
- Your page paints its own regions in `App.work_paint` / `App.settings_paint`; its state is `s.pages.work` / `s.pages.settings`. `App.<area>_layer` draws menus over both.
- State lives in your own struct in your own file. `s.say("...")` shows a notice.

## Hard Invariants (Never Break)

### Quick Canonical Idioms (Edit Directly, Don't Probe `/tmp` or Cold DBs)

Use the repo's existing helpers and check scripts (`./tools/check-all.sh`, `node tools/new.mjs`, etc.) directly instead of spinning up scratch `blood new` packages in `/tmp` or grepping external checkouts. **Never run `blood --db <fresh-empty-dir> check` or `test`:** compiling the Blood stdlib into an empty cold DB takes 80s+ and times out. Only invoke `blood check`/`test` inside a checkout that has `package.blood` and a warm `.db` store; otherwise rely on the repo's lint/check script.

```blood
// Zero-copy JSON cursor + safe prefix stripping (never std.bytes.of_str, never unguarded x[N..x.len()])
let cur = std.json.Cursor.new(raw)
let val = cur.str_field("key")
return after_prefix(val, "prefix:")
```

```js
// ProseMirror composer chip mutation (never .remove() / .replaceWith() / .innerHTML): replace its text, then say where the selection goes
const r = d.pen.chipRange(chip); if (r) d.pen.edit(r.start, r.end, '', r.start, r.start)
```

- **Single DOM ownership:** Blood owns every `[data-r="..."]` region; ProseMirror (`shell/comp_pen.js` via `draft.pen`) owns `[data-input=draft]`. **Never** mutate composer chips via `.replaceWith()`, `.remove()`, or `.innerHTML` — always go through `d.pen.edit(...)`, or the citation URL is lost and the comment is cut to 64 characters (enforced by `tools/bridge-check.mjs`).
- **Checked JS↔Blood protocol:** Every `s.dom.tell('J', "cmd", ...)` in `src/` must have a matching `extra` handler in `shell/`, and every `app.event('name', ...)` in `shell/` must be handled in `src/` (enforced by `tools/bridge-check.mjs`).
- **Never trap in WASM:** Any WASM trap kills the instance and falls back to the crash screen. Never slice `x[N..x.len()]` without proving `x.len() >= N` (prefer `after_prefix(x, prefix)` or `some_of(x, a, b)`), and never cut inside a character: `x[0..x.len() - 1]` stops the program after an `é` (new ones are found by `tools/new.mjs`). Reserve `0` for trap/error returns in WASM FFI exports (fail-closed: `1` safe, `2` blocked).
- **Verbatim upstream copy:** All user-facing strings must match upstream T3 Code verbatim (except branding `Blood Code`).
- **Multi-machine isolation:** Never broadcast per-machine credentials or mutate a local project when a colliding remote project ID is selected. Always bind writes, uploads, and callbacks to `(machine/seat, project/owner, generation)`. The model in `src/formal_verify_tests.blood` proves this for one part only: which machine and project a setting is written to. Uploads and answers that come late have ordinary tests, in `src/coord_wire_tests.blood`.

## Performance Laws

- **Zero-copy `App` handle (`src/exports.blood`):** `App` is ~67 KB. Keep it heap-allocated inside a 1-element `Vec<App>` (`std.hot.box_new<Vec<App>>([App.new()])`) so exported calls move 24 B instead of 67 KB and stay well under the 1 MB WASM stack limit.
- **Zero-copy JSON parsing:** Blood auto-borrows `str` to `[u8]`. Always write `std.json.Cursor.new(raw)` — never `std.json.Cursor.new(std.bytes.of_str(raw))` (enforced by `tools/blood-lint.mjs`).
- **Single-pass snapshot ingestion:** In `App.on_thread` and all `*_heard` listeners, walk the incoming `std.json.Cursor` directly instead of copying `v.raw()` into a multi-MB `str` and re-parsing `"projection"`. Keep `"acceptCompactItemBodies":true` in `THREAD_ASK`.
- **Incremental rendering:** Dirty-gate expensive regions (`s.frame_key`, `s.aside_dirty`, per-row sidebar regions `data-r="side:$id"`). Keep `App.rows()` `O(N)` and `App.items_join()` `O(N log N)`. Prefer `std.bytes.Bytes` writers over chained `${...}` / `.replace()` in hot or large HTML view functions.
- **Thin, non-thrashing JS shell:** Use `WebAssembly.compileStreaming` + `WebAssembly.Module` (never retain raw WASM `ArrayBuffer`). Coalesce WebSocket bursts per animation frame (`shell/main.js`), debounce `MutationObserver`s via `requestAnimationFrame` with fast early-exit guards, avoid `getComputedStyle` on idle 1s ticks, and keep heavy vendored modules (`device_stream.js`, `heic.js`, `panel_pdfjs*`, `diagram*`, `panel_sql*`, `device_view.js`, `clip.js`) dynamically imported on demand.

## Linting & Verification Workflow

Blood 0.0.23 ships a native linter (`blood lint [--fix] [--dead]`) covering soundness, style, and performance (`map_double_probe`, `remove_front_in_loop`, `needless_clone`, `clone_in_loop`, `large_copy_struct`, `silent_catch`), though it does not yet expose a user-defined custom lint plugin DSL. Repo-specific rules therefore live in `tools/bridge-check.mjs` and `tools/blood-lint.mjs`.

`workspace.blood` names the version of Blood (`toolchain:`). The scripts in `tools/` use that one whatever the default of the machine is, and `./tools/blood-install.sh` installs it. Calling `blood` yourself needs `BLOOD_TOOLCHAIN=<version>` when the default is newer.

```sh
# 1. Static JS syntax, JS<->WASM bridge contract, Blood arch lint, blood check, and nothing new that is dead or may crash (see Gates)
./tools/check-all.sh
tools/blood.pl --db .db lint src/<touched-files>.blood

# 2. Unit & property tests (targeted during dev, full suite before push)
# tools/blood.pl is blood with a turn: it waits while other compiles on this machine hold the memory.
tools/blood.pl --db .db test

# 3. Formal state-space model checking & real-App conformance (pkg/verify)
tools/blood.pl --db .db test src/formal_verify_tests.blood --show-output

# 4. Release WASM build (uses --compress-relocations via tools/wasm-ld-compress.sh)
# With Binaryen on the PATH the program is cut in two (tools/split.mjs, shell/program.js); WHOLE=1 keeps it in one file.
# A program whose source did not change is used again (tools/kept.mjs), so after a change in shell/ alone this takes seconds: never copy shell/ into a build by hand. FRESH=1 compiles anyway.
OUT=.out/<name> DB=.db-<name> ./tools/build.sh

# 5. Automated real-browser E2E parity suite (zero upstream writes). --jobs 4 runs four browsers at once: a third of the time, up to 4 GB of RAM instead of 1.
node e2e/run.mjs --dist .out/<name> --suite all --jobs 4
```

### Gates

`tools/new.mjs` compares your checkout with the commit where it left `origin/main` and fails on what is new. What was there before never fails, and there is no list of it to edit. `check-all.sh` runs all of it; `node tools/new.mjs events cuts js` alone takes 2 seconds.

| Name | Fails on | When it is meant to be so |
| --- | --- | --- |
| `events` | an event nothing sends, a handler Blood never names | `// sent by: who` on the line |
| `cuts` | `x[a..b]` where nothing shows that it ends between characters | `// cut: why` on the line |
| `js` | names in `shell/`, `tools/` and `e2e/` that nobody reads, code after a `return`, a key twice in one object | only for a name: let it begin with `_` |
| `program` | definitions that nothing or only tests use, tests without an assert, unread locals | only for a definition: its name and the reason in `tools/new/dead_keep.txt` |
| `copies` | nothing: it only warns about 70 copied tokens or more | |

Delete the code before you reach for the last column. GitHub runs the same script, all tests, a release build and the browser suites for each pull request (`.github/workflows/check.yml`). The tests run there in four shares (`tools/share.mjs`) and the suites in three (`e2e/run.mjs --share`). The compiler writes the whole program again for every 512 tests, so a share with more than that takes half a minute longer: then raise the number of shares.

Project-local agent skills:
- `.agents/skills/verify-blood-code/SKILL.md` — scripted real-browser verification & feature map (`e2e/mock-server.mjs`, `e2e/run.mjs`)
- `.agents/skills/formal-verify-blood-code/SKILL.md` — exhaustive `pkg/verify` model checking & real-`App` conformance proofs (`src/formal_verify_tests.blood`)

## Working rules

Often several agents work in one checkout.

- Make the smallest possible edit in shared files (`app.blood`, `view.blood`, `kit.blood`, `state.blood`, `shell/main.js`). Read them again right before it, and check at once.
- Check, test and build only through `tools/blood.pl`, `check-all.sh` and `build.sh`. The first test run in a new store takes 13 to 18 GB of memory, for one file as for all of them, so two at once bring a machine to a halt. When it says it waits for a turn, let it wait: do not call `blood` past it.
- An error in a file you did not touch may mean someone is mid-edit. Wait 20 seconds and check again before you change it.
- Use a compiler store and an output folder of your own, or commands refuse each other: `tools/blood.pl --db .db-<name> check`, `tools/blood.pl --db .db-<name> test`, `OUT=.out/<name> DB=.db-<name> ./tools/build.sh`. Make the store with `./tools/store.sh <name>`: it starts from the one used last, so the first check and build are not from nothing. Remove it when you are done.
- `dist/` may be in use by a running T3 Code. Build somewhere else with `OUT=` and copy it over, `index.html` last.
- Commit or push only when you were asked to.
- Never wait with `sleep`, or with a loop around `pgrep`, `grep` or `tail`. Start a full test run, a build or a benchmark as a background task of your own tool, go on with what does not need it, and read the output when you are told that it ended. With nothing else to do, run the command itself in the foreground: it comes back the moment it is done.
- Send long output to a file (`> .out/<name>.log 2>&1`) and read that, not through `| tail` or `| grep`: a second question about the same run then needs no second run.
- Nothing personal in the repository: no captured threads, machine names, paths, addresses or tokens. Keep those in `.lab/`, which Git ignores.

## What went wrong before

- Checked only in the T3 look: icons vanished and hover was blue in our own. Check both looks, dark and light, and with T3's contrast setting at 170.
- Checked by sending events: a button sat under something and could not be clicked. Click with the mouse at its place on screen.
- Text from captured threads stayed in `aria-label`s and showed up in messages. Every name in a part is a hole or a plain word.
- Stores of finished tasks filled the disk, and builds then failed at their last step. Remove your own store and builds when you are done. `node tools/tidy.mjs` lists what others forgot, in every checkout; `--yes` removes it, so read the list first.

## Blood in one minute

`./tools/blood.pl` is `blood` in the version of `workspace.blood`. Read `./tools/blood.pl guide`, `./tools/blood.pl guide traps` and `./tools/blood.pl guide std` first. No `use`, no `as`, no `|>`. `$$` is a literal `$` in strings. Views need `.clone()` to be kept or returned, `for` elements too. `region` is a keyword. `Vec.insert`, `Vec.remove`, `Map.get` and `Map.remove` can fail: `?? default` or `try`. Read fields from a `std.json.Cursor` before iterating it. `lower` is in `view.blood`, `esc` in `dom.blood`. `blood check` takes under a second.

## Limits of the plans
`src/settings_limits.blood` counts them exactly as T3 Code does, without drawing: give it a `LimPlace` for each machine (its `config.providers` and `usageLimitSources` as JSON), then `lim_pools(lim_accounts(places), now)` gives what is left, pace, resets and accounts, the same account on several machines once; `lim_notices`, `lim_links`, `lim_quotas` and `lim_choices` give the rest. Build on it, do not copy it.

`src/settings_limits_view.blood` draws them, in both looks. The thread's card reads them from a slim `subscribeServerConfig` while it is shown (48 KB; `server.getConfig` is 3 MB). `server.refreshProviders` with `limitsOnly` always answers without agents, so never store that answer.

## Several machines
`s.threads` and `s.projects` hold those of every connected machine. `host` says which one, empty for the machine in use. `s.command` sends to the
machine a thread is on by itself; every other request (`s.ask`) goes to the machine in use, so use `s.own_projects()` where a request about each project follows.
`App.sit` (src/seats.blood) moves to another machine without a reload: it makes a new `App` and carries over only what is listed there. State of a
machine needs nothing; what the reader typed or folded must be added to that list. A shell file that tells Blood something once while loading must also
`hello.push(() => ...)` (from main.js) to say it again after a move, and must read addresses through link.js each time.
