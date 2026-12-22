# Tabs

A row of labels that switches between groups of related content at the same level.

Sources: [Overview](https://m3.material.io/components/tabs/overview) · [Specs](https://m3.material.io/components/tabs/specs) · [Guidelines](https://m3.material.io/components/tabs/guidelines) · [Accessibility](https://m3.material.io/components/tabs/accessibility) | Tokens: [`tokens/tabs.json`](../tokens/tabs.json)

## Use it when

- Content splits into clear categories of equal rank.
- Main destinations of the app: use a [navigation bar](navigation-bar.md) or [navigation rail](navigation-rail.md). Tabs may be added inside a destination.
- Content with a reading order, such as chapters: use headings and space, not tabs.

## Variants

| Variant | Use | Indicator |
| --- | --- | --- |
| Primary | Main content groups, at the top of the pane under the app bar. Use it when there is one set | As wide as the content, round top corners |
| Secondary | A second level inside the content, always below primary tabs | As wide as the tab, square |

| Layout | Use |
| --- | --- |
| Fixed | All tabs visible, equal width, up to 4 |
| Scrollable | More tabs or longer labels, mostly on touch |

Content: label, icon with label below (primary), icon beside label, or icon only.

## Anatomy

1. Container
2. Icon (optional)
3. Label
4. Badge (optional)
5. Divider
6. Active indicator

## Measurements

| Attribute | Value |
| --- | --- |
| Height, label only or inline icon | 48dp (47dp + 1dp divider) |
| Height, icon above label | 64dp (63dp + 1dp divider) |
| Fixed tab width | container divided by the number of tabs |
| Icon | 24dp |
| Label | title-small, 20dp line |
| Divider | 1dp, inside the height |
| Primary indicator | 3dp high, corners 3, 3, 0, 0 |
| Primary indicator width | content width minus 2dp each side, 24dp min; includes the badge if it is inline |
| Secondary indicator | 2dp high, full tab width |
| Inline icon to label | 8dp |
| Label to inline badge | 4dp |
| Badge overlap on a stacked icon | 6dp |
| Large badge | 16dp high |
| First scrollable tab, offset from the edge | 52dp |

## Colour and states

- Container: surface, level 0.
- Indicator: primary in both variants.
- Primary tabs: active label and icon primary; inactive on-surface-variant.
- Secondary tabs: active label and icon on-surface; inactive on-surface-variant.
- Inactive label and icon turn on-surface on hover and press.
- The state layer is a rectangle that fills the tab: hover 8%, focus 10%, pressed 10%. Primary colour on an active primary tab, on-surface on the others.
- Focus ring: inside the tab, 3dp, secondary.

> Conflict: divider is outline-variant on the page, surface-variant in tokens.

> Conflict: pressed state layer on an inactive primary tab is primary in tokens; the picture shows a grey one.

## Layout

- Span the full window or region width. One row only.
- Tabs control the region directly below them. They can join an app bar or sit in a card or sheet.
- Compact: give fixed tabs the width of the widest one, in a group with fluid margins, centred or at the leading edge. Use at most 4.
- Scrollable: each tab is as wide as its label with constant padding. Start the first one 52dp from the leading edge, so it is clear that more follows.

> Conflict: Anatomy says tabs always have equal size and span the window. The compact rule allows a narrower group with margins, and scrollable tabs vary in width.

## Behaviour

- One tab is always active.
- Select by tapping a tab. With fixed tabs, also by swiping the content left or right.
- The indicator slides along the divider to the new tab and changes width, while the content slides sideways in the same direction.
- Scrollable: drag the row sideways; the indicator moves with its tab. Do not loop the row; screen reader users could get stuck.
- Page scroll: keep tabs at the top, with content passing under them, or let them scroll away and return on scroll up.
- Move tabs and an attached app bar as one unit. Do not slide tabs behind the app bar.

## Content

- Keep labels short. Prefer one line; a second line may be used and then truncated. Use scrollable tabs for longer labels.
- Icons on all tabs or none. Icon-only tabs need symbols that everybody knows.
- Badge: at most 4 characters, including "+". Update or remove it once the content is seen.

## Do and don't

Do
- Group by topic, so people can predict what a tab holds.

Don't
- Put sideways-swipeable content, such as a map, in the tab content; swipes hit the wrong target.
- Mix tabs with and without icons; the row looks uneven.
- Truncate labels unless you must; meaning is lost.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves into the tab row |
| Arrow keys | Move focus to the next or previous tab |
| Space or Enter | Activates the focused tab |

- The source also lets Tab move between single tabs. Its keyboard table names only arrow keys for that.
- Role: tab. Give icon-only or vague tabs a full name, such as "Video format media content".
- Keep targets at 48x48 CSS px. Do not reduce density by default; let people choose it.

## Look at

- [Sizes and badges](../full/media/components-tabs/mx6l0ty3-07-3p.png)
- [Primary indicator](../full/media/components-tabs/mx6l1y6o-08-3p.png)
- [Primary states](../full/media/components-tabs/mx6kx7e9-03-3p.png)
- [Indicator and content motion](../full/media/components-tabs/mlaob2bc-gm3-tabs-guidelines-21-dg-v01.mp4)
- [Scrollable tabs](../full/media/components-tabs/mlaomg2j-gm3-tab-guidelines-24-ia-v01-1.mp4)
- [Tabs that scroll away](../full/media/components-tabs/mlaoqcl6-gm3-tabs-guidelines-26-dg-v01.mp4)
