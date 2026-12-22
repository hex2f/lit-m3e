# Text fields

Boxes for typing text, mostly in forms and dialogs.

Sources: [Overview](https://m3.material.io/components/text-fields/overview) · [Specs](https://m3.material.io/components/text-fields/specs) · [Guidelines](https://m3.material.io/components/text-fields/guidelines) · [Accessibility](https://m3.material.io/components/text-fields/accessibility) | Tokens: [`tokens/text-fields.json`](../tokens/text-fields.json)

## Status

- The Expressive style (June 2026) is recommended. Its tokens start with `text-fields.`.
- It has rounded corners on all sides, no active indicator line, and no notch in the outline. The label of the outlined field sits inside the box, as in the filled field.
- The baseline style is still supported. Its tokens start with `filled-text-field.` and `outlined-text-field.`; select and autocomplete have baseline tokens only.

## Use it when

- People must type a value.
- A search of the app's content: use [search](search.md).
- A choice from a fixed list: use a field with a [menu](menus.md).
- A date or time: a field may open a [date picker](date-pickers.md) or [time picker](time-pickers.md).

## Variants

| Variant | Use |
| --- | --- |
| Filled | The default |
| Outlined | When the filled container has too little contrast with the background |

| Text layout | Behaviour |
| --- | --- |
| Single line | Scrolls sideways when full. Not for long answers |
| Multi-line | Starts at one line and grows with the text |
| Fixed height | Starts tall and scrolls inside. On web, prefer it to multi-line when you want long answers |

Arrangement: standard (separate fields) or connected (a group of up to 3).

## Anatomy

1. Container (filled) or outline (outlined)
2. Leading icon (optional)
3. Label
4. Trailing icon (optional)
5. Supporting text (optional)
6. Character counter (optional)
7. Prefix (optional)
8. Suffix (optional)
9. Input text
10. Caret

## Measurements

| Attribute | Expressive | Baseline |
| --- | --- | --- |
| Min height | 56dp | 56dp |
| Corner radius | 16dp (see conflict) | 4dp; filled: top corners only |
| Outline | 1dp | 1dp; focused 3dp |
| Active indicator, filled | none | 1dp; focused 2dp |
| Padding left and right | 16dp | 12dp beside an icon, 16dp beside text |
| Padding top and bottom, label and input | 8dp | 8dp |
| Icon | 24dp | 24dp |
| Icon to text | 16dp | 16dp |
| Image in the field | 24dp high | 24dp high |
| Container to supporting text | 2dp | 4dp |
| Supporting text height | 12dp | 16dp |
| Supporting text inset, both sides | 16dp | 12dp |
| Supporting text to counter | 16dp | not given |
| Input text | body-large | body-large |
| Label, resting | body-large | body-large |
| Label, floating | label-small | body-small |
| Supporting text | label-small | body-small |

| Arrangement | Gap | Corners |
| --- | --- | --- |
| Standard | 20dp min | 16dp |
| Connected | 2dp | outer 16dp, inner 4dp |

> Conflict: Expressive corner radius is 16dp in the table and diagrams, but `shape.medium` (12dp) in tokens. The diagrams are also drawn at about 12dp.

> Conflict: supporting text height is 12dp on the page. The label-small line height is 16dp.

## Colour and states

Expressive:

| Part | Role |
| --- | --- |
| Filled container | surface-container |
| Label, icons, placeholder, supporting text | on-surface-variant |
| Input text, prefix, suffix | on-surface |
| Caret | primary |

- The label stays on-surface-variant when focused. Baseline turns it primary.
- Hover: 8% on-surface state layer. The outlined field also gets it.
- Focus: the label moves up, and the caret and clear button appear.
- Error, filled: container error-container.
- Error, outlined: outline error, no fill.
- Error, both: label, trailing icon, caret and supporting text error. Input text stays on-surface.
- Disabled: container on-surface 10% (filled), all content 38%.

> Conflict: the outline is the outline role on the page, outline-variant in tokens. The pictures match outline-variant.

> Conflict: tokens define a 3dp primary focus ring inside the edge. The states pictures show no ring.

## Layout

- Compact: fields may fill the width.
- Expanded and larger: limit the width with columns, panes, margins or a container.
- Keep the same gap between all standard fields. 20dp leaves room for supporting or error text without moving content.
- Use one variant per form.
- RTL: mirror the whole field, including text entry and icon positions. Flip only icons that have a direction.

Connected fields:

- Group at most 3 related fields. Side-by-side fields can share a row.
- The component does not do this itself; set the gap and corners.
- Show the error under the field it belongs to, and push the next field down. Join the fields again when it is fixed.
- Allow one line of error text only. If it may wrap, use standard fields.

## Behaviour

- The label rests in the vertical centre. On focus or with a value it shrinks and moves to the top of the container. It returns when the field is left empty.
- A clear button in the trailing slot is part of the field by default.
- Error: swap the supporting text for the error text and show an error icon. Change them back when the value is valid.
- Read-only: show the value, and say so in the supporting text.

## Content

- Label: always visible, short, one line.
- Mark required fields with one of: a note for the whole form, "Required" or "Optional" as supporting text, or an explained asterisk, ideally in the same colour.
- If most fields are required, mark the optional ones.
- Supporting text: ideally one line, always visible.
- Prefix and suffix: currency, unit, limit or fixed ending such as an email domain. With a suffix, input may be right-aligned.
- Length limit: show a character or word counter at the trailing edge.
- Error text: say how to fix it. If several errors are possible, address the most likely one.

## Do and don't

Do
- Add an error icon; it helps people who cannot see the colour change.

Don't
- Cut or wrap the label; people lose the question.
- Mix filled and outlined fields on one page; the form looks inconsistent.
- Show error text as well as supporting text; it shifts the content below.
- Connect more than 3 fields; use menus for more options.
- Stretch fields across large windows; they are hard to read.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves to the leading icon button, if any, then to the field. Skips disabled fields |

- Contrast: 4.5:1 for label and input text, 3:1 for icons (the page writes "4:5:1").
- Accessible name: the label text, with the asterisk if there is one. Role: text input.
- Supporting text: connect it with `aria-describedby`. Fallback: add it to the name.
- Error text: role alert.
- Counter: say both numbers, such as "Character count, 148 of 200 characters entered".
- Icon buttons: name the action, such as "Show password". Other icons: name the meaning, such as "Error".
- Give the nested icon button and the field full-size targets.

## Look at

- [Measurements, Expressive](../full/media/components-text-fields/mxf4yoea-09-3p.png)
- [Connected and standard spacing](../full/media/components-text-fields/mwxlbp4o-10-3p.png)
- [States, filled](../full/media/components-text-fields/mxgbznt8-07-3p.png) and [outlined](../full/media/components-text-fields/mxgbeb2d-08-3p-1.png)
- [Error in connected fields](../full/media/components-text-fields/mvuotlxe-34.png)
- [Label motion](../full/media/components-text-fields/mwbckf3s-gm3-text-fields-guidelines-13-v1.mp4) (baseline style)
