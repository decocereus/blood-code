# Blood Code

An unofficial frontend for [T3 Code](https://t3.codes), written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly.

![Blood Code showing a conversation, the sidebar with thread groups, and running agents](docs/blood-code.webp)

It looks and works like T3 Code, connects to the same server, and stays quick when many agents work at once. Protocol, state, Markdown, syntax highlighting, diffs, terminal and drawing are all Blood. A thin JavaScript layer in `shell/` moves bytes and calls the browser features WebAssembly cannot reach.

It adds a few things of its own:

- **All agents**: every running agent on every connected machine on one page, with the full usage report.
- **Dark Blood and Light Blood**, or your T3 Code theme.
- **Blood Mode**: click the drop in the sidebar, and again to go back. The first time on a device it plays a jump scare with sound. Turn that off beforehand in **Settings → Appearance → Blood Mode transformation**. Reduce Motion skips it.
- **[Blood Icons](https://github.com/decocereus/blood-icons)** for thread groups and projects.

![The All agents page: red vessels lead to each group of threads, with what every agent is doing](docs/all-agents.webp)

## Install

```sh
npx t3extensions install @decocereus/blood-code
```

It downloads the newest build, checks it, and prints the folder to choose in T3 Code Desktop under **View > Use Custom Frontend**. `npx t3extensions update` brings a newer one.

Without it: take the newest build from [Releases](https://github.com/decocereus/blood-code/releases), unpack it, and choose the folder in T3 Code Desktop under **View > Use Custom Frontend**.

To go back, choose **View > Restore Default Frontend**.

## Speed

Measured on 25 December 2026 on a MacBook Pro with M4 Pro, in Chrome, against T3 Code Nightly 0.1.18. Both frontends used the same server with 22 open threads and took turns. Reloads and memory were measured with no agent working, everything else with 15 agents writing at once. Each number is the middle of its tries: 12 for reloads, 3 for memory, 3 to 129 for the rest.

| | T3 Code | Blood Code |
| --- | --- | --- |
| Reload a long conversation, no browser cache | 768 ms | **385 ms** |
| The same with a warm browser cache | 483 ms | **386 ms** |
| Memory of code and data after a reload | 58 MB | **12 MB** |
| The same after moving around | 71 MB | **29 MB** |
| Memory of the whole page | 182 MB | **138 MB** |
| Open a short conversation | 52 ms | **35 ms** |
| Show a big diff | 102 ms | **38 ms** |
| Longest pause while replies stream in | 9.6 ms | **2.6 ms** |
| Longest pause while scrolling a long conversation | **20 ms** | 22 ms |
| Longest pause per typed key | **1.6 ms** | 1.9 ms |
| First thing on the screen, the logo in both | 28 ms | 32 ms |
| First download, compressed | **3.4 MB** | 10 MB |

The desktop app loads a frontend without a browser cache, so the first row is what you see there. Opening a long conversation takes about as long in both. So does the memory of all of Chrome together after some use.

With ten times as many threads and agents, the whole page takes 168 MB against 253 MB, and a long conversation opens in 40 ms against 69 ms.

## Build from source

You need:

- [Blood](https://github.com/anomalyco/blood) 0.0.19, with `blood` on the `PATH`
- `clang` and `wasm-ld` (macOS: `brew install llvm lld`)
- Node.js 24.6 or newer, and [Bun](https://bun.sh) for the browser tests
- optional: `brotli`, for smaller downloads

```sh
git clone https://github.com/decocereus/blood-code.git
cd blood-code
OUT=dist DB=.db ./tools/build.sh
```

Then either choose `dist/` under **View > Use Custom Frontend**, or serve it to T3 Code on another machine and paste the address and fingerprint it prints into the same dialog:

```sh
node tools/dev.mjs
```

`./native/mac/build.sh` wraps `dist/` in a small Mac app, `.out/mac/Blood Code.app`.

## Test

```sh
./tools/check-all.sh               # syntax, bridge, lint, types
blood --db .db test                # 1,723 unit, property and model-checking tests
node e2e/run.mjs --dist dist       # 24 suites in a real browser, against a local mock server
```

None of these touch a T3 Code server you use.

## How it works

1. `shell/main.js` starts the WebAssembly download, machine lookup and connection at the same time.
2. Messages from the server go into Blood as they arrive, gathered once per frame.
3. Blood updates its state and compares only the parts of the page that changed.
4. It writes the difference as short binary instructions, and `shell/shell.js` applies them to the page.

| Folder | What is in it |
| --- | --- |
| `src/` | the client in Blood, tests beside it as `*_tests.blood` |
| `shell/` | the JavaScript layer, styles, shaders, and viewers for PDF, Office, diagrams and more that load when needed |
| `e2e/` | mock T3 Code server and browser tests |
| `native/mac/` | the Mac app |
| `tools/` | build, checks and generators, [listed here](tools/README.md) |

## Known limits

- The WebAssembly file is 25 MB, 9.4 MB compressed. The first visit over a slow connection takes a while.
- It is tested with T3 Code Nightly 0.1.18. A newer server can add things it does not show yet.
- Compiling a release takes about a minute, because Blood 0.0.19 links the whole program each time.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), and [AGENTS.md](AGENTS.md) for how the code is laid out.

## Licence

[MIT](LICENSE). Work by others, with its licences, is listed in [THIRD-PARTY.md](THIRD-PARTY.md). Blood Code is not affiliated with T3 Tools Inc.
