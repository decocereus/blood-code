# Tools

| Script | What it does |
| --- | --- |
| `build.sh` | builds `dist/` |
| `kept.mjs` | names what the program is made of, so that `build.sh` compiles only when some of it changed. A source folder outside `src/` has to be added there |
| `stamp.mjs` | gives all files of a build one version in their address, so that a page open during an update never mixes two builds |
| `office_get.mjs`, `office_assets.txt` | bring the engines and fonts of Office files to a build: from `.out/.office`, or the folder `OFFICE_CACHE` names, and what is missing from npm, checked against the list |
| `split.mjs`, `start.txt` | cut the program in two, so that a visit first downloads only what it needs. `start.txt` lists the functions of the first part. After larger changes, empty it and write it again: `node tools/split.mjs <a WHOLE=1 build> --record`, then `--add` for what a real server showed |
| `check-all.sh` | every static check: JavaScript syntax, bridge, lint, icons, stylesheet, types, and nothing new that is dead or may crash |
| `new.mjs`, `new/` | what a branch adds and should not: dead code, events nobody sends, risky cuts in texts, tests that check nothing, unused JavaScript, copies. It looks at the merge base too, and only what is new fails |
| `blood-install.sh` | installs the version of Blood that `workspace.blood` names, checked against a hash. `blood.pl` uses that one whatever the default is |
| `vendored.mjs` | the library files in `shell/`, which the checks leave out |
| `bridge-check.mjs`, `blood-lint.mjs`, `icons.mjs`, `has.mjs` | the checks it runs; `icons.mjs` and `has.mjs` also write the file they check |
| `tidy.mjs` | lists the compiler stores, builds and test profiles nobody uses any more, in every checkout, and removes them with `--yes` |
| `dev.mjs` | serves `dist/` to T3 Code on another machine, signed |
| `blood.pl` | `blood`, after waiting until the memory it needs is free. `build.sh` and `check-all.sh` go through it |
| `wasm-ld-compress.sh` | the linker wrapper `build.sh` uses |
| `share.mjs` | runs one share of the tests, for GitHub: `node tools/share.mjs 2/4`. It fails when it ran fewer tests than it was given. `--check` fails when a test is in no share |
| `store.sh` | gives an agent or a worktree a compiler store of its own that already knows the program |

These write files from T3 Code's source, and need a checkout of it. The first lines of each say how to run it.

| Script | Writes |
| --- | --- |
| `rich.ts`, `rich.src.ts` | `shell/comp_pen.js` |
| `clip.ts`, `browser_stream.ts`, `device_stream.ts`, `device_view.ts` | the file of the same name in `shell/` |
| `office.ts`, `office.open.ts`, `office.kit.ts` | `shell/office_*.js`, `shell/OFFICE-LICENSES`, `tools/office_assets.txt` |
| `diagram/build.sh` | `shell/diagram.js`, `shell/diagram_math.js` |
| `panel_assets.ts`, `marks.ts`, `emoji.ts` | styles, editor marks and emoji names |
| `parts.ts`, `parts.*.js` | `src/parts*.blood`, from captured screens in `.lab/` |
| `any_answers.mjs`, `any_list.mjs`, `any_skip.txt` | the tests with made-up input |
| `parity-check.mjs` | a report of what T3 Code has and Blood Code lacks |

`bench.ts`, `cdp.ts`, `orig.ts`, `rpc.ts`, `seed.ts` and `serve.ts` are experiments against a private T3 Code server on port 3899 with its token in a file. They show how its protocol works and are not part of any check. Never point them at a server you work in.
