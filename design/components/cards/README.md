# Cards

Figma page: [Cards](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14171) · 5 components · 27 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Stacked card](#stacked-card) | current | 6 | [spec](specs/stacked-card.spec.json) | [tokens](tokens/stacked-card.tokens.json) |
| [Horizontal card](#horizontal-card) | current | 6 | [spec](specs/horizontal-card.spec.json) | [tokens](tokens/horizontal-card.tokens.json) |
| [.Building Blocks/Card states/Outlined](#building-blocks-card-states-outlined) | current building block | 5 | [spec](specs/building-blocks-card-states-outlined.spec.json) | [tokens](tokens/building-blocks-card-states-outlined.tokens.json) |
| [.Building Blocks/Card states/Elevated](#building-blocks-card-states-elevated) | current building block | 5 | [spec](specs/building-blocks-card-states-elevated.spec.json) | [tokens](tokens/building-blocks-card-states-elevated.tokens.json) |
| [.Building Blocks/Card states/Filled](#building-blocks-card-states-filled) | current building block | 5 | [spec](specs/building-blocks-card-states-filled.spec.json) | [tokens](tokens/building-blocks-card-states-filled.tokens.json) |

<a id="stacked-card"></a>

## Stacked card

Cards are used to display content and actions on a single topic. They should be easy to scan for relevant and actionable information. Cards can be displayed together in a grid, vertical list, or carousel.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52346-27573) · [Guidelines](http://m3.material.io/components/cards/overview)

![Stacked card](renders/stacked-card.png)

[Dark, redrawn](renders/stacked-card.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Slot swap | instance_swap | Shared Building Blocks/Slot-component |  |
| Show secondary action | boolean | true |  |
| Header text | text | Header |  |
| Subhead text | text | Subhead |  |
| Title text | text | Title |  |
| Subtitle text | text | Subtitle |  |
| Supporting text | text | Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor |  |
| Content | slot |  |  |
| Style | variant | Outlined | Outlined, Elevated, Filled |
| Layout | variant | Media & text | Slot, Media & text |

### Anatomy

Default variant (Style=Outlined, Layout=Media & text), sizes are width × height.

```text
Stacked card 360×480 [row, padding 0 0 0 0, gap 0]
  Content 360×480 [column, padding 0 0 0 0, gap 0]
    Header 360×72 [row, padding 12 4 12 16, gap 0]
      Content 292×48 [row, padding 0 0 0 0, gap 16]
        Avatar 40×40 → Generic avatar
        Text 236×48 [column, padding 0 0 0 0, gap 4]
          Header 236×24 "Header"
          Subhead 236×20 "Subhead"
      Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    Media 360×188
      Media 360×188
    Text content 360×220 [column, padding 16 16 16 16, gap 32]
      Headline 328×44 [column, padding 0 0 0 0, gap 0]
        Title 328×24 "Title"
        Subhead 328×20 "Subtitle"
      Supporting text 328×40 "Lorem ipsum dolor sit amet, consectetur "
      Actions 328×40 [row, padding 0 0 0 0, gap 8]
        Secondary action 100×48 → Button - outline [row, padding 0 0 0 0, gap 0]
        Primary action 82×48 → Button [row, padding 0 0 0 0, gap 0]
  Background 360×480 → .Building Blocks/Card states/Outlined
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `480` |
| root | shape |  | `12` |
| Content | shape |  | `12` |
| Content/Slot-component | width | Layout | `none`: Media & text<br>`360`: Slot |
| Content/Slot-component | height | Layout | `none`: Media & text<br>`480`: Slot |
| Content/Slot-component | layout.padding | Layout | `none`: Media & text<br>`16 16 16 16`: Slot |
| Content/Slot-component | layout.gap | Layout | `none`: Media & text<br>`0`: Slot |
| Content/Slot-component | shape | Layout | `none`: Media & text<br>`12`: Slot |
| Content/Slot-component | fill | Layout | `none`: Media & text<br>`md.sys.color.primary-container`: Slot |
| Content/Slot-component | stroke | Layout | `none`: Media & text<br>`md.sys.color.primary`: Slot |
| Content/Slot-component | stroke.width | Layout | `none`: Media & text<br>`2`: Slot |
| Content/Header | width | Layout | `360`: Media & text<br>`none`: Slot |
| Content/Header | height | Layout | `72`: Media & text<br>`none`: Slot |
| Content/Header | layout.padding | Layout | `12 4 12 16`: Media & text<br>`none`: Slot |
| Content/Header | layout.gap | Layout | `0`: Media & text<br>`none`: Slot |
| Content/Header/Content | width | Layout | `292`: Media & text<br>`none`: Slot |
| Content/Header/Content | height | Layout | `48`: Media & text<br>`none`: Slot |
| Content/Header/Content | layout.padding | Layout | `0 0 0 0`: Media & text<br>`none`: Slot |
| Content/Header/Content | layout.gap | Layout | `16`: Media & text<br>`none`: Slot |
| Content/Header/Content/Avatar | width | Layout | `40`: Media & text<br>`none`: Slot |
| Content/Header/Content/Avatar | height | Layout | `40`: Media & text<br>`none`: Slot |
| Content/Header/Content/Text | width | Layout | `236`: Media & text<br>`none`: Slot |
| Content/Header/Content/Text | height | Layout | `48`: Media & text<br>`none`: Slot |
| Content/Header/Content/Text | layout.padding | Layout | `0 0 0 0`: Media & text<br>`none`: Slot |
| Content/Header/Content/Text | layout.gap | Layout | `4`: Media & text<br>`none`: Slot |
| Content/Header/Content/Text/Header | fill | Layout | `md.sys.color.on-surface`: Media & text<br>`none`: Slot |
| Content/Header/Content/Text/Header | typography | Layout | `md.sys.typescale.title-medium`: Media & text<br>`none`: Slot |
| Content/Header/Content/Text/Subhead | fill | Layout | `md.sys.color.on-surface`: Media & text<br>`none`: Slot |
| Content/Header/Content/Text/Subhead | typography | Layout | `md.sys.typescale.body-medium`: Media & text<br>`none`: Slot |
| Content/Header/Icon button - standard | width | Layout | `48`: Media & text<br>`none`: Slot |
| Content/Header/Icon button - standard | height | Layout | `48`: Media & text<br>`none`: Slot |
| Content/Header/Icon button - standard | layout.padding | Layout | `0 0 0 0`: Media & text<br>`none`: Slot |
| Content/Header/Icon button - standard | layout.gap | Layout | `0`: Media & text<br>`none`: Slot |
| Content/Media | width | Layout | `360`: Media & text<br>`none`: Slot |
| Content/Media | height | Layout | `188`: Media & text<br>`none`: Slot |
| Content/Media/Media | width | Layout | `360`: Media & text<br>`none`: Slot |
| Content/Media/Media | height | Layout | `188`: Media & text<br>`none`: Slot |
| Content/Media/Media | fill | Layout | `md.sys.color.surface-container-high + image(FIT)`: Media & text<br>`none`: Slot |
| Content/Text content | width | Layout | `360`: Media & text<br>`none`: Slot |
| Content/Text content | height | Layout | `220`: Media & text<br>`none`: Slot |
| Content/Text content | layout.padding | Layout | `16 16 16 16`: Media & text<br>`none`: Slot |
| Content/Text content | layout.gap | Layout | `32`: Media & text<br>`none`: Slot |
| Content/Text content/Headline | width | Layout | `328`: Media & text<br>`none`: Slot |
| Content/Text content/Headline | height | Layout | `44`: Media & text<br>`none`: Slot |
| Content/Text content/Headline | layout.padding | Layout | `0 0 0 0`: Media & text<br>`none`: Slot |
| Content/Text content/Headline | layout.gap | Layout | `0`: Media & text<br>`none`: Slot |
| Content/Text content/Headline/Title | fill | Layout | `md.sys.color.on-surface`: Media & text<br>`none`: Slot |
| Content/Text content/Headline/Title | typography | Layout | `md.sys.typescale.body-large`: Media & text<br>`none`: Slot |
| Content/Text content/Headline/Subhead | fill | Layout | `md.sys.color.on-surface-variant`: Media & text<br>`none`: Slot |
| Content/Text content/Headline/Subhead | typography | Layout | `md.sys.typescale.body-medium`: Media & text<br>`none`: Slot |
| Content/Text content/Supporting text | fill | Layout | `md.sys.color.on-surface-variant`: Media & text<br>`none`: Slot |
| Content/Text content/Supporting text | typography | Layout | `md.sys.typescale.body-medium`: Media & text<br>`none`: Slot |
| Content/Text content/Actions | width | Layout | `328`: Media & text<br>`none`: Slot |
| Content/Text content/Actions | height | Layout | `40`: Media & text<br>`none`: Slot |
| Content/Text content/Actions | layout.padding | Layout | `0 0 0 0`: Media & text<br>`none`: Slot |
| Content/Text content/Actions | layout.gap | Layout | `8`: Media & text<br>`none`: Slot |
| Content/Text content/Actions/Secondary action | width | Layout | `100`: Media & text<br>`none`: Slot |
| Content/Text content/Actions/Secondary action | height | Layout | `48`: Media & text<br>`none`: Slot |
| Content/Text content/Actions/Secondary action | layout.padding | Layout | `0 0 0 0`: Media & text<br>`none`: Slot |
| Content/Text content/Actions/Secondary action | layout.gap | Layout | `0`: Media & text<br>`none`: Slot |
| Content/Text content/Actions/Primary action | width | Layout | `82`: Media & text<br>`none`: Slot |
| Content/Text content/Actions/Primary action | height | Layout | `48`: Media & text<br>`none`: Slot |
| Content/Text content/Actions/Primary action | layout.padding | Layout | `0 0 0 0`: Media & text<br>`none`: Slot |
| Content/Text content/Actions/Primary action | layout.gap | Layout | `0`: Media & text<br>`none`: Slot |
| Background | shape |  | `12` |
| Background | fill | Style | `md.sys.color.surface`: Outlined<br>`md.sys.color.surface-container-low`: Elevated<br>`md.sys.color.surface-container-highest`: Filled |
| Background | stroke | Style | `md.sys.color.outline-variant`: Outlined<br>`none`: Elevated; Filled |
| Background | stroke.width | Style | `1`: Outlined<br>`none`: Elevated; Filled |
| Background | elevation | Style | `none`: Outlined; Filled<br>`md.sys.elevation.level1`: Elevated |


<a id="horizontal-card"></a>

## Horizontal card

Cards are used to display content and actions on a single topic. They should be easy to scan for relevant and actionable information. Cards can be displayed together in a grid, vertical list, or carousel.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52350-27876) · [Guidelines](http://m3.material.io/components/cards/overview)

![Horizontal card](renders/horizontal-card.png)

[Dark, redrawn](renders/horizontal-card.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Slot swap | instance_swap | Shared Building Blocks/Slot-component |  |
| Header text | text | Header |  |
| Subhead text | text | Subhead |  |
| Content | slot |  |  |
| Style | variant | Outlined | Outlined, Elevated, Filled |
| Layout | variant | Media & text | Slot, Media & text |

### Anatomy

Default variant (Style=Outlined, Layout=Media & text), sizes are width × height.

```text
Horizontal card 360×80 [row, padding 0 0 0 0, gap 0]
  Content 360×80 [row, padding 0 0 0 0, gap 0]
    Content 280×80 [row, padding 16 16 16 16, gap 16]
      Avatar 40×40 → Generic avatar
      Text 192×48 [column, padding 0 0 0 0, gap 4]
        Header 192×24 "Header"
        Subhead 192×20 "Subhead"
    Media 80×80
      Media 80×80
  Background 360×80 → .Building Blocks/Card states/Outlined
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `80` |
| root | shape |  | `12` |
| Content | shape |  | `12` |
| Content/Slot-component | width | Layout | `none`: Media & text<br>`360`: Slot |
| Content/Slot-component | height | Layout | `none`: Media & text<br>`80`: Slot |
| Content/Slot-component | layout.padding | Layout | `none`: Media & text<br>`16 16 16 16`: Slot |
| Content/Slot-component | layout.gap | Layout | `none`: Media & text<br>`0`: Slot |
| Content/Slot-component | shape | Layout | `none`: Media & text<br>`16`: Slot |
| Content/Slot-component | fill | Layout | `none`: Media & text<br>`md.sys.color.primary-container`: Slot |
| Content/Slot-component | stroke | Layout | `none`: Media & text<br>`md.sys.color.primary`: Slot |
| Content/Slot-component | stroke.width | Layout | `none`: Media & text<br>`2`: Slot |
| Content/Content | width | Layout | `280`: Media & text<br>`none`: Slot |
| Content/Content | height | Layout | `80`: Media & text<br>`none`: Slot |
| Content/Content | layout.padding | Layout | `16 16 16 16`: Media & text<br>`none`: Slot |
| Content/Content | layout.gap | Layout | `16`: Media & text<br>`none`: Slot |
| Content/Content/Avatar | width | Layout | `40`: Media & text<br>`none`: Slot |
| Content/Content/Avatar | height | Layout | `40`: Media & text<br>`none`: Slot |
| Content/Content/Text | width | Layout | `192`: Media & text<br>`none`: Slot |
| Content/Content/Text | height | Layout | `48`: Media & text<br>`none`: Slot |
| Content/Content/Text | layout.padding | Layout | `0 0 0 0`: Media & text<br>`none`: Slot |
| Content/Content/Text | layout.gap | Layout | `4`: Media & text<br>`none`: Slot |
| Content/Content/Text/Header | fill | Layout | `md.sys.color.on-surface`: Media & text<br>`none`: Slot |
| Content/Content/Text/Header | typography | Layout | `md.sys.typescale.title-medium`: Media & text<br>`none`: Slot |
| Content/Content/Text/Subhead | fill | Layout | `md.sys.color.on-surface`: Media & text<br>`none`: Slot |
| Content/Content/Text/Subhead | typography | Layout | `md.sys.typescale.body-medium`: Media & text<br>`none`: Slot |
| Content/Media | width | Layout | `80`: Media & text<br>`none`: Slot |
| Content/Media | height | Layout | `80`: Media & text<br>`none`: Slot |
| Content/Media | stroke | Layout | `md.sys.color.outline-variant`: Media & text<br>`none`: Slot |
| Content/Media | stroke.width | Layout | `1 1 1 0`: Media & text<br>`none`: Slot |
| Content/Media/Media | width | Layout | `80`: Media & text<br>`none`: Slot |
| Content/Media/Media | height | Layout | `80`: Media & text<br>`none`: Slot |
| Content/Media/Media | fill | Layout | `md.sys.color.surface-container-high + image(FIT)`: Media & text<br>`none`: Slot |
| Background | shape |  | `12` |
| Background | fill | Style | `md.sys.color.surface`: Outlined<br>`md.sys.color.surface-container-low`: Elevated<br>`md.sys.color.surface-container-highest`: Filled |
| Background | stroke | Style | `md.sys.color.outline-variant`: Outlined<br>`none`: Elevated; Filled |
| Background | stroke.width | Style | `1`: Outlined<br>`none`: Elevated; Filled |
| Background | elevation | Style | `none`: Outlined; Filled<br>`md.sys.elevation.level1`: Elevated |


<a id="building-blocks-card-states-outlined"></a>

## .Building Blocks/Card states/Outlined

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52347-27855)

![.Building Blocks/Card states/Outlined](renders/building-blocks-card-states-outlined.png)

[Dark, redrawn](renders/building-blocks-card-states-outlined.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
.Building Blocks/Card states/Outlined 360×360
  State-layer 360×360 [column, padding 10 10 10 10, gap 10]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `360` |
| root | shape |  | `12` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `1` |
| root | elevation | State | `none`: Enabled; Focused; Pressed<br>`md.sys.elevation.level1`: Hovered<br>`md.sys.elevation.level3`: Dragged |
| State-layer | width |  | `360` |
| State-layer | height |  | `360` |
| State-layer | layout.padding |  | `10 10 10 10` |
| State-layer | layout.gap |  | `10` |
| State-layer | fill | State | `none`: Enabled<br>`md.sys.color.on-surface@8%`: Hovered<br>`md.sys.color.on-surface@10%`: Focused; Pressed<br>`md.sys.color.on-surface@16%`: Dragged |
| State-layer | shape | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`12`: Focused |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`364`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`364`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`14`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-card-states-elevated"></a>

## .Building Blocks/Card states/Elevated

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52350-27635)

![.Building Blocks/Card states/Elevated](renders/building-blocks-card-states-elevated.png)

[Dark, redrawn](renders/building-blocks-card-states-elevated.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
.Building Blocks/Card states/Elevated 360×360
  State-layer 360×360 [column, padding 10 10 10 10, gap 10]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `360` |
| root | shape |  | `12` |
| root | fill |  | `md.sys.color.surface-container-low` |
| root | elevation | State | `md.sys.elevation.level1`: Enabled; Focused; Pressed<br>`md.sys.elevation.level2`: Hovered<br>`md.sys.elevation.level4`: Dragged |
| State-layer | width |  | `360` |
| State-layer | height |  | `360` |
| State-layer | layout.padding |  | `10 10 10 10` |
| State-layer | layout.gap |  | `10` |
| State-layer | fill | State | `none`: Enabled<br>`md.sys.color.on-surface@8%`: Hovered<br>`md.sys.color.on-surface@10%`: Focused; Pressed<br>`md.sys.color.on-surface@16%`: Dragged |
| State-layer | shape | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`12`: Focused |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`364`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`364`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`14`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-card-states-filled"></a>

## .Building Blocks/Card states/Filled

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52350-27728)

![.Building Blocks/Card states/Filled](renders/building-blocks-card-states-filled.png)

[Dark, redrawn](renders/building-blocks-card-states-filled.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
.Building Blocks/Card states/Filled 360×360
  State-layer 360×360 [column, padding 10 10 10 10, gap 10]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `360` |
| root | shape |  | `12` |
| root | fill |  | `md.sys.color.surface-container-highest` |
| root | elevation | State | `none`: Enabled<br>`md.sys.elevation.level1`: Hovered; Focused; Pressed<br>`md.sys.elevation.level3`: Dragged |
| State-layer | width |  | `360` |
| State-layer | height |  | `360` |
| State-layer | layout.padding |  | `10 10 10 10` |
| State-layer | layout.gap |  | `10` |
| State-layer | fill | State | `none`: Enabled<br>`md.sys.color.on-surface@8%`: Hovered<br>`md.sys.color.on-surface@10%`: Focused; Pressed<br>`md.sys.color.on-surface@16%`: Dragged |
| State-layer | shape | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`12`: Focused |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`364`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`364`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`14`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Dragged<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
