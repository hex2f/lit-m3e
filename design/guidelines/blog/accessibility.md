# Accessibility

Contrast for controls, accessible charts, and signals beyond colour. From the Material blog, 2020-2024. The general rules are in [foundations/accessibility.md](../foundations/accessibility.md).

Sources: [Android 1.11/1.12 (2024)](https://m3.material.io/blog/android-stable-release-1-12-0) · [Compose 1.3 (2024)](https://m3.material.io/blog/material-3-compose-1-3) · [Top Tips for Data Accessibility (2022)](https://m3.material.io/blog/data-visualization-accessibility) · [Redesigning Material.io (2022)](https://m3.material.io/blog/material-io-redesign) · [Density on the Web (2020)](https://m3.material.io/blog/material-density-web)

## Contrast of controls

Method ([Android 1.12, 2024](https://m3.material.io/blog/android-stable-release-1-12-0)):

1. List the parts that people need to see the control, its state and how to operate it.
2. Give each of those parts at least 3:1.

What that changed, and why:

| Component | Change | Reason |
| --- | --- | --- |
| Linear progress | Gap between active indicator and track | The boundary no longer depends on two similar colours (inferred) |
| Circular progress | Full inactive track, with gaps where it meets the indicator | Without a track the value is hard to judge |
| Linear progress | Stop indicator at the end ([Compose 1.3, 2024](https://m3.material.io/blog/material-3-compose-1-3)) | Marks where the track ends |
| Slider | More prominent handle, gaps around it | The handle stands out from both tracks (inferred) |

- Keep the stop indicator unless the track has at least 3:1 against what surrounds it. (current [progress indicators page](https://m3.material.io/components/progress-indicators/guidelines))
- For text and icons, use the tone differences in [color-and-theming.md](color-and-theming.md#hct-and-contrast).

## Signals beyond colour

- Give a state at least one more signal than colour: icon fill, icon weight, text grade or shape. ([Redesigning Material.io, 2022](https://m3.material.io/blog/material-io-redesign))
- Avoid red against green as the only distinction. Nearly 10% of people have trouble with that pair. Material's own do and don't labels use blue and red plus an icon and text. (same post)

## Targets and gestures

- Keep touch targets at 48px or more at every density. Add invisible padding around a smaller visual. ([Density, 2020](https://m3.material.io/blog/material-density-web))
- Offer a visible alternative to pull-to-refresh, such as a refresh button. ([Compose 1.3, 2024](https://m3.material.io/blog/material-3-compose-1-3))
- Make the built-in strings of a component translatable, including labels for screen readers. ([Android 1.3.0, 2021](https://m3.material.io/blog/android-stable-release-1-3-0))
- Check generated UI code for target size. In Google's own example the AI answer left it out. ([Using Gemini, 2024](https://m3.material.io/blog/how-to-gemini-app-compose-material-design-3))

## Charts and data

All from [Top Tips for Data Accessibility, 2022](https://m3.material.io/blog/data-visualization-accessibility).

- Put comparable data on the same scale.
- Use chart types people already know. Prefer lines for small changes over time.
- State the takeaway in text, and update it when the data is filtered. Do not describe the shapes in the chart.
- Say how recent the data is and how it was collected.
- Let people filter and sort.
- Link to the data as a CSV or an accessible table.
- Meet contrast against neighbouring elements, and add a second encoding to colour.
- Label legends, axes, points and marks.
- Mark up interactive charts with ARIA. Support the keyboard with few tab stops.
- Offer theme, contrast and density options where they help.
- Consider sound and haptics as further ways to convey the data.

## Text

See [typography-and-readability.md](typography-and-readability.md) for grade, viewing distance and legible typefaces.

## Look at

- [Slider after the contrast update](../full/media/blog-android-stable-release-1-12-0/image-12.png): bar-shaped handle, gaps and end dot.
- [Chart navigation and ARIA](../full/media/blog-data-visualization-accessibility/image-4.png): keyboard patterns, roles and landmarks.
