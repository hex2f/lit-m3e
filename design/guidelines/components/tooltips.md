# Tooltips

A small label or note that explains another element.

Sources: [Overview](https://m3.material.io/components/tooltips/overview) · [Specs](https://m3.material.io/components/tooltips/specs) · [Guidelines](https://m3.material.io/components/tooltips/guidelines) · [Accessibility](https://m3.material.io/components/tooltips/accessibility) | Tokens: [`tokens/tooltips.json`](../tokens/tooltips.json)

## Use it when

- An element has no visible text, such as an [icon button](icon-buttons.md): use a plain tooltip.
- A term, element or new feature needs a longer explanation: use a rich tooltip.
- The information is critical, such as a warning about deletion: use a [dialog](dialogs.md).

## Variants

| Variant | Content |
| --- | --- |
| Plain | A short label |
| Rich | Supporting text, with an optional subhead, inline link and up to 2 text buttons |

A rich tooltip is transient (default) or persistent.

## Anatomy

Plain:

1. Container
2. Supporting text

Rich:

1. Container
2. Subhead (optional)
3. Supporting text
4. Text buttons (optional, up to 2)

## Measurements

| Attribute | Plain | Rich |
| --- | --- | --- |
| Min height | 24dp | not given |
| Max height | 56dp (token) | not given |
| Width | 40dp min, 320dp max (tokens) | not given; drawn at about 312dp |
| Corners | 4dp | 12dp |
| Padding left and right | 8dp | 16dp |
| Padding top | 4dp (token) | 12dp |
| Padding bottom | 4dp (token) | 8dp with buttons |
| Subhead to text | none | 4dp |
| Text to buttons | none | 12dp |
| Elevation | none | level 2 |
| Subhead | none | title-small |
| Supporting text | body-small | body-medium |
| Button label | none | label-large |

| Distance to the element | Value |
| --- | --- |
| Plain, element with a visible edge | 4dp |
| Plain, element without one, such as text | 8dp |

> Conflict: max height of a plain tooltip is 56dp in tokens. The diagram shows four lines, about 72dp.

## Colour and states

- Plain: inverse-surface container, inverse-on-surface text.
- Rich: surface-container container, on-surface-variant subhead and text, primary buttons.

## Layout

- Plain: centred above the element. In an [app bar](app-bars.md), below it.
- Rich: below and to the right, touching the element's corner in the pictures. Move it to another corner if it would leave the screen, in steps of 8dp.
- Desktop: it may be centred below the element.
- Never cover the element it explains.

## Behaviour

| | Transient | Persistent (rich only) |
| --- | --- | --- |
| Opens on | Hover or focus; touch and hold on mobile | Click or tap; or page load, for a new feature |
| Closes | 1.5 seconds after leaving the element | When the person uses another element |

- Hover does not open a persistent tooltip.
- Show one tooltip at a time. Opening one closes the other at once.
- Keep it open while the pointer moves inside the target area.

## Content

- Plain: a few words on one line, such as "Settings".
- Subhead: a summary on one line. Use one if the tooltip opens by itself.
- Buttons: short enough to sit side by side, and related to the text.

## Do and don't

Do
- Label every icon-only button with a plain tooltip.

Don't
- Repeat a visible label; it adds nothing.
- Hide critical information in a tooltip; it is easy to miss.
- Put several facts or lines in a plain tooltip; use a rich one.
- Stack the buttons; shorten them.
- Use a persistent rich tooltip on an icon button.

> Conflict: the accessibility page shows a rich tooltip that opens when an information icon button is selected.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves to a link or button in the tooltip |
| Space or Enter | Activates it |

- Role: `tooltip`. Links and buttons inside follow their own rules.
- It must also open by keyboard or switch input, not by hover only.
- Focus order: the element, then the inline link, then the buttons.
- Do not trap focus. People must be able to go on through the page.
- Do not block content that people need to finish a task.

## Look at

- [Plain measurements](../full/media/components-tooltips/mg6bgjww-03-3p.png)
- [Rich measurements](../full/media/components-tooltips/mg6big7s-06-3p.png)
- [Rich configurations](../full/media/components-tooltips/mg6biuoq-07-3p.png)
- [Rich placement in each corner](../full/media/components-tooltips/me6riq0z-15.png)
