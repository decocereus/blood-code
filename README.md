# Blood Code

An unofficial custom frontend for [T3 Code](https://t3.codes), written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly.

Blood owns the WebSocket RPC client, application state, multi-machine fleet coordination, Markdown renderer, syntax highlighter, diff viewer, terminal emulator, theme engine, and incremental virtual DOM diffing. `shell/` holds the JavaScript boundary that moves bytes across WebAssembly memory and calls browser APIs that WASM cannot reach directly.

Blood Code follows your system appearance or your choice of Dark Blood or Light Blood. Click the drop in the sidebar to enter Blood Mode. Click it again to return to your previous theme. The first reveal on a device includes a jump scare and sound. You can disable it beforehand or replay it in **Settings → Appearance → Blood Mode transformation**. Reduce Motion skips the effect and its sound. Everyday tactile sounds have a separate setting.

The sidebar uses T3 Code’s normal thread groups in every theme. The workspace card shows session and weekly limits when available, plus the current context usage. **All agents** includes the full usage report. The icons are [Blood Icons](https://github.com/decocereus/blood-icons), a package of their own. The build holds the ones the interface uses (`node tools/icons.mjs` writes that list); the rest are in `blood-icons.txt`, which loads when an icon picker opens or a group or project uses one of them.

## Install

Install a prebuilt release from [t3extensions.com](https://t3extensions.com/decocereus/blood-code) without installing the Blood compiler:

```sh
# Public release
npx t3extensions install @decocereus/blood-code

# Nightly release (for T3 Code Nightly)
npx t3extensions install @decocereus/blood-code --channel nightly
```

You can also copy the agent install prompt directly from the [Blood Code listing on t3extensions](https://t3extensions.com/decocereus/blood-code), or follow the [T3 Code connection guide](https://t3extensions.com/docs#connect-t3-code) to point T3 Code at `npx t3extensions path`.

To update later on whichever channel you installed:

```sh
npx t3extensions update
```

## What is inside

- **Production Blood.** 115,202 lines across 402 files in `src/`.
- **Blood tests and formal checks.** 23,443 lines across 169 test files (`1,528` passing tests, including exhaustive `pkg/verify` state-machine proofs and `@budget(max_heap_allocs: 0)` render checks).
- **Handwritten JavaScript shell.** 9,090 lines in `shell/` for WebSocket transport, WebCrypto and DPoP signing, IndexedDB, WebGPU, AudioWorklet, clipboard, and Electron `desktopBridge` plumbing, plus on-demand vendored viewers for rich text editing, PDF, diagrams, HEIC, Office files, and SQLite.
- **Standalone macOS wrapper.** `native/mac/` packages the built `dist/` folder into `Blood Code.app` using macOS's built-in `WKWebView`.

## Prerequisites

- [Blood](https://github.com/anomalyco/blood) `v0.0.19` (`blood` on `PATH`)
- `clang` and `wasm-ld` (on macOS, install `llvm` and `lld` with Homebrew; on Linux, use system `clang` and `wasm-ld`)
- Node.js 22+ (for the signed dev server, static linters, and browser E2E runner)
- Bun (for the local E2E mock server and asset generators)
- Optional: `brotli` and `gzip` (used by `tools/build.sh` to write pre-compressed `blood-code.wasm.br` and `blood-code.wasm.gz`)

## Build from source

Clone the repository and build `dist/`:

```sh
git clone https://github.com/decocereus/blood-code.git
cd blood-code
OUT=dist DB=.db ./tools/build.sh
```

Load it in T3 Code in either of two ways:

1. **Local folder in T3 Code Desktop.** Open **View > Use Custom Frontend** and select the `dist/` directory.
2. **Signed LAN server for another machine.** Run the signed dev server and paste the printed URL and fingerprint into **View > Use Custom Frontend**:

```sh
node tools/dev.mjs
```

`tools/dev.mjs` signs every response with ML-DSA-44, caches file bytes, SHA-256 hashes, and `.br`/`.gz` buffers by modification time, and signals connected T3 Code clients to reload after each rebuild.

To package the macOS `WKWebView` wrapper app:

```sh
./native/mac/build.sh
```

## Measured performance

Benchmarked on an Apple M4 Pro (12 cores, 24 GB RAM) in headless Chromium against the same T3 Code server and the same thread (`Media diff turn`, `1440x900`, dark mode):

| Metric | Upstream T3 Code (React / Vite) | Blood Code (Blood / WASM) | Comparison |
| --- | --- | --- | --- |
| Shipped JavaScript (raw / gzip) | 10.16 MB / 3.39 MB | 1.66 MB / 580 KB | 6.1x less JS |
| Reload memory (JS heap + WASM) | 139.9 MB | 79.7 MB (63.7 MB JS + 16 MB WASM) | 43% lower |
| WASM compile time in V8 | N/A | 10.0 ms (`compileStreaming`) | Streaming compile |
| Typing frame pacing (median / P95) | 8.3 ms / 9.3 ms | 8.3 ms / 9.2 ms | 120 fps, 0 long tasks |
| 501-item subagent thread load | N/A | 38.5 ms to 55.2 ms | On-demand item fetch |
| Hard reload at 25 ms RTT (cache off, brotli) | N/A | 128 ms first shell / 323 ms ready / 605 ms interactive | Down from 707 ms / 810 ms / 1,072 ms before parallel boot |

Internal Blood hot-path benchmarks:

- Heap-indirected `Vec<App>` WASM handle (`src/exports.blood`): `blood_code_poll` drops from `9.15 us` to `0.53 us` (`17x` faster).
- Dirty-row sidebar patching and aside gating at 400 threads: tick cost drops from `7.35 ms` to `0.346 ms` (`21x` faster), and single-title updates drop from `23.74 ms` to `0.326 ms` (`73x` faster).

## Current tradeoffs

- **WASM binary size.** `dist/blood-code.wasm` is `24.1 MB` raw (`6.4 MB` brotli, `8.6 MB` gzip). Roughly `89%` of the module is executable code generated by Blood `0.0.19` for HTML string interpolation templates and drop glue. V8 compiles it in `10 ms`, but cold downloads over slow networks still depend on brotli or gzip compression.
- **Full-link rebuilds.** Blood `0.0.19` does not do incremental WASM linking yet. `blood check` finishes in seconds, while a full release build takes about 40 seconds on an M4 Pro.
- **Browser API boundary.** Roughly 9,000 lines of `shell/` JavaScript remain for platform APIs that WebAssembly cannot call directly, plus ProseMirror (`shell/comp_pen.js`) for rich composer chip editing.
- **Next architecture step.** Moving views off HTML string templates onto a standalone typed Blood UI kit (`blood-ui`) that emits a compact binary UI tree. That cuts WASM size for the custom frontend and allows a native arm64 macOS shell to render from the same Blood codebase.

## How it works

1. `src/exports.blood` exposes `blood_code_*` C-ABI functions backed by a heap-allocated `Vec<App>` handle so exported calls move 24 bytes instead of copying `App`.
2. `shell/main.js` starts WASM streaming compilation, machine discovery, client settings lookup, and WebSocket pre-connection in parallel at `t = 0`, while `shell/boot_ghost.js` paints sanitized sidebar chrome from tab-scoped `sessionStorage` until Blood renders the first live frame.
3. Incoming WebSocket frames enter `blood_code_frame` directly as zero-copy `std.json.Cursor` walks (batched per animation frame in `shell/main.js`).
4. Blood diffs dirty regions (`data-r`) in `src/dom.blood` and writes binary DOM patch opcodes (`n`, `t`, `x`, `a`, `d`, `r`, `m`) into linear memory.
5. `shell/shell.js` reads the opcode stream through a reusable 64 KB scratch buffer and applies minimal DOM mutations directly.

## Verification and testing

Run the full check, test, build, and browser verification pipeline:

```sh
# 1. JS syntax, JS-to-Blood bridge contract linter, Blood arch linter, and blood check
./tools/check-all.sh

# 2. All 1,528 Blood unit, property, and formal verification tests
blood --db .db test

# 3. Exhaustive pkg/verify state-space and real-App conformance proofs
blood --db .db test src/formal_verify_tests.blood --show-output

# 4. Release WASM build (.wasm, .wasm.br, .wasm.gz)
OUT=dist DB=.db ./tools/build.sh

# 5. Headless WASM boot check
node tools/boot.mjs dist smoke "verify"

# 6. All 9 real-browser E2E suites against the local zero-write mock server
node e2e/run.mjs --dist dist
```

The 13 Chromium suites in `e2e/run.mjs` cover Highlight and Cite, composer recovery, subagents, settings navigation, the command palette, prompt and thread links, approval and question cards, masked requests, Blood Mode and draft preservation, usage periods, both ways to create a thread group, and agent OAuth. The runner uses an isolated local server by default.

For read-only regression sweeps against a live T3 Code server or offline corpus export, `e2e/corpus-sweep.mjs` injects a fail-closed WebSocket and `fetch` read-only firewall that blocks any mutating RPC or HTTP request before navigating across threads.

## Project layout

- `package.blood` and `package.lock`: Blood package manifest (`blood-code`), FFI export list, and locked Blood dependencies (`md`, `syntax`, `ansi`, and test-only `verify`).
- `src/`: Blood source and `*_tests.blood` test suites (`app.blood`, `view.blood`, `dom.blood`, `exports.blood`, `menus*.blood`, `talk*.blood`, `chat*.blood`, `panel*.blood`, `settings*.blood`, `work*.blood`, `fleet*.blood`, `thread_links.blood`, `formal_verify_tests.blood`).
- `shell/`: thin JavaScript browser shims, `index.html`, `t3.css`, WebGPU shaders (`*.wgsl`), and on-demand vendored viewers.
- `tools/`: build script (`build.sh`), wasm-ld compression wrapper (`wasm-ld-compress.sh`), signed LAN dev server (`dev.mjs`), live self-update helper (`graft.sh`), and static linters (`check-all.sh`, `bridge-check.mjs`, `blood-lint.mjs`).
- `e2e/`: local mock server (`mock-server.mjs`), 9-suite Chromium runner (`run.mjs`), and read-only corpus sweep (`corpus-sweep.mjs`, `corpus-replay-server.mjs`).
- `native/mac/`: macOS `WKWebView` app wrapper (`main.swift`, `build.sh`).
- `AGENTS.md` and `.agents/skills/`: codebase invariants, performance rules, and local verification skills.

## License and third-party notices

Blood Code is licensed under the [MIT License](LICENSE). It is an independent, unofficial client for T3 Code and is not affiliated with T3 Tools Inc.

- T3 Code stylesheet, layout conventions, and icons: MIT License, T3 Tools Inc. (see `shell/T3-LICENSE`).
- Rich text editor and vendored browser viewers: see `shell/PEN-LICENSES`.
- Blood Mono (`shell/BloodMono.woff2`), used for the title and as an optional code font: drawn for Blood Code, under the same MIT License.
- Icons and syntax assets: Lucide (ISC) and Pierre (Apache-2.0).
- Language and standard packages: [Blood](https://github.com/anomalyco/blood).
