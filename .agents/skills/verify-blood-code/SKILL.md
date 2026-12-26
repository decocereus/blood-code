---
name: verify-blood-code
description: "Drive and verify the Blood Code (blood-code) web frontend end-to-end in a real browser against an isolated zero-upstream-write T3 RPC server. Use before landing UI, composer, WASM, settings, subagent, or JS-bridge changes to prove user-facing behavior and capture surviving evidence."
---

# Verify Blood Code (`blood-code`)

This skill drives the compiled Blood Code custom frontend (`.out/verify/blood-code.wasm` + `.out/verify/*.js`) in a real headless Chromium browser against an isolated, zero-upstream-write local T3 RPC fixture server (`e2e/mock-server.mjs`). It never connects to or mutates `:3773` or `~/.t3/userdata`.

## Launch

1. Ensure `.out/verify/blood-code.wasm` is built from the current checkout:
   ```sh
   OUT=.out/verify DB=.db ./tools/build.sh
   ```
2. Start an isolated mock T3 server on an ephemeral localhost port (zero shared state; multiple runs can execute side by side on separate ports):
   ```sh
   RUN_ID="verify-$(date +%s)-$$"
   EVIDENCE_DIR="/tmp/blood-code-evidence-$RUN_ID"
   mkdir -p "$EVIDENCE_DIR"
   SERVER_LOG="/tmp/blood-code-server-$RUN_ID.log"
   ~/.bun/bin/bun e2e/mock-server.mjs --dist .out/verify --port 0 >"$SERVER_LOG" 2>&1 &
   SERVER_PID=$!
   ```
3. Wait for readiness — the server prints a single `READY {...}` JSON line once listening and serving `.out/verify/blood-code.wasm`:
   ```sh
   for _ in $(seq 1 40); do
     grep -q '^READY ' "$SERVER_LOG" && break
     sleep 0.1
   done
   BASE_URL=$(grep '^READY ' "$SERVER_LOG" | head -n1 | sed 's/^READY //' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).url)")
   ```

## Doctor

Run this read-only health check before driving any journey. Refuse to drive if any field is wrong:

```sh
curl -sf "$BASE_URL/e2e/health"
```

Expected JSON:
- `"ok": true`
- `"pid"` matches `$SERVER_PID` (proves we own this port)
- `"dist"` matches the checkout's `.out/verify/` directory
- `"wasmBytes"` matches `stat -f%z .out/verify/blood-code.wasm` (proves the running server serves the freshly built WASM)

Also verify static JS↔WASM contracts and Blood lints pass before spending browser time:

```sh
./tools/check-all.sh
```

## Drive

Drive one or all mapped features using `e2e/run.mjs` (connects over raw CDP to headless Chromium, zero npm deps: ONE sequential tab, or one browser and mock server per worker with `--jobs N`):

```sh
# Drive a single feature suite
node e2e/run.mjs --url "$BASE_URL" --suite cite --headless --evidence "$EVIDENCE_DIR"

# Drive all mapped suites, four at a time. It starts its own servers, so give it --dist: with --url or --cdp everything shares one tab
node e2e/run.mjs --dist .out/verify --suite all --headless --jobs 4 --evidence "$EVIDENCE_DIR"

# Drive all mapped suites sequentially, against the server started above
node e2e/run.mjs --url "$BASE_URL" --suite all --headless --evidence "$EVIDENCE_DIR"

# Attach to an already-open CDP browser tab instead of launching headless Chrome
node e2e/run.mjs --url "$BASE_URL" --suite cite --cdp "ws://127.0.0.1:<port>/devtools/page/<id>" --evidence "$EVIDENCE_DIR"

# Strictly READ-ONLY sweep across real active, snoozed, settled, and subagent threads:
# Mode A — Live Blood Code URL with browser-injected WebSocket+Fetch read-only firewall (drops even thread.visit receipts)
node e2e/corpus-sweep.mjs --url "http://127.0.0.1:3909" --limit 20 --evidence "$EVIDENCE_DIR-live"

# Mode B — Replay a read-only corpus JSON assembled from sanctioned t3_thread_list / t3_thread_read outputs (keep JSON in /tmp, never commit)
node e2e/corpus-sweep.mjs --corpus "/tmp/real-corpus.json" --dist .out/verify --limit 25 --evidence "$EVIDENCE_DIR-corpus"
```

