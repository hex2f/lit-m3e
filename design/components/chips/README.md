# Chips

Figma page: [Chips](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14174) · 10 components · 170 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Filter chip](#filter-chip) | current | 24 | [spec](specs/filter-chip.spec.json) | [tokens](tokens/filter-chip.tokens.json) |
| [Input chip](#input-chip) | current | 24 | [spec](specs/input-chip.spec.json) | [tokens](tokens/input-chip.tokens.json) |
| [Chip groups](#chip-groups) | current | 4 | [spec](specs/chip-groups.spec.json) | [tokens](tokens/chip-groups.tokens.json) |
| [Suggestion chip (baseline)](#suggestion-chip-baseline) | baseline (superseded) | 24 | [spec](specs/suggestion-chip-baseline.spec.json) | [tokens](tokens/suggestion-chip-baseline.tokens.json) |
| [Filter chip (baseline)](#filter-chip-baseline) | baseline (superseded) | 24 | [spec](specs/filter-chip-baseline.spec.json) | [tokens](tokens/filter-chip-baseline.tokens.json) |
| [Assistive chip (baseline)](#assistive-chip-baseline) | baseline (superseded) | 36 | [spec](specs/assistive-chip-baseline.spec.json) | [tokens](tokens/assistive-chip-baseline.tokens.json) |
| [Input chip (baseline)](#input-chip-baseline) | baseline (superseded) | 24 | [spec](specs/input-chip-baseline.spec.json) | [tokens](tokens/input-chip-baseline.tokens.json) |
| [Chip groups (baseline)](#chip-groups-baseline) | baseline (superseded) | 8 | [spec](specs/chip-groups-baseline.spec.json) | [tokens](tokens/chip-groups-baseline.tokens.json) |
| [.Building Blocks/Colourful logo (baseline)](#building-blocks-colourful-logo-baseline) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-colourful-logo-baseline.spec.json) | [tokens](tokens/building-blocks-colourful-logo-baseline.tokens.json) |
| [.Building Blocks/Favicon (baseline)](#building-blocks-favicon-baseline) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-favicon-baseline.spec.json) | [tokens](tokens/building-blocks-favicon-baseline.tokens.json) |

<a id="filter-chip"></a>

## Filter chip

Filter chips use tags or descriptive words to filter content. They can be a good alternative to toggle buttons or checkboxes.


Tapping on a filter chip activates it and appends a leading checkmark icon to the starting edge of the chip label.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59573-1139) · [Guidelines](https://carbon.googleplex.com/google-material-3/pages/chips/overview?utm_source=android-dk&utm_medium=figma)

![Filter chip](renders/filter-chip.png)

[Dark, redrawn](renders/filter-chip.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Leading icon | instance_swap | local_taxi |  |
| Trailing icon | instance_swap | arrow_drop_down |  |
| Label text | text | Label |  |
| Show trailing icon | boolean | false |  |
| Show leading icon | boolean | false |  |
| Show focus indicator | boolean | false |  |
| Show background | boolean | false |  |
| Style | variant | Outlined | Outlined, Elevated |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged, Disabled |
| Selected | variant | False | False, True |

### Anatomy

Default variant (Style=Outlined, State=Enabled, Selected=False), sizes are width × height.

```text
Filter chip 67×32 [row, padding 0 0 0 0, gap 0]
  Background 65×30 (hidden)
  State-layer 67×32 [row, padding 6 8 6 8, gap -4]
    Leading icon 18×18 icon:local_taxi (hidden)
    Text content 51×20 [row, padding 0 8 0 8, gap 0]
      Label text 35×20 "Label"
    Trailing icon 18×18 icon:arrow_drop_down (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Selected | `67`: False<br>`81`: True |
| root | height |  | `32` |
| root | shape | Selected | `md.sys.shape.corner.medium (12)`: False<br>`md.sys.shape.corner.extra-extra-large (48)`: True |
| root | stroke | Style × State × Selected | `md.sys.color.on-surface@10%`: Outlined \| Disabled \| False<br>`none`: 18 combinations<br>`md.sys.color.outline-variant`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| root | stroke.width | Style × Selected | `1`: Outlined \| False<br>`none`: Elevated \| False; Elevated \| True; Outlined \| True |
| root | fill | Style × State × Selected | `none`: Outlined \| Disabled \| False; Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False<br>`md.sys.color.on-surface@10%`: Elevated \| Disabled \| False; Elevated \| Disabled \| True; Outlined \| Disabled \| True<br>`md.sys.color.surface-container-low`: Elevated \| Dragged \| False; Elevated \| Pressed \| False; Elevated \| Focused \| False; Elevated \| Hovered \| False; Elevated \| Enabled \| False<br>`md.sys.color.secondary-container`: 10 combinations |
| root | elevation | Style × State × Selected | `none`: 11 combinations<br>`md.sys.elevation.level4`: Outlined \| Dragged \| False; Elevated \| Dragged \| False; Elevated \| Dragged \| True; Outlined \| Dragged \| True<br>`md.sys.elevation.level1`: 7 combinations<br>`md.sys.elevation.level2`: Elevated \| Hovered \| False; Elevated \| Hovered \| True |
| Background | width | Style × State × Selected | `none`: 19 combinations<br>`65`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | height | Style × State × Selected | `none`: 19 combinations<br>`30`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | shape | Style × State × Selected | `none`: 19 combinations<br>`7`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | fill | Style × State × Selected | `none`: 19 combinations<br>`var(f06992a85cc75489b3ea2e24536aaea6ba3b6110/513069:30004)`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| State-layer | width | Selected | `67`: False<br>`81`: True |
| State-layer | height |  | `32` |
| State-layer | layout.padding |  | `6 8 6 8` |
| State-layer | layout.gap |  | `-4` |
| State-layer | shape | Selected | `md.sys.shape.corner.medium (12)`: False<br>`md.sys.shape.corner.extra-extra-large (48)`: True |
| State-layer | fill | State × Selected | `none`: Disabled \| False; Enabled \| False; Enabled \| True; Disabled \| True<br>`md.sys.color.on-surface-variant@16%`: Dragged \| False<br>`md.sys.color.on-surface-variant@8%`: Pressed \| False; Hovered \| False<br>`md.sys.color.on-surface-variant@10%`: Focused \| False<br>`md.sys.color.on-secondary-container@8%`: Hovered \| True; Pressed \| True<br>`md.sys.color.on-secondary-container@10%`: Focused \| True<br>`md.sys.color.on-secondary-container@16%`: Dragged \| True |
| State-layer/Selected icon | width | Selected | `none`: False<br>`18`: True |
| State-layer/Selected icon | height | Selected | `none`: False<br>`18`: True |
| State-layer/Selected icon | icon.color | State × Selected | `none`: Disabled \| False; Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False<br>`md.sys.color.on-secondary-container`: Enabled \| True; Hovered \| True; Focused \| True; Pressed \| True; Dragged \| True<br>`md.sys.color.on-surface`: Disabled \| True |
| State-layer/Leading icon | width | Selected | `18`: False<br>`none`: True |
| State-layer/Leading icon | height | Selected | `18`: False<br>`none`: True |
| State-layer/Leading icon | icon.color | State × Selected | `md.sys.color.on-surface`: Disabled \| False<br>`md.sys.color.on-surface-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False<br>`none`: Enabled \| True; Hovered \| True; Focused \| True; Pressed \| True; Dragged \| True; Disabled \| True |
| State-layer/Ripple | width | State | `none`: Disabled; Dragged; Focused; Hovered; Enabled<br>`52`: Pressed |
| State-layer/Ripple | height | State | `none`: Disabled; Dragged; Focused; Hovered; Enabled<br>`32`: Pressed |
| State-layer/Ripple | fill | State × Selected | `none`: 10 combinations<br>`md.sys.color.on-surface-variant@10%`: Pressed \| False<br>`md.sys.color.on-secondary-container@10%`: Pressed \| True |
| State-layer/Text content | layout.padding |  | `0 8 0 8` |
| State-layer/Text content/Label text | opacity | State | `0.38`: Disabled<br>`none`: Dragged; Pressed; Focused; Hovered; Enabled |
| State-layer/Text content/Label text | fill | State × Selected | `md.sys.color.on-surface`: Disabled \| False; Disabled \| True<br>`md.sys.color.on-surface-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False<br>`md.sys.color.on-secondary-container`: Enabled \| True; Hovered \| True; Focused \| True; Pressed \| True; Dragged \| True |
| State-layer/Text content/Label text | typography |  | `md.sys.typescale.label-large` |
| State-layer/Trailing icon | width |  | `18` |
| State-layer/Trailing icon | height |  | `18` |
| State-layer/Trailing icon | icon.color | State × Selected | `md.sys.color.on-surface`: Disabled \| False; Disabled \| True<br>`md.sys.color.on-surface-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False<br>`md.sys.color.on-secondary-container`: Enabled \| True; Hovered \| True; Focused \| True; Pressed \| True; Dragged \| True |
| Focus indicator | width | State × Selected | `none`: 10 combinations<br>`71`: Focused \| False<br>`85`: Focused \| True |
| Focus indicator | height | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`36`: Focused |
| Focus indicator | shape | State × Selected | `none`: 10 combinations<br>`10`: Focused \| False<br>`18`: Focused \| True |
| Focus indicator | stroke | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="input-chip"></a>

## Input chip

Input chips represent discrete pieces of information entered by a user, such as Gmail contacts or filter options within a search field.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59573-1297) · [Guidelines](https://carbon.googleplex.com/google-material-3/pages/chips/overview?utm_source=android-dk&utm_medium=figma)

![Input chip](renders/input-chip.png)

[Dark, redrawn](renders/input-chip.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Leading icon | instance_swap | local_taxi |  |
| Avatar | instance_swap | .Building Blocks/App bar/Content/Avatar |  |
| Label text | text | Label |  |
| Show closing icon | boolean | false |  |
| Show leading icon | boolean | false |  |
| Show focus indicator | boolean | false |  |
| Show background | boolean | false |  |
| Configuration | variant | Default | Avatar, Default |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged, Disabled |
| Selected | variant | False | False, true |

### Anatomy

Default variant (Configuration=Default, State=Enabled, Selected=False), sizes are width × height.

```text
Input chip 59×32 [row, padding 0 0 0 0, gap 0]
  Background 57×30 (hidden)
  State-layer 59×32 [row, padding 6 8 6 8, gap 4]
    Leading icon 18×18 icon:local_taxi (hidden)
    Text content 43×20 [row, padding 0 4 0 4, gap 0]
      Label text 35×20 "Label"
    Trailing icon 18×18 icon:close (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Configuration | `59`: Default<br>`83`: Avatar |
| root | height |  | `32` |
| root | shape | Configuration × Selected | `md.sys.shape.corner.medium (12)`: Default \| False<br>`md.sys.shape.corner.extra-extra-large (48)`: Avatar \| true; Avatar \| False; Default \| true |
| root | stroke | State × Selected | `md.sys.color.on-surface@10%`: Disabled \| False<br>`md.sys.color.outline-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False<br>`none`: Enabled \| true; Hovered \| true; Focused \| true; Pressed \| true; Dragged \| true; Disabled \| true |
| root | stroke.width | Selected | `1`: False<br>`none`: true |
| root | elevation | State | `none`: Disabled; Pressed; Focused; Hovered; Enabled<br>`md.sys.elevation.level4`: Dragged |
| root | fill | State × Selected | `none`: Disabled \| False; Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False<br>`md.sys.color.secondary-container`: Enabled \| true; Hovered \| true; Focused \| true; Pressed \| true; Dragged \| true<br>`md.sys.color.on-surface@10%`: Disabled \| true |
| Background | width | Configuration × State × Selected | `none`: 14 combinations<br>`57`: Default \| Dragged \| False; Default \| Pressed \| False; Default \| Focused \| False; Default \| Hovered \| False; Default \| Enabled \| False<br>`81`: Avatar \| Enabled \| False; Avatar \| Hovered \| False; Avatar \| Focused \| False; Avatar \| Pressed \| False; Avatar \| Dragged \| False |
| Background | height | State × Selected | `none`: 7 combinations<br>`30`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False |
| Background | shape | Configuration × State × Selected | `none`: 14 combinations<br>`md.sys.shape.corner.medium (12)`: Default \| Dragged \| False; Default \| Pressed \| False; Default \| Focused \| False; Default \| Hovered \| False; Default \| Enabled \| False<br>`md.sys.shape.corner.extra-extra-large (48)`: Avatar \| Enabled \| False; Avatar \| Hovered \| False; Avatar \| Focused \| False; Avatar \| Pressed \| False; Avatar \| Dragged \| False |
| Background | fill | State × Selected | `none`: 7 combinations<br>`var(f06992a85cc75489b3ea2e24536aaea6ba3b6110/513069:30004)`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False |
| State-layer | width | Configuration | `59`: Default<br>`83`: Avatar |
| State-layer | height |  | `32` |
| State-layer | layout.padding | Configuration × State × Selected | `6 8 6 8`: 12 combinations<br>`4 8 4 4`: Avatar \| Enabled \| true; Avatar \| Disabled \| true; Avatar \| Enabled \| False; Avatar \| Hovered \| False; Avatar \| Pressed \| False; Avatar \| Disabled \| False<br>`8 8 8 4`: Avatar \| Hovered \| true; Avatar \| Focused \| true; Avatar \| Pressed \| true; Avatar \| Dragged \| true; Avatar \| Focused \| False; Avatar \| Dragged \| False |
| State-layer | layout.gap |  | `4` |
| State-layer | shape | Configuration × Selected | `md.sys.shape.corner.medium (12)`: Default \| False<br>`md.sys.shape.corner.extra-extra-large (48)`: Avatar \| true; Avatar \| False; Default \| true |
| State-layer | fill | State × Selected | `none`: Disabled \| False; Enabled \| False; Enabled \| true; Disabled \| true<br>`md.sys.color.surface-variant@16%`: Dragged \| False<br>`md.sys.color.on-surface-variant@8%`: Pressed \| False; Hovered \| False<br>`md.sys.color.on-surface-variant@10%`: Focused \| False<br>`md.sys.color.on-secondary-container@8%`: Hovered \| true; Pressed \| true<br>`md.sys.color.on-secondary-container@10%`: Focused \| true<br>`md.sys.color.on-secondary-container@16%`: Dragged \| true |
| State-layer/Avatar | width | Configuration | `none`: Default<br>`24`: Avatar |
| State-layer/Avatar | height | Configuration | `none`: Default<br>`24`: Avatar |
| State-layer/Avatar | shape | Configuration × Selected | `none`: Default \| False; Default \| true<br>`full (100)`: Avatar \| true<br>`full (999)`: Avatar \| False |
| State-layer/Avatar | fill | Configuration × State × Selected | `none`: 18 combinations<br>`md.sys.color.on-secondary-container`: Avatar \| Enabled \| true; Avatar \| Hovered \| true; Avatar \| Focused \| true; Avatar \| Pressed \| true; Avatar \| Dragged \| true<br>`md.sys.color.on-surface`: Avatar \| Disabled \| true |
| State-layer/Avatar | opacity | Configuration × State | `none`: 11 combinations<br>`0.38`: Avatar \| Disabled |
| State-layer/Avatar/icon | width | Configuration × Selected | `none`: Default \| False; Avatar \| False; Default \| true<br>`20`: Avatar \| true |
| State-layer/Avatar/icon | height | Configuration × Selected | `none`: Default \| False; Avatar \| False; Default \| true<br>`20`: Avatar \| true |
| State-layer/Avatar/icon | icon.color | Configuration × State × Selected | `none`: 18 combinations<br>`md.sys.color.on-secondary`: Avatar \| Enabled \| true; Avatar \| Hovered \| true; Avatar \| Focused \| true; Avatar \| Pressed \| true; Avatar \| Dragged \| true<br>`md.sys.color.surface`: Avatar \| Disabled \| true |
| State-layer/Ripple | width | Configuration × State × Selected | `none`: 20 combinations<br>`52`: Default \| Pressed \| False; Avatar \| Pressed \| False; Default \| Pressed \| true<br>`50.78`: Avatar \| Pressed \| true |
| State-layer/Ripple | height | State | `none`: Disabled; Dragged; Focused; Hovered; Enabled<br>`32`: Pressed |
| State-layer/Ripple | fill | State × Selected | `none`: 10 combinations<br>`md.sys.color.on-surface-variant@10%`: Pressed \| False<br>`md.sys.color.on-secondary-container@10%`: Pressed \| true |
| State-layer/Leading icon | width | Configuration | `18`: Default<br>`none`: Avatar |
| State-layer/Leading icon | height | Configuration | `18`: Default<br>`none`: Avatar |
| State-layer/Leading icon | icon.color | Configuration × State × Selected | `md.sys.color.on-surface`: Default \| Disabled \| False; Default \| Disabled \| true<br>`md.sys.color.on-surface-variant`: Default \| Dragged \| False; Default \| Pressed \| False; Default \| Focused \| False; Default \| Hovered \| False; Default \| Enabled \| False<br>`none`: 12 combinations<br>`md.sys.color.on-secondary-container`: Default \| Enabled \| true; Default \| Hovered \| true; Default \| Focused \| true; Default \| Pressed \| true; Default \| Dragged \| true |
| State-layer/Text content | layout.padding |  | `0 4 0 4` |
| State-layer/Text content/Label text | opacity | State | `0.38`: Disabled<br>`none`: Dragged; Pressed; Focused; Hovered; Enabled |
| State-layer/Text content/Label text | fill | State × Selected | `md.sys.color.on-surface`: Disabled \| False; Disabled \| true<br>`md.sys.color.on-surface-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False<br>`md.sys.color.on-secondary-container`: Enabled \| true; Hovered \| true; Focused \| true; Pressed \| true; Dragged \| true |
| State-layer/Text content/Label text | typography |  | `md.sys.typescale.label-large` |
| State-layer/Trailing icon | width |  | `18` |
| State-layer/Trailing icon | height |  | `18` |
| State-layer/Trailing icon | icon.color | State × Selected | `md.sys.color.on-surface`: Disabled \| False; Disabled \| true<br>`md.sys.color.on-surface-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False<br>`md.sys.color.on-secondary-container`: Enabled \| true; Hovered \| true; Focused \| true; Pressed \| true; Dragged \| true |
| State-layer/Trailing icon | opacity | Configuration × State × Selected | `none`: 23 combinations<br>`0.2`: Avatar \| Disabled \| true |
| Focus indicator | width | Configuration × State | `none`: 10 combinations<br>`63`: Default \| Focused<br>`87`: Avatar \| Focused |
| Focus indicator | height | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`36`: Focused |
| Focus indicator | shape | Configuration × State × Selected | `none`: 20 combinations<br>`md.sys.shape.corner.medium (12)`: Default \| Focused \| False<br>`md.sys.shape.corner.extra-extra-large (48)`: Avatar \| Focused \| true; Avatar \| Focused \| False; Default \| Focused \| true |
| Focus indicator | stroke | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="chip-groups"></a>

## Chip groups

Preconfigured layout for chips


When displaying multiple chips together, place them inline as a row of options, not listed vertically. Overflowing chips should break to the next line.


If the field is only one row high, chip sets can scroll horizontally instead.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59573-1471) · [Guidelines](https://carbon.googleplex.com/google-material-3/pages/chips/overview?utm_source=android-dk&utm_medium=figma)

![Chip groups](renders/chip-groups.png)

[Dark, redrawn](renders/chip-groups.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Configuration | variant | Input chips | Input chips, Filter chips |
| Layout | variant | Scrollable single row | Scrollable single row, Overflow multiple rows |

### Anatomy

Default variant (Configuration=Input chips, Layout=Scrollable single row), sizes are width × height.

```text
Chip groups 360×48 [row, padding 8 0 8 0, gap 8]
  Chip 01 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
  Chip 02 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
  Chip 03 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
  Chip 04 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
  Chip 05 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
  Chip 06 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
  Chip 07 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
  Chip 08 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
  Chip 09 59×32 → Input chip [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height | Layout | `48`: Scrollable single row<br>`96`: Overflow multiple rows |
| root | layout.padding |  | `8 0 8 0` |
| root | layout.gap |  | `8` |
| Chip 01 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 01 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 01 | stroke |  | `md.sys.color.outline-variant` |
| Chip 01 | stroke.width |  | `1` |
| Chip 02 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 02 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 02 | stroke |  | `md.sys.color.outline-variant` |
| Chip 02 | stroke.width |  | `1` |
| Chip 03 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 03 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 03 | stroke |  | `md.sys.color.outline-variant` |
| Chip 03 | stroke.width |  | `1` |
| Chip 04 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 04 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 04 | stroke |  | `md.sys.color.outline-variant` |
| Chip 04 | stroke.width |  | `1` |
| Chip 05 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 05 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 05 | stroke |  | `md.sys.color.outline-variant` |
| Chip 05 | stroke.width |  | `1` |
| Chip 06 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 06 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 06 | stroke |  | `md.sys.color.outline-variant` |
| Chip 06 | stroke.width |  | `1` |
| Chip 07 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 07 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 07 | stroke |  | `md.sys.color.outline-variant` |
| Chip 07 | stroke.width |  | `1` |
| Chip 08 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 08 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 08 | stroke |  | `md.sys.color.outline-variant` |
| Chip 08 | stroke.width |  | `1` |
| Chip 09 | width | Configuration | `59`: Input chips<br>`67`: Filter chips |
| Chip 09 | shape |  | `md.sys.shape.corner.medium (12)` |
| Chip 09 | stroke |  | `md.sys.color.outline-variant` |
| Chip 09 | stroke.width |  | `1` |


<a id="suggestion-chip-baseline"></a>

## Suggestion chip (baseline)

Suggestion chips help narrow a user’s intent by presenting dynamically generated suggestions

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53923-28679) · [Guidelines](https://m3.material.io/components/chips/overview)

![Suggestion chip (baseline)](renders/suggestion-chip-baseline.png)

[Dark, redrawn](renders/suggestion-chip-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Leading icon | instance_swap | local_taxi |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Show background | boolean | false |  |
| Show leading icon | boolean | false |  |
| Style | variant | Outlined | Outlined, Elevated |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged, Disabled |
| Selected | variant | False | False, True |

### Anatomy

Default variant (Style=Outlined, State=Enabled, Selected=False), sizes are width × height.

```text
Suggestion chip (baseline) 67×32 [row, padding 0 0 0 0, gap 0]
  Background 65×30 (hidden)
  state-layer 67×32 [row, padding 6 8 6 8, gap 0]
    Leading icon 18×18 icon:local_taxi (hidden)
    Text content 51×20 [row, padding 0 8 0 8, gap 0]
      label-text 35×20 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `67` |
| root | height |  | `32` |
| root | shape |  | `8` |
| root | fill | Style × State × Selected | `md.sys.color.on-surface-variant@10%`: Elevated \| Disabled \| True; Elevated \| Disabled \| False; Outlined \| Disabled \| True<br>`md.sys.color.secondary-container`: 10 combinations<br>`md.sys.color.surface-container-low`: Elevated \| Dragged \| False; Elevated \| Pressed \| False; Elevated \| Focused \| False; Elevated \| Hovered \| False; Elevated \| Enabled \| False<br>`none`: Outlined \| Disabled \| False; Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| root | elevation | Style × State × Selected | `none`: 11 combinations<br>`md.sys.elevation.level4`: Elevated \| Dragged \| True; Elevated \| Dragged \| False; Outlined \| Dragged \| True; Outlined \| Dragged \| False<br>`md.sys.elevation.level1`: 7 combinations<br>`md.sys.elevation.level2`: Elevated \| Hovered \| True; Elevated \| Hovered \| False |
| root | stroke | Style × State × Selected | `none`: 18 combinations<br>`md.sys.color.on-surface@10%`: Outlined \| Disabled \| False<br>`md.sys.color.outline-variant`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| root | stroke.width | Style × Selected | `none`: Elevated \| True; Elevated \| False; Outlined \| True<br>`1`: Outlined \| False |
| Background | width | Style × State × Selected | `none`: 19 combinations<br>`65`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | height | Style × State × Selected | `none`: 19 combinations<br>`30`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | shape | Style × State × Selected | `none`: 19 combinations<br>`7`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | fill | Style × State × Selected | `none`: 19 combinations<br>`md.sys.color.surface-container-low`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| state-layer | width |  | `67` |
| state-layer | height |  | `32` |
| state-layer | layout.padding |  | `6 8 6 8` |
| state-layer | shape |  | `var(40db0f842580a3bb7c6811fe53906b8bdd2f240a/491636:1232) (8)` |
| state-layer | fill | State × Selected | `none`: Disabled \| True; Enabled \| True; Disabled \| False; Enabled \| False<br>`md.sys.color.secondary@16%`: Dragged \| True<br>`md.sys.color.secondary@10%`: Pressed \| True; Focused \| True<br>`md.sys.color.secondary@8%`: Hovered \| True<br>`md.sys.color.on-surface-variant@16%`: Dragged \| False<br>`md.sys.color.on-surface-variant@10%`: Pressed \| False; Focused \| False<br>`md.sys.color.on-surface-variant@8%`: Hovered \| False |
| state-layer/Leading icon | width |  | `18` |
| state-layer/Leading icon | height |  | `18` |
| state-layer/Leading icon | icon.color | State | `md.sys.color.on-surface`: Disabled<br>`md.sys.color.primary`: Dragged; Pressed; Focused; Hovered; Enabled |
| state-layer/Text content | layout.padding |  | `0 8 0 8` |
| state-layer/Text content/label-text | opacity | State | `0.38`: Disabled<br>`none`: Dragged; Pressed; Focused; Hovered; Enabled |
| state-layer/Text content/label-text | fill | State × Selected | `md.sys.color.on-surface`: Disabled \| True; Disabled \| False<br>`md.sys.color.on-secondary-container`: Dragged \| True; Pressed \| True; Focused \| True; Hovered \| True; Enabled \| True<br>`md.sys.color.on-surface-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False |
| state-layer/Text content/label-text | typography |  | `md.sys.typescale.label-large` |
| Focus indicator | width | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`71`: Focused |
| Focus indicator | height | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`36`: Focused |
| Focus indicator | shape | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`10`: Focused |
| Focus indicator | stroke | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="filter-chip-baseline"></a>

## Filter chip (baseline)

Filter chips use tags or descriptive words to filter content. They can be a good alternative to toggle buttons or checkboxes.

Tapping on a filter chip activates it and appends a leading checkmark icon to the starting edge of the chip label.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53923-28270) · [Guidelines](https://m3.material.io/components/chips/overview)

![Filter chip (baseline)](renders/filter-chip-baseline.png)

[Dark, redrawn](renders/filter-chip-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Trailing icon | instance_swap | arrow_drop_down |  |
| Leading icon | instance_swap | local_taxi |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Show background | boolean | false |  |
| Show leading icon | boolean | false |  |
| Show trailing icon | boolean | false |  |
| Style | variant | Outlined | Outlined, Elevated |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged, Disabled |
| Selected | variant | False | False, True |

### Anatomy

Default variant (Style=Outlined, State=Enabled, Selected=False), sizes are width × height.

```text
Filter chip (baseline) 67×32 [row, padding 0 0 0 0, gap 0]
  Background 65×30 (hidden)
  state-layer 67×32 [row, padding 6 8 6 8, gap 0]
    Leading icon 18×18 icon:local_taxi (hidden)
    Text content 51×20 [row, padding 0 8 0 8, gap 0]
      label-text 35×20 "Label"
    Trailing icon 18×18 icon:arrow_drop_down (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Selected | `85`: True<br>`67`: False |
| root | height |  | `32` |
| root | shape |  | `8` |
| root | fill | Style × State × Selected | `md.sys.color.on-surface-variant@10%`: Elevated \| Disabled \| True; Outlined \| Disabled \| True; Elevated \| Disabled \| False<br>`md.sys.color.secondary-container`: 10 combinations<br>`md.sys.color.surface-container-low`: Elevated \| Dragged \| False; Elevated \| Pressed \| False; Elevated \| Focused \| False; Elevated \| Hovered \| False; Elevated \| Enabled \| False<br>`none`: Outlined \| Disabled \| False; Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| root | elevation | Style × State × Selected | `none`: 11 combinations<br>`md.sys.elevation.level4`: Elevated \| Dragged \| True; Outlined \| Dragged \| True; Elevated \| Dragged \| False; Outlined \| Dragged \| False<br>`md.sys.elevation.level1`: 7 combinations<br>`md.sys.elevation.level2`: Elevated \| Hovered \| True; Elevated \| Hovered \| False |
| root | stroke | Style × State × Selected | `none`: 18 combinations<br>`md.sys.color.on-surface@10%`: Outlined \| Disabled \| False<br>`md.sys.color.outline-variant`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| root | stroke.width | Style × Selected | `none`: Elevated \| True; Outlined \| True; Elevated \| False<br>`1`: Outlined \| False |
| Background | width | Style × State × Selected | `none`: 19 combinations<br>`65`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | height | Style × State × Selected | `none`: 19 combinations<br>`30`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | shape | Style × State × Selected | `none`: 19 combinations<br>`7`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| Background | fill | Style × State × Selected | `none`: 19 combinations<br>`md.sys.color.surface-container-low`: Outlined \| Dragged \| False; Outlined \| Pressed \| False; Outlined \| Focused \| False; Outlined \| Hovered \| False; Outlined \| Enabled \| False |
| state-layer | width | Selected | `85`: True<br>`67`: False |
| state-layer | height |  | `32` |
| state-layer | layout.padding |  | `6 8 6 8` |
| state-layer | fill | State × Selected | `none`: Disabled \| True; Enabled \| True; Disabled \| False; Enabled \| False<br>`md.sys.color.on-secondary-container@16%`: Dragged \| True<br>`md.sys.color.on-secondary-container@10%`: Pressed \| True; Focused \| True<br>`md.sys.color.on-secondary-container@8%`: Hovered \| True<br>`md.sys.color.on-surface@16%`: Dragged \| False<br>`md.sys.color.on-surface-variant@10%`: Pressed \| False; Focused \| False<br>`md.sys.color.on-surface-variant@8%`: Hovered \| False |
| state-layer | shape | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`8`: Focused |
| state-layer/Leading icon | width | Selected | `none`: True<br>`18`: False |
| state-layer/Leading icon | height | Selected | `none`: True<br>`18`: False |
| state-layer/Leading icon | opacity | State × Selected | `none`: 11 combinations<br>`0.38`: Disabled \| False |
| state-layer/Leading icon | icon.color | State × Selected | `none`: Disabled \| True; Dragged \| True; Pressed \| True; Focused \| True; Hovered \| True; Enabled \| True<br>`md.sys.color.on-surface`: Disabled \| False<br>`md.sys.color.primary`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False |
| state-layer/Selected icon | width | Selected | `18`: True<br>`none`: False |
| state-layer/Selected icon | height | Selected | `18`: True<br>`none`: False |
| state-layer/Selected icon | icon.color | State × Selected | `md.sys.color.on-surface`: Disabled \| True<br>`md.sys.color.on-secondary-container`: Dragged \| True; Pressed \| True; Focused \| True; Hovered \| True; Enabled \| True<br>`none`: Disabled \| False; Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False |
| state-layer/Text content | layout.padding |  | `0 8 0 8` |
| state-layer/Text content/label-text | opacity | State | `0.38`: Disabled<br>`none`: Dragged; Pressed; Focused; Hovered; Enabled |
| state-layer/Text content/label-text | fill | State × Selected | `md.sys.color.on-surface`: Disabled \| True; Disabled \| False<br>`md.sys.color.on-secondary-container`: Dragged \| True; Pressed \| True; Focused \| True; Hovered \| True; Enabled \| True<br>`md.sys.color.on-surface-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False |
| state-layer/Text content/label-text | typography |  | `md.sys.typescale.label-large` |
| state-layer/Trailing icon | width |  | `18` |
| state-layer/Trailing icon | height |  | `18` |
| state-layer/Trailing icon | icon.color | State × Selected | `md.sys.color.on-surface`: Disabled \| True; Disabled \| False<br>`md.sys.color.on-secondary-container`: Dragged \| True; Pressed \| True; Focused \| True; Hovered \| True; Enabled \| True<br>`md.sys.color.on-surface-variant`: Dragged \| False; Pressed \| False; Focused \| False; Hovered \| False; Enabled \| False |
| Focus indicator | width | State × Selected | `none`: 10 combinations<br>`89`: Focused \| True<br>`71`: Focused \| False |
| Focus indicator | height | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`36`: Focused |
| Focus indicator | shape | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`10`: Focused |
| Focus indicator | stroke | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Disabled; Dragged; Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| mouse up | State: Pressed → Hovered, Selected: True → False | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Hovered → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse up | State: Pressed → Hovered, Selected: False → True | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="assistive-chip-baseline"></a>

## Assistive chip (baseline)

Assist chips represent smart or automated actions that can span multiple apps. They should appear dynamically and contextually in a UI.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53923-28089) · [Guidelines](https://m3.material.io/components/chips/overview)

![Assistive chip (baseline)](renders/assistive-chip-baseline.png)

[Dark, redrawn](renders/assistive-chip-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Leading icon | instance_swap | local_taxi |  |
| Branded icon | instance_swap | .Building Blocks/Colourful logo (baseline) |  |
| Favicon | instance_swap | .Building Blocks/Favicon (baseline) |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Show background | boolean | false |  |
| Show leading icon | boolean | false |  |
| Configuration | variant | Default | Default, Favicon, Brand |
| Style | variant | Outlined | Outlined, Elevated |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged, Disabled |

### Anatomy

Default variant (Configuration=Default, Style=Outlined, State=Enabled), sizes are width × height.

```text
Assistive chip (baseline) 67×32 [row, padding 0 0 0 0, gap 0]
  Background 65×30 (hidden)
  state-layer 67×32 [row, padding 6 8 6 8, gap 0]
    Leading icon 18×18 icon:local_taxi (hidden)
    Text content 51×20 [row, padding 0 8 0 8, gap 0]
      label-text 35×20 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Configuration | `67`: Default<br>`85`: Favicon; Brand |
| root | height |  | `32` |
| root | shape |  | `8` |
| root | fill | Style × State | `md.sys.color.surface-container-low`: Elevated \| Enabled; Elevated \| Hovered; Elevated \| Focused; Elevated \| Pressed; Elevated \| Dragged<br>`md.sys.color.on-surface-variant@10%`: Elevated \| Disabled<br>`none`: Outlined \| Disabled; Outlined \| Dragged; Outlined \| Pressed; Outlined \| Focused; Outlined \| Hovered; Outlined \| Enabled |
| root | elevation | Style × State | `md.sys.elevation.level1`: Elevated \| Enabled; Elevated \| Focused; Elevated \| Pressed<br>`md.sys.elevation.level2`: Elevated \| Hovered<br>`md.sys.elevation.level4`: Elevated \| Dragged; Outlined \| Dragged<br>`none`: Elevated \| Disabled; Outlined \| Disabled; Outlined \| Pressed; Outlined \| Focused; Outlined \| Hovered; Outlined \| Enabled |
| root | stroke | Style × State | `none`: Elevated \| Enabled; Elevated \| Hovered; Elevated \| Focused; Elevated \| Pressed; Elevated \| Dragged; Elevated \| Disabled<br>`md.sys.color.on-surface@10%`: Outlined \| Disabled<br>`md.sys.color.outline-variant`: Outlined \| Dragged; Outlined \| Pressed; Outlined \| Focused; Outlined \| Hovered; Outlined \| Enabled |
| root | stroke.width | Style | `none`: Elevated<br>`1`: Outlined |
| Background | width | Configuration × Style × State | `none`: 21 combinations<br>`65`: Default \| Outlined \| Dragged; Default \| Outlined \| Pressed; Default \| Outlined \| Focused; Default \| Outlined \| Hovered; Default \| Outlined \| Enabled<br>`83`: 10 combinations |
| Background | height | Style × State | `none`: 7 combinations<br>`30`: Outlined \| Dragged; Outlined \| Pressed; Outlined \| Focused; Outlined \| Hovered; Outlined \| Enabled |
| Background | shape | Style × State | `none`: 7 combinations<br>`7`: Outlined \| Dragged; Outlined \| Pressed; Outlined \| Focused; Outlined \| Hovered; Outlined \| Enabled |
| Background | fill | Style × State | `none`: 7 combinations<br>`md.sys.color.surface-container-low`: Outlined \| Dragged; Outlined \| Pressed; Outlined \| Focused; Outlined \| Hovered; Outlined \| Enabled |
| state-layer | width | Configuration | `67`: Default<br>`85`: Favicon; Brand |
| state-layer | height |  | `32` |
| state-layer | layout.padding |  | `6 8 6 8` |
| state-layer | fill | State | `none`: Enabled; Disabled<br>`md.sys.color.on-surface-variant@8%`: Hovered<br>`md.sys.color.on-surface-variant@10%`: Focused; Pressed<br>`md.sys.color.on-surface@16%`: Dragged |
| state-layer | shape | State | `none`: Enabled; Hovered; Pressed; Dragged; Disabled<br>`8`: Focused |
| state-layer/.Building Blocks-Colourful logo (baseline) | width | Configuration | `none`: Default; Favicon<br>`18`: Brand |
| state-layer/.Building Blocks-Colourful logo (baseline) | height | Configuration | `none`: Default; Favicon<br>`18`: Brand |
| state-layer/.Building Blocks-Colourful logo (baseline) | opacity | Configuration × State | `none`: 17 combinations<br>`0.38`: Brand \| Disabled |
| state-layer/.Building Blocks-Favicon (baseline) | width | Configuration | `none`: Default; Brand<br>`18`: Favicon |
| state-layer/.Building Blocks-Favicon (baseline) | height | Configuration | `none`: Default; Brand<br>`18`: Favicon |
| state-layer/.Building Blocks-Favicon (baseline) | opacity | Configuration × State | `none`: 17 combinations<br>`0.38`: Favicon \| Disabled |
| state-layer/Leading icon | width | Configuration | `18`: Default<br>`none`: Favicon; Brand |
| state-layer/Leading icon | height | Configuration | `18`: Default<br>`none`: Favicon; Brand |
| state-layer/Leading icon | icon.color | Configuration × State | `md.sys.color.primary`: Default \| Enabled; Default \| Hovered; Default \| Focused; Default \| Pressed; Default \| Dragged<br>`md.sys.color.on-surface`: Default \| Disabled<br>`none`: 12 combinations |
| state-layer/Leading icon | opacity | Configuration × State | `none`: 17 combinations<br>`0.38`: Default \| Disabled |
| state-layer/Text content | layout.padding |  | `0 8 0 8` |
| state-layer/Text content/label-text | fill |  | `md.sys.color.on-surface` |
| state-layer/Text content/label-text | typography |  | `md.sys.typescale.label-large` |
| state-layer/Text content/label-text | opacity | State | `none`: Enabled; Hovered; Focused; Pressed; Dragged<br>`0.38`: Disabled |
| Focus indicator | width | Configuration × State | `none`: 15 combinations<br>`71`: Default \| Focused<br>`89`: Favicon \| Focused; Brand \| Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Dragged; Disabled<br>`36`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Dragged; Disabled<br>`10`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Dragged; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Dragged; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="input-chip-baseline"></a>

## Input chip (baseline)

Input chips represent discrete pieces of information entered by a user, such as Gmail contacts or filter options within a search field.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53923-27888) · [Guidelines](https://m3.material.io/components/chips/overview)

![Input chip (baseline)](renders/input-chip-baseline.png)

[Dark, redrawn](renders/input-chip-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Leading icon | instance_swap | local_taxi |  |
| Avatar | instance_swap | Generic avatar |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Show background | boolean | false |  |
| Show leading icon | boolean | false |  |
| Show closing icon | boolean | false |  |
| Configuration | variant | Label only | Label only, Label & avatar |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged, Disabled |
| Selected | variant | False | False, True |

### Anatomy

Default variant (Configuration=Label only, State=Enabled, Selected=False), sizes are width × height.

```text
Input chip (baseline) 59×32 [row, padding 0 0 0 0, gap 0]
  Background 57×30 (hidden)
  state-layer 59×32 [row, padding 6 8 6 8, gap 4]
    Leading icon 18×18 icon:local_taxi (hidden)
    Text content 43×20 [row, padding 0 4 0 4, gap 0]
      label-text 35×20 "Label"
    Trailing icon 18×18 icon:close (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Configuration | `59`: Label only<br>`83`: Label & avatar |
| root | height |  | `32` |
| root | shape | Configuration | `8`: Label only<br>`30`: Label & avatar |
| root | fill | State × Selected | `md.sys.color.secondary-container`: Focused \| True; Hovered \| True; Enabled \| True; Dragged \| True; Pressed \| True<br>`none`: Enabled \| False; Hovered \| False; Focused \| False; Dragged \| False; Pressed \| False; Disabled \| False<br>`md.sys.color.on-surface-variant@10%`: Disabled \| True |
| root | stroke | State × Selected | `none`: Focused \| True; Hovered \| True; Enabled \| True; Dragged \| True; Pressed \| True; Disabled \| True<br>`md.sys.color.outline-variant`: Enabled \| False; Hovered \| False; Focused \| False; Dragged \| False; Pressed \| False<br>`md.sys.color.on-surface@10%`: Disabled \| False |
| root | stroke.width | Selected | `none`: True<br>`1`: False |
| root | elevation | State | `none`: Focused; Hovered; Enabled; Pressed; Disabled<br>`md.sys.elevation.level4`: Dragged |
| Background | width | Configuration × Selected | `none`: Label only \| True; Label & avatar \| True<br>`57`: Label only \| False<br>`81`: Label & avatar \| False |
| Background | height | Selected | `none`: True<br>`30`: False |
| Background | shape | Configuration × State × Selected | `none`: 17 combinations<br>`7`: Label only \| Enabled \| False; Label only \| Hovered \| False; Label only \| Focused \| False; Label only \| Dragged \| False; Label only \| Pressed \| False; Label only \| Disabled \| False<br>`full (100)`: Label & avatar \| Focused \| False |
| Background | fill | Selected | `none`: True<br>`md.sys.color.surface-container-low`: False |
| state-layer | width | Configuration | `59`: Label only<br>`83`: Label & avatar |
| state-layer | height |  | `32` |
| state-layer | layout.padding | Configuration × State × Selected | `6 8 6 8`: 12 combinations<br>`4 8 4 4`: Label & avatar \| Enabled \| False; Label & avatar \| Hovered \| False; Label & avatar \| Enabled \| True; Label & avatar \| Pressed \| False; Label & avatar \| Disabled \| False; Label & avatar \| Disabled \| True<br>`8 8 8 4`: Label & avatar \| Focused \| False; Label & avatar \| Hovered \| True; Label & avatar \| Focused \| True; Label & avatar \| Dragged \| False; Label & avatar \| Dragged \| True; Label & avatar \| Pressed \| True |
| state-layer | layout.gap |  | `4` |
| state-layer | shape | Configuration × State × Selected | `8`: Label only \| Focused \| True; Label only \| Focused \| False<br>`none`: 19 combinations<br>`full (100)`: Label & avatar \| Focused \| False; Label & avatar \| Focused \| True; Label & avatar \| Dragged \| True |
| state-layer | fill | State × Selected | `md.sys.color.on-secondary-container@10%`: Focused \| True<br>`md.sys.color.on-secondary-container@8%`: Hovered \| True; Pressed \| True<br>`none`: Enabled \| True; Enabled \| False; Disabled \| False; Disabled \| True<br>`md.sys.color.on-surface-variant@8%`: Hovered \| False; Pressed \| False<br>`md.sys.color.on-surface-variant@10%`: Focused \| False<br>`md.sys.color.on-surface@16%`: Dragged \| False<br>`md.sys.color.on-secondary-container@16%`: Dragged \| True |
| state-layer | opacity | State | `none`: Focused; Hovered; Enabled; Dragged; Pressed<br>`0.38`: Disabled |
| state-layer/Generic avatar | width | Configuration | `none`: Label only<br>`24`: Label & avatar |
| state-layer/Generic avatar | height | Configuration | `none`: Label only<br>`24`: Label & avatar |
| state-layer/Generic avatar | shape | Configuration | `none`: Label only<br>`full (100)`: Label & avatar |
| state-layer/Generic avatar | fill | Configuration × State × Selected | `none`: 12 combinations<br>`md.sys.color.on-surface-variant`: Label & avatar \| Enabled \| False; Label & avatar \| Hovered \| False; Label & avatar \| Focused \| False; Label & avatar \| Dragged \| False; Label & avatar \| Pressed \| False<br>`md.sys.color.on-secondary-container`: Label & avatar \| Enabled \| True; Label & avatar \| Hovered \| True; Label & avatar \| Focused \| True; Label & avatar \| Dragged \| True; Label & avatar \| Pressed \| True<br>`md.sys.color.on-surface`: Label & avatar \| Disabled \| False; Label & avatar \| Disabled \| True |
| state-layer/Leading icon | width | Configuration | `18`: Label only<br>`none`: Label & avatar |
| state-layer/Leading icon | height | Configuration | `18`: Label only<br>`none`: Label & avatar |
| state-layer/Leading icon | icon.color | Configuration × State | `md.sys.color.primary`: Label only \| Focused; Label only \| Hovered; Label only \| Enabled; Label only \| Dragged; Label only \| Pressed<br>`none`: Label & avatar \| Enabled; Label & avatar \| Hovered; Label & avatar \| Focused; Label & avatar \| Dragged; Label & avatar \| Pressed; Label & avatar \| Disabled<br>`md.sys.color.on-surface`: Label only \| Disabled |
| state-layer/Text content | layout.padding |  | `0 4 0 4` |
| state-layer/Text content/label-text | fill | State × Selected | `md.sys.color.on-secondary-container`: Focused \| True; Hovered \| True; Enabled \| True; Dragged \| True; Pressed \| True<br>`md.sys.color.on-surface-variant`: Enabled \| False; Hovered \| False; Focused \| False; Dragged \| False; Pressed \| False<br>`md.sys.color.on-surface`: Disabled \| False; Disabled \| True |
| state-layer/Text content/label-text | typography |  | `md.sys.typescale.label-large` |
| state-layer/Trailing icon | width |  | `18` |
| state-layer/Trailing icon | height |  | `18` |
| state-layer/Trailing icon | icon.color | State × Selected | `md.sys.color.on-secondary-container`: Focused \| True; Hovered \| True; Enabled \| True; Dragged \| True; Pressed \| True<br>`md.sys.color.on-surface-variant`: Enabled \| False; Hovered \| False; Focused \| False; Dragged \| False; Pressed \| False<br>`md.sys.color.on-surface`: Disabled \| False; Disabled \| True |
| Focus indicator | width | Configuration × State | `63`: Label only \| Focused<br>`none`: 10 combinations<br>`87`: Label & avatar \| Focused |
| Focus indicator | height | State | `36`: Focused<br>`none`: Hovered; Enabled; Dragged; Pressed; Disabled |
| Focus indicator | shape | Configuration × State | `10`: Label only \| Focused<br>`none`: 10 combinations<br>`full (100)`: Label & avatar \| Focused |
| Focus indicator | stroke | State | `md.sys.color.secondary`: Focused<br>`none`: Hovered; Enabled; Dragged; Pressed; Disabled |
| Focus indicator | stroke.width | State | `3`: Focused<br>`none`: Hovered; Enabled; Dragged; Pressed; Disabled |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="chip-groups-baseline"></a>

## Chip groups (baseline)

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=57376-5501)

![Chip groups (baseline)](renders/chip-groups-baseline.png)

[Dark, redrawn](renders/chip-groups-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Type | variant | Input chips | Input chips, Assistive chips, Filter chips, Suggestion chips |
| Layout | variant | Single row - scrollable | Single row - scrollable, Multiple rows - overflow |

### Anatomy

Default variant (Type=Input chips, Layout=Single row - scrollable), sizes are width × height.

```text
Chip groups (baseline) 360×48 [row, padding 8 0 8 0, gap 8]
  Chip 01 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
  Chip 02 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
  Chip 03 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
  Chip 04 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
  Chip 05 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
  Chip 06 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
  Chip 07 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
  Chip 08 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
  Chip 09 59×32 → Input chip (baseline) [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height | Layout | `48`: Single row - scrollable<br>`96`: Multiple rows - overflow |
| root | layout.padding |  | `8 0 8 0` |
| root | layout.gap |  | `8` |
| Chip 01 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 01 | shape |  | `8` |
| Chip 01 | stroke |  | `md.sys.color.outline-variant` |
| Chip 01 | stroke.width |  | `1` |
| Chip 02 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 02 | shape |  | `8` |
| Chip 02 | stroke |  | `md.sys.color.outline-variant` |
| Chip 02 | stroke.width |  | `1` |
| Chip 03 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 03 | shape |  | `8` |
| Chip 03 | stroke |  | `md.sys.color.outline-variant` |
| Chip 03 | stroke.width |  | `1` |
| Chip 04 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 04 | shape |  | `8` |
| Chip 04 | stroke |  | `md.sys.color.outline-variant` |
| Chip 04 | stroke.width |  | `1` |
| Chip 05 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 05 | shape |  | `8` |
| Chip 05 | stroke |  | `md.sys.color.outline-variant` |
| Chip 05 | stroke.width |  | `1` |
| Chip 06 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 06 | shape |  | `8` |
| Chip 06 | stroke |  | `md.sys.color.outline-variant` |
| Chip 06 | stroke.width |  | `1` |
| Chip 07 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 07 | shape |  | `8` |
| Chip 07 | stroke |  | `md.sys.color.outline-variant` |
| Chip 07 | stroke.width |  | `1` |
| Chip 08 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 08 | shape |  | `8` |
| Chip 08 | stroke |  | `md.sys.color.outline-variant` |
| Chip 08 | stroke.width |  | `1` |
| Chip 09 | width | Type | `59`: Input chips<br>`67`: Assistive chips; Filter chips; Suggestion chips |
| Chip 09 | shape |  | `8` |
| Chip 09 | stroke |  | `md.sys.color.outline-variant` |
| Chip 09 | stroke.width |  | `1` |


<a id="building-blocks-colourful-logo-baseline"></a>

## .Building Blocks/Colourful logo (baseline)

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=50994-15236)

![.Building Blocks/Colourful logo (baseline)](renders/building-blocks-colourful-logo-baseline.png)

[Dark, redrawn](renders/building-blocks-colourful-logo-baseline.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Colourful logo (baseline) 18×18
  Group 2608521 18×18 (hidden)
    Rectangle 2 18×18
    Group 2608520 18×18
      rainbow 18×18
        Rectangle 5 18×6.5
        Rectangle 2 18×4.72
        Rectangle 3 18×4.56
        Rectangle 4 18×5.59
        Rectangle 7 18×4.29
        Rectangle 6 18×3.84
    Subtract 18×18
  Group 2608522 18×18
    Rectangle 2 18×18
    Group 2608520 18×18
      rainbow 18×18
        Rectangle 5 18×6.5
        Rectangle 2 18×4.72
        Rectangle 3 18×4.56
        Rectangle 4 18×5.59
        Rectangle 7 18×4.29
        Rectangle 6 18×3.84
    Subtract 18×18
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `18` |
| root | height |  | `18` |
| Group 2608521/Rectangle 2 | shape |  | `full (100)` |
| Group 2608521/Rectangle 2 | fill |  | `#09adea` |
| Group 2608521/Group 2608520/rainbow/Rectangle 5 | fill |  | `#f5a61d` |
| Group 2608521/Group 2608520/rainbow/Rectangle 2 | fill |  | `#8f3a98` |
| Group 2608521/Group 2608520/rainbow/Rectangle 3 | fill |  | `#e6359f` |
| Group 2608521/Group 2608520/rainbow/Rectangle 4 | fill |  | `#f15e2b` |
| Group 2608521/Group 2608520/rainbow/Rectangle 7 | fill |  | `#ffdc5f` |
| Group 2608521/Group 2608520/rainbow/Rectangle 6 | fill |  | `#09adea` |
| Group 2608521/Subtract | fill |  | `#c4c4c4` |
| Group 2608522/Rectangle 2 | stroke |  | `#09adea` |
| Group 2608522/Rectangle 2 | stroke.width |  | `5` |
| Group 2608522/Group 2608520/rainbow/Rectangle 5 | fill |  | `#f5a61d` |
| Group 2608522/Group 2608520/rainbow/Rectangle 2 | fill |  | `#8f3a98` |
| Group 2608522/Group 2608520/rainbow/Rectangle 3 | fill |  | `#e6359f` |
| Group 2608522/Group 2608520/rainbow/Rectangle 4 | fill |  | `#f15e2b` |
| Group 2608522/Group 2608520/rainbow/Rectangle 7 | fill |  | `#ffdc5f` |
| Group 2608522/Group 2608520/rainbow/Rectangle 6 | fill |  | `#09adea` |
| Group 2608522/Subtract | fill |  | `#c4c4c4` |


<a id="building-blocks-favicon-baseline"></a>

## .Building Blocks/Favicon (baseline)

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52999-31408)

![.Building Blocks/Favicon (baseline)](renders/building-blocks-favicon-baseline.png)

[Dark, redrawn](renders/building-blocks-favicon-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Label |  |
| Leading icon | instance_swap | local_taxi |  |

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Favicon (baseline) 18×18
  mask 18×18
  favicon 20×20
    Rectangle 20×20
    Netflix_Symbol_RGB 12×14
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `18` |
| root | height |  | `18` |
| mask | fill |  | `#000000` |
| favicon | width |  | `20` |
| favicon | height |  | `20` |
| favicon/Rectangle | fill |  | `md.sys.color.on-surface` |
| favicon/Netflix_Symbol_RGB | fill |  | `image(CROP)` |

