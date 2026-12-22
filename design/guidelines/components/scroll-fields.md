# Scroll fields

A vertical scrolling wheel for picking a number or other short value, with the current value in the centre.

Sources: [Overview](https://m3.material.io/components/scroll-fields/overview) · [Specs](https://m3.material.io/components/scroll-fields/specs) · [Guidelines](https://m3.material.io/components/scroll-fields/guidelines) · [Accessibility](https://m3.material.io/components/scroll-fields/accessibility) | Tokens: [`tokens/scroll-fields.json`](../tokens/scroll-fields.json)

## Status

New in M3 Expressive.

## Use it when

- People set a measurement: weight, distance, temperature, a camera value.
- Values have at most 4 digits, or larger steps between them.
- Time of day: use a [time picker](time-pickers.md).
- Exact or long numbers: use a [text field](text-fields.md).

## Variants

| Axis | Options |
| --- | --- |
| Size | Small (1-2 digits), medium (3 digits), large (4 digits), or a custom fixed size |
| Mode | Scroll, text input |
| List | Finite, or looping endlessly |
| Combination | One field, or several side by side, each with its own label |

## Anatomy

1. Container
2. Inactive value (above and below)
3. Active value
4. Active container with outline (input mode)
5. Active value in input mode
6. Caret (input mode)

## Measurements

| Attribute | Small | Medium | Large |
| --- | --- | --- | --- |
| Min width | 100dp | 120dp | 186dp |
| Side padding | 16dp | 16dp | 24dp |

| Attribute | Value |
| --- | --- |
| Height | 200dp default, 120dp min |
| Max width and height | fill the parent |
| Corner | 16dp, never less |
| Space between values | 16dp |
| Active value | display-large, emphasized |
| Inactive value | display-medium |
| Input mode outline | 2dp |
| Target of inactive value | 48dp high min, may reach outside the container |
| Target of active value | 52dp high in the picture |

- Fields hug their content by default, down to the minimum size.

> Conflict: medium min width is 144dp in the Guidelines text, 120dp in the diagram label and the token.

## Colour and states

- Container: surface-container-lowest.
- Inactive value: outline. Active value: on-surface.
- Input mode: outline, value and caret primary.
- Hover 8% and focus 10% state layer in on-surface.
- Focus ring: secondary, 3dp thick, 2dp outside the container.
- Disabled: content at 38%.
- High contrast: a thin outline on every field, a thicker one plus caret on the field in input mode.

## Layout

- Place fields inline with the content when possible, so people see what they are changing.
- No room: use a non-modal dialog. Use a modal dialog only when the page is too crowded for that.
- On larger windows make fields wider and taller to fill their container.
- Crop the inactive values at the container edge to show that more values exist.
- Fields may sit next to other controls, such as [button groups](button-groups.md).

## Behaviour

- Scroll by swiping, or tap an inactive value to move to it.
- The nearest value snaps to the vertical centre. It becomes darker and larger. Token: `spring.fast.spatial`.
- A keyboard button near the field switches to text input. In the video its icon changes to a gesture icon, the neighbouring values disappear, the caret appears and the numeric keyboard opens. After entry the neighbours return.
- For text values, complete the entry from the first typed character.
- Show errors below the fields and highlight the wrong value.

## Content

- Label each field when several fields track different values.
- Use steps between values to keep the list short.

## Do and don't

Do
- Always offer text input next to scrolling; keyboard users and precise entry need it.

Don't
- Scroll through consecutive numbers with 5 or more digits; it takes too long.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves focus to the field |
| Space or Enter | Activates the field |
| Up, Down | Selects the value above or below |

## Look at

- [Sizes](../full/media/components-scroll-fields/mwbnf8lc-04-3p.png)
- [States](../full/media/components-scroll-fields/mwbneeji-03-3p.png)
- [Targets](../full/media/components-scroll-fields/mugql74i-02.png)
- [High contrast](../full/media/components-scroll-fields/mwbng1dh-05-3p.png)
- [Scrolling and snapping](../full/media/components-scroll-fields/mugsv6yd-gm3-scroll-fields-guidelines-01-ia-v01.mp4)
- [Switch to text input](../full/media/components-scroll-fields/mugt5bp2-gm3-scroll-field-guidelines-11-ia-v01.mp4)
