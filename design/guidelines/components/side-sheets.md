# Side sheets

A panel on the trailing edge of the window with content or actions that support the main content.

Sources: [Overview](https://m3.material.io/components/side-sheets/overview) · [Specs](https://m3.material.io/components/side-sheets/specs) · [Guidelines](https://m3.material.io/components/side-sheets/guidelines) · [Accessibility](https://m3.material.io/components/side-sheets/accessibility) | Tokens: [`tokens/side-sheets.json`](../tokens/side-sheets.json)

## Use it when

- People need filters, details or settings while they keep the main content in view.
- Compact window with the same need: use a modal side sheet, or a [bottom sheet](bottom-sheets.md).
- Destinations of the app: use a [navigation rail](navigation-rail.md).
- A decision that must be made now: use a [dialog](dialogs.md).

## Variants

| Variant | Behaviour | Windows |
| --- | --- | --- |
| Standard | Beside the content; both can be used | Medium and larger |
| Modal | Over the content with a scrim; must be closed first | Compact preferred |

Both can be docked to the edge or detached with a 16dp margin.

## Anatomy

1. Container (the only required part)
2. Headline
3. Close icon button
4. Back icon button (optional)
5. Content
6. Divider (optional)
7. Action buttons (optional)
8. Scrim (modal only)

## Measurements

| Attribute | Value |
| --- | --- |
| Width | 256dp default (token), 400dp max |
| Height | 100% of the window |
| Padding, start and end | 24dp |
| Start padding with a back icon | 16dp |
| Top padding | 24dp |
| Space between header elements | 12dp |
| Bottom actions height | 72dp |
| Bottom actions padding | 16dp top, 24dp bottom |
| Bottom actions alignment | left |
| Margin when detached | 16dp |
| Corner, standard docked | 0 |
| Corner, modal docked | 16dp on the leading corners |
| Corner, detached | 16dp on all corners |
| Elevation | standard level 0, modal level 1 |
| Headline | title-large |

The diagrams measure header padding to the 24dp icon box, not to the 48dp target. Let the target overlap the padding (inferred).

> Conflict: 72dp action bar with 16dp and 24dp padding leaves 32dp, less than a 40dp button. Treat the padding as fixed and let the bar grow (inferred).

## Colour and states

- Container: surface (standard), surface-container-low (modal).
- Headline and icons: on-surface-variant.
- Action state layers: primary.

> Conflict: divider is outline-variant on the page, outline in tokens.

## Layout

- Place the sheet on the trailing edge: right in LTR, left in RTL with all elements mirrored. This keeps it away from navigation on the leading edge.
- Inset it 16dp at most.
- When a standard sheet opens, the body shrinks by the sheet width and keeps its trailing margin.
- When the window grows, a modal sheet may turn into a standard one: in the video the scrim fades, the leading corners turn square and the content stays the same.

## Behaviour

- Opening a standard sheet (from the video): the body reflows while old and new layouts cross-fade, and the sheet slides in from the edge. Closing reverses it.
- The sheet scrolls vertically on its own. Page scroll does not move it, and its scroll position stays.
- No horizontal scrolling.
- Android predictive back: the sheet detaches from the top and bottom edges, scales in the direction of the gesture and shows the previous screen behind it. Releasing commits; moving back cancels.

## Content

- Use one or two clear actions, such as Save and Cancel. Give the main one more emphasis.
- Use dividers between actions and content, or between user content and system content.
- Use the back button to move between views inside the sheet.

## Do and don't

Do
- Always include a close button; without it people cannot tell if the sheet is temporary.

Don't
- Inset the sheet far from the edges; its position becomes unclear and it hides content.
- Lay content out as if it scrolls sideways; the sheet is too narrow.

> Conflict: the anatomy calls the close button optional but recommended. Accessibility requires it. Include it.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves between enabled controls |
| Space or Enter | Activates the focused control |

- Role: dialog.
- Focus order: headline, close, then the actions.

## Look at

- [Standard measurements](../full/media/components-side-sheets/mgam4wao-03-3p.png)
- [Modal measurements](../full/media/components-side-sheets/mgamb5rx-06-3p.png)
- [Body reflow on open and close](../full/media/components-side-sheets/lw8yw08l-gm3-components-sidesheets-guidelines-2-v01.mp4)
- [Modal to standard](../full/media/components-side-sheets/lw8ytzch-gm3-components-sidesheets-guidelines-1-v01.mp4)
- [Predictive back](../full/media/components-side-sheets/lw8z7v0k-gm3-components-sidesheets-guidelines-4-v02.mp4)
