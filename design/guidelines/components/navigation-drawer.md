# Navigation drawer

A side sheet with a list of app destinations, either next to the content or over it with a scrim.

Sources: [Overview](https://m3.material.io/components/navigation-drawer/overview) · [Specs](https://m3.material.io/components/navigation-drawer/specs) · [Guidelines](https://m3.material.io/components/navigation-drawer/guidelines) · [Accessibility](https://m3.material.io/components/navigation-drawer/accessibility) | Tokens: [`tokens/navigation-drawer.json`](../tokens/navigation-drawer.json)

## Status

Not recommended since M3 Expressive (May 2025). Build the expanded [navigation rail](navigation-rail.md) instead; it does nearly the same and adapts better across window sizes. Use this page only to maintain an existing drawer.

## Use it when

- An existing product has 5 or more top-level destinations, or 2 or more navigation levels.
- People move between unrelated destinations.
- New work: use an expanded navigation rail.
- Compact window with 3 to 5 destinations: use a [navigation bar](navigation-bar.md).

## Variants

| Variant | Behaviour | Windows |
| --- | --- | --- |
| Standard, permanent | Always visible, cannot be closed | Expanded, large, extra-large |
| Standard, dismissible | Menu icon opens and closes it; stays open until the icon is used again | Expanded, large, extra-large |
| Modal | Over the content with a scrim | Any; mainly compact and medium |

## Anatomy

1. Container (sheet)
2. Headline or section label (optional)
3. Icon (optional)
4. Label text
5. Active indicator
6. Badge label (optional)
7. Divider (optional)
8. Scrim (modal only)

## Measurements

| Attribute | Value |
| --- | --- |
| Container height | 100% |
| Container width | 360dp |
| Corners | 16dp on the trailing side, 0 on the leading side |
| Active indicator | 336x56dp, corner 28dp |
| Indicator to container edge | 12dp each side |
| Indicator edge to icon | 16dp |
| Content to container edge | 28dp left and right |
| Icon | 24dp |
| Icon to label | 12dp |
| Label to badge text | 12dp min |
| Badge text to indicator end | 24dp |
| Space between items | 0dp |
| Divider | inset 28dp, 16dp above it |
| Headline | title-small |
| Label, badge label | label-large |
| Elevation | standard level 0, modal level 1 |

## Colour and states

- Modal container: surface-container-low. Standard container: surface.
- Active item: indicator secondary-container; icon and label on-secondary-container.
- Inactive item, headline: on-surface-variant.
- Hover 8%, focus 10%, pressed 10%, inside the indicator shape.
- Scrim: token gives neutral-variant 20 at 40%; the page names the scrim role.

> Conflict: the page lists only surface-container-low for the container; tokens use surface for the standard drawer.

> Conflict: active badge label is on-secondary-container on the page, on-surface-variant in tokens.

## Layout

- Attach the drawer to the start edge: left in LTR, right in RTL.
- A modal drawer does not change the layout grid. A standard drawer sits beside the content.
- Use one navigation component per screen. Exception: a rail with a menu icon may open a modal drawer, which may repeat the rail's destinations if the levels are clearly separated.
- Replace a rail with a drawer, or the reverse, with a transition when the window changes.
- On web, below 320 CSS px wide, swap the drawer for a navigation bar.
- Put frequent destinations first and group related ones.

## Behaviour

- A modal drawer opens only from an action outside it, such as a menu icon.
- Close a modal drawer by choosing an item, tapping the scrim, or swiping towards its edge.
- Enter and exit: in the video the sheet slides in from the start edge while the scrim fades in, and reverses on close.
- The drawer scrolls on its own; page content stays still.
- On selection the icon changes from outlined to filled, the indicator appears in place and a ripple passes through it.

## Content

- Keep labels short. Truncate a label that is too long; do not wrap or shrink it.
- Put icons before the label. Give icons to all destinations or to none.
- Use short section labels for groups.

## Do and don't

Do
- Separate groups with a divider; it shows structure.
- Use familiar icons; people recognise them faster.

Don't
- Put a divider between single destinations; it adds noise.
- Show a drawer together with a navigation bar; two navigation components compete.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves focus to the first destination |
| Arrow keys | Move between destinations |
| Space or Enter | Selects the destination; focus moves to the new section if there is one |

- Role shown in the source: tab. Accessible name: the visible label.
- Give vague labels a fuller accessible name: "Recents" becomes "Recent images".
- Change the icon to filled for the active item, so the state does not depend on colour alone.

## Look at

- [Sizes](../full/media/components-navigation-drawer/mobmv0i5-4-3p.png)
- [Padding](../full/media/components-navigation-drawer/ma6bb7nw-5-3p.png)
- [States](../full/media/components-navigation-drawer/ma77ejxi-3b-3p.png)
- [Open and close motion](../full/media/components-navigation-drawer/lwoqk3j4-gm3-components-navdrawer-guidelines-3-v01.mp4)
