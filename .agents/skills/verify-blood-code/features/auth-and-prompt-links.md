# Auth & Prompt Links

Users opening `/new?prompt=...` links get hidden characters stripped with a visible security warning and a confirmation guard before replacing an active draft; `/connect-agent` OAuth consent surfaces load client details and reject unsafe redirects.

## Sub-features

- `prompt-link-hidden-strip`: `/new?prompt=Hello%E2%80%8Bworld` removes zero-width characters and displays `[data-prompt-link-warning]`.
- `prompt-link-replace-guard`: When the composer already contains user text, `[data-prompt-link-replace]` blocks silent overwrite until the user clicks `[data-act=pl-replace-draft]`.
- `connect-agent-surface`: Visiting `/connect-agent?...` calls `POST /oauth/mcp/approval` and renders the requesting client identity cleanly.

## How to get to it (user POV)

- Follow a shared `/new?prompt=...` URL or click an external MCP OAuth authorization URL targeting `/connect-agent` or `/approve-agent`.

## Driving it with e2e/run.mjs

Preconditions: Isolated mock server running at `$BASE_URL` serving `/oauth/mcp/approval` and `/oauth/mcp/decision`.

- **Prompt link sanitization & replace guard**: Run `node e2e/run.mjs --url "$BASE_URL" --suite prompt-link --headless --evidence "$EVIDENCE_DIR"`. Observable result: `hasWarning: true`, `hasReplace: true`, `replaced: true`, `errors: []`.
- **OAuth connect-agent surface**: Run `node e2e/run.mjs --url "$BASE_URL" --suite auth --headless --evidence "$EVIDENCE_DIR"`. Observable result: `loaded: true`, `errors: []`.

## Gotchas

- Hosted `/approve-agent` Clerk sign-in requires live Clerk configuration and is not exercised by the offline mock server; report Clerk live sign-in as unverified unless run against a configured hosted environment.
