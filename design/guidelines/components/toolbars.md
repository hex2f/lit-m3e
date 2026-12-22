# Toolbars

A bar of actions for the current page.

Sources: [Overview](https://m3.material.io/components/toolbars/overview) · [Specs](https://m3.material.io/components/toolbars/specs) · [Guidelines](https://m3.material.io/components/toolbars/guidelines) · [Accessibility](https://m3.material.io/components/toolbars/accessibility) | Tokens: [`tokens/toolbars.json`](../tokens/toolbars.json)

## Status

- New in M3 Expressive: docked and floating toolbars.
- The docked toolbar replaces the bottom app bar, which still works but is not recommended.

## Use it when

- A page has several actions.
- Main destinations: use a [navigation bar](navigation-bar.md). Never show both at once: navigation bar on main pages, toolbar on pages below them.
- Title and top-level actions: use an [app bar](app-bars.md).
- One action only: use a [FAB](floating-action-button.md).
- A floating toolbar can also hold tabs between related pages below a main page.

## Variants

| Variant | Use |
| --- | --- |
| Docked | Full width. Actions that stay the same across pages |
| Floating, horizontal (default) or vertical | Above the content. Actions for this page or content |
| Floating with FAB | One main action beside the set |

| Colour | Use |
| --- | --- |
| Standard (default) | Low emphasis; keeps attention on the content |
| Vibrant | High emphasis, or a temporary mode such as editing |

## Anatomy

1. Container
2. Slots, each holding an icon button, button, text field, image or custom element

## Measurements

| Attribute | Docked | Floating |
| --- | --- | --- |
| Height | 64dp | 64dp (vertical: 64dp wide) |
| Corners | 0dp | full |
| Inner padding at the ends | 16dp min | 8dp |
| Space between items | 32dp default; 4dp min and 32dp max in tokens | 4dp |
| Margin to the window edge | 0dp | horizontal 16dp min, vertical 24dp min |
| Elevation | none | level 3 |

- Bottom margin of a floating toolbar: 16dp above the system gesture area, 40dp from the screen edge in the diagram.
- FAB beside it: 8dp gap, 56x56dp, 16dp corners, 24dp icon. Medium FAB token: 80dp, 20dp corners, 28dp icon.
- Item target: at least 48x48dp.

| Bottom app bar (baseline) | Value |
| --- | --- |
| Height | 80dp |
| Icon button target | 48dp |
| Leading padding | 4dp |
| FAB, from the top and trailing edge | 12dp, 16dp |

> Conflict: the bottom app bar with a FAB is 72dp in tokens. The diagram shows one 80dp height for both.

> Conflict: the bottom app bar has no elevation on the page, level 2 in tokens.

## Colour and states

| Part | Standard | Vibrant |
| --- | --- | --- |
| Container | surface-container | primary-container |
| Icon or label | on-surface-variant | on-primary-container |
| Selected item | secondary-container, on-secondary-container | surface-container, on-surface |
| Emphasized item | primary, on-primary | primary, on-primary |
| FAB | secondary-container, on-secondary-container | tertiary-container, on-tertiary-container |

- Other roles are allowed to raise or lower emphasis.
- Disabled items: on-surface at 38%.
- You may remove a floating toolbar's elevation if it stands out from the content under it.

> Conflict: the page lists standard icon buttons as primary. Tokens and pictures use on-surface-variant.

> Conflict: the measurement diagram shows a pink FAB beside a standard toolbar, which looks like tertiary-container. The token is secondary-container.

## Layout

Docked:

- Put it at the bottom of the window, across the full width. Not with another bottom element.
- Compact: space items evenly.
- Medium and larger: centre all items, or centre the main action and move the others to the edges.
- Web and large screens: it may be rounded, sit elsewhere on the page, and use dividers between groups. Reduce the height, with extra-small buttons, only if vertical space is short.

Floating:

- Make it only as wide as its items. Keep it fully inside the window or pane.
- Items that do not fit go into an overflow menu in the trailing slot. Show them again as the window grows. You may cap the width.
- Vertical: for larger windows, on either side. With a [navigation rail](navigation-rail.md), use the opposite edge and centre the rail's items. Avoid it in compact windows, unless the page is simple or there are few items.
- Several toolbars: only in larger windows, on opposite edges, one group of actions each.

RTL: mirror icons and text that need it. If the order matters, reverse it, so that "Next" stays at the trailing edge.

## Behaviour

- Docked, on scroll: stay, or slide off the bottom edge. It returns on scroll up.
- Floating, on scroll: stay, slide off, or shrink around one key action. It expands again on scroll up.
- Choose either sliding off or shrinking, not both.
- The bar itself has no interaction; its items do.

## Do and don't

Do
- Emphasize one action, with a filled or wide icon button, another colour, or a FAB.

Don't
- Emphasize two actions, such as a filled button and a FAB; they compete.
- Fill the bar with controls or mix many control styles; it is hard to scan.
- Round a docked toolbar on small screens; it suggests that it expands.
- Use square icon buttons in a floating toolbar; they clash with its round ends. They are fine when docked.
- Use wide icon buttons in a vertical toolbar; they widen it over the content.

## Accessibility

| Key | Action |
| --- | --- |
| Tab or arrow keys | Moves between items |
| Space or Enter | Activates the focused item |

- Initial focus: the first interactive item.
- Role on web: `toolbar`. Items follow their own component's rules.
- Keep the actions reachable when the bar is hidden or shrunk on scroll.

## Look at

- [Docked measurements](../full/media/components-toolbars/ma25j41t-07-3p.png)
- [Floating measurements](../full/media/components-toolbars/ma25numd-10-3p.png) and [margins](../full/media/components-toolbars/ma25or07-11-3p.png)
- [Slot examples](../full/media/components-toolbars/m0aly7tp-16.png)
- [Shrink on scroll](../full/media/components-toolbars/m6kwpm0p-toolbar-guidelines-33a-render-2x.mp4)
- [Overflow on resize](../full/media/components-toolbars/ma1lvic4-gm3-adaptive-toolbar-guidelines-37-ia-v01.mp4)
