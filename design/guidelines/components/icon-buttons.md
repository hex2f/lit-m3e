# Icon buttons

Buttons with only an icon, for common actions. They come as default (action) or toggle (on and off).

Sources: [Overview](https://m3.material.io/components/icon-buttons/overview) · [Specs](https://m3.material.io/components/icon-buttons/specs) · [Guidelines](https://m3.material.io/components/icon-buttons/guidelines) · [Accessibility](https://m3.material.io/components/icon-buttons/accessibility) | Tokens: [`tokens/icon-buttons.json`](../tokens/icon-buttons.json)

## Status

- Expressive (May 2025): five sizes, a square shape, narrow and wide widths, and shape change on press and on selection.
- Filled, tonal, outlined and standard are now colour settings of one component. The separate filled, tonal and outlined token sets are deprecated.

## Use it when

- An action is common and its icon is well understood.
- A control turns something on or off, such as favourite or bookmark: toggle.
- Opening a menu, search or another surface: default, never toggle.
- The action needs words: use a [button](buttons.md).
- Space is tight and there are many actions: group them in a [toolbar](toolbars.md) or [button group](button-groups.md).

## Variants

| Setting | Options (default in bold) |
| --- | --- |
| Type | **default**, toggle |
| Size | XS, **S**, M, L, XL |
| Width | **default**, narrow, wide |
| Shape | **round**, square |
| Colour | **filled**, tonal, outlined, standard |

Emphasis, high to low:
- **Filled**: key actions. Use few.
- **Tonal**: secondary actions next to a high-emphasis one.
- **Outlined**: medium emphasis.
- **Standard**: low emphasis, or on a colourful surface.

## Anatomy

1. Icon
2. Container (not visible at rest in the standard style)

## Measurements

| Attribute | XS | S | M | L | XL |
| --- | --- | --- | --- | --- | --- |
| Height | 32dp | 40dp | 56dp | 96dp | 136dp |
| Width, default | 32dp | 40dp | 56dp | 96dp | 136dp |
| Width, narrow | 28dp | 32dp | 48dp | 64dp | 104dp |
| Width, wide | 40dp | 52dp | 72dp | 128dp | 184dp |
| Icon | 20dp | 24dp | 24dp | 32dp | 40dp |
| Side padding, default | 6dp | 8dp | 16dp | 32dp | 48dp |
| Side padding, narrow | 4dp | 4dp | 12dp | 16dp | 32dp |
| Side padding, wide | 10dp | 14dp | 24dp | 48dp | 72dp |
| Outline (outlined style) | 1dp | 1dp | 1dp | 2dp | 3dp |
| Corner, round | full | full | full | full | full |
| Corner, square | 12dp | 12dp | 16dp | 28dp | 28dp |
| Corner, pressed (round and square) | 8dp | 8dp | 12dp | 16dp | 16dp |

| Target | Value |
| --- | --- |
| XS, all widths | 48 x 48dp |
| S, narrow and default | 48 x 48dp |
| S, wide | 52 x 48dp |

> Conflict: in the corner diagram the pressed shapes are drawn rounder than the square ones, against the labels. Follow the labels; they match the tokens and the text.

## Colour and states

| Style | Default | Toggle, unselected | Toggle, selected |
| --- | --- | --- | --- |
| Filled | `primary` / `on-primary` | `surface-container` / `on-surface-variant` | `primary` / `on-primary` |
| Tonal | `secondary-container` / `on-secondary-container` | same as default | `secondary` / `on-secondary` |
| Outlined | outline `outline-variant`, icon `on-surface-variant` | same as default | `inverse-surface` / `inverse-on-surface`, no outline |
| Standard | icon `on-surface-variant` | same as default | icon `primary` |

Pairs are container / icon. Other roles are allowed if the icon keeps 3:1.

| State | Appearance |
| --- | --- |
| Hovered | State layer 0.08 |
| Focused | State layer 0.1, plus focus ring that follows the shape |
| Pressed | State layer 0.1, ripple, pressed corner |
| Disabled | Container `on-surface` 0.1, icon `on-surface` 0.38 |
| Disabled, outlined | Unselected keeps the `outline-variant` outline without a fill; selected gets the 0.1 fill |
| Disabled, standard | Icon only |

- The state layer has the colour of the icon.

## Layout

- Give actions of equal importance the same size.
- Show only a few at once.
- Use a style with a container on images and video, so the icon stays readable.
- Common places: [app bars](app-bars.md), toolbars, [cards](cards.md), [list](lists.md) items.

## Behaviour

- **Press**: the corner moves to the pressed radius, always squarer than at rest. Spring `motion.spring.fast.spatial` (damping 0.9, stiffness 1400).
- **Select**: the resting shape swaps. Round becomes square, square becomes round. Colour and icon change at the same time.
- **Order when toggling**: resting shape, pressed shape, then the shape of the new state. Toggling back runs the same way.
- **In a button group**: the pressed button gets wider and its neighbours narrower. See [button groups](button-groups.md).
- **Opens a menu**: the button can keep the pressed look while the [menu](menus.md) is open, then returns to rest (inferred from the video).

## Content

- Default: filled icon.
- Toggle: outlined icon when unselected, filled when selected.
- No filled version: use a semibold icon for selected, or bold if the difference is still too small.
- Selection must show in two properties, for example fill and colour.

## Do and don't

**Do**
- Keep filled buttons for the most important actions, or none of them stands out.
- Use a toggle for a choice with exactly two states.

**Don't**
- Use a toggle for an overflow menu: opening a menu is not a selection.
- Mix sizes for equal actions: size reads as importance.
- Lower the icon contrast below 3:1.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Focus the button |
| Space or Enter | Activate |

- Role: button. The label describes the action, such as "Add to favorites", not the icon.
- Target: at least 48 x 48dp for XS and S, also when a denser layout is used. Density is not applied by default.
- Web: show a [tooltip](tooltips.md) with the action on hover.
- Icon to background or container contrast: at least 3:1.

## Look at

- [Sizes and widths](../full/media/components-icon-buttons/macoq4wo-17.png)
- [Corners](../full/media/components-icon-buttons/mafelwts-19.png): use the labels, not the drawing.
- [Targets](../full/media/components-icon-buttons/macosw5f-18.png)
- [Colours](../full/media/components-icon-buttons/macnmn5n-4.png): light and dark.
- [Toggle shape change](../full/media/components-icon-buttons/mafeboyy-16.png)
- [Toggle in use](../full/media/components-icon-buttons/m34mfwtu-icon-buttons-d-2.mp4)
