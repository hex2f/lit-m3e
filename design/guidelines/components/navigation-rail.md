# Navigation rail

A vertical strip on the leading edge of the window for switching between three to seven destinations, with an optional menu button and FAB.

Sources: [Overview](https://m3.material.io/components/navigation-rail/overview) · [Specs](https://m3.material.io/components/navigation-rail/specs) · [Guidelines](https://m3.material.io/components/navigation-rail/guidelines) · [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) | Tokens: [`tokens/navigation-rail.json`](../tokens/navigation-rail.json)

## Status

- Build the collapsed and expanded rails (May 2025). The menu button turns one into the other.
- Collapsed replaces the baseline rail (80dp). Expanded replaces the [navigation drawer](navigation-drawer.md).
- Active label on vertical items is now secondary.
- Tokens: `nav-rail.*` is current, `navigation-rail.*` is baseline.

## Use it when

- The window is medium or larger and there are 3 to 7 destinations.
- Compact window: use a [navigation bar](navigation-bar.md), or a modal expanded rail opened from a menu icon.
- Medium window with few destinations: consider a navigation bar.
- Many destinations or a dense layout: use the modal expanded rail.
- Extra level of navigation inside a page: add [tabs](tabs.md) next to the rail.

## Variants

| Variant | Description |
| --- | --- |
| Collapsed | 96dp wide, label below icon. Never hidden |
| Expanded, standard | Beside the content. For windows with spare width |
| Expanded, modal | Over the content with a scrim. For limited space or many items |
| Expanded, hidden when collapsed | Only a menu icon stays. For immersive screens |
| Baseline | 80dp wide. Not recommended |

## Anatomy

1. Container
2. Menu button (optional)
3. FAB or extended FAB (optional)
4. Icon
5. Active indicator
6. Label text
7. Large badge with label (optional)
8. Small badge (optional)
9. Section header for secondary destinations (expanded, optional)

Order from the top: menu, FAB, items.

## Measurements

Collapsed:

| Attribute | Value |
| --- | --- |
| Width | 96dp (narrow token: 80dp) |
| Top space | 44dp |
| Header (menu, FAB) to items | 40dp min |
| Space between items | 4dp |
| Item container height | 64dp (short token: 56dp) |
| Item top and bottom padding | 6dp |
| Indicator | 56x32dp, full corner |
| Icon | 24dp |
| Indicator to label | 4dp (8dp from icon) |
| Label | label-medium |

Expanded:

| Attribute | Value |
| --- | --- |
| Width | 220dp min, 360dp max |
| Top space | 44dp |
| Side margin of the items | 20dp |
| Space between items | 0dp |
| Indicator height | 56dp, full corner, hugs icon and label |
| Indicator leading and trailing padding | 16dp |
| Icon start from rail edge | 36dp |
| Icon | 24dp |
| Icon to label | 8dp |
| Label | label-large |
| Section header | 12dp above, 8dp below |
| Modal container | corner 16dp, elevation level 2 |
| Standard container | corner 0, elevation level 0 |

Baseline:

| Attribute | Value |
| --- | --- |
| Width | 80dp |
| Item height | 56dp |
| Indicator with label | 56x32dp |
| Indicator without label | 56x56dp |
| Indicator to rail side | 12dp |
| Indicator to label | 4dp |
| Space between items | 12dp |
| Icon, menu icon | 24dp |
| Small badge, large badge | 6dp, 16dp |

## Colour and states

- Container: surface, or surface-container if you want a fill. Modal: surface-container.
- Active: icon on-secondary-container, indicator secondary-container, label secondary (vertical).
- Inactive: icon and label on-surface-variant.
- Badges: error, label on-error.
- State layer covers the indicator shape only: hover 8%, focus 10%, pressed 10%.
- With no container fill, keep at least 3:1 contrast between items and the surface behind them.
- Use at most two colours for destinations.
- Baseline active label: on-surface.

> Conflict: container is "surface-container (optional)" on the page; tokens use surface for collapsed and standard expanded.

> Conflict: active horizontal label is on-secondary-container on the page, secondary in tokens.

## Layout

- Place the rail on the leading edge, outside all panes: left in LTR, right in RTL. Keep it in the same place on every screen.
- Align items as a group to the top or the centre. Centre them on tablets for reach. The menu and FAB always stay at the top.
- A nested FAB rests at elevation level 0.
- A vertical divider may separate rail and content. Put it on the content side of the container.
- Medium: rail when permanent vertical navigation matters more than height. Expanded and larger: rail, never a navigation bar.
- Never show a rail and a navigation bar together. Change one into the other when the window size changes.
- When the rail is hidden, content may fill the space if the menu icon stays reachable.
- To imitate the old drawer, let the indicator fill the width instead of hugging the label.

> Conflict: one passage says to always use a navigation bar in compact windows; other passages and the videos show a modal expanded rail on phones. Read it as: no collapsed or standard rail in compact.

## Behaviour

- Expanding (from the videos): the menu icon changes to its "collapse" form, the FAB widens into an extended FAB, the indicator grows from a 56x32dp pill to a 56dp-high pill around icon and label, labels move from below the icon to beside it, and page content moves over to fit. Secondary destinations may appear.
- The modal rail slides over the content with rounded trailing corners and a scrim.
- On selection: the icon fills, the indicator expands from the centre of the icon, a ripple passes through it, and the page changes with a top-level transition.
- Vertical scroll: the rail stays fixed.
- Horizontal scroll: the rail stays fixed or scrolls away. If fixed, add a divider or raise it to level 1.
- Android predictive back works on the modal rail only: during the swipe it detaches from the edge and shrinks, then leaves.

## Content

- Give every item a label of one word.
- Break a long label over two lines, or hyphenate it. Do not truncate or shrink it.
- Collapsed: badge on the top-trailing corner of the icon.
- Active icon filled, others outlined. No filled version: use semibold.

> Conflict: the text puts badges next to the label in the expanded rail; the pictures show them on the icon corner.

## Do and don't

Do
- Put the FAB above the items; the main action comes first.
- Show the indicator on the current page only, so it stays clear.

Don't
- Lay the rail out horizontally; use a navigation bar.
- Hide the collapsed rail; navigation would be lost.
- Use a logo as the menu button, or a logo that looks like a button; people will misread it.

## Accessibility

| Key | Action |
| --- | --- |
| Tab or arrow keys | Move between interactive elements |
| Space or Enter | Selects the focused element |

- Initial focus: the first interactive element, which may be the menu, FAB or first item. From menu or FAB, Tab goes to the items.
- The target of an item spans the full rail width, also when the indicator hugs its content.
- Accessible name: the visible label. Make vague ones clearer: "Recent" becomes "Recent images".
- Larger text: let items grow in height and keep the padding. Labels may wrap. Show the full label up to 2x text size.

## Look at

- [Measurements](../full/media/components-navigation-rail/mal9t1mb-08-3p.png): collapsed and expanded.
- [Colour roles](../full/media/components-navigation-rail/mmyzgq71-05-3p.png)
- [Collapsed layouts](../full/media/components-navigation-rail/mal9twwq-09-3p.png) and [expanded layouts](../full/media/components-navigation-rail/mal9u2w3-10-3p.png): menu and FAB combinations.
- [Collapse and expand motion](../full/media/components-navigation-rail/mbs2h57x-gm3-expressive-nav-rail-overview-01-ia-v02.mp4)
- [Predictive back](../full/media/components-navigation-rail/mapifi58-gm3-expressive-nav-rail-guidelines-predictiveback-ia-v02.mp4)
