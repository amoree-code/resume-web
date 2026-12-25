# Design: glazed brick on lapis

The site is one swarm of glazed tiles, inspired by the Ishtar Gate and the eight-point star of
Iraqi tilework. As the page scrolls, the same tiles rebuild themselves into a new shape for each
section. `/design` shows the live parts.

## Rules

- **Tiles never cover text.** A section declares its shapes in `data-scene` and an empty
  `data-box` element says where they stand. The canvas follows that box, so layout stays in CSS.
  The project tunnel is the exception: its text sits on solid slabs.
- **Color.** Grounds: night lapis (dark) or pale morning (light). Glazes: gold, turquoise, cream,
  cobalt, always solid and always with `--ink` text. `--mark` is the only accent on the ground.
- **Type.** Rakkas for headings, Readex Pro for everything else. Both cover Latin and Arabic.
- **Depth is real.** Slabs and buttons have a solid lower edge and press down. Letters, drum,
  stairs and project cards use CSS 3D transforms.
- **Text moves, one driver each.** Headings: `SplitReveal` (GSAP). Body text, names and tags: `Words`
  (CSS, by word or letter; inside the drum, cards and slabs it waits for `data-on`/`data-current`).
  Project details: `ScrollText`, lit by scroll. Hero: `WordCycle`. Never stack two on one element.
- **Numbers.** Every section opens with `SectionMark`: number, drawn line, name.
- **No floating bars.** The page has a top line only (name, resume, theme); scrolling is the navigation.
- **Motion is quick.** Nothing on the first screen waits longer than 0.3s to start, an entrance lasts about
  half a second and plays once, and anything tied to scroll follows it directly (`scrub: true`).
  Waiting text holds no 3D transform; use keyframes, so letters give their GPU layers back.
- **First screen needs no script.** Its text uses `trigger="mount"` or `when="load"`, which are CSS only, so it
  shows on a slow connection before the JavaScript arrives.
- **Every step fits its screen.** From 320px wide up, a sticky step never runs under its title or off the bottom.
  A phone on its side puts text left and shape right, like a laptop.
- **Reduced motion.** No autoplay, no scroll-driven movement: tiles cut from shape to shape and
  the drum and the tunnel become plain lists.

## Where things live

| What | File |
|---|---|
| Tokens and all layout | `app/globals.css` |
| The twelve shapes | `lib/formations.ts` |
| Morphing, pointer, opening | `lib/tile-field.ts` |
| Canvas, light, glaze | `app/components/scene-3d.tsx` |
| Scroll steps shared by DOM and canvas | `lib/stage.ts` |

## Adding a shape

Add a `fill` to `FORMATIONS`: it receives the tile count and the box size in world units and calls
`put` once per tile. Then name it in a section's `data-scene`. Several names in one attribute turn a
tall sticky section into steps (see `about.tsx`).
