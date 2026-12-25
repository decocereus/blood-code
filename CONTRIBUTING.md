# Blood Code feedback

Bug reports are welcome. We don’t accept pull requests.

## Reporting a bug

[Open an issue](https://github.com/decocereus/blood-code/issues/new) and describe what you did, what you saw and what you expected, with your T3 Code version, your browser or the desktop app, and the Blood Code release. If the page stopped, include the text on the crash screen. Remove private thread content from screenshots first.

Bugs that also happen in T3 Code's own interface belong to [T3 Code](https://t3.codes).

## Working on your own fork

1. Install what [the README](README.md#build-from-source) lists.
2. Read [AGENTS.md](AGENTS.md). It explains the layout, what must never break and the performance rules, for people as well as agents.
3. Layout, words and behaviour follow T3 Code. Compare against it before you change how something looks or works.
4. Add a test: `src/<area>_tests.blood` for logic, a suite in `e2e/run.mjs` for anything a person clicks or types.
5. To test your changes locally, run the following commands.

```sh
./tools/check-all.sh
tools/blood.pl --db .db test
OUT=.out/check DB=.db ./tools/build.sh
node e2e/run.mjs --dist .out/check
```

Files whose first line says "Do not edit" are written by a script in `tools/`; change the script and run it again.

## Security

Please don't open a public issue for a security problem. Use **Security → Report a vulnerability** on GitHub, or open an issue that only asks for a private contact.
