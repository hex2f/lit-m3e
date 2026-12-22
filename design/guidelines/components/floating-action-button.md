# Floating action button (FAB)

Raised icon button for the most important action on a screen.

Sources: [Overview](https://m3.material.io/components/floating-action-button/overview) · [Specs](https://m3.material.io/components/floating-action-button/specs) · [Guidelines](https://m3.material.io/components/floating-action-button/guidelines) · [Accessibility](https://m3.material.io/components/floating-action-button/accessibility) | Tokens: [`tokens/floating-action-buttons-fabs.json`](../tokens/floating-action-buttons-fabs.json)

## Status

- Expressive (May 2025): new medium size; new primary, secondary and tertiary styles. The former tonal styles are now called primary, secondary and tertiary container.
- Not recommended: the small FAB (use a larger size) and the surface colour style. Both still have tokens.

## Use it when

- The screen has one main, constructive action: create, favourite, share, start a process.
- The action needs words: use an [extended FAB](extended-fab.md).
- Several related actions belong together: open a [FAB menu](fab-menu.md).
- Not every screen needs a FAB. Leave it out when no action stands out.

## Variants

| Size | Use for |
| --- | --- |
| FAB | Compact windows that also show other actions |
| Medium | Most cases; compact and medium windows |
| Large | Expanded windows and up |

## Anatomy

1. Container
2. Icon

## Measurements

| Attribute | FAB | Medium | Large | Small (not recommended) |
| --- | --- | --- | --- | --- |
| Container | 56 x 56dp | 80 x 80dp | 96 x 96dp | 40 x 40dp |
| Corner radius | 16dp | 20dp | 28dp | 12dp |
| Icon | 24dp | 28dp | 36dp | 24dp |

| Attribute | Value |
| --- | --- |
| Margin to the trailing edge and to the bottom edge or bar | 16dp |

## Colour and states

| Style | Container | Icon |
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
- There is no disabled state. Hide the FAB when its action is not available.

> Conflict: the text gives `primary` as an example of the state layer for the primary style. By its own rule and the tokens it is `on-primary`.

## Layout

- Compact and medium: lower trailing corner, above the [navigation bar](navigation-bar.md) or nested in a bar. Left, centre and right are all possible; test the position.
- Expanded and up: upper left, inside the [navigation rail](navigation-rail.md).
- The FAB floats above the content and is not attached to it.

## Behaviour

- **Appear**: grows from its centre. The icon may animate too.
- **Screen change**: disappears during the transition and comes back only if it fits the new screen, in the same position where possible.
- **Tabs and destinations**: fades out and back in place while the content changes. The icon can differ per destination.
- **Open**: container transform into any surface, up to the full screen, or into a FAB menu. Closing reverses it.
- **Scroll**: stays in place while content moves behind it.
- **Extended FAB**: can collapse to a FAB on scroll and expand again later.

> Conflict: the text says the extended FAB expands at the bottom of the view. The video, and the extended FAB page, show it expanding when scrolling back up.

> Conflict: the text says FABs stay in place on scroll. One video shows the FAB and the navigation bar leaving together on scroll and coming back together.

## Content

- Use a filled icon that is simple and clear without a label.
- On the web, show a [tooltip](tooltips.md) on hover and on focus.

## Do and don't

**Do**
- Show one FAB per screen, so the main action is unambiguous.
- Let the FAB disappear and return when the destination changes: it belongs to no single tab.

**Don't**
- Use it for minor or destructive actions such as archive, delete, alerts, cutting text, volume or font colour.
- Put it on a [card](cards.md) or let a [badge](badges.md) or other element cover it.
- Show notifications in it, or repeat an action found elsewhere on the screen.
- Slide it sideways with the page content: that ties it to the content.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Focus the FAB |
| Space or Enter | Activate |

- Role: button. The label describes the action, such as "Compose a new message", not the icon.
- Focus order on mobile: app bar, navigation bar, FAB.
- Icon to container contrast: at least 3:1. The container must also stand out from the surface behind it.
- Never let the FAB hide a focused element or its focus ring completely. Partial overlap is allowed.

## Look at

- [FAB size](../full/media/components-floating-action-button/mkc6fz4n-07-3p.png) and [medium size](../full/media/components-floating-action-button/mkc6gu0p-09-3p.png)
- [Large size](../full/media/components-floating-action-button/mkc6hrgc-11-3p.png)
- [States](../full/media/components-floating-action-button/mkc6fdu1-06-3p.png)
- [Open into a screen](../full/media/components-floating-action-button/mx6pifj3-gm3-button-fab-guidelines-20-v02.mp4)
- [Changing destination](../full/media/components-floating-action-button/mx6p5ui9-gm3-button-fab-guidelines-22-v02.mp4)
