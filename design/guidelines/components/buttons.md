# Buttons

Labelled button that performs an action, or toggles a binary state.

Sources: [Overview](https://m3.material.io/components/buttons/overview) · [Specs](https://m3.material.io/components/buttons/specs) · [Guidelines](https://m3.material.io/components/buttons/guidelines) · [Accessibility](https://m3.material.io/components/buttons/accessibility) | Tokens: [`tokens/buttons.json`](../tokens/buttons.json)

## Status

- New in Expressive: toggle buttons, five sizes, round and square shapes, shape change on press and select.
- Small buttons now use 16dp side padding. 24dp is no longer recommended.
- The neutral (M2) text button is no longer recommended.
- Token sets named `elevated-button`, `filled-button` and so on are the deprecated baseline. Use `md.comp.button.*`.

## Use it when

- The action is discrete: in dialogs, forms, cards, toolbars, or a standard [button group](button-groups.md).
- Compare all button types in [all buttons](all-buttons.md).
- Do not fill a screen with buttons. Move low-priority actions to [icon buttons](icon-buttons.md), [chips](chips.md), text links, a [navigation rail](navigation-rail.md) or an overflow menu.
- Use a toggle button for binary choices such as "Save" or "Favorite".

## Variants

- Behaviour: default or toggle.
- Size: XS, S (default), M, L, XL. Shape: round (default) or square.

| Colour style | Emphasis and use |
| --- | --- |
| Filled (default) | Highest after the FAB. Final action of a flow. Ideally one per page. May use tertiary colours. |
| Tonal | Between filled and outlined, for example "Next" in onboarding. |
| Elevated | Tonal with a shadow. Only to separate the button from a busy background. |
| Outlined | Important but not primary; pairs well with filled. |
| Text | Lowest. Several options at once, or inside cards, dialogs and snackbars. No toggle version. |

## Anatomy

1. Container (text style: visible only on hover, focus and press)
2. Label text
3. Icon (optional), before the label

## Measurements

| Attribute | XS | S | M | L | XL |
| --- | --- | --- | --- | --- | --- |
| Height | 32dp | 40dp | 56dp | 96dp | 136dp |
| Side padding, with or without icon | 12dp | 16dp | 24dp | 48dp | 64dp |
| Icon | 20dp | 20dp | 24dp | 32dp | 40dp |
| Icon to label | 4dp | 8dp | 8dp | 12dp | 16dp |
| Label type | Label large | Label large | Title medium | Headline small | Headline large |
| Corners, round | Full | Full | Full | Full | Full |
| Corners, square | 12dp | 12dp | 16dp | 28dp | 28dp |
| Corners, pressed (both shapes) | 8dp | 8dp | 12dp | 16dp | 16dp |
| Selected toggle, starting round | 12dp | 12dp | 16dp | 28dp | 28dp |
| Selected toggle, starting square | Full | Full | Full | Full | Full |
| Outline width | 1dp | 1dp | 1dp | 2dp | 3dp |
| Minimum target | 48dp high | 48dp high | - | - | - |

Focus ring: 3dp thick, 2dp outside, `secondary`.

> Conflict: the generic tokens `button.leading-space` and `button.trailing-space` are still 24px. The small-size tokens and the diagram say 16dp.

## Colour and states

| Style | Default: container / content | Unselected | Selected |
| --- | --- | --- | --- |
| Elevated | `surface-container-low` / `primary` | same as default | `primary` / `on-primary` |
| Filled | `primary` / `on-primary` | `surface-container` / `on-surface-variant` | `primary` / `on-primary` |
| Tonal | `secondary-container` / `on-secondary-container` | same as default | `secondary` / `on-secondary` |
| Outlined | `outline-variant` outline / `on-surface-variant` | same as default | `inverse-surface` / `inverse-on-surface` |
| Text | none / `primary` | - | - |

- Icon and label share one colour. An unselected filled toggle is a neutral container, not a filled one.
- State layer in the content colour: hover 0.08, focus 0.1, pressed 0.1.
- Elevation: elevated rests at level 1, hover level 2, disabled level 0. Filled and tonal rest at 0 and rise to level 1 on hover.
- Disabled: container `on-surface` at 0.1, content `on-surface` at 0.38. Outlined keeps its `outline-variant` outline.
- You may use other role pairs, such as tertiary and on-tertiary, with at least 3:1.

## Layout

- The width follows the label. A button may stretch with the grid, but never become narrower than its label.
- Keep icon and label together and centred when the button is wide.
- Limit the width in large windows, or place buttons beside other content. Avoid long flat bars.
- Position may change with the breakpoint (end-aligned under content when compact, start-aligned beside it when large). Keep the reading and focus order the same.
- Dialog text buttons align to the trailing edge, mirrored in RTL. The icon moves to the right of the label in RTL.
- Put outlined and text buttons on simple backgrounds. On an image, give the outlined button a contrasting fill or use filled. A gradient background is fine.

## Behaviour

- **Press**: corners morph to the pressed radius, from round and square alike. Spring: `motion.spring.fast.spatial` (damping 0.9, stiffness 1400).
- **Select**: round becomes square, or square becomes round. Colour changes, and label and icon may change. In the timer demo the button first takes the tight pressed corners and then relaxes to the selected shape.
- **Hover** does not change the shape.
- **Rapid clicks**: on the web use a modified motion curve where repeated clicks are likely, such as "next track", so overlapping animations do not oscillate. The page gives no curve values. In the demo the corners change less on fast repeats.
- Toggle icon: outlined when unselected, filled when selected. If there is no filled version, use a heavier weight.

## Content

- Say what will happen, ideally in 1-3 words, in sentence case. Capitalise only the first word and proper nouns ("Book with Flights").
- Keep the label on one line, never truncated.
- Toggle labels that change should have a similar length in both states.
- Do not underline text buttons. For links use hyperlinked body text.
- One icon at most, with an obvious meaning, beside the label and never above it.

## Do and don't

**Do**
- Vary size, colour or shape in a group so that the main action stands out.
- Use filled or tonal near chips: an outlined button looks like a chip.

**Don't**
- Use elevated for decoration: shadows raise the emphasis.
- Push icon and label to opposite ends of a wide button.
- Fix the width below what the label needs.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Move to the button |
| Space or Enter | Activate it |

- 3:1 against the background, measured from the container for elevated, filled and tonal, and from the label for outlined and text.
- XS and S need a target of at least 48x48dp, larger than the visible container.
- The accessible label matches the visible label; extra context is allowed.
- At 200% text size, labels should fit in two lines (Android guidance). If a label is truncated, offer the full text within one tap.

## Look at

- [Sizes and padding](../full/media/components-buttons/mmnf0bsj-17-3p.png): five sizes with and without icon.
- [Corner sizes](../full/media/components-buttons/mmnf14u5-19-3p.png): round, square and pressed.
- [Toggle shape change](../full/media/components-buttons/mmnezbyl-16-3p.png): enabled, hovered, pressed and selected.
- [Colour schemes](../full/media/components-buttons/mmner6e7-04-3p.png): default, unselected and selected for each style.
- [Toggle in a timer](../full/media/components-buttons/mmlt2zdp-gm3-commom-buttons-guidelines-10-v01.mp4): press and select in motion.
