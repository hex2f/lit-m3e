# Layout

Breakpoints, scaffold, panes, grid, spacing and density for adaptive screens. For ready-made screen patterns see [canonical layouts](canonical-layouts.md); for mirroring see [RTL](rtl.md); for larger windows see [desktop](desktop.md).

Sources: [Overview](https://m3.material.io/foundations/layout/layout-overview/overview) · [Parts of layout](https://m3.material.io/foundations/layout/layout-overview/parts-of-layout) · [Adaptive design](https://m3.material.io/foundations/layout/layout-overview/adaptive-design) · [Breakpoints](https://m3.material.io/foundations/layout/breakpoints/overview) ([compact](https://m3.material.io/foundations/layout/breakpoints/compact), [medium](https://m3.material.io/foundations/layout/breakpoints/medium), [expanded](https://m3.material.io/foundations/layout/breakpoints/expanded), [large and extra-large](https://m3.material.io/foundations/layout/breakpoints/large-extra-large)) · Scaffold: [bars](https://m3.material.io/foundations/layout/scaffold/bars), [rails](https://m3.material.io/foundations/layout/scaffold/rails), [panes](https://m3.material.io/foundations/layout/scaffold/panes) · [Grids](https://m3.material.io/foundations/layout/grids-spacing/grids) · [Spacing](https://m3.material.io/foundations/layout/grids-spacing/spacing) · [Density](https://m3.material.io/foundations/layout/grids-spacing/density) | Tokens: `md.sys.measurement.*` in [`tokens/_system.json`](../tokens/_system.json)

Older names: breakpoints were "window size classes", adaptive design was "responsive layout".

## Breakpoints

Choose by window width, never by device: windows are resized, rotated, unfolded and split.

| | Compact | Medium | Expanded | Large | Extra-large |
| --- | --- | --- | --- | --- | --- |
| Width | under 600dp | 600-839dp | 840-1199dp | 1200-1599dp | 1600dp and up |
| Side margins | 16dp | 24dp | 24dp | 24dp | 24dp |
| Spacer between panes | - | 24dp | 24dp | 24dp | 24dp |
| Grid columns | 4 | 8 | 8 | 12 | 12 |
| Panes, recommended | 1 | 1 | 2 | 2 | see conflict |
| Panes, also possible | - | 2 | 1 | 1 | 1-3 |
| Fixed pane width | - | do not fix; 50% each | 360dp | 412dp | 412dp |
| Typical devices | Phone portrait | Tablet portrait, unfolded foldable portrait | Phone, tablet or foldable landscape, desktop | Desktop | Desktop, ultra-wide |

Columns come from the grid diagram. The text confirms only 4 and 8.

- Some products can skip large and extra-large.
- Android also has compact, medium and expanded height breakpoints. Few layouts need them.
- In a layout with a navigation rail, the rail takes the place of the leading margin: diagrams mark 24dp only between the panes and at the trailing edge.

> Conflict: extra-large panes. The breakpoint table recommends 3 panes; the panes table recommends 2 (1 or 3 also possible); the large and extra-large tab recommends 2.

> Conflict: the third pane is a standard side sheet with a default maximum width of 400dp, while fixed panes at this size are 412dp. The site states both. The token `md.comp.sheet.side.docked.container.width` is 256px.

## Components per breakpoint

| Function | Compact | Medium | Expanded | Large, extra-large |
| --- | --- | --- | --- | --- |
| Main navigation | [Navigation bar](../components/navigation-bar.md) | Collapsed [navigation rail](../components/navigation-rail.md) with one pane; navigation bar with two | Collapsed or expanded rail | Collapsed or expanded rail; expanded suits extra-large |
| More destinations | Modal expanded rail | Modal expanded rail | Modal or standard expanded rail | Modal or standard expanded rail |
| Message or decision | Basic or full-screen [dialog](../components/dialogs.md) | Basic dialog | Basic dialog | Basic dialog |
| Extra choices | [Bottom sheet](../components/bottom-sheets.md) | [Menu](../components/menus.md) | Menu | Menu |

A [FAB](../components/floating-action-button.md) can become an [extended FAB](../components/extended-fab.md) when the window grows. The site names no breakpoint for this.

> Conflict: for medium, the overview table lists the navigation bar and modal expanded rail; the swap table lists the collapsed rail; the medium tab picks by number of panes, as shown above.

- Keep navigation near an edge that is easy to reach.
- From medium up, the rail may be hidden on secondary destinations if a back button leads to the primary one.
- Collapse an expanded rail when space is short or on deep pages.
- From expanded up, put sorting, filtering and secondary navigation inside the pane, for example as [tabs](../components/tabs.md).

## Changing between breakpoints

Design one breakpoint first, then ask for the next one:

1. **Reveal**: what was hidden and can now show? For example the expanded rail or a detail pane. Do not just enlarge.
2. **Divide**: how many panes? Two panes at medium only for sparse content, such as settings.
3. **Resize**: cards, feeds, lists, panes. Keep text at 40-60 characters per line at every breakpoint.
4. **Reposition**: move bottom actions to the leading edge, add a column, add negative space. Contents may stay anchored left, right or centre while the container grows; a button's icon and label stay together.
5. **Swap**: only for a component with the same function and a clear ergonomic gain (bar to rail, collapsed to expanded rail, bottom sheet to menu). Never button to chip or button to menu; be careful with list items and cards.

Component strategies: resize, show and hide (list items reveal a description), change presentation (FAB to extended FAB).

Transitions must work live: rotation, folding, split screen, multi-window, free-form resizing.

## Scaffold

Place parts from the outside in:

1. **Safety region**: system UI at the top and bottom. No primary content.
2. **Bars**: next to the safety regions, over one pane or the full width. Hold the [app bar](../components/app-bars.md) (title and 1-2 essential actions) or the navigation bar (3-5 primary views, compact and medium).
3. **Rails**: next to the bars, around or floating above the panes. Compact uses them for [toolbars](../components/toolbars.md), chat inputs and FABs. Large windows add side rails: leading for the navigation rail, trailing for a vertical toolbar or controls that act on the pane.
4. **Panes**: 1-3, and all content sits in one.

On mobile, a floating toolbar sits directly above the navigation bar.

## Panes

- Every layout needs at least one flexible pane. A fixed pane keeps its width.
- Panes can be permanent, or temporary and dismissible; the remaining pane then fills the space.
- Never use more than three.

| Layout | Sizing | Use it for |
| --- | --- | --- |
| Single pane | Flexible, full width | Compact and medium; dense content or media at larger sizes |
| Split pane | Spacer stays in the centre of the window. A rail shrinks only the leading pane: rail plus first pane is 50%, second pane 50%. With a navigation bar, 50% each | Foldables, two panes at medium |
| Fixed and flexible | Fixed 360dp (expanded) or 412dp (large and up), in either order | Expanded and up; the fixed one is often a side sheet or a simple list |
| Three panes | Two panes plus a standard [side sheet](../components/side-sheets.md); the rail may stay, collapse or hide | Extra-large only |

### Resizing with a drag handle

- Split pane: drag freely or snap to set widths. Recommended snap points from expanded up: 360dp, 412dp, and centred split.
- Fixed and flexible: the handle can collapse and expand the fixed pane completely.
- At medium, the handle expands a pane to 100% or collapses it. Set no custom widths.
- The handle can also toggle sizes without dragging: tap, double tap or long press.
- **Persistent** resizing (default for most layouts): remember the width after a restart and across breakpoints.
- **Temporary** resizing (supporting pane): return to the default when the pane or app is reopened.

### How panes appear

| Presentation | Behaviour | Use it for |
| --- | --- | --- |
| Co-planar | Side by side | Persistent tools next to the content |
| Floating | Above other content. Default levitated form on large screens; scrim optional; may be dragged or resized | Temporary tasks, at every breakpoint |
| Docked | Above content, attached to an edge, such as a bottom sheet | Extra actions on compact |

Adaptive strategies when space changes:

- **Show and hide**: a pane leaves or enters.
- **Levitate**: a co-planar pane becomes floating or docked. A docked pane becomes floating or co-planar at medium and expanded; on large screens prefer co-planar.
- **Reflow**: panes stack, for example the supporting pane moves below in portrait.

### Grouping

- Implicit: closeness and empty space, with panes blending into the background.
- Explicit: outline, divider, shadow or a different colour. Can also signal that something is interactive.

## Grid and rulers

- Place columns first, then bars and rails, then panes.
- The diagrams draw compact with gutters of about 16dp, but no page states a gutter value.
- Rulers are shared alignment lines: margin, bar or safety region, title, content 1 to 4, rail. No distances are given.
  - First content ruler: hero images, headlines, primary content. Second: supporting text and actions.
  - Margin ruler: may shift in or out. Media can run full width while search keeps wide margins.
- On the web, use shared custom properties or subgrid for these lines (inferred).

## Spacing

The base unit is 8dp (`md.sys.measurement.space100`); the number in the name is the percentage of 8dp.

| Token | dp | Token | dp | Token | dp |
| --- | --- | --- | --- | --- | --- |
| space0 | 0 | space150 | 12 | space450 | 36 |
| space25 | 2 | space175 | 14 | space500 | 40 |
| space50 | 4 | space200 | 16 | space600 | 48 |
| space75 | 6 | space250 | 20 | space700 | 56 |
| space100 | 8 | space300 | 24 | space800 | 64 |
| space125 | 10 | space400 | 32 | space900 | 72 |

- Put related items close together and leave more space around the group.
- Use the same gap for the same relation: equal gaps between cards even if their heights differ.
- Align leading elements and give them one size.
- Put one set of choices in one row, column or container.
- Give the most important action extra space, in the same place on each page.
- Desktop can use more generous spacing than mobile.

## Density

| Attribute | Value |
| --- | --- |
| Default target | at least 48 x 48 CSS px |
| Scale | 0 (default), -1, -2, -3 |
| One step | typically 4dp less height or vertical padding |
| Button example (from the diagram) | 40dp, 36dp, 32dp |
| Visual smaller than target | 24dp icon or 36dp button in a 48dp target |

- Information density (margins, spacers, padding) and component scaling are separate tools.
- Use high density for tables, lists, long forms, dashboards, news and finance.
- Never apply component scaling by default if it makes a target smaller than 48. Let people opt in, and keep the density setting itself at full target size so that they can undo it.
- Do not change density automatically with breakpoint or orientation.
- Keep the text size when the container shrinks, and keep the content group centred. Example: a text field keeps 20dp between label and input.
- Do not densify menus and other focused tasks (the site shows 38dp menu rows as wrong), or alerts such as [snackbars](../components/snackbar.md) and dialogs.

1dp is one pixel at 160 pixels per inch: dp = px x 160 / density. 240px at 160 and 360px at 240 are both 240dp. For CSS, 1dp = 1px.

## Reach on touch devices

- On tablets in landscape and unfolded foldables, limit controls in the top 25% of the screen.
- Do not put essential controls right at the bottom edge.
- While the device is held, the sides at mid height are comfortable, the upper sides need a stretch, and the bottom corners are hard to reach.

## Accessibility

- Focus order follows the visual order of co-planar and docked panes.
- Modal floating or docked pane: content behind it is inert. Focus moves to the first element in the pane and returns to the trigger on close. If it opened by itself, focus goes to the next logical element. Interacting outside it dismisses it.
- Non-modal pane: the rest stays usable, focus can move in and out, and the pane has a logical place in the reading order.
- Give accessible controls for moving or resizing a floating pane.

## Do and don't

**Do**
- Swap the navigation bar for a rail when the window grows: it is easier to reach.
- Start from a [canonical layout](canonical-layouts.md) and change it.

**Don't**
- Use two panes at medium for dense information: the width is too limited.
- Swap components that do different jobs: a swap must keep the function.

## Look at

- [Scaffold on phone and desktop](../full/media/foundations-layout-scaffold/mp3n7x8n-01.png): safety region, bars, rails, panes
- [Grid columns per breakpoint](../full/media/foundations-layout-grids-spacing/mp54500h-03.png): 4, 8, 12
- [Rulers](../full/media/foundations-layout-grids-spacing/mp56n0pg-09.png): the alignment lines on phone and desktop
- [Split pane with expanded rail](../full/media/foundations-layout-breakpoints/mp41zo3h-06.png): the 50/50 rule
- [Three panes](../full/media/foundations-layout-breakpoints/mp420iqc-07.png): rail, two panes and side sheet
- [Reach zones](../full/media/foundations-layout-breakpoints/mp41dv1l-09.png)
