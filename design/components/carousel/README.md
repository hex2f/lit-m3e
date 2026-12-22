# Carousel

Figma page: [Carousel](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14172) · 8 components · 17 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Carousel - Full screen](#carousel-full-screen) | current | 1 | [spec](specs/carousel-full-screen.spec.json) | [tokens](tokens/carousel-full-screen.tokens.json) |
| [Carousel](#carousel) | current | 10 | [spec](specs/carousel.spec.json) | [tokens](tokens/carousel.tokens.json) |
| [Building blocks/General item](#building-blocks-general-item) | current building block | 1 | [spec](specs/building-blocks-general-item.spec.json) | [tokens](tokens/building-blocks-general-item.tokens.json) |
| [Building blocks/Multi-ratio items/16:9](#building-blocks-multi-ratio-items-16-9) | current building block | 1 | [spec](specs/building-blocks-multi-ratio-items-16-9.spec.json) | [tokens](tokens/building-blocks-multi-ratio-items-16-9.tokens.json) |
| [Building blocks/Multi-ratio items/4:3](#building-blocks-multi-ratio-items-4-3) | current building block | 1 | [spec](specs/building-blocks-multi-ratio-items-4-3.spec.json) | [tokens](tokens/building-blocks-multi-ratio-items-4-3.tokens.json) |
| [Building blocks/Multi-ratio items/1:1](#building-blocks-multi-ratio-items-1-1) | current building block | 1 | [spec](specs/building-blocks-multi-ratio-items-1-1.spec.json) | [tokens](tokens/building-blocks-multi-ratio-items-1-1.tokens.json) |
| [Building blocks/Multi-ratio items/9:16](#building-blocks-multi-ratio-items-9-16) | current building block | 1 | [spec](specs/building-blocks-multi-ratio-items-9-16.spec.json) | [tokens](tokens/building-blocks-multi-ratio-items-9-16.tokens.json) |
| [Building blocks/Multi-ratio items/3:4](#building-blocks-multi-ratio-items-3-4) | current building block | 1 | [spec](specs/building-blocks-multi-ratio-items-3-4.spec.json) | [tokens](tokens/building-blocks-multi-ratio-items-3-4.tokens.json) |

<a id="carousel-full-screen"></a>

## Carousel - Full screen

A Carousel contains a collection of items that can be scrolled on and off the screen.

🛠️
Select between Uniform and Non-uniform layouts;
Choose Mobile or Tablet context
An optional item-text’s visibility can be toggled on and off

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54577-26060) · [Guidelines](https://m3.material.io/components/carousel/overview)

![Carousel - Full screen](renders/carousel-full-screen.png)

[Dark, redrawn](renders/carousel-full-screen.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Context | variant | Mobile | Mobile |
| Layout | variant | Full screen | Full screen |

### Anatomy

Default variant (Context=Mobile, Layout=Full screen), sizes are width × height.

```text
Carousel - Full screen 412×892 [row, padding 0 0 0 0, gap 8]
  Building blocks/General item 412×892 → Building blocks/General item [column, padding 0 0 0 0, gap 10]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `892` |
| root | layout.gap |  | `8` |
| Building blocks-General item | layout.gap |  | `10` |
| Building blocks-General item | shape |  | `md.sys.shape.corner.extra-large (28)` |
| Building blocks-General item | fill |  | `md.sys.color.surface-container-high + image(FIT)` |


<a id="carousel"></a>

## Carousel

A Carousel contains a collection of items that can be scrolled on and off the screen.

🛠️
Select between Uniform and Non-uniform layouts;
Choose Mobile or Tablet context
An optional item-text’s visibility can be toggled on and off

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53912-27480) · [Guidelines](https://m3.material.io/components/carousel/overview)

![Carousel](renders/carousel.png)

[Dark, redrawn](renders/carousel.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Item 1 | instance_swap | Building blocks/Multi-ratio items/16:9 |  |
| Item 2 | instance_swap | Building blocks/Multi-ratio items/4:3 |  |
| Item 3 | instance_swap | Building blocks/Multi-ratio items/1:1 |  |
| Item 4 | instance_swap | Building blocks/Multi-ratio items/3:4 |  |
| Item 5 | instance_swap | Building blocks/Multi-ratio items/9:16 |  |
| Show 4th item | boolean | true |  |
| Show 5th item | boolean | true |  |
| Context | variant | Mobile | Mobile, Tablet |
| Layout | variant | Hero | Hero, Center-aligned hero, Multi-browse, Uncontained, Multi-aspect ratio |

### Anatomy

Default variant (Context=Mobile, Layout=Hero), sizes are width × height.

```text
Carousel 412×221 [row, padding 8 16 8 16, gap 8]
  Item-1 316×205 → Building blocks/General item [column, padding 0 0 0 0, gap 10]
  Item-2 56×205 → Building blocks/General item [column, padding 0 0 0 0, gap 10]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Context | `600`: Tablet<br>`412`: Mobile |
| root | height | Context × Layout | `220`: Tablet \| Multi-browse; Tablet \| Uncontained; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`221`: Mobile \| Multi-browse; Mobile \| Uncontained; Mobile \| Center-aligned hero; Mobile \| Hero |
| root | layout.padding | Layout | `8 16 8 16`: Multi-browse; Center-aligned hero; Hero; Multi-aspect ratio<br>`8 0 8 16`: Uncontained |
| root | layout.gap |  | `8` |
| Building blocks-General item | width | Context × Layout | `none`: 9 combinations<br>`154`: Mobile \| Uncontained |
| Building blocks-General item | height | Context × Layout | `none`: 9 combinations<br>`205`: Mobile \| Uncontained |
| Building blocks-General item | layout.padding | Context × Layout | `none`: 9 combinations<br>`0 0 0 0`: Mobile \| Uncontained |
| Building blocks-General item | layout.gap | Context × Layout | `none`: 9 combinations<br>`10`: Mobile \| Uncontained |
| Building blocks-General item | shape | Context × Layout | `none`: 9 combinations<br>`md.sys.shape.corner.extra-large (28)`: Mobile \| Uncontained |
| Building blocks-General item | fill | Context × Layout | `none`: 9 combinations<br>`md.sys.color.surface-container-high + image(FIT)`: Mobile \| Uncontained |
| Building blocks-General item#2 | width | Context × Layout | `none`: 9 combinations<br>`154`: Mobile \| Uncontained |
| Building blocks-General item#2 | height | Context × Layout | `none`: 9 combinations<br>`205`: Mobile \| Uncontained |
| Building blocks-General item#2 | layout.padding | Context × Layout | `none`: 9 combinations<br>`0 0 0 0`: Mobile \| Uncontained |
| Building blocks-General item#2 | layout.gap | Context × Layout | `none`: 9 combinations<br>`10`: Mobile \| Uncontained |
| Building blocks-General item#2 | shape | Context × Layout | `none`: 9 combinations<br>`md.sys.shape.corner.extra-large (28)`: Mobile \| Uncontained |
| Building blocks-General item#2 | fill | Context × Layout | `none`: 9 combinations<br>`md.sys.color.surface-container-high + image(FIT)`: Mobile \| Uncontained |
| Building blocks-General item#3 | width | Context × Layout | `none`: 9 combinations<br>`72`: Mobile \| Uncontained |
| Building blocks-General item#3 | height | Context × Layout | `none`: 9 combinations<br>`205`: Mobile \| Uncontained |
| Building blocks-General item#3 | layout.padding | Context × Layout | `none`: 9 combinations<br>`0 0 0 0`: Mobile \| Uncontained |
| Building blocks-General item#3 | layout.gap | Context × Layout | `none`: 9 combinations<br>`10`: Mobile \| Uncontained |
| Building blocks-General item#3 | shape | Context × Layout | `none`: 9 combinations<br>`md.sys.shape.corner.extra-large (28 0 0 28)`: Mobile \| Uncontained |
| Building blocks-General item#3 | fill | Context × Layout | `none`: 9 combinations<br>`md.sys.color.surface-container-high + image(FIT)`: Mobile \| Uncontained |
| Item-1 | width | Context × Layout | `184`: Tablet \| Multi-browse; Tablet \| Center-aligned hero; Tablet \| Hero<br>`162.67`: Tablet \| Uncontained<br>`188`: Mobile \| Multi-browse<br>`none`: Mobile \| Uncontained<br>`56`: Mobile \| Center-aligned hero<br>`316`: Mobile \| Hero<br>`362.22`: Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio |
| Item-1 | height | Context × Layout | `204`: Tablet \| Multi-browse; Tablet \| Uncontained; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`205`: Mobile \| Multi-browse; Mobile \| Center-aligned hero; Mobile \| Hero<br>`none`: Mobile \| Uncontained |
| Item-1 | layout.padding | Context × Layout | `0 0 0 0`: 9 combinations<br>`none`: Mobile \| Uncontained |
| Item-1 | layout.gap | Context × Layout | `10`: 9 combinations<br>`none`: Mobile \| Uncontained |
| Item-1 | shape | Context × Layout | `md.sys.shape.corner.extra-large (28)`: 9 combinations<br>`none`: Mobile \| Uncontained |
| Item-1 | fill | Context × Layout | `md.sys.color.surface-container-high + image(FIT)`: 9 combinations<br>`none`: Mobile \| Uncontained |
| Item-2 | width | Context × Layout | `184`: Tablet \| Multi-browse; Tablet \| Center-aligned hero; Tablet \| Hero<br>`162.67`: Tablet \| Uncontained<br>`120`: Mobile \| Multi-browse<br>`none`: Mobile \| Uncontained<br>`252`: Mobile \| Center-aligned hero<br>`56`: Mobile \| Hero<br>`270.67`: Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio |
| Item-2 | height | Context × Layout | `204`: Tablet \| Multi-browse; Tablet \| Uncontained; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`205`: Mobile \| Multi-browse; Mobile \| Center-aligned hero; Mobile \| Hero<br>`none`: Mobile \| Uncontained |
| Item-2 | layout.padding | Context × Layout | `0 0 0 0`: 9 combinations<br>`none`: Mobile \| Uncontained |
| Item-2 | layout.gap | Context × Layout | `10`: 9 combinations<br>`none`: Mobile \| Uncontained |
| Item-2 | shape | Context × Layout | `md.sys.shape.corner.extra-large (28)`: 9 combinations<br>`none`: Mobile \| Uncontained |
| Item-2 | fill | Context × Layout | `md.sys.color.surface-container-high + image(FIT)`: 9 combinations<br>`none`: Mobile \| Uncontained |
| Item-3 | width | Context × Layout | `120`: Tablet \| Multi-browse; Tablet \| Center-aligned hero; Tablet \| Hero<br>`162.67`: Tablet \| Uncontained<br>`56`: Mobile \| Multi-browse; Mobile \| Center-aligned hero<br>`none`: Mobile \| Uncontained; Mobile \| Hero<br>`204`: Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio |
| Item-3 | height | Context × Layout | `204`: Tablet \| Multi-browse; Tablet \| Uncontained; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`205`: Mobile \| Multi-browse; Mobile \| Center-aligned hero<br>`none`: Mobile \| Uncontained; Mobile \| Hero |
| Item-3 | layout.padding | Context × Layout | `0 0 0 0`: 8 combinations<br>`none`: Mobile \| Uncontained; Mobile \| Hero |
| Item-3 | layout.gap | Context × Layout | `10`: 8 combinations<br>`none`: Mobile \| Uncontained; Mobile \| Hero |
| Item-3 | shape | Context × Layout | `md.sys.shape.corner.extra-large (28)`: 8 combinations<br>`none`: Mobile \| Uncontained; Mobile \| Hero |
| Item-3 | fill | Context × Layout | `md.sys.color.surface-container-high + image(FIT)`: 8 combinations<br>`none`: Mobile \| Uncontained; Mobile \| Hero |
| Item-4 | width | Context × Layout | `56`: Tablet \| Multi-browse; Tablet \| Center-aligned hero; Tablet \| Hero<br>`72`: Tablet \| Uncontained<br>`none`: Mobile \| Multi-browse; Mobile \| Uncontained; Mobile \| Center-aligned hero; Mobile \| Hero<br>`153.25`: Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio |
| Item-4 | height | Context × Layout | `204`: Tablet \| Multi-browse; Tablet \| Uncontained; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`none`: Mobile \| Multi-browse; Mobile \| Uncontained; Mobile \| Center-aligned hero; Mobile \| Hero |
| Item-4 | layout.padding | Context × Layout | `0 0 0 0`: Tablet \| Multi-browse; Tablet \| Uncontained; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`none`: Mobile \| Multi-browse; Mobile \| Uncontained; Mobile \| Center-aligned hero; Mobile \| Hero |
| Item-4 | layout.gap | Context × Layout | `10`: Tablet \| Multi-browse; Tablet \| Uncontained; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`none`: Mobile \| Multi-browse; Mobile \| Uncontained; Mobile \| Center-aligned hero; Mobile \| Hero |
| Item-4 | shape | Context × Layout | `md.sys.shape.corner.extra-large (28)`: Tablet \| Multi-browse; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`md.sys.shape.corner.extra-large (28 0 0 28)`: Tablet \| Uncontained<br>`none`: Mobile \| Multi-browse; Mobile \| Uncontained; Mobile \| Center-aligned hero; Mobile \| Hero |
| Item-4 | fill | Context × Layout | `md.sys.color.surface-container-high + image(FIT)`: Tablet \| Multi-browse; Tablet \| Uncontained; Tablet \| Center-aligned hero; Tablet \| Hero; Mobile \| Multi-aspect ratio; Tablet \| Multi-aspect ratio<br>`none`: Mobile \| Multi-browse; Mobile \| Uncontained; Mobile \| Center-aligned hero; Mobile \| Hero |
| Item-5 | width | Layout | `none`: Multi-browse; Uncontained; Center-aligned hero; Hero<br>`116`: Multi-aspect ratio |
| Item-5 | height | Layout | `none`: Multi-browse; Uncontained; Center-aligned hero; Hero<br>`204`: Multi-aspect ratio |
| Item-5 | layout.padding | Layout | `none`: Multi-browse; Uncontained; Center-aligned hero; Hero<br>`0 0 0 0`: Multi-aspect ratio |
| Item-5 | layout.gap | Layout | `none`: Multi-browse; Uncontained; Center-aligned hero; Hero<br>`10`: Multi-aspect ratio |
| Item-5 | shape | Layout | `none`: Multi-browse; Uncontained; Center-aligned hero; Hero<br>`md.sys.shape.corner.extra-large (28)`: Multi-aspect ratio |
| Item-5 | fill | Layout | `none`: Multi-browse; Uncontained; Center-aligned hero; Hero<br>`md.sys.color.surface-container-high + image(FIT)`: Multi-aspect ratio |


<a id="building-blocks-general-item"></a>

## Building blocks/General item

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58973-3158)

![Building blocks/General item](renders/building-blocks-general-item.png)

[Dark, redrawn](renders/building-blocks-general-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Supporting Text |  |
| Label text | text | Label |  |
| Show supporting text | boolean | false |  |
| Show carousel text | boolean | false |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building blocks/General item 316×204 [column, padding 0 0 0 0, gap 10]
  Carousel text 316×204 (hidden)
    Content 316×204 [column, padding 16 16 16 16, gap 4]
      Label 40×24 "Label"
      Supporting-text 86×16 "Supporting Text" (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `316` |
| root | height |  | `204` |
| root | layout.gap |  | `10` |
| root | shape |  | `md.sys.shape.corner.extra-large (28)` |
| root | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Carousel text/Content | layout.padding |  | `16 16 16 16` |
| Carousel text/Content | layout.gap |  | `4` |
| Carousel text/Content | fill |  | `gradient_linear(#ffffff00 0%, #00000080 100%)` |
| Carousel text/Content/Label | fill |  | `#ffffff` |
| Carousel text/Content/Label | typography |  | `md.sys.typescale.title-medium` |
| Carousel text/Content/Supporting-text | fill |  | `#ffffff` |
| Carousel text/Content/Supporting-text | typography |  | `md.sys.typescale.label-small` |


<a id="building-blocks-multi-ratio-items-16-9"></a>

## Building blocks/Multi-ratio items/16:9

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58973-3163)

![Building blocks/Multi-ratio items/16:9](renders/building-blocks-multi-ratio-items-16-9.png)

[Dark, redrawn](renders/building-blocks-multi-ratio-items-16-9.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Supporting Text |  |
| Label text | text | Label |  |
| Show supporting text | boolean | false |  |
| Show carousel text | boolean | false |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building blocks/Multi-ratio items/16:9 362×204 [column, padding 0 0 0 0, gap 10]
  Carousel text 362×204 (hidden)
    Content 362×204 [column, padding 16 16 16 16, gap 4]
      Label 40×24 "Label"
      Supporting-text 86×16 "Supporting Text" (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `362` |
| root | height |  | `204` |
| root | layout.gap |  | `10` |
| root | shape |  | `md.sys.shape.corner.extra-large (28)` |
| root | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Carousel text/Content | layout.padding |  | `16 16 16 16` |
| Carousel text/Content | layout.gap |  | `4` |
| Carousel text/Content | fill |  | `gradient_linear(#ffffff00 0%, #00000080 100%)` |
| Carousel text/Content/Label | fill |  | `#ffffff` |
| Carousel text/Content/Label | typography |  | `md.sys.typescale.title-medium` |
| Carousel text/Content/Supporting-text | fill |  | `#ffffff` |
| Carousel text/Content/Supporting-text | typography |  | `md.sys.typescale.label-small` |


<a id="building-blocks-multi-ratio-items-4-3"></a>

## Building blocks/Multi-ratio items/4:3

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58973-3168)

![Building blocks/Multi-ratio items/4:3](renders/building-blocks-multi-ratio-items-4-3.png)

[Dark, redrawn](renders/building-blocks-multi-ratio-items-4-3.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Supporting Text |  |
| Label text | text | Label |  |
| Show supporting text | boolean | false |  |
| Show carousel text | boolean | false |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building blocks/Multi-ratio items/4:3 271×204 [column, padding 0 0 0 0, gap 10]
  Carousel text 271×204 (hidden)
    Content 271×204 [column, padding 16 16 16 16, gap 4]
      Label 40×24 "Label"
      Supporting-text 86×16 "Supporting Text" (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `271` |
| root | height |  | `204` |
| root | layout.gap |  | `10` |
| root | shape |  | `md.sys.shape.corner.extra-large (28)` |
| root | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Carousel text/Content | layout.padding |  | `16 16 16 16` |
| Carousel text/Content | layout.gap |  | `4` |
| Carousel text/Content | fill |  | `gradient_linear(#ffffff00 0%, #00000080 100%)` |
| Carousel text/Content/Label | fill |  | `#ffffff` |
| Carousel text/Content/Label | typography |  | `md.sys.typescale.title-medium` |
| Carousel text/Content/Supporting-text | fill |  | `#ffffff` |
| Carousel text/Content/Supporting-text | typography |  | `md.sys.typescale.label-small` |


<a id="building-blocks-multi-ratio-items-1-1"></a>

## Building blocks/Multi-ratio items/1:1

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58973-3173)

![Building blocks/Multi-ratio items/1:1](renders/building-blocks-multi-ratio-items-1-1.png)

[Dark, redrawn](renders/building-blocks-multi-ratio-items-1-1.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Supporting Text |  |
| Label text | text | Label |  |
| Show supporting text | boolean | false |  |
| Show carousel text | boolean | false |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building blocks/Multi-ratio items/1:1 204×204 [column, padding 0 0 0 0, gap 10]
  Carousel text 204×204 (hidden)
    Content 204×204 [column, padding 16 16 16 16, gap 4]
      Label 40×24 "Label"
      Supporting-text 86×16 "Supporting Text" (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `204` |
| root | height |  | `204` |
| root | layout.gap |  | `10` |
| root | shape |  | `md.sys.shape.corner.extra-large (28)` |
| root | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Carousel text/Content | layout.padding |  | `16 16 16 16` |
| Carousel text/Content | layout.gap |  | `4` |
| Carousel text/Content | fill |  | `gradient_linear(#ffffff00 0%, #00000080 100%)` |
| Carousel text/Content/Label | fill |  | `#ffffff` |
| Carousel text/Content/Label | typography |  | `md.sys.typescale.title-medium` |
| Carousel text/Content/Supporting-text | fill |  | `#ffffff` |
| Carousel text/Content/Supporting-text | typography |  | `md.sys.typescale.label-small` |


<a id="building-blocks-multi-ratio-items-9-16"></a>

## Building blocks/Multi-ratio items/9:16

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58973-3178)

![Building blocks/Multi-ratio items/9:16](renders/building-blocks-multi-ratio-items-9-16.png)

[Dark, redrawn](renders/building-blocks-multi-ratio-items-9-16.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Supporting Text |  |
| Label text | text | Label |  |
| Show supporting text | boolean | false |  |
| Show carousel text | boolean | false |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building blocks/Multi-ratio items/9:16 116×204 [row, padding 0 0 0 0, gap 10]
  Carousel text 116×204 (hidden)
    Content 116×204 [column, padding 16 16 16 16, gap 4]
      Label 40×24 "Label"
      Supporting-text 86×16 "Supporting Text" (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `116` |
| root | height |  | `204` |
| root | layout.gap |  | `10` |
| root | shape |  | `md.sys.shape.corner.extra-large (28)` |
| root | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Carousel text/Content | layout.padding |  | `16 16 16 16` |
| Carousel text/Content | layout.gap |  | `4` |
| Carousel text/Content | fill |  | `gradient_linear(#ffffff00 0%, #00000080 100%)` |
| Carousel text/Content/Label | fill |  | `#ffffff` |
| Carousel text/Content/Label | typography |  | `md.sys.typescale.title-medium` |
| Carousel text/Content/Supporting-text | fill |  | `#ffffff` |
| Carousel text/Content/Supporting-text | typography |  | `md.sys.typescale.label-small` |


<a id="building-blocks-multi-ratio-items-3-4"></a>

## Building blocks/Multi-ratio items/3:4

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58973-3183)

![Building blocks/Multi-ratio items/3:4](renders/building-blocks-multi-ratio-items-3-4.png)

[Dark, redrawn](renders/building-blocks-multi-ratio-items-3-4.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Supporting Text |  |
| Label text | text | Label |  |
| Show supporting text | boolean | false |  |
| Show carousel text | boolean | false |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building blocks/Multi-ratio items/3:4 153×204 [row, padding 0 0 0 0, gap 10]
  Carousel text 153×204 (hidden)
    Content 153×204 [column, padding 16 16 16 16, gap 4]
      Label 40×24 "Label"
      Supporting-text 86×16 "Supporting Text" (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `153` |
| root | height |  | `204` |
| root | layout.gap |  | `10` |
| root | shape |  | `md.sys.shape.corner.extra-large (28)` |
| root | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Carousel text/Content | layout.padding |  | `16 16 16 16` |
| Carousel text/Content | layout.gap |  | `4` |
| Carousel text/Content | fill |  | `gradient_linear(#ffffff00 0%, #00000080 100%)` |
| Carousel text/Content/Label | fill |  | `#ffffff` |
| Carousel text/Content/Label | typography |  | `md.sys.typescale.title-medium` |
| Carousel text/Content/Supporting-text | fill |  | `#ffffff` |
| Carousel text/Content/Supporting-text | typography |  | `md.sys.typescale.label-small` |

