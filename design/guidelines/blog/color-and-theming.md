# Colour and theming

How the colour system computes accessible schemes, and how to theme components without breaking them. From the Material blog, 2020-2024, checked against the current colour pages.

Sources: [The Science of Color & Design (2022)](https://m3.material.io/blog/science-of-color-design) · [Designing Harmony into Dynamic Color (2022)](https://m3.material.io/blog/dynamic-color-harmony) · [Tone-based Surfaces (2023)](https://m3.material.io/blog/tone-based-surface-color-m3) · [Material Theme Builder 2.0 (2023)](https://m3.material.io/blog/material-theme-builder-2-color-match) · [Compose 1.2 (2024)](https://m3.material.io/blog/material-3-compose-1-2) · [Compose 1.3 (2024)](https://m3.material.io/blog/material-3-compose-1-3) · [Android 1.11/1.12 (2024)](https://m3.material.io/blog/android-stable-release-1-12-0) · [Android 1.6.1 (2022)](https://m3.material.io/blog/android-stable-release-1-6-1) · [Android 1.5.0 (2022)](https://m3.material.io/blog/android-stable-release-1-5) · [Google Fonts dark theme (2021)](https://m3.material.io/blog/google-fonts-dark-theme) · [Theme on Android: Color (2020)](https://m3.material.io/blog/android-material-theme-color)

Current pages: [Color system](https://m3.material.io/styles/color/system/how-the-system-works) · [Color roles](https://m3.material.io/styles/color/roles) · [Advanced customizations](https://m3.material.io/styles/color/advanced/overview) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

## HCT and contrast

- Choose colours in HCT, not HSL. Hue and chroma come from the CAM16 model; tone is L* from L*a*b*. ([Science of color, 2022](https://m3.material.io/blog/science-of-color-design))
- Do not judge lightness from HSL: colours that all have HSL lightness 50 measure anywhere from 33 to 96. (same post)
- Treat contrast as a difference in tone. It holds for any pair of hues and chromas. (same post)

| Element | Minimum tone difference from its background |
| --- | --- |
| Small: under 1/4 inch or 40dp | 50 |
| Larger | 40 |

- Blend gradients in HCT to keep the middle colourful. (same post)
- Use tone together with opacity to size the scrim behind text on an image. (same post)

## From one source colour to a scheme

1. Quantize the image to a small set of colours.
2. Score them by colourfulness and share of the image; drop near-greys.
3. Take the top colour, or let the user pick, as the single source.
4. Build tonal palettes: hue and chroma stay fixed, tone varies.
5. Give each role a palette and a tone, for light and for dark.

([Science of color, 2022](https://m3.material.io/blog/science-of-color-design)). The algorithms ship as Material Color Utilities, which includes a TypeScript version.

## Surfaces

Status: current. These roles replaced the older "surface plus elevation overlay" model. ([Tone-based surfaces, 2023](https://m3.material.io/blog/tone-based-surface-color-m3))

| Old value | Use now |
| --- | --- |
| (none) | `surface-container-lowest` |
| Surface at +1 | `surface-container-low` |
| Surface at +2 | `surface-container` |
| Surface at +3 | `surface-container-high` |
| Surface at +4, +5 (deprecated) | `surface-container-highest`; `surface-container-high` or `surface-dim` where that fits better |
| Surface variant (as a fill) | `surface-container-highest` |

- Start with `surface-container` for a contained area on `surface`. Go towards `lowest` for less emphasis and `highest` for more. (same post)
- Pick a surface role for containment, not to show elevation. The roles are no longer tied to it. (same post)
- Default light surface is tone 98 (was 99), and the neutral palette has chroma 6 (was 4). Dark surfaces also became slightly darker. (same post)
- `surface-bright` is always the lightest surface; `surface-dim` is as dark as `surface` or darker. ([Android 1.12, 2024](https://m3.material.io/blog/android-stable-release-1-12-0))
- Older posts tint raised surfaces with a primary overlay ([migration guide, 2021](https://m3.material.io/blog/migrating-material-3); [dark theme tutorial, 2020](https://m3.material.io/blog/android-dark-theme-tutorial)). **Replaced** by the table above.

## Accent roles

- Use `*-fixed` and `*-fixed-dim` only where a colour must stay the same in light and dark. The component set does not use them. ([Android 1.12, 2024](https://m3.material.io/blog/android-stable-release-1-12-0))
- Do not rely on fixed roles where contrast matters: they ignore the theme. (current [roles page](https://m3.material.io/styles/color/roles))

> Conflict: the 2024 post calls the dim variants less emphasized than their base role. The current roles page calls `*-fixed-dim` the stronger, more emphasized tone. Follow the roles page.

- Use the updated, more colourful light-theme values for `on-primary-container`, `on-secondary-container`, `on-tertiary-container` and `on-error-container`. They keep accessible contrast. ([Compose 1.3, 2024](https://m3.material.io/blog/material-3-compose-1-3))

## Brand and semantic colours

- Keep colours that carry meaning (stop and go, hot and cold, transit lines). When designers replaced them with the user's scheme it looked good but the state of the UI became hard to read. ([Harmony, 2022](https://m3.material.io/blog/dynamic-color-harmony))
- Harmonize them instead: move only the **hue** towards the scheme's colour, and stop before the colour changes identity. Yellow may turn slightly green but must still read as yellow. The post gives no limit in degrees. (same post)
- Do not harmonize colours that must match something real, such as brand colours or signage. (current [advanced page](https://m3.material.io/styles/color/advanced/adjust-existing-colors))
- Harmonize when the theme is created, not each time a component needs the colour. ([Android 1.6.1, 2022](https://m3.material.io/blog/android-stable-release-1-6-1))
- Give every extra colour four roles: accent, on-accent, accent container, on-accent container. Recheck the on-colour whenever its container changes. ([Android 1.5.0, 2022](https://m3.material.io/blog/android-stable-release-1-5))
- Turn on "Color match" in Material Theme Builder when a brand colour looks washed out. It keeps the scheme closer to the input, and the input colour lands in the **container** role rather than the main accent. ([Theme Builder 2.0, 2023](https://m3.material.io/blog/material-theme-builder-2-color-match))
- Generate the medium and high contrast schemes along with light and dark. (same post)

## Rules for component code

- Reference colour roles only. Never use palette tones or hex values inside a component. ([Migrating to M3, 2021](https://m3.material.io/blog/migrating-material-3); [Theme on Android: Color, 2020](https://m3.material.io/blog/android-material-theme-color))
- Name palette colours literally and roles by purpose. ([Theme on Android: Color, 2020](https://m3.material.io/blog/android-material-theme-color))
- Derive translucent state colours from the role, so they follow the theme. (same post)
- To restyle one area, override the roles on that subtree instead of forking component styles. (same post) On the web: reassign the `--md-sys-color-*` custom properties on a wrapper (inferred).
- When you change a container role, check the matching `on-` role. (same post)

## Dark theme

The 2020-2021 recipes (`#121212`, white elevation overlays, hand-desaturated primaries) are **replaced** by the generated dark scheme. These points still hold:

- Do not use pure black as the default surface. Full contrast against bright content causes eye strain. ([Dark theme tutorial, 2020](https://m3.material.io/blog/android-dark-theme-tutorial))
- Keep large areas free of vivid colour. (same post)
- Offer a setting that overrides the system theme. (same post)
- Do not expect a one-to-one mapping from light to dark values. ([Google Fonts dark theme, 2021](https://m3.material.io/blog/google-fonts-dark-theme))
- Run the same visual regression suite once per theme. (same post)
- Recolour illustrations too: swap bright backgrounds for darker, less saturated ones. ([Award winners, 2021](https://m3.material.io/blog/mda-2021-winners))

## Look at

- [Surface role mapping](../full/media/blog-tone-based-surface-color-m3/image-2.png): old elevation surfaces on the left, new container roles on the right.
- [Harmonized yellow](../full/media/blog-dynamic-color-harmony/image-10.png): how far a hue moves towards the user colour.
- [HCT and L*a*b* side by side](../full/media/blog-science-of-color-design/image-3.png): the range of colours in each space.
