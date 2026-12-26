# Blood Code verification map

This directory is the maintained source for verifying user-facing behavior of Blood Code (`blood-code`). Read this index before driving the app, then follow the matching feature file.

Launch, health check, commands, proof and cleanup are in [SKILL.md](../SKILL.md). On top of that:

- Never drive `:3773` or any user session not launched by this verification run.
- Prefer stable `data-*` attributes and accessible names over positional CSS selectors or coordinates.

## Feature entry contract

Each feature file starts with an H1 title and one summary paragraph, followed by four H2 sections in order: `Sub-features`, `How to get to it (user POV)`, `Driving it with e2e/run.mjs`, and `Gotchas`.

## Features

- [Composer & Highlight-to-Cite](./composer-and-cite.md) covers ProseMirror citations with long comments, Cancel cleanup, re-editing, optimistic send refusal rollback, and on-demand reasoning expansion.
- [Subagent & Large Thread Loading](./subagent-thread-loading.md) covers sub-second opening of a 120-tool running subagent thread with `acceptCompactItemBodies` and zero layout freeze.
- [Multi-Machine Settings](./multi-machine-settings.md) covers all 25 settings routes, unknown-slug crash safety (`settings/snapshot`), and streaming maintenance cleanup reports.
- [Work Pages & Command Palette](./work-and-panels.md) covers Pull Requests, Issues, Workflows, Agents, Usage, and command palette open/close.
- [Auth & Prompt Links](./auth-and-prompt-links.md) covers `/new?prompt=` hidden-character stripping, draft replacement guard, and `/connect-agent` OAuth consent surfaces.
