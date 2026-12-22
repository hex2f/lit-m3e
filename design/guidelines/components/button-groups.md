# Button groups

Invisible container that spaces related buttons and links their shape and motion.

Sources: [Overview](https://m3.material.io/components/button-groups/overview) · [Specs](https://m3.material.io/components/button-groups/specs) · [Guidelines](https://m3.material.io/components/button-groups/guidelines) · [Accessibility](https://m3.material.io/components/button-groups/accessibility) | Tokens: [`tokens/button-groups.json`](../tokens/button-groups.json)

## Status

- New in Expressive. The **connected** group replaces the [segmented button](segmented-buttons.md), which is no longer recommended.

## Use it when

- **Standard**: a set of actions belongs together, such as media or call controls, and should react to each other.
- **Connected**: people pick an option, switch a view or sort. Use it for single or multi select with toggle buttons whose contents are closely related.
- Do not use a connected group when none of its buttons can be toggled.

## Variants

| | Standard | Connected |
| --- | --- | --- |
| Press or select changes | Shape and width of the button, plus the width of its neighbours | Shape of that button only |
| Gap | Depends on size | 2dp |
| Width | Hugs the buttons | Fills the page or surface; buttons share the width |
| Colour styles | May be mixed | One style for all |

- Sizes XS, S, M, L, XL; shape round or square; selection single, multiple or required.
- Contents: [buttons](buttons.md), [icon buttons](icon-buttons.md), or both. The group itself is empty by default.

## Anatomy

1. Container. It has no colour and no label.

## Measurements

| Attribute | XS | S | M | L | XL |
| --- | --- | --- | --- | --- | --- |
| Height | 32dp | 40dp | 56dp | 96dp | 136dp |
| Standard: gap | 18dp | 12dp | 8dp | 8dp | 8dp |
| Connected: gap | 2dp | 2dp | 2dp | 2dp | 2dp |
| Connected: inner corners (and outer corners when square) | 4dp | 8dp | 8dp | 16dp | 20dp |
| Connected: inner corners while pressed (token) | 4dp | 4dp | 4dp | 12dp | 16dp |
| Connected: outer corners when round | Full | Full | Full | Full | Full |
| Connected: minimum button width | 48dp | 48dp | - | - | - |
| Target | 48x48dp | 48x48dp | at least 48dp | at least 48dp | at least 48dp |

- Selected button in a connected group: all corners fully round (token `selected.inner-corner` is `50px`, which reads as 50% (inferred)).
- Standard group, pressed: the width grows by `pressed.item.width.multiplier`, exported as `15px`, which reads as 15% (inferred). The spring is `motion.spring.fast.spatial`: damping 0.9, stiffness 1400.
- Density 0, -1, -2 and -3 lowers the height of the buttons inside; the group follows.

> Conflict: the inner corner at XS is 4dp in text and diagram, and `corner-value.small` (8px) in the tokens.

## Colour and states

- The group has no colour. Use filled, tonal, outlined or elevated buttons. Avoid text buttons and standard icon buttons: they have no container to shape.
- Hover and focus change only the state layer (plus the focus ring). Press squares the corners. Selection changes colour and shape.
- Focus ring: follows the focused button's own shape and is drawn above its neighbours, since it is wider than the 2dp gap.

## Layout

- Keep a group on one line; never wrap. You may stack several groups, but they do not interact vertically.
- **Fixed** resizing: set width (narrow to wide), size and padding per breakpoint. **Flexible**: buttons grow and shrink with the group until all are at their widest.
- Compact: smaller, narrower buttons. Large and extra-large: larger, wider ones. In the demo the buttons change size, not just width.
- Do not stretch an icon button beyond its wide setting.
- Give a connected group a maximum width in large windows.
- Trailing buttons may collapse into an overflow menu at the trailing end of the group and return when there is room. Buttons outside the group, such as "end call", stay unaffected.
- The primary action stays the largest, widest or most visible at every breakpoint.

## Behaviour

- **Standard, press**: the button widens and squares off while the direct neighbours become narrower. The total width stays the same, so nothing around the group moves. On release everything springs back.
- **Standard, select**: the shape flips between round and square, the colour changes, and the neighbours are briefly pushed.
- **Connected, select**: an inner button changes from small corners to fully round. Nothing else moves. Pressing squares the corners further.

## Do and don't

**Do**
- Use one size and one shape per group; vary width and colour to show importance.
- Use a different shape only for a selected button or to add meaning.

**Don't**
- Mix colour styles in a connected group: selection becomes unclear.
- Mix sizes often: keep that for hero moments.
- Reduce the gap at XS and S: it secures the 48dp targets.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Enter the group; focus lands on the first button |
| Arrow keys | Move between the buttons |
| Space or Enter | Activate or select the focused button |

- The container takes no focus and needs no label. Label each button as described in [buttons](buttons.md) and [icon buttons](icon-buttons.md).
- Make the selected state perceivable to assistive technology.

> Conflict: the keyboard table also says Tab moves between buttons. The text and the diagram use Tab to reach the group and arrow keys inside it.

## Look at

- [Connected, round](../full/media/components-button-groups/ma6nj8kr-connected-padding.png) and [square](../full/media/components-button-groups/ma6njl4y-connected.png): gaps and corners at five sizes.
- [Connected, selected states](../full/media/components-button-groups/mhsvuqev-10-3p.png): selected is round, pressed is square.
- [Calculator](../full/media/components-button-groups/m0fljnt9-button-group-d.mp4): neighbours shrink while a key is pressed.
- [Standard selection](../full/media/components-button-groups/mack7ok2-gm3-expressive-button-group-selection-activation-standard-3p-.mp4): shape and colour change with a neighbour bounce.
- [Overflow](../full/media/components-button-groups/ma2pjcic-gm3-expressive-button-groups-guidelines-14-ia-v01.mp4): trailing buttons collapsing.
