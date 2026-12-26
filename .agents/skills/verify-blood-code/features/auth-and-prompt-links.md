# Auth & Prompt Links

Users opening `/new?prompt=...` links get hidden characters stripped with a visible security warning and a confirmation guard before replacing an active draft; `/connect-agent` OAuth consent surfaces load client details and reject unsafe redirects.

## Sub-features

- `prompt-link-hidden-strip`: `/new?prompt=Hello%E2%80%8Bworld` opens a new thread without zero-width characters and says so in a notice.
- `prompt-link-replace-guard`: When a link names a thread whose composer already contains user text, a dialog blocks silent overwrite until the user clicks `[data-act=desk-prompt]`.
- `connect-agent-surface`: Visiting `/connect-agent?...` calls `POST /oauth/mcp/approval` and renders the requesting client identity cleanly.

## How to get to it (user POV)

- Follow a shared `/new?prompt=...` URL or click an external MCP OAuth authorization URL targeting `/connect-agent` or `/approve-agent`.

## Driving it with e2e/run.mjs

Preconditions: Isolated mock server running at `$BASE_URL` serving `/oauth/mcp/approval` and `/oauth/mcp/decision`.

- **Prompt link sanitization & replace guard**: Run `node e2e/run.mjs --url "$BASE_URL" --suite prompt-link --evidence "$EVIDENCE_DIR"`. Observable result: `cleaned: true`, `hasWarning: true`, `asked: true`, `replaced: true`, `errors: []`.
- **OAuth connect-agent surface**: Run `node e2e/run.mjs --url "$BASE_URL" --suite auth --evidence "$EVIDENCE_DIR"`. Observable result: `loaded: true`, `errors: []`.

## Gotchas

- Hosted `/approve-agent` Clerk sign-in requires live Clerk configuration and is not exercised by the offline mock server; report Clerk live sign-in as unverified unless run against a configured hosted environment.
