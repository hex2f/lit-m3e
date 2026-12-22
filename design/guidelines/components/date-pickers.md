# Date pickers

Let people choose a date or a date range, from a calendar or by typing.

Sources: [Overview](https://m3.material.io/components/date-pickers/overview) · [Specs](https://m3.material.io/components/date-pickers/specs) · [Guidelines](https://m3.material.io/components/date-pickers/guidelines) · [Accessibility](https://m3.material.io/components/date-pickers/accessibility) | Tokens: [`tokens/date-pickers.json`](../tokens/date-pickers.json)

## Use it when

| Situation | Picker |
| --- | --- |
| Medium and expanded windows; any date, near or distant | Docked |
| Compact windows; date near today; ranges such as a flight or hotel stay | Modal (full-screen on compact is recommended) |
| Date that needs no calendar, such as a date of birth | Modal date input, docked picker, or a plain [text field](text-fields.md) with a format hint |

Do not use the modal calendar for dates far in the past or future.

## Variants

- **Docked**: text field with a calendar that opens below it. Views: day, month list, year list.
- **Modal**: calendar in a [dialog](dialogs.md). Views: single date, date range, year grid. Full-screen version for compact.
- **Modal date input**: one or two text fields in a dialog, for a single date or a range.

## Anatomy

| Docked | Modal | Modal date input |
| --- | --- | --- |
| Outlined text field with calendar icon | Supporting text (what to select) | Supporting text |
| Month: previous, menu button, next | Headline (current selection) | Headline |
| Year: previous, menu button, next | Edit icon button | Calendar icon button |
| Weekday labels | Divider | Divider |
| Dates: unselected, today, selected, outside month | Month and year menu button; previous and next | Outlined text field(s) |
| Text buttons | Weekday labels and dates | Text buttons |
| Container | Text buttons, container | Container |

The range version adds a close button, "Save", month subheads and the in-range indicator.

## Measurements

**Docked**

| Attribute | Value |
| --- | --- |
| Container | 360dp wide, 16dp corners |
| Height with six weeks | 460dp in the diagram, 456dp in the tokens |
| Side padding | 12dp |
| Top padding | 20dp |
| Arrow icon | 24dp |
| Header to weekdays | 30dp |
| Weekday label | 24dp |
| Weekdays to dates | 16dp |
| Date cell | 48dp; visible circle 40dp |
| Today outline | 1dp |
| Dates to buttons | 8dp |
| Text buttons | 36dp high, 16dp apart, 12dp below |
| Menu button | 40dp high, icon 18dp (token); 24dp icon area in the diagram |
| Month or year list item | 48dp high |
| List: start padding, check icon, gap | 16dp, 24dp, 16dp |
| List: end padding, bottom padding | 16dp, 20dp |

**Modal, single date**

| Attribute | Value |
| --- | --- |
| Container | 360x524dp, 28dp corners |
| Header | 120dp high |
| Header start padding | 24dp |
| Header top padding | 16dp |
| Supporting text to headline | 36dp |
| Headline | 40dp line, 268dp wide |
| Below headline | 12dp |
| Edit button | 48dp, 8dp after the headline, 12dp from the edge |
| Month row | 48dp, with 4dp above and below; menu button 40dp; arrows 48dp |
| Body side padding | 12dp |
| Date | 48dp target, 40dp circle |
| Dates to buttons | 8dp |
| Buttons | 40dp high, 8dp apart, 12dp below |

**Modal, year grid** (differences)

| Attribute | Value |
| --- | --- |
| Month row | 24dp with 16dp above and below |
| Grid | 3 columns, 288dp high, scrolls |
| Year | 72x36dp, fully rounded |
| Gap between buttons | 16dp in this diagram |

**Range, full-screen**

| Attribute | Value |
| --- | --- |
| Container corners | 0dp |
| Header height | 128dp (token) |
| Top padding below the status bar | 12dp |
| Close and edit buttons | 48dp |
| "Save", "Cancel" and "OK" | 40dp high |
| Close button to headline | 16dp |
| Supporting text to headline | 8dp |
| Below headline | 12dp |
| Side and bottom padding | 12dp |
| Weekdays to first month | 16dp |
| Month subhead to dates | 12dp for the first month, 8dp for the next |
| Dates to next subhead | 20dp |
| Gap between date rows | 8dp |
| In-range indicator | 40dp high |

**Modal date input**

| Attribute | Value |
| --- | --- |
| Container width | 328dp, 28dp corners |
| Side padding | 24dp |
| Top padding | 16dp |
| Supporting text to headline | 36dp |
| Above and below the divider | 10dp each |
| Icon | 24dp |
| Text field to buttons | 16dp and 8dp, with a hairline between |
| Buttons | 40dp high, 16dp apart, 12dp below |

> Conflict: the token gives the date input a height of 512dp; the diagram draws it at roughly 278dp. Let the content set the height (inferred).

> Conflict: in the month list diagram, the space under the header is labelled 30dp but drawn at about 20dp.

## Colour and states

| Element | Role |
| --- | --- |
| Container | `surface-container-high`, elevation level 3 (full-screen range: level 0) |
| Headline | `on-surface` |
| Supporting text, icons, menu buttons, month subheads | `on-surface-variant` |
| Weekdays, unselected date | `on-surface` |
| Today | `primary` text and outline |
| Selected date or year | `primary`, text `on-primary` |
| In-range | `secondary-container`, text `on-secondary-container` |
| Unselected year (grid) | `on-surface-variant` |
| Outside month | `on-surface` at 0.38 |
| Selected list item | `surface-variant`, text and check mark `on-surface` |
| Text buttons, focused text field | `primary` |
| Divider | `outline-variant` |

- State layer: hover 0.08, focus 0.1, pressed 0.1. Colour: `on-surface-variant` for unselected, `primary` for today, `on-primary` for selected, `on-primary-container` in range.
- Focus also shows a ring around the date or year. Disabled dates and years are dimmed.
- While the month list is open, the year button is disabled, and the other way round.

> Conflict: the modal headline token is `on-surface-variant`; the diagram and its legend use `on-surface`. The docked legend lists outside-month dates as `on-surface-variant`; the token is `on-surface` at 0.38.

## Layout

- Picker sizes are fixed. Never scale them with the window.
- Docked: directly below the field, aligned with its start edge; it covers the content below.
- Compact: the modal picker may fill the screen, for legibility and larger targets.

## Behaviour

- **Docked**: typing and the calendar are both available at once. The month arrows slide the next month in sideways while it fades in. The container height adapts to the number of weeks.
- Month and year menus replace the calendar inside the same container; the arrow flips and a check mark shows the current choice.
- **Modal**: swipe sideways or use the arrows for months. Header and buttons stay put. Tap the year for the grid, scroll it vertically, and tap a year to return to the calendar.
- **Range**: tap the start date, then the end date. The headline fills in step by step ("Start – End", "Aug 17 – End", "Aug 17 – Aug 23") and the band connects both. Months scroll vertically.
- **Switching**: the edit icon turns the calendar into the text input and the calendar icon turns it back. The dialog resizes from its top while the calendar fades, and the keyboard slides in. The date is kept.
- **Appearing**: modal pickers use enter and exit: the surface unfolds downwards while it and the scrim fade in. It folds upwards and fades out on close.
- **Closing**: "OK" confirms, "Cancel" or a click outside dismisses. Until then focus stays inside. Full-screen adds a close button and "Save".

## Content

- Field label: the purpose, such as "Event date". Match the placeholder of the empty field.
- Helper text: the format. Default "MM/DD/YYYY"; adapt it to the locale.

## Do and don't

**Do**
- Offer typed input in every picker: the calendar must be optional.
- Mark today and the selection differently: outline against fill.

**Don't**
- Scale the picker up on large screens.
- Reformat text while someone is typing (input mask): it confuses screen reader users.
- Add a "Clear" button unless it is needed: it is one more tab stop.

## Accessibility

| Key | Action |
| --- | --- |
| Enter | Close the calendar and save the date |
| Page Up, Page Down | Same date in the previous or next month |
| Home, End | First day of the month (source gives one description for both keys) |
| Shift + Page Up, Page Down | Same date in the previous or next year |
| Shift + M | Open the month list |
| Shift + Y | Open the year list |

> Conflict: the first row of the source table is broken ("Enter" is described as "Enter"). It does not list arrow keys; move by day and week with them (inferred).

- Show shortcuts in the button's tooltip on hover and focus, and include them in its description.
- Text field and calendar icon are separate tab stops. Only the icon opens the calendar for keyboard users.
- Format the date on Enter or when leaving the field. Accept dashes, spaces, slashes, dots and leading zeros.
- Targets are 48x48dp; do not raise the density.
- Date contrast at least 4.5:1.
- Weekdays are not focusable; show the full name in a tooltip on hover.

| Element | Role |
| --- | --- |
| Previous and next, month and year menus | Button |
| Weekdays | Column header |
| Month | Grid |

- Announce full dates, for example "Monday, August 17, 2025", not only "17".

## Look at

- [Docked measurements](../full/media/components-date-pickers/mel11ou5-05-3p.png)
- [Modal measurements](../full/media/components-date-pickers/mel16bx5-14-3p.png)
- [Range measurements](../full/media/components-date-pickers/mel175wp-16-3p.png)
- [Date and year states](../full/media/components-date-pickers/me6w02sb-22b-3p.png)
- [Range selection](../full/media/components-date-pickers/lwhklm21-gm3-components-datepickers-guidelines-3-1-v01.mp4)
- [Switching to text input](../full/media/components-date-pickers/lwhksla9-gm3-components-datepickers-guidelines-4-2-v01.mp4)
