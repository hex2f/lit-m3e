# FAB menu

Opens from a FAB and shows two to six related actions floating on the screen.

Sources: [Overview](https://m3.material.io/components/fab-menu/overview) · [Specs](https://m3.material.io/components/fab-menu/specs) · [Guidelines](https://m3.material.io/components/fab-menu/guidelines) · [Accessibility](https://m3.material.io/components/fab-menu/accessibility) | Tokens: [`tokens/fab-menu.json`](../tokens/fab-menu.json)

## Status

- New in expressive (May 2025). Replaces the speed dial and stacked small FABs.

## Use it when

- A [FAB](floating-action-button.md) stands for one action with several closely related forms, such as "Share".
- One action: use the FAB alone.
- FAB next to a [toolbar](toolbars.md) or [navigation rail](navigation-rail.md): do not use a FAB menu. It would be too much at once.
- On the web: keep the FAB but open a [menu](menus.md) instead, as other desktop apps do.

## Variants

One size for every FAB size, in three colour sets.

## Anatomy

1. Close button (replaces the FAB)
2. Menu items: icon and label

## Measurements

| Attribute | Value |
| --- | --- |
| Close button | 56x56dp, circle, always |
| Close icon | 20dp |
| Item height | 56dp |
| Item shape | Fully rounded |
| Item side padding | 24dp |
| Item icon | 24dp |
| Icon to label | 8dp |
| Item label style | title medium |
| Between items | 4dp |
| Last item to close button | 8dp |
| Number of items | 2 to 6 |
| Item width | Follows the content |

| Opened from | Side margin | Space below the close button |
| --- | --- | --- |
| FAB (56dp) | 16dp | 16dp |
| Medium FAB | 16dp | 40dp |
| Large FAB | 16dp | 56dp |

- The top trailing corner of the FAB is the anchor. That is why the close button sits higher after a larger FAB.
- Large and extra-large windows: margins of 24dp instead of 16dp.
- Web: 4dp between the FAB and the menu is recommended.

## Colour and states

| Set | Close button | Items | Use with FAB style |
| --- | --- | --- | --- |
| Primary | `primary`, `on-primary` | `primary-container`, `on-primary-container` | Primary or primary container |
| Secondary | `secondary`, `on-secondary` | `secondary-container`, `on-secondary-container` | Secondary or secondary container |
| Tertiary | `tertiary`, `on-tertiary` | `tertiary-container`, `on-tertiary-container` | Tertiary or tertiary container |

| State | State layer (icon colour) | Close button elevation | Item elevation |
| --- | --- | --- | --- |
| Enabled | - | Level 3 | Level 0 |
| Hovered | 0.08 | Level 4 | Level 4 |
| Focused | 0.1, plus focus ring | Level 3 | Level 3 |
| Pressed | 0.1, ripple | Level 3 | Level 3 |

> Conflict: the tokens raise items on hover, focus and press; the state diagram draws items without any shadow.

## Layout

- Trailing edge of the window, with items aligned to that edge. In RTL that is the left, with icon and label mirrored.
- Keep it anchored to the same corner in every window size. Use larger FABs in larger windows.

## Behaviour

- **Open**: the FAB shrinks and rounds into the close button, held at its top trailing corner, and the plus changes into a cross. The items fade in and widen from the trailing edge, starting at the bottom.
- **Close**: the reverse.
- **Scroll**: if the window is too low, the items scroll behind the close button. The button stays in place, on top.
- **Choose**: an item may grow into any surface, including the full screen (container transform). When that closes, the FAB returns.

## Content

- Every item has a label. Keep the icon as well: it tells the items apart.

## Do and don't

**Do**
- Keep padding equal for all items.

**Don't**
- Open it from an [extended FAB](extended-fab.md) or any other component.
- Mix unrelated actions.
- Remove labels, truncate them or give items a fixed or equal width.
- Change the round shapes.

> Conflict: the web specification picture opens the menu from a button with a label, which looks like an extended FAB. The text forbids that.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Next element |
| Space or Enter | Activate the button or item |

- After opening, focus stays on the close button. It then goes to the top item and moves down.
- Close button: role button, name "Toggle menu", state expanded or collapsed (described for Android).
- Items: role button, name equal to the visible label.
- Web: follow the FAB and [menu](menus.md) rules. The FAB's name describes the menu it opens.
- All parts exceed the 48dp minimum target.
- Never cover a focused control and its focus ring completely. Partly is acceptable while the ring is visible.

## Look at

- [Measurements](../full/media/components-fab-menu/ma3qcpur-08-3p.png)
- [Position after a large FAB](../full/media/components-fab-menu/ma3qjff7-14-3p.png)
- [States of an item](../full/media/components-fab-menu/ma3q8bqk-07-3p.png)
- [Web version](../full/media/components-fab-menu/mn7ox1xs-04-3p.png)
- [Opening](../full/media/components-fab-menu/m23g9t73-fab-menu-a-1.mp4): FAB to close button.
- [Scrolling](../full/media/components-fab-menu/m0fevuhp-fab-menu-b.mp4): items behind the close button.
