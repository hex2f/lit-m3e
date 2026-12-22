# Bottom sheets

Surface anchored to the bottom edge that shows supplementary content or actions.

Sources: [Overview](https://m3.material.io/components/bottom-sheets/overview) · [Specs](https://m3.material.io/components/bottom-sheets/specs) · [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines) · [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility) | Tokens: [`tokens/bottom-sheets.json`](../tokens/bottom-sheets.json)

## Use it when

- The window is compact or medium and the content is secondary to the page.
- **Standard**: people should use the sheet and the page at the same time, for example a music player over a list, or place details over a map.
- **Modal**: a longer list of actions, or items that need icons and descriptions, in place of an inline [menu](menus.md) or a simple [dialog](dialogs.md). Mobile apps only.
- At expanded and larger use a [side sheet](side-sheets.md) with the same content. For complex tasks use a surface that stays, such as a floating sheet.

## Variants

| | Standard | Modal |
| --- | --- | --- |
| Scrim | No | Yes |
| Page behind | Usable | Blocked until the sheet is confirmed or dismissed |
| Full-height exit | Collapse icon in an app bar | Close button in an app bar |

All other specs are shared.

## Anatomy

1. Container (the only required part)
2. Drag handle (optional)
3. Scrim (modal only)

Common content: [list](lists.md) items, [dividers](divider.md) between groups, thumbnails, images, video.

## Measurements

| Attribute | Value |
| --- | --- |
| Width | Full window width, max 640dp |
| Height | Variable, follows the content |
| Top corner radius | 28dp (`corner.extra-large.top`); bottom corners square |
| Drag handle | 32x4dp, centred horizontally |
| Drag handle padding, top and bottom | 16dp |
| Resize target | Top 48dp of the sheet |
| Top margin | 72dp |
| Top margin, window wider than 640dp | 56dp |
| Start and end margin, window wider than 640dp | 56dp |
| Modal: first resting height | At most 50% of the screen height |

The token `sheet.bottom.docked.minimized.container.shape` is `corner.none` (0px): square corners when minimised.

## Colour and states

- Container `surface-container-low`, elevation level 1 for both variants. Drag handle `on-surface-variant`. Focus ring `secondary`.
- Scrim uses the scrim role. On Android the system handles its colour and opacity.

> Conflict: the token file gives the drag handle an opacity of 0.4; the page's colour list does not mention an opacity.

## Layout

| Breakpoint | Placement |
| --- | --- |
| Compact | Edge to edge, raised above the page |
| Medium and expanded | Centred, default max width 640dp (you may override it) |
| Expanded and larger | Consider a side sheet instead |

- Sheet content scrolls independently from the page. Horizontal rows inside it may scroll sideways.

## Behaviour

- **Open (modal)**: from a button or overflow icon. The sheet stops at or below half height. Taller content can be pulled to full screen, then scrolls inside the sheet.
- **Dismiss (modal)**: choose an item, tap the scrim, swipe down, or use the close button. A full-screen sheet must show a close button.
- **Preset heights**: dragging the handle resizes the sheet. Selecting it (without dragging) steps through the presets or closes the sheet. Selecting the scrim always closes it.
- **No drag handle but several heights**: provide another single-pointer control, such as a button.
- **Expanded to full screen (standard, map demo)**: dragging down turns the page into a sheet again: the rounded corners and handle appear, the map shows above, and the sheet settles at a low preset. Dragging up reverses this and blends the sheet into the page.
- A sheet may open fully raised or collapsed, set by the system or by the user.
- **Predictive back (Android)**: while the finger drags, the sheet shrinks slightly and separates from the left and right edges, revealing the screen behind. Release or fling commits; cancel returns the sheet to full width.

## Do and don't

**Do**
- Make the sheet scrollable when content is taller than the visible area.
- Keep the top actions visible at the first height.

**Don't**
- Put the product's main content in a sheet: it can be dismissed.
- Rely on dragging alone.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Focus the drag handle |
| Space or Enter | Step through the available heights |

- Only the drag handle needs a label. Its role is button.
- Show a visible focus ring on the handle.
- People must be able to resize the sheet without a touch gesture.
- The top 48dp responds to resizing when the handle is present and the user can resize.

## Look at

- [Margins and max width](../full/media/components-bottom-sheets/mx7x6xni-03-3p.png): layout in a window wider than 640dp.
- [Preset heights over a map](../full/media/components-bottom-sheets/mx7uvceh-gm3-botton-sheet-guidelines-10-v01.mp4): full screen to preview and back.
- [Predictive back](../full/media/components-bottom-sheets/mx7vrnow-gm3-botton-sheet-guidelines-26-v01.mp4): commit, fling and cancel.
- [Resize target](../full/media/components-bottom-sheets/mx7vtxmx-01.png): the top 48dp.
