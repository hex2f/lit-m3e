# Typography, readability and icons

Research on text grade and size, variable font axes, font loading, and icon states. From the Material blog, 2020-2024.

Sources: [Adjusting Grade for Mode (2022)](https://m3.material.io/blog/readability-research) · [Designing Text for the People Who Read It (2021)](https://m3.material.io/blog/designing-text-visual-acuity-research) · [Roboto Flex (2022)](https://m3.material.io/blog/roboto-flex) · [Roboto Serif (2022)](https://m3.material.io/blog/roboto-serif) · [More accessible text (2023)](https://m3.material.io/blog/how-to-make-text-more-accessible) · [Atkinson Hyperlegible (2022)](https://m3.material.io/blog/atkinson-hyperlegible-design) · [SIL typefaces (2023)](https://m3.material.io/blog/sil-typefaces) · [Readex Pro (2023)](https://m3.material.io/blog/readex-pro-legibility-arabic-type-design) · [Reduce reflow (2021)](https://m3.material.io/blog/reduce-reflow-with-web-fonts) · [Easier to get Google Fonts (2024)](https://m3.material.io/blog/get-google-fonts-update) · [Material Symbols (2022)](https://m3.material.io/blog/introducing-symbols) · [Redesigning Material.io (2022)](https://m3.material.io/blog/material-io-redesign)

Current pages: [Typography](https://m3.material.io/styles/typography/overview) · [Icons](https://m3.material.io/styles/icons/overview) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

Type scale: use the current 30 styles (15 baseline, 15 emphasized). The M2 type posts of 2020 and the 15-style list in the [2022 Compose post](https://m3.material.io/blog/material-3-compose-stable) are **replaced** by it.

## Grade in light and dark mode

Study: 184 people read two-word phrases, then retyped them. ([Adjusting Grade for Mode, 2022](https://m3.material.io/blog/readability-research))

- Keep the default grade (0) in both modes. At the default there was no significant difference in readability between light and dark.
- Do not raise grade above 0 to make text faster to read. The gain was not significant.
- Avoid very low grade (towards -200) for reading text in light mode. Reading took 1.92 s at grade 150 and 2.02 s at -112.5.
- In dark mode, choose grade by look. It had no significant effect.
- If light mode uses maximum grade, dark mode needs a grade near the minimum for equal reading speed, and the two modes will then look different.
- Do not stretch these results to long paragraphs. Only short phrases were tested.

> Conflict: one figure caption says the low-to-high difference was found in dark mode. The text and the graph show it in light mode.

Grade changes stroke thickness without changing letter widths, so text does not reflow.

- Use grade, not weight, for hover and press feedback on labels. ([Redesigning Material.io, 2022](https://m3.material.io/blog/material-io-redesign))

## Text size and viewing distance

All from [Designing Text, 2021](https://m3.material.io/blog/designing-text-visual-acuity-research). Heights and distances are in mm.

| Need | Formula |
| --- | --- |
| Visual angle | `a = 2 * atan(h / (2 * d))` |
| Same apparent size at another distance | `h2 = h1 * d2 / d1` |
| Acuity needed to read it, as 20/x | `x = (h / tan(5/60 deg)) * (20 / d)` |

| Text | Distance | Result |
| --- | --- | --- |
| 14pt Roboto (4.94mm) | 35cm, a typical phone distance | 0.8086 degrees, about 20/190 |
| 8pt Roboto (2.82mm) | 35cm | about 20/110 |
| 14pt, kept equally large | 100cm | must be 14.11mm tall |
| 14pt, read with 20/40 vision | up to 1698mm | the furthest legible distance |

- Scale text in proportion to viewing distance for TVs, kiosks and other far screens.
- Read these as limits of legibility, not as recommended minimum sizes.

> Conflict: the post's own formula gives about 20/194 for 14pt at 35cm; it states 20/190. It also prints "35m" once where 35cm is meant.

## Choosing a typeface

- Check the pairs people confuse: `B 8`, `I l 1 i j`, `b d p q`, `n u`, and `rn` against `m`. ([Atkinson, 2022](https://m3.material.io/blog/atkinson-hyperlegible-design); [SIL, 2023](https://m3.material.io/blog/sil-typefaces); [Shantell Sans, 2023](https://m3.material.io/blog/shantell-martin-variable-font))
- Prefer open shapes in `c` and `e`, and room above letters for diacritics. ([SIL, 2023](https://m3.material.io/blog/sil-typefaces))
- Families named for legibility: Andika, Atkinson Hyperlegible, Lexend, Readex Pro, BIZ UD (Japanese), Noto, Shantell Sans. ([More accessible text, 2023](https://m3.material.io/blog/how-to-make-text-more-accessible))
- Judge a family by legibility, weights, language support and behaviour at every size you use. ([Designing a theme: Typography, 2020](https://m3.material.io/blog/design-material-theme-type))
- Pair two families that share features, or that clearly contrast. ([Font pairings, 2022](https://m3.material.io/blog/google-fonts-pairing-figma))
- For Arabic, allow more vertical space for deep descenders. ([Readex Pro, 2023](https://m3.material.io/blog/readex-pro-legibility-arabic-type-design))
- Do not promise that wider letters improve reading. The Readex Pro post says Google has not tested that claim. (same post)
- Use Noto for scripts your main font lacks, so weights match within a line. ([Noto, 2021](https://m3.material.io/blog/noto-announcement); [Localization, 2021](https://m3.material.io/blog/localization-principles-techniques))

## Variable font axes

| Axis | Effect | Use |
| --- | --- | --- |
| `wght` | Stroke weight, up to 1000 in Roboto Flex | Hierarchy |
| `wdth` | Letter width | Fit, expression |
| `opsz` | Drawing tuned to the size, up to 144 in Roboto Flex | Leave automatic |
| `GRAD` | Thickness without a width change | States, dark backgrounds |
| `slnt` | Slant; Roboto Flex has no italic axis | Emphasis |
| `XTRA` | Counter width | Justified text |
| `YOPQ` | Thin strokes | Legibility at small sizes |
| `YTLC` `YTUC` `YTAS` `YTDE` `YTFI` | Heights of lowercase, capitals, ascenders, descenders, figures | Matching two fonts |

([Roboto Flex, 2022](https://m3.material.io/blog/roboto-flex))

> Conflict: the post counts 12 axes, seven of them parametric. The current [fonts page](https://m3.material.io/styles/typography/fonts) also lists `XOPQ` (thick stroke).

- Keep `font-optical-sizing: auto`; every major browser does it by default. ([Roboto Serif, 2022](https://m3.material.io/blog/roboto-serif))
- Request tabular figures for tables, timers and counters. Roboto Flex defaults to proportional ones. ([Roboto Flex, 2022](https://m3.material.io/blog/roboto-flex)) In CSS: `font-variant-numeric: tabular-nums` (inferred).

> Conflict: at small optical sizes, the Roboto Serif post describes **lower** stroke contrast and the [2023 post](https://m3.material.io/blog/how-to-make-text-more-accessible) **higher**. Both agree on wider spacing and more open shapes.

## Loading web fonts

- Put the font links straight after `<meta charset>` at the top of `<head>`. ([Reduce reflow, 2021](https://m3.material.io/blog/reduce-reflow-with-web-fonts))
- Preconnect to `https://fonts.googleapis.com` and to `https://fonts.gstatic.com`, the second with `crossorigin`. (same post)
- Set `display` deliberately (same post):

| Value | Layout shift | Font shown |
| --- | --- | --- |
| `optional` | Least | Many visitors never see it |
| `fallback` | Medium | If it arrives soon after first paint |
| `swap` | Most | For most visitors |

- Adjust the metrics of the fallback font so the swap moves less. (same post)
- Check which axes your request returns. The Google Fonts embed code now includes the full `wght` and `opsz` ranges; other axes stay at their default unless you ask. ([Google Fonts update, 2024](https://m3.material.io/blog/get-google-fonts-update))
- Drop static styles you do not use. (same post)
- Recolour multi-colour (COLRv1) fonts with `font-palette` and `@font-palette-values`. ([Color fonts, 2022](https://m3.material.io/blog/color-fonts-are-here))

## Icons

- Use grade 0 for dark icons on light and -25 for light icons on dark, because light shapes look heavier. ([Material Symbols, 2022](https://m3.material.io/blog/introducing-symbols); still on the current [icons page](https://m3.material.io/styles/icons/applying-icons))
- Match icon grade and weight to the text beside it. (same post)
- Set `opsz` to the displayed size so the stroke stays in proportion. (same post)
- Fill the icon when its item is selected. (same post)
- To add feedback beyond colour, raise icon weight on hover and lower it on press. ([Redesigning Material.io, 2022](https://m3.material.io/blog/material-io-redesign))
- Choose one style: outlined for dense UI, rounded for heavier type and round logos, sharp for rectangular brands. ([Material Symbols, 2022](https://m3.material.io/blog/introducing-symbols))
- When drawing an icon, start from the keyline shapes, remove detail until it survives a squint, and check its meaning in other cultures. ([Sehee Lee interview, 2022](https://m3.material.io/blog/material-icons-sehee-lee-interview))
- The static [Material Icons font (2021)](https://m3.material.io/blog/google-fonts-material-icons) is **replaced** by Material Symbols.

## Look at

- [Reading time by grade](../full/media/blog-readability-research/image-3.png): dark mode stays roughly level; light mode gets faster as grade rises.
- [Icon grade on light and dark](../full/media/blog-introducing-symbols/image-3.png): the red outline marks how much the light-on-dark half is thinned.
- [Roboto and Roboto Flex at falling sizes](../full/media/blog-roboto-flex/image-11.png): Roboto mixes weights across the scale; Flex keeps an even look.
