# Blood Icons

1,671 line icons, written in Blood. A name goes in and SVG comes out. The package has no state, reads no files and has no dependencies.

| Drawn by | Icons | What it means |
|---|---|---|
| Original | 91 | Drawn for this set |
| Adapted | 232 | Lucide's drawing with one part exchanged for ours |
| Inherited | 1,348 | Lucide's drawing, with our pen |

`blood_icons.origin(name)` tells you which one you have, and the gallery labels every icon.

A picker can show the two sources apart: `ours(name)` is true for the original and adapted icons, `SETS` holds sections of ours, and `LUCIDE_SETS` sections of Lucide's.

## Use it

Copy this folder next to your package, name it in `package.blood`, and list both in a `workspace.blood` above them:

```blood
// package.blood
deps: [Dep { name: "blood-icons", source: .Path { path: "blood-icons" } }]

// workspace.blood
Workspace { members: [".", "blood-icons"] }
```

```blood
blood_icons.svg("rocket", "size-4")             // decorative, hidden from screen readers
blood_icons.titled("rocket", "size-4", "Ship")  // announced as "Ship"
blood_icons.body("rocket")                      // only what goes inside <svg>
```

An unknown name gives an empty string. Old Lucide names (`code-xml`, `earth`, `layers`) and class-name spelling (`trash2`) still work.

If a page already holds Lucide's markup, `dress(name, inner)` returns our drawing for it.

## Colour

Strokes take `currentColor`, and so do the drops. Set `--blood-icon-ink` to colour only the drops:

```css
.blood-icon-drop { fill: var(--blood-icon-ink, currentColor) }
.sidebar { --blood-icon-ink: #f0505f }
```

## How they are drawn

- A grid of 24, a pen of 1.8, round ends and joins.
- One detail for each original, never two. It is a drop where the thing already has a dot, a hole or a node. Otherwise it is a cut in the outline.
- A drop hangs straight down.
- The outline has to read at 14 pixels without the detail.

## Work on it

Run these from the folder that holds `workspace.blood`:

```sh
blood test blood-icons/src/icons_tests.blood
blood build blood_icons.main -o gallery && ./gallery > blood-icons/gallery/index.html
bun blood-icons/tools/lucide.ts <lucide-react/dist/esm/icons>   # refresh Lucide's drawings
```

`gallery/index.html` works offline. It searches, filters by who drew the icon, and shows each one next to Lucide's.

## Licence

Copyright (c) 2026 decocereus, under the MIT licence in `LICENSE`. You may use, change and sell these icons, as long as that notice stays with them.

- **Original**: owned by decocereus.
- **Adapted**: our part is owned by decocereus, the rest by Lucide's authors.
- **Inherited**: owned by Lucide's authors.

Lucide's ISC licence and Feather's MIT licence are in `NOTICE`. Keep that file too.
