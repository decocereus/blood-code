# Multi-Machine Settings

All 25 settings pages and arbitrary/unknown settings slugs render safely without WASM traps, and streaming maintenance cleanup reports populate cleanly.

## Sub-features

- `settings-all-25-routes`: Navigating through all 25 settings pages completes with zero `bloodCodeErrors` and zero crash screens.
- `settings-unknown-slug-guard`: Navigating to unknown slugs (`settings/snapshot`, `settings/nonexistent-slug-guard`) falls back gracefully without triggering a `bounds_check` WASM trap.
- `settings-maintenance-stream`: Opening `settings/maintenance` subscribes to `server.getStorageCleanupReport` and renders the streamed report.

## How to get to it (user POV)

- Open Settings from the sidebar gear button or command palette (`⌘,`), switch across all left-rail sections, or open a deep link like `#/env/thread?settings/maintenance`.

## Driving it with e2e/run.mjs

Preconditions: Isolated mock server running at `$BASE_URL` with `capabilities.storageCleanupRun: true` and `server.getStorageCleanupReport` streaming handler.

- **Sweep all 25 settings routes + unknown slugs + Maintenance**: Run `node e2e/run.mjs --url "$BASE_URL" --suite settings --headless --evidence "$EVIDENCE_DIR"`. Observable result: `checkedSlugs: 27`, `failed: []`, `hasMaint: true` (the report of the last cleanup is on the page), `errors: []`, and `$EVIDENCE_DIR/settings-maint.png` captured.

## Gotchas

- Never pass an unguarded `key[2..]` slice inside settings table rows when a route lookup yields an empty key; always guard length or use `some_of()` / `after_prefix()`.
- Multi-machine remote credential isolation and remote machine ordering are additionally tested via Blood unit suites (`src/settings_scope_tests.blood`, `src/settings_source_tests.blood`).
