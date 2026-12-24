# Composer & Highlight-to-Cite

Users can highlight assistant text, attach multi-sentence citation comments (including parentheses and >64 characters), save and re-edit them without truncation, cancel fresh citations cleanly, recover drafts when a send is refused by the server, and expand compacted reasoning blocks on demand.

## Sub-features

- `cite-cancel-clean`: Canceling an untouched fresh citation removes the chip and any extra leading/trailing space cleanly (both on empty drafts and after existing text).
- `cite-save-long`: Saving a >64-character comment with parentheses preserves the full URL-encoded comment in ProseMirror and keeps `[data-citation-comment-trigger]` interactive.
- `cite-reedit-and-followup`: Re-opening the pencil loads the exact prior comment byte-for-byte, saves updates with brackets/parens, and preserves the citation when typing follow-up text after it.
- `optimistic-refusal-rollback`: Sending a message rejected by the server restores the user's draft text instead of dropping it.
- `compact-reasoning-expand`: Expanding a `textOmitted: true` reasoning row dispatches `orchestration.getTurnItem` and renders the returned full markdown body.

## How to get to it (user POV)

- Open any thread with an assistant message (`#/env-e2e-local/e2e-thread-main`).
- Select text in an assistant reply and click **Cite**, or click an existing citation chip's pencil button (`[data-citation-comment-trigger]`).
- Type in the composer (`[data-input=draft]`) and press Enter or Send.
- Click a collapsed turn fold (`[data-act=fold-turn]`) and then a compacted reasoning row (`[data-act=talk-open]`).

## Driving it with e2e/run.mjs

Preconditions: Isolated mock server running at `$BASE_URL` with `e2e-thread-main` seeded (`item-assist-1` and `item-reason-1` with `textOmitted: true`).

- **Highlight & Cite lifecycle**: Run `node e2e/run.mjs --url "$BASE_URL" --suite cite --headless --evidence "$EVIDENCE_DIR"`. Observable result: `cancelEmpty: true`, `cancelPrefix: true`, `pencil1: true`, `reloadedExact: true`, `pencil2: true`, `reloaded2: true`, `hasFollowUp: true`, `errors: []`, and `$EVIDENCE_DIR/cite-verified.png` captured.
- **Optimistic send rollback & compacted reasoning expand**: Run `node e2e/run.mjs --url "$BASE_URL" --suite composer --headless --evidence "$EVIDENCE_DIR"`. Observable result: `restored: true`, `expandedReasoning: true`, `gotTurnItem: true`, `sentCompactFlag: true`, `errors: []`.

## Gotchas

- Never mutate `[data-input=draft]` chips via raw DOM `.replaceWith()` or `.remove()`: ProseMirror overwrites the node with its truncated 64-character display label and strips the comment URL. Always mutate via `draft.pen.edit(...)`.
- Citation query parameters encode spaces as `+` rather than `%20`; assert exact round-trip by reopening `[data-citation-comment-trigger]` and checking `textarea.value === originalComment`.