Stable UI handles used across recipes:
- Composer: `[data-input=draft]` (ProseMirror surface via `draft.pen`), `[data-citation-comment-trigger]` (citation pencil)
- Cite popover: `textarea[placeholder*="comment"]`, `[data-cite=save]`, `[data-cite=cancel]`
- Sidebar & timeline: `[data-r=list]`, `[data-act=open]`, `[data-r=rows]`, `.messages-timeline-row-frame`, `[data-act=fold-turn]`, `[data-act=talk-open]`
- Overlays & banners: `[data-r=layer]`, `[data-r=stack]` (notices), `[data-act=desk-prompt]` (a linked prompt replaces the draft)
- Health invariants checked on every suite: `window.bloodCodeErrors.length === 0`, zero uncaught `Runtime.exceptionThrown` page errors, no `"Blood Code stopped"` or `"Something went wrong."` crash screen.

Read [`features/README.md`](./features/README.md) before driving a feature.

## Evidence

Every verified run writes surviving artifacts to `$EVIDENCE_DIR`:
- `$EVIDENCE_DIR/e2e-report.json` — per-suite pass/fail, latency (`ms`), observable DOM/state assertions, and page/WASM error counts.
- `$EVIDENCE_DIR/*.png` — viewport screenshots (`cite-verified.png`, `subagent-loaded.png`, `settings-maint.png`) proving rendered UI state.
- Server-side RPC side effects verified via `GET $BASE_URL/e2e/log` (e.g. confirming `orchestration.subscribeThread` sent `acceptCompactItemBodies: true` and expanding a compacted reasoning row actually dispatched `orchestration.getTurnItem`).

Proof standards:
- Drive real user actions (`click`, `input`, `pen.edit`, `page` navigation), never test-only internal state setters.
- Verify both visible DOM state AND server RPC side effects (`/e2e/log`).
- Reset mutable fixture state (`curl -sf -X POST "$BASE_URL/e2e/reset"`) between mutating suites.
- Remember the mock server only stands in for the T3 backend WebSocket/HTTP boundary; live Electron `desktopBridge` native dialogs and real upstream multi-host relays remain unverified until exercised against a real T3 server.

## Cleanup

Kill ONLY the exact server PID launched by this run and delete only scratch server logs — **never** delete `$EVIDENCE_DIR`, and never `pkill`/`killall` by process name:

```sh
kill "$SERVER_PID" 2>/dev/null || true
wait "$SERVER_PID" 2>/dev/null || true
rm -f "$SERVER_LOG"
ls -la "$EVIDENCE_DIR"
```

Confirm `$EVIDENCE_DIR/e2e-report.json` and screenshots still exist after teardown.

## Helpers

- `e2e/mock-server.mjs`: isolated Bun HTTP+WS T3 fixture server.
  - Invoke: `~/.bun/bin/bun e2e/mock-server.mjs --dist <dir> --port 0`
- `e2e/run.mjs`: zero-dep CDP browser test driver (can also auto-launch/teardown `mock-server.mjs` when `--url` is omitted).
  - Invoke: `node e2e/run.mjs --dist .out/verify --suite <all|name,name> --headless --evidence <dir>` (the names are the keys of `SUITES` in that file)
- `e2e/corpus-sweep.mjs` & `e2e/corpus-replay-server.mjs`: strictly read-only real-thread sweep across active, snoozed, settled, and subagent threads with a browser-side WebSocket+Fetch read-only firewall (blocks mutating RPCs and passive `thread.visit` receipts) and raw-link/broken-image/drag-geometry/latency checks.
  - Invoke: `node e2e/corpus-sweep.mjs (--url <http://...> | --corpus <tmp.json> --dist .out/verify) --limit 25 --evidence <dir>`
- `tools/check-all.sh`: static JS syntax, JS↔WASM bridge contract (`tools/bridge-check.mjs`), Blood arch lint (`tools/blood-lint.mjs`), `blood check`, and nothing new that is dead or may crash (`tools/new.mjs`).
  - Invoke: `./tools/check-all.sh`
