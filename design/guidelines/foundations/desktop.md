# Desktop

What changes in larger windows with mouse, trackpad and keyboard. The source is written for Android apps on desktop; the layout and input rules carry over to the web.

Sources: [Overview](https://m3.material.io/foundations/desktop/overview) · [Layout](https://m3.material.io/foundations/desktop/layout) · [Components](https://m3.material.io/foundations/desktop/components) · [Interaction](https://m3.material.io/foundations/desktop/interaction)

## Principles

- Use the space for more information and shorter task flows, but keep the hierarchy clear. Do not enlarge a phone layout.
- Support touch, pointer and keyboard equally: people switch between them.
- Let people do two things at once inside the app: panes, side panels.
- Motion: small elements over short distances may move faster than on mobile. Slow down or simplify large elements over long distances. No durations are given.

## Layout

- Windows usually open at medium or large and can grow to extra-large. See the [breakpoint table](layout.md#breakpoints).
- Use several columns or panes from medium up.
- If you keep one pane, cap its width and centre it. No maximum is stated; 40-60 characters per line from [layout](layout.md) is a guide for text (inferred).
- Start from a [canonical layout](canonical-layouts.md).

## Components

| On mobile | On desktop |
| --- | --- |
| [Navigation bar](../components/navigation-bar.md) | [Navigation rail](../components/navigation-rail.md) from medium up; consider it expanded by default at extra-large |
| Full-width buttons and text fields | Default width and padding; do not stretch to the pane |
| Bottom sheet opened by long press or overflow | Context [menu](../components/menus.md) on right click |
| Bottom sheet with tools or settings | [Side sheet](../components/side-sheets.md) without scrim |
| Modal bottom sheet with a decision | [Dialog](../components/dialogs.md), since attention sits higher on the screen |
| [Bottom sheet](../components/bottom-sheets.md) that you keep | Detach it from the bottom edge of the window |

### Carousels

- Only hero [carousels](../components/carousel.md) have built-in next and previous actions. If you add these buttons to others, show them on hover and on focus.
- Hero and full-screen carousels may show pagination dots.
- Consider a persistent "Show all" button nearby.
- Scrolling: wheel for vertical, Shift + wheel for horizontal, two-finger swipe on a touchpad. Always add a single-pointer alternative.

## Interaction

### Every gesture has a single-click alternative

| Interaction | Pointer and keyboard | Single-click alternative |
| --- | --- | --- |
| Drag and drop | Drag starts at once, without long press | For example a + button that opens a menu |
| Zoom, content that zooms first (maps) | Scroll; pinch on a touchpad | + and - icon buttons |
| Zoom, content that pans first (canvas) | Ctrl or Cmd + scroll; pinch | + and - icon buttons |
| Pan, zooms first | Click and drag once zoomed in | |
| Pan, pans first | Scroll; Shift + scroll for horizontal; two-finger swipe | |
| Refresh | Ctrl + R, Cmd + R on Mac | Refresh button |

Offer keyboard shortcuts for zoom too. The page names no keys for it.

### Drag and drop feedback

- On start, apply the dragged state (16% layer) and elevation.
- Make the dragged item translucent so that the target stays visible.
- Highlight a valid target with a border or insertion point when the item is over it.
- Show the "not allowed" cursor over an invalid target.
- After a failed drop, move the item back or dissolve it.

### Secondary actions

- Hide them until needed to reduce clutter.
- Open context menus with secondary click, long press, or an overflow icon button.
- Actions may appear on hover, but never only on hover.

### Multiple selection

| Action | Result |
| --- | --- |
| Ctrl + click, Cmd + click on Mac | Add or remove one item |
| Shift + click | Select a range |
| Click and drag | Select a group |
| Ctrl + A, Cmd + A on Mac | Select all |

## Do and don't

**Do**
- Keep important decisions in the line of sight with a dialog.
- Show clear hover and focus states: they replace touch exploration.

**Don't**
- Attach a bottom sheet to the window edge: the cursor travels far and content is covered.
- Require a long press for a mouse drag.

## Look at

- [Capped single pane](../full/media/foundations-desktop/mvprmd1n-01.png)
- [Dragging onto a valid target](../full/media/foundations-desktop/mvps4r9t-01-vqa.png): translucent item, highlighted field
- [Invalid target](../full/media/foundations-desktop/mvps8nfj-02.png): prohibited badge on the cursor
- [Context menu in place of a sheet](../full/media/foundations-desktop/mvl2iup2-04.png)
- [Side sheet in place of a sheet](../full/media/foundations-desktop/mvl2j87m-05.png)
- [Multi-browse carousel on hover (video)](../full/media/foundations-desktop/mvju3y1g-gm3-desktop-components-carousel-ia-v02.mp4)
