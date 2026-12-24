# Work Pages & Command Palette

Users can open Pull Requests, Issues, Workflows, Agents, and Usage views as well as toggle the global command palette without errors or stale overlays.

## Sub-features

- `work-views-render`: Opening `pull-requests`, `issues`, `workflows`, `agents`, and `usage` renders each workspace page cleanly.
- `command-palette-toggle`: Opening the command palette renders its modal inside `[data-r=layer]` and closing it dismisses cleanly.

## How to get to it (user POV)

- Click Pull Requests, Issues, Workflows, Agents, or Usage in the sidebar navigation rail, or press `⌘K` to open the command palette.

## Driving it with e2e/run.mjs

Preconditions: Isolated mock server running at `$BASE_URL`.

- **Navigate work pages & toggle command palette**: Run `node e2e/run.mjs --url "$BASE_URL" --suite work --headless --evidence "$EVIDENCE_DIR"`. Observable result: `palOpen: true`, `errors: []`.

## Gotchas

- `shell/work.js` uses a debounced `MutationObserver` that fast-exits when no `[data-work-*]` element is mounted; any new work-only DOM attribute needing auto-focus or layout should be covered by `WORK_ANY` in `shell/work.js`.
