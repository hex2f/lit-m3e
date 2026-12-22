# Material 3 guidance

Guidance from [m3.material.io](https://m3.material.io/), condensed for building the components in code. Site version 2026-12-17.

The Figma reference in [`../components`](../components) says what a component looks like, layer by layer. These files say when to use it, how it behaves, and what it needs for accessibility.

## Contents

| Path | What it covers |
|---|---|
| [`components/`](components) | 38 pages: use, variants, measurements, states, behaviour, content, keyboard and labelling. Start with [all-buttons](components/all-buttons.md) to pick a button |
| [`styles/`](styles) | [Color](styles/color.md), [elevation](styles/elevation.md), [icons](styles/icons.md), [motion](styles/motion.md), [shape](styles/shape.md), [spacing](styles/spacing.md), [typography](styles/typography.md) |
| [`foundations/`](foundations) | [Accessibility](foundations/accessibility.md), [interaction and states](foundations/interaction.md), [layout](foundations/layout.md), [canonical layouts](foundations/canonical-layouts.md), [RTL](foundations/rtl.md), [desktop](foundations/desktop.md), [content design](foundations/content-design.md), [design tokens](foundations/design-tokens.md), [usability](foundations/usability-expressive.md), [watches and XR](foundations/watches-and-xr.md), [glossary](foundations/glossary.md) |
| [`platforms.md`](platforms.md) | What is implemented where, including the state of Web |
| [`blog/`](blog/README.md) | All 110 posts rated current, superseded or history, and the lasting guidance by topic |
| [`tokens/`](tokens) | Official values: 5,578 component tokens in 37 files, and `md.sys.*` / `md.ref.*` in `_system.json` |
| `full/` | Complete page text, images and videos. **Not in git**, see below |

## Reading the files

- The wording is ours; numbers, token names and limits are the site's. `Sources:` links to the exact page.
- `> Conflict:` marks a place where the site contradicts itself or its tokens. All values are given, so decide once per project.
- `(inferred)` marks a conclusion the site does not state.
- 1dp is 1px in CSS.
- Many measurements were read from diagrams. Values measured off a drawing, without a printed number, are described as such.

## Token files

`"md.comp.button.small.container.height": {"value": "40px"}`

- `value` is a number, or the name of the token it refers to. Follow it into `_system.json`.
- It is the value for web, light theme, mobile and the standard motion scheme. `dark`, `expressive` and `desktop` appear only where they differ.
- `mediumScript`, `largeScript` and `extraLargeScript` are line heights for scripts with taller letters.
- `{"composite": "x.*"}` is made of the tokens under `x`.
- `null` is deliberately unset on web; the value for another platform is next to it.
- Older baseline sets are included next to the Expressive ones. The component page says which set to use.

## The full copy

`full/` is Google's own text and media, about 3 GB: 207 Markdown files, 3,403 images and GIFs, and 601 videos with filmstrips. It stays out of git because of its size and because it is not ours to publish. "Look at" links in the guidance point into it. Everything else works without it.

It is stored once per computer, in `~/m3-site-copy` (or the path in `M3_SITE_COPY`), and `full` is a link to that folder. Conductor makes the link when it creates a workspace and removes it before archiving one, see `.conductor/settings.toml`. In any other checkout, run:

```sh
node design/_tools/m3-site/link.mjs
```

**Changes in `full/` change the shared copy for every workspace.**

To create the copy on a new computer, make the folder first, then link and download:

```sh
mkdir ~/m3-site-copy
node design/_tools/m3-site/link.mjs
npm i --prefix .context/tool turndown @joplin/turndown-plugin-gfm playwright-core
node design/_tools/m3-site/sync.mjs .context/m3/raw .context/tool/node_modules --media
node design/_tools/m3-site/filmstrips.mjs .context/tool/node_modules
```

`filmstrips.mjs` draws 12 timed frames of each video into `<video>.strip.jpg`, so an animation can be followed without playing it. Four videos cannot be decoded by Chrome and have no strip.

Running `sync.mjs` with a new cache folder picks up changes to the site and rewrites `tokens/`. The guidance files are written by hand and need a manual update.
