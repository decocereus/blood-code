# bloodcode.dev

The [Blood Code website](https://bloodcode.dev) lives here. It has its own build and does not ship in the desktop frontend archive.

## Run locally

Use Node 22.12 or newer, npm, and Bun. The browser tests use Google Chrome.

```sh
cd apps/website
npm ci
npm run preview
```

Open http://localhost:4972. Set `PORT` to choose a different port. Restart the preview after editing to rebuild. The preview has no production analytics.

```sh
npm run build
npm test
npm run verify:live
```

The build only needs Node. It writes a fresh `dist/` containing the landing page, [Blood Mono](https://bloodcode.dev/mono/), [Blood Icons](https://bloodcode.dev/icons/), and their assets. Tests start a private server on a free port. Screenshots and diagnostics go to the ignored `review/` directory. The live check compares this build with production, so run it after the matching commit deploys.

## Edit the site

- `src/hero.html`, `src/install.html` and `src/symbols.html` contain the shared artwork and page fragments. `build.mjs` assembles the pages, social metadata, structured data, sitemap, robots.txt and llms.txt.
- `static/` contains CSS, JavaScript, fonts and media. Motion and sound controls are in `static/site.js`. Each interactive section has its own code in `static/motion/`. See [Interactions](INTERACTIONS.md).
- `src/circulation.blood` drives the WebAssembly simulation. After editing it, run `npm run build:wasm` with Blood 0.0.19, LLVM clang and wasm-ld installed. Commit the updated `static/circulation.wasm` alongside the source. The regular site build uses that binary and also publishes the Blood source.
- `static/icons/` contains the [Blood Icons v0.1.1](https://github.com/decocereus/blood-icons/tree/v0.1.1) gallery export. The names index and batches of 64 SVGs share the same order. The first batch supplies the page examples. Keep the font and icon licenses with the files.
- To refresh the social images, leave a preview running and run `node cards.mjs` in another terminal. Set `SITE_URL` if using a custom port. Review the three images in `static/` and rebuild.
- The launch section links to the X announcement below the film. In `static/config.js`, `embedAnnouncement` is off because swapping in the taller X widget moves the installer while people use it. If replacing the film, update the poster, duration and video metadata as well.

## Deploy

Vercel builds `apps/website` from the GitHub repository on `main`. The project is `bloodcode-dev`, the output directory is `dist`, and www redirects to the apex. Keep this folder self-contained so the build can run without files outside its root.

Production expects the public EU ingestion endpoint in `NEXT_PUBLIC_POSTHOG_HOST` and the public project token in `NEXT_PUBLIC_POSTHOG_TOKEN`. Configure both in Vercel. Never use a personal API key. The build enables analytics only on bloodcode.dev and checks the region and token format. Local builds and preview hosts do not send events.
