---
name: formal-verify-blood-code
description: "Run Blood's first-party pkg/verify exhaustive state-space model checker and real-App conformance verifier on Blood Code's multi-machine settings scope and colliding-project isolation logic. Use whenever editing settings_scope.blood, settings_across.blood, settings_projects.blood, or multi-machine targeting."
---

# Formal verification of Blood Code (`blood-code`)

This skill formally verifies the highest-consequence state-machine promise in Blood Code using Blood's native `pkg/verify` exhaustive BFS model checker and real-code conformance engine (`test_deps: [verify]`, zero WASM footprint).

## Property & harm

- **Property:** Under every reachable sequence of machine scope selection (`All`, `Own`, `Far`), colliding project ID selection (`alpha` on local `/one` vs `alpha` on remote `/two`), remote disconnects/reconnects, remote checkout disappearance/reappearance, and project-scoped setting writes, Blood Code never falls back from an explicit remote selection (`far`) to `All` (`*`), never writes to the local colliding checkout when the remote checkout or remote machine is selected, and never writes to the remote checkout when the local checkout or local machine is selected.
- **Harm if broken:** A single bad interleaving silently writes settings or mutates projects on the wrong machine (or leaks per-machine settings across environments).

## Tool & why

- **Tool:** Blood's first-party `pkg/verify` (`verify.Model`, `verify.Spec.explore`, `verify.Spec.conform`, `verify.Sut`, `verify.breaks`) pinned in `package.lock` (`verify 0.1.0`, commit `2d107f137191`, `test_deps` only so zero bytes enter `blood-code.wasm`).
- **Why:** Runs directly against the real compiled `blood_code.App` methods in ~2 seconds with zero external runtime setup and zero risk of model-to-code drift (`Spec.conform` replays every reachable edge of the explored graph into a live `blood_code.App` instance).

## Coverage record & sync commit

- **Covered production files & functions:**
  - `src/settings_across.blood`: `App.spot_on`, `App.spots`, `App.spots_for`, `App.spots_picked`
  - `src/settings_scope.blood`: `App.scope_event`, `App.scope_pick`, `App.scope_clear`, `App.scope_selected`, `App.scope_spots`, `App.aims`, `App.set_put`
- **Verification suite:** `src/formal_verify_tests.blood`
  - `ScopeModel` (`verify.Model<ScopeState, ScopeAct>`) + `RealScopeSut` (`verify.Sut<ScopeState, ScopeAct>`)
- **Last confirmed sync commit:** update to current commit SHA immediately after landing (check `git log -n 1 -- src/settings_across.blood src/settings_scope.blood src/formal_verify_tests.blood`). If covered files changed after the sync commit, inspect the diff before trusting a pass and only advance the sync commit once the model and `RealScopeSut` accurately reflect the new production code.

## Bounds & scope

- **Verified exhaustively (no sampling, `g.is_exhausted() == true`):**
  - 2 environments (`own` local, `far` remote), 2 colliding projects sharing bare ID `"alpha"` at distinct paths (`/one` vs `/two`), 1 boolean project-scoped setting (`defaultAutoPull`), all 12 legal actions (`PickMach*`, `PickProj*`, `FarDisconnect`/`Reconnect`, `FarDropAlpha`/`RestoreAlpha`, `SaveTrue`/`SaveFalse`).
  - Covers **144 distinct reachable states** and every reachable transition between them, replayed step-for-step against real `blood_code.App`, plus a `verify.breaks` mutation gate proving that explicit-remote fallback to `*` is caught.
- **Not covered by this check:**
  - 3+ remote environments simultaneously, async out-of-order network `Exit` responses (`save_in`), `settings_projects.blood` rename/archive/delete RPC serialization, and browser DOM/JS state (covered separately by `src/settings_scope_tests.blood`, `src/settings_source_tests.blood`, and `.agents/skills/verify-blood-code/`).

## Run the check

```sh
export PATH="$HOME/.blood/bin:$PATH"
tools/blood.pl --db .db test src/formal_verify_tests.blood --show-output
```

## Reading failures & updating the model

- **Real bug vs modeling error:**
  - `ConformDrift` or `custom:cross_machine_write_violation` gives the shortest sequence of `ScopeAct` names from the initial state that broke the invariant (e.g. `PickMachFar -> PickProjFarAlpha -> FarDropAlpha -> SaveTrue`).
  - Open the covered functions in `src/settings_across.blood` and `src/settings_scope.blood` and trace that exact action sequence.
  - If the real `App` wrote to `own` when `allowed_writes` forbade it or dropped `spot_on() == "far"` back to `"*"`, it is a **real product bug** — report or fix the product code, never weaken `allowed_writes` or `Model.check`.
  - If an intentional product redesign changed legal transitions or selector semantics, update `ScopeModel` and `RealScopeSut` together, re-run `tools/blood.pl --db .db test src/formal_verify_tests.blood`, re-verify the mutation gate catches a broken variant, and advance the sync commit above.
