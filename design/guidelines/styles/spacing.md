# Spacing

One linear scale, based on 8dp, sets the empty space in components and layouts. For panes, grids and breakpoints see [layout](../foundations/layout.md).

Sources: [Overview](https://m3.material.io/styles/spacing/overview) · [Applying spacing](https://m3.material.io/styles/spacing/applying-spacing) · [Tokens](https://m3.material.io/styles/spacing/tokens) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

## Status

The spacing tokens are used on Jetpack Compose only. The site lists the web and Android Views as unavailable, and not every Compose component is connected yet. The values apply anywhere.

## Scale

The number in the name is the multiplier of 8dp, times 100.

| Token `md.sys.measurement.` | Value | | Token | Value |
| --- | --- | --- | --- | --- |
| `space0` | 0dp | | `space250` | 20dp |
| `space25` | 2dp | | `space300` | 24dp |
| `space50` | 4dp | | `space400` | 32dp |
| `space75` | 6dp | | `space450` | 36dp |
| `space100` | 8dp | | `space500` | 40dp |
| `space125` | 10dp | | `space600` | 48dp |
| `space150` | 12dp | | `space700` | 56dp |
| `space175` | 14dp | | `space800` | 64dp |
| `space200` | 16dp | | `space900` | 72dp |

- Replace fixed values in custom components and layouts with these tokens.
- If a value is missing, add it by the same rule: `space225` is 18dp.

## Padding, gap, margin

| Kind | Where | Use |
| --- | --- | --- |
| Padding | Inside an element, from its edge to the content | First choice |
| Gap | Between elements in a container or grid | First choice |
| Margin | Outside an element | Only for space beyond the parent's padding, or in layouts |

- Set padding and gap on the parent. Margins on children are rarely even and need more tokens.
- Positions: horizontal, vertical, leading, trailing, top, bottom. Leading and trailing swap sides in right-to-left layouts.
- In a simple component, use one horizontal and one vertical gap.
- In a complex component, name each gap after its neighbours: icon-label gap, trailing-arrow gap.
- In a layout, use margins around the page, spacers between panes, and padding and gaps inside a pane.

### Names for component attributes

- New: `padding`, `margin` or `gap` with a position, for example "medium button: leading padding".
- Old tokens end in `-space` for all three kinds: `leading-space`, `trailing-space`, `top-space`, `bottom-space`, `between-space`. The local token files still use them.

## Examples with values

| Part | Token | Value |
| --- | --- | --- |
| Small button, leading and trailing padding | `space200` | 16dp |
| Small button, top and bottom padding | `space125` | 10dp |
| Small button, icon-label gap | `space100` | 8dp |
| Wide icon button, leading padding: small / medium / large | `space175` / `space300` / `space600` | 14 / 24 / 48dp |
| Search, vertical padding | | 8dp |
| Search, horizontal gap | | 8dp |
| Search, horizontal margin | | 24dp, 12dp when focused |

> Conflict: the overview image calls a button with 24dp leading and 16dp bottom padding "small". In the tokens, 24dp is the leading space of the medium button; small has 16dp.

## Adapting

- Put the logic for form factor and density in the component's attribute, not in the system scale. The scale has no modes.
- **Form factor:** point the attribute at another token per device. In the example, the leading padding of a button is 16dp on mobile, 12dp on desktop, 24dp in a car, 16dp in XR and 16dp on TV.
- **Density:** change the vertical padding. In the example, a list item goes from 14dp at density 0 to 12, 10, 8 and 6dp at -1, -2, -3 and -4.
- **Whole product:** remap the attribute. Changing a button's vertical padding from `space125` (10dp) to `space200` (16dp) makes every default button taller.
- **Shared pattern:** if several components adapt in the same way, make a token for the pattern, for example `surface-content.padding.horizontal` for cards and sheets.
- **Text scaling:** keep the spacing unchanged when text is scaled up to 200%.

> Conflict: the form factor video labels its example "medium button" with 16dp on mobile. The medium button token is 24dp.

## Look at

- [Scale](../full/media/styles-spacing/mp46hu30-02.png): every value on a ruler
- [In components](../full/media/styles-spacing/mp46iygv-03.png): padding and gaps in an app bar and a card
- [In a layout](../full/media/styles-spacing/mp46qg1t-04.png): margin, pane padding and spacer on two panes
- [Button](../full/media/styles-spacing/mp475gv4-02.png): the token on every side and gap
- [Kinds of gap](../full/media/styles-spacing/mp46wxwi-08.png): plain gaps and gaps named after their neighbours
- Density, [video](../full/media/styles-spacing/mp47kp67-gm3-spacing-applying-02-ia-v01.mp4) and [frames](../full/media/styles-spacing/mp47kp67-gm3-spacing-applying-02-ia-v01.mp4.strip.jpg): a list item from 0 to -4
