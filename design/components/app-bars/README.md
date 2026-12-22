# App bars

Figma page: [App bars](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14169) · 10 components · 35 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [App bar](#app-bar) | current | 12 | [spec](specs/app-bar.spec.json) | [tokens](tokens/app-bar.tokens.json) |
| [XR/XR App Bar](#xr-xr-app-bar) | current | 6 | [spec](specs/xr-xr-app-bar.spec.json) | [tokens](tokens/xr-xr-app-bar.tokens.json) |
| [Bottom app bar](#bottom-app-bar) | baseline (superseded) | 4 | [spec](specs/bottom-app-bar.spec.json) | [tokens](tokens/bottom-app-bar.tokens.json) |
| [.Building Blocks/Flat/Search bar - Modified](#building-blocks-flat-search-bar-modified) | current building block | 2 | [spec](specs/building-blocks-flat-search-bar-modified.spec.json) | [tokens](tokens/building-blocks-flat-search-bar-modified.tokens.json) |
| [.Building Blocks/On-scroll/Search bar - Modified](#building-blocks-on-scroll-search-bar-modified) | current building block | 2 | [spec](specs/building-blocks-on-scroll-search-bar-modified.spec.json) | [tokens](tokens/building-blocks-on-scroll-search-bar-modified.tokens.json) |
| [.Building Blocks/App bar/Content/Text Small](#building-blocks-app-bar-content-text-small) | current building block | 2 | [spec](specs/building-blocks-app-bar-content-text-small.spec.json) | [tokens](tokens/building-blocks-app-bar-content-text-small.tokens.json) |
| [.Building Blocks/App bar/Content/Text Medium](#building-blocks-app-bar-content-text-medium) | current building block | 2 | [spec](specs/building-blocks-app-bar-content-text-medium.spec.json) | [tokens](tokens/building-blocks-app-bar-content-text-medium.tokens.json) |
| [.Building Blocks/App bar/Content/Text Large](#building-blocks-app-bar-content-text-large) | current building block | 2 | [spec](specs/building-blocks-app-bar-content-text-large.spec.json) | [tokens](tokens/building-blocks-app-bar-content-text-large.tokens.json) |
| [.Building Blocks/App bar/Content/Thumbnail](#building-blocks-app-bar-content-thumbnail) | current building block | 1 | [spec](specs/building-blocks-app-bar-content-thumbnail.spec.json) | [tokens](tokens/building-blocks-app-bar-content-thumbnail.tokens.json) |
| [.Building Blocks/App bar/Content/Avatar](#building-blocks-app-bar-content-avatar) | current building block | 2 | [spec](specs/building-blocks-app-bar-content-avatar.spec.json) | [tokens](tokens/building-blocks-app-bar-content-avatar.tokens.json) |

<a id="app-bar"></a>

## App bar

Use a top app bar to provide content and actions related to a current screen, such as navigation, screen headlines, and actions.


Focus on describing the current page and provide 1–2 essential actions.
Displays labels and page navigation controls at the top of the page. (Use a toolbar to display page actions)
Three types: small, medium flexible, large flexible
On scroll, apply a fill color to separate from body content
Can animate on and off screen with another bar of controls, like a row of chips


Guidelines

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58114-20565) · [Guidelines](https://m3.material.io/components/app-bars/overview)

![App bar](renders/app-bar.png)

[Dark, redrawn](renders/app-bar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Image | instance_swap | .Building Blocks/App bar/Content/Thumbnail |  |
| Show 1st trailing action | boolean | true |  |
| Show 2nd trailing action | boolean | false |  |
| Show 3rd trailing action | boolean | false |  |
| Configuration | variant | Small-centered | Small-centered, Small-image, Search, Small, Medium, Large |
| Elevation | variant | Flat | Flat, On-scroll |

### Anatomy

Default variant (Configuration=Small-centered, Elevation=Flat), sizes are width × height.

```text
App bar 412×64 [row, padding 8 4 8 4, gap auto]
  Leading icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  Trailing elements 48×48 [row, padding 0 0 0 0, gap auto]
    Avatar 32×32 → .Building Blocks/App bar/Content/Avatar
  Text content 300×28 → .Building Blocks/App bar/Content/Text Small [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height | Configuration | `64`: Small-centered; Search; Small-image; Small<br>`112`: Medium<br>`120`: Large |
| root | layout.padding | Configuration | `8 4 8 4`: Small-centered; Search; Small-image; Small<br>`0 0 12 0`: Medium; Large |
| root | layout.gap | Configuration | `auto`: Small-centered; Small-image; Small<br>`-48`: Search<br>`8`: Medium; Large |
| root | fill | Elevation | `none`: Flat<br>`md.sys.color.surface-container`: On-scroll |
| Leading & Trailing icons | width | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`412`: Medium; Large |
| Leading & Trailing icons | height | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`56`: Medium; Large |
| Leading & Trailing icons | layout.padding | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`8 4 0 4`: Medium; Large |
| Leading & Trailing icons | layout.gap | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`auto`: Medium; Large |
| Leading & Trailing icons/Leading icon | width | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Leading icon | height | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Leading icon | layout.padding | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0 0 0 0`: Medium; Large |
| Leading & Trailing icons/Leading icon | layout.gap | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0`: Medium; Large |
| Leading & Trailing icons/Trailing elements | width | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Trailing elements | height | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Trailing elements | layout.padding | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0 0 0 0`: Medium; Large |
| Leading & Trailing icons/Trailing elements | layout.gap | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 3 | width | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 3 | height | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 3 | layout.padding | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0 0 0 0`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 3 | layout.gap | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 2 | width | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 2 | height | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 2 | layout.padding | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0 0 0 0`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 2 | layout.gap | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 1 | width | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 1 | height | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`48`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 1 | layout.padding | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0 0 0 0`: Medium; Large |
| Leading & Trailing icons/Trailing elements/Trailing action 1 | layout.gap | Configuration | `none`: Small-centered; Search; Small-image; Small<br>`0`: Medium; Large |
| Leading icon | width | Configuration | `48`: Small-centered; Search; Small-image; Small<br>`none`: Medium; Large |
| Leading icon | height | Configuration | `48`: Small-centered; Search; Small-image; Small<br>`none`: Medium; Large |
| Leading icon | layout.padding | Configuration | `0 0 0 0`: Small-centered; Search; Small-image; Small<br>`none`: Medium; Large |
| Leading icon | layout.gap | Configuration | `0`: Small-centered; Search; Small-image; Small<br>`none`: Medium; Large |
| Image | width | Configuration | `none`: Small-centered; Search; Small; Medium; Large<br>`300`: Small-image |
| Image | height | Configuration | `none`: Small-centered; Search; Small; Medium; Large<br>`40`: Small-image |
| Search bar container | width | Configuration | `none`: Small-centered; Small-image; Small; Medium; Large<br>`404`: Search |
| Search bar container | height | Configuration | `none`: Small-centered; Small-image; Small; Medium; Large<br>`56`: Search |
| Search bar container | layout.padding | Configuration | `none`: Small-centered; Small-image; Small; Medium; Large<br>`0 56 0 56`: Search |
| Search bar container | layout.gap | Configuration × Elevation | `none`: 10 combinations<br>`auto`: Search \| Flat<br>`0`: Search \| On-scroll |
| Trailing elements | width | Configuration | `48`: Small-centered; Search; Small-image; Small<br>`none`: Medium; Large |
| Trailing elements | height | Configuration | `48`: Small-centered; Search; Small-image; Small<br>`none`: Medium; Large |
| Trailing elements | layout.padding | Configuration | `0 0 0 0`: Small-centered; Search; Small-image; Small<br>`none`: Medium; Large |
| Trailing elements | layout.gap | Configuration | `auto`: Small-centered<br>`0`: Search; Small-image; Small<br>`none`: Medium; Large |
| Trailing elements/Trailing action 3 | width | Configuration | `none`: Small-centered; Search; Medium; Large<br>`48`: Small-image; Small |
| Trailing elements/Trailing action 3 | height | Configuration | `none`: Small-centered; Search; Medium; Large<br>`48`: Small-image; Small |
| Trailing elements/Trailing action 3 | layout.padding | Configuration | `none`: Small-centered; Search; Medium; Large<br>`0 0 0 0`: Small-image; Small |
| Trailing elements/Trailing action 3 | layout.gap | Configuration | `none`: Small-centered; Search; Medium; Large<br>`0`: Small-image; Small |
| Trailing elements/Trailing action 2 | width | Configuration | `none`: Small-centered; Medium; Large<br>`48`: Search; Small-image; Small |
| Trailing elements/Trailing action 2 | height | Configuration | `none`: Small-centered; Medium; Large<br>`48`: Search; Small-image; Small |
| Trailing elements/Trailing action 2 | layout.padding | Configuration | `none`: Small-centered; Medium; Large<br>`0 0 0 0`: Search; Small-image; Small |
| Trailing elements/Trailing action 2 | layout.gap | Configuration | `none`: Small-centered; Medium; Large<br>`0`: Search; Small-image; Small |
| Trailing elements/Trailing action 1 | width | Configuration | `none`: Small-centered; Search; Medium; Large<br>`48`: Small-image; Small |
| Trailing elements/Trailing action 1 | height | Configuration | `none`: Small-centered; Search; Medium; Large<br>`48`: Small-image; Small |
| Trailing elements/Trailing action 1 | layout.padding | Configuration | `none`: Small-centered; Search; Medium; Large<br>`0 0 0 0`: Small-image; Small |
| Trailing elements/Trailing action 1 | layout.gap | Configuration | `none`: Small-centered; Search; Medium; Large<br>`0`: Small-image; Small |
| Trailing elements/Avatar-target | width | Configuration | `none`: Small-centered; Small-image; Small; Medium; Large<br>`48`: Search |
| Trailing elements/Avatar-target | height | Configuration | `none`: Small-centered; Small-image; Small; Medium; Large<br>`48`: Search |
| Trailing elements/Avatar-target/Avatar | width | Configuration | `none`: Small-centered; Small-image; Small; Medium; Large<br>`32`: Search |
| Trailing elements/Avatar-target/Avatar | height | Configuration | `none`: Small-centered; Small-image; Small; Medium; Large<br>`32`: Search |
| Trailing elements/Avatar-target/Avatar | shape | Configuration | `none`: Small-centered; Small-image; Small; Medium; Large<br>`full (100)`: Search |
| Trailing elements/Avatar | width | Configuration | `32`: Small-centered<br>`none`: Search; Small-image; Small; Medium; Large |
| Trailing elements/Avatar | height | Configuration | `32`: Small-centered<br>`none`: Search; Small-image; Small; Medium; Large |
| Trailing elements/Avatar | shape | Configuration | `full (100)`: Small-centered<br>`none`: Search; Small-image; Small; Medium; Large |
| Text content | width | Configuration | `300`: Small-centered; Small<br>`none`: Search; Small-image<br>`412`: Medium; Large |
| Text content | height | Configuration | `28`: Small-centered; Small<br>`none`: Search; Small-image<br>`36`: Medium<br>`44`: Large |
| Text content | layout.padding | Configuration | `0 0 0 0`: Small-centered; Small<br>`none`: Search; Small-image<br>`0 16 0 16`: Medium; Large |
| Text content | layout.gap | Configuration | `0`: Small-centered; Small<br>`none`: Search; Small-image<br>`4`: Medium<br>`8`: Large |


<a id="xr-xr-app-bar"></a>

## XR/XR App Bar

This version of the component has been adapted for XR.


Use an app bar to provide content and actions related to a current screen, such as navigation, screen headlines, and actions.


Focus on describing the current page and provide 1–2 essential actions.
Displays labels and page navigation controls at the top of the page. (Use a toolbar to display page actions


Guidelines

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58108-88092) · [Guidelines](https://m3.material.io/components/app-bars/xr)

![XR/XR App Bar](renders/xr-xr-app-bar.png)

[Dark, redrawn](renders/xr-xr-app-bar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Headline | text | Label |  |
| Show 1st trailing icon | boolean | true |  |
| Show 2nd trailing icon | boolean | true |  |
| Show 3rd trailing icon | boolean | true |  |
| Show leading icon | boolean | true |  |
| Elevation | variant | Surface container | Surface container, Surface container high, Surface container highest |
| Configuration | variant | Center-aligned | Center-aligned, Small |

### Anatomy

Default variant (Elevation=Surface container, Configuration=Center-aligned), sizes are width × height.

```text
XR/XR App Bar 412×72 [row, padding 12 66 12 66, gap 6]
  Text content 280×28 [row, padding 0 0 0 0, gap 10]
    Headline 280×28 "Label"
  Leading icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  Trailing elements 48×48
    Trailing icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `72` |
| root | layout.padding | Configuration | `12 66 12 66`: Center-aligned<br>`12 12 12 12`: Small |
| root | layout.gap | Configuration | `6`: Center-aligned<br>`-6`: Small |
| root | shape |  | `36` |
| root | fill | Elevation | `md.sys.color.surface-container`: Surface container<br>`md.sys.color.surface-container-high`: Surface container high<br>`md.sys.color.surface-container-highest`: Surface container highest |
| Text content | width | Configuration | `280`: Center-aligned<br>`208`: Small |
| Text content | layout.padding | Configuration | `0 0 0 0`: Center-aligned<br>`0 12 0 12`: Small |
| Text content | layout.gap |  | `10` |
| Text content/Headline | fill |  | `md.sys.color.on-surface` |
| Text content/Headline | typography |  | `md.sys.typescale.title-large` |
| Leading icon | width |  | `48` |
| Leading icon | height |  | `48` |
| Trailing elements | width | Configuration | `48`: Center-aligned<br>`144`: Small |
| Trailing elements | layout.padding | Configuration | `none`: Center-aligned<br>`0 0 0 0`: Small |
| Trailing elements | layout.gap | Configuration | `none`: Center-aligned<br>`0`: Small |
| Trailing elements/Trailing icon 1 | width | Configuration | `none`: Center-aligned<br>`48`: Small |
| Trailing elements/Trailing icon 1 | height | Configuration | `none`: Center-aligned<br>`48`: Small |
| Trailing elements/Trailing icon 1 | layout.padding | Configuration | `none`: Center-aligned<br>`0 0 0 0`: Small |
| Trailing elements/Trailing icon 1 | layout.gap | Configuration | `none`: Center-aligned<br>`0`: Small |
| Trailing elements/Trailing icon 2 | width | Configuration | `none`: Center-aligned<br>`48`: Small |
| Trailing elements/Trailing icon 2 | height | Configuration | `none`: Center-aligned<br>`48`: Small |
| Trailing elements/Trailing icon 2 | layout.padding | Configuration | `none`: Center-aligned<br>`0 0 0 0`: Small |
| Trailing elements/Trailing icon 2 | layout.gap | Configuration | `none`: Center-aligned<br>`0`: Small |
| Trailing elements/Trailing icon 3 | width | Configuration | `none`: Center-aligned<br>`48`: Small |
| Trailing elements/Trailing icon 3 | height | Configuration | `none`: Center-aligned<br>`48`: Small |
| Trailing elements/Trailing icon 3 | layout.padding | Configuration | `none`: Center-aligned<br>`0 0 0 0`: Small |
| Trailing elements/Trailing icon 3 | layout.gap | Configuration | `none`: Center-aligned<br>`0`: Small |
| Trailing elements/Trailing icon | width | Configuration | `48`: Center-aligned<br>`none`: Small |
| Trailing elements/Trailing icon | height | Configuration | `48`: Center-aligned<br>`none`: Small |
| Trailing elements/Trailing icon | layout.padding | Configuration | `0 0 0 0`: Center-aligned<br>`none`: Small |
| Trailing elements/Trailing icon | layout.gap | Configuration | `0`: Center-aligned<br>`none`: Small |


<a id="bottom-app-bar"></a>

## Bottom app bar

Bottom app bars provide access to up to four actions, including the floating action button (FAB). Bottom app bars should be used for mobile devices only


🛠 Additional options
Icon buttons - Change Icon buttons by selecting the individual icon buttons and editing the variant properties for states and icon values.


FAB - Change the FAB by selecting the FAB and editing the variant properties for states.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51159-5105) · [Guidelines](https://m3.material.io/components/bottom-app-bar/overview)

![Bottom app bar](renders/bottom-app-bar.png)

[Dark, redrawn](renders/bottom-app-bar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show FAB | boolean | true |  |
| Icons | variant | 1 | 1, 2, 3, 4 |

### Anatomy

Default variant (Icons=1), sizes are width × height.

```text
Bottom app bar 412×80 [row, padding 0 16 0 4, gap 276]
  leading-icon 48×48 [row, padding 0 0 0 0, gap 8]
    Icon 1 48×48 → <Deprecated> Icon button [column, padding 0 0 0 0, gap 10]
  FAB elevation-override 56×56 [row, padding 0 0 0 0, gap 10]
    <Deprecated> FAB 56×56 → <Deprecated> FAB [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `80` |
| root | layout.padding |  | `0 16 0 4` |
| root | layout.gap | Icons | `276`: 1<br>`220`: 2<br>`164`: 3<br>`108`: 4 |
| root | fill |  | `md.sys.color.surface-container` |
| leading-icon | width | Icons | `48`: 1<br>`104`: 2<br>`160`: 3<br>`216`: 4 |
| leading-icon | height |  | `48` |
| leading-icon | layout.gap |  | `8` |
| leading-icon/Icon 1 | width |  | `48` |
| leading-icon/Icon 1 | height |  | `48` |
| leading-icon/Icon 1 | layout.gap |  | `10` |
| leading-icon/Icon 2 | width | Icons | `none`: 1<br>`48`: 2; 3; 4 |
| leading-icon/Icon 2 | height | Icons | `none`: 1<br>`48`: 2; 3; 4 |
| leading-icon/Icon 2 | layout.padding | Icons | `none`: 1<br>`0 0 0 0`: 2; 3; 4 |
| leading-icon/Icon 2 | layout.gap | Icons | `none`: 1<br>`10`: 2; 3; 4 |
| leading-icon/Icon 3 | width | Icons | `none`: 1; 2<br>`48`: 3; 4 |
| leading-icon/Icon 3 | height | Icons | `none`: 1; 2<br>`48`: 3; 4 |
| leading-icon/Icon 3 | layout.padding | Icons | `none`: 1; 2<br>`0 0 0 0`: 3; 4 |
| leading-icon/Icon 3 | layout.gap | Icons | `none`: 1; 2<br>`10`: 3; 4 |
| leading-icon/Icon 4 | width | Icons | `none`: 1; 2; 3<br>`48`: 4 |
| leading-icon/Icon 4 | height | Icons | `none`: 1; 2; 3<br>`48`: 4 |
| leading-icon/Icon 4 | layout.padding | Icons | `none`: 1; 2; 3<br>`0 0 0 0`: 4 |
| leading-icon/Icon 4 | layout.gap | Icons | `none`: 1; 2; 3<br>`10`: 4 |
| FAB elevation-override | layout.gap |  | `10` |
| FAB elevation-override | shape |  | `16` |
| FAB elevation-override/<Deprecated> FAB | shape |  | `16` |
| FAB elevation-override/<Deprecated> FAB | fill |  | `md.sys.color.secondary-container` |
| FAB elevation-override/<Deprecated> FAB | elevation |  | `md.sys.elevation.level3` |


<a id="building-blocks-flat-search-bar-modified"></a>

## .Building Blocks/Flat/Search bar - Modified

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58114-20523)

![.Building Blocks/Flat/Search bar - Modified](renders/building-blocks-flat-search-bar-modified.png)

[Dark, redrawn](renders/building-blocks-flat-search-bar-modified.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Alignment | variant | Left aligned | Centered, Left aligned |

### Anatomy

Default variant (Alignment=Left aligned), sizes are width × height.

```text
.Building Blocks/Flat/Search bar - Modified 292×56 [row, padding 0 0 0 0, gap 0]
  Search bar 292×56 → Search bar [row, padding 0 0 0 0, gap 4]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `292` |
| root | height |  | `56` |
| Search bar | layout.gap |  | `4` |
| Search bar | shape |  | `28` |
| Search bar | fill |  | `md.sys.color.surface-container` |


<a id="building-blocks-on-scroll-search-bar-modified"></a>

## .Building Blocks/On-scroll/Search bar - Modified

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58114-20530)

![.Building Blocks/On-scroll/Search bar - Modified](renders/building-blocks-on-scroll-search-bar-modified.png)

[Dark, redrawn](renders/building-blocks-on-scroll-search-bar-modified.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Alignment | variant | Left aligned | Centered, Left aligned |

### Anatomy

Default variant (Alignment=Left aligned), sizes are width × height.

```text
.Building Blocks/On-scroll/Search bar - Modified 292×56 [row, padding 0 0 0 0, gap 0]
  Search bar 292×56 → Search bar [row, padding 0 0 0 0, gap 4]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `292` |
| root | height |  | `56` |
| Search bar | layout.gap |  | `4` |
| Search bar | shape |  | `28` |
| Search bar | fill |  | `md.sys.color.surface-container-highest` |


<a id="building-blocks-app-bar-content-text-small"></a>

## .Building Blocks/App bar/Content/Text Small

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58114-20537)

![.Building Blocks/App bar/Content/Text Small](renders/building-blocks-app-bar-content-text-small.png)

[Dark, redrawn](renders/building-blocks-app-bar-content-text-small.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Headline | text | Label |  |
| Show-supporting-text | boolean | true |  |
| Supporting Text | text | Supporting text |  |
| Size | variant | Small | Small |
| Alignment | variant | Centered | Centered, Left |

### Anatomy

Default variant (Size=Small, Alignment=Centered), sizes are width × height.

```text
.Building Blocks/App bar/Content/Text Small 528×44 [column, padding 0 0 0 0, gap 0]
  Headline 528×28 "Label"
  Supporting-text 528×16 "Supporting text"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `528` |
| root | height |  | `44` |
| Headline | fill |  | `md.sys.color.on-surface` |
| Headline | typography |  | `md.sys.typescale.title-large` |
| Supporting-text | fill |  | `md.sys.color.on-surface-variant` |
| Supporting-text | typography |  | `md.sys.typescale.label-medium` |


<a id="building-blocks-app-bar-content-text-medium"></a>

## .Building Blocks/App bar/Content/Text Medium

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58114-20544)

![.Building Blocks/App bar/Content/Text Medium](renders/building-blocks-app-bar-content-text-medium.png)

[Dark, redrawn](renders/building-blocks-app-bar-content-text-medium.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Headline | text | Label |  |
| Show-supporting-text | boolean | true |  |
| Supporting Text | text | Supporting text |  |
| Size | variant | Medium | Medium |
| Alignment | variant | Centered | Centered, Left |

### Anatomy

Default variant (Size=Medium, Alignment=Centered), sizes are width × height.

```text
.Building Blocks/App bar/Content/Text Medium 528×60 [column, padding 0 0 0 0, gap 4]
  Headline 528×36 "Label"
  Supporting-text 528×20 "Supporting text"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `528` |
| root | height |  | `60` |
| root | layout.gap |  | `4` |
| Headline | fill |  | `md.sys.color.on-surface` |
| Headline | typography |  | `md.sys.typescale.headline-medium` |
| Supporting-text | fill |  | `md.sys.color.on-surface-variant` |
| Supporting-text | typography |  | `md.sys.typescale.label-large` |


<a id="building-blocks-app-bar-content-text-large"></a>

## .Building Blocks/App bar/Content/Text Large

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58114-20551)

![.Building Blocks/App bar/Content/Text Large](renders/building-blocks-app-bar-content-text-large.png)

[Dark, redrawn](renders/building-blocks-app-bar-content-text-large.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Headline | text | Label |  |
| Show-supporting-text | boolean | true |  |
| Supporting Text | text | Supporting text |  |
| Size | variant | Large | Large |
| Alignment | variant | Centered | Centered, Left |

### Anatomy

Default variant (Size=Large, Alignment=Centered), sizes are width × height.

```text
.Building Blocks/App bar/Content/Text Large 528×76 [column, padding 0 0 0 0, gap 8]
  Headline 528×44 "Label"
  Supporting-text 528×24 "Supporting text"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `528` |
| root | height |  | `76` |
| root | layout.gap |  | `8` |
| Headline | fill |  | `md.sys.color.on-surface` |
| Headline | typography |  | `md.sys.typescale.display-small` |
| Supporting-text | fill |  | `md.sys.color.on-surface-variant` |
| Supporting-text | typography |  | `md.sys.typescale.title-medium` |


<a id="building-blocks-app-bar-content-thumbnail"></a>

## .Building Blocks/App bar/Content/Thumbnail

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58114-20558)

![.Building Blocks/App bar/Content/Thumbnail](renders/building-blocks-app-bar-content-thumbnail.png)

[Dark, redrawn](renders/building-blocks-app-bar-content-thumbnail.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/App bar/Content/Thumbnail 278×40
  Image 278×40
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `278` |
| root | height |  | `40` |
| Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |


<a id="building-blocks-app-bar-content-avatar"></a>

## .Building Blocks/App bar/Content/Avatar

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58114-20560)

![.Building Blocks/App bar/Content/Avatar](renders/building-blocks-app-bar-content-avatar.png)

[Dark, redrawn](renders/building-blocks-app-bar-content-avatar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| size | variant | Image | Image, Monogram |

### Anatomy

Default variant (size=Image), sizes are width × height.

```text
.Building Blocks/App bar/Content/Avatar 32×32
  Image 32×32
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `32` |
| root | height |  | `32` |
| root | shape | size | `full (100)`: Image<br>`full (999)`: Monogram |
| root | fill | size | `none`: Image<br>`md.sys.color.primary`: Monogram |
| Initial | fill | size | `none`: Image<br>`md.sys.color.on-primary`: Monogram |
| Initial | typography | size | `none`: Image<br>`md.sys.typescale.title-medium`: Monogram |
| Image | width | size | `32`: Image<br>`none`: Monogram |
| Image | height | size | `32`: Image<br>`none`: Monogram |
| Image | shape | size | `full (400)`: Image<br>`none`: Monogram |
| Image | fill | size | `md.sys.color.surface-container-high + image(FIT)`: Image<br>`none`: Monogram |

