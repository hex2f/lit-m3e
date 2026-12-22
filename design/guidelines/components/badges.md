# Badges

Small marker on an icon that signals a notification, a count or a status.

Sources: [Overview](https://m3.material.io/components/badges/overview) · [Specs](https://m3.material.io/components/badges/specs) · [Guidelines](https://m3.material.io/components/badges/guidelines) · [Accessibility](https://m3.material.io/components/badges/accessibility) | Tokens: [`tokens/badges.json`](../tokens/badges.json)

## Use it when

- A destination or icon has something new or countable. Badges mostly live inside a [navigation bar](navigation-bar.md), [navigation rail](navigation-rail.md), [app bar](app-bars.md) or [tabs](tabs.md).
- **Small badge**: unread or changed, no text. Also the choice where space is tight, such as an app bar near the screen edge.
- **Large badge**: a count or short status, where it cannot collide with anything, such as a navigation rail.

## Anatomy

1. Small badge (a plain dot), or
2. Large badge container
3. Large badge label

## Measurements

| Attribute | Value |
| --- | --- |
| Small badge | 6x6dp, 3dp corner radius |
| Large badge, one digit | 16x16dp, 8dp corner radius |
| Large badge, longest label | 16dp high, 34dp wide |
| Large badge side padding | 4dp |
| Label type | Label small |
| Small badge: overlap into the icon box, from the icon's top trailing corner to the badge's bottom leading corner | 6dp down, 6dp in |
| Large badge: the same distance | 14dp down, 12dp in |
| Navigation rail diagram: container start edge to badge start edge (the icon centre) | 40dp |
| Navigation rail diagram: spacing marks at the top of the icon box and below the badge top | 4dp each |

For a 24dp icon, a large badge therefore starts at the icon's horizontal centre and rises 2dp above the icon box; a small badge fills the box's top trailing corner (inferred).

The diagram does not label what its two 4dp marks in the rail measure exactly.

## Colour and states

- Container `error`, label `on-error`, in every state of the destination (active or not, with or without label).
- Keep these defaults. Custom roles need at least 3:1.

## Layout

- Anchor the badge at the top trailing corner, inside the icon's bounding box. The start edge stays fixed, so a longer label grows towards the trailing side.
- Move it to the other side in RTL.
- If text or another element follows the icon, as in a tab, put a large badge at the trailing end of the item or use a small badge.

## Behaviour

- Hide the badge once its destination has been selected.

## Content

- At most four characters, including "+": 1, 32, 999, 999+.
- Shorten larger numbers instead of letting the badge be clipped.

## Do and don't

**Do**
- Use the default position and colour: people recognise the pattern.
- Truncate long counts with "+".

**Don't**
- Move the badge around or place it over the icon's centre.
- Let it overlap the label, a neighbour or the screen edge.

## Accessibility

- Announce the badge after its destination's name. A count is read as its number; a dot is read as "New notification".
- Keep 3:1 contrast against what is behind it.

## Look at

- [Measurements](../full/media/components-badges/lz9eqf8f-badge-layout-correct.png): sizes and anchor offsets, bar and rail.
- [All configurations](../full/media/components-badges/lz9eqsps-6.png): badges on active and inactive destinations.
- [Tab with a large badge](../full/media/components-badges/me8kyp7i-18-do.png): trailing placement after text.
