# Navigation bar

A bar at the bottom of the window for switching between three to five top-level destinations on phones and tablets.

Sources: [Overview](https://m3.material.io/components/navigation-bar/overview) · [Specs](https://m3.material.io/components/navigation-bar/specs) · [Guidelines](https://m3.material.io/components/navigation-bar/guidelines) · [Accessibility](https://m3.material.io/components/navigation-bar/accessibility) | Tokens: [`tokens/navigation-bar.json`](../tokens/navigation-bar.json)

## Status

- Build the flexible navigation bar (May 2025). It is 64dp high and supports horizontal items.
- The baseline bar (80dp) is no longer recommended.
- Active label colour changed to secondary (the page says from on-surface-variant; the baseline tokens use on-surface).
- Tokens: `nav-bar.*` is flexible, `navigation-bar.*` is baseline.

## Use it when

- The product has 3 to 5 equal, top-level destinations and runs in a compact or medium window.
- Fewer than 3 destinations: use [tabs](tabs.md).
- More than 5: use tabs, or a modal expanded [navigation rail](navigation-rail.md) behind a menu icon.
- Expanded window or larger, or desktop: use a navigation rail or tabs.
- Related content inside one page: use tabs.
- Single tasks, such as reading one email: do not use a navigation bar.

## Variants

| Variant | Items | Window |
| --- | --- | --- |
| Flexible, vertical items (default) | Icon with label below; indicator behind the icon | Compact |
| Flexible, horizontal items | Icon and label side by side inside the indicator | Medium |
| Baseline | Vertical items only, 80dp | Not recommended |

## Anatomy

1. Container
2. Icon
3. Label text
4. Active indicator
5. Small badge (optional)
6. Large badge with label (optional)

## Measurements

Flexible bar:

| Attribute | Value |
| --- | --- |
| Container height | 64dp |
| Container width | 100% of the window |
| Container corner | 0 |
| Icon | 24dp |
| Label | label-medium |
| Space between items | 0 |
| Vertical item: top and bottom padding | 6dp |
| Vertical item: indicator | 56x32dp, corner 16dp |
| Vertical item: indicator to label | 4dp |
| Vertical item: width | equal share of the container |
| Horizontal item: top and bottom padding | 12dp |
| Horizontal item: indicator height | 40dp, corner 20dp |
| Horizontal item: indicator leading and trailing padding | 16dp |
| Horizontal item: icon to label | 4dp |
| Horizontal item: width | fixed; spare space goes to the bar ends |

Baseline bar:

| Attribute | Value |
| --- | --- |
| Container height | 80dp |
| Top padding | 12dp |
| Bottom padding | 16dp |
| Indicator | 64x32dp, corner 16dp |
| Indicator to label | 4dp |
| Icon | 24dp |
| Small badge | 6dp |
| Large badge | 16dp high |
| Target | equal width, full bar height; a gap is drawn between targets without a value |

## Colour and states

- Container: surface-container.
- Active: icon on-secondary-container, label secondary, indicator secondary-container.
- Inactive: icon and label on-surface-variant.
- State layer: indicator shape only. Hover 8%, focus 10%, pressed 10%.
- Hover on an inactive item shows an indicator-shaped state layer behind the icon.
- Baseline active label: on-surface.
- Do not use several colours or low-contrast colours for items.

> Conflict: the page says the bar has no shadow; tokens set elevation level 2 for both bars.

> Conflict: baseline container is surface on the page, surface-container in tokens.

## Layout

- Fix the bar to the bottom of the window at full width. Centre the items.
- Compact: navigation bar, or a modal rail.
- Medium: navigation bar with horizontal items if height matters more, navigation rail if width matters more.
- Expanded and larger: switch to a navigation rail.
- Horizontal items keep the same width and spacing in wider windows; only the outer margins grow.
- Place a FAB above the bar at the trailing side. Never on top of it.
- Dialogs, bottom sheets, drawers and the on-screen keyboard may cover the bar for a while. Nothing may cover it permanently.

## Behaviour

- One destination is always active.
- On selection: the icon changes from outlined to filled and the indicator grows from the centre of the icon, on the horizontal axis only. In the video it slightly overshoots its width and settles; the old indicator shrinks and fades.
- A ripple passes through the indicator on tap or click, on active and inactive items.
- Change pages with a top-level transition: page content cross-fades and the bar stays still.
- Either restore each destination's state (scroll, tab, search) or reset it. Restore it when people switch often.
- Tap on the active item: scroll the page to the top.
- Do not switch destinations by swiping.
- Scrolling down may slide the bar off the bottom edge; scrolling up brings it back. Do not hide it when a screen reader is active.

## Content

- Label every item, with 1 or 2 words.
- Do not truncate, wrap or shrink labels at default text size.
- Use a filled icon for the active item and outlined icons for the others. If there is no filled version, use a semibold icon.
- Badges overlap the top-trailing corner of the icon in both layouts. Small: something is new. Large: how many.

## Do and don't

Do
- Keep the same destinations in the same place on every screen, so people can learn them.
- Show the indicator on the active item only, so the current page is clear.

Don't
- Scroll the bar or let items run off screen; destinations have fixed positions.
- Use horizontal items in compact windows; they do not fit.
- Remove labels; icons alone are ambiguous.
- Put more than 5 items in the bar; translated labels collide.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves between items |
| Space or Enter | Selects the focused item |

- Initial focus goes to the first item.
- Role shown in the source: Tab. Accessible name: the destination name.
- If the visible label is vague, give a fuller accessible name: "Library" becomes "Music library".
- Icons need at least 3:1 contrast with the container, active and inactive.
- Larger text: let the bar grow in height and keep the padding. Labels may then wrap. Show the full label up to 2x text size; above that it may truncate.

## Look at

- [Flexible bar measurements](../full/media/components-navigation-bar/ma3ovtkk-5.png): both item layouts.
- [Bar and item widths](../full/media/components-navigation-bar/ma3owffv-6.png): how spare width is used.
- [States](../full/media/components-navigation-bar/mah8b097-3.png)
- [Indicator motion](../full/media/components-navigation-bar/malof0yh-gm3-expressive-navbar-guidelines-34-ia-v01.mp4)
- [Bar to rail across window sizes](../full/media/components-navigation-bar/malo6njn-gm3-expressive-navbar-guidelines-responsive-layout-27-ia-v04.mp4)
- [Baseline measurements](../full/media/components-navigation-bar/mamkf93e-12-3p.png)
