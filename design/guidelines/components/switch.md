# Switch

A control that turns one setting on or off at once.

Sources: [Overview](https://m3.material.io/components/switch/overview) · [Specs](https://m3.material.io/components/switch/specs) · [Guidelines](https://m3.material.io/components/switch/guidelines) · [Accessibility](https://m3.material.io/components/switch/accessibility) | Tokens: [`tokens/switch.json`](../tokens/switch.json)

## Use it when

- A single setting is on or off, independent of others, and applies at once.
- Several related options from a list, or a choice that needs saving: use a [checkbox](checkbox.md).
- One option from a set: use [radio buttons](radio-button.md).
- Two opposing views, such as list and map: use a connected [button group](button-groups.md).
- Starting an action: use a [button](buttons.md).

## Variants

- No icons.
- Icon on the selected state only.
- Icon on both states.

## Anatomy

1. Track
2. Handle
3. Icon in the handle (optional)

## Measurements

| Attribute | Value |
| --- | --- |
| Track | 52x32dp, full corner |
| Track outline, unselected | 2dp |
| Handle, unselected without icon | 16dp |
| Handle, unselected with icon | 24dp |
| Handle, selected | 24dp |
| Handle, pressed | 28dp |
| Icon | 16dp |
| State layer | 40dp circle, centred on the handle |
| Target | 48dp |
| Handle centre to track end | 16dp in every state (inferred from the drawings) |

## Colour and states

| Part | Unselected | Selected |
| --- | --- | --- |
| Track | surface-container-highest | primary |
| Outline | outline | none |
| Handle | outline | on-primary |
| Handle, hovered or pressed | on-surface-variant | primary-container |
| Icon | surface-container-highest | primary |
| State layer | on-surface | primary |

- State layer: hover 8%, focus 10%, pressed 10%. It extends beyond the track.
- Focus: a ring around the whole track, 2dp outside it, 3dp thick, secondary.
- Disabled selected: track on-surface 12%, handle surface 100%, icon on-surface 38%.
- Disabled unselected: track surface-container-highest and outline on-surface, both 12%; handle on-surface 38%.
- Adjacent label: on-surface in every state. Supporting text: on-surface-variant.

> Conflict: selected icon is on-primary-container on the page, primary in tokens.

> Conflict: tokens change the handle colour and add a state layer on focus. The states picture shows only the ring.

## Layout

- Usually stacked in a settings list, with the label inline.
- Do not reduce density by default; targets would drop below 48dp.

## Behaviour

- Tap or drag. The handle grows to 28dp while pressed, slides to the other end, then settles at its new size. Track colour and icon change on the way.
- The effect starts at once, without a save step.

## Content

- Label every switch. Say what it does when it is on. Keep it short.
- Icons must mean on or off, such as a check and an X.

## Do and don't

Do
- Use the larger handle and an icon to show "on" at a glance; colour alone is not enough.

Don't
- Put text such as "On" in the switch; it is too small to read.
- Use unclear icons, such as a moon or pencil; they do not say on or off.
- Require a save button; people expect an immediate effect.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves to the switch |
| Space or Enter | Toggles it |

- Role: switch. Accessible name: the adjacent label.
- Vague label: make the visible text clearer, or give a fuller accessible name. "Photo album" becomes "Photo album access".

## Look at

- [States](../full/media/components-switch/mg66iwsh-04-3p.png)
- [Sizes without icons](../full/media/components-switch/mg66jzjg-05-3p.png), [with icons](../full/media/components-switch/mg66mxl5-07-3p.png), [pressed](../full/media/components-switch/mg66kbil-06-3p.png)
- [Toggle motion](../full/media/components-switch/lwabqzdx-gm3-components-switch-4-v01.mp4)
