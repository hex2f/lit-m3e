# Dialogs

Modal windows that block the app until a person decides, confirms or dismisses.

Sources: [Overview](https://m3.material.io/components/dialogs/overview) · [Specs](https://m3.material.io/components/dialogs/specs) · [Guidelines](https://m3.material.io/components/dialogs/guidelines) · [Accessibility](https://m3.material.io/components/dialogs/accessibility) | Tokens: [`tokens/dialogs.json`](../tokens/dialogs.json)

## Use it when

| Need | Component |
| --- | --- |
| Critical information, or a decision the app cannot continue without | Basic dialog |
| Confirming a risky action such as deleting | Basic dialog |
| A series of tasks on compact, such as creating a calendar event | Full-screen dialog |
| Low or medium priority message | [Snackbar](snackbar.md) |
| A few options without interruption | [Menu](menus.md) |

Use dialogs sparingly, each for a single task.

Use full-screen when any of these is true: it holds fields that need a keyboard, changes are not saved instantly, or its parts open other dialogs.

## Variants

- **Basic**: floats over a scrim. Alerts, quick selection, confirmation, lists, [date pickers](date-pickers.md), [time pickers](time-pickers.md).
- **Full-screen**: fills the screen. Compact windows only; use a basic dialog from medium up.

## Anatomy

| Basic | Full-screen |
| --- | --- |
| Container | Container |
| Icon (optional) | Header |
| Headline (optional) | Close icon button |
| Supporting text | Headline (optional) |
| Divider (optional) | Text button |
| Buttons | Divider (optional) |
| Scrim | - |

## Measurements

| Basic | Value |
| --- | --- |
| Width | 280dp minimum, 560dp maximum |
| Height | Set by the content |
| Corner radius | 28dp |
| Padding, all sides | 24dp |
| Icon | 24dp |
| Icon to headline | 16dp |
| Headline to body | 16dp |
| Body to buttons | 24dp |
| Between buttons | 8dp |
| Divider | 1dp |
| Alignment | Start-aligned; centred when there is an icon |
| Distance to window edges when custom-positioned | 56dp |

| Full-screen | Value |
| --- | --- |
| Width | Full container, 560dp maximum |
| Corner radius | 0dp |
| Header height | 56dp in table and tokens, 64dp in the diagram |
| Close icon | 24dp |
| Space before and after the close icon | 16dp in the diagram |
| Padding between elements | 8dp |
| Content padding: top and sides | 24dp |
| Bottom action bar | 56dp high, full width |
| Divider | 1dp |
| Headline alignment | Start |

> Conflict: header height is 56dp (table, tokens) or 64dp (diagram).

## Colour and states

| Element | Basic | Full-screen |
| --- | --- | --- |
| Container | `surface-container-high`, elevation level 3 | `surface`, level 0 |
| Header after scrolling | - | `surface-container`, level 2 |
| Headline | `on-surface` | `on-surface` |
| Supporting text | `on-surface-variant` | `on-surface-variant` |
| Icon | `secondary` | `on-surface` (close) |
| Buttons | `primary` | `primary` |
| Divider | `outline` | `surface-variant` |
| Behind it | `scrim` | - |

- Buttons: state layer `primary`, hover 0.08, focus 0.1, pressed 0.1.

> Conflict: the legend gives the full-screen container as `surface-container-high`; tokens and picture use `surface`.

## Layout

- Basic dialogs are centred by default. On medium and up they may be placed elsewhere for easier reach, 56dp or more from the edges.
- Swap by window size: full-screen on compact, basic on larger windows.
- Nothing may cover a dialog or cut it off. Only a full-screen dialog may have another dialog on top.
- Buttons sit at the trailing edge, side by side. The confirming button is outermost (leftmost in RTL).
- Long button labels: stack them, confirming above dismissing.
- A full-screen header has the close button as its only navigation.

## Behaviour

- **Appear and disappear**: enter and exit. The dialog unfolds downwards from its top edge while it and the scrim fade in; it fades out quickly.
- **Full-screen from a FAB**: container transform. The [FAB](floating-action-button.md) grows into the screen while form and header fade in. On close the form moves down and out.
- **Scrolling**: avoid it. If needed, only the content scrolls between two dividers; headline and buttons stay fixed. The page behind does not scroll.
- **Saving**: "Save" or a specific verb confirms. Close, "Cancel" or "Back" dismisses.
- **Unsaved changes**: closing a full-screen dialog opens a basic dialog asking to discard them.
- **Confirming**: no extra dialog, except when the action fails.
- **Errors**: field errors inline and all at once. General errors, such as no connection, in a basic dialog after the failed action. Say what went wrong and how to fix it.

## Content

- Headline: a short, specific statement or question ("Use location service?"). At most two lines.
- No apologies, alarm or vague questions ("Are you sure?").
- Full-screen: short headline in the header; move a long one into the content.
- Buttons name the result ("Create", "Send"), not "Done", "OK" or "Close".

## Do and don't

**Do**
- Offer at most two actions: one confirming, one dismissing.
- Use a single action only for an acknowledgement.
- Disable the confirming button of a basic dialog until a required choice is made.

**Don't**
- Disable dismissing actions: people must be able to leave.
- Disable the confirming button of a full-screen dialog: show the errors instead.
- Add a third action such as "Learn more": it leaves the task unfinished. Expand inline or explain beforehand.
- Offer "Cancel" next to "Got it": nothing is proposed, so nothing can be cancelled.
- Use the confirming button to close without saving.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Next interactive element; from the last to the first |
| Shift + Tab | Previous element; from the first to the last |
| Space or Enter | Activate |
| Escape | Close |

- On opening, focus the first interactive element. Focus stays inside until the dialog closes.
- Role on the web: `alertdialog` for basic dialogs. The accessible name is the headline.
- Text at 200%: keep headlines within four lines. If one is cut off, make the full text reachable in one tap.
- Content that does not fit must be scrollable with assistive technology.

## Look at

- [Basic measurements](../full/media/components-dialogs/ml9ynrkv-03-3p.png)
- [Full-screen measurements](../full/media/components-dialogs/mafq2x4i-06-3p.png)
- [Placement area](../full/media/components-dialogs/m8sgjir4-36.png): 56dp margin.
- [Enter and exit](../full/media/components-dialogs/mbh0yk3u-gm3-dialogs-guidelines-37-ia-v01.mp4)
- [FAB to full-screen dialog](../full/media/components-dialogs/mbh08c2v-gm3-dialogs-guidelines-25-ia-v02.mp4)
- [Scrolling list](../full/media/components-dialogs/mbh0z34p-gm3-dialogs-guidelines-39-ia-v01.mp4)
