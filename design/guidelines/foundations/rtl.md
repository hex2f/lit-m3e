# Bidirectionality and RTL

How layouts and components change for right-to-left languages such as Arabic, Hebrew, Farsi and Urdu.

Sources: [Bidirectionality and RTL](https://m3.material.io/foundations/layout/bidirectionality-rtl)

Name parts, properties and tokens "leading" and "trailing", never "left" and "right". On the web, use CSS logical properties (`margin-inline-start`, `inset-inline-end`) and `dir="rtl"` (inferred).

## What mirrors

| Mirrors | Does not mirror |
| --- | --- |
| Overall layout, reading order from top right | Media controls and media progress (always LTR) |
| Text alignment and direction | Clock faces and time digits (hour, then minutes) |
| Back, forward and other directional icons | Clock icons, circular refresh, icons with clockwise arrows |
| Send icon | Circular progress (always clockwise) |
| Linear progress: fills from the right | Linear progress and timelines in Hebrew |
| Help (question mark) in some languages, such as Urdu and Persian | Email addresses: the domain stays to the right of the user name |
| AM/PM selector and buttons of a clock | Graphs and charts in Persian and Urdu |
| Order of tools, app bar items, chips, columns | |
| Swipe actions and predictive back | |

> Conflict: media controls. The media player section says they are always LTR; the icon section names only Hebrew as keeping them LTR. Keeping them LTR everywhere satisfies both.

> Conflict: the media player image (Urdu) shows the back arrow on the left, pointing left, with search on the right. The icon and app bar guidance put back on the right, pointing right.

## Text

- Set both alignment and direction. LTR direction with right alignment scrambles the word order.
- Test these: text entry, cursor position, punctuation, phone numbers, URLs, email addresses.
- A user name may be typed RTL, with the cursor moving left, but `@domain` stays to its right.
- Isolate LTR fragments inside RTL text, for example with `<bdi>` (inferred).

## Components

| Component | In RTL |
| --- | --- |
| [Navigation rail](../components/navigation-rail.md), collapsed or expanded | On the right edge. The expanded rail opens from there, with mirrored icons |
| [App bars](../components/app-bars.md) | Leading icon on the right, actions on the left, title right-aligned |
| [Badges](../components/badges.md) | Top left of the icon |
| [Toolbars](../components/toolbars.md) | Tool order mirrored; the FAB of a floating toolbar goes to the left |
| [Text fields](../components/text-fields.md) | Leading icon on the right, trailing icon on the left |
| [Chips](../components/chips.md) | Leading icon or check mark on the right, trailing icon on the left |
| [Time pickers](../components/time-pickers.md) | Dial clockwise and hour left of minutes. AM/PM on the left, confirm and cancel on the left, keyboard icon on the right |
| [Progress indicators](../components/progress-indicators.md) | Linear starts at the right. Circular is unchanged |
| [Lists](../components/lists.md) | Swipe from the left reveals what LTR reveals from the right |
| [Feed, list-detail, supporting pane](canonical-layouts.md) | Fully mirrored |

## Clock format

The 24-hour clock is common where English is not the main language. Follow the locale (inferred).

## Do and don't

**Do**
- Mirror gestures together with the layout, so that movement and visuals agree.

**Don't**
- Reverse the parts of an email address: the domain goes last.
- Flip every icon: only those that show direction.

## Look at

- [LTR and mirrored layout](../full/media/foundations-layout-bidirectionality-rtl/msftouf7-01.png)
- [App bars in RTL](../full/media/foundations-layout-bidirectionality-rtl/msfue0zv-16.png)
- [Text field icons in RTL](../full/media/foundations-layout-bidirectionality-rtl/msfuhyps-19.png)
- [12-hour clock in RTL](../full/media/foundations-layout-bidirectionality-rtl/msfu4524-09.png)
- [Progress in RTL](../full/media/foundations-layout-bidirectionality-rtl/msftutz2-06.png)
- [Media player in RTL](../full/media/foundations-layout-bidirectionality-rtl/msfu1nlp-07.png)
