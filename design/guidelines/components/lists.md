# Lists

Vertical groups of items with text, icons, images and actions, for finding one item and acting on it.

Sources: [Overview](https://m3.material.io/components/lists/overview) · [Specs](https://m3.material.io/components/lists/specs) · [Guidelines](https://m3.material.io/components/lists/guidelines) · [Accessibility](https://m3.material.io/components/lists/accessibility) | Tokens: [`tokens/lists.json`](../tokens/lists.json)

## Status

- Expressive list (December 2025): segmented style, clear selected state, slots. Use it for new designs.
- Baseline list: still available, not recommended. Square corners, no segmented style.
- On the web the expressive list is built on top of the baseline list. The site lists the expressive version as not yet available for web.
- Swipe to reveal exists on Android Views only.

## Use it when

- People scan, compare or choose separate items.
- Settings or options need a [checkbox](checkbox.md), [radio button](radio-button.md) or [switch](switch.md) per row.
- There is room for large images: consider [cards](cards.md) or a [carousel](carousel.md).
- Choices should appear temporarily from a button: use a [menu](menus.md) (inferred).

## Variants

| Setting | Options |
| --- | --- |
| Style | Standard (no gaps), segmented (filled items with gaps). Only the look differs |
| Mode | Non-interactive, single-action, multi-action, single-select, multi-select. One at a time |
| Extra | Expand and collapse, swipe to reveal |

| Mode | Rules |
| --- | --- |
| Non-interactive | No actions, no selection |
| Single-action | The whole item is one target, such as navigation. No nested actions, no lasting selected state |
| Multi-action | One primary action over the leading and content area, two or three secondary actions at most in the trailing area. The item as a whole is not selectable |
| Single-select | Radio button. No checkbox, no nested actions |
| Multi-select | Checkbox or switch. No radio button, no nested actions |

## Anatomy

1. Container (required)
2. Label text (required)
3. Overline
4. Supporting text
5. Trailing text
6. Trailing icon
7. Divider
8. Leading avatar
9. Leading icon
10. Leading image or video

An item has three slots:

| Slot | May contain |
| --- | --- |
| Leading | Avatar, checkbox, icon, image, radio button, switch, video thumbnail |
| Content (always the widest) | Label, supporting text; optionally an icon, inline label or more text |
| Trailing | Text, checkbox, icon, icon button, radio button, switch |

[Badges](badges.md) in a slot are not supported on the web.

## Measurements

Expressive list:

| Attribute | Value |
| --- | --- |
| Padding, start and end | 16dp |
| Padding, top and bottom | 10dp |
| Space between slots | 12dp |
| Leading and trailing icon | 20dp |
| Avatar | 40dp, circle |
| Image | 56 x 56dp, corner 8dp |
| Video | 100 x 56dp or 114 x 64dp, corner 8dp |
| Gap between segments | 2dp |
| Corners of the whole list | 16dp |
| Corners between items | 4dp |
| Item corner, hovered | 12dp |
| Item corner, focused, pressed, dragged or selected | 16dp |
| Trailing icon button | Height follows the item |
| Target | At least 48 x 48dp |

| Text | Style | Size / line height |
| --- | --- | --- |
| Label | body large | 16 / 24 |
| Supporting text | body medium | 14 / 20 |
| Overline, trailing text | label small | 11 / 16 |
| Avatar letter | title medium | 16 / 24 |

> Conflict: height. Tokens: 56dp (one line), 72dp (two), 88dp (three). The expressive diagrams are drawn at about 52, 64 and 84dp, which is what 10dp padding gives; those heights are not labelled.

Baseline list:

| Attribute | One line | Two lines | Three lines |
| --- | --- | --- | --- |
| Height | 56dp | 72dp | 88dp |
| Padding, top and bottom | 8dp | 8dp | 12dp |
| Vertical alignment | Centre | Centre | Top |

| Attribute | Value |
| --- | --- |
| Padding, start | 16dp; video sits against the edge |
| Space between slots | 16dp |
| Icon and checkbox | 24dp |
| Avatar / image | 40dp / 56 x 56dp, square corners |
| Video | 64dp high, with 12dp above and below |
| Space above and below the whole list | 8dp |
| Divider | 1dp, 0dp space above and below, full width or inset 16dp at the start |

> Conflict: end padding of the baseline item, and end inset of its divider. The table says 24dp, the diagrams and tokens 16dp.

## Colour and states

| Part | Unselected | Selected |
| --- | --- | --- |
| Container | `surface` | `secondary-container` |
| Label | `on-surface` | `on-secondary-container` |
| Overline, supporting and trailing text, icons | `on-surface-variant` | `on-secondary-container` |
| Avatar / its letter | `primary-container` / `on-primary-container` | same |

| State | Appearance |
| --- | --- |
| Hovered | State layer `on-surface` 0.08 |
| Focused | State layer 0.1, plus a 3dp `secondary` ring inside the item edge |
| Pressed | State layer 0.1, ripple |
| Dragged | `tertiary-container` with `on-tertiary-container`, level 4 shadow; the drop zone is `surface-container-low` |
| Disabled | Content `on-surface` 0.38 |
| Disabled and selected | Also a grey `on-surface` container |

- The selected state covers the whole item and the control inside it.
- An item with an image may take its container colour from the image.

> Conflict: divider colour is `outline-variant` in the colour diagram, `outline` in the tokens.

> Conflict: the disabled selected container has token opacity 0.38, but is drawn much lighter, at about 0.1.

> Conflict: expanded items. Tokens: item `surface`, round icon background `surface-container`. The videos show the reverse.

## Layout

- Put the same element in the same place in every item.
- The tallest element sets the item height. Centre elements vertically; align them to the top from 88dp or three lines of text.
- Put images at the start and the most distinctive content first.
- **Compact**: the list runs edge to edge. Selecting an item opens a detail page.
- **Medium and expanded**: show list and detail side by side ([canonical layouts](../foundations/canonical-layouts.md)), use several columns, add supporting text or enlarge images.
- **Line length**: aim for 40 to 60 characters, at most 120. Near 120, increase the line height. Widen the margins instead of stretching the text.
- **Separation**: gaps for filled lists; dividers only for lists without containers, and only when needed.

## Behaviour

- **Select**: container colour changes, all corners of the item go to 16dp, and the control changes with it. Deselecting returns the corners to 4dp inside and 16dp outside.
- **Expand**: the arrow turns from down to up and gets a round background. Child items slide out from under the parent with 2dp gaps and push later items down. Together they form one group with 16dp outer corners. Collapsing reverses it.
- **Open**: on compact, the item's image grows into the detail page while the other items fade out (container transform).
- **Reorder**: the picked item is raised and follows the pointer. Others move aside and a tinted area marks where it will land.
- **Swipe (Android)**: the item slides away and buttons grow in from the end, 2dp apart. The last one, at the end, is the primary action in `primary`; the others are `secondary-container`. A full swipe runs the primary action.

## Content

- Order items logically, such as alphabetically or by number.
- Keep labels short. Label and supporting text may wrap or be truncated.
- Supporting text: one to three lines.
- Leading icon: supports the label. Trailing icon: shows a status such as locked or pinned, and is not interactive.
- Trailing text: short extra facts such as price, count or date.
- Round or expressive shapes for people and entities, rectangles for products and video.

## Do and don't

**Do**
- Use an [icon button](icon-buttons.md) for a trailing action: a plain icon reads as status.
- Offer every swipe action in another way too, such as a more button.
- Give the primary action the largest area.

**Don't**
- Put images in the middle of a row: the text no longer lines up.
- Mix selection modes or put two selection controls in one item.
- Stretch items across a wide window: long lines are hard to read.
- Fill slots with controls that make an item hard to navigate.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Into the list: to the selected item, or else the first. Again: out of the list |
| Down or Right | Next item; in multi-action lists the next action, then the first action of the next item. Wraps from last to first |
| Up or Left | Previous item or action. Wraps from first to last |
| Space or Enter | Activate or select |

> Conflict: the keyboard table says Tab goes to the first item, the last item or out of the list. The text says the selected item or the first.

| Web | Container | Item |
| --- | --- | --- |
| Role, single- and multi-select | `listbox` | `option` |
| Name | Describes the choice, such as "Select either bread, pita, or rice" | Matches the visible label |
| State | - | Selected or not selected |

- The accessible name of an item is usually label plus supporting text.
- A list without selection reads its text without a role.
- Show selection with more than colour: a control, an icon or a text style.
- Slots are not accessible by default. Keep the list's roles, padding and keyboard behaviour.

## Look at

- [Measurements](../full/media/components-lists/miondj5y-19-3p.png): expressive items.
- [Corners, unselected](../full/media/components-lists/msghyywm-20-3p.png) and [selected](../full/media/components-lists/msgi2yv8-21-3p.png)
- [States](../full/media/components-lists/mionai1i-17-3p.png) and [selected states](../full/media/components-lists/mioncezo-18-3p.png)
- [Expand and collapse](../full/media/components-lists/mshrflwe-gm3-expressive-specs-08-3p-v01-2.mp4)
