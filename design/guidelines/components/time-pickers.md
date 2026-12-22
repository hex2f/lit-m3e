# Time pickers

Controls for choosing an hour and a minute.

Sources: [Overview](https://m3.material.io/components/time-pickers/overview) · [Specs](https://m3.material.io/components/time-pickers/specs) · [Guidelines](https://m3.material.io/components/time-pickers/guidelines) · [Accessibility](https://m3.material.io/components/time-pickers/accessibility) | Tokens: [`tokens/time-pickers.json`](../tokens/time-pickers.json)

## Status

- The Expressive update (October 2026) added the scroll picker and restyled the input and dial pickers. Its tokens start with `time-pickers.`.
- It removed the "Select time" headline and split the AM and PM control into two buttons.
- The baseline input (`time-input.`) and dial (`time-picker.`) pickers are not recommended.

## Use it when

- Any time to the minute can be chosen.
- Only preset times are offered: use a [button group](button-groups.md) or a [menu](menus.md).
- Seconds or finer: do not use the dial.
- A date: use a [date picker](date-pickers.md).

## Variants

| Variant | Where | Use |
| --- | --- | --- |
| Scroll | Inline, menu, sheet or modal | Best inline, when people should see the content around it |
| Input | Inline, menu, sheet or modal | Typing. The required alternative to the other two |
| Dial | Modal only | Most engaging, needs most space |

- Dial: vertical (default on mobile) or horizontal.
- All: 12-hour or 24-hour. 24-hour has no AM and PM buttons.

## Anatomy

1. Hour and minute fields (see [scroll fields](scroll-fields.md))
2. Separator
3. Period selector, AM and PM (12-hour only)
4. Input mode toggle
5. Container (modal)
6. Cancel and OK text buttons (modal)
7. Dial: face, numbers, selector centre, track and handle

## Measurements

Inline scroll and input:

| Attribute | Value |
| --- | --- |
| Field width | fills the space, 100dp min |
| Field height | 140dp min |
| Separator width | 16dp |
| Minute field to period buttons | 8dp |
| Period buttons and input toggle | 40x40dp, 8dp apart |
| Selected period corner | 12dp |

Modal scroll and input:

| Attribute | Value |
| --- | --- |
| Container | 304x200dp, 28dp corners |
| Padding | 12dp |
| Fields | 100x120dp |
| Separator width | 16dp |
| Minute field to period buttons | 8dp |
| Period buttons | 56x56dp, 8dp apart |
| Selected period corner | 16dp |
| Fields to action row | 8dp |
| Input toggle | 48dp |

Dial:

| Attribute | Vertical | Horizontal |
| --- | --- | --- |
| Container | 304x472dp | 572x376dp (sum of the parts) |
| Container corners | 28dp | 28dp |
| Padding | 12dp | 24dp |
| Fields | 100x120dp; 24-hour 132dp wide | 100x120dp |
| Separator width | 16dp | 16dp |
| Period buttons | 56x56dp, 8dp apart | 100x40dp, 16dp apart, 16dp below the fields |
| Selected period corner | 16dp | 12dp |
| Fields to dial | 12dp | 52dp |
| Dial to action row | 12dp | 24dp |
| Dial face | 256dp | 256dp |
| Selector handle | 48dp | 48dp |
| Selector centre | 8dp | 8dp |
| Selector track | 2dp | 2dp |
| Input toggle icon | 24dp | 24dp |

Text: period label title-medium, emphasized when selected; dial numbers body-large; separator emphasized display-large.

> Conflict: inline field height is 140dp min in the diagram. Its period column adds up to 136dp, and the token is 120dp, which matches the modal.

<details><summary>Baseline measurements</summary>

| Attribute | Input | Dial |
| --- | --- | --- |
| Padding | 24dp | 24dp |
| Headline to fields | 20dp | 20dp vertical, 72dp horizontal |
| Fields | 96x72dp | 96x80dp; 24-hour vertical 114dp wide |
| Separator width | 24dp | 24dp |
| Fields to period selector | 12dp | 12dp vertical, 16dp horizontal |
| Period selector | 52x72dp | vertical 52x80dp, horizontal 216x38dp |
| Fields to dial | none | 36dp vertical, 52dp horizontal |
| Content to action row | 24dp | 24dp |
| Dial face, handle, centre, track | none | 256, 48, 8, 2dp |

</details>

## Colour and states

| Part | Role |
| --- | --- |
| Modal container | surface-container |
| Fields and dial face | surface-container-lowest |
| Current value, separator, dial numbers | on-surface |
| Neighbour values in a scroll field | outline |
| Active field in input and dial | 2dp primary outline, primary digits |
| Selected period | primary-container, on-primary-container |
| Unselected period | surface-container-lowest, on-surface-variant |
| Dial selector | primary, number on-primary |
| Toggle icon | on-surface-variant |
| Cancel and OK | primary |

- Unselected period button: full round. Selected or pressed: rounded square.
- Focus: secondary ring, 3dp, 2dp outside the part. An active field keeps its primary outline inside the ring.
- Error (input): error-container fill, error outline and red digits, read from the picture.
- Disabled: content at 38%.
- Custom colours: keep contrast for both the current and the neighbour values.

## Layout

- Prefer inline, so people can see related content. It may open and close in place to save space.
- No room inline, on touch: put the scroll picker in a menu.
- Use a modal rarely, when the page is too full. Show it in a container, above a scrim. Inline usually needs no container.
- Scroll and input: let both fields grow evenly with the pane.
- Dial: use horizontal when there is more width or little height, such as a rotated phone. If height is still too small, or the page is zoomed in, switch to scroll or input.
- Large or narrow custom digits: make fields taller, so the neighbour values stay at least half visible.

## Behaviour

- Scroll: swipe a field; it snaps to a value on release. Tap a value above or below to move to it. Moving from 11 to 12 changes AM to PM.
- Dial: opens with the hour active. After an hour is picked, the minutes become active. Tap a field to edit it again. The selector sweeps to the new number with the fast spatial spring.
- 24-hour dial: 00 and 1 to 11 on the outer ring, 12 to 23 on the inner ring.
- Input: select a field and type. Show errors below the picker and colour the invalid field.
- Toggle: a keyboard icon opens input; a clock icon returns to the dial; a swipe icon returns to scroll. The container resizes and the value stays.
- Follow the system's 12-hour or 24-hour setting.
- Modal: enters and leaves like a [dialog](dialogs.md). OK confirms. Cancel or a tap on the scrim discards.

> Conflict: one caption gives the inner ring as 13 to 24. The other text and the pictures show 12 to 23.

## Do and don't

Don't
- Remove the input toggle without another way to type; some people cannot use the dial or scroll.
- Let the dial scroll or get cut off; change orientation or variant.

## Accessibility

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Next / previous element |
| Arrow keys, scroll field | Up / Down: previous / next value |
| Arrow keys, dial | Right or Down: clockwise. Left or Up: counter-clockwise |
| Arrow keys, period | Switches between AM and PM |
| Space or Enter | Opens a field for selection, allows typing in input, confirms a value, presses a button |

- Initial focus: the hour field.
- On the dial, Enter on a field moves focus to the numbers.
- Targets: at least 48dp high for each value in a scroll field (picture: 48, 52, 48dp), and 48x48dp for dial numbers, period buttons and toggle.

| Part | Name | Role |
| --- | --- | --- |
| Hour and minute, input | Hour, Minute | text input |
| Hour and minute, scroll | Hour, Minute | rotor; `spinbutton` on web (inferred) |
| Hour and minute, dial | Hour, Minute | toggle |
| Dial number | "Hour 7 of 12", "Hour 23" (24-hour), "Minute 24 of 60" | button |
| AM and PM | AM, PM | radio group |
| Toggle | "Toggle input picker", "Toggle dial picker", "Toggle scroll picker" | button |

> Conflict: the text starts dial focus at hour 12 or minute 0. The video starts at the selected hour.

> Conflict: AM and PM are a radio group in the text and table, but a button in the picture.

## Look at

- [Inline measurements](../full/media/components-time-pickers/mwahxsq8-15-3p.png) and [modal](../full/media/components-time-pickers/mwai24qa-16-3p.png)
- [Dial, vertical](../full/media/components-time-pickers/mwaidlwl-17-3p.png) and [horizontal](../full/media/components-time-pickers/mwaieqex-18-3p.png)
- [States](../full/media/components-time-pickers/mwah3fls-13-3p.png)
- [Scroll behaviour](../full/media/components-time-pickers/mul1fz56-gm3-time-picker-guidelines-19-ia-v01.mp4)
