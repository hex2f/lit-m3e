# Canonical layouts

Three tested screen patterns that adapt across breakpoints: feed, list-detail and supporting pane. Start from one of them, then customize. Pane widths, margins and resizing are in [layout](layout.md).

Sources: [Overview](https://m3.material.io/foundations/layout/canonical-examples/overview) · [Feed](https://m3.material.io/foundations/layout/canonical-examples/feed) · [List-detail](https://m3.material.io/foundations/layout/canonical-examples/list-detail) · [Supporting pane](https://m3.material.io/foundations/layout/canonical-examples/supporting-pane)

## Which one

| Layout | Use it when | Examples |
| --- | --- | --- |
| Feed | People browse many similar items | News, photos, social media |
| List-detail | Choosing an item shows its content (parent and child) | Messages, email, files, albums, settings |
| Supporting pane | Secondary content only makes sense next to the main content | Document with comments, media with "up next", productivity tools |

## Across breakpoints

| | Compact (under 600dp) | Medium (600-839dp) | Expanded and up (840dp+) |
| --- | --- | --- | --- |
| Feed | One vertical stack, items fill the pane width | Several columns, mixed widths allowed | More columns, or wider ones |
| List-detail | 1 pane: list or detail | 1 pane (recommended) or 2 | 2 panes |
| Supporting pane | Below the main pane, or in a [bottom sheet](../components/bottom-sheets.md) | Below the main pane, flexible width | Leading or trailing side, fixed 360dp |

> Conflict: the feed text wants full-width items at compact, but an example image shows two columns on a phone.

> Conflict: the supporting pane table gives 360dp for "expanded" and does not mention larger sizes. The breakpoint page sets fixed panes to 412dp from 1200dp.

## Feed

- Build it as a configurable grid of [cards](../components/cards.md) or lists.
- Show relations and importance with size and position: a large lead card among small ones.
- Order follows position. Keep the DOM order the same as the visual order (inferred).
- Reflow items when the space changes: rotation, unfolding, multi-window.

## List-detail

- **Medium, one pane** for dense content or deep focus; **two panes** for quick switching between items. With two panes, use a navigation bar or a modal rail to save width.
- **Back button**: only in the detail view of a one-pane layout.
- **Selected state in the list**: only with two panes.
- Use grouping (space or containers) to direct attention between the two panes.

| Change | Nothing selected | Item selected |
| --- | --- | --- |
| One to two panes | List, plus a placeholder in the detail pane | Both panes, the item stays selected and open |
| Two to one pane | The list. For multi-select, keep the pane used last | Normally the detail, with an app bar. The list with its selection if the product selects without navigating (multi-select) |

- If the user was on the list before in the one-pane layout, return to the list.
- Save the state of each detail view: scroll position, read or unread.

## Supporting pane

- Main area about two thirds of the window, supporting pane the rest.
- Use list-detail instead if the relation is parent and child.
- On compact, a bottom sheet keeps the focus on the main content.
- In a row below the main pane, supporting cards can scroll horizontally.
- Resizing is temporary: go back to the default width when the pane reopens.

## Custom layouts

- Combine a canonical layout with extra scaffold parts, or layer a floating pane over it.
- Layer for one focused task: reviewing a basket, replying to a comment, creating an event.

## RTL

All three mirror: the list and its rail start on the right, the feed fills from the right, and a trailing supporting pane moves to the left. See [RTL](rtl.md).

## Look at

- [List-detail behaviour](../full/media/foundations-layout-canonical-examples/mp53b085-08.png): selection with two panes, back button with one
- [List-detail example](../full/media/foundations-layout-canonical-examples/mp72ypkq-ld-adapt-b.png)
- [Feed at medium](../full/media/foundations-layout-canonical-examples/mp72yab6-feed-adapt-b.png)
- [Supporting pane beside the content](../full/media/foundations-layout-canonical-examples/mp73dr78-6.png)
- [Supporting pane below the content](../full/media/foundations-layout-canonical-examples/mp54tfu7-05.png)
- [Layered pane](../full/media/foundations-layout-canonical-examples/mp731djr-acl-adapt-b2.png): basket above a product page
