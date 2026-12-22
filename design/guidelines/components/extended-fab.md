# Extended FAB

Floating action button with a text label for the most important action on a screen.

Sources: [Overview](https://m3.material.io/components/extended-fab/overview) · [Specs](https://m3.material.io/components/extended-fab/specs) · [Guidelines](https://m3.material.io/components/extended-fab/guidelines) · [Accessibility](https://m3.material.io/components/extended-fab/accessibility) | Tokens: [`tokens/extended-fab.json`](../tokens/extended-fab.json)

## Status

- Expressive (May 2025): small, medium and large, matching the [FAB](floating-action-button.md) sizes.
- Not recommended: the baseline extended FAB (use small) and the surface colour style.

## Use it when

- An icon alone does not explain the main action, or the action needs more emphasis than a FAB.
- A long scrolling page needs the action at hand all the time, such as checkout or publish.
- One option among several, such as "Finish setup" next to "Back": use a filled [button](buttons.md).

## Variants

- **Size**: small, medium, large. Compact with one prominent action: large can fit. Larger windows: medium or large.
- **Icon**: optional. The label is not.
- **Colour**: six styles with equal contrast; choose by look.

## Anatomy

1. Container
2. Label text
3. Icon (optional)

## Measurements

| Attribute | Small | Medium | Large | Baseline |
| --- | --- | --- | --- | --- |
| Height | 56dp | 80dp | 96dp | 56dp |
| Corner radius | 16dp | 20dp | 28dp | 16dp |
| Icon | 24dp | 28dp | 36dp | 24dp |
| Start padding | 16dp | 26dp | 28dp | 16dp |
| End padding | 16dp | 26dp | 28dp | 20dp (token); table says 16dp |
| Icon to label | 8dp | 12dp | 16dp | 12dp |
| Label style | title medium | title large | headline small | label large |

| Attribute | Value |
| --- | --- |
| Width | Follows the content, 80dp minimum |
| Margin to the window edge or the bar below | 16dp |

## Colour and states

| Style | Container | Icon and label |
| --- | --- | --- |
| Primary container (default) | `primary-container` | `on-primary-container` |
| Secondary container | `secondary-container` | `on-secondary-container` |
| Tertiary container | `tertiary-container` | `on-tertiary-container` |
| Primary | `primary` | `on-primary` |
| Secondary | `secondary` | `on-secondary` |
| Tertiary | `tertiary` | `on-tertiary` |

| State | State layer | Elevation |
| --- | --- | --- |
| Enabled | - | Level 3 |
| Hovered | 0.08 | Level 4 |
| Focused | 0.1, plus focus ring | Level 3 |
| Pressed | 0.1, ripple | Level 3 |

- The state layer has the same colour as the icon.

> Conflict: the text gives `primary` as an example of the state layer for the primary style. By its own rule and the tokens it is `on-primary`.

## Layout

- Compact and medium: at the bottom, centred or at the trailing edge.
- Expanded and up: bottom right in LTR and RTL, or at the top of the expanded [navigation rail](navigation-rail.md).
- In a collapsed rail use a FAB; it becomes extended when the rail opens.
- The container hugs its content. Never give it a fixed width.
- **RTL**: mirror the inside. The icon goes to the right of the label.

## Behaviour

- **Appear**: the surface expands into place (enter and exit). When the destination changes, label, icon and width change in the same place.
- **Scroll**: scrolling down collapses it to a FAB, scrolling up expands it again. The trailing edge stays put: the container narrows towards it, the icon ends up centred and the label fades out.
- **FAB to extended**: container widens, icon moves to the start, label fades in.
- **Window size**: the same change may happen when space gets tight.
- **Open**: container transform into any surface, up to the full screen.

## Content

- One or two words that name the action. Leave room for longer translations.
- Icon and label must express one purpose, such as a pencil with "Compose".

## Do and don't

**Do**
- Show one per screen.
- Place it above bars, on the page itself.

**Don't**
- Wrap or truncate the label: shorten it.
- Leave out the label: then it is a FAB.
- Put it on a toolbar, card, dialog or other container: it disturbs the layering.
- Put it in the upper half of a mobile screen: it gets in the way of reading.
- Combine it with a floating [toolbar](toolbars.md): only a FAB may go there.
- Let it cover another control.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Focus the extended FAB |
| Space or Enter | Activate |

- Put it early in the focus order. On mobile: app bar, navigation bar, then the extended FAB, skipping other content.
- Large web screens: the upper left (expanded rail) is quicker to reach for screen readers. Small windows: lower right.
- Icon and label are one focusable element. No [tooltip](tooltips.md).
- The accessible name starts with the first word of the visible label, for example "Create" and "Create a new invite".

## Look at

- [Measurements](../full/media/components-extended-fab/ma3rj563-07-3p.png): all three sizes.
- [Margins](../full/media/components-extended-fab/ma3rjn8g-08-3p.png)
- [States](../full/media/components-extended-fab/maljqck5-06-3p.png)
- [Scrolling](../full/media/components-extended-fab/m0e6x271-efab-d.mp4): collapse and expand.
- [FAB and extended FAB](../full/media/components-extended-fab/m23g6lbk-efab-e-1.mp4): change with window size.
