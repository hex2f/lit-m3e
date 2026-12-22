# Carousel

Scrollable row of visual items that change size and shape as they move through the layout.

Sources: [Overview](https://m3.material.io/components/carousel/overview) · [Specs](https://m3.material.io/components/carousel/specs) · [Guidelines](https://m3.material.io/components/carousel/guidelines) · [Accessibility](https://m3.material.io/components/carousel/accessibility) | Tokens: [`tokens/carousel.json`](../tokens/carousel.json)

## Status

- Uncontained multi-aspect ratio layout added November 2025.

## Use it when

- People browse images, video or other visual items with little text.
- For text-heavy items use the uncontained layout or a series of [cards](cards.md).

## Variants

| Layout | Items shown | Use | Scrolling |
| --- | --- | --- | --- |
| Multi-browse | At least one large, one medium, one small | Many visual items at once, such as photos or events | Snap |
| Uncontained | One size, running past the edge | Customised or text-heavy items, content above or below an item | Default or snap |
| Uncontained multi-aspect ratio | Various widths from 9:16 (narrowest) to 16:9 (widest) | Items that really differ in ratio | Default |
| Hero | At least one large and one small | Spotlight on large media | Snap, one item at a time |
| Centre-aligned hero | One large between two small | Centred spotlight | Snap |
| Full-screen | One, edge to edge | Vertical feeds; portrait only, compact and medium only | Snap only, vertical |

Layouts can be start-aligned or centred; centred hero is the usual centred one.

## Anatomy

1. Container (a rectangle of any size)
2. Large item
3. Medium item
4. Small item
5. Item text (optional)

## Measurements

| Attribute | Multi-browse, hero, centred hero | Uncontained (both) | Full-screen |
| --- | --- | --- | --- |
| Leading padding | 16dp | 16dp | 0dp |
| Trailing padding | 16dp | None: items run off the edge | 0dp |
| Top and bottom padding | 8dp | 8dp | 0dp |
| Gap between items | 8dp | 8dp | 16dp |
| Item corner radius | 28dp | 28dp | - |
| Alignment | Vertically centred | Vertically centred | Centred |

| Item | Width |
| --- | --- |
| Large | Dynamic; you may set the maximum |
| Medium | Dynamic, fills the space that is left |
| Small | 40-56dp, dynamic |

| "View all" control | Value |
| --- | --- |
| "Show all" button below the carousel, trailing side | 4dp above it, 4dp from the trailing edge |
| Arrow icon button beside a header | 48dp |
| Header start padding | 16dp, in line with the first item |

- With a 28dp radius, small items look fully rounded.
- The full-screen table gives no item radius. In the video the corners become rounded only while two items are in view.

## Colour and states

- Item container `surface`, elevation 0; hover raises it to level 1.
- State layer `on-surface`: hover 0.08, focus 0.1, pressed 0.1. Disabled opacity 0.38.
- Optional outline: 1dp `outline`; `on-surface` when focused; `outline` at 0.12 when disabled.
- Text on images needs enough contrast; see [accessibility](../foundations/accessibility.md).

## Layout

- Compact: up to three items, especially when they have text. More only if the images stay recognisable.
- Larger windows: more large and medium items, slightly bigger. Full-screen always shows one.
- Make the large item's maximum width big enough to recognise the image. A smaller maximum fits more items.
- In all layouts except uncontained, every item is fully inside the container at rest.

## Behaviour

- While scrolling, items widen towards the large position and narrow as they leave. The picture inside moves at a different speed than its frame (parallax), so it is cropped, not squeezed.
- **Snap**: on release, items settle into the same large, medium, small arrangement.
- At the end of a multi-browse carousel the arrangement mirrors: small, medium, large.
- **Default**: items may stop anywhere. Only for uncontained layouts.
- **Press**: the pressed item widens slightly, its neighbours give way, and a ripple shows. It then returns.
- Text adapts to the item: full title and label on large, label only on medium, abbreviated on small.

## Content

- Keep item text brief. At most two lines at compact, unless the background is plain.
- People expected about 10 items in a carousel that scrolls several at once.

## Do and don't

**Do**
- Let a small item peek in: it signals more content.
- Offer a way to see all items on a vertically scrolling page.

**Don't**
- Shrink items until the picture is unclear.
- Put arrows or other controls on top of the carousel or beside it. Place them above or below.
- Let a full-screen carousel stop halfway.
- Use full-screen in landscape.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | First item, then the next |
| Arrow keys | Previous or next item |
| Up and down arrows | Leave the carousel for the next element |
| Space or Enter | Activate the item |

> Conflict: the text uses the up and down arrows to leave the carousel; the focus diagram uses Tab, with left and right arrows between items.

- Focus lands on the first item, never on the container.
- **View all** (required on vertically scrolling pages, except full-screen): a "Show all" button below the carousel opens a page with every item in a vertical list. With a header, use an arrow button next to it and repeat the header on that page. Avoid other solutions.
- Label the container; its role is container. Items announce label, role and position, for example "79 events, list item, 1 of 8".
- **Reduced motion**: no parallax and no resizing. All items have one size and run to the window edges. In a hero carousel the next item is only partly visible.

## Look at

- [Multi-browse measurements](../full/media/components-carousel/mi9meptr-06-3p.png) and [centred hero](../full/media/components-carousel/mi9mb8nd-14-3p.png).
- [Snap scrolling](../full/media/components-carousel/lwutm3x8-gm3-components-carousel-guidelines-2-v01.mp4): items resizing between positions.
- [Item press](../full/media/components-carousel/lwuu2jae-gm3-components-carousel-accesibility-3-v01.mp4): shape change and ripple.
- [Reduced motion](../full/media/components-carousel/lwuu4mjv-gm3-components-carousel-accesibility-5-v01.mp4): default and reduced side by side.
- [Text per size](../full/media/components-carousel/lwusqbrm-17.png): how text adapts to the item.
