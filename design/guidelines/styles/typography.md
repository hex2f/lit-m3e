# Typography

One type scale with five roles in three sizes, each in a baseline and an emphasized version: 30 styles. Use the tokens for text in components and layouts, and free treatments only for showcase moments.

Sources: [Overview](https://m3.material.io/styles/typography/overview) · [Fonts](https://m3.material.io/styles/typography/fonts) · [Type scale and tokens](https://m3.material.io/styles/typography/type-scale-tokens) · [Applying type](https://m3.material.io/styles/typography/applying-type) · [Editorial treatments](https://m3.material.io/styles/typography/editorial-treatments) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

## Type scale

Size, line height and tracking are the same in both versions. Only the weight changes.

| Style | Size | Line height | Tracking | Baseline weight | Emphasized weight | Typeface |
| --- | --- | --- | --- | --- | --- | --- |
| `display-large` | 57 | 64 | -0.25 | 400 | 500 | brand |
| `display-medium` | 45 | 52 | 0 | 400 | 500 | brand |
| `display-small` | 36 | 44 | 0 | 400 | 500 | brand |
| `headline-large` | 32 | 40 | 0 | 400 | 500 | brand |
| `headline-medium` | 28 | 36 | 0 | 400 | 500 | brand |
| `headline-small` | 24 | 32 | 0 | 400 | 500 | brand |
| `title-large` | 22 | 28 | 0 | 400 | 500 | brand |
| `title-medium` | 16 | 24 | 0.15 | 500 | 700 | plain |
| `title-small` | 14 | 20 | 0.1 | 500 | 700 | plain |
| `body-large` | 16 | 24 | 0.5 | 400 | 500 | plain |
| `body-medium` | 14 | 20 | 0.25 | 400 | 500 | plain |
| `body-small` | 12 | 16 | 0.4 | 400 | 500 | plain |
| `label-large` | 14 | 20 | 0.1 | 500 | 700 | plain |
| `label-medium` | 12 | 16 | 0.5 | 500 | 700 | plain |
| `label-small` | 11 | 16 | 0.5 | 500 | 700 | plain |

- Baseline: `md.sys.typescale.<style>`. Emphasized: `md.sys.typescale.emphasized.<style>`. Each has parts such as `.font`, `.size`, `.line-height`, `.tracking` and `.weight`.
- Both typefaces are Roboto by default: `md.ref.typeface.brand` for large styles, `md.ref.typeface.plain` for small ones.
- `label-large` and `label-medium` also have a `.weight.prominent` of 700.
- No product needs all styles. Pick a few with clear steps between them.

> Conflict: for emphasized title-medium, title-small and the labels, the `.weight` token is 700 but the variable-font token `.wght` is 600. A second set, `md.sys.typescale.variable.*`, also uses 600.

> Conflict: the site says Roboto Flex is not yet part of the type scale. The token file has the set `md.sys.typescale.variable.*` with Roboto Flex and a tracking of 0 in every style.

### Units on the web

| Value | Rule | Example |
| --- | --- | --- |
| Font size | px ÷ 16 = rem, at a root size of 16px | 12 = 0.75rem, 24 = 1.5rem |
| Letter spacing | tracking ÷ font size | 0.2 ÷ 16 = 0.0125 |

> Conflict: the site labels the letter-spacing result `rem` for the web and `em` for Android. The formula gives `em`; as `rem` it is right only at a font size of 16px.

## Which role

| Role | For | Notes |
| --- | --- | --- |
| Display | Short, important text or numerals | Best on large screens. Expressive, script or handwritten fonts are fine. Match the optical size |
| Headline | Short, high-emphasis text on smaller screens; main passages and regions | Expressive fonts are fine if line height and tracking keep it readable |
| Title | Short, medium-emphasis text; secondary passages and regions | Be careful with expressive fonts |
| Body | Longer passages | No decorative fonts. Choose a face that reads well when small |
| Label | Text inside components, captions | Buttons use `label-large` |

## Emphasized styles

- Use them for selection, actions, headlines and unread items. Mix them with baseline styles; the two sets are made to be used together.
- They suit [badges](../components/badges.md), buttons for primary actions, [extended FABs](../components/extended-fab.md), and selected items in [lists](../components/lists.md) and [menus](../components/menus.md).
- Material components do not use them by default. Swap the baseline token for the emphasized one of the same style.
- Two reasons to switch: the text is already medium or bold and should stand out more, or its state deserves it. Both may apply.

## Colour and contrast

| Text | Contrast |
| --- | --- |
| Large (18sp and up in the site's diagram) | 3:1 |
| Small (17 and below) | 4.5:1 |

- Use `on-surface` by default, `on-surface-variant` as the quieter alternative.
- Links on a surface: `primary`, or `tertiary` for less prominence. Always underline them.

## Setting text

- On the web, the height of a text box is its line height and the text sits in the middle of it (half-leading). Measure from the box, not from the baseline.
- Specify line height, padding and the distance to the container edge. Centre text in a container instead of measuring to it.
- The baseline method, with distances from edge to baseline, is for Android and platform-neutral specs.
- For own styles, use a line height of 1.2 × size for display, headline and title, and about 1.5 × for body and label. Tighter breaks the flow, looser breaks the paragraph apart.
- Use tabular figures in tables and wherever numbers change, such as clocks. Otherwise the layout shifts.
- For icons beside text see [icons](icons.md#with-text).

> Conflict: the scale does not always follow the recommended ratios. `display-large` is 1.12, `headline-small` 1.33, `body-small` 1.33, `label-large` 1.43.

## Languages

Line height should depend on the script.

| Category | Extra height | Languages |
| --- | --- | --- |
| Small | Base | Latin except Vietnamese, Cyrillic, Greek, Hebrew |
| Medium | about 7% | Most others, including Arabic, Bangla, Chinese, Hindi, Japanese, Korean, Tamil, Thai, Vietnamese |
| Large | about 30% | Burmese, Telugu |
| Extra large | about 100% | Nastaliq |

Line heights per category, in dp (`md.ref.typeface.*.line-height`):

| Style | Small | Medium | Large | Extra large |
| --- | --- | --- | --- | --- |
| display-large | 64 | 73 | 89 | 120 |
| display-medium | 52 | 56 | 71 | 99 |
| display-small | 44 | 47 | 57 | 80 |
| headline-large | 40 | 42 | 50 | 75 |
| headline-medium | 36 | 38 | 45 | 66 |
| headline-small | 32 | 35 | 41 | 59 |
| title-large | 28 | 31 | 36 | 53 |
| title-medium | 24 | 27 | 31 | 42 |
| title-small | 20 | 23 | 26 | 36 |
| body-large | 24 | 27 | 31 | 41 |
| body-medium | 20 | 23 | 26 | 35 |
| body-small | 16 | 18 | 21 | 30 |
| label-large | 20 | 23 | 26 | 36 |
| label-medium | 16 | 18 | 21 | 30 |
| label-small | 16 | 18 | 21 | 29 |

- Default to medium and switch by the detected language.
- Components built with vertical padding should adapt. Components with a fixed height are built for small, so check them. Text overlaps where this is ignored.

> Conflict: the text says medium is about 7% taller. The tokens range from 5% (`headline-large`) to 15% (`body-medium`, `title-small`, `label-large`). Use the table.

The token export here has only the base line heights, not those of the other categories.

## Fonts

| Font | Use | Axes |
| --- | --- | --- |
| Roboto | Default | Static |
| Roboto Flex | Expressive use, as a separate font. Latin, Greek, Cyrillic | Slant, width, weight, grade, optical size. Advanced: XOPQ, YOPQ, XTRA, YTUC, YTLC, YTAS, YTDE, YTFI |
| Roboto Serif | Comfortable reading, also in interfaces | Variable, with many weights and widths. The site's axis table leaves it out |
| Roboto Mono | Code, aligned numbers | Weight, italic |
| Noto Sans | Fallback for more than 150 scripts | Width, weight, italic |

Fallback order: Roboto Flex, Roboto, Noto Sans.

## Customising

1. Change the typeface tokens `brand` and `plain`. Baseline and emphasized may use different typefaces.
2. Adjust line height and tracking. Heavier fonts may need more tracking; long ascenders and descenders need another line height.
3. Do this for both versions, and keep the emphasized styles consistent with each other, for example all wider than baseline.

- Avoid changing sizes: components can render and wrap differently.
- If you need other sizes, take them from the same scale: Major Second, ratio 1.125, base 14. Steps: 10, 11, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 51, 57, 64, 72, 81, 91, 103.
- Remove styles you do not need, and avoid sizes that are nearly the same.
- A customised scale may stop receiving token updates from Material.

## Editorial treatments

Large, free type for a showcase moment, outside the practical layout and the basic steps of a flow. Three uses:

- **Celebrate content:** the title of a photo album, a memory, an action of the user.
- **Voice of the user:** text that people style themselves, or that reacts to what they write.
- **Special function:** characters that get wider and heavier as a light gets brighter.

Rules:

- Do not use a treatment for labels or for plain information.
- Match the tone: narrow and thin for calm, bold and italic for energy.
- Make a token for each treatment and reuse it for similar moments.
- Do not mix several styles in one layout.
- Do not imitate the look of personal theming.
- Combine it with shape, colour and motion for a hero moment. See [usability and expressive design](../foundations/usability-expressive.md).

### Variable axes

| Axis | Effect | Range | Advice |
| --- | --- | --- | --- |
| Weight | Stroke thickness | Depends on the font | Very light only at large sizes: small text breaks up on low-resolution displays. Very heavy small text is hard to read |
| Grade | Thickness without changing width or line breaks | Roboto Flex: -200 to 150 | For a selected state without reflow. Negative in dark theme, where text looks heavier |
| Width | Horizontal space | Roboto Flex: 25 to 150 | Narrow for tight labels. Not wide where space is short, as in an app bar |
| Optical size | Letterforms made for a size | Literata: 7 to 72pt | Match the type size. Large optical sizes are hard to read when small |

## Web status

The baseline scale is available in Material Web. The emphasized styles are not. See [platforms](../platforms.md).

## Look at

- [Type scale](../full/media/styles-typography/macb26zl-1.png): all 30 styles, baseline and emphasized
- [Text boxes on the web](../full/media/styles-typography/macl7cnr-19.png): line height, centring, spacing
- [Measured card](../full/media/styles-typography/macl33y5-18.png): distances between text boxes
- [Script heights](../full/media/styles-typography/msnco8tv-07-3p.png): the same style in Latin and Korean
- [Reduced set](../full/media/styles-typography/mafu0asd-8.png): five sizes chosen from the scale
- [Expressive type](../full/media/building-with-m3-expressive/moi9us2w-blog9.png): photo cover, tall clock digits, serif article
