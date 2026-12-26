# Blood Code

Custom frontend for [T3 Code](https://t3.codes), written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly.

Blood Code connects to your existing T3 Code server. Organize related threads into groups, review diffs and manage agents across machines without moving your projects or conversations.

[Website](https://bloodcode.dev) ([source](apps/website)) · [Install](#install) · [Explore the Blood source](#inside-the-blood-client) · [Benchmarks](#speed) · [Build from source](#build-from-source)

![Blood Code in Blood Mode, with the Speed thread group expanded and three agents working on search performance.](docs/blood-code.webp)

## Inside the Blood client

Blood handles the T3 Code protocol, application state and rendering. A small JavaScript layer connects the WebAssembly module to browser APIs.

To see how the client works, start with a diff. [`panel_diff.blood`](src/panel_diff.blood) indexes the lines in a patch and renders only the rows near the viewport. [`dom.blood`](src/dom.blood) compares those rows with what’s already on screen and sends the changes to [`shell.js`](shell/shell.js) to update the page.

### More examples in Blood

- [WebAssembly exports](src/exports.blood) define how JavaScript passes messages and input events to Blood.
- [Thread history](src/window.blood) loads older messages as you scroll back through a conversation.
- [The terminal emulator](src/panel_vt.blood) interprets terminal output and maintains the screen buffer.

## Working across machines

Open **All agents** to see which agents are working, which have finished and which need your input. A yellow branch leads to a thread waiting for you. Review a command or answer a question directly from this view, or open the conversation for more context.

![All agents highlights a thread waiting for input in the Ship 1.0 group.](docs/all-agents.webp)

Choose **New thread group** in the sidebar to start a group with a draft or bring existing threads together. A release group, for example, can hold the bug fix, the test run and the launch post.

## Install

Install the latest build from [T3 Extensions](https://t3extensions.com/decocereus/blood-code).

```sh
npx t3extensions install @decocereus/blood-code
```

In T3 Code Desktop, choose **View → Use Custom Frontend**, paste the folder path the command prints, then choose **Trust and Use**.

When a new version is out, an update button appears at the bottom of the sidebar. It installs the update and reloads the window while your agents keep running. To find new versions, the app reads the public list on t3extensions.com. You can also run `npx t3extensions update` yourself.

You can also download `blood-code.tar.gz` from [Releases](https://github.com/decocereus/blood-code/releases), extract it and select the extracted folder. To switch back, choose **View → Restore Default Frontend**.

Version 1.3 is for T3 Code Nightly. We tested v1.3.0 with T3 Code Nightly `0.1.19-nightly.20261226.6820` and `0.1.18-nightly.20261225.6774`. On stable T3 Code you get v1.2.1, tested with `0.1.17`. The update button picks the right one, and so does the install command on a Mac. On Linux and Windows, add `--t3-version` and your version of T3 Code to it. Other versions may show a compatibility warning.

## Themes and Blood Mode

Choose Dark Blood, Light Blood or your own T3 Code theme. Click the drop to switch into Blood Mode, where every icon fills with blood, more of it flows on the All agents page and usage figures turn red. Click it again to switch back. The first time on a device, the change is a one-minute ride with a jump scare and sound. Press Escape to skip it, or turn it off or replay it in **Settings → Appearance → Blood Mode transformation**. Reduce Motion skips it.

The animated [Blood Icons](https://github.com/decocereus/blood-icons) and the [Blood Mono](https://github.com/decocereus/blood-mono) typeface are available separately. Both are open source.

## Speed

In Chrome on an M4 Pro, Blood Code reloaded a long conversation in **385 ms** with the browser cache disabled. T3 Code Nightly took **768 ms**. The trade-off is a larger download. The first visit starts with 3.6 MB compressed, and the other 5 MB arrive once the page is quiet.

| Metric | T3 Code | Blood Code |
| --- | ---: | ---: |
| Reload a long conversation without cache | 768 ms | 385 ms |
| Reload the same conversation with a warm cache | 483 ms | 386 ms |
| Code and data memory after reload | 58 MB | 12 MB |
| Code and data memory after navigating | 71 MB | 29 MB |
| Total page memory | 182 MB | 138 MB |
| Open a short conversation | 52 ms | 35 ms |
| Display a large diff | 102 ms | 38 ms |
| Longest pause while streaming replies | 9.6 ms | 2.6 ms |
| Longest pause while scrolling a long conversation | 20 ms | 22 ms |
| Longest pause per keystroke | 1.6 ms | 1.9 ms |
| First paint (logo) | 28 ms | 32 ms |
| First download, compressed | 3.4 MB | 3.6 MB, then 5 MB |

### How we measured

On December 25, 2026, we alternated between Blood Code 1.0 and T3 Code Nightly 0.1.18 in Chrome on a MacBook Pro with an M4 Pro chip. Both connected to the same server with 22 open threads. We measured reloads and memory with agents idle, then ran the other tests with 15 agents writing concurrently. Each result is the median of 12 runs for reloads, 3 for memory and 3–129 for the other measurements. Blood Code 1.2 was as fast as 1.1 when we ran the interaction and reload tests again. The download sizes are for 1.3.

Opening a long conversation took about the same time in both frontends. Chrome’s overall memory use was also similar after navigating. With ten times as many threads and agents, Blood Code used 168 MB of page memory and opened a long conversation in 40 ms. T3 Code used 253 MB and took 69 ms.

## Build from source

Install [Blood](https://github.com/anomalyco/blood) 0.0.23 with `./tools/blood-install.sh`, which leaves other versions alone, and install `clang` and `wasm-ld` (`brew install llvm lld` on macOS). With [Binaryen](https://github.com/WebAssembly/binaryen) installed (`brew install binaryen`), the build splits the WebAssembly module in two so the first visit downloads less. Use Node.js 24.6 or later for the tools and [Bun](https://bun.sh) for browser tests. The build also generates compressed files if `brotli` is installed.

```sh
git clone https://github.com/decocereus/blood-code.git
cd blood-code
./tools/blood-install.sh
./tools/blood.pl pkg fetch
OUT=dist DB=.db ./tools/build.sh
```

Select `dist/` under **View → Use Custom Frontend**. To load the build on another machine, run `node tools/dev.mjs` and paste the address and fingerprint into the same dialog.

On macOS, `./native/mac/build.sh` packages `dist/` as `.out/mac/Blood Code.app`.

## Test

```sh
./tools/check-all.sh
tools/blood.pl --db .db test
node e2e/run.mjs --dist dist
```

The browser tests use a local mock server. They leave your T3 Code projects and threads untouched.

## Project structure

At startup, `shell/main.js` loads WebAssembly, finds connected machines and opens the server connection in parallel. Once per frame, Blood processes incoming messages, compares the affected regions and sends a compact list of changes to `shell/shell.js`, which updates the DOM.

| Directory | Contents |
| --- | --- |
| `src/` | Blood client and its `*_tests.blood` files |
| `shell/` | Browser bindings, styles, shaders and on-demand document viewers |
| `e2e/` | Mock server and browser tests |
| `native/mac/` | macOS app wrapper |
| `tools/` | [Build scripts, checks and generators](tools/README.md) |

## Known limits

- The WebAssembly module is 25.5 MB, 10.6 MB of it needed to start. The first visit over a slow connection takes a while.
- New T3 Code server features may take time to reach Blood Code.
- Release builds take about a minute because Blood 0.0.23 links the entire program on each build.

## Bug reports

[Bug reports](https://github.com/decocereus/blood-code/issues/new) are welcome. We don’t accept pull requests. See the [reporting guidelines](CONTRIBUTING.md) for what to include.

## License

[MIT](LICENSE). See [third-party credits and licenses](THIRD-PARTY.md). Blood Code is an independent project and is not affiliated with T3 Tools Inc.
