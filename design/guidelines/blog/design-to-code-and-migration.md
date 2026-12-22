# Design to code and migration

Moving from M2 to M3, structuring components for reuse, and handing design over to code. From the Material blog, 2020-2024.

Sources: [Migrating to Material Design 3 (2021)](https://m3.material.io/blog/migrating-material-3) · [Slots in Figma (2024)](https://m3.material.io/blog/material-3-slot-components-figma) · [Using Gemini with M3 (2024)](https://m3.material.io/blog/how-to-gemini-app-compose-material-design-3) · [10 Steps from iOS to Android (2021)](https://m3.material.io/blog/ten-steps-ios-android-design) · [The designer's toolbox (2023)](https://m3.material.io/blog/designer-toolbox-figma-android-studio-relay) · [Ravn case study (2023)](https://m3.material.io/blog/relay-ravn-case-study) · [State of Design Systems (2020)](https://m3.material.io/blog/research-state-of-design-systems-2020)

Token structure is in [foundations/design-tokens.md](../foundations/design-tokens.md).

## Colour roles, M2 to M3

From [Migrating, 2021](https://m3.material.io/blog/migrating-material-3).

| M2 | M3 |
| --- | --- |
| primary, secondary, error, surface and their on-colours | same names |
| primary-variant, secondary-variant | deprecated |
| primary-surface, on-primary-surface | surface, on-surface |
| (none) | `*-container` and `on-*-container`, tertiary, surface-variant, inverse roles, outline |

Later addition: the surface container roles. The surface tints this post describes are **replaced**; see [color-and-theming.md](color-and-theming.md#surfaces).

## Type styles, M2 to M3

| M2 | M3 |
| --- | --- |
| Headline 1 | display-small |
| Headline 2 | headline-large |
| Headline 3 | headline-medium |
| Headline 4 | headline-small |
| Headline 5 | title-large |
| Subtitle 1 | title-medium |
| Subtitle 2 | title-small |
| Body 1 | body-large |
| Body 2 | body-medium |
| Caption | body-small |
| Button | label-large |
| Overline | label-medium |
| (none) | label-small |

(same post) It maps display-large and display-medium from "Display2" and "Display3", and leaves Headline 6 out. Pick a title style for Headline 6 by its size (inferred). M3 now also has 15 emphasized styles.

## Component changes, M2 to M3

| Component | 2021 change | Since then |
| --- | --- | --- |
| Top app bar | Colour, not shadow, separates it on scroll | Still so; fills with `surface-container` |
| Navigation bar | Active item: filled icon in a pill. Inactive: outlined icon | Now the shorter flexible bar |
| FAB | Rounded rectangle; large size added | See the current FAB page |
| Button | Fully rounded | Sizes and a square shape added |
| Chip | 8dp corners instead of fully rounded | Expressive filter and input chips: 12dp unselected. Assist and suggestion chips: use extra-small buttons |

If an icon has no filled version, show the active state another way, for example a label only on the active item. ([Migrating, 2021](https://m3.material.io/blog/migrating-material-3))

## Component structure

- Give container components slots that accept any content: cards, sheets, lists, menus, toolbars. ([Slots, 2024](https://m3.material.io/blog/material-3-slot-components-figma))
- Change content through a slot instead of detaching or forking the component, so updates still arrive. (same post)
- Build the design component the way the code component works. (same post) In web components the equivalent is `<slot>` (inferred).
- Theme through roles and tokens, so one change reaches every component. ([Migrating, 2021](https://m3.material.io/blog/migrating-material-3))

## Handoff

- Give important layers and properties meaningful names. ([Designer's toolbox, 2023](https://m3.material.io/blog/designer-toolbox-figma-android-studio-relay))
- Name a version of the design file, so the definitions developers use stay stable. (same post)
- State which parts are dynamic, how they behave, and what changes in each state. These are obvious only to the designer. ([Ravn, 2023](https://m3.material.io/blog/relay-ravn-case-study))
- Agree on one structure for annotations. (same post)
- The Relay plugin itself is Android-only; only the habits carry over.

What teams ship, from the [2020 survey](https://m3.material.io/blog/research-state-of-design-systems-2020): icon library 84%, UI kit 83%, style guide 75%, code library 74%.

## Asking an AI for Material code

From [Using Gemini, 2024](https://m3.material.io/blog/how-to-gemini-app-compose-material-design-3).

- Name the version and the source: "Material Design 3", m3.material.io.
- State the platform, the context and your own level.
- Split a screen into several requests. Add an image to the text where you can.
- Check every answer against the guidelines. The sample answer suggests a bottom bar for landscape and large centred titles for tablets, which M3 does not, and the author notes that touch targets are missing.

## Coming from iOS

From [10 Steps, 2021](https://m3.material.io/blog/ten-steps-ios-android-design), with today's component names.

| iOS | Material |
| --- | --- |
| Tab bar | Navigation bar, 3 to 5 destinations |
| Navigation bar | Top app bar |
| Action or activity sheet | Bottom sheet |
| Alert | Dialog |
| Segmented control | Tabs in the post; for options, now a connected button group |

- Close full-screen views with a close icon, not the word "Cancel".
- Leave out the indicators on list rows, and use few dividers.
- Align to an 8dp grid, 4dp for type and icons. Use 16dp margins on small screens.

## Look at

- [Default card beside its slot version](../full/media/blog-material-3-slot-components-figma/image-1.png)
- [M2 chips](../full/media/blog-migrating-material-3/image-16.png) and [M3 chips](../full/media/blog-migrating-material-3/image-17.png): the 2021 change in corners.
