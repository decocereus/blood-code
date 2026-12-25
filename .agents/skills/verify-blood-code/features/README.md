# Blood Code verification map

This directory is the maintained source for verifying user-facing behavior of Blood Code (`blood-code`). Read this index before driving the app, then follow the matching feature file.

## Baseline preconditions

- Build `.out/verify/blood-code.wasm` from the current checkout (`OUT=.out/verify DB=.db ./tools/build.sh`).
- Launch `e2e/mock-server.mjs` on an ephemeral localhost port (`--port 0`) serving `.out/verify/`.
- Run `curl -sf "$BASE_URL/e2e/health"` and confirm `"ok": true`, owned `"pid"`, and matching `"wasmBytes"`.
- Run `./tools/check-all.sh` and confirm 0 static/bridge/lint errors.
- Never drive `:3773` or any user session not launched by this verification run.

## Driving conventions

- Drive features through `node e2e/run.mjs --url "$BASE_URL" --suite <name> --headless --evidence "$EVIDENCE_DIR"`.
- Prefer stable `data-*` attributes and accessible names over positional CSS selectors or coordinates.
- Reset mock server RPC logs (`POST /e2e/reset`) before mutating journeys.
- Preserve `$EVIDENCE_DIR` across teardown; kill only the exact `$SERVER_PID` launched by the run.

## Proof and skip reporting

- Every proof captures the user action, observable DOM state, zero `window.bloodCodeErrors` / page exceptions, and server RPC side effects from `/e2e/log`.
- UI proofs include viewport PNG screenshots saved in `$EVIDENCE_DIR`.
- Any path not covered by the isolated mock server (for example native Electron dialogs or live Clerk sign-in) must be reported explicitly as unverified rather than implied by mock runs.

## Feature entry contract

Each feature file starts with an H1 title and one summary paragraph, followed by four H2 sections in order: `Sub-features`, `How to get to it (user POV)`, `Driving it with e2e/run.mjs`, and `Gotchas`.

## Features

- [Composer & Highlight-to-Cite](./composer-and-cite.md) covers ProseMirror citations with long comments, Cancel cleanup, re-editing, optimistic send refusal rollback, and on-demand reasoning expansion.
- [Subagent & Large Thread Loading](./subagent-thread-loading.md) covers sub-second opening of a 120-tool running subagent thread with `acceptCompactItemBodies` and zero layout freeze.
- [Multi-Machine Settings](./multi-machine-settings.md) covers all 25 settings routes, unknown-slug crash safety (`settings/snapshot`), and streaming maintenance cleanup reports.
- [Work Pages & Command Palette](./work-and-panels.md) covers Pull Requests, Issues, Workflows, Agents, Usage, and command palette open/close.
- [Auth & Prompt Links](./auth-and-prompt-links.md) covers `/new?prompt=` hidden-character stripping, draft replacement guard, and `/connect-agent` OAuth consent surfaces.
