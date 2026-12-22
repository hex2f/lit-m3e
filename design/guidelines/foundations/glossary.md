# Glossary

Short definitions of Material terms. Component names link to their files.

Sources: [Material A-Z](https://m3.material.io/foundations/glossary) · [Layout terms](https://m3.material.io/foundations/layout/layout-overview/overview) · [XR terms](https://m3.material.io/foundations/xr/design/overview)

## System and tokens

- **Baseline scheme**: the default light and dark colour values.
- **Component token** (`md.comp`): the value of one part of one component.
- **Context**: a condition, such as dark theme or dense layout, that gives a token another value.
- **Customization**: any change to the UI that reflects a brand, a device maker or a user.
- **Design attribute**: the aspect that a value controls, such as colour or font.
- **Design guidelines**: documents that show use and behaviour through examples.
- **Design specs**: annotated values and parameters of a component.
- **Design token**: a named, reusable style decision. See [design tokens](design-tokens.md).
- **DSP**: Design System Package, Adobe's open folder format for sharing a design system.
- **Element**: the part of a component a token applies to, such as container or label text.
- **Material Components**: the open-source implementations.
- **Material Design**: the guidelines, components and tools. M1 in 2014, M2 in 2018, M3 in 2021.
- **Material Theming**: changing Material systematically to fit a product.
- **Material You**: the personal, expressive part of M3, including dynamic colour.
- **Reference token** (`md.ref`): one of the available raw values.
- **Role**: the short name of a system token's purpose, such as "on surface".
- **Style**: a set of properties for one aspect of appearance, such as colour, type or shape.
- **System token** (`md.sys`): a choice that defines the system's character and can change with context.
- **Theme**: several styles together, applied to the whole UI. A dark theme also changes elevation and states, not only colour.
- **Value**: the data behind an attribute, in a token or hard-coded.

## Colour

- **Contrast**: for accessibility, the difference in tone. 40 guarantees at least 3.0:1, 50 at least 4.5:1.
- **Dark theme**: a low-light UI made mostly of dark surfaces.
- **Dynamic colour**: the app's roles take their colours from a scheme generated for the user.
- **Extended colour**: an extra colour outside the key colours, for a brand or a fixed meaning.
- **HCT**: colour space of hue, chroma (both from CAM16) and tone (L* from CIELAB).
- **Key colour**: a colour derived from the source colour; the basis of one tonal palette. A concept, not something in code.
- **Scheme**: a mapping of roles to tones. Not the same as a theme.
- **Source colour**: the single colour from which the five key colours are derived.
- **Tonal palette**: 13 tones of one hue, used to fill roles.
- **Tone**: how light a colour is, with the same hue and chroma.
- **User-generated scheme**: colours taken from the user's wallpaper or Android presets.

## Layout and behaviour

- **Adaptive design**: the interface changes with the user, device or environment.
- **Bar**: region at the top or bottom for the app bar or navigation bar.
- **Bidirectionality**: support for scripts that run right to left. See [RTL](rtl.md).
- **Breakpoint**: a window width at which the layout changes. Formerly window size class.
- **Column**: a vertical block of content in a pane.
- **Condition**: the signal that makes a layout or component adapt.
- **Drag handle**: the control that resizes panes.
- **Fold**: the bend or hinge area of a foldable screen.
- **Gap**: space between elements in one container.
- **Margin**: space between the window edge and the content.
- **Mode**: a system on/off setting, such as battery saver.
- **Multi-window mode**: several apps on screen at once.
- **Pane**: container for content; one to three make a layout. Fixed, flexible, floating or semi-permanent.
- **Rail**: region around the panes for navigation rail, toolbars and controls.
- **Ruler**: a global alignment line.
- **Safety region**: area reserved for system UI.
- **Scaffold**: the frame of bars, rails and panes. See [layout](layout.md).
- **Spacer**: space between two panes. The site defines it for foldables but uses it for all two-pane layouts.

## Components

- **[App bar](../components/app-bars.md)**: title and actions at the top.
- **Banner**: prominent message with optional actions. No M3 page of its own.
- **[Bottom sheet](../components/bottom-sheets.md)**: extra content attached to the bottom edge.
- **[Button](../components/buttons.md)**: starts an action.
- **[Card](../components/cards.md)**: content and actions about one subject.
- **[Checkbox](../components/checkbox.md)**: selects any number of items, or turns an option on.
- **[Chip](../components/chips.md)**: small element to enter, select, filter or trigger, shown in groups.
- **Data table**: rows and columns of data. No M3 page of its own.
- **[Date picker](../components/date-pickers.md)**: selects a date or range.
- **[Dialog](../components/dialogs.md)**: important prompt in a flow.
- **[Divider](../components/divider.md)**: thin line between groups.
- **[Extended FAB](../components/extended-fab.md)**: wider FAB with a label.
- **[FAB](../components/floating-action-button.md)**: the most important action of a screen.
- **Image list**: grid of images. No M3 page of its own.
- **[List](../components/lists.md)**: continuous vertical rows of text or images.
- **[Menu](../components/menus.md)**: choices on a temporary surface.
- **[Navigation bar](../components/navigation-bar.md)**: switches between primary destinations.
- **[Navigation drawer](../components/navigation-drawer.md)**: gives access to destinations.
- **[Navigation rail](../components/navigation-rail.md)**: primary destinations on tablet and desktop.
- **[Progress indicator](../components/progress-indicators.md)**: length of a process or unknown waiting time.
- **[Radio button](../components/radio-button.md)**: selects one of a set.
- **[Side sheet](../components/side-sheets.md)**: extra content attached to a side edge.
- **[Slider](../components/sliders.md)**: selects from a range of values.
- **[Snackbar](../components/snackbar.md)**: brief message about a process, at the bottom.
- **[Switch](../components/switch.md)**: turns one item on or off.
- **[Tab](../components/tabs.md)**: organizes content into views.
- **[Text field](../components/text-fields.md)**: text entry and editing.
- **[Time picker](../components/time-pickers.md)**: selects a time.
- **[Toolbar](../components/toolbars.md)**: navigation and key actions at the bottom of mobile screens.
- **[Tooltip](../components/tooltips.md)**: short text on hover, focus or tap.

## XR

- **3D model**: a digital object with depth and volume.
- **Field of view**: what a person sees without turning the head.
- **Full space**: immersive mode with spatial components.
- **Home space**: mode for ordinary apps, without spatial components.
- **Orbiter**: floating controls beside or over a spatial panel.
- **Passthrough**: apps shown over the real surroundings.
- **Spatial**: placed in three-dimensional space.
- **Spatial elevation**: a component raised above the app on the Z axis.
- **Spatial environment**: a 360° virtual world.
- **Spatial panel**: container for UI in full space.
- **XR**: extended reality, either virtual or blended with the surroundings.
