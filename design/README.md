# Material 3 Expressive design reference

Extracted from the [Material 3 Design Kit](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/) in Figma, as a source for rebuilding the components in code.

All 31 pages of the kit are here: 297 components with 5,658 variants, plus 142 icons and 35 shapes.

Start with [`_data/index.json`](_data/index.json) for a flat list of every component, or open `components/<page>/README.md`.

## Layout

| Path | Contents |
|---|---|
| `tokens/tokens.css` | CSS custom properties: colour roles for all 32 theme modes, type scale, shape, elevation, state opacity |
| `tokens/tokens.dtcg.json` | The same tokens in design-token (DTCG) JSON, light values with dark in `$extensions` |
| `tokens/*.json` | Tables: `color`, `state-layers`, `state`, `typography`, `shape`, `elevation`, `layout`, `devices`. `figma-variables` is the untouched source |
| `components/<page>/README.md` | Per page: image, description, properties, anatomy, design tokens and motion for every component |
| `components/<page>/tokens/*.tokens.json` | Visual values only (colour, shape, type, size, spacing) per part |
| `components/<page>/specs/*.spec.json` | Everything: every layer and property for every variant |
| `components/<page>/renders/*.png` | Light: exported by Figma. `.dark`: redrawn from the spec |
| `icons/`, `shapes/` | SVG files using `currentColor` |
| [`guidelines/`](guidelines/README.md) | Usage, behaviour, accessibility and official token values from m3.material.io |
| `_data/` | Inventory, coverage, index, image comparison results |
| `_tools/` | Figma plugin, builder, renderer |

## Reading a spec

`parts` maps a layer path to its properties. A value is either constant, or depends on the listed variant axes:

```json
"container/state-layer/icon": {
  "width": 24,
  "opacity": { "by": ["State"], "values": { "Disabled": "0.38", "Enabled": null } }
}
```

- `by` is the smallest set of axes that decides the value. With two axes the keys look like `"True | Hovered"`.
- `null` means the property, or the whole layer, is absent in that variant.
- The build checks that these tables reproduce every variant exactly.
- `md.sys.color.primary@8%` is a role colour at 8% opacity. In CSS: `color-mix(in srgb, var(--md-sys-color-primary) 8%, transparent)`.
- `component` marks a nested component, `bindings` the component property that drives a layer.
- `icon` is a file name in `icons/`. Use that drawing, not a font glyph of the same name: the kit's `error` is the filled version, for example. A `-2` suffix means the kit has two drawings under one name.
- `layout.reverseZ: true` means the first child is painted on top.

## What to trust

- **Read from Figma:** sizes, spacing, radii, text metrics, colour bindings, token names, variant axes, properties, descriptions, motion durations and easings, vector paths.
- **Light images are Figma's own exports**, with 11 exceptions. Figma returned an empty image for Snackbar, Styles `.Header` and `.Shape`, the -2 and -4 density list items, and six Examples sets. Those are redrawn from the spec, and their page says so.
- **Dark images are redrawn from the spec in Chrome**, not exported by Figma. Photos show as stripes.

To test the specs, every component with a Figma image was redrawn from its spec in light mode and compared with it. Figures are the share of pixels that clearly differ, for the median variant of each component:

| Difference | Components |
|---|---|
| Under 2% | 194 |
| 2–10% | 58 |
| Over 10% | 34 |

Of the 34, 33 contain a bitmap (3D avatars, a favicon, a brand logo) that the spec does not carry. The other is Menu's small `Trailing element`, where text is a large share of the area. Several of the larger differences in the 2–10% group were checked by eye and came mostly from text smoothing and sub-pixel text position. Dark mode has no Figma image to compare with. Full results: `_data/render-verify.json`.

## Known gaps

- **Bitmaps are not included as separate files.** They are visible in the light images only.
- **Six variables come from a library outside the kit**, so only their values are known: `tokens/unresolved-variables.json`.
- **A few vector layers have no path data**, in the status bar, the device frame and seven Examples screens: `_data/render-gaps.json`.
- **Behaviour is not in Figma.** Keyboard handling, labelling and spring motion are in [`guidelines/`](guidelines/README.md).
- **Quirks in the source file are kept.** For example, a disabled selected filter chip has its label at 38% opacity but its check icon at 100%.

## Refreshing the export

The plugin only reads the document.

1. In the Figma desktop app, duplicate the kit to your drafts and open the copy. Plugins need edit access.
2. Plugins → Development → Import plugin from manifest → `design/_tools/figma-plugin/manifest.json`, then run "M3E design export".
3. Unzip the downloaded `m3e-export.zip` and run:

```sh
npm i --prefix .context/tool sharp playwright-core material-symbols @fontsource/roboto @fontsource/roboto-mono
node design/_tools/build.mjs path/to/m3e-export
node design/_tools/render.mjs path/to/m3e-export .context/tool/node_modules
node design/_tools/render.mjs path/to/m3e-export .context/tool/node_modules --verify
```

The last command repeats the comparison with Figma. After editing `extract.figma.js` or `figma-plugin/main.js`, run `node design/_tools/figma-plugin/build-plugin.mjs`.
