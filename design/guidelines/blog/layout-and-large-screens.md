# Layout, large screens and density

Adapting layouts to window size, applying density, and working out device sizes. From the Material blog, 2020-2024. Current numbers are in [foundations/layout.md](../foundations/layout.md).

Sources: [Better design for bigger screens (2023)](https://m3.material.io/blog/material-you-large-screens) · [5 Exercises for Large Screens (2021)](https://m3.material.io/blog/5-steps-large-screen-apps) · [Guidance for Large Screens (2021)](https://m3.material.io/blog/material-design-for-large-screens) · [Density on the Web (2020)](https://m3.material.io/blog/material-density-web) · [Device Metrics (2020)](https://m3.material.io/blog/device-metrics)

## What newer guidance replaced

| Post | Now |
| --- | --- |
| Three window size classes: compact, medium, expanded (2023) | Five breakpoints: under 600, 600-839, 840-1199, 1200-1599, 1600dp and up ([breakpoints](https://m3.material.io/foundations/layout/breakpoints/overview)) |
| Bottom bar, then rail, then drawer (2021, 2023) | Navigation bar, collapsed rail, expanded rail. The drawer is no longer recommended ([navigation drawer](https://m3.material.io/components/navigation-drawer/overview)) |
| Navigation region 256dp expanded, 72dp collapsed (2021) | Expanded rail 220-360dp, collapsed rail 96dp (80dp narrow) ([`tokens/navigation-rail.json`](../tokens/navigation-rail.json)) |
| [XR preview (2024)](https://m3.material.io/blog/material-design-xr-dev-preview): bar and rail become orbiters, each pane a spatial panel | The [XR pages](https://m3.material.io/foundations/xr/design/overview) |

## Adapting a layout

- Design for the window, not the device. ([Bigger screens, 2023](https://m3.material.io/blog/material-you-large-screens))
- Split the window into panes, fixed or flexible, and put columns inside a pane. (same post)
- Treat a hinge as the split between two panes. Keep content out of camera cutouts. (same post)
- Group content with space and type first, or with containers. ([5 Exercises, 2021](https://m3.material.io/blog/5-steps-large-screen-apps))
- Give components a minimum and maximum width instead of stretching them. (same post)
- Let a dialog widen to a readable maximum, then grow taller. (same post)
- Let a snackbar grow upwards on small screens and sideways on large ones. (same post)
- Swap only components that do the same job, such as a navigation bar for a rail. Never a button for a chip. Take care between lists and cards. (same post; still current)
- Use extra width for something useful, such as a preview beside search results. ([Award winners, 2021](https://m3.material.io/blog/mda-2021-winners))

## Keeping state

From [5 Exercises, 2021](https://m3.material.io/blog/5-steps-large-screen-apps).

- Keep scroll position, typed text, selection and playback when the window is resized or folded.
- Do not cache the window size. Read it again on every change. In CSS, prefer container or media queries (inferred).
- Test with keyboard, mouse, trackpad and other controllers. Hover and focus states are required once a pointer is present.

## Density

From [Density on the Web, 2020](https://m3.material.io/blog/material-density-web), written for M2. The scale is unchanged on the current [density page](https://m3.material.io/foundations/layout/grids-spacing/density).

- Use steps 0, -1, -2, -3. Each step removes 4px of height: `height = default + 4px * step`.
- Leave horizontal padding inside the component alone.
- Expose density as a parameter. Do not let consumers set arbitrary heights.
- Use it for data tables, lists and long forms.
- Do not use it for date pickers, menus, focused tasks, alerts, snackbars or dialogs.
- Widen margins and gutters as components get denser.
- Keep 48px targets with padding outside the visual.
- Make dense modes opt-in. (current page)

Worked example from the post: an M2 button at -3 is 36 - 12 = 24px. An M3 button starts at 40dp, so -3 gives 28dp (inferred).

## Device metrics

From [Device Metrics, 2020](https://m3.material.io/blog/device-metrics). `AR` is the long side divided by the short side.

| Value | Formula |
| --- | --- |
| Width | `diagonal / sqrt(AR^2 + 1)` |
| Height | `AR * width` |
| dp | `px / (dpi / 160)` |

> Conflict: for the Pixel 4 (1080px wide, 444ppi) the post calculates 389dp but lists 392dp in its final table.

## Look at

- [Dense dashboard with its column grid](../full/media/blog-material-density-web/image-6.png): tight rows, generous space between columns and cards.
