# Material 3 Expressive design reference

Extracted from the [Material 3 Design Kit](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/) in Figma, as a source for rebuilding the components in code.

**This export is incomplete.** 14 of 31 pages are here. The Figma MCP monthly quota ran out partway through. See [Coverage](#coverage) and [Finishing the export](#finishing-the-export).

## Layout

| Path | Contents |
|---|---|
| `tokens/tokens.css` | CSS custom properties: colour roles for all 32 theme modes, type scale, shape, elevation |
| `tokens/tokens.dtcg.json` | The same tokens in design-token (DTCG) JSON, light values with dark in `$extensions` |
| `tokens/*.json` | Raw tables: `color`, `state-layers`, `typography`, `shape`, `elevation` |
| `components/<page>/README.md` | Per page: render, description, properties, anatomy, design tokens and motion for every component |
| `components/<page>/tokens/*.tokens.json` | Visual values only (colour, shape, type, size, spacing) per part |
| `components/<page>/specs/*.spec.json` | Everything: every layer and property for every variant |
| `components/<page>/renders/*.png` | Light and `.dark` renders of every variant |
| `_data/` | Full component inventory, coverage, index, known render gaps |
| `_tools/` | Extractor, Figma plugin, builder, renderer |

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
- `component` marks a nested component, `icon` a Material Symbols name (`_filled` means `FILL 1`), and `bindings` the component property that drives a layer.
- `layout.reverseZ: true` means the first child is painted on top.

## What to trust

- **Exact, read from Figma:** sizes, spacing, radii, text metrics, colour bindings, variant axes, properties, descriptions, motion durations and easings.
- **Names inferred from values:** type scale, shape corner, elevation level and state opacity names. The variables' own names were not read, so they were matched to Material's published scales. Entries in `typography.json` are flagged `inferredName`.
- **Renders are reconstructions, not Figma exports.** They are redrawn from the specs in Chrome and have not been compared with Figma. Photos show as stripes. Dashed red boxes are vector shapes whose path data is missing (listed in `_data/render-gaps.json`); this affects wavy and circular progress, and the loading indicator shapes.
- **Nested components from missing pages** (mostly buttons and icon buttons) are marked `unresolved`, with a best guess at the name.
- **Quirks in the source file are kept as they are.** For example, a disabled selected filter chip has its label at 38% opacity but its check icon at 100%.

## Coverage

| Status | Pages |
|---|---|
| Complete (123 components, 887 variants) | App bars, Badges, Cards, Carousel, Checkboxes, Chips, Date & time pickers, Dialogs, Dividers, Loading & progress, Menu, Navigation, Radio button, Scroll fields |
| Missing, components | Buttons (including icon, split, toggle, FAB and button groups), Lists, Search, Sheets, Sliders, Snackbar, Switch, Tabs, Text fields, Toolbars, Tooltips |
| Missing, supporting | Avatars, Icons, Shape, Styles, Utilities, Examples |

Every missing component is still listed with its Figma id and variant count in `_data/inventory.json`.

## Finishing the export

The included plugin reads the whole file and real Figma renders through the normal Plugin API, so it uses no MCP quota. It never edits the document. It has been tested against a mock document only, not in Figma itself.

1. In the Figma desktop app, duplicate the kit to your drafts and open the copy. Plugins need edit access.
2. Plugins → Development → Import plugin from manifest → `design/_tools/figma-plugin/manifest.json`, then run "M3E design export".
3. Unzip the downloaded `m3e-export.zip` and run:

```sh
node design/_tools/build.mjs path/to/m3e-export
```

This fills in the missing pages, vector paths, icon and shape SVGs, true variable names and Figma renders. To redraw the light and dark reconstructions as well:

```sh
npm i --prefix .context/tool playwright-core material-symbols @fontsource/roboto
node design/_tools/render.mjs path/to/m3e-export .context/tool/node_modules
```

After editing `extract.figma.js` or `figma-plugin/main.js`, run `node design/_tools/figma-plugin/build-plugin.mjs`.
