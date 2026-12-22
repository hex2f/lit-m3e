# Split button

A button for one main action, joined to a small button that opens a menu of related actions.

Sources: [Overview](https://m3.material.io/components/split-button/overview) · [Specs](https://m3.material.io/components/split-button/specs) · [Guidelines](https://m3.material.io/components/split-button/guidelines) · [Accessibility](https://m3.material.io/components/split-button/accessibility) | Tokens: [`tokens/split-buttons.json`](../tokens/split-buttons.json)

## Status

New in M3 Expressive (May 2025).

## Use it when

- One action is the main one and others are close variations of it.
- Only one action exists: use a [button](buttons.md).
- Only a menu is needed: use an [icon button](icon-buttons.md) with a [menu](menus.md).
- Several equal actions: use a [button group](button-groups.md).

## Variants

| Axis | Options |
| --- | --- |
| Colour | Elevated, filled, tonal, outlined (no text style) |
| Size | XS, S (default), M, L, XL |
| Leading button content | Icon and label, label only, icon only |

## Anatomy

1. Leading button
2. Icon (optional if there is a label)
3. Label text (optional if there is an icon)
4. Trailing button, always with the expand and collapse chevron

## Measurements

| Attribute | XS | S | M | L | XL |
| --- | --- | --- | --- | --- | --- |
| Height | 32dp | 40dp | 56dp | 96dp | 136dp |
| Space between the buttons | 2dp | 2dp | 2dp | 2dp | 2dp |
| Outer corners | full | full | full | full | full |
| Inner corners | 4dp | 4dp | 4dp | 8dp | 12dp |
| Inner corners, hovered or pressed | 8dp | 12dp | 12dp | 20dp | 20dp |
| Inner corners of trailing button, selected | full | full | full | full | full |
| Leading: icon | 20dp | 20dp | 24dp | 32dp | 40dp |
| Leading: leading padding | 12dp | 16dp | 24dp | 48dp | 64dp |
| Leading: icon to label | 4dp | 8dp | 8dp | 12dp | 16dp |
| Leading: trailing padding | 10dp | 12dp | 24dp | 48dp | 64dp |
| Trailing: icon | 22dp | 22dp | 26dp | 38dp | 50dp |
| Trailing: padding left / right, unselected | 12 / 14dp | 12 / 14dp | 13 / 17dp | 26 / 32dp | 37 / 49dp |
| Trailing: padding each side, selected | 13dp | 13dp | 15dp | 29dp | 43dp |
| Chevron offset from centre, unselected | -1dp | -1dp | -2dp | -3dp | -6dp |

- Trailing button width stays the same in both states. From M up it is a circle when selected.
- Tokens give only the centred trailing padding. Apply the offset yourself, towards the leading button; mirror it in RTL (inferred).

## Colour and states

- Colours and state layers are those of [buttons](buttons.md).
- When selected, the trailing button keeps its colours and gets a 10% state layer. Do not use the toggle button's selected colours, although the token file lists them.
- Each half has its own state. Only the half in use changes shape.
- Focus: a ring around that half, drawn over the other half.
- Disabled: both halves on-surface at 10%, content at 38%.

> Conflict: the text says inner corners also change on focus. The pictures show them unchanged on focus alone, and tokens have no focused corner.

## Layout

- Sits alone or beside buttons and icon buttons, of the same or another size.
- Use larger sizes in large windows, or for one key moment in a compact window.
- RTL: mirror the whole component.
- Menu: 4dp from the button. First choice: start edge of the menu on the start edge of the trailing button, below. Otherwise above, or aligned to either end of the split button.

## Behaviour

- The leading button runs its action. The trailing button toggles the menu.
- On open the trailing button morphs to a full round shape, the chevron turns 180 degrees inwards and moves to the centre. On close it reverses.
- Use the standard motion scheme for the rotation, not the expressive one.
- It usually opens a menu, but may open another surface, such as a card.

## Content

- Leading label: one or two words, with an icon that fits the action.

## Do and don't

Do
- Let the menu look like a normal menu; people know how it works.

Don't
- Replace the chevron with another icon; the rotation tells people that a menu opens.
- Use long labels; the button becomes too wide.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves from the leading to the trailing button |
| Space or Enter | Activates the focused button |

- Two separate buttons, two tab stops. Leading first, also in RTL.
- Target: at least 48x48dp each. XS and S need extra target height.
- Trailing button: role button, with an expanded or collapsed state.
- Name the trailing button after the main action: "Watch later" goes with "More watch options".

## Look at

- [Measurements](../full/media/components-split-button/ma5hz28q-8-3p.png): all sizes, unselected and selected.
- [Trailing button states](../full/media/components-split-button/ma3ob3p2-7-3p.png)
- [Leading button states](../full/media/components-split-button/ma3oaphp-6-3p.png)
- [Menu placement](../full/media/components-split-button/m4iz4b9v-14.png)
- [Open and close morph](../full/media/components-split-button/m4ilqjvz-split-button-b.mp4)
