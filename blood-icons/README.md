# Blood Icons

2,234 animated icons, written in Blood. A name goes in and SVG comes out. The package has no state, reads no files, runs no script and has no dependencies.

Every icon Lucide has is here under the same name, so this set can stand in for it. Each one is a torn line with blood in it. Point at an icon and it does what the thing does: bells swing, rockets launch, arrows go their way, lids lift. The blood sloshes and stays higher until you leave.

## Use it

Copy this folder next to your package, name it in `package.blood`, and list both in a `workspace.blood` above them:

```blood
// package.blood
deps: [Dep { name: "blood-icons", source: .Path { path: "blood-icons" } }]

// workspace.blood
Workspace { members: [".", "blood-icons"] }
```

Put the stylesheet on the page once. It is `blood_icons.STYLE` in Blood, and `style/icons.css` as a file.

```blood
"<style>${blood_icons.STYLE}</style>"
blood_icons.svg("rocket", "size-4")             // decorative, hidden from screen readers
blood_icons.titled("rocket", "size-4", "Ship")  // announced as "Ship"
blood_icons.body("rocket")                      // only what goes inside <svg class="blood-icon">
```

An unknown name gives an empty string. `NAMES` lists every icon. `ALSO` lists 324 other names, new and old, that lead to the same drawings, and class-name spelling (`trash2`) works too. `SETS` and `MORE` are sections for a picker. `lucide(name)` gives Lucide's own drawing.

## Colour, weight and motion

| Set this | To get |
|---|---|
| `color` | The colour of the line |
| `--blood-icon-ink` | The colour of the blood. Red by default |
| `--blood-icon-weight` | `0` light, `.4` regular, `.9` bold |
| `.blood-icon-full` | An icon full of blood, for something that is on |
| `.blood-icon-still` | An icon that keeps still |
| `.blood-icon-go` | The motion, played now |
| `[data-blood-hover]` | An area that plays its icons when you point at it. Links, buttons, menu items and tabs do so already, also with the keyboard |

Nothing moves for people who ask their system for less motion.

## Work on it

Run these from the folder that holds `workspace.blood`:

```sh
blood test blood-icons/src/icons_tests.blood
blood build blood_icons.main -o gallery && ./gallery > gallery.html   # every icon on one page, works offline
bun blood-icons/tools/lucide.ts <lucide-static>                       # take in Lucide's new icons
bun blood-icons/tools/draw.ts                                         # draw everything again, half a minute
```

| File | What it holds |
|---|---|
| `tools/pen.ts` | How a line drawing becomes a torn line, a vessel and loose pieces |
| `tools/moves.ts` | Which icon does what |
| `style/icons.css` | The moves themselves |
| `src/draw.blood` | From a packed drawing to SVG |

Edit those, then run `draw.ts`. `src/art.blood`, `src/style.blood` and `src/lucide.blood` are written by the tools.

## Licence

Copyright (c) 2026 decocereus, under the MIT licence in `LICENSE`. You may use, change and sell these icons, as long as that notice stays with them.

The shapes start from Lucide's icons, which keep their own ISC licence. Some come from Feather, under MIT. Both are in `NOTICE`. Keep that file too.
