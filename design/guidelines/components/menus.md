# Menus

A temporary list of actions or choices that opens in front of the UI from a trigger element.

Sources: [Overview](https://m3.material.io/components/menus/overview) · [Specs](https://m3.material.io/components/menus/specs) · [Guidelines](https://m3.material.io/components/menus/guidelines) · [Accessibility](https://m3.material.io/components/menus/accessibility) | Tokens: [`tokens/menus.json`](../tokens/menus.json)

## Status

- Vertical menu is the Expressive menu (November 2025). Use it for new designs.
- Baseline menu still works but has no Expressive shapes, colour styles, selection states or motion.
- Google's own web library has no gaps. On web the source tells you to separate items with a divider. A component that implements gaps goes beyond the official web support.
- "Dropdown" and "exposed dropdown" menus are one component; only the trigger differs.

## Use it when

- Extra actions are needed for a short time: overflow menu, select, text field dropdown, context menu.
- Space is too tight for radio buttons or chips.
- Actions must stay visible: use a [toolbar](toolbars.md).
- Compact window with many items or long labels: consider a [bottom sheet](bottom-sheets.md).

## Variants

| Axis | Options |
| --- | --- |
| Variant | Vertical (Expressive), baseline |
| Colour | Standard (surface based, low emphasis), vibrant (tertiary based, high emphasis, use sparingly) |
| Layout | Standard (one container), grouped (gap or divider) |
| Selection | None, single-select, multi-select |
| Nesting | Submenu, best on large screens |

## Anatomy

1. Container
2. Menu item
3. Item text
4. Leading icon (optional)
5. Trailing icon (optional)
6. Trailing text, such as a shortcut (optional)
7. Badge (optional)
8. Supporting text (optional)
9. Label text, the heading of a group (optional)
10. Gap (optional)
11. Divider (optional)

## Measurements

Vertical menu:

| Attribute | Value |
| --- | --- |
| Item shape height | 44dp |
| Item row height, with 2dp above and below | 48dp |
| Item shape inset from container side | 4dp |
| Item shape inset from container top and bottom | 2dp |
| Item inner padding, leading and trailing | 12dp (16dp from the container edge) |
| Item top and bottom padding | 8dp |
| Leading and trailing icon | 20dp |
| Icon to label | 8dp |
| Label to trailing text | 8dp min |
| Group label row height | 32dp |
| Gap between groups | 2dp |
| Container corner | 16dp |
| Corners that face a gap | 8dp |
| Item corner, middle items | 4dp |
| First and last item, outer corners | 12dp |
| Selected item corner | 12dp |
| Container corner while its menu is active | 16dp |
| Container corner while another menu in the chain is active | 8dp |
| Elevation | level 2 |
| Item text, trailing text | label-large |
| Supporting text | body-small |

Baseline menu:

| Attribute | Value |
| --- | --- |
| Width | 112dp min, 280dp max |
| Corner | 4dp |
| Item height | 48dp |
| Left and right padding, with or without icon | 12dp |
| Space between elements in an item | 12dp |
| Container top and bottom padding | 8dp |
| Icon | 24dp |
| Divider | 1dp high, 8dp above and below |
| Label alignment | start, vertically centred |

Density (web only): levels 0 to -3. Each level removes top and bottom padding. The rows in the picture measure 48, 44, 40 and 36dp (inferred from the picture).

> Conflict: icon to label is 8dp in the diagram, 12dp in the token `menu-item.between-space`.

> Conflict: item leading and trailing space is 16dp in tokens. The diagram draws the same distance as 4dp inset plus 12dp padding. Do not add 16dp inside the inset shape.

## Colour and states

| Part | Standard | Vibrant |
| --- | --- | --- |
| Container | surface-container-low | tertiary-container |
| Item text | on-surface | on-tertiary-container |
| Icons, trailing, supporting and group label text | on-surface-variant | on-tertiary-container |
| State layer | on-surface | on-tertiary-container |
| Selected item | tertiary-container | tertiary |
| Selected item content | on-tertiary-container | on-tertiary |

- State layers: hover 8%, focus 10%, pressed 10%. They fill the 44dp item shape, not the full row.
- Active (the item whose submenu is open): keeps the hover state layer.
- Focus: a secondary-coloured ring around the item shape.
- Disabled: content at 38%.
- Baseline: surface-container, elevation level 2, on-surface label. Token for the selected item: secondary-container with on-secondary-container.

> Conflict: tokens set the vibrant icon to `tertiary` when hovered, focused or pressed; the page says on-tertiary-container for all icons.

> Conflict: baseline selected item is surface-container-highest on the page, secondary-container in tokens. Baseline divider is outline-variant on the page, surface-variant in tokens.

## Layout

- Open below, beside or in front of the trigger. Align to its start or end edge.
- If the menu would be cut off, move it to the left, right or above.
- Open a submenu beside its parent item. Do not cover the parent item.
- In compact windows replace submenus with another pattern, such as a bottom sheet.
- On medium and expanded windows prefer a menu to a bottom sheet; it stays in context and can show more items.
- For highlighted text or an image, open the menu next to the selection.

## Behaviour

- Open on tap of an icon, button, chip or text field, or on right-click, two-finger tap or press-and-hold for a context menu.
- Show the trigger as pressed while the menu is open, also when a keyboard shortcut opened it. Do not change its icon because of the choice made.
- Enter and exit with a transition tied to the trigger. In the videos the menu grows out of the trigger edge and items spread apart; on close it fades and collapses back towards the trigger.
- Dense desktop products may open menus instantly.
- Show a ripple on touch when an item is chosen.
- Single-select: a new choice clears the old one.
- Multi-select: keep the menu open until the person dismisses it.
- Submenu focus: the submenu that has hover or focus gets rounder (16dp) and the other one squarer (8dp).
- Scroll when items do not fit, with a scrollbar that is always visible. Do not use gaps in a scrolling menu.
- Combo box: while the person types, highlight the nearest match or filter the list. Follow the W3C combobox pattern.
- Close on selection (single-select), Escape, tap outside or system back.

## Content

- Use disabled items for actions that do not apply now. Do not remove them.
- Put only simple content in slots: image, progress indicator, colour swatch. Keep the item padding.

## Do and don't

Do
- Use one or two gaps at most, all of the default size; more makes groups hard to read.
- Use a divider in scrolling menus and in text field dropdowns, where a gap does not fit.
- Mark a selected item with a check icon as well as colour and shape, so colour is not the only cue.

Don't
- Put buttons, switches or other second actions in an item; it breaks keyboard and screen reader use.
- Use vibrant menus everywhere; they draw a lot of attention.
- Give focus to dividers or gaps; they are not interactive.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves focus to the menu |
| Space or Enter | Closed: opens the menu or submenu. Open: selects the item |
| Up, Down | Closed: opens the menu. Open: moves to the next or previous item |
| Left, Right | Closes or opens a submenu |
| Letter | Moves to the next item that starts with it |
| Escape | Closes the menu |

- Put focus on the first item when the menu opens. The app decides where focus goes after closing.
- Disabled items can take focus but cannot be selected.
- Role on web: menu item. Accessible name equals the item text.
- Mark an icon next to text as decorative.
- Targets, slots included: at least 48x48dp.
- Selected and unselected items must differ by 3:1 contrast; default colours do.

## Look at

- [Vertical menu measurements](../full/media/components-menus/mi5nwcqt-17-3p.png): paddings, gaps and corners.
- [States](../full/media/components-menus/mhp4upew-14-3p.png): all six states, with the corner change when a submenu is open.
- [Submenu shape morph](../full/media/components-menus/mhloky2g-gm3-menus-guidelines-31-ia-v01.mp4): active menu gets rounder, parent gets squarer.
- [Open from split button](../full/media/components-menus/mhln8qym-gm3-menus-guidelines-19-ia-v01.mp4): enter and exit motion.
- [Select in a text field](../full/media/components-menus/mhlnmpgd-gm3-menus-guidelines-24-ia-v02.mp4): selection and close.
- [Baseline measurements](../full/media/components-menus/mhp6b6dr-23-3p.png)
