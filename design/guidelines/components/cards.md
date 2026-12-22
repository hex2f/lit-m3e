# Cards

Container for content and actions about one subject.

Sources: [Overview](https://m3.material.io/components/cards/overview) · [Specs](https://m3.material.io/components/cards/specs) · [Guidelines](https://m3.material.io/components/cards/guidelines) · [Accessibility](https://m3.material.io/components/cards/accessibility) | Tokens: [`tokens/cards.json`](../tokens/cards.json)

## Use it when

- Related text, media and actions belong together, or a summary leads to a detail page.
- Several such summaries form a grid, a vertical list or a [carousel](carousel.md).
- Do not box content that spacing, headlines or a [divider](divider.md) can already organise.
- In compact windows consider a [list](lists.md) instead: it shows image and text more densely. Keep all controls when you swap.

## Variants

Function and legibility are the same; choose by style.

| Variant | Separation from the page |
| --- | --- |
| Filled | Least |
| Elevated | More than filled, less than outlined (shadow) |
| Outlined | Most (visible boundary) |

## Anatomy

1. Container (the only required part)
2. Image or other media
3. Headline
4. Subhead
5. Supporting text
6. Buttons or other controls

All other parts are optional and may be arranged freely. Cards can also hold icon buttons, [chips](chips.md), [sliders](sliders.md), [checkboxes](checkbox.md), links and an overflow menu (top or bottom trailing corner).

## Measurements

| Attribute | Value |
| --- | --- |
| Corner radius | 12dp |
| Start and end padding | 16dp |
| Gap between cards | 8dp at most |
| Text alignment | Start |
| Outline (outlined) | 1dp |
| Icon | 24dp |
| Width and height | Set by the content |

## Colour and states

| | Elevated | Filled | Outlined |
| --- | --- | --- | --- |
| Container | `surface-container-low` | `surface-container-highest` | `surface`, outline `outline-variant` |
| Elevation at rest, focused, pressed | 1 | 0 | 0 |
| Elevation hovered | 2 | 1 | 1 |
| Elevation dragged | 4 | 3 | 3 |

- State layer `on-surface`: hover 0.08, focus 0.1, pressed 0.1, dragged 0.16.
- Disabled opacity 0.38: container `surface` for elevated, `on-surface` for filled. Outlined: `outline` at 0.12.
- Only directly actionable cards have hover and ripple.

> Conflict: the outlined focus token sets the outline to `on-surface` and a state layer of 0.1. The states diagram shows an unchanged outline and fill, plus the focus ring.

## Layout

- Cards in one collection share a resting elevation.
- Grid is the default; mosaic and staggered grids are custom.
- Put filters and sorting outside the collection and apply them to every card.
- Compact: cards may fill the width. Expanded and up: use columns, rows or carousels; do not stretch a card across the window.
- A horizontal card may become a vertical one with a larger image as space grows.
- Card and contents may align left, right or centre as the layout scales.
- Dividers: full width before an area that can expand, inset between related content.

## Behaviour

- **Expand in place**: the card grows taller and shows everything at once, pushing its lower edge down. It does not scroll inside.
- **Container transform**: the card grows into the full screen; its image enlarges with it and the detail content fades in below. The reverse runs on back. Reserve it for hero moments.
- **Forward and backward**: simpler slide-and-fade to the detail page. Use it for everyday navigation.
- **Tall content**: cut it off at the maximum height and let the card expand. On mobile the page scrolls, never the card. On desktop a card may scroll inside.
- **Swipe**: one swipe action per card, on the whole card, for dismissing or changing state. In the demo the card slides as one piece and uncovers a coloured strip with the action icon.
- **Pick up and move**: the picked card gets the dragged state layer and elevation and floats above everything except app bars and navigation. The others rearrange beneath it.

See [motion](../styles/motion.md) for the transition patterns.

## Content

- Order text by importance: headline (the subject), subhead (byline, place), supporting text (summary).
- Avoid text and icons on images. If you must, add a scrim or a shape behind them and check the contrast.

## Do and don't

**Do**
- Make the card easy to scan, with one clear hierarchy.
- Raise a card while it is moved.

**Don't**
- Put swipeable content (carousel, pagination) in a swipeable card: the gestures collide.
- Let part of a card detach during a swipe.
- Let a dragged card bump the others at the same level.
- Scroll inside a card on mobile: two scroll areas compete.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Next actionable element: the next card if the card itself is actionable, otherwise the next control inside |
| Space or Enter | Activate; may open a secondary menu |
| Arrow keys (in that menu) | Move between items; Tab leaves the menu |

- Decide per card: either the **card is the action**, with no buttons or links inside, or the card is a **plain container** with controls. Never put an action on an actionable surface.
- Actionable card: a tab stop, role button or link, with hover, ripple and focus ring.
- Container card: no tab stop, no role, no hover, no ripple. Its controls are tab stops, visited in order before the next card.
- Every drag or swipe needs a single-pointer alternative, for example a menu or bottom sheet with "Move up" and "Move down". Do not cover the card with that menu.
- Hide decorative images from screen readers.

## Look at

- [Measurements](../full/media/components-cards/lx8ibavc-11.png): corner, gap and layout.
- [Outlined states](../full/media/components-cards/m8taue2l-10.png): hover, focus, press, drag and disabled.
- [Two interaction models](../full/media/components-cards/lwuobzmz-1.png): container card and actionable card.
- [Container transform](../full/media/components-cards/lwunn86t-gm3-components-cards-guidelines-6-v01.mp4): card growing into a page.
- [Reordering](../full/media/components-cards/lwun0601-gm3-components-cards-guidelines-10-1-v01.mp4): raised card, others rearranging.
- [Single-pointer reordering](../full/media/components-cards/m6gok77f-components-cards-accessibility-1-v01-1.mp4): bottom sheet with move actions.
