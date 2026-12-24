# Subagent & Large Thread Loading

Opening a busy running subagent thread with hundreds of tool executions and reasoning items loads sub-second without freezing the browser, crashing WASM, or losing on-demand details.

## Sub-features

- `subagent-fast-open`: Switching to a 120-tool / 242-item running subagent thread (`e2e-thread-subagent`) renders its final summary in `< 1500 ms` (target `< 500 ms` locally).
- `compact-wire-opt-in`: `orchestration.subscribeThread` sends `acceptCompactItemBodies: true` so settled reasoning and subagent bodies do not bloat the initial frame.
- `zero-errors-on-load`: Rendering the full running subagent timeline produces zero `window.bloodCodeErrors` and zero uncaught exceptions.

## How to get to it (user POV)

- Click a subagent thread in the sidebar, the Subagents right panel, or the thread lineage card.

## Driving it with e2e/run.mjs

Preconditions: Isolated mock server running at `$BASE_URL` with `e2e-thread-subagent` (242 turn items, active running run `sub-r1`).

- **Open running subagent thread**: Run `node e2e/run.mjs --url "$BASE_URL" --suite subagent --headless --evidence "$EVIDENCE_DIR"`. Observable result: `loaded: true`, `loadMs < 1500`, `crashed: false`, `errors: []`, and `$EVIDENCE_DIR/subagent-loaded.png` captured.

## Gotchas

- A running turn has `!over`, so tool rows render unfolded. If `shell/work.js` or `shell/talk.js` runs unthrottled synchronous `MutationObserver` scans on `document.body`, inserting hundreds of nodes stalls the main thread for seconds. Keep observers rAF-debounced and fast-exiting when off-page.
- Mock-server latency measures client WASM + DOM cost on localhost; real-network server serialization time over WAN/relay is separate.
