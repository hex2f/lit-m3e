# Snackbar

A short message at the bottom of the window about something the app did or will do.

Sources: [Overview](https://m3.material.io/components/snackbar/overview) · [Specs](https://m3.material.io/components/snackbar/specs) · [Guidelines](https://m3.material.io/components/snackbar/guidelines) · [Accessibility](https://m3.material.io/components/snackbar/accessibility) | Tokens: [`tokens/snackbar.json`](../tokens/snackbar.json)

## Use it when

- The message has low priority and people may ignore it.
- People must decide or act: use a [dialog](dialogs.md).
- The message needs an icon or a link: use another component, such as a dialog.

## Variants

| Configuration | Layout |
| --- | --- |
| One line | Text only |
| One line with action | Action at the trailing end |
| Two lines | Text only |
| Two lines with action | Action at the trailing end, centred vertically |
| Two lines with long action | Action on a third line, trailing |

Each can have a close button.

## Anatomy

1. Container
2. Supporting text
3. Action, a text button (optional)
4. Close icon button (optional)

## Measurements

| Attribute | Value |
| --- | --- |
| Height, one line | 48dp |
| Height, two lines | 68dp |
| Leading padding | 16dp |
| Trailing padding after an action | 8dp |
| Action to close icon | 12dp |
| Close icon | 24dp |
| Trailing padding after the close icon | 12dp |
| Corner | 4dp |
| Elevation | level 3 |
| Text | body-medium |
| Action | label-large |

> Conflict: two-line height is 68dp in tokens and in the picture, 64dp in the Guidelines text.

## Colour and states

- Container: inverse-surface, opaque. Slight transparency is acceptable only if the text stays clear.
- Text and close icon: inverse-on-surface.
- Action and its state layer: inverse-primary. It must differ from the text colour.

## Layout

- Place it at the bottom, in front of content, with a margin on every side.
- Move it up to clear a FAB, docked toolbar or navigation bar. Put it above a FAB, never in front or behind.
- Compact: fixed distance to the leading, trailing and bottom edges. Grow in height for a second line.
- Medium and larger: grow in width and aim for one line of 40 to 60 characters. Align left or centre, always in the same place.
- Full width only when there is no app bar or navigation bar.
- Do not cover the element that has keyboard focus.

> Conflict: the text says a full-width snackbar can push a FAB up. Another rule says not to animate other components, such as a FAB, with the snackbar.

## Behaviour

- Show one at a time. The next one waits until the first is gone. An update may replace an outdated message at once.
- No action: may close by itself after 4 to 10 seconds.
- With an action: stays until the person acts or dismisses it.
- It never blocks the page.
- On web, an auto-closing snackbar needs the same message inline near the trigger, such as "Save" changing to "Saved". Otherwise give it an action so that it stays.

## Content

- Keep the text to one line if possible; two lines at most in compact windows.
- Use one action at most, such as "Undo". A "Dismiss" action is not needed when it closes by itself.
- No icons, styled text or inline links.

## Do and don't

Do
- Offer the same action somewhere else; a snackbar must not be the only way to do a core task.

Don't
- Stack snackbars or place them side by side; people miss messages.
- Use a filled or elevated button; it draws too much attention.
- Cover navigation or common targets; people cannot reach them.
- Change the container shape much; people will not recognise it.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves between interactive elements |
| Escape | Closes the snackbar when it has focus |

- Role: status, a polite live region. Announce the message but do not move focus to it.
- Do not trap focus.
- On web, provide and document a shortcut that moves focus to a snackbar with an action, such as Alt+G.
- When focus leaves, return it to the element that triggered the snackbar, or to the next logical element if that one is gone.
- If it appears at app start, announce it after the page title.

## Look at

- [Measurements](../full/media/components-snackbar/m8otc9es-3-3p.png)
- [Configurations](../full/media/components-snackbar/lxli48dd-5.png)
- [Consecutive snackbars](../full/media/components-snackbar/lwp06c42-gm3-components-snackbar-guidelines-2-4-v02.mp4)
- [Roles and labels](../full/media/components-snackbar/mff15na8-06.png)
- [Focus return](../full/media/components-snackbar/lwp0eako-gm3-components-snackbar-accessibility-1-v01.mp4)
