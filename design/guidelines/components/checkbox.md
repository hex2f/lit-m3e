# Checkbox

Selects one or more related options, or turns one item on or off.

Sources: [Overview](https://m3.material.io/components/checkbox/overview) · [Specs](https://m3.material.io/components/checkbox/specs) · [Guidelines](https://m3.material.io/components/checkbox/guidelines) · [Accessibility](https://m3.material.io/components/checkbox/accessibility) | Tokens: [`tokens/checkbox.json`](../tokens/checkbox.json)

## Use it when

- Several related options in a list can be chosen, including lists with sub-selections.
- A single item is turned on or off on desktop.
- One choice from a set: use a [radio button](radio-button.md). Standalone or wordy settings: use a [switch](switch.md).

## Variants

- State: unselected, selected, indeterminate (parent checkboxes only).
- Each state also has an error version.

## Anatomy

1. Container (the box)
2. Icon (check mark, or a dash when indeterminate)

## Measurements

| Attribute | Value |
| --- | --- |
| Container | 18x18dp |
| Container corner radius | 2dp |
| Outline, unselected | 2dp |
| Outline, selected | 0dp |
| Icon | 18dp, centred |
| State layer | 40dp circle |
| Target | 48dp |
| Focus ring | 3dp, 2dp outside the state layer circle |

## Colour and states

| State | Box | Icon | Hover and focus layer | Pressed layer |
| --- | --- | --- | --- | --- |
| Unselected | outline `on-surface-variant`; `on-surface` on hover, focus and press | - | `on-surface` | `primary` |
| Selected, indeterminate | `primary` | `on-primary` | `primary` | `on-surface` |
| Error, unselected | outline `error` | - | `error` | `error` |
| Error, selected | `error` | `on-error` | `error` | `error` |
| Disabled, unselected | outline `on-surface` at 0.38 | - | - | - |
| Disabled, selected | `on-surface` at 0.38 | `surface` | - | - |

- The pressed layer previews the next state: that is why its colour is swapped (inferred).
- Layer opacity: hover 0.08, focus 0.1, pressed 0.1.
- The adjacent text label is always `on-surface`, whatever the state.

> Conflict: tokens give focus a state layer of 0.1; the states diagram shows only the focus ring.

## Layout

- In expanded windows, group checkboxes in a bounded area such as a [side sheet](side-sheets.md).
- Do not apply density by default: it pushes targets below 48x48 CSS px. Let people opt in, and keep the controls that undo it at 48x48.

## Behaviour

- Selection shows at once. If the checkbox turns something on or off, apply it immediately.
- Clicking the text label toggles the checkbox as well.
- **Parent and children**: checking the parent checks all children; unchecking it clears all. A mix makes the parent indeterminate, and activating an indeterminate parent checks all.
- Children stay independent of each other.

## Content

- Keep labels easy to scan.

## Do and don't

**Do**
- Add a parent checkbox to longer lists: it makes selecting all efficient.

**Don't**
- Use switches for a list of related options: they take more space and do not read as a group.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Move focus to the checkbox |
| Space | Toggle it |

> Conflict: the page's keyboard table was copied from chips. It lists Space or Enter to activate, Backspace or Delete to remove an input chip, and arrows between chips. Only Tab and Space make sense for a checkbox (inferred).

- Link the text label to the control. The screen reader reads the label, then the role.
- The accessible label normally equals the visible label.

## Look at

- [Measurements](../full/media/components-checkbox/memn204f-5-3p.png): box, state layer and target.
- [All states](../full/media/components-checkbox/memmxoan-4-3p.png): selected, indeterminate, unselected and error, light and dark.
- [Parent and child](../full/media/components-checkbox/lwj3h4ri-gm3-components-checkbox-guidelines-2-v01.mp4): indeterminate behaviour.
