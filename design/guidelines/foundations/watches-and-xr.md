# Watches and XR

Only what differs from phone and web. Read this if a component must also work on Wear OS or Android XR; otherwise skip it.

Sources: Watches: [Overview](https://m3.material.io/foundations/watches/overview), [Foundations](https://m3.material.io/foundations/watches/foundations), [Styles](https://m3.material.io/foundations/watches/styles), [Layout](https://m3.material.io/foundations/watches/layout) · XR design: [Overview](https://m3.material.io/foundations/xr/design/overview), [Interaction](https://m3.material.io/foundations/xr/design/interaction), [Layout](https://m3.material.io/foundations/xr/design/layout), [Accessibility](https://m3.material.io/foundations/xr/design/accessibility) · XR components: [App bars](https://m3.material.io/foundations/xr/components/app-bars), [Dialogs](https://m3.material.io/foundations/xr/components/dialogs), [Nav bar](https://m3.material.io/foundations/xr/components/nav-bar), [Nav rail](https://m3.material.io/foundations/xr/components/nav-rail), [Toolbars](https://m3.material.io/foundations/xr/components/toolbars)

## Watches

- **Scope**: one or two short tasks, readable at a glance and while moving. No calendar grids or full apps. Work offline and show that state with an icon or dialog.
- **Layout**: design for round screens with edge-hugging buttons. Start at 192dp; show more content above 225dp. Set margins and padding in percent. Show the time on most screens, and a scroll indicator when there is more. Keep navigation shallow.
- **Scrolling or not**: non-scrolling layouts for focused tasks that fit on one screen, such as a timer. Tiles have a fixed height and never scroll.
- **Colour**: black background instead of a tinted one, to save battery. Text on `primary` uses `on-primary`, and on `primary-container` uses `on-primary-container`. Never put `primary-dim` on those containers.
- **Emphasis**: `primary-dim` for important elements, `tertiary` for standout feedback such as a tap. If the main action is not clear, `primary` and `tertiary` for main actions with `secondary-container` for the complement. `secondary` and `primary-container` for two equal options.
- **Type**: extra styles Numeral (few digits, large) and Arc (text along the edge). Test all font sizes and bold text.
- **Shape**: containers change corner radius when pressed.
- **Haptics**: strong for key events such as a payment, subtle for scrolling.
- **Always-on display**: light as few pixels as possible.
- **Buttons on the device**: rotating (volume, scroll), system (reserved for the OS), multifunction (yours).

## XR

Home space shows ordinary 2D apps beside each other. Full space is immersive, and only there do spatial panels and orbiters exist. In home space, use the normal components on the same plane as the content.

### Numbers

| Attribute | Value |
| --- | --- |
| Target | at least 56 x 56dp, visual at least 48 x 48dp, 4dp offset, no overlaps |
| Body text | at least 14dp |
| Default panel | 1024 x 720dp, 32dp corners, 1.75m away |
| Largest panel | 2560 x 1800dp; no minimum |
| Depth range | 0.75m to 5m |
| Panel centre | 5° below eye level |
| Primary content | within the central 41° of the field of view |
| Orbiter beside a panel (offset) | 20dp gap |
| Orbiter over a panel (inset) | 12dp overlap; for navigation bar and rail never more than half their height or width |
| Rail to separate FAB | 20dp |

### Orbiters

Global means anchored to the app; local means anchored to one panel. An orbiter stays within the bounds of its panel. Use offset for global actions and inset for actions of one panel.

| Component | Place | Context | Colour options | Measurements (dp) |
| --- | --- | --- | --- | --- |
| [App bar](../components/app-bars.md) | Top centre, usually one per app | Global; local is less common | `surface-container`, `-high`, `-highest` | Height 72, padding 12, targets 48, icons 24, 6 between icon targets and title, dynamic title width, Title Large |
| [Navigation bar](../components/navigation-bar.md) | Bottom centre | Global; local only with caution | The same, or `tertiary-container` | Height 80, side padding 8, item width 112, indicator width 64 with 24 at its sides, icon 24, 12 above, 4 between indicator and label, 16 below |
| [Navigation rail](../components/navigation-rail.md) | Left or right edge, never between panels | Global only | The same (with a `tertiary-fixed-dim` FAB on high and highest), or `tertiary-container` | With separate FAB: width 96, FAB 96 with 36 icon, top padding 20, menu target 48, 20 below it, item 56 (32 + 24), 4 between items, indicator width 56, icon 24 |
| [Toolbar](../components/toolbars.md) | Bottom centre, or vertical, never between panels | Local (recommended); global is less common | The same, or `tertiary-container` | Height 72, padding 12, separate FAB 56 with a gap of 8 |

- Toolbars with more than five items may expand and collapse.
- For layouts of more than two panels, consider a navigation bar orbiter instead of a rail.
- A FAB contained in the rail is subtle; a separate FAB gives more emphasis.

> Conflict: the diagram of the rail with a contained FAB labels every dimension "24", which does not match the drawing. No reliable values can be read.

> Conflict: the toolbar diagram labels the gaps between items "12", but they are drawn at about a third of the 12dp end padding.

> Conflict: the rail page forbids local context, yet also describes inset placement for actions of one panel.

### Dialogs

- Basic [dialogs](../components/dialogs.md) only: actions of a full-screen dialog can fall outside the field of view.
- Use `surface-container-high` or `-highest`. Nothing else in the product may have a higher surface role or elevation. Add a scrim, which stays at content level.
- Rise to the highest resting level, scale evenly and fade. The scrim only fades. Use standard easing and long duration tokens.
- If head movement can be tracked, let the dialog follow it lazily so that it stays centred in view.

### Comfort and input

- Let people switch between hands, eyes, voice and controllers. Make every action possible with one hand, voice or eyes.
- Keep the horizon stable, limit continuous motion, use teleport to move, and narrow the view during motion.
- Do not lock UI to the head. Use lazy follow, or fix it to a place in the room.
- Use standard surface roles instead of custom colours so that the system can dim them. Support light and dark.
- Confirm actions with visuals, spatial sound and haptics. Let people turn controller vibration off.

## Look at

- [XR target size](../full/media/foundations-xr-design/mowvwpjp-04.png)
- [XR app bar measurements](../full/media/foundations-xr-components/mq7w2v1g-04-3p.png)
- [XR navigation bar measurements](../full/media/foundations-xr-components/mp5rxeyw-03-3p.png)
- [XR rail with separate FAB](../full/media/foundations-xr-components/mp5slo7l-05-3p.png)
- [XR toolbar measurements](../full/media/foundations-xr-components/mp5svaqo-04-1p.png)
- [Watch with an edge-hugging button](../full/media/foundations-watches/mp4dg8dm-10.png)
