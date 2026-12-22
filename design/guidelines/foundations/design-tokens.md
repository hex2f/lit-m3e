# Design tokens and customization

A token is a name for a style decision with a value behind it. Components read tokens, never fixed values, so that themes can change them.

Sources: [Tokens overview](https://m3.material.io/foundations/design-tokens/overview) · [How to use tokens](https://m3.material.io/foundations/design-tokens/how-to-use-tokens) · [Customizing Material](https://m3.material.io/foundations/customization) | Tokens: [`tokens/_system.json`](../tokens/_system.json), component files in `../tokens/`

## Classes

| Class | Prefix | Holds | Points to | Changes with context |
| --- | --- | --- | --- | --- |
| Reference | `md.ref.` | Every available value: palette tones, typefaces | A fixed value, or another reference token | No |
| System | `md.sys.` | The role a value plays: colour, type, elevation, shape | A reference token where possible | Yes. Theming happens here |
| Component | `md.comp.` | The value of one part of one component | A system or reference token where possible, not a fixed value | Through the token it points to |

The site still marks component tokens as "in development". Not every detail of a component has one.

## Names

`md` . `ref` / `sys` / `comp` . purpose, from general to specific, separated by periods.

- The name describes how or where the token is used, for example `md.comp.fab.primary.container.color`.
- The name stays the same when the value changes.
- The site groups component tokens first by state (enabled, disabled, hover and so on), then by element (container, label text, icon).

### Example chains

| Component token | System | Reference | Value |
| --- | --- | --- | --- |
| `md.comp.extended-fab.secondary-container.container.color` | `md.sys.color.secondary-container` | `md.ref.palette.secondary90` | #E8DEF8 |
| `md.comp.extended-fab.secondary-container.label-text.font` | `md.sys.typescale.label-large.font` | `md.ref.typeface.plain` | Roboto |

> Conflict: one overview diagram uses `md.ref.typeface.plain-medium` ("Roboto Medium") for `label-medium.font`. The component diagram and the token files use `md.ref.typeface.plain`.

## Contexts

A context is a condition that overrides a token's default value: dark theme, dense layout, device form factor, right-to-left script. The same system token then points to another reference token. In the local JSON files, contexts appear as extra keys beside `value`: `dark`, `expressive`, `desktop`.

## Rules for components

- Read a component token first; let it fall back to its system token (inferred).
- Do not hard-code a hex value, size or font in a component.
- When several components of similar intent share a choice, use one token for it.
- Change a system token to restyle everything, a component token to restyle one component.

## Customization

- Give the app its own colour scheme. Dynamic (user-generated) schemes map onto the same roles, and your scheme is the fallback when dynamic colour is off.
- Use dynamic colour selectively if you like: a profile page can follow the user while the rest stays in brand colours.
- The colour system adjusts contrast, legibility and interaction states. Dynamic colour also works for custom, non-Material components if they use the roles.
- One source colour is enough to generate a scheme. A second and third are optional and influence the result. A brand colour can also be added as a single colour or as a full tonal palette.
- Each input colour becomes a tonal palette, and the tones fill the roles (primary, on-primary, primary container and so on).
- Key colour groups: primary, secondary, tertiary, neutral, neutral variant.

### Tools

| Tool | What it does |
| --- | --- |
| [Material Theme Builder](https://goo.gle/material-theme-builder-figma) (Figma plugin) | Generates light and dark palettes and a type scale as Figma styles. Updating values through the plugin changes colours only. "Swap" replaces the baseline styles of selected Design Kit components |
| Its Export tab | Writes a .zip for Android or Jetpack Compose. The page lists no web format there |
| [material-tokens](https://github.com/material-foundation/material-tokens) | The baseline theme as a Design System Package (DSP, JSON) |

## When tokens pay off

- Useful: new or changing products, several products or platforms, dynamic colour, later restyling.
- Less useful: an app with fixed values that will not change for a year or two, or a product without a design system.

## Look at

- [Component to value chain](../full/media/foundations-design-tokens/m2a7xj0c-tokens-comp.png): the two chains in the table above
- [Parts of a token name](../full/media/foundations-design-tokens/m4mwzkye-tokens-naming-convention.png)
- [Contexts](../full/media/foundations-design-tokens/m2a7xyeq-tokens-contexs.png): one system token, two themes
- [Roles mapped on a UI](../full/media/foundations-customization/kufivgty-3p-brand-color-mapping.png)
