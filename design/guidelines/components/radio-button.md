# Radio button

A control for choosing exactly one option from a visible list.

Sources: [Overview](https://m3.material.io/components/radio-button/overview) · [Specs](https://m3.material.io/components/radio-button/specs) · [Guidelines](https://m3.material.io/components/radio-button/guidelines) · [Accessibility](https://m3.material.io/components/radio-button/accessibility) | Tokens: [`tokens/radio-button.json`](../tokens/radio-button.json)

## Use it when

- One option can be chosen and there are five or fewer, all worth showing.
- Several options can be chosen: use a [checkbox](checkbox.md).
- One setting is on or off: use a [switch](switch.md).
- Space is tight: consider a [menu](menus.md). It costs extra taps and hides the options.

## Anatomy

1. Icon (selected or unselected)
2. Adjacent label text (required)

## Measurements

| Attribute | Value |
| --- | --- |
| Icon | 20dp |
| State layer | 40dp circle |
| Target | 48dp |

## Colour and states

- Selected icon: primary. Unselected icon: on-surface-variant, on-surface when hovered, focused or pressed.
- Label: on-surface in every state. Do not change it on selection.
- Hover and focus state layer: primary when selected, on-surface when unselected.
- Pressed state layer uses the opposite colour: on-surface when selected, primary when unselected.
- Disabled: on-surface at 38%.
- The focus ring in the pictures sits close around the icon, inside the 40dp state layer.

## Layout

- Stack options vertically. Avoid horizontal lists.
- Do not nest radio buttons.
- Do not reduce density by default; targets would drop below 48dp. Let people choose a denser layout, and keep the control for that setting at 48dp.

## Behaviour

- A tap on the icon or on the label selects the option.
- Selecting one option clears the other.
- Tapping the selected option does nothing. To allow an empty choice, add a "No option" item or a "Clear selection" action.
- Apply the choice at once, except in a dialog or page that has a save step.

> Conflict: Guidelines say one option is always preselected. Accessibility says a group may start with none selected. Support both; preselect by default.

## Content

- Give each option its own short label that is easy to scan.
- Give the group a title.

## Do and don't

Do
- Show all options when there are five or fewer; people compare them at a glance.

Don't
- Use radio buttons for multiple choice; people expect a single choice.
- Leave out labels; the control means nothing alone.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves into the group, to the selected option, or the first if none is selected |
| Shift + Tab | Moves into the group, to the selected option, or the last if none is selected |
| Arrow keys | Move to and select the previous or next option; wraps around |
| Space | Selects the focused option; no effect if already selected |

- Group role: radio group, named by its title.
- Option role: radio button, named by its label text.

## Look at

- [States](../full/media/components-radio-button/md8jqfvs-04-3p.png): includes the swapped pressed colours.
- [Measurements](../full/media/components-radio-button/md8juo16-05-3p.png)
- [Selection](../full/media/components-radio-button/mcelaxg0-gm3-radio-button-accessibility-01-ia-v01.mp4)
