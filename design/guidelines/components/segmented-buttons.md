# Segmented buttons

A row of two to five joined segments for choosing options, switching views or sorting.

Sources: [Overview](https://m3.material.io/components/segmented-buttons/overview) · [Specs](https://m3.material.io/components/segmented-buttons/specs) · [Guidelines](https://m3.material.io/components/segmented-buttons/guidelines) · [Accessibility](https://m3.material.io/components/segmented-buttons/accessibility) | Tokens: [`tokens/segmented-buttons.json`](../tokens/segmented-buttons.json)

## Status

Not recommended since M3 Expressive (May 2025). Build the connected [button group](button-groups.md) instead; it does mostly the same with a new look. Use this page only to maintain existing code.

## Use it when

- An existing product has 2 to 5 simple choices in one row.
- More than 5 choices, or complex ones: use [chips](chips.md).

## Variants

| Variant | Selection |
| --- | --- |
| Single-select | One segment at a time |
| Multi-select | None, some or all segments |

Each segment has an icon, a label, or both.

## Anatomy

1. Container
2. Segment
3. Icon (optional)
4. Label text (optional if there is an icon)
5. Check icon (selected)

## Measurements

| Attribute | Value |
| --- | --- |
| Height | 40dp |
| Segment width | container width divided by the number of segments |
| Outline | 1dp |
| Corner | full, at the ends of the row |
| Icon | 18dp |
| Side padding in a segment | 12dp min |
| Icon to label | 8dp |
| Label alignment | centre |
| Label | label-large |
| Target | 48dp high |
| Density 0, -1, -2, -3 | 40, 36, 32, 28dp high |

## Colour and states

- Outline: outline role, at least 3:1 contrast with the surface.
- Selected: secondary-container with on-secondary-container content.
- Unselected: no fill, on-surface content.
- Disabled: content on-surface at 38%, outline at 12%.
- State layer in the content colour of the segment: hover 8%, focus 10%, pressed 10%.

## Layout

- Keep margins between the row and the window edge.
- On large windows limit the padding in the segments, so the row does not fill the pane.
- Never wrap segments onto a second line.
- May sit on a bottom sheet or full-screen dialog.

## Behaviour

- On selection the icon turns into a check icon, if the segment also has a label. It turns back when deselected. Segment widths do not change.

## Content

- Keep labels short and similar in length. If a label does not fit, use an icon that is clear alone.
- Use one content type for all segments.

## Do and don't

Do
- Show selection with the check icon and the fill, so colour is not the only cue.

Don't
- Mix icon-only and text-only segments; the row becomes hard to compare.
- Use more than 5 segments; the choices no longer fit one glance.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves to the button |
| Arrow keys | Move between segments |
| Space or Enter | Selects or clears the focused segment |

- Initial focus: the first segment, whatever is selected. That is the left one in LTR, the right one in RTL.
- Roles: radio group for single-select, checkbox for multi-select.
- Accessible name: the label. For icon-only segments name the option, such as "Inexpensive" for one currency sign.

> Conflict: Accessibility says Space or Enter can unselect a single-select segment, and also that it behaves like a radio button, which cannot be unselected.

## Look at

- [Measurements](../full/media/components-segmented-buttons/mmp8rn0c-5-3p.png)
- [Density](../full/media/components-segmented-buttons/ma6lc5hl-6.png)
- [Icon to check](../full/media/components-segmented-buttons/mq6a9huq-gm3-buttons-segmented-buttons-guidelines-01-ia-v02.mp4)
